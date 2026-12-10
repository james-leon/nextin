import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { CheckCircle2, FileText } from "lucide-react";
import { formatXaf } from "@nextin/shared";
import { isLocale, type Locale } from "@nextin/shared/i18n";
import { AdminPage } from "@/components/admin/admin-page";
import { ResendInvitationButton } from "@/components/admin/resend-invitation-button";
import { SubscriptionActions } from "@/components/platform/subscription-actions";
import { VoidInvoiceButton } from "@/components/platform/void-invoice-button";
import { Badge } from "@/components/ui/badge";
import { CalloutCard } from "@/components/ui/callout-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ListRow, ListSection } from "@/components/ui/list";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatDayMonth, formatShortDay } from "@/lib/billing/format";
import type { SubscriptionView } from "@/lib/billing/platform";
import { cn } from "@/lib/cn";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { resendOwnerInvitation } from "../../actions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("platform");
  return { title: t("detailTitle") };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Statuts qui demandent une action : ligne d'état en orange. */
const NEEDS_ACTION = new Set(["past_due", "read_only", "suspended"]);

/**
 * Fiche d'un abonnement (maquette v2 25) : statut sous le titre (orange s'il faut agir) ; à gauche les factures
 * (« Encaisser », « Annuler la facture ») puis l'utilisation du mois ; à droite les actions (feuilles avec motif) et
 * l'historique. Tout est lu par `admin_subscription_view`.
 */
