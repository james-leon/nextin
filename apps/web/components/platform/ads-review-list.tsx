"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Megaphone } from "lucide-react";
import { SplitRow } from "@/components/admin/master-detail";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ListIcon, ListSection } from "@/components/ui/list";
import { cn } from "@/lib/cn";

export const ADS_TABS = ["pending", "active", "all"] as const;
export type AdsTab = (typeof ADS_TABS)[number];

export type ReviewRow = {
  id: string;
  name: string;
  status: string;
  owner: string;
  packageName: string;
  /** « Or · 30 jours » ou période. */
  detail: string;
  tone: "neutral" | "accent" | "orange" | "green" | "red" | "navy";
  statusLabel: string;
  house: boolean;
};

/**
 * Liste de la modération (maquette v2 25) : filtres « À valider · n », « En cours », « Toutes » (dans l'adresse,
 * `?tab=`), lignes surlignées quand la campagne est affichée à droite. Le gabarit ne lit pas l'adresse : le filtre se
 * fait ici, sur les campagnes chargées par le serveur.
 */
export function AdsReviewList({
  rows,
  labels,
}: {
  rows: ReviewRow[];
  labels: { filter: string; tabs: Record<AdsTab, string>; empty: string };
}) {
  const params = useSearchParams();
  const raw = params.get("tab");
  const tab: AdsTab = ADS_TABS.includes(raw as AdsTab) ? (raw as AdsTab) : "pending";
  const shown = rows.filter((r) =>
    tab === "pending" ? r.status === "pending_review" : tab === "active" ? ["active", "paused", "awaiting_payment"].includes(r.status) : true,
  );
  return (
    <>
      <nav aria-label={labels.filter} className="px-4 md:px-0">
        <ul role="list" className="flex gap-2 scroll-fade-x pb-1">
          {ADS_TABS.map((k) => (
            <li key={k}>
              <Link
                href={`/admin/ads?tab=${k}`}
                aria-current={tab === k ? "page" : undefined}
                className={cn(
                  "pressable inline-flex min-h-11 items-center rounded-full px-4 text-subheadline whitespace-nowrap",
                  tab === k ? "bg-accent-tint font-semibold text-accent-on-tint" : "bg-fill-tertiary text-label",
                )}
              >
                {labels.tabs[k]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <ListSection>
        {shown.length ? null : <EmptyState variant="inline" title={labels.empty} icon={<Megaphone />} />}
        {shown.map((r) => (
          <SplitRow
            key={r.id}
            segment={r.id}
            href={`/admin/ads/${r.id}?tab=${tab}`}
            icon={
              <ListIcon color={r.house ? "var(--orange-fill)" : "var(--accent-fill)"}>
                <Megaphone />
              </ListIcon>
            }
            title={<span className="font-semibold">{r.name}</span>}
            subtitle={`${r.owner} · ${r.detail}`}
            accessory={
              <Badge tone={r.tone} shape="pill">
                {r.statusLabel}
              </Badge>
            }
          />
        ))}
      </ListSection>
    </>
  );
}
