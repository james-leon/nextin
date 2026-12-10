/**
 * Modèles des e-mails de Supabase Auth (LOT 6b, maquette 26) : écrit `supabase/templates/<type>.html` depuis le
 * gabarit commun (`@nextin/shared/notifications`). `pnpm auth:templates` ; `--check` échoue si un fichier diffère.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AUTH_EMAIL_KINDS, authEmailTemplate } from "../packages/shared/src/notifications/auth-email.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "supabase", "templates");
const check = process.argv.includes("--check");
mkdirSync(dir, { recursive: true });
let stale = 0;
for (const kind of AUTH_EMAIL_KINDS) {
  const file = join(dir, `${kind}.html`);
  const html = authEmailTemplate(kind);
  let current = "";
  try {
    current = readFileSync(file, "utf8");
  } catch {
    current = "";
  }
  if (current === html) continue;
  if (check) {
    console.error(`[auth:templates] ${kind}.html n'est pas à jour`);
    stale += 1;
  } else {
    writeFileSync(file, html);
    console.log(`[auth:templates] ${kind}.html écrit`);
  }
}
if (stale) process.exit(1);
