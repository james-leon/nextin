import "server-only";
import { getAppUrl } from "@nextin/shared";
import { accountEmail, type AccountMessageData, type AccountMessageKind } from "@nextin/shared/billing";
import {
  AUTH_EMAILS,
  authEmailHtml,
  emailText,
  emailFooter,
  invitationEmail,
  notificationEmail,
  type AuthEmailKind,
  type EmailContent,
  type NotifEvent,
  type NotificationData,
  type NotifLocale,
} from "@nextin/shared/notifications";
import { securityAlertEmail } from "@nextin/shared/security";
import { appointmentEmailParts } from "./send";

/**
 * Exemples des e-mails pour la prévisualisation de la console (LOT 6b, B8) : données fictives de démonstration
 * (« Douala Clinic »), jamais de donnée réelle. Mêmes fonctions que l'envoi.
 */
export const EMAIL_SAMPLE_GROUPS = {
  account: ["login-code", "signup-code", "invitation", "security-new-device"],
  appointments: ["request-code", "appointment-confirmed", "appointment-modified", "appointment-moved", "reminder-day", "reminder-2h", "appointment-cancelled", "request-declined"],
  billing: ["payment-received", "period-end", "trial-end", "unpaid", "suspended", "quota-tickets-80", "quota-tickets-100", "quota-whatsapp-100"],
} as const;
export type EmailSampleId = (typeof EMAIL_SAMPLE_GROUPS)[keyof typeof EMAIL_SAMPLE_GROUPS][number];
export const EMAIL_SAMPLE_IDS = Object.values(EMAIL_SAMPLE_GROUPS).flat() as EmailSampleId[];

const base = () => getAppUrl();

function authSample(kind: AuthEmailKind, locale: NotifLocale): EmailContent {
  const e = AUTH_EMAILS[kind][locale];
  const fill = (s: string) => s.split("{{ .Token }}").join("713031").split("{{ .SiteURL }}").join(base()).split("{{ .TokenHash }}").join("exemple");
  const block = { subject: e.subject, ...e.block, code: e.block.code ? fill(e.block.code) : e.block.code };
  return { subject: e.subject, text: emailText(block, locale, emailFooter(locale, e.reason)), html: fill(authEmailHtml(kind, locale)) };
}

function appointmentData(locale: NotifLocale, startsAt: string, requested?: string): NotificationData {
  const tz = "Africa/Douala";
  const at = new Date(startsAt);
  return {
    code: "",
    place: "Douala Clinic – Makepe",
    ahead: null,
    waitMinutes: null,
    counter: null,
    link: `${base()}/r/Xk3QpL9vR2mT8wYz4bN7Q`,
    lateUntil: null,
    otp: "481516",
    reason: locale === "fr" ? "Praticien en congé ce jour-là" : "Practitioner on leave that day",
    appointment: {
      date: new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(at),
      time: new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(at),
      practitioner: "Dr Paul Mbarga",
      ...appointmentEmailParts(startsAt, tz, locale),
      service: locale === "fr" ? "Consultation générale" : "General consultation",
      organization: "Douala Clinic",
      address: "Rond-point Makepe, face EEC, Douala",
      requested: requested ? appointmentEmailParts(requested, tz, locale).slot : null,
      page: true,
    },
  };
}

function account(kind: AccountMessageKind, locale: NotifLocale, d: AccountMessageData): EmailContent {
  const billing = `${base()}/app/o/exemple/billing`;
  return accountEmail(kind, locale, {
    organization: "Douala Clinic",
    link: `${base()}/pay/exemple`,
    plans_link: `${billing}#plans`,
    extension_link: `${billing}#quota`,
    ...d,
  });
}

/** E-mail d'exemple (FR ou EN). */
export function emailSample(id: EmailSampleId, locale: NotifLocale): EmailContent {
  const rdv = (event: NotifEvent, requested?: string) => notificationEmail(event, locale, appointmentData(locale, "2026-11-18T14:30:00Z", requested));
  switch (id) {
    case "login-code":
      return authSample("magic_link", locale);
    case "signup-code":
      return account("phone_code", locale, { code: "713031" });
    case "invitation":
      return invitationEmail(locale, { organization: "Douala Clinic", role: "agent", link: `${base()}/invite/exemple`, validDays: 7, inviter: "Dr Ngo Biyong", branch: "Makepe" });
    case "security-new-device":
      return securityAlertEmail("admin_new_device", locale, { device: "Chrome · Windows" }, { link: `${base()}/app/settings/security`, at: "2026-11-18T21:13:00Z" });
    case "request-code":
      return rdv("request_code");
    case "appointment-confirmed":
      return rdv("request_accepted");
    case "appointment-modified":
      return rdv("request_modified", "2026-11-18T13:00:00Z");
    case "appointment-moved":
      return rdv("appointment_rescheduled");
    case "reminder-day":
      return rdv("appointment_reminder_day_before");
    case "reminder-2h":
      return rdv("appointment_reminder_2h");
    case "appointment-cancelled":
      return rdv("appointment_cancelled");
    case "request-declined":
      return rdv("request_declined");
    case "payment-received":
      return account("payment_confirmed", locale, {
        invoice: "FAC-2026-000142",
        amount_xaf: 59900,
        period_end: "2026-12-31",
        plan: "Business",
        paid_on: "2026-11-18",
        method: "MTN MoMo",
        legal: ["Winner Teknology", "RC/DLA/2021/A/1608", "NIU M012345678901A"],
        invoice_link: `${base()}/app/o/exemple/billing/invoices/exemple`,
      });
    case "period-end":
      return account("billing_reminder", locale, { reminder: "period_end", date: "2026-12-01", amount_xaf: 59900, plan: "Business" });
    case "trial-end":
      return account("billing_reminder", locale, { reminder: "trial_end", date: "2026-12-01", amount_xaf: 59900, plan: "Business" });
    case "unpaid":
      return account("billing_reminder", locale, { reminder: "grace", date: "2026-11-15", until: "2026-11-22", amount_xaf: 29900 });
    case "suspended":
      return account("deletion_notice", locale, { reminder: "deletion", date: "2027-01-15", until: "2027-01-15", amount_xaf: 29900 });
    case "quota-tickets-80":
      return account("quota_alert", locale, { resource: "tickets", level: 80, used: 4800, quota: 6000, pack_quantity: 1000 });
    case "quota-tickets-100":
      return account("quota_alert", locale, { resource: "tickets", level: 100, used: 6000, quota: 6000, pack_quantity: 1000 });
    case "quota-whatsapp-100":
      return account("quota_alert", locale, { resource: "whatsapp", level: 100, used: 2000, quota: 2000, pack_quantity: 500 });
  }
}
