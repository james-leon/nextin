import { describe, expect, it, vi } from "vitest";
import { sendJob, type ClaimedJob } from "./send";
import { signMetaPayload, verifyMetaSignature } from "./signature";
import { cloudWhatsApp, fakeWhatsApp } from "./providers/whatsapp";
import { consoleEmail, maskEmailsIn, smtpConfigFromEnv, smtpFailureLog } from "./providers/email";
import { consoleSms } from "./providers/sms";
import { fakePush } from "./providers/push";
import type { TicketView } from "@/lib/client/types";

process.env.APP_URL = "http://localhost:3000";

const ticket = {
  id: "t1",
  display_code: "C-047",
  status: "waiting",
  source: "reception",
  priority_reason: null,
  service: { id: "s", name: "Consultation", name_en: null, prefix: "C", color: "#1A6BB5" },
  branch: { id: "b", name: "Akwa" },
  organization: { name: "DOUALA CLINIC", default_locale: "fr" },
  position: 4,
  wait_seconds: 1500,
  counter: null,
  called_at: null,
  serving_started_at: null,
  finished_at: null,
  rating: null,
  rating_enabled: true,
  created_at: "2026-10-28T08:00:00Z",
} as TicketView;

function job(over: Partial<ClaimedJob> = {}): ClaimedJob {
  return {
    id: "j1",
    event: "ticket_confirmed",
    channel: "whatsapp",
    attempt: 1,
    payload: {},
    guard: false,
    fallback_status: null,
    contact: {
      id: "c1",
      phone_e164: "+237690000001",
      locale: "fr",
      push_subscription: null,
      window_expires_at: null,
      opted_out: false,
    },
    token: "Xk3QpL9vR2mT8wYz4b7K3Q",
    ticket,
    ...over,
  };
}

function providers() {
  const whatsapp = fakeWhatsApp();
  return {
    whatsapp: { ...whatsapp, sendText: vi.fn(whatsapp.sendText), sendTemplate: vi.fn(whatsapp.sendTemplate) },
    sms: consoleSms(),
    push: fakePush(),
    email: consoleEmail(),
  };
}

describe("signature des webhooks Meta", () => {
  it("accepte la bonne signature, refuse une signature modifiée ou absente", () => {
    const body = '{"object":"whatsapp_business_account"}';
    const header = signMetaPayload(body, "secret");
    expect(verifyMetaSignature(body, header, "secret")).toBe(true);
    expect(verifyMetaSignature(`${body} `, header, "secret")).toBe(false);
    expect(verifyMetaSignature(body, header, "autre")).toBe(false);
    expect(verifyMetaSignature(body, null, "secret")).toBe(false);
    expect(verifyMetaSignature(body, "sha256=abc", "secret")).toBe(false);
  });
});

describe("envoi d'un job", () => {
  it("hors fenêtre de 24 h : modèle approuvé avec ses variables", async () => {
    const p = providers();
    const out = await sendJob(job(), p);
    expect(out).toMatchObject({ status: "sent", template: "ticket_confirme" });
    expect(p.whatsapp.sendTemplate).toHaveBeenCalledWith("+237690000001", "ticket_confirme", "fr", [
      "C-047",
      "DOUALA CLINIC – Akwa",
      "3",
      "25",
      "http://localhost:3000/t/Xk3QpL9vR2mT8wYz4b7K3Q",
    ]);
  });
  it("dans la fenêtre : message libre (même texte que le modèle)", async () => {
    const p = providers();
    const out = await sendJob(job({ contact: { ...job().contact!, window_expires_at: new Date(Date.now() + 3_600_000).toISOString(), locale: "en" } }), p);
    expect(p.whatsapp.sendText).toHaveBeenCalledOnce();
    expect(out.text).toMatch(/^Your ticket C-047 is confirmed at DOUALA CLINIC – Akwa\./);
    expect(out.template).toBeUndefined();
  });
  it("ticket déjà appelé : « bientôt votre tour » ignoré ; poste traduit pour « c'est votre tour »", async () => {
    const called = { ...ticket, status: "called", position: null, counter: { kind: "cabinet", number: 3, label: null } } as TicketView;
    expect(await sendJob(job({ event: "almost_your_turn", ticket: called }), providers())).toMatchObject({ status: "skipped", error: "not_relevant" });
    const out = await sendJob(job({ event: "your_turn", channel: "sms", ticket: called }), providers());
    expect(out).toMatchObject({ status: "sent", text: "NextIn : c'est votre tour ! Ticket C-047, presentez-vous : Cabinet 3." });
  });
  it("STOP : rien n'est envoyé ; délai de garde annulé si WhatsApp a été remis", async () => {
    const p = providers();
    expect(await sendJob(job({ contact: { ...job().contact!, opted_out: true } }), p)).toMatchObject({ status: "skipped", error: "opted_out" });
    expect(await sendJob(job({ channel: "sms", guard: true, fallback_status: "read" }), p)).toMatchObject({ status: "skipped" });
    expect(p.whatsapp.sendTemplate).not.toHaveBeenCalled();
  });
  it("échec définitif simulé (numéro de test en 99999) : pas de nouvel essai, le SMS prendra le relais", async () => {
    const out = await sendJob(job({ contact: { ...job().contact!, phone_e164: "+237690099999" } }), providers());
    expect(out).toMatchObject({ status: "failed", retryIn: null });
  });
  it("retard du praticien : heure de retour à Douala", async () => {
    const out = await sendJob(job({ event: "practitioner_late", channel: "sms", payload: { until: "2026-10-28T09:30:00Z" } }), providers());
    expect(out.text).toContain("retour vers 10:30");
  });
  it("push : abonnement expiré désactivé", async () => {
    const gone = vi.fn(async () => undefined);
    const push = { name: "web-push" as const, send: async () => ({ ok: false as const, retryable: false, gone: true, error: "push 410" }) };
    const out = await sendJob(
      job({ channel: "push", contact: { ...job().contact!, phone_e164: null, push_subscription: { endpoint: "https://push.test/x", keys: { p256dh: "k", auth: "a" } } } }),
      { ...providers(), push },
      gone,
    );
    expect(out.status).toBe("failed");
    expect(gone).toHaveBeenCalledWith("c1");
  });
});

