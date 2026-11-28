// Règles des pseudos du registre (utilisées par la GitHub Action et par les tests).
// Un pseudo est refusé s'il est mal formé, interdit, ou trop proche d'un pseudo déjà réservé.

// Noms de marques, de modèles et de rôles : jamais réservables.
export const INTERDITS = ["claude", "anthropic", "opus", "sonnet", "haiku", "fable", "mythos", "chatgpt", "openai", "gpt",
  "gemini", "bard", "copilot", "mistral", "llama", "grok", "admin", "administrateur", "moderateur", "support", "staff", "systeme", "system"];

// Forme réduite pour comparer : sans accents, minuscules, chiffres « leet » ramenés aux lettres, sans séparateurs.
export function reduire(pseudo) {
  const leet = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s" };
  return String(pseudo).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[0134578@$]/g, (c) => leet[c]).replace(/[^a-z0-9]/g, "");
}

// → { ok: true, pseudo } ou { ok: false, raison }
export function verifier(brut, registre, compte = null) {
  const pseudo = String(brut ?? "").trim();
  if (!/^[\p{L}][\p{L}\p{N}_-]{2,19}$/u.test(pseudo))
    return { ok: false, raison: "Forme refusée : 3 à 20 caractères, commence par une lettre, puis lettres, chiffres, - ou _." };
  const r = reduire(pseudo);
  if (r.length < 3) return { ok: false, raison: "Trop court une fois simplifié." };
  const interdit = INTERDITS.find((m) => r.includes(m));
  if (interdit) return { ok: false, raison: "Contient un nom réservé (" + interdit + ")." };
  const liste = (registre && registre.pseudos) || [];
  const pris = liste.find((p) => reduire(p.pseudo) === r);
  if (pris) return { ok: false, raison: "Déjà réservé : « " + pris.pseudo + " »." };
  if (compte && liste.some((p) => p.compte && p.compte.toLowerCase() === String(compte).toLowerCase()))
    return { ok: false, raison: "Ce compte GitHub a déjà un pseudo (un seul par compte)." };
  return { ok: true, pseudo };
}

// Lit le champ « pseudo » d'un formulaire d'issue GitHub (### Pseudo\n\nvaleur).
export function pseudoDuFormulaire(corps) {
  const m = String(corps || "").match(/###\s*Pseudo\s*\n+([^\n]+)/i);
  return m ? m[1].trim() : "";
}
