import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { SlidersHorizontal } from "lucide-react";
import { CAMPAIGN_STATUS_TONE } from "@nextin/shared/ads";
import { isLocale } from "@nextin/shared/i18n";
import { MasterDetail } from "@/components/admin/master-detail";
import { SplitListPane } from "@/components/admin/split-pane";
import { AdsReviewList, type ReviewRow } from "@/components/platform/ads-review-list";
import { IconLink } from "@/components/ui/button";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Modération des publicités (maquette v2 25) : campagnes à gauche (à valider d'abord, les plus anciennes en tête),
 * validation à droite. « Formules et secteurs » s'ouvre en pleine largeur.
 */
export default async function PlatformAdsLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("adsAdmin");
  const tp = await getTranslations("platform");
  const ta = await getTranslations("ads");
  const current = await getLocale();
  const locale = isLocale(current) ? current : "fr";
  const supabase = await getSupabaseServerClient();
  const [{ data: campaigns }, { data: packages }] = await Promise.all([
    supabase
      .from("ad_campaigns")
      .select("id, name, status, package_code, submitted_at, created_at, organization_id, advertiser:advertisers(name), organization:organizations(name)")
      .order("created_at", { ascending: false })
      .limit(300),
    supabase.from("ad_packages").select("code, name, name_en, duration_days"),
  ]);
  const pkgs = new Map((packages ?? []).map((p) => [p.code, p]));
  const list = [...(campaigns ?? [])].sort((a, b) =>
    // À valider : la plus ancienne demande d'abord ; le reste du plus récent au plus ancien.
    a.status === "pending_review" && b.status === "pending_review" ? (a.submitted_at ?? "").localeCompare(b.submitted_at ?? "") : 0,
  );
  const pending = list.filter((c) => c.status === "pending_review").length;
  const rows: ReviewRow[] = list.map((c) => {
    const pkg = pkgs.get(c.package_code);
    const pkgName = pkg ? (locale === "en" ? pkg.name_en : pkg.name) : c.package_code;
    return {
      id: c.id,
      name: c.name,
      status: c.status,
      house: !!c.organization_id,
      owner: c.organization_id ? `${c.organization?.name ?? ""} · ${ta("house")}` : (c.advertiser?.name ?? ""),
      packageName: pkgName,
      detail: pkgName,
      tone: CAMPAIGN_STATUS_TONE[c.status],
      statusLabel: ta(`status.${c.status}`),
    };
  });

  const pane = (
    <SplitListPane
      title={t("title")}
      eyebrow={tp("title")}
      trailing={<IconLink href="/admin/ads/packages" label={t("packagesTitle")} icon={<SlidersHorizontal />} />}
    >
      <AdsReviewList
        rows={rows}
        labels={{
          filter: t("title"),
          tabs: { pending: tp("adsFilters.pending", { count: pending }), active: tp("adsFilters.running"), all: tp("adsFilters.all") },
          empty: tp("adsEmpty"),
        }}
      />
      <p className="px-4 text-footnote text-label-secondary">
        <Link href="/admin/ads/packages" className="inline-flex min-h-11 items-center text-accent-text">
          {tp("adsSettingsNote")}
        </Link>
      </p>
    </SplitListPane>
  );

  return (
    <MasterDetail list={pane} full={["packages"]}>
      {children}
    </MasterDetail>
  );
}
