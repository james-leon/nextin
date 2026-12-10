import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Layers, MessageCircle, Plus, Ticket } from "lucide-react";
import { formatXaf } from "@nextin/shared";
import { isLocale, type Locale } from "@nextin/shared/i18n";
import { AdminPage } from "@/components/admin/admin-page";
import { Badge } from "@/components/ui/badge";
import { DataTable, td, th } from "@/components/ui/data-table";
import { ListIcon, ListRow, ListSection } from "@/components/ui/list";
import { cn } from "@/lib/cn";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("platform");
  return { title: t("plansTitle") };
}

type LimitKey = "included_branches" | "max_services" | "max_counters" | "max_displays" | "max_users" | "tickets_per_month" | "whatsapp_quota" | "history_months";
const ROWS: { key: LimitKey; label: string }[] = [
  { key: "included_branches", label: "includedBranches" },
  { key: "max_services", label: "maxServices" },
  { key: "max_counters", label: "maxCounters" },
  { key: "max_displays", label: "maxDisplays" },
  { key: "max_users", label: "maxUsers" },
  { key: "tickets_per_month", label: "ticketsPerMonth" },
  { key: "whatsapp_quota", label: "whatsappQuota" },
  { key: "history_months", label: "historyMonths" },
];

/**
 * Formules et extensions (maquette v2 25) : les formules côte à côte (la formule d'essai surlignée), une colonne
 * ouvre sa fiche ; puis les extensions de quota (« En vente » / « Retiré ») et « Nouvelle extension ». Valeurs lues
 * dans la base (aucune en dur). Téléphone et tablette : liste des formules.
 */
export default async function PlansPage() {
  const t = await getTranslations("platform");
  const tb = await getTranslations("billing");
  const ta = await getTranslations("admin");
  const current = await getLocale();
  const locale: Locale = isLocale(current) ? current : "fr";
  const supabase = await getSupabaseServerClient();
  const [{ data: plans }, { data: packs }] = await Promise.all([
    supabase
      .from("plans")
      .select("id, name, name_en, base_price_xaf, included_branches, max_services, max_counters, max_displays, max_users, tickets_per_month, whatsapp_quota, history_months, quote_only, trial_eligible, active")
      .order("sort_order"),
    supabase.from("quota_packs").select("id, kind, quantity, price_xaf, name, name_en, active").order("sort_order"),
  ]);
  const xaf = (n: number) => formatXaf(n, locale);
  const count = (n: number) => new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB").format(n);
  const list = plans ?? [];
  const name = (p: { name: string; name_en: string | null }) => (locale === "en" ? (p.name_en ?? p.name) : p.name);
  const price = (p: (typeof list)[number]) =>
    p.quote_only ? t("planQuote") : p.trial_eligible ? t("planPriceTrial", { price: xaf(p.base_price_xaf) }) : t("planPriceMonth", { price: xaf(p.base_price_xaf) });
  const value = (p: (typeof list)[number], key: LimitKey) => {
    const v = p[key];
    if (key === "included_branches" && p.quote_only) return t("planCustom");
    if (v === null) return t("unlimited");
    return key === "history_months" ? t("historyValue", { count: v }) : count(v);
  };

  return (
    <AdminPage title={t("plansTitle")} eyebrow={t("title")}>
      {/* Ordinateur : formules côte à côte. */}
      <div className="hidden flex-col gap-2 lg:flex">
        <DataTable
          label={t("plansTitle")}
          head={
            <>
              <th scope="col" className={th}>
                <span className="sr-only">{t("colPlan")}</span>
              </th>
              {list.map((p) => (
                <th key={p.id} scope="col" className={cn(th, "normal-case", p.trial_eligible && "bg-accent-tint")}>
                  <Link href={`/admin/plans/${p.id}`} aria-label={t("planOpen", { name: name(p) })} data-row-link className="flex min-h-11 flex-col justify-center">
                    <span className="flex items-center gap-2 text-headline text-label">
                      {name(p)}
                      {p.active ? null : <Badge>{ta("inactive")}</Badge>}
                    </span>
                    <span className="text-footnote text-label-secondary tabular">{price(p)}</span>
                  </Link>
                </th>
              ))}
            </>
          }
        >
          {ROWS.map((r) => (
            <tr key={r.key}>
              <th scope="row" className={cn(td, "font-normal text-label-secondary")}>
                {t(`planFields.${r.label}` as Parameters<typeof t>[0])}
              </th>
              {list.map((p) => (
                <td key={p.id} className={cn(td, "tabular", p.trial_eligible && "bg-accent-tint")}>
                  {value(p, r.key)}
                </td>
              ))}
            </tr>
          ))}
        </DataTable>
        <p className="px-4 text-footnote text-label-secondary">
          {t("plansHint")} {t("planNote")}
        </p>
      </div>

      {/* Téléphone et tablette : une ligne par formule. */}
      <ListSection footer={t("planNote")} className="lg:hidden">
        {list.map((p) => (
          <ListRow
            key={p.id}
            href={`/admin/plans/${p.id}`}
            icon={
              <ListIcon color="var(--accent-fill)">
                <Layers />
              </ListIcon>
            }
            title={<span className="font-semibold">{name(p)}</span>}
            subtitle={p.quote_only ? price(p) : `${price(p)} · ${tb("includedBranches", { count: p.included_branches })}`}
            detail={p.active ? undefined : <Badge>{ta("inactive")}</Badge>}
            accessory="chevron"
          />
        ))}
      </ListSection>

      {/* Pas de classe arbitraire (feuille commune) : largeur de lecture en style en ligne. */}
      <div style={{ maxWidth: "42rem" }}>
      <ListSection header={t("packsTitle")} footer={t("packsFooter")}>
        {(packs ?? []).map((k) => (
          <ListRow
            key={k.id}
            href={`/admin/plans/packs/${k.id}`}
            icon={<ListIcon color={k.kind === "tickets" ? "var(--accent-fill)" : "var(--green-fill)"}>{k.kind === "tickets" ? <Ticket /> : <MessageCircle />}</ListIcon>}
            title={locale === "en" ? (k.name_en ?? k.name) : k.name}
            subtitle={xaf(k.price_xaf)}
            detail={
              <Badge shape="pill" tone={k.active ? "green" : "neutral"}>
                {k.active ? t("packOnSale") : t("packWithdrawn")}
              </Badge>
            }
            accessory="chevron"
          />
        ))}
        <ListRow
          href="/admin/plans/packs/new"
          icon={
            <ListIcon color="var(--accent-fill)">
              <Plus />
            </ListIcon>
          }
          title={<span className="text-accent-text">{t("packNew")}</span>}
          accessory="chevron"
        />
      </ListSection>
      </div>
    </AdminPage>
  );
}
