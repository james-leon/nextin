"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { formatXaf } from "@nextin/shared";
import { PLAN_FEATURES, type BillingPeriod, type SubscriptionStatus } from "@nextin/shared/billing";
import { checkout } from "@/app/(staff)/app/o/[orgId]/_actions/billing";
import { FormError } from "@/components/auth/form-error";
import { Badge } from "@/components/ui/badge";
import { BottomBar } from "@/components/ui/bottom-bar";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { payAmount } from "@/lib/billing/pay-amount";
import type { OpenInvoice, PlanOffer } from "@/lib/billing/types";
import { cn } from "@/lib/cn";

type Props = {
  orgId: string;
  plans: PlanOffer[];
  currentPlanId: string | null;
  status: SubscriptionStatus | null;
  /** Période payée en cours (descente de formule programmée plutôt que facturée). */
  paidPeriodRunning: boolean;
  initialPeriod: BillingPeriod;
  branches: number;
  /** Formule mise en avant (formule d'essai pendant l'essai). */
  preferredCode: string | null;
  organizationName: string;
  /** Contact Wintek pour les formules sur devis (réglages de la plateforme). */
  contact: { email: string | null; phone: string | null };
  /** Facture ouverte : son total s'affiche sur « Payer » si elle sera réutilisée (`payAmount`). */
  openInvoice?: OpenInvoice | null;
  /** Taux de TVA de la plateforme : le bouton affiche le total TTC de la facture quand il est > 0. */
  vatRate?: number;
};

