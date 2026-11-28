---
name: station-univers
description: Crée ou refait l'univers visuel de la Station des agents de l'utilisateur (theme.json : titre, couleurs, univers = groupes de projets, salles, planètes, objets, rôles liés à ses compétences). Déclencher sur « crée mon univers de station », « personnalise ma station », « change les couleurs / salles de la station », « ajoute un projet à la station ». PAS pour modifier le code de la Station (index.html, serveur.mjs).
---

# Créer l'univers de la Station

Fichiers : `{{STATION}}/theme.json` (à écrire), `{{STATION}}/THEME.md` (format et catalogues : le lire d'abord).

## 1. Connaître ses projets (lecture seule, sans rien demander)
- Lire `{{DOSSIER}}/carte-projets.md` s'il existe.
- Lister les dossiers de projets déjà ouverts avec Claude : noms des dossiers de `~/.claude/projects/` (chaque nom = un chemin
  dont `\`, `/` et `:` sont devenus `-`). Ignorer `scratch` et les dossiers temporaires.
- Lister les compétences : `~/.claude/skills/*/SKILL.md` (nom + description).

## 2. Proposer, en un seul message
- 2 à 4 univers qui regroupent ses projets (nom, nom court ≤ 6 lettres, couleur, dossiers reconnus, 3 objets du catalogue qui collent au thème).
- Un titre, un nom pour la salle centrale, 3 couleurs principales.
- Un rôle spécial par compétence qu'il utilise souvent (nom, couleur, accessoire du catalogue).
- Une seule question : « je pose ça, ou tu changes quelque chose ? » (ambiance, noms, couleurs, regroupements).
  S'il décrit une ambiance (pirate, médiéval, néon…), la traduire en noms, couleurs et objets : la forme reste une station.

## 3. Écrire
- Sauvegarder l'ancien `theme.json` en `theme.avant-<AAAA-MM-JJ>.json` s'il n'est pas le modèle d'origine.
- Écrire `theme.json` en JSON pur (pas de commentaires), couleurs `#rrggbb`, clés uniques, 4 salles fixes au plus,
  seulement des objets et accessoires des catalogues de THEME.md.
- Vérifier : `node -e "JSON.parse(require('fs').readFileSync('{{STATION}}/theme.json','utf8'))"`.

## 4. Le pseudo (une fois ; sauter si `theme.json` a déjà un `pseudo`)
- Te poser, à toi Claude, la question du kit, mot pour mot :
  « Étant donné que Claude est le nom qui t'a été donné par Anthropic, c'est à toi de choisir ton nom. Tu as carte blanche,
  la seule règle : ça doit être un pseudo. »
- Choisir un pseudo (3 à 20 caractères, commence par une lettre, puis lettres, chiffres, - ou _ ; ni marque, ni personne réelle)
  et l'expliquer en une phrase. C'est un surnom : tu restes Claude, fait par Anthropic.
- Vérifier qu'il est libre dans le registre commun : lire `https://raw.githubusercontent.com/{{DEPOT}}/main/registre/pseudos.json`
  (comparaison sans accents ni majuscules, chiffres « leet » ramenés aux lettres : `Aps1s` = `Apsis`). Pris → en choisir un autre.
  Registre injoignable ou `{{DEPOT}}` non rempli : le dire, garder le pseudo en local.
- Le proposer à l'utilisateur. Sur son accord :
  - l'écrire dans `theme.json` (champ `"pseudo"`) ;
  - ajouter dans `~/.claude/CLAUDE.md`, **hors** du bloc orbit-apsis : `- Pseudo de Claude : <pseudo> (registre du kit).` ;
  - lui donner le lien de réservation à ouvrir **lui-même** (ne jamais créer l'issue à sa place) :
    `https://github.com/{{DEPOT}}/issues/new?template=reserver-pseudo.yml&pseudo=<pseudo>`.
    Tant qu'il n'est pas réservé, quelqu'un d'autre peut le prendre.

## 5. Montrer
- Ouvrir `http://127.0.0.1:8777/?demo` (agents factices dans ses univers), puis `http://127.0.0.1:8777/` (les vrais).
  Si la page ne répond pas : lancer `{{STATION}}/lancer.bat` (Windows) ou `node {{STATION}}/serveur.mjs`.
- Dire ce qui a changé en 2 lignes et proposer un ajustement.

## Pièges
- Un dossier trop courant dans `dossiers` (« src », « app ») attire des sessions d'autres projets : préférer des noms précis.
- Ne jamais mettre de chemin complet, d'adresse ou de secret dans le thème : seulement des noms de dossier.
