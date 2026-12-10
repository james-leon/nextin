import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { CreditCard, Plus } from "lucide-react";
import { formatXaf } from "@nextin/shared";
import { isLocale, type Locale } from "@nextin/shared/i18n";
import { AdminPage } from "@/components/admin/admin-page";
import { BarChart } from "@/components/dashboard/bar-chart";
import { PlatformNavList } from "@/components/platform/platform-sidebar";
import { SubscriptionFilters } from "@/components/platform/subscription-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, td, th } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { ListIcon, ListRow, ListSection } from "@/components/ui/list";
import { OrgTypeIcon } from "@/components/ui/org-type-icon";
import { StatCard, StatGroup } from "@/components/ui/stat-card";
import { formatDayMonth } from "@/lib/billing/format";
import {
  CONSOLE_FILTERS,
  CONSOLE_TONE,
  type ConsoleFilter,
  type ConsoleOverview,
  type ConsoleRow,
  type ConsoleSubscriptions,
} from "@/lib/billing/platform";
import { cn } from "@/lib/cn";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("platform");
  return { title: t("title") };
}

type OrgType = Parameters<typeof OrgTypeIcon>[0]["type"];

/**
 * Console Wintek (maquette v2 25) : quatre chiffres du mois, encaissements des 6 derniers mois (mois en cours en
 * orange), abonnements payants par formule, puis le tableau filtrable (pilotes compris). Téléphone : les deux chiffres
 * clés, la liste groupée et les rubriques en liste. Tout est lu dans la base (`admin_console_*`).
 */
