/**
 * Modèles des e-mails envoyés par Supabase Auth (maquette v2 26, B2) : même gabarit que les autres e-mails de NextIn.
 * Rendus une fois en HTML dans `supabase/templates/*.html` (`pnpm auth:templates`) avec les variables de Supabase
 * (`{{ .Token }}`, `{{ .SiteURL }}`, `{{ .TokenHash }}`) ; français, ou anglais si le compte a choisi l'anglais à
 * l'inscription (`{{ .Data.locale }}`). Les liens passent par `/auth/confirm` (jeton haché), jamais par une adresse en dur.
 */
import { emailFooter, emailHtml, type EmailBlock } from "./email-layout";
import type { NotifLocale } from "./opt-in";

export const AUTH_EMAIL_KINDS = ["magic_link", "confirmation", "recovery", "email_change", "reauthentication"] as const;
export type AuthEmailKind = (typeof AUTH_EMAIL_KINDS)[number];

const TOKEN = "{{ .Token }}";
const confirmUrl = (type: string) => `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=${type}`;

const EXPIRES: Record<NotifLocale, string> = {
  fr: "Il expire dans 10 minutes. Pour votre sécurité, ne le communiquez à personne.",
  en: "It expires in 10 minutes. For your security, do not share it with anyone.",
};

/** Objet (à recopier dans `supabase/config.toml` et dans le tableau de bord Supabase) et contenu. */
export const AUTH_EMAILS: Record<AuthEmailKind, Record<NotifLocale, { subject: string; block: Omit<EmailBlock, "subject">; reason: string }>> = {
  magic_link: {
    fr: {
      subject: "Votre code de connexion NextIn",
      block: {
        preheader: "Valable 10 minutes. Ne le communiquez à personne.",
        title: "Votre code de connexion",
        intro: "Saisissez ce code dans NextIn pour vous connecter.",
        code: TOKEN,
        notes: [EXPIRES.fr, "Vous n'avez rien demandé ? Ignorez cet e-mail : personne ne peut se connecter sans ce code."],
      },
      reason: "Vous recevez cet e-mail car une connexion a été demandée avec cette adresse.",
    },
    en: {
      subject: "Your NextIn sign-in code",
      block: {
        preheader: "Valid for 10 minutes. Do not share it.",
        title: "Your sign-in code",
        intro: "Enter this code in NextIn to sign in.",
        code: TOKEN,
        notes: [EXPIRES.en, "Didn't request anything? Ignore this email: no one can sign in without this code."],
      },
      reason: "You are receiving this email because a sign-in was requested with this address.",
    },
  },
  confirmation: {
    fr: {
      subject: "Confirmez votre adresse e-mail NextIn",
      block: {
        preheader: "Un clic pour activer votre compte.",
        title: "Confirmez votre adresse",
        intro: "Touchez le bouton pour activer votre compte NextIn.",
        action: { label: "Confirmer mon adresse", href: confirmUrl("signup") },
        after: ["Le lien ne fonctionne qu'une fois.", "Vous n'avez pas créé de compte ? Ignorez cet e-mail : rien ne sera activé."],
      },
      reason: "Vous recevez cet e-mail car un compte NextIn a été créé avec cette adresse.",
    },
    en: {
      subject: "Confirm your NextIn email address",
      block: {
        preheader: "One tap to activate your account.",
        title: "Confirm your address",
        intro: "Tap the button to activate your NextIn account.",
        action: { label: "Confirm my address", href: confirmUrl("signup") },
        after: ["The link works only once.", "Didn't create an account? Ignore this email: nothing will be activated."],
      },
      reason: "You are receiving this email because a NextIn account was created with this address.",
    },
  },
  recovery: {
    fr: {
      subject: "Votre code NextIn pour un nouveau mot de passe",
      block: {
        preheader: "Valable 10 minutes. Ne le communiquez à personne.",
        title: "Nouveau mot de passe",
        intro: "Saisissez ce code dans NextIn pour choisir un nouveau mot de passe.",
        code: TOKEN,
        notes: [EXPIRES.fr, "Vous n'avez rien demandé ? Ignorez cet e-mail : votre mot de passe ne change pas."],
      },
      reason: "Vous recevez cet e-mail car un nouveau mot de passe a été demandé pour cette adresse.",
    },
    en: {
      subject: "Your NextIn code for a new password",
      block: {
        preheader: "Valid for 10 minutes. Do not share it.",
        title: "New password",
        intro: "Enter this code in NextIn to choose a new password.",
        code: TOKEN,
        notes: [EXPIRES.en, "Didn't request anything? Ignore this email: your password stays the same."],
      },
      reason: "You are receiving this email because a new password was requested for this address.",
    },
  },
  email_change: {
    fr: {
      subject: "Confirmez votre nouvelle adresse e-mail NextIn",
      block: {
        preheader: "Un clic pour confirmer le changement.",
        title: "Confirmez votre nouvelle adresse",
        intro: "Touchez le bouton pour utiliser cette adresse avec votre compte NextIn.",
        action: { label: "Confirmer la nouvelle adresse", href: confirmUrl("email_change") },
        after: ["Ce n'est pas vous ? Ignorez cet e-mail et changez votre mot de passe."],
      },
      reason: "Vous recevez cet e-mail car un changement d'adresse a été demandé sur NextIn.",
    },
    en: {
      subject: "Confirm your new NextIn email address",
      block: {
        preheader: "One tap to confirm the change.",
        title: "Confirm your new address",
        intro: "Tap the button to use this address with your NextIn account.",
        action: { label: "Confirm the new address", href: confirmUrl("email_change") },
        after: ["Not you? Ignore this email and change your password."],
      },
      reason: "You are receiving this email because an address change was requested on NextIn.",
    },
  },
  reauthentication: {
    fr: {
      subject: "Votre code de confirmation NextIn",
      block: {
        preheader: "Valable 10 minutes. Ne le communiquez à personne.",
        title: "Confirmez qu'il s'agit bien de vous",
        intro: "Saisissez ce code dans NextIn pour terminer la modification de votre compte.",
        code: TOKEN,
        notes: [EXPIRES.fr, "Vous n'avez rien demandé ? Changez votre mot de passe tout de suite."],
      },
      reason: "Vous recevez cet e-mail car une modification sensible de votre compte a été demandée.",
    },
    en: {
      subject: "Your NextIn confirmation code",
      block: {
        preheader: "Valid for 10 minutes. Do not share it.",
        title: "Confirm it's you",
        intro: "Enter this code in NextIn to finish changing your account.",
        code: TOKEN,
        notes: [EXPIRES.en, "Didn't request anything? Change your password right away."],
      },
      reason: "You are receiving this email because a sensitive change to your account was requested.",
    },
  },
};

/** Corps HTML d'une langue (icône servie par le site : `{{ .SiteURL }}`). */
export function authEmailHtml(kind: AuthEmailKind, locale: NotifLocale): string {
  const e = AUTH_EMAILS[kind][locale];
  return emailHtml({ subject: e.subject, ...e.block }, locale, emailFooter(locale, e.reason), { iconUrl: "{{ .SiteURL }}/icons/apple-touch-icon.png" });
}

/** Fichier du modèle : anglais si le compte l'a choisi à l'inscription, français sinon. */
export function authEmailTemplate(kind: AuthEmailKind): string {
  return `{{ if eq (printf "%v" .Data.locale) "en" }}${authEmailHtml(kind, "en")}{{ else }}${authEmailHtml(kind, "fr")}{{ end }}\n`;
}
