import { describe, expect, it } from "vitest";
import { pushBlocker, pushErrorReason, pushServerError, type PushEnvironment } from "./push-support";

const ok: PushEnvironment = {
  secureContext: true,
  serviceWorker: true,
  pushManager: true,
  notification: true,
  ios: false,
  standalone: false,
  permission: "default",
  vapidKey: true,
};

describe("pushBlocker", () => {
  it("rien n'empêche l'activation", () => {
    expect(pushBlocker(ok)).toBeNull();
    expect(pushBlocker({ ...ok, ios: true, standalone: true })).toBeNull();
  });

  it("iPhone ou iPad hors application installée (Safari n'expose pas PushManager)", () => {
    expect(pushBlocker({ ...ok, ios: true, standalone: false, pushManager: false, notification: false })).toBe("ios_not_installed");
  });

  it("navigateur sans prise en charge ou page non sécurisée", () => {
    expect(pushBlocker({ ...ok, pushManager: false })).toBe("unsupported");
    expect(pushBlocker({ ...ok, notification: false })).toBe("unsupported");
    expect(pushBlocker({ ...ok, serviceWorker: false })).toBe("unsupported");
    expect(pushBlocker({ ...ok, secureContext: false })).toBe("unsupported");
  });

  it("autorisation refusée", () => {
    expect(pushBlocker({ ...ok, permission: "denied" })).toBe("denied");
  });

  it("clé VAPID absente côté serveur", () => {
    expect(pushBlocker({ ...ok, vapidKey: false })).toBe("vapid_missing");
  });
});

describe("raisons d'un échec", () => {
  it("réseau absent", () => {
    expect(pushErrorReason(new Error("x"), false)).toBe("offline");
    expect(pushErrorReason(new TypeError("Failed to fetch"), true)).toBe("offline");
    expect(pushErrorReason(new TypeError("Load failed"), true)).toBe("offline");
  });

  it("échec de pushManager.subscribe", () => {
    expect(pushErrorReason(new DOMException("Registration failed - push service error", "AbortError"), true)).toBe("subscribe_failed");
  });

  it("code du serveur ramené à la liste fermée", () => {
    expect(pushServerError("rate_limited")).toBe("rate_limited");
    expect(pushServerError("invalid_subscription")).toBe("invalid_subscription");
    expect(pushServerError("drop table")).toBe("generic");
    expect(pushServerError(undefined)).toBe("generic");
  });
});
