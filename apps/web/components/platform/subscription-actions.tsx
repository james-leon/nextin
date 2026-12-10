"use client";

import { useActionState, useCallback, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Ban, CalendarPlus, Layers, Percent, RotateCcw, SlidersHorizontal } from "lucide-react";
import { applyDiscount, changePlan, grantDays, setSuspension } from "@/app/(staff)/admin/actions";
import { FormError } from "@/components/auth/form-error";
import { useFormErrors } from "@/components/admin/use-form-errors";
import { Button } from "@/components/ui/button";
import { ListIcon, ListRow, ListSection } from "@/components/ui/list";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { Sheet } from "@/components/ui/sheet";
import { TextField } from "@/components/ui/text-field";
import type { ActionResult } from "@/lib/auth/errors";
import type { EntitlementLimit } from "@nextin/shared/billing";
import { LimitsForm } from "./limits-form";

type Props = {
  subscriptionId: string;
  organizationId: string;
  planId: string;
  plans: { id: string; name: string }[];
  suspendedForModeration: boolean;
  overrides: Partial<Record<EntitlementLimit, number | null>>;
  plan: Partial<Record<EntitlementLimit, number | null>>;
};

type Action = (p: ActionResult | null, d: FormData) => Promise<ActionResult>;

/**
 * Actions commerciales sur un abonnement (maquette v2 25) : liste groupée « Actions » — offrir des jours, appliquer
 * une remise, changer de formule, limites sur mesure, suspendre (en rouge). Chaque ligne ouvre une feuille avec un
 * motif obligatoire (journal d'audit). La page passe une `key` qui change après chaque action réussie (nouvel
 * événement) : les feuilles se referment d'elles-mêmes.
 */
export function SubscriptionActions({ subscriptionId, organizationId, planId, plans, suspendedForModeration, overrides, plan }: Props) {
  const t = useTranslations("platform");
  return (
    <ListSection header={t("actions")} footer={t("actionsFooter")}>
      <ActionRow icon={<CalendarPlus />} color="var(--green-fill)" title={t("grantDays")} action={grantDays} submit={t("grant")}>
        {(field) => (
          <>
            <input type="hidden" name="subscriptionId" value={subscriptionId} />
            <TextField name="days" type="number" inputMode="numeric" min={1} max={365} defaultValue={7} label={t("days")} error={field("days")} />
            <Reason field={field} />
          </>
        )}
      </ActionRow>
      <DiscountRow subscriptionId={subscriptionId} organizationId={organizationId} />
      <ActionRow icon={<Layers />} color="var(--icon-indigo)" title={t("changePlan")} action={changePlan} submit={t("apply")}>
        {(field) => (
          <>
            <input type="hidden" name="subscriptionId" value={subscriptionId} />
            <SelectField name="planId" label={t("plan")} defaultValue={planId} options={plans.map((p) => ({ value: p.id, label: p.name }))} />
            <Reason field={field} />
          </>
        )}
      </ActionRow>
      <LimitsRow subscriptionId={subscriptionId} overrides={overrides} plan={plan} />
      <ActionRow
        icon={suspendedForModeration ? <RotateCcw /> : <Ban />}
        color={suspendedForModeration ? "var(--green-fill)" : "var(--red-fill)"}
        title={suspendedForModeration ? t("reactivate") : t("suspend")}
        description={suspendedForModeration ? undefined : t("suspendConfirmBody")}
        destructive={!suspendedForModeration}
        action={setSuspension}
        submit={suspendedForModeration ? t("reactivate") : t("suspend")}
      >
        {(field) => (
          <>
            <input type="hidden" name="subscriptionId" value={subscriptionId} />
            <input type="hidden" name="organizationId" value={organizationId} />
            <input type="hidden" name="suspended" value={suspendedForModeration ? "false" : "true"} />
            <Reason field={field} />
          </>
        )}
      </ActionRow>
    </ListSection>
  );
}

function Reason({ field }: { field: (name: string) => string | undefined }) {
  const t = useTranslations("platform");
  return <TextField name="reason" label={t("reason")} hint={t("reasonHint")} maxLength={200} required error={field("reason")} />;
}

/** Ligne d'action : ouvre une feuille avec le formulaire, envoyé par le bouton du pied de la feuille. */
function ActionRow({
  icon,
  color,
  title,
  description,
  action,
  submit,
  destructive,
  children,
}: {
  icon: ReactNode;
  color: string;
  title: string;
  description?: string;
  action: Action;
  submit: string;
  destructive?: boolean;
  children: (field: (name: string) => string | undefined) => ReactNode;
}) {
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(action, null);
  const { field, top } = useFormErrors(state);
  const formId = `action-${title.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <>
      <ListRow
        onClick={() => setOpen(true)}
        destructive={destructive}
        icon={<ListIcon color={color}>{icon}</ListIcon>}
        title={title}
        accessory="chevron"
      />
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        closeLabel={tc("close")}
        footer={
          <Button type="submit" form={formId} block variant={destructive ? "destructive" : "filled"} loading={pending}>
            {submit}
          </Button>
        }
      >
        <form id={formId} action={formAction} noValidate className="flex flex-col gap-4 pt-2">
          <FormError message={top} />
          {children(field)}
        </form>
      </Sheet>
    </>
  );
}

function DiscountRow({ subscriptionId, organizationId }: { subscriptionId: string; organizationId: string }) {
  const t = useTranslations("platform");
  const [kind, setKind] = useState<"percent" | "fixed_xaf">("percent");
  return (
    <ActionRow icon={<Percent />} color="var(--orange-fill)" title={t("discountTitle")} action={applyDiscount} submit={t("applyDiscount")}>
      {(field) => (
        <>
          <input type="hidden" name="subscriptionId" value={subscriptionId} />
          <input type="hidden" name="organizationId" value={organizationId} />
          <SegmentedControl
            label={t("discountKind")}
            value={kind}
            onValueChange={setKind}
            options={[
              { value: "percent", label: t("percent") },
              { value: "fixed_xaf", label: t("fixed") },
            ]}
          />
          <input type="hidden" name="kind" value={kind} />
          <div className="grid grid-cols-2 gap-3">
            <TextField name="value" type="number" inputMode="numeric" min={1} label={t("value")} defaultValue={kind === "percent" ? 10 : 5000} key={kind} error={field("value")} />
            <TextField name="invoices" type="number" inputMode="numeric" min={1} max={24} label={t("invoicesCount")} defaultValue={1} error={field("invoices")} />
          </div>
          <Reason field={field} />
        </>
      )}
    </ActionRow>
  );
}

function LimitsRow({ subscriptionId, overrides, plan }: Pick<Props, "subscriptionId" | "overrides" | "plan">) {
  const t = useTranslations("platform");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const onPending = useCallback((p: boolean) => setPending(p), []);
  return (
    <>
      <ListRow
        onClick={() => setOpen(true)}
        icon={
          <ListIcon color="var(--icon-gray)">
            <SlidersHorizontal />
          </ListIcon>
        }
        title={t("limitsTitle")}
        accessory="chevron"
      />
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title={t("limitsTitle")}
        closeLabel={tc("close")}
        footer={
          <Button type="submit" form="action-limits" block variant="filled" loading={pending}>
            {t("limitsSave")}
          </Button>
        }
      >
        <LimitsForm formId="action-limits" onPending={onPending} subscriptionId={subscriptionId} overrides={overrides} plan={plan} />
      </Sheet>
    </>
  );
}
