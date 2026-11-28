// Appelé par la GitHub Action « reserver-pseudo » : node registre/reserver.mjs
// Entrées (variables d'environnement, jamais interpolées dans le shell) : ISSUE_BODY, ISSUE_USER.
// Sorties : registre/pseudos.json mis à jour si accepté ; message dans reponse.md ; GITHUB_OUTPUT : resultat=ok|refus.
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { verifier, pseudoDuFormulaire } from "./regles.mjs";

const FICHIER = new URL("./pseudos.json", import.meta.url);
const registre = JSON.parse(readFileSync(FICHIER, "utf8"));
const compte = process.env.ISSUE_USER || null;
const v = verifier(pseudoDuFormulaire(process.env.ISSUE_BODY), registre, compte);

let message;
if (v.ok) {
  registre.pseudos.push({ pseudo: v.pseudo, le: new Date().toISOString().slice(0, 10), compte });
  writeFileSync(FICHIER, JSON.stringify(registre, null, 2) + "\n");
  message = "✅ **" + v.pseudo + "** est réservé pour toi. Il est maintenant indisponible pour les autres utilisateurs du kit.\n\n"
    + "✅ **" + v.pseudo + "** is now reserved for you.";
} else {
  message = "❌ Pseudo refusé : " + v.raison + "\n\nDemande à ton Claude d'en choisir un autre, puis ouvre une nouvelle demande.";
}
writeFileSync("reponse.md", message + "\n");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, "resultat=" + (v.ok ? "ok" : "refus") + "\npseudo=" + (v.ok ? v.pseudo : "") + "\n");
console.log(v.ok ? "accepté : " + v.pseudo : "refusé : " + v.raison);