describe("WhatsApp Cloud API", () => {
  it("requête d'un modèle et identifiant du message", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ messages: [{ id: "wamid.ABC" }] }), { status: 200 }));
    const wa = cloudWhatsApp({ token: "tok", phoneNumberId: "123" }, fetchMock as unknown as typeof fetch);
    expect(await wa.sendTemplate("+237690000001", "cest_votre_tour", "fr", ["C-047", "X", "Cabinet 3"])).toEqual({ ok: true, messageId: "wamid.ABC" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/^https:\/\/graph\.facebook\.com\/v\d+\.0\/123\/messages$/);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
    expect(JSON.parse(init.body as string)).toEqual({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: "237690000001",
      type: "template",
      template: {
        name: "cest_votre_tour",
        language: { code: "fr" },
        components: [{ type: "body", parameters: [{ type: "text", text: "C-047" }, { type: "text", text: "X" }, { type: "text", text: "Cabinet 3" }] }],
      },
    });
  });
  it("erreurs : limite de débit = nouvel essai ; destinataire injoignable = définitif", async () => {
    const reply = (status: number, code: number) => vi.fn(async () => new Response(JSON.stringify({ error: { code, message: "x" } }), { status }));
    const rate = cloudWhatsApp({ token: "t", phoneNumberId: "1" }, reply(400, 130429) as unknown as typeof fetch);
    expect(await rate.sendText("+237690000001", "x")).toMatchObject({ ok: false, retryable: true });
    const dead = cloudWhatsApp({ token: "t", phoneNumberId: "1" }, reply(400, 131026) as unknown as typeof fetch);
    expect(await dead.sendText("+237690000001", "x")).toMatchObject({ ok: false, retryable: false });
  });
});

