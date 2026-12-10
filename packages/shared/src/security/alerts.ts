/**
 * Alertes de sécurité par e-mail (S3) : objet et texte FR/EN. Jamais de donnée d'un client de l'établissement ;
 * le compte est désigné par son adresse masquée, l'appareil par son navigateur.
 */
import { emailFooter, renderEmail, type EmailContent } from "../notifications/email-layout";

export const SECURITY_ALERT_KINDS = ["admin_new_device", "login_failures", "mfa_disabled", "admin_role_granted", "mass_export"] as const;
export type SecurityAlertKind = (typeof SECURITY_ALERT_KINDS)[number];
type Locale = "fr" | "en";

export type SecurityAlertDetail = {
  device?: string;
  account?: string;
  failures?: number;
  window_minutes?: number;
  by?: string;
  organization?: string;
  from?: string;
  to?: string;
  kind?: string;
  at?: string;
};

type Alert = { subject: string; title: string; intro: string; notYou: string; rows: [string, string][] };

const L = {
  fr: { device: "Appareil", date: "Date", account: "Compte", organization: "Établissement", period: "Période", check: "Vérifier mes appareils" },
  en: { device: "Device", date: "Date", account: "Account", organization: "Organization", period: "Period", check: "Review my devices" },
} as const;

const NOT_YOU: Record<Locale, string> = {
  fr: "Ce n'est pas vous ? Changez votre mot de passe tout de suite et déconnectez cet appareil.",
  en: "Not you? Change your password right away and sign this device out.",
};
const NOT_YOU_GENERIC: Record<Locale, string> = {
  fr: "Ce n'est pas vous ? Changez votre mot de passe tout de suite et prévenez le support Wintek : contact@wintekservices.com.",
  en: "Not you? Change your password right away and contact Wintek support: contact@wintekservices.com.",
};

const TEXTS: Record<Locale, Record<SecurityAlertKind, (d: SecurityAlertDetail, date: string) => Alert>> = {
  fr: {
    admin_new_device: (d, date) => ({
      subject: "Nouvelle connexion à votre compte NextIn",
      title: "Nouvelle connexion",
      intro: "Votre compte administrateur vient d'être utilisé sur un nouvel appareil.",
      notYou: NOT_YOU.fr,
      rows: [[L.fr.device, d.device ?? "-"], [L.fr.date, date]],
    }),
    login_failures: (d, date) => ({
      subject: "NextIn : tentatives de connexion répétées",
      title: "Tentatives de connexion répétées",
      intro: `${d.failures ?? 10} tentatives de connexion ont échoué en ${d.window_minutes ?? 15} minutes.`,
      notYou: NOT_YOU_GENERIC.fr,
      rows: [[L.fr.account, d.account ?? "-"], [L.fr.date, date]],
    }),
    mfa_disabled: (d, date) => ({
      subject: "NextIn : double authentification désactivée",
      title: "Double authentification désactivée",
      intro:
        d.by === "admin"
          ? "La double authentification de votre compte a été réinitialisée par le support Wintek. Configurez un nouveau code à votre prochaine connexion."
          : "La double authentification de votre compte vient d'être désactivée.",
      notYou: NOT_YOU_GENERIC.fr,
      rows: [[L.fr.date, date]],
    }),
    admin_role_granted: (d, date) => ({
      subject: "NextIn : nouvel administrateur",
      title: "Nouvel administrateur",
      intro: `Un compte vient de recevoir le rôle d'administrateur de ${d.organization ?? "l'établissement"}.`,
      notYou: NOT_YOU_GENERIC.fr,
      rows: [...(d.organization ? ([[L.fr.organization, d.organization]] as [string, string][]) : []), [L.fr.date, date]],
    }),
    mass_export: (d, date) => ({
      subject: "NextIn : export massif de statistiques",
      title: "Export important de statistiques",
      intro: `Un export important des statistiques de ${d.organization ?? "l'établissement"} vient d'être fait.`,
      notYou: NOT_YOU_GENERIC.fr,
      rows: [[L.fr.period, `${d.from ?? ""} → ${d.to ?? ""}`], [L.fr.date, date]],
    }),
  },
  en: {
    admin_new_device: (d, date) => ({
      subject: "New sign-in to your NextIn account",
      title: "New sign-in",
      intro: "Your administrator account was just used on a new device.",
      notYou: NOT_YOU.en,
      rows: [[L.en.device, d.device ?? "-"], [L.en.date, date]],
    }),
    login_failures: (d, date) => ({
      subject: "NextIn: repeated sign-in attempts",
      title: "Repeated sign-in attempts",
      intro: `${d.failures ?? 10} sign-in attempts failed within ${d.window_minutes ?? 15} minutes.`,
      notYou: NOT_YOU_GENERIC.en,
      rows: [[L.en.account, d.account ?? "-"], [L.en.date, date]],
    }),
    mfa_disabled: (d, date) => ({
      subject: "NextIn: two-factor authentication turned off",
      title: "Two-factor authentication turned off",
      intro:
        d.by === "admin"
          ? "Your account's two-factor authentication was reset by Wintek support. Set up a new code at your next sign-in."
          : "Two-factor authentication was just turned off on your account.",
      notYou: NOT_YOU_GENERIC.en,
      rows: [[L.en.date, date]],
    }),
    admin_role_granted: (d, date) => ({
      subject: "NextIn: new administrator",
      title: "New administrator",
      intro: `An account was just given the administrator role of ${d.organization ?? "the organization"}.`,
      notYou: NOT_YOU_GENERIC.en,
      rows: [...(d.organization ? ([[L.en.organization, d.organization]] as [string, string][]) : []), [L.en.date, date]],
    }),
    mass_export: (d, date) => ({
      subject: "NextIn: large statistics export",
      title: "Large statistics export",
      intro: `A large export of ${d.organization ?? "the organization"}'s statistics was just made.`,
      notYou: NOT_YOU_GENERIC.en,
      rows: [[L.en.period, `${d.from ?? ""} → ${d.to ?? ""}`], [L.en.date, date]],
    }),
  },
};

