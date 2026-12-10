import {
  pushBlocker,
  pushErrorReason,
  pushServerError,
  readPushEnvironment,
  type PushFailure,
  type PushServerError,
} from "./push-support";

/**
 * Abonnement web push, chargé au toucher seulement (budget de « Mon ticket ») : vérifications du navigateur,
 * autorisation, service worker, abonnement, enregistrement par `/api/notifications/push`. Chaque échec renvoie sa
 * raison et son message (FR/EN, chargé à ce moment-là) et part, sans donnée personnelle, dans `/api/client-log`.
 */
export type PushOutcome =
  | { status: "on" }
  /** Fenêtre d'autorisation refermée sans choix : rien n'a échoué. */
  | { status: "dismissed" }
  | { status: "failed"; reason: PushFailure; code?: PushServerError; message: string | null; retry: boolean };

/** Raisons sur lesquelles un nouvel essai a un sens (les autres demandent une action hors de la page). */
const RETRYABLE: PushFailure[] = ["no_service_worker", "subscribe_failed", "server", "offline"];

type Texts = { pushFailure: Record<string, string>; errors: Record<string, string> };
let textsPromise: Promise<Texts | null> | null = null;
function loadTexts(): Promise<Texts | null> {
  textsPromise ??= fetch("/api/i18n/push")
    .then((r) => (r.ok ? (r.json() as Promise<Texts>) : null))
    .catch(() => {
      textsPromise = null;
      return null;
    });
  return textsPromise;
}

/** Raison technique vers le journal du serveur, une fois par raison et par session (le serveur limite le débit). */
function report(message: string) {
  try {
    if (sessionStorage.getItem(`nextin-push-log:${message}`)) return;
    sessionStorage.setItem(`nextin-push-log:${message}`, "1");
  } catch {
    // Stockage indisponible : on journalise quand même.
  }
  void fetch("/api/client-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "push", message, path: location.pathname }),
    keepalive: true,
  }).catch(() => {});
}

async function failed(reason: PushFailure, code?: PushServerError): Promise<PushOutcome> {
  report(code ? `push:${reason}:${code}` : `push:${reason}`);
  const texts = await loadTexts();
  const message = !texts
    ? null
    : reason === "server"
      ? (texts.pushFailure.server ?? "").replace("{reason}", texts.errors[code ?? "generic"] ?? texts.errors.generic ?? "")
      : (texts.pushFailure[reason] ?? null);
  return { status: "failed", reason, code, message, retry: RETRYABLE.includes(reason) };
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const base64 = (value + "=".repeat((4 - (value.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Service worker actif ou en cours d'installation (il s'enregistre après le chargement de la page). */
async function registration(waitMs: number): Promise<ServiceWorkerRegistration | null> {
  const now = await navigator.serviceWorker.getRegistration().catch(() => undefined);
  if (now) return now;
  return Promise.race([
    navigator.serviceWorker.ready.catch(() => null),
    new Promise<null>((resolve) => window.setTimeout(() => resolve(null), waitMs)),
  ]);
}

export async function enablePush({
  token,
  vapidKey,
  target,
  locale,
}: {
  token: string;
  vapidKey: string;
  target: "ticket" | "request";
  locale: string;
}): Promise<PushOutcome> {
  const blocker = pushBlocker(readPushEnvironment(vapidKey));
  if (blocker) return failed(blocker);
  if (!navigator.onLine) return failed("offline");
  let permission: NotificationPermission;
  try {
    permission = await Notification.requestPermission();
  } catch {
    return failed("unsupported");
  }
  if (permission === "denied") return failed("denied");
  if (permission !== "granted") return { status: "dismissed" };
  const reg = await registration(4_000);
  if (!reg) return failed("no_service_worker");
  let subscription: PushSubscription;
  try {
    subscription =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToBytes(vapidKey) }));
  } catch (error) {
    return failed(pushErrorReason(error, navigator.onLine));
  }
  let res: Response;
  try {
    res = await fetch("/api/notifications/push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, target, locale, subscription: subscription.toJSON() }),
    });
  } catch (error) {
    return failed(pushErrorReason(error, navigator.onLine));
  }
  if (res.ok) return { status: "on" };
  const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
  return failed("server", pushServerError(body?.error));
}
