"use client";

import { useActionState, useEffect } from "react";
import { cn } from "@/lib/cn";
import { useTranslations } from "next-intl";
import { ENTITLEMENT_LIMITS, type EntitlementLimit } from "@nextin/shared/billing";
import { setLimits } from "@/app/(staff)/admin/actions";
import { FormError } from "@/components/auth/form-error";
import { useFormErrors } from "@/components/admin/use-form-errors";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

const LABELS: Record<EntitlementLimit, string> = {
  included_branches: "includedBranches",
  max_services: "maxServices",
  max_counters: "maxCounters",
  max_displays: "maxDisplays",
  max_users: "maxUsers",
  tickets_per_month: "ticketsPerMonth",
  whatsapp_quota: "whatsappQuota",
  history_months: "historyMonths",
};

/**
 * Limites sur mesure d'un client (formule sur devis) : chaque champ vide reprend la valeur de la formule, « illimité »
 * lève la limite. Motif obligatoire, journalisé par la base.
 */
export function LimitsForm({
  subscriptionId,
  overrides,
  plan,
  formId,
  onPending,
}: {
  /** Dans une feuille (console, LOT 6b) : formulaire sans carte, envoyé par le bouton du pied de la feuille. */
  formId?: string;
  onPending?: (pending: boolean) => void;
  subscriptionId: string;
  overrides: Partial<Record<EntitlementLimit, number | null>>;
  plan: Partial<Record<EntitlementLimit, number | null>>;
}) {
  const t = useTranslations("platform");
  const tb = useTranslations("billing");
  const ta = useTranslations("admin");
  const [state, action, pending] = useActionState(setLimits, null);
  const { field, top } = useFormErrors(state);
  useEffect(() => onPending?.(pending), [pending, onPending]);
  const shown = (v: number | null | undefined) => (v === null ? tb("unlimited").toLowerCase() : v === undefined ? "" : String(v));
  return (
    <form
      id={formId}
      action={action}
      noValidate
      aria-labelledby={formId ? undefined : "limits-title"}
      className={cn("flex flex-col gap-4", formId ? "pt-2" : "squircle rounded-[var(--radius-xl)] bg-grouped-secondary p-5 shadow-card")}
    >
      {formId ? null : (
        <h2 id="limits-title" className="text-headline">
          {t("limitsTitle")}
        </h2>
      )}
      <p className={cn("text-footnote text-label-secondary", !formId && "-mt-2")}>{t("limitsFooter")}</p>
      <FormError message={top} />
      <input type="hidden" name="subscriptionId" value={subscriptionId} />
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 md:grid-cols-2">
        {ENTITLEMENT_LIMITS.map((k) => (
          <TextField
            key={k}
            name={k}
            label={t(`planFields.${LABELS[k]}` as Parameters<typeof t>[0])}
            defaultValue={k in overrides ? shown(overrides[k]) : ""}
            placeholder={t("limitsPlaceholder", { value: shown(plan[k]) || tb("unlimited").toLowerCase() })}
            error={field(k)}
          />
        ))}
      </div>
      <TextField name="reason" label={t("reason")} hint={t("reasonHint")} maxLength={200} required error={field("reason")} />
      {formId ? null : (
        <Button type="submit" variant="tinted" loading={pending} loadingLabel={ta("saving")} className="self-start">
          {t("limitsSave")}
        </Button>
      )}
    </form>
  );
}
