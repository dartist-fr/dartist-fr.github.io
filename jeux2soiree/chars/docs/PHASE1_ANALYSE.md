# Phase 1 — Analyse de l'original

Date : 14 décembre 2026. Sources : manuel officiel Wii Play, guides
publics détaillés (StrategyWiki, GameFAQs), connaissance du jeu.
L'image disque fournie n'a **pas** été téléchargée ni extraite :
aucun asset propriétaire ne sera utilisé. Les mesures fines
(vitesses exactes, layouts au pixel) restent « à déterminer » et
seront calibrées par observation de gameplay, pas par extraction.

---

## 1. TANKS! (Chars) — faits vérifiés

### Règles
- Arène rectangulaire vue du dessus (3D inclinée), gameplay 2D.
- Objectif : détruire tous les chars ennemis de la mission.
- **Un seul point de vie** pour tout le monde, joueur compris :
  un obus ou une explosion de mine = destruction. On peut se tuer
  avec ses propres obus rebondis et ses propres mines.
- Joueur : jusqu'à **5 obus simultanés** (lents, **1 rebond**),
  jusqu'à **2 mines simultanées**.
- Mines : explosent après ~10 s, par proximité d'un char, ou si on
  leur tire dessus. Rayon d'explosion modéré, peut détruire les
  blocs destructibles et déclencher d'autres mines.
- Les obus ennemis et les nôtres **s'annulent en se rencontrant**.
- Éléments d'arène : blocs indestructibles, **blocs hauts
  destructibles** (par obus/mines), **trous** (bloquent les chars,
  pas les obus). Traces de chenilles laissées au sol — essentielles
  pour repérer les chars blancs invisibles.
- Les chars mobiles **peuvent pousser les chars fixes**.

### Progression
- Solo : 3 vies au départ, **+1 vie toutes les 5 missions**.
  Mort = perte d'une vie, mission réinitialisée, mais les ennemis
  déjà détruits **ne réapparaissent pas**.
- Missions 1–20 prédéfinies (bronze m.5, argent m.10, or m.20).
  Terminer la 20 débloque les missions 21–100 ; platine après m.30.
- **Correction au cahier des charges** : après la mission 20,
  l'original génère bien une partie des missions : arènes réutilisées
  et compositions tirées au sort (nombre d'ennemis prédéterminé :
  4 dès m.21, 5 dès m.34, 6 dès m.61, 7 dès m.81, 8 dès m.91),
  missions multiples de 10 prédéfinies, nouvelles arènes tous les
  5 niveaux jusqu'à m.65. Il faut reproduire *ce* système, pas des
  niveaux fixes partout ni du 100 % aléatoire.
- 2 joueurs : semi-coopératif compétitif. 1 vie par joueur et par
  mission, missions 1–20 seulement, score = chars détruits par
  chacun ; si un joueur finit la mission, les deux reviennent à la
  suivante ; les deux morts dans la même mission = fin.

### Les 9 types d'ennemis (vérifié)
| Type | 1re mission | Vitesse | Obus | Rebonds | Mines | Comportement |
|---|---|---|---|---|---|---|
| Brun | 1 | immobile | 1 lent | 1 | 0 | tourelle cherche au hasard, tire si on croise sa ligne |
| Gris | 2 | lente | 1 lent | 1 | 0 | déplacement indifférent, tourelle suit mollement |
| Turquoise | 5 | lente | 1 roquette rapide | 0 | 0 | défensif, évite obus/mines, vise la position actuelle |
| Jaune | 8 | rapide | 1 lent | 1 | 4 | pose des mines en permanence, se piège souvent lui-même |
| Rose/rouge | 10 | normale | 3 lents | 1 | 0 | offensif, déplacement et tourelle cherchent le joueur |
| Vert clair | 12 | immobile | 2 roquettes rapides | 2 | 0 | calcule les ricochets avec une précision extrême |
| Violet | 15 | rapide | 5 lents | 1 | 2 | offensif si ligne de vue, tactique ricochet + charge, coordonné |
| Blanc | 20 | normale | 5 lents | 1 | 2 | **invisible** après le départ, repérable aux traces et au son |
| Noir | 50 | très rapide | 2 roquettes | 0 | 2 | vise la position future, défensif, fuit les tirs |

### Commandes originales → PC
- Original : déplacement croix directionnelle ou stick Nunchuk,
  visée au pointeur, B = tirer, A = mine.
