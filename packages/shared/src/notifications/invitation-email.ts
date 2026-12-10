/**
 * E-mail d'invitation du personnel (P1 : responsable invité depuis la console Wintek ; P2 : invitations de
 * l'établissement). Une seule action : « Accepter l'invitation ». Jamais le jeton ailleurs que dans le lien.
 */
import { emailFooter, renderEmail, type EmailContent } from "./email-layout";
import type { NotifLocale } from "./opt-in";

export type InvitationRole = "org_admin" | "branch_manager" | "receptionist" | "agent" | "cashier";

const ROLES: Record<NotifLocale, Record<InvitationRole, string>> = {
  fr: {
    org_admin: "administrateur",
    branch_manager: "responsable d'agence",
    receptionist: "réceptionniste",
    agent: "agent / praticien",
    cashier: "caissier",
  },
  en: {
    org_admin: "administrator",
    branch_manager: "branch manager",
    receptionist: "receptionist",
    agent: "agent / practitioner",
    cashier: "cashier",
  },
};

const FOOTER: Record<NotifLocale, string> = {
  fr: "Vous ne connaissez pas cet établissement ? Ignorez cet e-mail : rien ne sera créé.",
  en: "Don't know this organization? Ignore this email: nothing will be created.",
};

export type InvitationEmailData = {
  organization: string;
  role: InvitationRole;
  /** Lien absolu (`absoluteUrl('/invite/<jeton>')`). */
  link: string;
  /** Validité du lien, en jours. */
  validDays: number;
  /** Invitation préparée par Wintek (responsable d'un nouvel établissement). */
  byWintek?: boolean;
  /** Personne qui invite (nom affiché du compte) et agence, si connues. */
  inviter?: string | null;
  branch?: string | null;
};

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase("fr") + s.slice(1);

/** Invitation du personnel (maquette v2 26) : qui invite, rôle, agence, puis un seul bouton. */
export function invitationEmail(locale: NotifLocale, d: InvitationEmailData): EmailContent {
  const fr = locale === "fr";
  const role = ROLES[locale][d.role];
  const inviter = d.byWintek ? "Wintek" : d.inviter?.trim() || null;
  const intro = d.byWintek
    ? fr
      ? `Wintek a créé l'espace NextIn de ${d.organization}. Vous en êtes l'${role} : acceptez l'invitation pour créer votre compte et terminer la configuration.`
      : `Wintek has set up the NextIn space for ${d.organization}. You are its ${role}: accept the invitation to create your account and finish the setup.`
    : inviter
      ? fr
        ? `${inviter} vous invite à rejoindre l'équipe de ${d.organization} sur NextIn.`
        : `${inviter} invites you to join the ${d.organization} team on NextIn.`
      : fr
        ? `Vous êtes invité à rejoindre l'équipe de ${d.organization} sur NextIn.`
        : `You are invited to join the ${d.organization} team on NextIn.`;
  const rows: [string, string][] = [[fr ? "Rôle" : "Role", capitalize(role)]];
  if (d.branch) rows.push([fr ? "Agence" : "Branch", d.branch]);
  return renderEmail(
    {
      subject: fr ? `${d.organization} vous invite sur NextIn` : `${d.organization} invites you to NextIn`,
      preheader: fr ? `Rôle : ${role}` : `Role: ${role}`,
      title: fr ? `Rejoignez ${d.organization}` : `Join ${d.organization}`,
      intro,
      rows,
      action: { label: fr ? "Accepter l'invitation" : "Accept the invitation", href: d.link },
      after: [
        fr
          ? `Le lien est valable ${d.validDays} jours et ne fonctionne qu'une fois.`
          : `The link is valid for ${d.validDays} days and works only once.`,
      ],
    },
    locale,
    emailFooter(locale, FOOTER[locale]),
  );
}
