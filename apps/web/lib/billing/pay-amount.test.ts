import { describe, expect, it } from "vitest";
import { payAmount, withVat } from "./pay-amount";
import type { OpenInvoice } from "./types";

const open: OpenInvoice = {
  id: "i1",
  number: "FAC-2026-000002",
  plan_id: "business",
  billing_period: "monthly",
  kind: "renewal",
  total_xaf: 59_900,
  current: true,
};

describe("payAmount", () => {
  it("affiche le total de la facture ouverte réutilisée", () => {
    expect(payAmount(59_900, { ...open, total_xaf: 61_000 }, "business", "monthly")).toBe(61_000);
  });

  it("facture ouverte à l'ancien prix : nouveau prix (elle sera annulée et remplacée)", () => {
    expect(payAmount(59_900, { ...open, total_xaf: 45_000, current: false }, "business", "monthly")).toBe(59_900);
  });

  it("autre formule ou autre période : prix du devis", () => {
    expect(payAmount(89_900, open, "premium", "monthly")).toBe(89_900);
    expect(payAmount(599_000, open, "business", "annual")).toBe(599_000);
  });

  it("aucune facture ouverte : prix du devis", () => {
    expect(payAmount(59_900, null, "business", "monthly")).toBe(59_900);
    expect(payAmount(59_900, undefined, "business", "monthly")).toBe(59_900);
  });

  it("TVA > 0 : total TTC comme la facture émise", () => {
    expect(payAmount(59_900, null, "business", "monthly", 19.25)).toBe(59_900 + 11_531);
    // Facture ouverte réutilisée : son total, déjà TTC.
    expect(payAmount(59_900, { ...open, total_xaf: 71_431 }, "business", "monthly", 19.25)).toBe(71_431);
  });

  it("TVA à 0 : rien ne change", () => {
    expect(payAmount(59_900, null, "business", "monthly", 0)).toBe(59_900);
    expect(withVat(29_900, 0)).toBe(29_900);
  });

  it("arrondi identique à issue_invoice (round numeric)", () => {
    // 29 900 × 19,25 % = 5 755,75 → 5 756.
    expect(withVat(29_900, 19.25)).toBe(35_656);
    // 10 × 5 % = 0,5 → 1 (demi vers le haut).
    expect(withVat(10, 5)).toBe(11);
  });
});
