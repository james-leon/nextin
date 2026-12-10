import { expect, test, type Page } from "@playwright/test";
import { expectAccessible } from "./helpers";

/**
 * Principe « Responsabilité » (HIG) : aucune invite d'autorisation du navigateur sans phrase d'explication affichée
 * avant, et jamais avant le geste de l'utilisateur. Les appels à la caméra et à la position sont comptés par un
 * remplaçant posé avant le chargement de la page (aucun appareil réel).
 */
async function countPermissionCalls(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __calls: { camera: number; position: number } };
    w.__calls = { camera: 0, position: 0 };
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = async () => {
        w.__calls.camera += 1;
        throw new DOMException("refusé (test)", "NotAllowedError");
      };
    }
    navigator.geolocation.getCurrentPosition = (_ok, fail) => {
      w.__calls.position += 1;
      fail?.({ code: 1, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3, message: "refusé (test)" } as GeolocationPositionError);
    };
  });
  return () => page.evaluate(() => (window as unknown as { __calls: { camera: number; position: number } }).__calls);
}

test.describe("Responsabilité — une phrase avant chaque demande d'autorisation", () => {
  test.skip(({ isMobile }) => !isMobile, "pages client sur téléphone");

  test("scanner : la caméra n'est demandée qu'au toucher, après la phrase d'explication", async ({ page }) => {
    const calls = await countPermissionCalls(page);
    await page.goto("/scan");
    await expect(page.getByRole("status")).toHaveText("La caméra sert seulement à lire le QR code ; rien n'est enregistré.");
    // Hydratation terminée : le cadre réagit, et rien n'a été demandé tout seul.
    const frame = page.getByRole("button", { name: "Touchez pour scanner" });
    await expect(frame).toBeEnabled();
    expect((await calls()).camera).toBe(0);
    await expectAccessible(page);
    await frame.click();
    await expect.poll(async () => (await calls()).camera).toBe(1);
    await expect(page.getByRole("status")).toHaveText("Accès à la caméra refusé. Autorisez-le dans votre navigateur, ou saisissez le code.");
  });

  test("scanner : caméra déjà autorisée, elle démarre seule (aucune invite)", async ({ page, context }) => {
    await context.grantPermissions(["camera"]);
    const calls = await countPermissionCalls(page);
    await page.goto("/scan");
    await expect.poll(async () => (await calls()).camera).toBe(1);
  });

  test("à proximité : la position n'est demandée qu'au toucher, après la phrase d'explication", async ({ page }) => {
    const calls = await countPermissionCalls(page);
    await page.goto("/nearby");
    await expect(
      page.getByText("Activez la position pour les classer par distance et savoir quand partir. Elle reste sur votre appareil : NextIn ne l'enregistre jamais."),
    ).toBeVisible();
    const locate = page.getByRole("button", { name: "Utiliser ma position" });
    await expect(locate).toBeEnabled();
    expect((await calls()).position).toBe(0);
    await locate.click();
    await expect.poll(async () => (await calls()).position).toBe(1);
  });
});
