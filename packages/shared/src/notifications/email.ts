/**
 * E-mails des demandes de rendez-vous en ligne et des rendez-vous qui en découlent (maquette v2 26) : code de
 * vérification, réponse de l'accueil, rappels. Mise en page commune `email-layout.ts`.
 * Jamais de nom de patient : établissement, service, praticien, date et heure seulement.
 */
import type { NotifLocale } from "./opt-in";
import { pushMessage, type NotifEvent, type NotificationData } from "./messages";
import { emailFooter, renderEmail, type EmailBlock, type EmailContent } from "./email-layout";

export { emailFooter, emailHtml, emailText, escapeHtml, renderEmail } from "./email-layout";
export type { EmailBlock, EmailContent, EmailTone } from "./email-layout";

const L = {
  fr: {
    reason: "Motif",
    with: "Avec",
    requested: "Demandé",
    proposed: "Proposé",
    newSlot: "Nouveau créneau",
    openRequest: "Ouvrir ma demande",
    viewAppointment: "Voir mon rendez-vous",
    viewProposal: "Voir la proposition",
    viewRequest: "Voir ma demande",
    newRequest: "Faire une nouvelle demande",
    calendar: "Ajouter au calendrier",
    arrival: "À votre arrivée, présentez-vous à l'accueil ou scannez le QR code de la salle d'attente.",
    contact: "Ce créneau ne vous convient pas ? Contactez l'établissement.",
    cancelFromPage: "Un empêchement ? Annulez depuis la page du rendez-vous pour libérer le créneau.",
    cancelByPhone: "Un empêchement ? Prévenez l'établissement pour libérer le créneau.",
    footerRequest: "Vous recevez ce message à la suite de votre demande de rendez-vous. Ne répondez pas à cet e-mail : contactez directement l'établissement.",
    footerConfirmed: "Vous recevez ce message à la suite de votre demande de rendez-vous. Rappels la veille et 2 h avant.",
    footerCode: "Vous recevez cet e-mail car une demande de rendez-vous a été faite avec cette adresse.",
    footerReminder: "Rappel automatique. Ne répondez pas à cet e-mail : contactez directement l'établissement.",
  },
  en: {
    reason: "Reason",
    with: "With",
    requested: "Requested",
    proposed: "Offered",
    newSlot: "New slot",
    openRequest: "Open my request",
    viewAppointment: "View my appointment",
    viewProposal: "View the offer",
    viewRequest: "View my request",
    newRequest: "Send a new request",
    calendar: "Add to calendar",
    arrival: "When you arrive, check in at reception or scan the QR code in the waiting room.",
    contact: "This slot does not suit you? Please contact the facility.",
    cancelFromPage: "Can't make it? Cancel from the appointment page to free the slot.",
    cancelByPhone: "Can't make it? Let the facility know to free the slot.",
    footerRequest: "You are receiving this message because you requested an appointment online. Please do not reply: contact the facility directly.",
    footerConfirmed: "You are receiving this message because you requested an appointment online. Reminders the day before and 2 hours before.",
    footerCode: "You are receiving this email because an appointment request was made with this address.",
    footerReminder: "Automatic reminder. Please do not reply: contact the facility directly.",
  },
} as const;

type Appt = NonNullable<NotificationData["appointment"]>;

/** Carte date : jour, mois, heure, puis « service · praticien », établissement (et adresse pour les rappels). */
function dateCard(a: Appt | null | undefined, d: NotificationData, withAddress: boolean): EmailBlock["date"] {
  if (!a) return null;
  const who = [a.service, a.practitioner].filter(Boolean).join(" · ");
  const lines = [who, d.place, ...(withAddress && a.address ? [a.address] : [])].filter(Boolean);
  if (!a.day || !a.month || !a.weekday) return { weekday: "", day: "", month: "", time: a.time, lines: [a.date, ...lines] };
  return { weekday: a.weekday, day: a.day, month: a.month, time: a.time, lines };
}

const pageAction = (a: Appt | null | undefined, label: string, href: string) => (a?.page === false ? null : { label, href });

