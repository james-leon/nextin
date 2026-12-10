import { describe, expect, it } from "vitest";
import fixtures from "./pricing.fixtures.json";
import {
  accountEmail,
  accountSmsText,
  accountTemplateParams,
  accountWhatsappText,
  ACCOUNT_TEMPLATES,
  ENTITLEMENT_LIMITS,
  historyStart,
  PLAN_FEATURES,
  quotaState,
  annualSavings,
  billingBanner,
  canIssue,
  computeSubscriptionPrice,
  formatBillingDate,
  guessChannel,
  maskMsisdn,
  targetStatus,
  type PriceInput,
} from "./index";

describe("computeSubscriptionPrice (parité avec public.subscription_price)", () => {
  for (const c of fixtures.cases) {
    it(c.name, () => {
      expect(computeSubscriptionPrice(c as unknown as PriceInput)).toEqual(c.expected);
    });
  }
  it("économie annuelle = mois offerts", () => {
    expect(annualSavings(45000, 2)).toBe(90000);
  });
});

describe("targetStatus (parité avec public.subscription_target_status)", () => {
  const now = new Date("2026-11-10T20:00:00Z");
  const base = { trialEndsAt: null, currentPeriodEnd: null, graceEndsAt: null, readOnlySince: null };
  it("fin d'essai → lecture seule", () => {
    expect(targetStatus({ ...base, status: "trialing", trialEndsAt: "2026-11-10T19:00:00Z" }, 7, now)).toBe("read_only");
    expect(targetStatus({ ...base, status: "trialing", trialEndsAt: "2026-11-11T19:00:00Z" }, 7, now)).toBe("trialing");
  });
  it("échéance passée → grâce, fin de grâce → lecture seule", () => {
    expect(targetStatus({ ...base, status: "active", currentPeriodEnd: "2026-11-10T00:00:00Z" }, 7, now)).toBe("past_due");
    expect(targetStatus({ ...base, status: "past_due", graceEndsAt: "2026-11-10T00:00:00Z" }, 7, now)).toBe("read_only");
  });
  it("lecture seule depuis N jours → suspendu", () => {
    expect(targetStatus({ ...base, status: "read_only", readOnlySince: "2026-11-03T20:00:00Z" }, 7, now)).toBe("suspended");
    expect(targetStatus({ ...base, status: "read_only", readOnlySince: "2026-11-04T20:00:00Z" }, 7, now)).toBe("read_only");
  });
  it("émission bloquée seulement en lecture seule ou suspendu", () => {
    expect(["trialing", "active", "past_due", "read_only", "suspended"].map((s) => canIssue(s as never))).toEqual([true, true, true, false, false]);
  });
});

describe("billingBanner", () => {
  const now = new Date("2026-11-10T08:00:00Z");
  it("essai : seulement les 7 derniers jours", () => {
    expect(billingBanner({ status: "trialing", trialEndsAt: "2026-11-20T08:00:00Z", graceEndsAt: null }, now)).toBeNull();
    expect(billingBanner({ status: "trialing", trialEndsAt: "2026-11-13T08:00:00Z", graceEndsAt: null }, now)).toEqual({ kind: "trial", daysLeft: 3 });
  });
  it("grâce, lecture seule, actif", () => {
    expect(billingBanner({ status: "past_due", trialEndsAt: null, graceEndsAt: "2026-11-12T08:00:00Z" }, now)).toEqual({ kind: "past_due", daysLeft: 2 });
    expect(billingBanner({ status: "read_only", trialEndsAt: null, graceEndsAt: null }, now)).toEqual({ kind: "read_only" });
    expect(billingBanner({ status: "active", trialEndsAt: null, graceEndsAt: null }, now)).toBeNull();
    expect(billingBanner(null, now)).toBeNull();
  });
});

describe("numéros", () => {
  it("masque identique à la base", () => {
    expect(maskMsisdn("+237677100001")).toBe("+2376•• •• •• 01");
  });
  it("opérateur deviné", () => {
    expect(guessChannel("+237677100001")).toBe("mtn_momo");
    expect(guessChannel("+237699100001")).toBe("orange_money");
    expect(guessChannel("+237652100001")).toBe("mtn_momo");
    expect(guessChannel("+237657100001")).toBe("orange_money");
    expect(guessChannel("+237222100001")).toBeNull();
  });
});

