/**
 * E-mails du compte (maquette v2 26) : code d'inscription, paiement reçu, échéance et fin d'essai, impayé,
 * suspension, alertes de quota. Même gabarit que les autres e-mails (`email-layout.ts`) ; montants = total réel TTC
 * de la facture (`amount_xaf`). Les textes WhatsApp et SMS ne changent pas (modèles Meta approuvés).
 */
import { formatXaf } from "../money";
import { emailFooter, renderEmail, type EmailBlock, type EmailContent } from "../notifications/email-layout";
import type { NotifLocale } from "../notifications/opt-in";
import { ACCOUNT_SUBJECTS, accountTemplateKey, formatBillingDate, type AccountMessageData, type AccountMessageKind } from "./messages";

const CONTACT = "contact@wintekservices.com";

/** « 4 800 » (espaces insécables en français). */
const count = (n: number | null | undefined, locale: NotifLocale) =>
  new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 0 }).format(n ?? 0);

/** « 18 nov. » / « 18 Nov » (sans année : message de l'année en cours). */
function shortDate(iso: string | null | undefined, locale: NotifLocale): string {
  if (!iso) return "";
  const [y = 1970, m = 1, d = 1] = iso.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** « 1er décembre » / « 1 December » : échéance dans une phrase. */
function dayMonth(iso: string | null | undefined, locale: NotifLocale): string {
  if (!iso) return "";
  const [y = 1970, m = 1, d = 1] = iso.slice(0, 10).split("-").map(Number);
  const text = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
  return locale === "fr" && d === 1 ? text.replace(/^1 /, "1er ") : text;
}

function content(kind: AccountMessageKind, locale: NotifLocale, d: AccountMessageData): { block: Omit<EmailBlock, "subject" | "preheader">; footer: string[]; preheader: string } {
  const fr = locale === "fr";
  const key = accountTemplateKey(kind, d);
  const org = d.organization ?? "";
  const amount = d.amount_xaf != null ? formatXaf(d.amount_xaf, locale) : null;
  const link = d.link ?? "";
  const question = fr ? `Une question ? ${CONTACT}` : `Any question? ${CONTACT}`;
  const planRow: [string, string][] = d.plan ? [[fr ? "Formule" : "Plan", d.plan]] : [];
  const toPay: [string, string] | null = amount ? [fr ? "À payer" : "Amount due", amount] : null;
  const payAction = amount ? { label: fr ? "Payer maintenant" : "Pay now", href: link } : { label: fr ? "Voir mon abonnement" : "View my subscription", href: link };
  switch (key) {
    case "phone_code":
      return {
        preheader: fr ? "Valable 10 minutes. Ne le communiquez à personne." : "Valid for 10 minutes. Do not share it.",
        block: {
          title: fr ? "Votre code d'inscription" : "Your sign-up code",
          intro: fr ? "Saisissez ce code dans NextIn pour créer votre établissement." : "Enter this code in NextIn to create your organization.",
          code: d.code ?? "",
          notes: [
            fr ? "Il expire dans 10 minutes. Pour votre sécurité, ne le communiquez à personne." : "It expires in 10 minutes. For your security, do not share it with anyone.",
            fr
              ? "Vous n'avez rien demandé ? Ignorez cet e-mail : personne ne peut créer de compte sans ce code."
              : "Didn't request anything? Ignore this email: no one can create an account without this code.",
          ],
        },
        footer: emailFooter(locale, fr ? "Vous recevez cet e-mail car une inscription a été demandée avec cette adresse." : "You are receiving this email because a sign-up was requested with this address."),
      };
    case "payment_confirmed": {
      const paid = [shortDate(d.paid_on, locale), d.method].filter(Boolean).join(" · ");
      return {
        preheader: amount ? `${amount} · ${d.invoice ?? ""}` : (d.invoice ?? ""),
        block: {
          banner: { tone: "green", text: fr ? "Paiement reçu. Merci !" : "Payment received. Thank you!" },
          title: fr ? `Facture ${d.invoice ?? ""}` : `Invoice ${d.invoice ?? ""}`,
          intro: d.period_end
            ? fr
              ? `L'abonnement de ${org} est actif jusqu'au ${dayMonth(d.period_end, locale)}.`
              : `${org}'s subscription is active until ${dayMonth(d.period_end, locale)}.`
            : fr
              ? `Le paiement de ${org} est bien enregistré.`
              : `${org}'s payment has been recorded.`,
          rows: [
            ...(d.plan && amount ? ([[fr ? `Formule ${d.plan}` : `${d.plan} plan`, amount]] as [string, string][]) : []),
            ...(paid ? ([[fr ? "Payé le" : "Paid on", paid]] as [string, string][]) : []),
          ],
          total: amount ? ["Total", amount] : null,
          action: d.invoice_link ? { label: fr ? "Télécharger la facture" : "Download the invoice", href: d.invoice_link } : { label: fr ? "Voir mes factures" : "View my invoices", href: link },
        },
        footer: [
          d.legal?.length ? d.legal.join(" · ") : fr ? "NextIn par Wintek · Douala, Cameroun" : "NextIn by Wintek · Douala, Cameroon",
          fr ? "Facture disponible à tout moment dans NextIn → Abonnement." : "Invoice available at any time in NextIn → Subscription.",
        ],
      };
    }
    case "trial_end":
    case "period_end": {
      const trial = key === "trial_end";
      return {
        preheader: amount ? `${amount} · ${dayMonth(d.date, locale)}` : dayMonth(d.date, locale),
        block: {
          title: trial
            ? fr ? "Votre essai gratuit se termine" : "Your free trial is ending"
            : fr ? "Votre abonnement arrive à échéance" : "Your subscription is due",
          intro: fr
            ? `Réglez la facture avant le ${dayMonth(d.date, locale)} pour que ${org} continue sans interruption.`
            : `Pay the invoice before ${dayMonth(d.date, locale)} so that ${org} keeps running without interruption.`,
          rows: planRow,
          total: toPay,
          action: amount ? { label: fr ? `Payer ${amount}` : `Pay ${amount}`, href: link } : payAction,
          after: [fr ? "MTN MoMo ou Orange Money. Paiement en 1 minute, sans connexion." : "MTN MoMo or Orange Money. Pay in 1 minute, no sign-in needed."],
        },
        footer: emailFooter(locale, question),
      };
    }
    case "grace":
      return {
        preheader: fr ? `Lecture seule le ${dayMonth(d.until, locale)}` : `Read-only on ${dayMonth(d.until, locale)}`,
        block: {
          banner: {
            tone: "orange",
            text: fr
              ? `Facture impayée. Le service continue jusqu'au ${dayMonth(d.until, locale)}, puis passe en lecture seule.`
              : `Unpaid invoice. The service keeps running until ${dayMonth(d.until, locale)}, then becomes read-only.`,
          },
          title: fr ? "Réglez votre abonnement" : "Pay your subscription",
          intro: fr ? "Le paiement réactive tout immédiatement, même pendant les heures d'ouverture." : "Payment reactivates everything immediately, even during opening hours.",
          rows: planRow,
          total: toPay,
          action: payAction,
        },
        footer: emailFooter(locale, question),
      };
    case "deletion":
      return {
        preheader: fr ? `Suppression le ${dayMonth(d.until ?? d.date, locale)}` : `Deletion on ${dayMonth(d.until ?? d.date, locale)}`,
        block: {
          banner: {
            tone: "orange",
            text: fr
              ? `Compte suspendu. Les données de ${org} seront supprimées le ${dayMonth(d.until ?? d.date, locale)}.`
              : `Account suspended. ${org}'s data will be deleted on ${dayMonth(d.until ?? d.date, locale)}.`,
          },
          title: fr ? "Réactivez votre abonnement" : "Reactivate your subscription",
          intro: fr ? "Le paiement réactive tout immédiatement, données comprises." : "Payment reactivates everything immediately, data included.",
          rows: planRow,
          total: toPay,
          action: payAction,
        },
        footer: emailFooter(locale, question),
      };
    default: {
      // Alertes de quota : tickets ou WhatsApp, à 80 % puis à 100 %.
      const tickets = d.resource === "tickets";
      const reached = (d.level ?? 0) >= 100;
      const used = count(d.used, locale);
      const quota = count(d.quota, locale);
      const what = tickets ? (fr ? "tickets" : "tickets") : fr ? "messages WhatsApp" : "WhatsApp messages";
      const percent = d.quota ? Math.round(((d.used ?? 0) * 100) / d.quota) : (d.level ?? 0);
      const rule = tickets
        ? reached
          ? fr
            ? "Rien ne s'arrête aujourd'hui : la file continue jusqu'à la fermeture. La prise de ticket en ligne sera suspendue à partir de demain, jusqu'au mois prochain ou à l'ajout de tickets."
            : "Nothing stops today: queues keep running until closing time. Online ticket taking will be paused from tomorrow, until next month or until you add tickets."
          : fr
            ? "Rien ne s'arrête aujourd'hui. Si la limite est atteinte, la prise de ticket en ligne sera suspendue à partir du lendemain."
            : "Nothing stops today. If the limit is reached, online ticket taking will be paused from the next day."
        : reached
          ? fr
            ? "Rien ne s'arrête aujourd'hui. À partir de demain, seuls les messages « C'est votre tour » partiront sur WhatsApp ; les autres alertes passent par notification."
            : "Nothing stops today. From tomorrow, only “It's your turn” messages will go out on WhatsApp; other alerts are sent as notifications."
          : fr
            ? "Rien ne s'arrête aujourd'hui. Au-delà de la limite, seuls les messages « C'est votre tour » partiront sur WhatsApp, à partir du lendemain."
            : "Nothing stops today. Beyond the limit, only “It's your turn” messages will go out on WhatsApp, from the next day.";
      const pack = d.pack_quantity ? count(d.pack_quantity, locale) : null;
      const add = tickets
        ? pack ? (fr ? `Ajouter ${pack} tickets` : `Add ${pack} tickets`) : fr ? "Ajouter des tickets" : "Add tickets"
        : pack ? (fr ? `Ajouter ${pack} messages` : `Add ${pack} messages`) : fr ? "Ajouter des messages" : "Add messages";
      return {
        preheader: `${used} / ${quota}`,
        block: {
          title: reached
            ? fr ? `Limite de ${what} du mois atteinte` : `Monthly ${what} limit reached`
            : fr ? `${d.level ?? 80} % de vos ${what} du mois utilisés` : `${d.level ?? 80}% of your monthly ${what} used`,
          intro: tickets
            ? fr ? `${org} a émis ${used} tickets sur ${quota} ce mois-ci.` : `${org} has issued ${used} of ${quota} tickets this month.`
            : fr ? `${org} a envoyé ${used} messages WhatsApp sur ${quota} ce mois-ci.` : `${org} has sent ${used} of ${quota} WhatsApp messages this month.`,
          gauge: { percent, left: fr ? `${used} utilisés` : `${used} used`, right: fr ? `${quota} inclus` : `${quota} included` },
          notes: [rule],
          action: { label: add, href: d.extension_link ?? link },
          secondary: { label: fr ? "Voir les formules" : "View plans", href: d.plans_link ?? link },
        },
        footer: emailFooter(locale, fr ? "Alerte envoyée une fois par mois, à 80 % puis à 100 %." : "Alert sent once a month, at 80% then 100%."),
      };
    }
  }
}

/** E-mail du compte : objet (inchangé), texte brut et HTML. */
export function accountEmail(kind: AccountMessageKind, locale: NotifLocale, data: AccountMessageData): EmailContent {
  const key = accountTemplateKey(kind, data);
  const c = content(kind, locale, data);
  return renderEmail({ subject: ACCOUNT_SUBJECTS[locale][key](data), preheader: c.preheader, ...c.block }, locale, c.footer);
}

const METHODS: Record<NotifLocale, Record<string, string>> = {
  fr: { mtn_momo: "MTN MoMo", orange_money: "Orange Money", cash: "Espèces", transfer: "Virement", cheque: "Chèque", mobile_money_offline: "Mobile Money" },
  en: { mtn_momo: "MTN MoMo", orange_money: "Orange Money", cash: "Cash", transfer: "Bank transfer", cheque: "Cheque", mobile_money_offline: "Mobile Money" },
};

/** Moyen de paiement affiché dans l'e-mail « Paiement reçu » (agrégateur ou paiement manuel). */
export function paymentMethodLabel(method: string | null | undefined, locale: NotifLocale): string | null {
  return method ? (METHODS[locale][method] ?? null) : null;
}
