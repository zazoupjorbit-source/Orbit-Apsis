# Orbit Apsis

> Kit gratuit pour Claude Code. Projet communautaire, **non officiel**, sans lien avec Anthropic. Licence MIT.

Deux choses, gratuites :

1. **Une méthode pour dépenser moins de jetons** sans perdre en qualité : Claude prend le bon modèle pour chaque tâche
   et confie les lectures à un agent économique, apprend chaque système une seule fois (fiches techniques), sait où sont
   tes fichiers sans fouiller (carte des projets), refait les tâches répétées sans réexplorer (compétences courtes) et
   garde des sauvegardes datées. Un contrôle dit ce que chaque session te coûte d'office.
2. **La Station des agents** : une page locale qui montre tes sessions Claude Code en astronautes dans une station spatiale,
   avec **ton propre univers** (titre, couleurs, salles, planètes, objets, rôles), que Claude crée pour toi.

## Installer (Windows)

Il faut [Node.js](https://nodejs.org) (pour la Station) et Claude Code.

```powershell
git clone https://github.com/zazoupjorbit-source/Orbit-Apsis.git
cd Orbit-Apsis
powershell -ExecutionPolicy Bypass -File installer.ps1
```

Par défaut, le kit se met dans `Documents\Claude`. Pour un autre dossier : `installer.ps1 -Dossier "D:\MonKit"`.
L'installateur ne supprime rien. Il ajoute un bloc de règles dans `~/.claude/CLAUDE.md` et l'agent `lecteur` dans
`~/.claude/agents/` (un ancien fichier est sauvegardé avant), ne touche pas au reste, puis lance un premier contrôle.

## Ensuite

- **Créer ton univers** : dans Claude Code, dis « crée mon univers de station ». Claude regarde tes projets, te propose
  des salles, des couleurs et des rôles, puis écrit `station\theme.json`.
- **Lancer la Station** : `Documents\Claude\station\lancer.bat`, puis http://127.0.0.1:8777 (`?demo` = agents factices).
- **Remplir ta carte** : dis « remplis ma carte des projets ».
- **Fenêtre flottante (facultatif)** : `station\fenetre\compiler.bat` crée `Station.exe` : une petite fenêtre toujours visible,
  avec une icône près de l'horloge et le raccourci Ctrl+Alt+S.

## Le pseudo de ton Claude

Le kit propose à ton Claude de choisir son propre pseudo (ta seule règle : que ce soit un pseudo). Chaque pseudo est unique
parmi les utilisateurs du kit grâce au registre public (`registre/`) : le premier pseudo réservé est **Apsis**.
La Station l'affiche (« Équipage d'Apsis »).

## Comment la méthode économise des jetons

| Avant | Avec le kit |
|---|---|
| Le même gros modèle pour tout, même pour lire un log | il dit au premier message quel modèle et quel effort la tâche mérite |
| Il lit lui-même dix fichiers, qui restent dans la conversation | l'agent `lecteur` (Haiku) les lit et ne rend que la conclusion |
| Il change de modèle en cours de route et relit tout l'historique au prix fort | un modèle par conversation ; une partie plus simple se délègue |
| Claude fouille le disque pour trouver un projet | il lit la carte des projets (une ligne par projet) |
| Il réexplore le code à chaque session | il lit la fiche du système (≤ 60 lignes) et ne vérifie que le point touché |
| Il refait une procédure de mémoire, avec des erreurs | il suit la compétence (≤ 80 lignes, détails lus au besoin) |
| Un CLAUDE.md de projet énorme, lu à chaque fois | un CLAUDE.md court qui renvoie aux fiches |
| Des règles de taille que personne ne vérifie | `node Documents\Claude\verifier.mjs` signale ce qui déborde et chiffre le coût fixe de chaque session |

### Réglages conseillés (facultatif)

À mettre toi-même dans `~/.claude/settings.json` (l'installateur n'y touche pas) :

```json
{
  "model": "opusplan",
  "modelSettings": {
    "claude-opus-5-5": { "effortLevel": "high" },
    "claude-sonnet-5-5": { "effortLevel": "medium" }
  },
  "env": { "CLAUDE_CODE_SUBAGENT_MODEL": "sonnet" }
}
```

- `opusplan` : Opus quand tu prépares un plan, Sonnet pour l'exécuter.
- `modelSettings` : l'effort propre à chaque modèle.
- `CLAUDE_CODE_SUBAGENT_MODEL` : un sous-agent sans modèle précisé tourne en Sonnet, pas en Opus.

Dans l'application, le sélecteur de modèle et d'effort de la session l'emporte sur ces réglages.

## Ce qui reste sur ton PC

La Station n'écoute que sur 127.0.0.1 et lit `~/.claude` **en lecture seule**. Rien n'est envoyé ailleurs. Seule exception : au choix du pseudo, Claude lit la liste publique `registre/pseudos.json` sur GitHub (rien n'est envoyé), et la réservation passe par une issue que tu ouvres toi-même.

## Contenu du dépôt

- `methode/` : règles (`CLAUDE.md`), modèle de carte, modèle de fiche, modèle de compétence, agent `lecteur`,
  contrôle `verifier.mjs` (tests : `node methode/test-verifier.mjs`)
- `station/` : la Station (`index.html`, `serveur.mjs`, `theme.json`, `THEME.md`, `fenetre/`) et la compétence `station-univers`
- `registre/` : registre des pseudos (liste, règles, tests) + `.github/` (formulaire et Action de réservation)
- `installer.ps1` : l'installateur Windows
