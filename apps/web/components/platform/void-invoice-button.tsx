"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { voidInvoice } from "@/app/(staff)/admin/actions";
import { FormError } from "@/components/auth/form-error";
import { useFormErrors } from "@/components/admin/use-form-errors";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { TextField } from "@/components/ui/text-field";

/**
 * « Annuler la facture » d'une facture ouverte (console, LOT 6b) : feuille avec le motif obligatoire, puis
 * `admin_void_invoice` (facture payée ou paiement en cours refusés par la base, avec la raison).
 */
export function VoidInvoiceButton({ invoiceId, number, subscriptionId }: { invoiceId: string; number: string; subscriptionId: string }) {
  const t = useTranslations("platform.voidInvoice");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(voidInvoice, null);
  const { field, top } = useFormErrors(state);
  const formId = `void-${invoiceId}`;
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      trigger={
        <button type="button" aria-label={t("actionLabel", { number })} className="pressable inline-flex min-h-11 items-center text-subheadline text-red-text">
          {t("action")}
        </button>
      }
      title={t("title", { number })}
      description={t("body")}
      closeLabel={tc("close")}
      footer={
        <Button type="submit" form={formId} block variant="destructive" loading={pending}>
          {t("submit")}
        </Button>
      }
    >
      <form id={formId} action={action} noValidate className="flex flex-col gap-4 pt-2">
        <FormError message={top} />
        <input type="hidden" name="invoiceId" value={invoiceId} />
        <input type="hidden" name="subscriptionId" value={subscriptionId} />
        <TextField name="reason" label={t("reason")} maxLength={200} required minLength={3} error={field("reason")} />
      </form>
    </Sheet>
  );
}