export default async function SubscriptionDetail({
  params,
  searchParams,
}: {
  params: Promise<{ subscriptionId: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { subscriptionId } = await params;
  const { saved } = await searchParams;
  if (!UUID.test(subscriptionId)) notFound();
  const t = await getTranslations("platform");
  const tm = await getTranslations("platform.manual");
  const tch = await getTranslations("channels");
  const current = await getLocale();
  const locale: Locale = isLocale(current) ? current : "fr";
  const supabase = await getSupabaseServerClient();
  const [{ data }, { data: plans }] = await Promise.all([
    supabase.rpc("admin_subscription_view", { p_subscription: subscriptionId }),
    supabase
      .from("plans")
      .select("id, name, name_en, included_branches, max_services, max_counters, max_displays, max_users, tickets_per_month, whatsapp_quota, history_months")
      .order("sort_order"),
  ]);
  if (!data) notFound();
  const d = data as unknown as SubscriptionView;
  // Responsable invité depuis la console (P1) et pas encore inscrit : renvoi possible (P2).
  const { data: ownerInvites } = await supabase
    .from("invitations")
    .select("id, email, expires_at")
    .eq("organization_id", d.organization.id)
    .eq("role", "org_admin")
    .is("accepted_at", null)
    .order("created_at", { ascending: false });
  const s = d.subscription;
  const xaf = (n: number) => formatXaf(n, locale);
  const day = (iso: string) => formatDayMonth(iso, locale);
  const planName = locale === "en" ? d.plan.name_en : d.plan.name;
  const eventKey = (type: string) => (t.has(`events.${type}` as Parameters<typeof t.has>[0]) ? t(`events.${type}` as Parameters<typeof t>[0]) : type);
  const statusDate =
    s.status === "trialing" ? s.trial_ends_at
    : s.status === "past_due" ? s.grace_ends_at
    : s.status === "read_only" ? s.read_only_since
    : s.status === "suspended" ? s.suspended_since
    : s.current_period_end;
  const statusLine = statusDate ? t(`statusLine.${s.status}`, { date: day(statusDate) }) : t(`badge.${s.status}`);
  const plan = plans?.find((p) => p.id === s.plan_id) ?? {};
  // Une action réussie ajoute un événement : la clé change, les feuilles se referment.
  const revision = d.events[0]?.created_at ?? "none";

  const usage = d.usage;
  const meters = [
    { key: "tickets", label: t("usageTickets"), used: usage.quota.tickets.used, limit: usage.quota.tickets.limit },
    { key: "whatsapp", label: t("usageWhatsapp"), used: usage.quota.whatsapp.used, limit: usage.quota.whatsapp.limit },
    { key: "users", label: t("usageUsers"), used: usage.users, limit: usage.max_users },
  ];
  const count = (n: number) => new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB").format(n);

  return (
    <AdminPage title={d.organization.name} eyebrow={t("planEyebrow", { plan: planName })} back={{ href: "/admin", label: t("nav.subscriptions") }}>
      <div className="-mt-2 flex flex-wrap items-center gap-2">
        <p className={cn("text-headline", NEEDS_ACTION.has(s.status) ? "text-orange-text" : "text-label-secondary")}>{statusLine}</p>
        {d.organization.suspended_reason?.startsWith("moderation") ? (
          <Badge shape="pill" tone="red">
            {t("moderation")}
          </Badge>
        ) : null}
        {s.pending_status && s.pending_status_after ? (
          <span className="text-subheadline text-orange-text">
            {t("pending", { status: t(`badge.${s.pending_status}`), date: formatShortDay(s.pending_status_after, locale) })}
          </span>
        ) : null}
      </div>
      {saved ? (
        <CalloutCard tone="green" role="status" icon={<CheckCircle2 />}>
          {t("saved")}
        </CalloutCard>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
          <ListSection header={t("invoices")}>
            {d.invoices.length ? null : <EmptyState variant="inline" title={t("noInvoices")} icon={<FileText />} />}
            {d.invoices.map((i) => (
              <ListRow
                key={i.id}
                href={`/app/o/${d.organization.id}/billing/invoices/${i.id}`}
                download
                title={<span className="tabular">{t("invoiceLine", { number: i.number, amount: xaf(i.total_xaf) })}</span>}
                subtitle={
                  i.status === "open" ? (
                    <span className="text-orange-text">{t("invoiceOpen", { start: day(i.period_start), end: day(i.period_end) })}</span>
                  ) : i.status === "paid" && i.paid_at ? (
                    i.paid_channel ? t("invoicePaid", { date: day(i.paid_at), channel: tch(i.paid_channel) }) : t("invoicePaidManual", { date: day(i.paid_at) })
                  ) : (
                    t(`invoiceVoid.${i.void_reason ?? "other"}`)
                  )
                }
                // C1 : encaissement hors ligne d'une facture ouverte, ou détail du paiement manuel ; LOT 6b : annulation.
                trailing={
                  i.status === "open" ? (
                    // Téléphone : les deux actions l'une sous l'autre, pour garder le numéro lisible.
                    <span className="flex flex-col items-end sm:flex-row sm:items-center" style={{ columnGap: "1rem" }}>
                      <VoidInvoiceButton invoiceId={i.id} number={i.number} subscriptionId={s.id} />
                      <Link
                        href={`/admin/invoices/${i.id}/payment`}
                        aria-label={tm("actionLabel", { number: i.number })}
                        className="inline-flex min-h-11 items-center text-subheadline font-semibold text-accent-text"
                      >
                        {tm("action")}
                      </Link>
                    </span>
                  ) : i.manual ? (
                    <Link
                      href={`/admin/invoices/${i.id}/payment`}
                      aria-label={tm("detailsLabel", { number: i.number })}
                      className="inline-flex min-h-11 items-center text-subheadline font-semibold text-accent-text"
                    >
                      {tm("details")}
                    </Link>
                  ) : null
                }
              />
            ))}
          </ListSection>

          <section aria-labelledby="usage-title" className="flex flex-col gap-2">
            <h2 id="usage-title" className="px-4 text-footnote font-medium text-label-secondary uppercase">
              {t("usage")}
            </h2>
            <ul role="list" className="squircle flex flex-col gap-4 rounded-[var(--radius-lg)] bg-grouped-secondary p-4">
              {meters.map((m) => {
                const ratio = m.limit ? m.used / m.limit : 0;
                const alert = m.limit !== null && ratio * 100 >= usage.alert_percent;
                return (
                  <li key={m.key} className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-body">{m.label}</span>
                      <span className={cn("text-subheadline tabular", alert ? "font-semibold text-orange-text" : "text-label-secondary")}>
                        {m.limit === null ? t("usageUnlimited", { used: count(m.used) }) : t("usageValue", { used: count(m.used), limit: count(m.limit) })}
                      </span>
                    </div>
                    {m.limit !== null ? <ProgressBar value={ratio} label={m.label} tone={alert ? "orange" : "accent"} /> : null}
                  </li>
                );
              })}
            </ul>
            <p className="px-4 text-footnote text-label-secondary">{t("usageFooter", { percent: usage.alert_percent })}</p>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <SubscriptionActions
            key={revision}
            subscriptionId={s.id}
            organizationId={d.organization.id}
            planId={s.plan_id}
            plans={(plans ?? []).map((p) => ({ id: p.id, name: (locale === "en" ? p.name_en : null) ?? p.name }))}
            suspendedForModeration={d.organization.status === "suspended" && !!d.organization.suspended_reason?.startsWith("moderation")}
            overrides={(s as unknown as { limit_overrides?: Record<string, number | null> }).limit_overrides ?? {}}
            plan={plan}
          />

          {ownerInvites?.length ? (
            <ListSection header={t("ownerInvitation")} footer={t("ownerInvitationFooter")}>
              {ownerInvites.map((inv) => (
                <ListRow
                  key={inv.id}
                  title={inv.email ?? ""}
                  subtitle={t("ownerInvitationExpires", { date: formatShortDay(inv.expires_at, locale) })}
                  trailing={inv.email ? <ResendInvitationButton email={inv.email} action={resendOwnerInvitation.bind(null, inv.id)} /> : null}
                />
              ))}
            </ListSection>
          ) : null}

          <ListSection header={t("history")}>
            {d.events.map((e, i) => (
              <ListRow
                key={i}
                title={eventKey(e.type)}
                subtitle={[day(e.created_at), typeof e.payload.reason === "string" ? e.payload.reason : typeof e.payload.invoice === "string" ? e.payload.invoice : null]
                  .filter(Boolean)
                  .join(" · ")}
              />
            ))}
          </ListSection>
        </div>
      </div>
    </AdminPage>
  );
}
