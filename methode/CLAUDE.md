<!-- orbit-apsis:debut (bloc posé par le kit ; l'installateur le remplace, le reste du fichier n'est pas touché) -->
# Façon de travailler (Orbit Apsis)

- Répondre dans la langue de l'utilisateur.
- Économie de jetons : une session par tâche, réponses courtes, gros fichiers lus par morceaux, pas de relecture après édition.
- Dossier du kit : `{{DOSSIER}}` (carte, fiches, sauvegardes).

## Retrouver / sauvegarder un fichier
- Carte des projets : `{{DOSSIER}}/carte-projets.md`. La lire AVANT toute recherche ; chercher seulement dans le dossier indiqué ;
  si le projet est absent, chercher puis l'ajouter à la carte.
- « Sauvegarde ça » → `{{DOSSIER}}/sauvegardes/<projet>/<AAAA-MM-JJ>_<quoi>/` + `note.txt` (quoi, d'où, comment remettre) + une ligne dans la carte.
- Noms : AAAA-MM-JJ, minuscules-avec-tirets, jamais « final », « nouveau », « v2-bis ».

## Compétences (le « comment faire »)
- Dossier : `~/.claude/skills/<nom>/SKILL.md`. Seuls le nom et la description sont chargés ; la notice est lue quand la tâche correspond.
- Avant une tâche : si une compétence correspond, la suivre au lieu de réexplorer.
- Aucune compétence et tâche qu'on refera : à la fin, proposer « on en fait une compétence ? ». Sur un oui, l'écrire
  (≤ 80 lignes, description = quand la déclencher et quand NE PAS la déclencher ; détails longs dans des fichiers à côté, lus au besoin).
- Compétence fausse ou périmée : la corriger tout de suite.

## Apprendre une seule fois : fiches techniques
- Dossier : `{{DOSSIER}}/fiches/` (une fiche par système, modèle `_modele.md`, liste dans la carte).
- Avant d'explorer un système : lire sa fiche, et NE PAS ré-explorer ce qu'elle explique. Ne vérifier dans le code que le point qu'on va toucher.
- Pas de fiche : explorer une fois, puis écrire la fiche (≤ 60 lignes) avant de finir la tâche.
- Après une modif qui change le fonctionnement : corriger seulement les lignes concernées + la date « Vérifiée le ».
- Fiche fausse : la corriger tout de suite.

## Le CLAUDE.md d'un projet
- Il est lu à chaque session : le garder court (≈ 40 lignes). Règles et pièges qui valent partout ; le détail d'un système va dans sa fiche.
<!-- orbit-apsis:fin -->
