"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { ChevronLeft, CreditCard, Layers, Mail, Megaphone, SlidersHorizontal, UserRound } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ListIcon, ListRow, ListSection } from "@/components/ui/list";
import { cn } from "@/lib/cn";
import { SidebarPanel } from "@/components/shell/sidebar-shell";
import { initialsOf } from "@/lib/text/initials";

const ITEMS = [
  { key: "subscriptions", href: "/admin", icon: CreditCard, color: "var(--brand-tile)" },
  { key: "plans", href: "/admin/plans", icon: Layers, color: "var(--icon-indigo)" },
  { key: "ads", href: "/admin/ads", icon: Megaphone, color: "var(--orange-fill)" },
  { key: "emails", href: "/admin/emails", icon: Mail, color: "var(--accent-fill)" },
  { key: "settings", href: "/admin/settings", icon: SlidersHorizontal, color: "var(--icon-gray)" },
] as const;

const rowClass = "pressable flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-callout";

function activeKey(pathname: string) {
  return [...ITEMS].reverse().find((i) =>
    i.href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/subscriptions") || pathname.startsWith("/admin/invoices") : pathname.startsWith(i.href),
  )?.key;
}

/**
 * Barre latérale de la console Wintek (maquette v2 25), bleu nuit unie : logo, « Console Wintek », rubriques
 * (pastille du nombre de campagnes à valider sur « Publicité »), « Mon compte », puis la personne connectée en bas.
 */
export function PlatformSidebar({ hasOrgs = true, pendingAds = 0, userName }: { hasOrgs?: boolean; pendingAds?: number; userName: string | null }) {
  const t = useTranslations("platform");
  const ta = useTranslations("admin");
  const pathname = usePathname();
  const active = activeKey(pathname);
  return (
    <SidebarPanel>
      <div className="flex flex-col gap-1 px-2">
        <Logo className="h-9" />
        <p className="truncate text-subheadline font-semibold text-label-secondary">{t("title")}</p>
      </div>
      <nav aria-label={t("title")} className="flex flex-col gap-4">
        <ul role="list" className="flex flex-col gap-0.5">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const on = active === item.key;
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(rowClass, on ? "bg-accent-tint font-semibold text-label" : "text-label-secondary hover:bg-fill-tertiary hover:text-label")}
                >
                  <Icon aria-hidden className="size-5 stroke-[1.75]" />
                  <span className="flex-1">{t(`nav.${item.key}`)}</span>
                  {item.key === "ads" && pendingAds > 0 ? (
                    <span className="rounded-full bg-orange px-2 py-0.5 text-caption font-semibold text-navy tabular">
                      <span className="sr-only">{t("pendingAds", { count: pendingAds })}</span>
                      <span aria-hidden>{pendingAds}</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
        <ul role="list" className="flex flex-col gap-0.5">
          <li>
            <Link href={`/app/settings?from=${encodeURIComponent(pathname)}`} className={cn(rowClass, "text-label-secondary hover:bg-fill-tertiary hover:text-label")}>
              <UserRound aria-hidden className="size-5 stroke-[1.75]" />
              {t("nav.account")}
            </Link>
          </li>
          {hasOrgs ? (
            <li>
              <Link href="/app" className={cn(rowClass, "text-label-secondary hover:bg-fill-tertiary hover:text-label")}>
                <ChevronLeft aria-hidden className="size-5 stroke-[1.75]" />
                {ta("nav.organizations")}
              </Link>
            </li>
          ) : null}
        </ul>
      </nav>
      <div className="mt-auto flex items-center gap-2.5 px-2.5 py-2">
        <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-caption font-semibold text-on-accent">
          {userName ? initialsOf(userName) : "W"}
        </span>
        <span className="min-w-0 truncate text-footnote text-label-secondary">
          {userName ? `${userName} · ${t("superAdmin")}` : t("superAdmin")}
        </span>
      </div>
    </SidebarPanel>
  );
}

/**
 * Navigation de la console sur téléphone (sans barre latérale) : liste groupée des rubriques, en bas de la vue
 * d'ensemble (navigation par listes, comme Réglages d'iPhone).
 */
export function PlatformNavList({ pendingAds = 0 }: { pendingAds?: number }) {
  const t = useTranslations("platform");
  const pathname = usePathname();
  return (
    <ListSection header={t("title")} className="md:hidden">
      {ITEMS.filter((i) => i.key !== "subscriptions").map((item) => {
        const Icon = item.icon;
        return (
          <ListRow
            key={item.key}
            href={item.href}
            icon={
              <ListIcon color={item.color}>
                <Icon />
              </ListIcon>
            }
            title={t(`nav.${item.key}`)}
            detail={item.key === "ads" && pendingAds > 0 ? t("pendingAdsShort", { count: pendingAds }) : undefined}
          />
        );
      })}
      <ListRow
        href={`/app/settings?from=${encodeURIComponent(pathname)}`}
        icon={
          <ListIcon color="var(--icon-gray)">
            <UserRound />
          </ListIcon>
        }
        title={t("nav.account")}
      />
    </ListSection>
  );
}
