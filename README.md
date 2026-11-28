# Orbit Apsis

> Kit gratuit pour Claude Code. Projet communautaire, **non officiel**, sans lien avec Anthropic. Licence MIT.

Deux choses, gratuites :

1. **Une méthode pour dépenser moins de jetons** sans perdre en qualité : Claude apprend chaque système une seule fois
   (fiches techniques), sait où sont tes fichiers sans fouiller (carte des projets), refait les tâches répétées sans réexplorer
   (compétences courtes) et garde des sauvegardes datées.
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
L'installateur ne supprime rien. Il ajoute un bloc de règles dans `~/.claude/CLAUDE.md` (l'ancien fichier est sauvegardé avant)
et ne touche pas au reste.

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
| Claude fouille le disque pour trouver un projet | il lit la carte des projets (une ligne par projet) |
| Il réexplore le code à chaque session | il lit la fiche du système (≤ 60 lignes) et ne vérifie que le point touché |
| Il refait une procédure de mémoire, avec des erreurs | il suit la compétence (≤ 80 lignes, détails lus au besoin) |
| Un CLAUDE.md de projet énorme, lu à chaque fois | un CLAUDE.md court qui renvoie aux fiches |

## Ce qui reste sur ton PC

La Station n'écoute que sur 127.0.0.1 et lit `~/.claude` **en lecture seule**. Rien n'est envoyé ailleurs. Seule exception : au choix du pseudo, Claude lit la liste publique `registre/pseudos.json` sur GitHub (rien n'est envoyé), et la réservation passe par une issue que tu ouvres toi-même.

## Contenu du dépôt

- `methode/` : règles (`CLAUDE.md`), modèle de carte, modèle de fiche, modèle de compétence
- `station/` : la Station (`index.html`, `serveur.mjs`, `theme.json`, `THEME.md`, `fenetre/`) et la compétence `station-univers`
- `registre/` : registre des pseudos (liste, règles, tests) + `.github/` (formulaire et Action de réservation)
- `installer.ps1` : l'installateur Windows