describe("messages du compte", () => {
  const data = {
    reminder: "trial_end" as const,
    organization: "Clinique du Lac",
    date: "2026-11-12",
    amount_xaf: 45000,
    link: "https://example.test/pay/abc",
  };
  it("dates longues FR / EN", () => {
    expect(formatBillingDate("2026-11-12", "fr")).toBe("12 novembre 2026");
    expect(formatBillingDate("2026-11-12", "en")).toBe("12 November 2026");
  });
  it("rappel de fin d'essai : modèle et variables", () => {
    expect(accountTemplateParams("billing_reminder", "fr", data)).toHaveLength(4);
    const text = accountWhatsappText("billing_reminder", "fr", data);
    expect(text).toContain("Clinique du Lac");
    expect(text).toContain("12 novembre 2026");
    expect(text).toContain("https://example.test/pay/abc");
    expect(text).not.toMatch(/\{\{\d\}\}/);
  });
  it("code : même modèle d'authentification que M9", () => {
    expect(ACCOUNT_TEMPLATES.phone_code.name).toBe("code_verification");
    expect(accountWhatsappText("phone_code", "en", { code: "123456" })).toContain("*123456*");
  });
  it("chaque modèle remplit toutes ses variables, FR et EN", () => {
    for (const [key, t] of Object.entries(ACCOUNT_TEMPLATES)) {
      for (const locale of ["fr", "en"] as const) {
        const vars = t.body[locale].match(/\{\{\d+\}\}/g)?.length ?? 0;
        expect(t.params({ ...data, until: "2026-11-20", invoice: "FAC-2026-000001", period_end: "2026-12-12", used: 1200, quota: 1500, code: "1" }, locale), key).toHaveLength(vars);
      }
    }
  });
  it("SMS en GSM-7, 160 caractères au plus", () => {
    const kinds = [
      ["phone_code", { code: "123456" }],
      ["billing_reminder", data],
      ["billing_reminder", { ...data, reminder: "period_end" }],
      ["billing_reminder", { ...data, reminder: "grace", until: "2026-11-19" }],
      ["deletion_notice", { ...data, until: "2026-12-12" }],
      ["payment_confirmed", { invoice: "FAC-2026-000123", period_end: "2026-12-12" }],
      ["quota_alert", { used: 1200, quota: 1500, link: data.link }],
    ] as const;
    for (const [kind, d] of kinds) {
      for (const locale of ["fr", "en"] as const) {
        const sms = accountSmsText(kind, locale, d);
        expect(sms.length, `${kind} ${locale}`).toBeLessThanOrEqual(160);
        expect(sms).toMatch(/^[\x20-\x7e]*$/);
      }
    }
  });
  it("e-mail : objet et signature", () => {
    const mail = accountEmail("payment_confirmed", "fr", { invoice: "FAC-2026-000001", amount_xaf: 25000, organization: "X", period_end: "2026-12-01", link: "l" });
    expect(mail.subject).toContain("FAC-2026-000001");
    expect(mail.text).toContain("NextIn par Wintek");
    expect(mail.html).toContain("Paiement reçu. Merci !");
  });
  it("e-mail paiement reçu (maquette 26) : formule, date et moyen, total TTC, facture, mentions légales", () => {
    const mail = accountEmail("payment_confirmed", "fr", {
      invoice: "FAC-2026-000142", amount_xaf: 59900, organization: "Douala Clinic", period_end: "2026-12-31", link: "l",
      plan: "Business", paid_on: "2026-11-18", method: "MTN MoMo", legal: ["Winner Teknology", "RC/DLA/2021/A/1608"], invoice_link: "https://x.test/f.pdf",
    });
    expect(mail.text).toContain("L'abonnement de Douala Clinic est actif jusqu'au 31 décembre.");
    expect(mail.text).toContain("Formule Business\u00a0: 59\u202f900 FCFA");
    expect(mail.text).toContain("Payé le\u00a0: 18 nov. · MTN MoMo");
    expect(mail.text).toContain("Télécharger la facture\u00a0: https://x.test/f.pdf");
    expect(mail.text).toContain("Winner Teknology · RC/DLA/2021/A/1608");
  });
  it("e-mails d'échéance, d'impayé et de quota : action unique, date exacte, jauge", () => {
    const due = accountEmail("billing_reminder", "fr", { reminder: "period_end", date: "2026-12-01", organization: "Douala Clinic", amount_xaf: 59900, link: "https://x.test/pay/t" });
    expect(due.text).toContain("Réglez la facture avant le 1er décembre");
    expect(due.text).toContain("Payer 59\u202f900 FCFA\u00a0: https://x.test/pay/t");
    const grace = accountEmail("billing_reminder", "en", { reminder: "grace", date: "2026-11-15", until: "2026-11-22", amount_xaf: 29900, link: "p" });
    expect(grace.text).toContain("keeps running until 22 November, then becomes read-only");
    expect(grace.html).toContain("#FDF0E3");
    const quota = accountEmail("quota_alert", "fr", { resource: "tickets", level: 80, used: 4800, quota: 6000, organization: "Douala Clinic", pack_quantity: 1000, link: "b" });
    expect(quota.subject).toBe("Quota de tickets bientôt atteint");
    expect(quota.text).toContain("80 % de vos tickets du mois utilisés");
    expect(quota.text).toContain("Douala Clinic a émis 4\u202f800 tickets sur 6\u202f000 ce mois-ci.");
    expect(quota.text).toContain("Ajouter 1\u202f000 tickets");
    expect(quota.html).toContain('width="80%"');
  });
});

