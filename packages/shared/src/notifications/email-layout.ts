/**
 * Gabarit unique des e-mails de NextIn (refonte v2, maquette 26) : icône + « NextIn », carte blanche (rayon 20 px),
 * titre 21 px, une phrase, le contenu, UNE action (bouton bleu nuit), pied de page gris. Toujours clair : beaucoup de
 * messageries gèrent mal le mode sombre. Chaque e-mail a sa version texte brut (même contenu, liens en clair).
 * Les couleurs sont écrites en clair : une messagerie ne lit pas les jetons CSS de l'application.
 */
import { absoluteUrl } from "../app-url";
import type { NotifLocale } from "./opt-in";

export type EmailContent = { subject: string; text: string; html: string };
/** `iconUrl` : adresse de l'icône (modèles Supabase Auth : `{{ .SiteURL }}/…`) ; null = nom seul. */
export type EmailOptions = { iconUrl?: string | null };
export type EmailTone = "orange" | "green" | "blue";

export type EmailBlock = {
  subject: string;
  /** Aperçu affiché par la messagerie sous l'objet. */
  preheader: string;
  /** Encadré au-dessus du titre (paiement reçu, impayé). */
  banner?: { tone: EmailTone; text: string } | null;
  title: string;
  intro?: string | null;
  /** Code de vérification affiché en grand. */
  code?: string | null;
  /** Carte date d'un rendez-vous (« Mer. », « 18 », « Nov. », « 14:00 »). */
  date?: { weekday: string; day: string; month: string; time: string; lines: string[] } | null;
  /** Créneau demandé (barré) et créneau proposé (encadré de bleu). */
  slots?: { previous?: [string, string] | null; proposed: [string, string]; extra?: [string, string] | null } | null;
  /** Lignes « libellé : valeur » ; `total` en dernière ligne, en gras. */
  rows?: [string, string][];
  total?: [string, string] | null;
  /** Jauge (quota) : pourcentage et légendes sous la barre. */
  gauge?: { percent: number; left: string; right: string } | null;
  /** Encadré après le contenu (« Ce n'est pas vous ? »). */
  callout?: { tone: EmailTone; text: string } | null;
  /** Notes avant l'action. */
  notes?: string[];
  action?: { label: string; href: string } | null;
  /** Lien secondaire, en bouton teinté (« Ajouter au calendrier », « Voir les formules »). */
  secondary?: { label: string; href: string } | null;
  /** Notes après l'action. */
  after?: string[];
};

/** Pied de page : « NextIn par Wintek · Douala, Cameroun » puis la raison de l'envoi. */
export function emailFooter(locale: NotifLocale, reason: string, first?: string): string[] {
  return [first ?? (locale === "fr" ? "NextIn par Wintek · Douala, Cameroun" : "NextIn by Wintek · Douala, Cameroon"), reason];
}

