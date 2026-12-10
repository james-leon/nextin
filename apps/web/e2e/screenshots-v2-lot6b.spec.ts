import { mkdirSync } from "node:fs";
import { test, type Browser, type Page } from "@playwright/test";
import { admin, platformAdmin } from "./ads-helpers";
import { signInViaUi } from "./helpers";
import { setUpBranch } from "./queue-helpers";

// Captures du LOT 6b → docs/captures/lot6b/ (ou V2_SHOTS_OUT) : console Wintek (maquette 25) en 390, 820, 1180,
// 1440 et 1920 px, clair et sombre ; e-mails (maquette 26) à 600 px dans emails/, en français et en anglais.
const OUT = process.env.V2_SHOTS_OUT ?? "../../docs/captures/lot6b";
const ONLY = process.env.V2_SHOTS_ONLY?.split(",");
const wanted = (name: string) => !ONLY || ONLY.some((p) => name.startsWith(p));
const SIZES = [
  { tag: "390", width: 390, height: 844, touch: true },
  { tag: "820", width: 820, height: 1180, touch: true },
  { tag: "1180", width: 1180, height: 820, touch: true },
  { tag: "1440", width: 1440, height: 900, touch: false },
  { tag: "1920", width: 1920, height: 1080, touch: false },
] as const;
const EMAILS = [
  "login-code", "signup-code", "invitation", "security-new-device",
  "request-code", "appointment-confirmed", "appointment-modified", "appointment-moved", "reminder-day", "reminder-2h", "appointment-cancelled", "request-declined",
  "payment-received", "period-end", "trial-end", "unpaid", "suspended", "quota-tickets-80", "quota-tickets-100", "quota-whatsapp-100",
];

async function snap(page: Page, name: string) {
  if (!wanted(name)) return;
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

let email = "";
let subscriptionId = "";
let storage: Awaited<ReturnType<import("@playwright/test").BrowserContext["storageState"]>> | undefined;

async function open(browser: Browser, size: (typeof SIZES)[number], theme: "light" | "dark") {
  const context = await browser.newContext({
    colorScheme: theme,
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
    isMobile: size.touch && size.width < 1024,
    hasTouch: size.touch,
    locale: "fr-FR",
    storageState: storage,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  if (!storage) {
    await page.goto("/login");
    await signInViaUi(page, email);
    await page.waitForURL((u) => !u.pathname.startsWith("/login"));
    storage = await context.storageState();
  }
  return page;
}

test.describe.serial("@screenshots refonte v2 LOT 6b", () => {
  test.beforeAll(async () => {
    mkdirSync(`${OUT}/emails`, { recursive: true });
    email = (await platformAdmin()).email;
    const b = await setUpBranch(`Douala Clinic ${Date.now()}`);
    const { data: plan } = await admin.from("plans").select("id").eq("code", "business").single();
    const { data: sub } = await admin
      .from("subscriptions")
      .insert({ organization_id: b.orgId, plan_id: plan!.id, status: "past_due", current_period_end: new Date(Date.now() - 2 * 86_400_000).toISOString(), grace_ends_at: new Date(Date.now() + 5 * 86_400_000).toISOString() })
      .select("id")
      .single();
    subscriptionId = sub!.id;
    await admin.rpc("issue_invoice", { p_subscription: subscriptionId });
  });

  for (const theme of ["light", "dark"] as const) {
    test(`console ${theme}`, async ({ browser }, info) => {
      test.skip(info.project.name !== "desktop", "une passe suffit : les tailles sont fixées ici");
      test.setTimeout(900_000);
      for (const size of SIZES) {
        const s = `${size.tag}-${theme}`;
        const page = await open(browser, size, theme);
        for (const [n, path, name] of [
          ["01", "/admin", "accueil"],
          ["02", `/admin/subscriptions/${subscriptionId}`, "abonnement"],
          ["03", "/admin/plans", "formules"],
          ["04", "/admin/ads", "moderation"],
          ["05", "/admin/organizations/new", "nouvel-etablissement"],
          ["06", "/admin/settings", "reglages"],
          ["07", "/admin/emails/payment-received", "apercu-email"],
        ] as const) {
          await page.goto(path);
          await snap(page, `${n}-${name}-${s}`);
        }
        await page.context().close();
      }
    });
  }

  test("e-mails FR et EN", async ({ browser }, info) => {
    test.skip(info.project.name !== "desktop", "une passe");
    test.setTimeout(600_000);
    const page = await open(browser, SIZES[3], "light");
    const mail = await browser.newPage({ viewport: { width: 600, height: 240 }, deviceScaleFactor: 2 });
    for (const locale of ["fr", "en"] as const) {
      for (const id of EMAILS) {
        if (locale === "en" && !["login-code", "invitation", "appointment-confirmed", "payment-received", "quota-tickets-80"].includes(id)) continue;
        const name = `emails/${id}-${locale}`;
        if (!wanted(name)) continue;
        await page.goto(`/admin/emails/${id}${locale === "en" ? "?lang=en" : ""}`);
        const html = await page.locator(`iframe[data-email-preview="${id}"]`).getAttribute("srcdoc");
        await mail.setContent(html ?? "", { waitUntil: "load" });
        await mail.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
      }
    }
    await mail.close();
    await page.context().close();
  });
});