/** Choix de la formule et de la période ; une seule action principale (payer, monter ou programmer). */
export function PlanPicker({ orgId, plans, currentPlanId, status, paidPeriodRunning, initialPeriod, branches, preferredCode, organizationName, contact, openInvoice, vatRate = 0 }: Props) {
  const t = useTranslations("billing");
  const te = useTranslations("errors");
  const locale = useLocale() as "fr" | "en";
  const [period, setPeriod] = useState<BillingPeriod>(initialPeriod);
  const payable = (p: PlanOffer) => p.fits && !p.quote_only;
  const firstFit = plans.find((p) => p.id === currentPlanId && payable(p)) ?? plans.find((p) => p.code === preferredCode && payable(p)) ?? plans.find(payable);
  const [selectedId, setSelectedId] = useState<string | null>(firstFit?.id ?? null);
  // Téléphone : une formule affichée à la fois, choisie dans le sélecteur du haut (pas de défilement interminable).
  const [viewId, setViewId] = useState<string | null>(firstFit?.id ?? plans[0]?.id ?? null);
  const [state, action, pending] = useActionState(checkout.bind(null, orgId), null);

  const selected = plans.find((p) => p.id === selectedId) ?? null;
  const current = plans.find((p) => p.id === currentPlanId) ?? null;
  const quote = selected ? selected[period] : null;
  const name = (p: PlanOffer) => (locale === "en" ? (p.name_en ?? p.name) : p.name);
  const description = (p: PlanOffer) => (locale === "en" ? (p.description_en ?? p.description) : p.description);
  const xaf = (n: number) => formatXaf(n, locale);
  const num = (n: number) => n.toLocaleString(locale === "fr" ? "fr-FR" : "en-US");
  const limitLines = (p: PlanOffer) => [
    t("includedBranches", { count: p.included_branches }),
    ...(p.extra_branch_price_xaf != null ? [t("extraBranch", { price: xaf(p.extra_branch_price_xaf) })] : []),
    p.max_services != null ? t("servicesLimit", { count: p.max_services }) : t("servicesUnlimited"),
    p.max_counters != null ? t("countersLimit", { count: p.max_counters }) : t("countersUnlimited"),
    p.max_displays != null ? t("displaysLimit", { count: p.max_displays }) : t("displaysUnlimited"),
    p.max_users != null ? t("usersLimit", { count: p.max_users }) : t("usersUnlimited"),
    p.tickets_per_month != null ? t("ticketsQuota", { count: num(p.tickets_per_month) }) : t("ticketsUnlimited"),
    p.whatsapp_quota != null ? t("whatsappQuota", { count: num(p.whatsapp_quota) }) : t("whatsappUnlimited"),
    p.history_months != null ? t("historyMonths", { count: p.history_months }) : t("historyUnlimited"),
  ];
  const contactHref = contact.email
    ? `mailto:${contact.email}?subject=${encodeURIComponent(t("contactSubject", { organization: organizationName }))}`
    : contact.phone
      ? `tel:${contact.phone.replace(/\s+/g, "")}`
      : null;

  let label = t("choose");
  if (selected && quote) {
    const amount = xaf(payAmount(quote.total, openInvoice, selected.id, period, vatRate));
    const isDowngrade = !!current && status === "active" && paidPeriodRunning && selected.base_price_xaf < current.base_price_xaf;
    const isUpgrade = !!current && status === "active" && paidPeriodRunning && selected.base_price_xaf > current.base_price_xaf;
    // TVA > 0 : montant TTC (celui de la facture), signalé dans le libellé ; TVA à 0 : libellé inchangé.
    const vat = vatRate > 0;
    label = isDowngrade
      ? t("schedule", { plan: name(selected) })
      : isUpgrade
        ? t(vat ? "upgradeVat" : "upgrade", { plan: name(selected), amount })
        : t(vat ? "payVat" : "pay", { amount });
  }

  return (
    <section id="plans" aria-labelledby="plans-title" className="flex scroll-mt-20 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3 px-4">
        <h2 id="plans-title" className="text-title3 font-bold">
          {t("plansTitle")}
        </h2>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <SegmentedControl
            label={t("periodLabel")}
            value={period}
            onValueChange={setPeriod}
            options={[
              { value: "monthly", label: t("monthly") },
              { value: "annual", label: t("annual") },
            ]}
            className="w-56 max-w-full"
          />
          <Badge tone="green">{t("annualSaving")}</Badge>
        </div>
      </div>

      {plans.length > 1 ? (
        <SegmentedControl
          label={t("plansTitle")}
          value={viewId ?? ""}
          onValueChange={(id) => {
            setViewId(id);
            const p = plans.find((x) => x.id === id);
            if (p && payable(p)) setSelectedId(id);
          }}
          options={plans.map((p) => ({ value: p.id, label: name(p) }))}
          className="md:hidden"
        />
      ) : null}

      <div role="radiogroup" aria-labelledby="plans-title" className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => {
          const q = p[period];
          // Sur devis : pas de prix ni de paiement en ligne, un contact.
          if (p.quote_only) {
            return (
              <div
                key={p.id}
                className={cn(
                  "squircle flex flex-col gap-3 rounded-[var(--radius-xl)] bg-grouped-secondary p-5 shadow-card",
                  plans.length > 1 && p.id !== viewId && "hidden md:flex",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-headline">{name(p)}</span>
                  {p.id === currentPlanId ? <Badge tone="accent">{t("current")}</Badge> : null}
                </span>
                <span className="text-subheadline text-label-secondary">{description(p) ?? t("quoteBody")}</span>
                <span className="text-title1 font-bold">{t("quoteOnly")}</span>
                <ul className="flex flex-col gap-1.5 text-subheadline">
                  {[t("quoteBody"), ...PLAN_FEATURES.filter((f) => p.features[f]).map((f) => t(`features.${f}`))].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[2.5] text-accent-text" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                {contactHref ? (
                  <Button asChild variant="tinted" block className="mt-auto">
                    <a href={contactHref}>{t("contactUs")}</a>
                  </Button>
                ) : null}
              </div>
            );
          }
          const isSelected = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={!p.fits}
              onClick={() => setSelectedId(p.id)}
              style={isSelected ? { boxShadow: "0 0 0 2px var(--accent-fill)" } : undefined}
              className={cn(
                "pressable squircle flex flex-col gap-3 rounded-[var(--radius-xl)] bg-grouped-secondary p-5 text-left shadow-card transition-shadow",
                "focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--accent-tint)]",
                !p.fits && "opacity-60",
                plans.length > 1 && p.id !== viewId && "hidden md:flex",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-headline">{name(p)}</span>
                {p.id === currentPlanId ? <Badge tone="accent">{t("current")}</Badge> : null}
              </span>
              {description(p) ? <span className="text-subheadline text-label-secondary">{description(p)}</span> : null}
              <span className="flex flex-col">
                <span className="flex items-baseline gap-2">
                  <span className="tabular text-title1 font-bold">{xaf(q.total)}</span>
                  {q.discount > 0 ? <s className="tabular text-subheadline text-label-secondary">{xaf(q.subtotal)}</s> : null}
                </span>
                <span className="text-footnote text-label-secondary">
                  {period === "annual" ? t("perYear") : t("perMonth")} · {t("priceFor", { count: branches })}
                </span>
                {period === "annual" && p.annual_free_months > 0 ? (
                  <span className="text-footnote text-green-text">{t("annualSavingValue", { amount: xaf(q.monthly * p.annual_free_months) })}</span>
                ) : null}
              </span>
              <ul className="flex flex-col gap-1.5 text-subheadline">
                {[...limitLines(p), ...PLAN_FEATURES.filter((f) => p.features[f]).map((f) => t(`features.${f}`))].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[2.5] text-accent-text" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              {!p.fits ? <span className="text-footnote text-orange-text">{t("doesNotFit")}</span> : null}
            </button>
          );
        })}
      </div>
      <p className="px-4 text-footnote text-label-secondary">
        {vatRate > 0 ? t("vatNoteRate", { rate: vatRate.toLocaleString(locale === "fr" ? "fr-FR" : "en-US") }) : t("vatNote")} {status === "active" && paidPeriodRunning ? t("upgradeNote") : null}
      </p>

      {/* `contents` : la barre colle au bas de la section (le formulaire ne crée pas de boîte). */}
      <form action={action} className="contents">
        <input type="hidden" name="planId" value={selectedId ?? ""} />
        <input type="hidden" name="period" value={period} />
        <BottomBar>
          <FormError message={state && !state.ok ? te(state.error) : null} />
          <Button type="submit" block disabled={!selected} loading={pending} loadingLabel={t("paying")}>
            {label}
          </Button>
        </BottomBar>
      </form>
    </section>
  );
}
