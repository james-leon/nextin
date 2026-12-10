"use client";

import { BellRing, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePush } from "./push-row";

/**
 * Web push en complément de l'e-mail (suivi d'une demande de rendez-vous en ligne) : bouton, puis l'état ou la vraie
 * raison de l'échec (`usePush`). « Mon ticket » utilise la ligne `PushRow`.
 */
export function PushAlerts({
  token,
  vapidKey,
  subscribed,
  target = "ticket",
  hint,
}: {
  token: string;
  /** Clé publique VAPID (la page donne elle-même la raison quand elle manque côté serveur). */
  vapidKey: string;
  subscribed: boolean;
  /** Lien personnel d'un ticket, ou d'une demande de rendez-vous en ligne (textes de `client.requestStatus`). */
  target?: "ticket" | "request";
  /** Précision sous le bouton (affichée seulement quand le bouton l'est). */
  hint?: string;
}) {
  const { t, on, pending, canTry, message, reason, enable } = usePush({ token, vapidKey, subscribed, target });
  if (on) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 text-subheadline text-label-secondary">
        <Check aria-hidden className="size-4 text-green" />
        {t("pushOn")}
      </p>
    );
  }
  return (
    <div className="flex flex-col items-center gap-1">
      {canTry || pending ? (
        <Button block variant="plain" leadingIcon={<BellRing />} onClick={enable} disabled={pending}>
          {t("push")}
        </Button>
      ) : null}
      {hint && !message ? <p className="px-4 text-center text-footnote text-label-secondary">{hint}</p> : null}
      {message ? (
        <p role="alert" data-push-failure={reason ?? undefined} className="px-4 text-center text-footnote text-label-secondary">
          {message}
        </p>
      ) : null}
    </div>
  );
}
