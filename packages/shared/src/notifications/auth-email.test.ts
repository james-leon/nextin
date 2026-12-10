import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUTH_EMAIL_KINDS, AUTH_EMAILS, authEmailSubject, authEmailTemplate } from "./auth-email";

const dir = join(__dirname, "..", "..", "..", "..", "supabase", "templates");

describe("modèles Supabase Auth (LOT 6b)", () => {
  it("les fichiers de supabase/templates sont à jour (pnpm auth:templates)", () => {
    for (const kind of AUTH_EMAIL_KINDS) expect(readFileSync(join(dir, `${kind}.html`), "utf8"), kind).toBe(authEmailTemplate(kind));
  });
  it("code en grand ou lien par /auth/confirm, français et anglais, jamais d'adresse en dur", () => {
    for (const kind of AUTH_EMAIL_KINDS) {
      const html = authEmailTemplate(kind);
      expect(html.startsWith('{{ if eq (printf "%v" .Data.locale) "en" }}')).toBe(true);
      expect(html).toContain('<html lang="fr">');
      expect(html).toContain('<html lang="en">');
      expect(html).not.toMatch(/https?:\/\//);
      const usesCode = Boolean(AUTH_EMAILS[kind].fr.block.code);
      if (usesCode) expect(html).toContain(">{{ .Token }}<");
      else expect(html).toMatch(/href="\{\{ \.(SiteURL \}\}\/auth\/confirm\?|RedirectTo \}\}&amp;)token_hash=\{\{ \.TokenHash \}\}&amp;type=/);
    }
    expect(readFileSync(join(dir, "..", "config.toml"), "utf8")).toContain(`subject = "${authEmailSubject("magic_link").replace(/"/g, '\\"')}"`);
    expect(AUTH_EMAILS.magic_link.fr.block.notes?.[0]).toBe("Il expire dans 10 minutes. Pour votre sécurité, ne le communiquez à personne.");
  });
});
