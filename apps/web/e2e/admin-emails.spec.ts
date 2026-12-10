import { expect, test } from "@playwright/test";
import { platformAdmin } from "./ads-helpers";
import { expectAccessible, expectTouchTargets, signInViaUi } from "./helpers";
import { setUpBranch } from "./queue-helpers";

// LOT 6b (B8) : aperçu des e-mails réservé au super admin, en français et en anglais, avec des données fictives.
test.describe("console Wintek : aperçu des e-mails", () => {
  test("super admin : liste, aperçu FR puis EN, version texte", async ({ page }) => {
    const wintek = await platformAdmin();
    await page.goto("/login");
    await signInViaUi(page, wintek.email);
    await page.waitForURL((u) => !u.pathname.startsWith("/login"));
    await page.goto("/admin/emails");
    await expect(page.getByRole("heading", { level: 1, name: "E-mails" })).toBeVisible();
    await expectAccessible(page);
    await expectTouchTargets(page);
    await page.getByRole("link", { name: /Code de connexion/ }).click();
    const frame = page.locator('iframe[data-email-preview="login-code"]');
    await expect(frame).toBeVisible();
    await expect(page.frameLocator('iframe[data-email-preview="login-code"]').getByText("Votre code de connexion")).toBeVisible();
    await expect(page.frameLocator('iframe[data-email-preview="login-code"]').getByText("713031")).toBeVisible();
    // L'e-mail lui-même : contrastes AA (le cadre isolé n'est pas analysable depuis la page).
    const mail = await page.context().newPage();
    await mail.setContent((await frame.getAttribute("srcdoc")) ?? "");
    await expectAccessible(mail);
    await mail.close();

    await page.getByRole("radio", { name: "English" }).click();
    await page.waitForURL(/lang=en/);
    await expect(page.frameLocator('iframe[data-email-preview="login-code"]').getByText("Your sign-in code")).toBeVisible();

    await page.goto("/admin/emails/payment-received");
    const pay = page.frameLocator('iframe[data-email-preview="payment-received"]');
    await expect(pay.getByText("Paiement reçu. Merci !")).toBeVisible();
    await expect(pay.getByRole("link", { name: "Télécharger la facture" })).toBeVisible();
    await page.getByText("Version texte").click();
    await expect(page.getByText(/Total\s:\s59\s900 FCFA/)).toBeVisible();
  });

  test("personnel d'un établissement : page introuvable", async ({ page }) => {
    const b = await setUpBranch("Clinique Emails");
    await page.goto("/login");
    await signInViaUi(page, b.email);
    await page.waitForURL((u) => !u.pathname.startsWith("/login"));
    const res = await page.goto("/admin/emails/login-code");
    expect(res?.status()).toBe(404);
  });
});
