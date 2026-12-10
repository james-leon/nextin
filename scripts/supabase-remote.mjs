#!/usr/bin/env node
// Commandes vers le projet Supabase DISTANT (multiplateforme) : `link` ou `push`.
// CLI du dépôt lancée par Node, sans npx (Windows compris).
// Lit SUPABASE_PROJECT_REF et SUPABASE_DB_PASSWORD dans l'environnement (jamais dans le code).
import { runSupabase } from "./supabase-cli.mjs";

const action = process.argv[2];
const ref = process.env.SUPABASE_PROJECT_REF;
const password = process.env.SUPABASE_DB_PASSWORD;
if (!["link", "push"].includes(action)) {
  console.error("Usage : node scripts/supabase-remote.mjs link|push");
  process.exit(2);
}
if (!ref || !password) {
  console.error("Variables requises : SUPABASE_PROJECT_REF et SUPABASE_DB_PASSWORD (Supabase → Project Settings → Database).");
  process.exit(2);
}
const args =
  action === "link"
    ? ["link", "--project-ref", ref, "--password", password]
    : ["db", "push", "--password", password];
// CLI du projet lancée directement (sans npx ni shell) : voir scripts/supabase-cli.mjs.
process.exit(runSupabase(args));