- PC : ZQSD/flèches ou stick gauche = déplacement **dans toutes les
  directions** (la coque pivote vers la direction), souris ou stick
  droit = tourelle indépendante, clic/RT = tir, clic droit/LT ou
  Espace = mine. J2 : second clavier partagé ou seconde manette.

### À déterminer (mesure par observation)
- Vitesses exactes (char, obus lent, roquette), cadences, délais IA.
- Layouts exacts des 20 premières arènes (positions des blocs,
  trous, points d'apparition) — à relever mission par mission.
- Rayon d'explosion, délai exact des mines, taille des hitbox.
- Angles/sons d'apparition, jingle de mission, écran de résultats.

---

## 2. CHARGE! (Chargez !) — faits vérifiés

### Règles
- **Un seul parcours** (correction : pas de parcours multiples),
  chronomètre de **90 secondes**, il faut franchir l'arrivée avant
  la fin du temps en renversant le plus d'épouvantails possible.
- Score : épouvantail = **1 pt**, groupe entier renversé =
  **bonus « Perfect! » +5 pts**, épouvantail rouge sautillant
  (« roi ») = **10 pts**, bonus de temps = **1 pt par seconde
  restante** (arrondi inférieur).
- Médailles solo : bronze 100, argent 200, or 300, **platine 325**
  (tous les épouvantails + temps restant élevé).
- Barrières/haies : les sauter ; les traverser ralentit fortement.
- 2 joueurs : même parcours en simultané, plus haut score gagne ;
  se percuter projette l'adversaire vers le bord et le ralentit.
- Le parcours enchaîne des groupes d'épouvantails (lignes de 5,
  diagonales de 3, lignes latérales), des rouges sautillants qui
  traversent la piste, et des barrières à sauter, sur un chemin de
  terre sinueux bordé de champs, clôtures et décors « tricotés ».

### Commandes originales → PC
- Original : Wiimote à l'horizontale, inclinaison avant/arrière =
  accélérer/ralentir, inclinaison latérale = direction, lever
  rapidement = saut.
- PC : flèches/ZQSD ou stick gauche = direction + vitesse
  (haut = accélérer, bas = ralentir), Espace / bouton A-Croix =
  saut. Inertie : la vache ne tourne pas instantanément, le rayon
  de braquage dépend de la vitesse — ralentir aide les virages serrés.

### À déterminer
- Longueur/durée exacte du parcours, position de chaque groupe
  d'épouvantails, des rouges et des barrières (relevé séquentiel).
- Courbes d'accélération, vitesse max, hauteur/durée du saut,
  pénalité exacte des barrières et des sorties de piste.
- Comportement des rouges (trajectoires de saut), collisions J1/J2.

---

## 3. Direction artistique et interface
- Low-poly, couleurs franches, éclairage doux, ombres simples.
- Tanks! : arène beige/sable, blocs gris et bois, chars colorés
  par type, caméra fixe inclinée voyant toute l'arène.
- Charge! : piste de terre, champs verts, esthétique « laine
  tricotée », caméra derrière/au-dessus de la vache, horizon dégagé.
- Menus : blanc/bleu clair esprit Wii, gros boutons arrondis,
  navigation manette + souris, écrans : accueil, sélection,
  instructions, pause, résultats/records/médailles, paramètres.

## 4. Décisions techniques
- Pas de physique générique pour Tanks! : simulation déterministe
  maison (cercles + AABB, rebonds analytiques, pas fixe 120 Hz)
  pour des ricochets exacts et une IA qui peut calculer ses tirs
  (indispensable pour les verts/violets).
- Charge! : modèle cinématique (vitesse, cap, inertie latérale,
  saut balistique), animations procédurales synchronisées
  (galop, inclinaison en virage, saut, réception, renversement
  des épouvantails avec chute physique simple).
- Sons originaux synthétisés (WebAudio) : tir, rebond, explosion,
  mine, meuglement, épouvantail, jingles — aucun son Nintendo.
- Records/médailles/progression en localStorage.

## Sources publiques consultées
- Manuel Wii Play (Nintendo) — règles et commandes des deux jeux.
- StrategyWiki « Wii Play/Tanks! » — types de chars, progression.
- Guides GameFAQs Wii Play — score et déroulé de Charge!.