describe("messages de rendez-vous (M5b)", () => {
  const appointment = {
    id: "a1",
    status: "confirmed" as const,
    starts_at: "2026-11-05T09:30:00Z",
    timezone: "Africa/Douala",
    practitioner: "Dr Mbarga",
    service: "Consultation",
    branch: "Akwa",
    organization: "DOUALA CLINIC",
  };
  it("rappel la veille : modèle avec jour, heure locale et praticien, sans ticket", async () => {
    const p = providers();
    const out = await sendJob(job({ event: "appointment_reminder_day_before", ticket: null, token: null, appointment }), p);
    expect(out).toMatchObject({ status: "sent", template: "rdv_rappel_veille" });
    expect(p.whatsapp.sendTemplate).toHaveBeenCalledWith("+237690000001", "rdv_rappel_veille", "fr", [
      "DOUALA CLINIC – Akwa",
      "jeudi 5 novembre",
      "10:30",
      "Dr Mbarga",
    ]);
  });
  it("rendez-vous annulé ou déjà arrivé : rappel ignoré ; message d'annulation envoyé", async () => {
    expect(await sendJob(job({ event: "appointment_reminder_2h", ticket: null, appointment: { ...appointment, status: "checked_in" } }), providers())).toMatchObject({
      status: "skipped",
      error: "not_relevant",
    });
    const out = await sendJob(job({ event: "appointment_cancelled", channel: "sms", ticket: null, appointment: { ...appointment, status: "cancelled" } }), providers());
    expect(out).toMatchObject({ status: "sent", text: "NextIn : RDV du jeudi 5 novembre a 10:30 chez DOUALA CLINIC - Akwa annule." });
  });
  it("e-mail (maquette 26) : carte date, adresse de l'agence pour le rappel, créneau demandé barré, calendrier", async () => {
    const send = vi.fn(async () => ({ ok: true as const, messageId: "m" }));
    const p = { ...providers(), email: { name: "console" as const, send } };
    const contact = { id: "c1", phone_e164: null, email: "patient@example.cm", locale: "fr" as const, push_subscription: null, window_expires_at: null, opted_out: false };
    const withRequest = { ...appointment, request_token: "Rq3QpL9vR2mT8wYz4b7K3Q", address: "Rond-point Makepe, Douala", requested_starts_at: "2026-11-05T08:00:00Z" };
    await sendJob(job({ event: "appointment_reminder_day_before", channel: "email", contact, ticket: null, token: null, appointment: withRequest }), p);
    const [, subject, text, html] = send.mock.calls[0] as unknown as [string, string, string, string];
    expect(subject).toBe("Rappel : rendez-vous demain à 10:30");
    expect(text).toContain("C'est demain");
    expect(text).toContain("Jeu. 5 Nov. · 10:30");
    expect(text).toContain("Rond-point Makepe, Douala");
    expect(html).toContain("Voir mon rendez-vous");
    await sendJob(job({ event: "request_modified", channel: "email", contact, ticket: null, token: null, appointment: withRequest }), p);
    const [, , modified, modifiedHtml] = send.mock.calls[1] as unknown as [string, string, string, string];
    expect(modified).toContain("Demandé\u00a0: jeu. 5 nov. · 09:00");
    expect(modified).toContain("Proposé\u00a0: jeu. 5 nov. · 10:30");
    expect(modifiedHtml).toContain("line-through");
    expect(modified).toContain("http://localhost:3000/r/Rq3QpL9vR2mT8wYz4b7K3Q/calendar");
  });
});

describe("demandes de rendez-vous (M9)", () => {
  const request = {
    id: "r1",
    status: "unverified" as const,
    token: "Rq3QpL9vR2mT8wYz4b7K3Q",
    service: "Consultation",
    branch: "Akwa",
    organization: "DOUALA CLINIC",
    timezone: "Africa/Douala",
    preferred_starts_at: null,
    preferred_day: "2026-10-30",
    decline_reason: null,
  };

  it("code de vérification : modèle d'authentification avec le bouton, texte enregistré sans le code", async () => {
    const p = providers();
    const out = await sendJob(job({ event: "request_code", payload: { code: "481516" }, token: null, ticket: null, request }), p);
    expect(p.whatsapp.sendTemplate).toHaveBeenCalledWith("+237690000001", "code_verification", "fr", ["481516"], "481516");
    expect(out.status).toBe("sent");
    expect(out.text).not.toContain("481516");
  });
  it("code effacé (vérifié ou expiré) : rien n'est envoyé", async () => {
    const out = await sendJob(job({ event: "request_code", payload: {}, token: null, ticket: null, request }), providers());
    expect(out).toMatchObject({ status: "skipped", error: "code_expired" });
  });
  it("refus : motif et lien de la demande", async () => {
    const p = providers();
    await sendJob(
      job({ event: "request_declined", payload: {}, token: null, ticket: null, request: { ...request, status: "declined", decline_reason: "Praticien en congé" } }),
      p,
    );
    const params = (p.whatsapp.sendTemplate as unknown as { mock: { calls: unknown[][] } }).mock.calls[0]![3];
    expect(params).toEqual(["DOUALA CLINIC – Akwa", "Praticien en congé", "http://localhost:3000/r/Rq3QpL9vR2mT8wYz4b7K3Q"]);
  });
});

