import { describe, expect, it } from "vitest";
import { payAmount } from "./pay-amount";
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
});