export function isSecurityAlertKind(kind: string): kind is SecurityAlertKind {
  return (SECURITY_ALERT_KINDS as readonly string[]).includes(kind);
}

/** « 18 nov. 2026 · 22:13 » à l'heure de Douala. */
export function alertDate(iso: string | null | undefined, locale: Locale): string {
  const at = iso ? new Date(iso) : new Date();
  if (Number.isNaN(at.getTime())) return "-";
  const tz = "Africa/Douala";
  const day = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: tz }).format(at);
  const time = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(at);
  return `${day} · ${time}`;
}

/**
 * Alerte de sécurité (maquette v2 26) : ce qui s'est passé, appareil et date (jamais d'adresse IP), « Ce n'est pas
 * vous ? » en orange et le bouton « Vérifier mes appareils » (`link` = `/app/settings/security`).
 */
export function securityAlertEmail(
  kind: SecurityAlertKind,
  locale: Locale,
  detail: SecurityAlertDetail,
  options: { link?: string | null; at?: string | null } = {},
): EmailContent {
  const a = TEXTS[locale][kind](detail, alertDate(options.at ?? detail.at, locale));
  return renderEmail(
    {
      subject: a.subject,
      preheader: a.intro,
      title: a.title,
      intro: a.intro,
      rows: a.rows,
      callout: { tone: "orange", text: a.notYou },
      action: options.link ? { label: L[locale].check, href: options.link } : null,
    },
    locale,
    emailFooter(locale, locale === "fr" ? "Alerte de sécurité automatique." : "Automatic security alert."),
  );
}

/** Description courte d'un appareil d'après son agent utilisateur (« Chrome · Windows ») : jamais l'agent complet. */
export function deviceLabel(userAgent: string | null | undefined): string {
  const ua = userAgent ?? "";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Navigateur";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad|iPod/.test(ua)
        ? "iOS"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} · ${os}` : browser;
}
