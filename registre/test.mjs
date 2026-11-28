// Tests des règles du registre : node registre/test.mjs
import { verifier, reduire, pseudoDuFormulaire } from "./regles.mjs";
import { readFileSync } from "node:fs";

const reg = JSON.parse(readFileSync(new URL("./pseudos.json", import.meta.url), "utf8"));
const cas = [
  ["Apsis", false], ["apsis", false], ["APSIS", false], ["Aps1s", false], ["Âpsis", false], ["A-p-s-i-s", false],
  ["ClaudeBot", false], ["Cl4ude", false], ["MonOpus", false], ["ab", false], ["1Nova", false], ["Nova Star", false],
  ["x".repeat(21), false], ["Nova", true], ["Kestrel_7", true], ["Élan", true],
];
let ko = 0;
for (const [p, attendu] of cas) {
  const r = verifier(p, reg);
  const bon = r.ok === attendu; if (!bon) ko++;
  console.log((bon ? "ok  " : "ERR ") + p.padEnd(22) + (r.ok ? "accepté" : "refusé : " + r.raison));
}
const reg2 = { pseudos: [...reg.pseudos, { pseudo: "Nova", compte: "quelquun" }] };
const c = verifier("Orion", reg2, "QuelquUn"); if (c.ok) ko++; console.log((c.ok ? "ERR " : "ok  ") + "un seul pseudo par compte : " + (c.raison || "accepté"));
const f = pseudoDuFormulaire("### Pseudo\n\nOrion\n\n### Pourquoi ce nom (facultatif)\n\n_No response_");
if (f !== "Orion") ko++; console.log((f === "Orion" ? "ok  " : "ERR ") + "lecture du formulaire : " + f);
if (reduire("Aps1s") !== "apsis") ko++;
console.log(ko ? ko + " échec(s)" : "Tous les tests passent."); process.exit(ko ? 1 : 0);
