// CLI Supabase du projet, lancée directement par Node (multiplateforme, sans npx ni shell).
// Sous Windows, `npx supabase` pouvait chercher le paquet hors du projet (« Cannot find module
// …\Documents\supabase\dist\supabase.js ») : on résout le paquet `supabase` installé dans le dépôt et on exécute son
// point d'entrée avec le Node courant. Pas de shell : un mot de passe avec des caractères spéciaux passe tel quel.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Racine du dépôt (dossier parent de `scripts/`), quel que soit le dossier courant. */
export const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Chemin absolu du point d'entrée de la CLI (`bin.supabase` du paquet installé dans le dépôt). */
export function supabaseEntry() {
  const require = createRequire(join(repoRoot, "package.json"));
  const pkgPath = require.resolve("supabase/package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const bin = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.supabase;
  if (!bin) throw new Error("Paquet supabase sans point d'entrée : lancez « pnpm install ».");
  return join(dirname(pkgPath), bin);
}

/** Commande à lancer : [exécutable, ...arguments] (Node + point d'entrée). */
export function supabaseCommand(args) {
  return [process.execPath, [supabaseEntry(), ...args]];
}

/** Lance la CLI du projet depuis la racine du dépôt ; renvoie le code de sortie. */
export function runSupabase(args, options = {}) {
  const [cmd, argv] = supabaseCommand(args);
  const r = spawnSync(cmd, argv, { stdio: "inherit", cwd: repoRoot, shell: false, ...options });
  if (r.error) {
    console.error(`Impossible de lancer la CLI Supabase : ${r.error.message}`);
    return 1;
  }
  return r.status ?? 1;
}
