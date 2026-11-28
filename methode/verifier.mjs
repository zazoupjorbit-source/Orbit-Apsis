// Contrôle de la méthode Orbit Apsis (lecture seule) : node verifier.mjs [--kit <dossier>] [--claude <dossier>]
// - tailles : fiche ≤ 60 lignes, compétence ≤ 80, CLAUDE.md d'un projet ≈ 40, carte des projets courte ;
// - fiches à revérifier (date « Vérifiée le » de plus de 90 jours) et compétences mal décrites ;
// - coût fixe : ce que chaque session charge d'office (CLAUDE.md global, descriptions des compétences et des agents),
//   puis ce que chaque projet de la carte y ajoute (son CLAUDE.md, sa mémoire).
// Sortie : [x] = à corriger, [!] = à regarder, [ok] = bon. Code de sortie 1 s'il reste un [x].
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const arg = (nom) => { const i = process.argv.indexOf(nom); return i > 1 ? process.argv[i + 1] : null; };
const KIT = resolve(arg("--kit") || dirname(fileURLToPath(import.meta.url)));
const CLAUDE = resolve(arg("--claude") || process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"));
const MAINTENANT = arg("--date") ? Date.parse(arg("--date")) : Date.now(); // --date : pour les tests
const LIMITE = { fiche: 60, competence: 80, claudeProjet: 50, carte: 120, revoirJours: 90, description: 1024, coutFixe: 6000 };

const lire = (p) => { try { return readFileSync(p, "utf8"); } catch { return null; } };
const nbLignes = (t) => t.replace(/\r?\n$/, "").split(/\r?\n/).length;
const jetons = (t) => Math.round((t || "").length / 3.5); // estimation grossière pour un texte en français
const dossiers = (p) => { try { return readdirSync(p, { withFileTypes: true }); } catch { return []; } };
const millier = (n) => n.toLocaleString("fr-FR");

let erreurs = 0;
const sortie = [];
const dire = (niveau, texte) => { if (niveau === "x") erreurs++; sortie.push((niveau === "ok" ? "[ok] " : "[" + niveau + "]  ") + texte); };

// En-tête YAML d'un SKILL.md ou d'un agent : name, description (sur une ligne, ou repliée avec > ou |), model.
function entete(texte) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texte || "");
  if (!m) return null;
  const champs = {}, lignes = m[1].split(/\r?\n/);
  for (let i = 0; i < lignes.length; i++) {
    const c = /^([A-Za-z-]+):\s*(.*)$/.exec(lignes[i]);
    if (!c) continue;
    let v = c[2].trim();
    if (v === ">" || v === "|" || v === ">-" || v === "|-") { const suite = []; while (i + 1 < lignes.length && /^\s+/.test(lignes[i + 1])) suite.push(lignes[++i].trim()); v = suite.join(" "); }
    champs[c[1]] = v.replace(/^["']|["']$/g, "");
  }
  return champs;
}

// ---------- Fiches techniques ----------
{
  const dir = join(KIT, "fiches");
  const fiches = dossiers(dir).filter((d) => d.isFile() && d.name.endsWith(".md") && !d.name.startsWith("_"));
  let bonnes = 0;
  for (const f of fiches) {
    const t = lire(join(dir, f.name)), n = nbLignes(t);
    let ok = true;
    if (n > LIMITE.fiche) { dire("x", `fiche ${f.name} : ${n} lignes (≤ ${LIMITE.fiche}) : garder l'essentiel, le reste dans un fichier à côté`); ok = false; }
    const d = /Vérifiée le (\d{4}-\d{2}-\d{2})/.exec(t);
    if (!d) { dire("!", `fiche ${f.name} : pas de ligne « Vérifiée le AAAA-MM-JJ »`); ok = false; }
    else {
      const age = Math.floor((MAINTENANT - Date.parse(d[1])) / 86_400_000);
      if (age > LIMITE.revoirJours) { dire("!", `fiche ${f.name} : vérifiée il y a ${age} jours, à revérifier au prochain passage`); ok = false; }
    }
    if (ok) bonnes++;
  }
  if (!fiches.length) dire("ok", "fiches : aucune pour l'instant");
  else if (bonnes) dire("ok", `fiches : ${bonnes} sur ${fiches.length} sans remarque`);
}

// ---------- Compétences et agents (leurs descriptions sont chargées à chaque session) ----------
let coutCompetences = 0, coutAgents = 0, nbCompetences = 0, nbAgents = 0;
{
  const dir = join(CLAUDE, "skills");
  let bonnes = 0;
  for (const d of dossiers(dir).filter((x) => x.isDirectory())) {
    const t = lire(join(dir, d.name, "SKILL.md"));
    if (t === null) continue;
    nbCompetences++;
    const e = entete(t), n = nbLignes(t);
    let ok = true;
    if (!e || !e.name || !e.description) { dire("x", `compétence ${d.name} : en-tête sans name ou sans description (elle ne se déclenchera pas)`); ok = false; }
    else {
      coutCompetences += jetons(e.name + e.description);
      if (e.description.length > LIMITE.description) { dire("x", `compétence ${d.name} : description de ${e.description.length} caractères (≤ ${LIMITE.description})`); ok = false; }
      else if (!/\bPAS\b|\bNOT\b|ne pas|jamais|sauf/i.test(e.description)) { dire("!", `compétence ${d.name} : la description ne dit pas quand NE PAS la déclencher`); ok = false; }
    }
    if (n > LIMITE.competence) { dire("x", `compétence ${d.name} : ${n} lignes (≤ ${LIMITE.competence}) : le détail dans un fichier à côté, lu au besoin`); ok = false; }
    if (ok) bonnes++;
  }
  if (!nbCompetences) dire("ok", "compétences : aucune pour l'instant");
  else if (bonnes) dire("ok", `compétences : ${bonnes} sur ${nbCompetences} sans remarque`);

  const dirA = join(CLAUDE, "agents");
  for (const f of dossiers(dirA).filter((x) => x.isFile() && x.name.endsWith(".md"))) {
    const e = entete(lire(join(dirA, f.name)));
    nbAgents++;
    if (!e || !e.description) { dire("x", `agent ${f.name} : en-tête sans description`); continue; }
    coutAgents += jetons((e.name || "") + e.description);
    if (!e.model) dire("!", `agent ${f.name} : pas de « model: » : il prend le modèle par défaut des sous-agents (préciser haiku, sonnet ou opus)`);
  }
}

// ---------- Carte des projets ----------
const projets = [];
{
  const t = lire(join(KIT, "carte-projets.md"));
  if (t === null) dire("!", `carte des projets absente : ${join(KIT, "carte-projets.md")}`);
  else {
    const n = nbLignes(t);
    if (n > LIMITE.carte) dire("!", `carte des projets : ${n} lignes : elle est lue avant chaque recherche, la resserrer (une ligne par projet)`);
    const section = (/^## Projets[ \t]*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(t) || [, ""])[1];
    for (const ligne of section.split(/\r?\n/)) {
      const cases = ligne.split("|").slice(1, -1).map((c) => c.trim().replace(/^`|`$/g, ""));
      if (cases.length < 2 || /^-+$/.test(cases[0].replace(/:/g, "")) || cases[0] === "Projet" || !cases[1]) continue;
      const chemin = resolve(cases[1].replace(/^~(?=$|[\\/])/, homedir()));
      if (!existsSync(chemin)) { dire("!", `carte : dossier introuvable pour « ${cases[0]} » (${cases[1]}) : corriger la ligne`); continue; }
      projets.push({ nom: cases[0], chemin });
    }
  }
}

// ---------- CLAUDE.md des projets et coût fixe ----------
const global = lire(join(CLAUDE, "CLAUDE.md"));
if (global === null) dire("!", `pas de ${join(CLAUDE, "CLAUDE.md")} : relancer installer.ps1`);
else if (!global.includes("orbit-apsis:debut")) dire("!", "le bloc orbit-apsis n'est pas dans le CLAUDE.md global : relancer installer.ps1");
const coutGlobal = jetons(global);
const coutFixe = coutGlobal + coutCompetences + coutAgents;
dire(coutFixe > LIMITE.coutFixe ? "!" : "ok",
  `coût fixe de chaque session ≈ ${millier(coutFixe)} jetons (CLAUDE.md global ≈ ${millier(coutGlobal)}`
  + `${global ? ", " + nbLignes(global) + " lignes" : ""} ; descriptions de ${nbCompetences} compétence(s) ≈ ${millier(coutCompetences)}`
  + ` et de ${nbAgents} agent(s) ≈ ${millier(coutAgents)})` + (coutFixe > LIMITE.coutFixe ? " : raccourcir le CLAUDE.md global" : ""));

for (const p of projets) {
  const t = lire(join(p.chemin, "CLAUDE.md"));
  const memoire = lire(join(CLAUDE, "projects", p.chemin.replace(/[^A-Za-z0-9]/g, "-"), "memory", "MEMORY.md"));
  const parts = [];
  if (t !== null) {
    const n = nbLignes(t);
    if (n > LIMITE.claudeProjet) dire("!", `projet ${p.nom} : CLAUDE.md de ${n} lignes (≈ 40 visé) : le détail d'un système va dans sa fiche`);
    parts.push(`CLAUDE.md ≈ ${millier(jetons(t))}`);
  }
  if (memoire !== null) parts.push(`mémoire ≈ ${millier(jetons(memoire))}`);
  if (parts.length) dire("ok", `projet ${p.nom} : + ${parts.join(", ")} jetons à chaque session dans ce dossier`);
}

console.log(sortie.join("\n"));
console.log(erreurs ? `\n${erreurs} point(s) à corriger.` : "\nRien à corriger.");
process.exit(erreurs ? 1 : 0);
