import type { BillingPeriod } from "@nextin/shared/billing";
import type { OpenInvoice } from "./types";

/**
 * Montant du bouton « Payer » de la page Abonnement : celui de la facture que `billing_checkout` ouvrira vraiment.
 * Facture ouverte de la même formule et période, encore au prix actuel (`invoice_price_current`) : elle sera
 * réutilisée, on affiche son total. Sinon une facture sera émise au prix actuel : total du devis (`subscription_price`,
 * même calcul que `issue_invoice`).
 */
export function payAmount(quoteTotal: number, open: OpenInvoice | null | undefined, planId: string, period: BillingPeriod): number {
  if (open && open.current && open.plan_id === planId && open.billing_period === period) return open.total_xaf;
  return quoteTotal;
}
