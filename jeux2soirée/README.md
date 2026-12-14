# Wii Play — Recréation fidèle (Tanks! + Charge!)

Projet de recréation jouable dans le navigateur, avec modèles, textures,
sons et code originaux. Aucun asset Nintendo n'est extrait, copié ou
redistribué : la fidélité visée est celle des règles, des sensations,
des proportions et de la progression, observées et documentées.

## État

- **Phase 1 — Analyse : validée par Damien le 14 décembre 2026**
- **Phase 2 — Prototype Tanks! : livré** (`index.html`, ouvrir dans un
  navigateur). Déplacement, tourelle indépendante, obus à rebond,
  mines, blocs destructibles, trous, traces, 9 types d'ennemis avec IA
  distincte (dont visée par ricochet calculé et blanc invisible),
  missions 1-20 puis 21-100 semi-aléatoires, vies, 2 joueurs local,
  clavier/souris/manette, sons synthétisés. Layouts d'arènes et
  vitesses encore approximatifs : à calibrer par observation.
- **Phase 3 — Fidélité visuelle Tanks! : première passe livrée**
  (textures procédurales sable/herbe/bois/béton, chars détaillés
  roues/phares/tourelle bombée, décor collines/arbres/nuages, viseur
  type pointeur Wii, flash de bouche, recul, traînées de roquettes,
  explosions avec fumée, apparition animée, balancement en roulant).
  Reste à comparer visuellement à l'original avec Damien.
- **Phase 4 — Gameplay complet Tanks! : livrée** (menu avec Continuer,
  Comment jouer, Paramètres son/ombres/effacement, écran de pause
  reprendre/recommencer/paramètres/quitter, écrans de résultats avec
  médailles bronze 5 / argent 10 / or 20 / platine 30, déblocage des
  missions 21-100 après la 20 avec fin de session comme l'original,
  fin à la mission 100, vainqueur 2 joueurs à la mission 20, records
  et progression sauvegardés en localStorage, gel de départ de
  mission, blanc visible puis « poof » invisible).
- **Phase 5 — Tests et calibrage : première passe livrée**
  (`node tests/run.mjs` : 30 tests automatisés verts, bug du délai
  de tir initial du joueur trouvé et corrigé, mesures de calibrage
  dans `docs/CALIBRAGE.md`). Reste la validation des sensations et
  des layouts avec Damien.
- **Phase 6 — Optimisation Tanks! : livrée** (géométries/matériaux
  partagés pour tous les effets éphémères, plafonds particules/traces,
  compaction des tableaux en place à 120 Hz sans allocation, visée
  souris sans allocation, résolution interne adaptative selon le
  temps d'image, ombres 1536, reprise propre après onglet masqué).
  30 tests toujours verts ; 60 s de jeu simulées en ~0,09 s.
- **Version téléphone (14 décembre 2026)** : joysticks tactiles
  (gauche déplacer, droit viser + tirer), bouton MINE, bouton pause,
  conseil mode paysage, interface adaptée petit écran, pas de zoom
  ni de défilement pendant le jeu.

## Stack retenue

- TypeScript + Three.js (WebGL), rendu 3D low-poly
- Physique déterministe maison à pas fixe (120 Hz) pour Tanks! — les
  rebonds d'obus et les collisions AABB/cercle doivent être exacts et
  reproductibles ; un moteur générique (Rapier/Cannon) introduirait du
  jitter incompatible avec la visée par ricochet de l'original.
- Physique cinématique à inertie pour Charge! (vitesse, direction,
  saut balistique), synchronisée avec les animations procédurales.
- Entrées centralisées : clavier/souris, manettes (Gamepad API :
  Xbox/PlayStation/génériques), 2 joueurs locaux.
- Sauvegarde locale : paramètres, records, médailles, progression Tanks!.

## Structure

```
src/
  core/     Engine, InputManager, AudioManager, boucle à pas fixe
  games/
    tanks/  TanksGame, Tank, Projectile, Mine, Arena, Levels, IA
    charge/ ChargeGame, Cow, Rider, Scarecrow, Course
  ui/       menus, sélection, pause, résultats
docs/       analyse, matrice de fidélité, décisions
```

## Règle de travail

Aucune mécanique n'est inventée quand elle peut être vérifiée.
Tout ce qui n'est pas encore mesuré est marqué « à déterminer »
dans la matrice de fidélité, avec la méthode de mesure prévue.