export default async function PlatformHome({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const status: ConsoleFilter = (CONSOLE_FILTERS as readonly string[]).includes(sp.status ?? "") ? (sp.status as ConsoleFilter) : "all";
  const q = (sp.q ?? "").slice(0, 80);
  const t = await getTranslations("platform");
  const tOrg = await getTranslations("orgTypes");
  const current = await getLocale();
  const locale: Locale = isLocale(current) ? current : "fr";
  const supabase = await getSupabaseServerClient();
  const [{ data: ov }, { data: list }] = await Promise.all([
    supabase.rpc("admin_console_overview"),
    supabase.rpc("admin_console_subscriptions", { p_status: status, p_query: q || (null as unknown as string) }),
  ]);
  // Le gabarit refuse déjà les non-administrateurs ; la page peut être rendue en parallèle, sans données.
  if (!ov || !list) notFound();
  const overview = ov as unknown as ConsoleOverview;
  const { rows } = list as unknown as ConsoleSubscriptions;
  const xaf = (n: number) => formatXaf(n, locale);
  const day = (iso: string) => formatDayMonth(iso, locale);
  // Montant sans l'unité (colonne « Dernier paiement », maquette : « 1er nov. · 59 900 »).
  const amount = (n: number) => new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB").format(n);
  const months = overview.collected_by_month;
  const monthLabel = (m: string) =>
    new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { month: "short", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));
  const planName = (r: { plan_name: string | null; plan_name_en: string | null }) => (locale === "en" ? (r.plan_name_en ?? r.plan_name) : r.plan_name) ?? "";

  const due = (r: ConsoleRow) =>
    r.status === "trialing" && r.trial_ends_at
      ? t("dueTrial", { date: day(r.trial_ends_at) })
      : r.current_period_end
        ? formatDayMonth(r.current_period_end, locale, true)
        : t("dueNone");
  const summary = (r: ConsoleRow) =>
    r.status === "trialing" && r.trial_ends_at
      ? t("rowSummaryTrial", { date: day(r.trial_ends_at) })
      : !r.current_period_end
        ? t("rowSummaryNone", { plan: planName(r) })
        : new Date(r.current_period_end) < new Date()
          ? t("rowSummaryOverdue", { plan: planName(r), date: day(r.current_period_end) })
          : t("rowSummary", { plan: planName(r), date: day(r.current_period_end) });
  // Pilote : pas de fiche d'abonnement, lien vers l'établissement.
  const href = (r: ConsoleRow) => (r.id ? `/admin/subscriptions/${r.id}` : `/app/o/${r.organization_id}`);
  const badge = (r: ConsoleRow) => (
    <Badge shape="pill" tone={CONSOLE_TONE[r.status]}>
      {t(`badge.${r.status}`)}
    </Badge>
  );
  const icon = (r: ConsoleRow) => (
    <ListIcon color="var(--brand-tile)">
      <OrgTypeIcon type={r.org_type as OrgType} />
    </ListIcon>
  );

  return (
    <AdminPage
      title={t("title")}
      eyebrow={t("eyebrow")}
      trailing={
        <Button asChild variant="filled" size="md">
          <Link href="/admin/organizations/new">
            <Plus aria-hidden className="size-4 stroke-[2.5]" />
            {t("newOrg.action")}
          </Link>
        </Button>
      }
    >
      {/* Quatre chiffres (ordinateur et tablette) ; les deux premiers seulement sur téléphone. */}
      <StatGroup>
        <StatCard label={t("mrrFcfa")} value={xaf(overview.mrr_xaf)} />
        <StatCard label={t("collected")} value={xaf(overview.collected_month_xaf)} />
        <StatCard className="hidden md:block" label={t("paying")} value={overview.paying} />
        <StatCard
          className="hidden md:block"
          label={t("trials")}
          value={t("trialsValue", { converted: overview.trials_converted, started: overview.trials_started })}
        />
      </StatGroup>

      <div
        className="hidden grid-cols-1 gap-5 md:grid lg:grid-cols-[var(--lg-cols)]"
        style={{ "--lg-cols": "minmax(0,2fr) minmax(0,1fr)" } as React.CSSProperties}
      >
        <section
          aria-labelledby="collected-title"
          className="squircle flex min-w-0 flex-col gap-3 rounded-[var(--radius-xl)] bg-grouped-secondary p-5 shadow-card"
        >
          <h2 id="collected-title" className="text-headline">
            {t("collectedChart")}
          </h2>
          <BarChart
            bars={months.map((m) => ({
              key: m.month,
              label: monthLabel(m.month),
              value: Math.round(m.total_xaf / 1000),
              tooltip: `${monthLabel(m.month)} · ${xaf(m.total_xaf)}`,
            }))}
            highlight={months.length - 1}
            caption={t("collectedChart")}
            columns={[t("month"), t("thousands")]}
          />
        </section>
        <ListSection header={t("byPlan")}>
          {overview.by_plan.map((p) => (
            <ListRow key={p.code} title={locale === "en" ? p.name_en : p.name} detail={<span className="tabular">{p.paying}</span>} />
          ))}
        </ListSection>
      </div>

      <section aria-labelledby="subs-title" className="flex flex-col gap-3">
        <h2 id="subs-title" className="px-4 text-title3 font-bold md:px-0">
          {t("nav.subscriptions")}
        </h2>
        <SubscriptionFilters
          status={status}
          query={q}
          labels={{
            filter: t("filter"),
            search: t("search"),
            clear: t("clearSearch"),
            options: { all: t("filters.all"), trialing: t("filters.trialing"), active: t("filters.active"), unpaid: t("filters.unpaid"), suspended: t("filters.suspended") },
          }}
        />
        {/* Ordinateur : tableau (une colonne par information) ; téléphone et tablette : liste groupée. */}
        {rows.length ? (
          <DataTable
            label={t("nav.subscriptions")}
            className="hidden lg:block"
            head={
              <>
                <th scope="col" className={th}>{t("colOrganization")}</th>
                <th scope="col" className={th}>{t("colPlan")}</th>
                <th scope="col" className={cn(th, "text-right")}>{t("colBranches")}</th>
                <th scope="col" className={th}>{t("colPeriod")}</th>
                <th scope="col" className={th}>{t("colLastPayment")}</th>
                <th scope="col" className={th}>{t("colStatus")}</th>
              </>
            }
          >
            {rows.map((r) => (
              <tr key={r.organization_id} className="transition-colors hover:bg-fill-tertiary/50">
                <td className={td}>
                  <Link href={href(r)} data-row-link className="flex min-h-11 items-center gap-3">
                    {icon(r)}
                    <span className="flex min-w-0 flex-col">
                      <span className="font-semibold text-accent-text">{r.organization}</span>
                      <span className="text-footnote text-label-secondary">{tOrg(r.org_type as Parameters<typeof tOrg>[0])}</span>
                    </span>
                  </Link>
                </td>
                <td className={td}>{planName(r)}</td>
                <td className={cn(td, "text-right tabular")}>{r.branches}</td>
                <td className={cn(td, "whitespace-nowrap")}>{due(r)}</td>
                <td className={cn(td, "whitespace-nowrap text-label-secondary tabular")}>
                  {r.status === "pilot"
                    ? "—"
                    : r.last_payment
                      ? t("paymentShort", { date: day(r.last_payment.paid_at), amount: amount(r.last_payment.total_xaf) })
                      : t("noPayment")}
                </td>
                <td className={td}>{badge(r)}</td>
              </tr>
            ))}
          </DataTable>
        ) : null}
        <ListSection className={rows.length ? "lg:hidden" : undefined}>
          {rows.length ? null : <EmptyState variant="inline" title={t("empty")} icon={<CreditCard />} />}
          {rows.map((r) => (
            <ListRow
              key={r.organization_id}
              href={href(r)}
              icon={icon(r)}
              title={<span className="font-semibold">{r.organization}</span>}
              subtitle={summary(r)}
              accessory={badge(r)}
            />
          ))}
        </ListSection>
      </section>

      <PlatformNavList pendingAds={overview.pending_campaigns} />
    </AdminPage>
  );
}
