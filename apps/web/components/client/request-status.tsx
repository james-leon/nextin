"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { CalendarCheck2, CalendarPlus, CalendarX2, Check, Clock, Mail, MessageCircle, MessageSquareText, Navigation } from "lucide-react";
import { directionsUrl } from "@nextin/shared/remote";
import { Badge } from "@/components/ui/badge";
import { BottomBar } from "@/components/ui/bottom-bar";
import { Button } from "@/components/ui/button";
import { CalloutCard } from "@/components/ui/callout-card";
import { ListRow, ListSection } from "@/components/ui/list";
import { NavigationBar } from "@/components/ui/navigation-bar";
import { CodeBoxes } from "@/components/ui/code-boxes";
import { resendRequestCode } from "@/lib/client/appointment-request";
import { callRpc } from "@/lib/client/supabase-public";
import type { RequestView } from "@/lib/client/types";
import { useLiteLocale, useLiteT } from "@/lib/i18n/lite";
import { cn } from "@/lib/cn";

const PushAlerts = dynamic(() => import("./push-alerts").then((m) => m.PushAlerts), { ssr: false });
const AlertDialog = dynamic(() => import("@/components/ui/alert-dialog").then((m) => m.AlertDialog), { ssr: false });

type VerifyResult = RequestView | { error: "code_invalid"; attempts_left: number };

/**
 * Suivi d'une demande de rendez-vous (M9) : saisie du code reçu par e-mail (ou WhatsApp, SMS), puis attente de la
 * réponse de l'accueil (actualisée toutes les 20 s), rendez-vous confirmé ou proposé, refus avec motif. Notification du
 * navigateur proposée en plus de l'e-mail.
 */
