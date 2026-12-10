"use client";

import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { OptionRow } from "./option-row";
import { useLiteLocale, useLiteT } from "@/lib/i18n/lite";
import type { PushOutcome } from "@/lib/client/push-enable";

type Failure = Extract<PushOutcome, { status: "failed" }>;

/**
 * État de l'abonnement web push. Le code de l'abonnement (`lib/client/push-enable.ts`) et les textes des raisons ne
 * sont chargés qu'au toucher : « Mon ticket » ne paie presque rien au premier chargement. Chaque échec donne sa vraie
 * raison (navigateur, iPhone hors application installée, autorisation refusée, service worker absent, abonnement
 * refusé par le navigateur ou par le serveur, réseau absent ; la clé VAPID manquante est dite par la page).
 */
export function usePush({ token, vapidKey, subscribed, target }: { token: string; vapidKey: string; subscribed: boolean; target: "ticket" | "request" }) {
  const t = useLiteT(target === "request" ? "client.requestStatus" : "client.ticket");
  const locale = useLiteLocale();
  const [state, setState] = useState<"idle" | "pending" | "on">("idle");
  const [failure, setFailure] = useState<Failure | null>(null);
  // Autorisation déjà refusée : dite dès l'ouverture (texte déjà présent sur la page) ; le détail vient au toucher.
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    const value = typeof Notification !== "undefined" && Notification.permission === "denied";
    queueMicrotask(() => setDenied(value));
  }, []);

  async function enable() {
    setState("pending");
    setFailure(null);
    const { enablePush } = await import("@/lib/client/push-enable");
    const outcome = await enablePush({ token, vapidKey, target, locale });
    if (outcome.status === "failed") setFailure(outcome);
    setState(outcome.status === "on" ? "on" : "idle");
  }

  const message = failure
    ? (failure.message ?? t(failure.reason === "denied" ? "pushDenied" : "pushError"))
    : denied
      ? t("pushDenied")
      : null;
  return {
    t,
    on: subscribed || state === "on",
    pending: state === "pending",
    canTry: state === "idle" && (!failure || failure.retry),
    message,
    reason: failure?.reason ?? (denied ? "denied" : null),
    enable,
  };
}

/** Ligne « Recevoir une notification » de « Mon ticket » (maquette v2 21), dans la section « Être prévenu ». */
export function PushRow({ token, vapidKey, subscribed }: { token: string; vapidKey: string; subscribed: boolean }) {
  const { t, on, canTry, message, reason, enable } = usePush({ token, vapidKey, subscribed, target: "ticket" });
  return (
    <OptionRow
      status={on || !canTry}
      color="var(--red-fill)"
      icon={<Bell />}
      title={on ? t("pushOn") : canTry ? <span className="text-accent-text">{t("pushShort")}</span> : t("pushShort")}
      subtitle={on ? undefined : message ? <span data-push-failure={reason ?? undefined}>{message}</span> : t("pushSub")}
      trailing={on ? <Check aria-hidden className="size-5 stroke-[2.5] text-accent-text" /> : undefined}
      onClick={on || !canTry ? undefined : enable}
    />
  );
}