describe("quotas mensuels (grille v2)", () => {
  const item = (used: number, limit: number | null, blocked = false) => ({
    used, base: limit, extra: 0, limit, percent: limit ? Math.floor((used * 100) / limit) : null, reached_on: null, blocked,
  });
  it("alerte à 80 %, limite atteinte (grâce du jour), bloqué le lendemain", () => {
    expect(quotaState(item(10, 1500))).toBe("ok");
    expect(quotaState(item(1200, 1500))).toBe("warning");
    expect(quotaState(item(1500, 1500))).toBe("reached");
    expect(quotaState(item(1530, 1500, true))).toBe("blocked");
    expect(quotaState(item(99999, null))).toBe("ok");
    expect(quotaState(item(70, 100), 70)).toBe("warning");
  });
  it("historique : même calcul que stats_history_start", () => {
    expect(historyStart("2026-11-04", 3)).toBe("2026-08-05");
    expect(historyStart("2026-05-31", 3)).toBe("2026-03-01");
    expect(historyStart("2026-03-31", 1)).toBe("2026-03-01");
    expect(historyStart("2026-11-04", 12)).toBe("2025-11-05");
    expect(historyStart("2026-11-04", null)).toBeNull();
  });
  it("limites dans l'ordre des droits", () => {
    expect(ENTITLEMENT_LIMITS).toContain("tickets_per_month");
    expect(PLAN_FEATURES).toContain("multisite");
  });
  it("alertes : modèle selon la ressource et le seuil", () => {
    const base = { organization: "Douala Clinic", used: 1200, quota: 1500, link: "https://exemple.invalid/b" };
    expect(accountWhatsappText("quota_alert", "fr", { ...base, resource: "tickets", level: 80 })).toContain("1200 des 1500 tickets");
    expect(accountWhatsappText("quota_alert", "fr", { ...base, resource: "tickets", level: 100 })).toContain("à partir de demain");
    expect(accountWhatsappText("quota_alert", "en", { ...base, resource: "whatsapp", level: 100 })).toContain("from tomorrow");
    // WhatsApp à 80 % : modèle d'origine, inchangé.
    expect(accountWhatsappText("quota_alert", "fr", { ...base, resource: "whatsapp", level: 80 })).toContain("messages WhatsApp inclus");
    for (const level of [80, 100]) {
      for (const resource of ["tickets", "whatsapp"] as const) {
        expect(accountSmsText("quota_alert", "fr", { ...base, resource, level }).length).toBeLessThanOrEqual(160);
      }
    }
  });
});
