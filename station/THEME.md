# theme.json — ton univers dans la Station

La Station lit `theme.json` (à côté de `serveur.mjs`) au démarrage de la page. Recharge la page après une modif.
Le plus simple : demande à Claude « crée mon univers de station » (compétence `station-univers`), il remplit ce fichier pour toi.

```json
{
  "titre": "MA STATION",            // en haut à gauche et dans l'onglet
  "sousTitre": "Agents en orbite",
  "atrium": "PASSERELLE",           // nom de la salle centrale (là où un agent t'attend)
  "pseudo": "Apsis",                // pseudo choisi par ton Claude (registre du kit) ; sans sousTitre, affiche « Équipage d'Apsis »
  "couleurs": {                     // #rrggbb
    "principale": "#f2b83a",        // titres, plaques, alertes
    "accent": "#5fe0e6",            // hologrammes, « fini »
    "secondaire": "#6fb1ff"         // « au travail »
  },
  "univers": [                      // un univers = un groupe de projets (planète + salle)
    {
      "cle": "web",                 // court, sans espace, unique
      "nom": "PROJETS WEB",         // nom affiché
      "court": "WEB",               // plaque de la salle et de la planète (≤ 6 lettres conseillé)
      "couleur": "#b79cff",         // planète, sol de la salle
      "salle": true,                // salle fixe, même vide (4 au plus) ; false = salle seulement quand quelqu'un y travaille
      "planete": true,              // planète autour de la station (true par défaut)
      "dossiers": ["site", "app"],  // une session dont le chemin contient un de ces noms de dossier va dans cet univers
      "objets": ["cube", "reacteur", "eprouvettes"]   // 3 objets du catalogue, au fond de la salle
    }
  ],
  "roles": {                        // rôles spéciaux : un agent qui utilise une de ces compétences prend ce rôle
    "deploiement": { "nom": "Mise en prod", "couleur": "#ff5a6e", "accessoire": "prod", "competences": ["deploy"] }
  },
  "drones": { "Explore": "#5fe0e6" } // couleur des sous-agents, par type
}
```
(Les commentaires `//` ci-dessus sont des explications : le vrai fichier n'en a pas.)

## Catalogues
- **objets** : etabli, four, herbe, incubateur, crane, tek, radio, barricade, trousse, eprouvettes, cube, reacteur, physgun, caisse, brique, plante, distributeur
- **accessoire** d'un rôle : ingenierie (casque + clé), recherche (loupe), operations (lampe + antenne), web (grande antenne),
  design (béret + pinceau), commandement (étoile), sav (casque-micro), prod (réacteur dorsal), annonce (mégaphone), boutique (œuf), plugin (pioche)
- **rôles de base** (d'après l'activité, sans rien régler) : ingenierie, recherche, operations, web, design, commandement.
  Les redéfinir dans `roles` change leur nom ou leur couleur.

## Limites
- 4 salles fixes au plus, plus 2 salles de projets sans univers ; au-delà, les agents attendent dans les coursives.
- La forme reste une station spatiale : ton univers passe par les noms, les couleurs, les objets et les rôles.

## Réglages techniques (facultatif) : config.json
`{ "reposApresMin": 20, "attenteMaxMin": 180, "modules": { "nom-de-dossier": "NOM AFFICHÉ" } }`