const C = {
  page: "#F7F9FC",
  card: "#FFFFFF",
  line: "#E8EDF4",
  ink: "#0B1B2B",
  lead: "#3C4A5C",
  muted: "#5B6676",
  navy: "#0D2C54",
  blue: "#1A6BB5",
  blueTint: "#E8F0F9",
  codeBg: "#F1F4F9",
  orange: "#F58B1F",
  red: "#C4140A",
};
const TONES: Record<EmailTone, { bg: string; fg: string }> = {
  orange: { bg: "#FDF0E3", fg: "#7A3E06" },
  green: { bg: "#E3F4EA", fg: "#0E5C34" },
  blue: { bg: "#E8F0F9", fg: "#0D2C54" },
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const ROUNDED = `ui-rounded,'SF Pro Rounded',${FONT}`;

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Icône de l'application (PNG opaque, servie sans compte) ; rien si l'adresse du site n'est pas connue. */
function brandIconUrl(): string | null {
  try {
    return absoluteUrl("/icons/apple-touch-icon.png");
  } catch {
    return null;
  }
}

/** Texte brut (lu par les messageries sans HTML et par les lecteurs d'écran). */
export function emailText(b: EmailBlock, locale: NotifLocale, footer: string[]): string {
  const sep = locale === "fr" ? " : " : ": ";
  const out: string[] = [];
  const para = (...lines: string[]) => {
    if (lines.length) out.push(...(out.length ? [""] : []), ...lines);
  };
  if (b.banner) para(b.banner.text);
  para(b.title);
  if (b.intro) out.push("", b.intro);
  if (b.code) para(b.code);
  if (b.date) para(`${b.date.weekday} ${b.date.day} ${b.date.month} · ${b.date.time}`, ...b.date.lines);
  if (b.slots) {
    const lines = [b.slots.previous, b.slots.proposed, b.slots.extra].filter((x): x is [string, string] => !!x).map(([k, v]) => `${k}${sep}${v}`);
    para(...lines);
  }
  const rows = [...(b.rows ?? []), ...(b.total ? [b.total] : [])];
  if (rows.length) para(...rows.map(([k, v]) => `${k}${sep}${v}`));
  if (b.gauge) para(`${b.gauge.left} · ${b.gauge.right}`);
  if (b.callout) para(b.callout.text);
  if (b.notes?.length) para(...b.notes);
  if (b.action) para(`${b.action.label}${sep}${b.action.href}`);
  if (b.secondary) out.push(`${b.secondary.label}${sep}${b.secondary.href}`);
  if (b.after?.length) para(...b.after);
  out.push("", "—", ...footer);
  return out.join("\n");
}

const p = (style: string, html: string) => `<p style="${style}">${html}</p>`;
const box = (tone: EmailTone, text: string) =>
  `<div style="margin:0 0 16px;padding:10px 12px;border-radius:12px;background:${TONES[tone].bg};color:${TONES[tone].fg};font-size:14px;line-height:1.4">${escapeHtml(text)}</div>`;

/** Version HTML (tableaux et styles en ligne : seule mise en page lue partout, Outlook compris). */
export function emailHtml(b: EmailBlock, locale: NotifLocale, footer: string[], options: EmailOptions = {}): string {
  const e = escapeHtml;
  const parts: string[] = [];
  if (b.banner) parts.push(box(b.banner.tone, b.banner.text));
  parts.push(`<h1 style="margin:0 0 8px;font-size:21px;line-height:1.25;font-weight:700;color:${C.ink}">${e(b.title)}</h1>`);
  if (b.intro) parts.push(p(`margin:0 0 16px;font-size:15px;line-height:1.5;color:${C.lead}`, e(b.intro)));
  if (b.code) {
    parts.push(
      `<div style="margin:0 0 16px;padding:16px 10px;border-radius:14px;background:${C.codeBg};text-align:center;font-size:32px;line-height:1;font-weight:800;letter-spacing:9px;color:${C.navy};font-family:${ROUNDED}">${e(b.code)}</div>`,
    );
  }
  if (b.date) {
    const d = b.date;
    parts.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;border:1px solid ${C.line};border-radius:16px;border-collapse:separate"><tr>` +
        `<td width="64" valign="middle" style="padding:12px 0 12px 12px"><div style="width:64px;text-align:center;background:${C.codeBg};border-radius:12px;padding:7px 0">` +
        `<div style="font-size:11px;font-weight:700;color:${C.red};text-transform:uppercase">${e(d.weekday)}</div>` +
        `<div style="font-size:26px;line-height:1.1;font-weight:700;color:${C.ink};font-family:${ROUNDED}">${e(d.day)}</div>` +
        `<div style="font-size:11px;font-weight:600;color:${C.muted};text-transform:uppercase">${e(d.month)}</div></div></td>` +
        `<td valign="middle" style="padding:12px 12px 12px 14px"><div style="font-size:20px;font-weight:700;color:${C.navy};font-family:${ROUNDED}">${e(d.time)}</div>` +
        d.lines.map((l) => `<div style="font-size:13px;line-height:1.4;color:${C.lead}">${e(l)}</div>`).join("") +
        `</td></tr></table>`,
    );
  }
  if (b.slots) {
    const slot = ([k, v]: [string, string], kind: "old" | "new" | "plain") =>
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;border:${kind === "new" ? `2px solid ${C.blue}` : `1px solid ${C.line}`};border-radius:12px;border-collapse:separate"><tr>` +
      `<td style="padding:10px 12px;font-size:14px;color:${kind === "old" ? C.muted : C.ink}${kind === "old" ? ";text-decoration:line-through" : ""}">${e(k)}</td>` +
      `<td align="right" style="padding:10px 12px;font-size:14px;font-weight:700;font-family:${ROUNDED};color:${kind === "old" ? C.muted : C.ink}${kind === "old" ? ";text-decoration:line-through" : ""}">${e(v)}</td></tr></table>`;
    parts.push(
      `<div style="margin:0 0 16px">${b.slots.previous ? slot(b.slots.previous, "old") : ""}${slot(b.slots.proposed, "new")}${b.slots.extra ? slot(b.slots.extra, "plain") : ""}</div>`,
    );
  }
  const rows = [...(b.rows ?? []).map((r) => [r, false] as const), ...(b.total ? [[b.total, true] as const] : [])];
  if (rows.length) {
    parts.push(
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;border:1px solid ${C.line};border-radius:14px;border-collapse:separate">` +
        rows
          .map(([[k, v], total], i) => {
            const top = i ? `border-top:1px solid ${C.line};` : "";
            const size = total ? "15px" : "14px";
            return (
              `<tr><td style="${top}padding:10px 14px;font-size:${size};color:${total ? C.ink : C.muted};${total ? "font-weight:700" : ""}">${e(k)}</td>` +
              `<td align="right" style="${top}padding:10px 14px;font-size:${size};font-weight:${total ? 700 : 600};color:${C.ink}">${e(v)}</td></tr>`
            );
          })
          .join("") +
        `</table>`,
    );
  }
  if (b.gauge) {
    const pct = Math.max(0, Math.min(100, Math.round(b.gauge.percent)));
    parts.push(
      `<div style="margin:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;background:${C.line};border-radius:99px"><tr>` +
        `<td width="${pct}%" style="height:8px;line-height:8px;font-size:0;background:${C.orange};border-radius:99px">&nbsp;</td>` +
        (pct < 100 ? `<td style="height:8px;line-height:8px;font-size:0">&nbsp;</td>` : "") +
        `</tr></table><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>` +
        `<td style="padding-top:6px;font-size:13px;color:${C.muted}">${e(b.gauge.left)}</td><td align="right" style="padding-top:6px;font-size:13px;color:${C.muted}">${e(b.gauge.right)}</td></tr></table></div>`,
    );
  }
  if (b.callout) parts.push(box(b.callout.tone, b.callout.text));
  const note = (n: string) => p(`margin:0 0 10px;font-size:13px;line-height:1.5;color:${C.muted}`, e(n));
  parts.push(...(b.notes ?? []).map(note));
  if (b.action || b.secondary) {
    const btn = (a: { label: string; href: string }, primary: boolean) =>
      `<a href="${e(a.href)}" style="display:inline-block;margin:4px 6px 0 0;padding:12px 20px;border-radius:12px;background:${primary ? C.navy : C.blueTint};color:${primary ? "#FFFFFF" : C.blue};font-size:15px;font-weight:600;text-decoration:none">${e(a.label)}</a>`;
    parts.push(`<div style="margin:4px 0 ${b.after?.length ? "12px" : "0"}">${b.action ? btn(b.action, true) : ""}${b.secondary ? btn(b.secondary, false) : ""}</div>`);
  }
  parts.push(...(b.after ?? []).map(note));

  const icon = options.iconUrl === undefined ? brandIconUrl() : options.iconUrl;
  const brand = icon
    ? `<img src="${e(icon)}" width="26" height="26" alt="" style="display:inline-block;width:26px;height:26px;border-radius:7px;vertical-align:middle;border:0"> <span style="vertical-align:middle">NextIn</span>`
    : "NextIn";
  const foot = footer.map((f) => e(f)).join("<br>");
  return `<!doctype html>
<html lang="${locale}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${e(b.subject)}</title></head>
<body style="margin:0;padding:0;background:${C.page};font-family:${FONT};color:${C.ink}">
<div style="display:none;max-height:0;overflow:hidden">${e(b.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:0 6px 14px;font-size:18px;font-weight:800;color:${C.navy}">${brand}</td></tr>
<tr><td style="padding:24px 22px;border:1px solid ${C.line};border-radius:20px;background:${C.card}">
${parts.join("\n")}
</td></tr>
<tr><td style="padding:12px 6px 0;font-size:11px;line-height:1.5;color:${C.muted}">${foot}</td></tr>
</table></td></tr></table>
</body>
</html>`;
}

/** Mise en page commune : objet, texte brut et HTML. */
export function renderEmail(b: EmailBlock, locale: NotifLocale, footer: string | string[], options: EmailOptions = {}): EmailContent {
  const lines = Array.isArray(footer) ? footer : [footer];
  return { subject: b.subject, text: emailText(b, locale, lines), html: emailHtml(b, locale, lines, options) };
}
