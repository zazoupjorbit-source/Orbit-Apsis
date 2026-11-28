# Carte des projets

> Claude lit ce fichier en premier pour retrouver un fichier ou une sauvegarde.
> Une ligne par projet. Mise à jour : {{DATE}}.

## Compétences (le « comment faire »)
Dossier : `~/.claude/skills/` — (aucune pour l'instant)

## Agents
- `lecteur` (Haiku, lecture seule) : `~/.claude/agents/lecteur.md`. Pour parcourir plusieurs fichiers ou un gros log.

## Contrôle
`node {{DOSSIER}}/verifier.mjs` : tailles, fiches à revérifier, coût fixe de chaque session.

## Fiches techniques (comment marche chaque système)
Dossier : `{{DOSSIER}}/fiches/` — modèle `_modele.md`.
| Système | Fiche |
|---|---|

## Sauvegardes
- `{{DOSSIER}}/sauvegardes/<projet>/<AAAA-MM-JJ>_<quoi>/` + `note.txt`

## Projets
| Projet | Dossier | Fichiers clés |
|---|---|---|
