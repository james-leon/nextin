import type { BillingPeriod } from "@nextin/shared/billing";
import type { OpenInvoice } from "./types";

/**
 * Montant du bouton « Payer » de la page Abonnement : celui de la facture que `billing_checkout` ouvrira vraiment.
 * Facture ouverte de la même formule et période, encore au prix actuel (`invoice_price_current`) : elle sera
 * réutilisée, on affiche son total. Sinon une facture sera émise au prix actuel : total du devis (`subscription_price`,
 * même calcul que `issue_invoice`), TVA comprise (`platform_settings.vat_rate`) comme sur la facture.
 */
export function payAmount(
  quoteTotal: number,
  open: OpenInvoice | null | undefined,
  planId: string,
  period: BillingPeriod,
  vatRate = 0,
): number {
  if (open && open.current && open.plan_id === planId && open.billing_period === period) return open.total_xaf;
  return withVat(quoteTotal, vatRate);
}

/**
 * Total TTC d'un montant hors taxe, arrondi comme `issue_invoice` : `round((sous-total − remise) × taux / 100)`
 * (arrondi PostgreSQL de `numeric` : demi vers l'infini, identique à `Math.round` pour un montant positif).
 * TVA à 0 (régime forfaitaire) : montant inchangé.
 */
export function withVat(net: number, vatRate: number): number {
  if (!(vatRate > 0)) return net;
  return net + Math.round((net * vatRate) / 100);
}