export function RequestStatusView({
  token,
  initial,
  captchaSiteKey,
  vapidKey = null,
  pushUnavailable = null,
}: {
  token: string;
  initial: RequestView;
  captchaSiteKey: string | null;
  vapidKey?: string | null;
  /** Raison affichée quand la clé VAPID manque côté serveur (le module des notifications n'est alors pas chargé). */
  pushUnavailable?: string | null;
}) {
  const t = useLiteT("client.requestStatus");
  const tr = useLiteT("client.request");
  const te = useLiteT("errors");
  const locale = useLiteLocale();
  const captchaRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(initial);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState<"verify" | "resend" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  // « Renvoyer le code » : un code par minute (vérifié aussi par la base). L'heure du dernier envoi se déduit de
  // l'expiration du code (envoi + 10 min), relue après un rechargement : le compte à rebours reprend tout seul.
  const resendAt = view.code_expires_at ? new Date(view.code_expires_at).getTime() - 10 * 60_000 + 60_000 : 0;
  const [clock, setClock] = useState(() => Date.now());
  const waitSeconds = Math.max(0, Math.ceil((resendAt - clock) / 1000));
  useEffect(() => {
    if (view.status !== "unverified" || waitSeconds <= 0) return;
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [view.status, waitSeconds]);

  // En attente de l'accueil : la réponse arrive sur WhatsApp, la page se met à jour aussi.
  useEffect(() => {
    if (view.status !== "pending") return;
    const timer = setInterval(() => {
      void callRpc<RequestView | null>("get_appointment_request", { p_token: token }).then(({ data }) => data && setView(data));
    }, 20_000);
    return () => clearInterval(timer);
  }, [view.status, token]);

  const tz = view.branch.timezone;
  const fmt = (o: Intl.DateTimeFormatOptions, iso: string) => new Intl.DateTimeFormat(locale, { timeZone: tz, ...o }).format(new Date(iso));
  const dateLong = (iso: string) => fmt({ weekday: "long", day: "numeric", month: "long" }, iso);
  const hour = (iso: string) => fmt({ hour: "2-digit", minute: "2-digit" }, iso);
  const place = `${view.organization.name} – ${view.branch.name}`;
  const serviceName = locale === "en" && view.service.name_en ? view.service.name_en : view.service.name;
  const requested = view.preferred_starts_at
    ? `${dateLong(view.preferred_starts_at)} · ${hour(view.preferred_starts_at)}`
    : view.preferred_day
      ? `${fmt({ weekday: "long", day: "numeric", month: "long" }, `${view.preferred_day}T12:00:00Z`)} · ${tr(`periods.${view.preferred_period ?? "any"}`)}`
      : "";

  async function verify() {
    setPending("verify");
    setError(null);
    setNotice(null);
    const { data, error: rpcError } = await callRpc<VerifyResult>("verify_appointment_request", { p_token: token, p_code: code.replace(/\s/g, "") });
    setPending(null);
    if (data && "error" in data) {
      setError(t("codeInvalid", { count: data.attempts_left }));
      return;
    }
    if (data) {
      setView(data);
      return;
    }
    const message = rpcError?.message ?? "generic";
    setError(te.has(message) ? te(message) : te("generic"));
  }

  async function resend() {
    setPending("resend");
    setError(null);
    const r = await resendRequestCode(token, { siteKey: captchaSiteKey, container: captchaRef.current });
    setPending(null);
    if (r.ok) {
      setCode("");
      setNotice(t("resent"));
      const { data } = await callRpc<RequestView | null>("get_appointment_request", { p_token: token });
      if (data) setView(data);
      setClock(Date.now());
    } else {
      setError(te.has(r.error ?? "") ? te(r.error!) : te("generic"));
    }
  }

  async function cancel() {
    const { data } = await callRpc<RequestView>("cancel_my_appointment_request", { p_token: token });
    if (data) setView(data);
  }

  const channel = view.verify_channel ?? "whatsapp";
  const verifyIcon = channel === "email" ? <Mail /> : channel === "sms" ? <MessageSquareText /> : <MessageCircle />;
  const verifyTitle = channel === "email" ? t("verifyTitleEmail") : t("verifyTitle");
  const verifyBody =
    channel === "email"
      ? t("verifyBodyEmail", { email: view.email_masked ?? "" })
      : channel === "sms"
        ? t("verifyBodySms", { phone: view.phone_masked ?? "" })
        : t("verifyBody", { phone: view.phone_masked ?? "" });
  const pendingBody = channel === "email" ? "pendingBodyEmail" : channel === "sms" ? "pendingBodySms" : "pendingBody";
  const hasLocation = view.branch.latitude != null && view.branch.longitude != null;
  const appointment = view.appointment;
  const hero = (() => {
    switch (view.status) {
      case "unverified":
        return null;
      case "pending":
        return { icon: <Clock />, tone: "accent", title: t("pendingTitle"), body: t(pendingBody, { place }) };
      case "accepted":
        return { icon: <Check />, tone: "green", title: t("acceptedTitle"), body: null };
      case "modified":
        return { icon: <Check />, tone: "green", title: t("modifiedTitle"), body: t("modifiedBody") };
      case "declined":
        return {
          icon: <CalendarX2 />,
          tone: "neutral",
          title: t("declinedTitle"),
          body: view.decline_reason ? t("declinedReason", { reason: view.decline_reason }) : null,
        };
      case "expired":
        return { icon: <CalendarX2 />, tone: "neutral", title: t("expiredTitle"), body: t("expiredBody") };
      default:
        return { icon: <CalendarX2 />, tone: "neutral", title: t("cancelledTitle"), body: null };
    }
  })();

  const details = (
    <ListSection>
      <ListRow title={t("service")} detail={serviceName} />
      {/* Créneau demandé : rappelé seulement s'il diffère du rendez-vous donné (« Vous aviez demandé : … »). */}
      {requested && view.status !== "accepted" ? (
        <ListRow
          title={view.status === "modified" ? t("requestedBefore") : t("requested")}
          subtitle={<span className="block first-letter:uppercase">{requested}</span>}
        />
      ) : null}
      {view.practitioner ? <ListRow title={tr("practitionerHeader")} detail={view.practitioner} /> : null}
      {view.email_masked ? <ListRow title={t("emailLabel")} detail={view.email_masked} /> : null}
      {view.phone_masked ? <ListRow title={t("phoneLabel")} detail={<span className="tabular">{view.phone_masked}</span>} /> : null}
    </ListSection>
  );

  return (
    <main className="min-h-dvh pb-40 lg:pb-16">
      <NavigationBar
        variant="inline"
        title={t("title")}
        back={{ href: `/b/${view.branch.id}`, label: t("back") }}
        contentClassName="max-w-lg lg:max-w-5xl lg:px-8"
      />
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 pt-3 lg:grid lg:max-w-5xl lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-8 lg:px-8">
        <div className="flex flex-col gap-5">
          {view.status === "unverified" ? (
            <section className="squircle flex flex-col gap-4 rounded-[var(--radius-xl)] bg-grouped-secondary p-5" aria-labelledby="verify-title">
              <span
                aria-hidden
                className={cn(
                  "flex size-12 items-center justify-center rounded-full [&_svg]:size-6",
                  channel === "whatsapp" ? "bg-green-tint text-green-text" : "bg-accent-tint text-accent-on-tint",
                )}
              >
                {verifyIcon}
              </span>
              <div>
                <h1 id="verify-title" className="text-title2 font-bold">
                  {verifyTitle}
                </h1>
                <p className="mt-1 text-callout text-label-secondary">{verifyBody}</p>
                {channel === "email" ? <p className="mt-2 text-footnote text-label-secondary">{t("verifyHintEmail")}</p> : null}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void verify();
                }}
                className="flex flex-col gap-3"
              >
                <CodeBoxes label={t("code")} value={code} onValueChange={setCode} error={error ?? undefined} />
                {notice ? (
                  <p role="status" className="px-4 text-footnote text-green-text">
                    {notice}
                  </p>
                ) : null}
                <Button type="submit" block loading={pending === "verify"} loadingLabel={t("verifying")} disabled={code.replace(/\s/g, "").length !== 6}>
                  {t("verify")}
                </Button>
                <Button variant="plain" block onClick={resend} loading={pending === "resend"} disabled={pending !== null || waitSeconds > 0}>
                  {waitSeconds > 0 ? t("resendIn", { time: `${Math.floor(waitSeconds / 60)}:${String(waitSeconds % 60).padStart(2, "0")}` }) : t("resend")}
                </Button>
              </form>
              <div ref={captchaRef} className="flex justify-center empty:hidden" />
            </section>
          ) : hero ? (
            <section
              aria-live="polite"
              className="flex flex-col items-center gap-2 px-2 pt-4 pb-1 text-center"
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-16 items-center justify-center rounded-full [&_svg]:size-8 [&_svg]:stroke-[1.75]",
                  hero.tone === "green" && "bg-green text-white",
                  hero.tone === "orange" && "bg-orange-tint text-orange-text",
                  hero.tone === "accent" && "bg-accent-tint text-accent-on-tint",
                  hero.tone === "neutral" && "bg-fill-tertiary text-label-secondary",
                )}
              >
                {hero.icon}
              </span>
              <h1 className="text-title1 font-bold text-balance">{hero.title}</h1>
              {hero.body ? <p className="text-callout text-label-secondary text-balance">{hero.body}</p> : null}
            </section>
          ) : null}

          {appointment && (view.status === "accepted" || view.status === "modified") ? (
            <div className="squircle flex items-center gap-4 rounded-[var(--radius-xl)] bg-grouped-secondary p-4" data-testid="request-appointment">
              <div aria-hidden className="flex w-16 shrink-0 flex-col items-center rounded-[var(--radius-md)] bg-grouped py-1.5 text-center">
                <span className="text-[0.625rem] font-bold text-red-text uppercase">{fmt({ weekday: "short" }, appointment.starts_at)}</span>
                <span className="font-rounded text-title1 leading-tight font-bold">{fmt({ day: "numeric" }, appointment.starts_at)}</span>
                <span className="text-[0.625rem] font-bold text-label-secondary uppercase">{fmt({ month: "short" }, appointment.starts_at)}</span>
              </div>
              <div className="min-w-0">
                <p className="sr-only first-letter:uppercase">{dateLong(appointment.starts_at)}</p>
                <p className="font-rounded text-title3 font-bold text-ticket-number">{hour(appointment.starts_at)}</p>
                {view.status === "modified" && view.preferred_starts_at ? (
                  <p className="text-subheadline text-label-secondary">{t("insteadOf", { time: hour(view.preferred_starts_at) })}</p>
                ) : null}
                <p className="mt-1 text-subheadline">
                  {serviceName} · {t("with", { name: appointment.practitioner })}
                </p>
                <p className="text-subheadline text-label-secondary">{place}</p>
              </div>
            </div>
          ) : null}
          {view.status === "pending" ? (
            <div className="squircle flex items-center justify-between gap-3 rounded-[var(--radius-lg)] bg-grouped-secondary px-4 py-3">
              <p className="min-w-0 text-subheadline">
                <span className="block text-label-secondary">{t("replyTo")}</span>
                <span className="block truncate tabular">{view.email_masked ?? view.phone_masked ?? ""}</span>
              </p>
              <Badge tone="orange" shape="pill">
                {t("pendingBadge")}
              </Badge>
            </div>
          ) : null}

          {appointment && (view.status === "accepted" || view.status === "modified") ? (
            <>
              <CalloutCard icon={<CalendarCheck2 />} tone="green">
                {t("arrival")}
              </CalloutCard>
              {/* Fichier .ics préparé par le serveur (heure de Douala, rappel 1 h avant) : rien de personnel dans l'URL. */}
              <Button asChild block variant="tinted">
                <a href={`/r/${token}/calendar`} download>
                  <CalendarPlus aria-hidden className="size-5" />
                  {t("addToCalendar")}
                </a>
              </Button>
            </>
          ) : null}
          {hasLocation && view.status !== "unverified" ? (
            <Button asChild block variant="tinted">
              <a href={directionsUrl(view.branch.latitude!, view.branch.longitude!)} target="_blank" rel="noopener">
                <Navigation aria-hidden className="size-5" />
                {t("directions")}
              </a>
            </Button>
          ) : null}
        </div>

        <div className="flex flex-col gap-5">
          {details}
          {(view.status === "pending" || view.status === "accepted" || view.status === "modified") ? (
            vapidKey ? (
              <PushAlerts token={token} vapidKey={vapidKey} subscribed={false} target="request" hint={t("pushHint")} />
            ) : pushUnavailable ? (
              <p role="status" data-push-failure="vapid_missing" className="px-4 text-center text-footnote text-label-secondary">
                {pushUnavailable}
              </p>
            ) : null
          ) : null}
        </div>
      </div>

      {view.status === "pending" || view.status === "unverified" ? (
        view.status === "pending" ? (
          <BottomBar>
            <Button block variant="destructive-plain" onClick={() => setConfirmCancel(true)}>
              {t("cancel")}
            </Button>
          </BottomBar>
        ) : null
      ) : view.status === "declined" || view.status === "expired" || view.status === "cancelled" ? (
        <BottomBar>
          <Button asChild block>
            <Link href={`/b/${view.branch.id}/rdv`}>{t("newRequest")}</Link>
          </Button>
        </BottomBar>
      ) : null}
      {confirmCancel ? (
        <AlertDialog
          open
          onOpenChange={setConfirmCancel}
          title={t("cancelTitle")}
          description={t("cancelBody")}
          cancelLabel={t("cancelKeep")}
          actionLabel={t("cancel")}
          destructive
          onAction={cancel}
        />
      ) : null}
    </main>
  );
}