function block(event: NotifEvent, locale: NotifLocale, d: NotificationData): { block: EmailBlock; footer: string[] } {
  const l = L[locale];
  const fr = locale === "fr";
  const a = d.appointment;
  const org = a?.organization ?? d.place;
  const footer = (reason: string) => emailFooter(locale, reason);
  const calendar = a?.page !== false && d.link.includes("/r/") ? { label: l.calendar, href: `${d.link.replace(/\/$/, "")}/calendar` } : null;
  switch (event) {
    case "request_code":
      return {
        block: {
          subject: fr ? "Votre code de vérification NextIn" : "Your NextIn verification code",
          preheader: fr ? "Valable 10 minutes. Ne le communiquez à personne." : "Valid for 10 minutes. Do not share it.",
          title: fr ? "Votre code de vérification" : "Your verification code",
          intro: fr
            ? `Saisissez ce code sur la page de votre demande de rendez-vous chez ${d.place}.`
            : `Enter this code on the page of your appointment request at ${d.place}.`,
          code: d.otp,
          notes: [
            fr
              ? "Il expire dans 10 minutes. Pour votre sécurité, ne le communiquez à personne."
              : "It expires in 10 minutes. For your security, do not share it with anyone.",
            fr
              ? "Vous n'avez rien demandé ? Ignorez cet e-mail : aucune demande n'est transmise sans ce code."
              : "Didn't request anything? Ignore this email: no request is sent without this code.",
          ],
          action: { label: l.openRequest, href: d.link },
        },
        footer: footer(l.footerCode),
      };
    case "request_accepted":
    case "appointment_confirmed":
      return {
        block: {
          subject: fr ? `Rendez-vous confirmé — ${d.place}` : `Appointment confirmed — ${d.place}`,
          preheader: a ? `${a.date} · ${a.time} · ${a.practitioner}` : d.place,
          title: fr ? "Rendez-vous confirmé" : "Appointment confirmed",
          intro: event === "request_accepted"
            ? fr ? `${org} a accepté votre demande.` : `${org} has accepted your request.`
            : fr ? `Votre rendez-vous chez ${org} est enregistré.` : `Your appointment at ${org} is booked.`,
          date: dateCard(a, d, false),
          notes: [l.arrival],
          action: pageAction(a, l.viewAppointment, d.link),
          secondary: calendar,
        },
        footer: footer(l.footerConfirmed),
      };
    case "request_modified":
    case "appointment_rescheduled": {
      const modified = event === "request_modified";
      const proposed: [string, string] = [modified ? l.proposed : l.newSlot, a?.slot ?? (a ? `${a.date} · ${a.time}` : "")];
      return {
        block: {
          subject: modified
            ? fr ? `Un autre créneau vous est proposé — ${d.place}` : `Another slot is offered — ${d.place}`
            : fr ? `Rendez-vous déplacé — ${d.place}` : `Appointment moved — ${d.place}`,
          preheader: a ? `${a.date} · ${a.time} · ${a.practitioner}` : d.place,
          title: modified ? (fr ? "Un autre créneau vous est proposé" : "Another slot is offered") : fr ? "Rendez-vous déplacé" : "Appointment moved",
          intro: modified
            ? fr ? `Le créneau demandé n'est plus libre. ${org} vous propose :` : `The requested slot is no longer free. ${org} offers you:`
            : fr ? `${org} a déplacé votre rendez-vous :` : `${org} has moved your appointment:`,
          slots: {
            previous: modified && a?.requested ? [l.requested, a.requested] : null,
            proposed,
            extra: a ? [l.with, [a.practitioner, a.service].filter(Boolean).join(" · ")] : null,
          },
          notes: [l.contact],
          action: pageAction(a, modified ? l.viewProposal : l.viewAppointment, d.link),
          secondary: calendar,
        },
        footer: footer(l.footerRequest),
      };
    }
    case "request_declined":
      return {
        block: {
          subject: fr ? `Demande de rendez-vous non acceptée — ${d.place}` : `Appointment request not accepted — ${d.place}`,
          preheader: d.reason ?? d.place,
          title: fr ? "Votre demande n'a pas pu être acceptée" : "Your request could not be accepted",
          intro: fr ? `L'accueil de ${d.place} n'a pas pu accepter votre demande.` : `Reception at ${d.place} could not accept your request.`,
          rows: d.reason ? [[l.reason, d.reason]] : [],
          notes: [fr ? "Vous pouvez faire une nouvelle demande, ou appeler l'établissement." : "You can send a new request, or call the facility."],
          action: { label: l.newRequest, href: d.link },
        },
        footer: footer(l.footerRequest),
      };
    case "appointment_reminder_day_before":
    case "appointment_reminder_2h": {
      const tomorrow = event === "appointment_reminder_day_before";
      return {
        block: {
          subject: tomorrow
            ? fr ? `Rappel : rendez-vous demain à ${a?.time ?? ""}` : `Reminder: appointment tomorrow at ${a?.time ?? ""}`
            : fr ? `Rappel : rendez-vous aujourd'hui à ${a?.time ?? ""}` : `Reminder: appointment today at ${a?.time ?? ""}`,
          preheader: `${d.place} · ${a?.practitioner ?? ""}`,
          title: tomorrow ? (fr ? "C'est demain" : "It's tomorrow") : fr ? "Dans 2 heures" : "In 2 hours",
          intro: fr ? `Rappel de votre rendez-vous chez ${org}.` : `A reminder of your appointment at ${org}.`,
          date: dateCard(a, d, true),
          action: pageAction(a, l.viewAppointment, d.link),
          after: [a?.page === false ? l.cancelByPhone : l.cancelFromPage],
        },
        footer: footer(l.footerReminder),
      };
    }
    case "appointment_cancelled":
      return {
        block: {
          subject: fr ? `Rendez-vous annulé — ${d.place}` : `Appointment cancelled — ${d.place}`,
          preheader: a ? `${a.date} · ${a.time}` : d.place,
          title: fr ? "Votre rendez-vous a été annulé" : "Your appointment has been cancelled",
          intro: a
            ? fr ? `Le rendez-vous du ${a.date} à ${a.time} chez ${org} a été annulé.` : `Your appointment on ${a.date} at ${a.time} at ${org} has been cancelled.`
            : fr ? `Votre rendez-vous chez ${org} a été annulé.` : `Your appointment at ${org} has been cancelled.`,
          notes: [fr ? "Vous pouvez faire une nouvelle demande, ou appeler l'établissement." : "You can send a new request, or call the facility."],
          action: pageAction(a, l.newRequest, d.link),
        },
        footer: footer(l.footerRequest),
      };
    default: {
      // Autres messages (file d'attente) : même contenu que la notification.
      const push = pushMessage(event, locale, d);
      return {
        block: { subject: `${push.title} — NextIn`, preheader: push.body, title: push.title, intro: push.body, action: { label: l.viewRequest, href: d.link } },
        footer: footer(l.footerRequest),
      };
    }
  }
}

/** E-mail d'un événement (objet, texte brut, HTML). */
export function notificationEmail(event: NotifEvent, locale: NotifLocale, data: NotificationData): EmailContent {
  const { block: b, footer } = block(event, locale, data);
  return renderEmail(b, locale, footer);
}
