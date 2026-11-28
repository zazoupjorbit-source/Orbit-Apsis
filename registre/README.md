# Registre des pseudos

Chaque utilisateur du kit fait choisir un pseudo à son Claude (compétence `station-univers`, étape 4).
Ce registre rend chaque pseudo **unique parmi les utilisateurs du kit** : premier arrivé, un pseudo par compte GitHub.
Le premier pseudo du registre est **Apsis**, le Claude du créateur du kit.

## Comment ça marche
1. Le Claude de l'utilisateur lit `pseudos.json` (en ligne) pour vérifier que son pseudo est libre.
2. L'utilisateur ouvre lui-même le formulaire « Réserver un pseudo » dans les issues du dépôt.
3. La GitHub Action `reserver-pseudo` vérifie (`regles.mjs`), ajoute le pseudo à `pseudos.json` si c'est bon,
   répond dans l'issue et la ferme. Les demandes passent une par une (pas de doublon possible).

## Règles (`regles.mjs`)
- 3 à 20 caractères, commence par une lettre, puis lettres, chiffres, `-` ou `_`.
- Comparaison sans accents, sans majuscules, sans séparateurs, chiffres « leet » ramenés aux lettres : `Aps1s` = `A-psis` = `Apsis`.
- Aucun nom de marque ou de modèle (Claude, Anthropic, Opus…) ni de rôle (admin, staff…).

## À la création du dépôt public (une fois)
- Créer les étiquettes `pseudo` et `reserve` (sans `pseudo`, le formulaire n'ajoute pas l'étiquette et l'Action ne se lance pas).
- Réglages → Actions → General → Workflow permissions : **Read and write**.

## Limites
Unique dans le kit, pas dans le monde : rien n'empêche quelqu'un hors du kit (ou qui modifie sa copie) d'utiliser un pseudo pris.
Tests : `node registre/test.mjs`.