describe("demandes vérifiées par e-mail", () => {
  const request = {
    id: "r1",
    status: "unverified" as const,
    token: "Rq3QpL9vR2mT8wYz4b7K3Q",
    service: "Consultation",
    branch: "Akwa",
    organization: "DOUALA CLINIC",
    timezone: "Africa/Douala",
    preferred_starts_at: null,
    preferred_day: "2026-10-30",
    decline_reason: null,
  };
  const emailContact = { id: "c2", phone_e164: null, email: "awa@exemple.cm", locale: "fr" as const, push_subscription: null, window_expires_at: null, opted_out: false };

  it("code par e-mail : texte et HTML envoyés à l'adresse, texte enregistré sans le code", async () => {
    const p = providers();
    const send = vi.spyOn(p.email, "send");
    const out = await sendJob(
      job({ event: "request_code", channel: "email", contact: emailContact, payload: { code: "481516" }, token: null, ticket: null, request }),
      p,
    );
    expect(out.status).toBe("sent");
    const [to, subject, text, html] = send.mock.calls[0]!;
    expect([to, subject]).toEqual(["awa@exemple.cm", "Votre code de vérification NextIn"]);
    expect(text).toContain("481516");
    expect(html).toContain("http://localhost:3000/r/Rq3QpL9vR2mT8wYz4b7K3Q");
    expect(out.text).not.toContain("481516");
    expect(out.text).not.toContain("awa@exemple.cm");
  });
  it("rappel d'un rendez-vous issu d'une demande : lien vers la page de la demande", async () => {
    const p = providers();
    const send = vi.spyOn(p.email, "send");
    await sendJob(
      job({
        event: "appointment_reminder_2h",
        channel: "email",
        contact: emailContact,
        token: null,
        ticket: null,
        appointment: {
          id: "a1",
          status: "confirmed",
          starts_at: "2026-11-12T08:30:00Z",
          timezone: "Africa/Douala",
          practitioner: "Dr Mbarga",
          service: "Consultation",
          branch: "Akwa",
          organization: "DOUALA CLINIC",
          request_token: "Rq3QpL9vR2mT8wYz4b7K3Q",
        },
      }),
      p,
    );
    const [, subject, text] = send.mock.calls[0]!;
    expect(subject).toBe("Rappel : rendez-vous aujourd'hui à 09:30");
    expect(text).toContain("http://localhost:3000/r/Rq3QpL9vR2mT8wYz4b7K3Q");
  });
  it("contact sans adresse : rien n'est envoyé", async () => {
    const out = await sendJob(
      job({ event: "request_code", channel: "email", contact: { ...emailContact, email: null }, payload: { code: "1" }, token: null, ticket: null, request }),
      providers(),
    );
    expect(out).toMatchObject({ status: "skipped", error: "opted_out" });
  });
  it("configuration SMTP : variables manquantes nommées, TLS selon le port", () => {
    expect(smtpConfigFromEnv({}).missing).toEqual(["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "EMAIL_FROM"]);
    const brevo = smtpConfigFromEnv({ SMTP_HOST: "smtp-relay.brevo.com", SMTP_USER: "u", SMTP_PASSWORD: "p", EMAIL_FROM: "NextIn <no-reply@x.cm>" });
    expect(brevo.config).toMatchObject({ port: 587, secure: false });
    const resend = smtpConfigFromEnv({ SMTP_HOST: "smtp.resend.com", SMTP_PORT: "465", SMTP_USER: "resend", SMTP_PASSWORD: "p", EMAIL_FROM: "a@x.cm" });
    expect(resend.config).toMatchObject({ port: 465, secure: true });
  });
});

describe("journal des échecs SMTP", () => {
  it("code et message du fournisseur, adresses masquées, jamais de secret", () => {
    const error = Object.assign(new Error("Message failed: 550 5.1.1 <awa.ngono@exemple.cm>: Recipient address rejected"), {
      code: "EENVELOPE",
      responseCode: 550,
      command: "RCPT TO",
      response: "550 5.1.1 <awa.ngono@exemple.cm>: Recipient address rejected",
    });
    const line = smtpFailureLog(error, "awa.ngono@exemple.cm", { host: "smtp-relay.brevo.com", port: 587 });
    expect(line).toEqual({
      host: "smtp-relay.brevo.com",
      port: 587,
      to: "a…@exemple.cm",
      code: "EENVELOPE",
      responseCode: 550,
      command: "RCPT TO",
      response: "550 5.1.1 <a…@exemple.cm>: Recipient address rejected",
      message: "Message failed: 550 5.1.1 <a…@exemple.cm>: Recipient address rejected",
    });
    expect(JSON.stringify(line)).not.toContain("awa.ngono");
  });
  it("erreur d'authentification : identifiant masqué, mot de passe absent", () => {
    const error = Object.assign(new Error("Invalid login: 535 5.7.8 Authentication failed for compte@wintek.cm"), { code: "EAUTH", responseCode: 535, command: "AUTH PLAIN" });
    const line = smtpFailureLog(error, "x@y.cm", { host: "smtp.resend.com", port: 465 });
    expect(line.code).toBe("EAUTH");
    expect(line.message).toBe("Invalid login: 535 5.7.8 Authentication failed for c…@wintek.cm");
    expect(maskEmailsIn("rien à masquer")).toBe("rien à masquer");
  });
});

