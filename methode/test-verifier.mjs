// Tests du contrôle de la méthode : node methode/test-verifier.mjs
// Fabrique un faux dossier du kit et un faux ~/.claude dans le dossier temporaire, lance verifier.mjs dessus, puis efface tout.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const VERIF = fileURLToPath(new URL("./verifier.mjs", import.meta.url));
const racine = mkdtempSync(join(tmpdir(), "apsis-verif-"));
const kit = join(racine, "kit"), claude = join(racine, "claude"), projet = join(racine, "mon-site");
const ecrire = (p, t) => { mkdirSync(join(p, ".."), { recursive: true }); writeFileSync(p, t); };
const lignes = (n, debut = "") => debut + Array.from({ length: n - (debut ? debut.split("\n").length - 1 : 0) }, (_, i) => "ligne " + i).join("\n") + "\n";

ecrire(join(kit, "fiches", "_modele.md"), lignes(200)); // le modèle est ignoré
ecrire(join(kit, "fiches", "bonne.md"), lignes(30, "# Bonne\n> Vérifiée le 2026-11-20.\n"));
ecrire(join(kit, "fiches", "longue.md"), lignes(61, "# Longue\n> Vérifiée le 2026-11-20.\n"));
ecrire(join(kit, "fiches", "vieille.md"), lignes(20, "# Vieille\n> Vérifiée le 2026-01-10.\n"));
ecrire(join(kit, "fiches", "sans-date.md"), lignes(10, "# Sans date\n"));
ecrire(join(kit, "carte-projets.md"), "# Carte\n\n## Projets\n| Projet | Dossier | Fichiers clés |\n|---|---|---|\n"
  + `| Site | \`${projet.replace(/\\/g, "/")}\` | index.html |\n| Disparu | \`${join(racine, "nulle-part").replace(/\\/g, "/")}\` | - |\n`);
ecrire(join(projet, "CLAUDE.md"), lignes(70));
ecrire(join(claude, "projects", projet.replace(/[^A-Za-z0-9]/g, "-"), "memory", "MEMORY.md"), "- [Une mémoire](x.md) — accroche\n");
ecrire(join(claude, "CLAUDE.md"), "# Global\n<!-- orbit-apsis:debut -->\nrègles\n<!-- orbit-apsis:fin -->\n");
ecrire(join(claude, "skills", "bien", "SKILL.md"), "---\nname: bien\ndescription: Fait X. Déclencher sur « fais X ». PAS pour Y.\n---\n" + lignes(20));
ecrire(join(claude, "skills", "trop-longue", "SKILL.md"), "---\nname: trop-longue\ndescription: >\n  Fait Z, sur plusieurs lignes.\n  PAS pour W.\n---\n" + lignes(90));
ecrire(join(claude, "skills", "sans-description", "SKILL.md"), "---\nname: sans-description\n---\n" + lignes(5));
ecrire(join(claude, "skills", "sans-limite", "SKILL.md"), "---\nname: sans-limite\ndescription: Fait V à chaque fois.\n---\n" + lignes(5));
ecrire(join(claude, "agents", "lecteur.md"), "---\nname: lecteur\ndescription: Lit.\nmodel: haiku\n---\ncorps\n");
ecrire(join(claude, "agents", "sans-modele.md"), "---\nname: sans-modele\ndescription: Fait.\n---\ncorps\n");

const r = spawnSync(process.execPath, [VERIF, "--kit", kit, "--claude", claude, "--date", "2026-11-28"], { encoding: "utf8" });
const out = r.stdout;
const cas = [
  ["fiche trop longue = [x]", /\[x\]\s+fiche longue\.md : 61 lignes/],
  ["fiche ancienne = [!]", /\[!\]\s+fiche vieille\.md : vérifiée il y a 322 jours/],
  ["fiche sans date = [!]", /\[!\]\s+fiche sans-date\.md : pas de ligne/],
  ["une seule fiche sans remarque (modèle ignoré)", /\[ok\] fiches : 1 sur 4 sans remarque/],
  ["compétence trop longue = [x]", /\[x\]\s+compétence trop-longue : \d+ lignes/],
  ["description repliée lue (pas d'alerte « NE PAS »)", (o) => !/trop-longue : la description/.test(o)],
  ["compétence sans description = [x]", /\[x\]\s+compétence sans-description : en-tête/],
  ["compétence sans « NE PAS » = [!]", /\[!\]\s+compétence sans-limite : la description ne dit pas/],
  ["agent sans modèle = [!]", /\[!\]\s+agent sans-modele\.md : pas de « model: »/],
  ["agent avec modèle sans remarque", (o) => !/agent lecteur\.md/.test(o)],
  ["dossier de la carte introuvable = [!]", /\[!\]\s+carte : dossier introuvable pour « Disparu »/],
  ["CLAUDE.md de projet trop long = [!]", /\[!\]\s+projet Site : CLAUDE\.md de 70 lignes/],
  ["coût du projet avec sa mémoire", /\[ok\] projet Site : \+ CLAUDE\.md ≈ \d+, mémoire ≈ \d+ jetons/],
  ["coût fixe annoncé", /\[ok\] coût fixe de chaque session ≈ \d+ jetons .*4 compétence\(s\).*2 agent\(s\)/],
  ["code de sortie 1 (il reste des [x])", () => r.status === 1],
  ["3 points à corriger", /3 point\(s\) à corriger/],
];
let ko = 0;
for (const [nom, attendu] of cas) {
  const bon = typeof attendu === "function" ? attendu(out) : attendu.test(out);
  if (!bon) ko++;
  console.log((bon ? "ok  " : "ERR ") + nom);
}

// Un kit propre : code 0
rmSync(join(kit, "fiches"), { recursive: true, force: true });
rmSync(join(claude, "skills"), { recursive: true, force: true });
const propre = spawnSync(process.execPath, [VERIF, "--kit", kit, "--claude", claude, "--date", "2026-11-28"], { encoding: "utf8" });
const bonPropre = propre.status === 0 && /Rien à corriger/.test(propre.stdout);
if (!bonPropre) ko++;
console.log((bonPropre ? "ok  " : "ERR ") + "kit sans [x] : code 0");

rmSync(racine, { recursive: true, force: true });
if (ko) console.log("\n--- sortie du contrôle ---\n" + out + (r.stderr || ""));
console.log(ko ? ko + " échec(s)" : "Tous les tests passent.");
process.exit(ko ? 1 : 0);
