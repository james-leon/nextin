/**
 * Raisons d'échec des notifications web push (« Mon ticket », demande de rendez-vous), du plus général au plus
 * précis. Chaque raison a son message (FR/EN, espace de noms `pushFailure`, chargé seulement en cas d'échec par
 * `/api/i18n/push`) et part, sans donnée personnelle, dans le journal `/api/client-log`.
 */
export const PUSH_FAILURES = [
  "unsupported",
  "ios_not_installed",
  "denied",
  "no_service_worker",
  "vapid_missing",
  "subscribe_failed",
  "server",
  "offline",
] as const;
export type PushFailure = (typeof PUSH_FAILURES)[number];

/** Codes d'erreur que `/api/notifications/push` peut renvoyer (dictionnaire `errors`), affichés tels quels. */
export const PUSH_SERVER_ERRORS = ["generic", "not_found", "rate_limited", "invalid_subscription", "invalid_state"] as const;
export type PushServerError = (typeof PUSH_SERVER_ERRORS)[number];

/** Ce que le navigateur sait faire, relevé une fois (fonction pure : testée sans navigateur). */
export type PushEnvironment = {
  secureContext: boolean;
  serviceWorker: boolean;
  pushManager: boolean;
  notification: boolean;
  /** iPhone ou iPad (iPadOS se présente comme un Mac tactile). */
  ios: boolean;
  /** Ouverte depuis l'écran d'accueil (application installée). */
  standalone: boolean;
  permission: NotificationPermission | null;
  vapidKey: boolean;
};

/**
 * Raison qui empêche d'activer les notifications avant tout essai, ou `null` si l'on peut demander l'autorisation.
 * iPhone et iPad hors application installée d'abord : Safari n'y expose ni `PushManager` ni `Notification`, et
 * « navigateur non pris en charge » serait faux. Le service worker se vérifie à part (`no_service_worker`).
 */
export function pushBlocker(env: PushEnvironment): PushFailure | null {
  if (env.ios && !env.standalone) return "ios_not_installed";
  if (!env.secureContext || !env.serviceWorker || !env.pushManager || !env.notification) return "unsupported";
  if (env.permission === "denied") return "denied";
  if (!env.vapidKey) return "vapid_missing";
  return null;
}

/** Relevé de l'environnement du navigateur courant. */
export function readPushEnvironment(vapidKey: string | null | undefined): PushEnvironment {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ua = nav.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
  let standalone = nav.standalone === true;
  try {
    standalone ||= window.matchMedia("(display-mode: standalone)").matches;
  } catch {
    // matchMedia absent : on garde la valeur de Safari.
  }
  const notification = "Notification" in window;
  return {
    secureContext: window.isSecureContext,
    serviceWorker: "serviceWorker" in nav,
    pushManager: "PushManager" in window,
    notification,
    ios,
    standalone,
    permission: notification ? Notification.permission : null,
    vapidKey: !!vapidKey,
  };
}

/** Code renvoyé par le serveur ramené à la liste fermée (sinon « generic »). */
export function pushServerError(code: unknown): PushServerError {
  return (PUSH_SERVER_ERRORS as readonly unknown[]).includes(code) ? (code as PushServerError) : "generic";
}

/** Raison d'un échec pendant l'activation (exception levée), réseau compris. */
export function pushErrorReason(error: unknown, online: boolean): PushFailure {
  if (!online) return "offline";
  // fetch() rejeté : réseau coupé ou injoignable.
  if (error instanceof TypeError && /fetch|network|load failed/i.test(error.message)) return "offline";
  return "subscribe_failed";
}
