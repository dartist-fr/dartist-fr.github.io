# Audit complet — Chars ! (uniquement ce jeu)

Date : 14 décembre 2026. Périmètre : `jeux2soiree/chars/` du repo
`dartist-fr/dartist-fr.github.io` (index.html ~1 993 lignes, tests, docs).
Aucun autre projet du repo n'a été analysé.

## État général

- Jeu complet et jouable : 100 missions, 9 types d'ennemis, coop et duel
  1v1 en ligne par code, même écran, tactile, manette, progression
  sauvegardée, 49 tests automatisés verts.
- Points forts : simulation déterministe 120 Hz, collisions balayées,
  hôte autoritaire en ligne, aucun asset externe hormis CDN Three.js/PeerJS.

## Bugs et risques identifiés (par priorité)

### P1 — à corriger en premier
1. **Fuite mémoire côté invité en ligne** : à chaque état reçu (~20/s),
   les mines sont reconstruites avec de nouvelles géométries/matériaux
   Three.js sans `dispose()`. Sur une longue partie, la mémoire GPU
   gonfle. Correctif : géométries/matériaux partagés + pool de meshes
   (comme les obus).
2. **Aucune reconnexion en ligne** : si le Wi-Fi saute 2 secondes, la
   partie est perdue. Correctif : heartbeat + reprise automatique avec
   le même code pendant ~30 s, état resynchronisé par l'hôte.
3. **Mode non vérifié à la jonction** : un invité qui choisit « Duel »
   peut rejoindre un hôte en Coop (et inversement) sans avertissement.
   Correctif : poignée de main avec mode + version du jeu, message
   clair si incompatible.
4. **Tests parfois instables** : le test de performance et la simulation
   aléatoire mission 15 échouent occasionnellement sous charge.
   Correctif : graine aléatoire fixe dans les tests, seuil perf relatif.
5. **Dépendance CDN sans filet** : si unpkg tombe, écran blanc (Three.js)
   ou pas de multijoueur (PeerJS). Correctif : message d'erreur propre +
   héberger les libs dans le repo ou CDN de secours.

### P2 — fidélité à l'original
6. Layouts missions 1-20 relevés d'après vidéo, pas encore bloc par bloc ;
   positions d'apparition approximatives.
7. Missions 21-100 : le code cycle sur les layouts 1-20, l'original
   réutilise les arènes introduites avec exclusions (pas 1/4/5/20),
   compositions semi-aléatoires et nouvelles arènes jusqu'à la 65.
8. Vitesses/cadences IA/mines (rayon, délai 10 s, proximité) calibrées
   à l'œil, pas mesurées image par image sur la vidéo.
9. Caméra/proportions des chars à comparer côte à côte avec les captures.
10. Sons synthétisés originaux : pas de musique de menu, pas de jingle
    de médaille/record comme Wii Play.

### P3 — expérience joueur
11. Partage du code : bouton « Copier », lien direct `?code=XXXX`, QR code.
12. Duel : choix du nombre de points (3/5/10), plusieurs arènes, revanche
    immédiate, protection d'apparition 1 s, pseudos des joueurs.
13. Coop en ligne : reprendre à la mission de l'hôte ou choisir la mission.
14. Sauvegarde : export/import de la progression (fichier ou code),
    car elle reste propre au navigateur/appareil.
15. PWA : manifeste + icône pour installer le jeu sur l'écran d'accueil,
    plein écran propre sur téléphone.
16. Accessibilité : navigation clavier des menus, focus visible,
    `prefers-reduced-motion`, mode daltonien (icônes sur les chars),
    contrastes des textes secondaires.
17. Paramètres : volume séparé musique/effets, sensibilité joystick,
    taille des boutons tactiles, inversion des commandes J2.

### P4 — code et maintenance
18. Fichier unique de ~2 000 lignes : découper en modules (simulation,
    rendu, entrées, réseau, interface) ou passer en TypeScript comme
    prévu au départ, avec build léger.
19. Aucun test navigateur réel (E2E) ni test réseau à deux clients :
    ajouter un test Playwright (menu → mission → pause) et un test
    PeerJS local hôte/invité.
20. `innerHTML` utilisé pour les panneaux : sûr aujourd'hui (aucune
    donnée externe), mais à encadrer si des pseudos arrivent.
21. Code de partie de 4 caractères devinable : acceptable entre amis,
    mais limiter les tentatives et expirer les salons inactifs.
22. README/docs à jour à chaque livraison (état, commits, limites).

## Améliorations possibles (nouvelles fonctions)

- Charge! (Course de vaches) + menu commun Wii Play : le gros morceau
  restant du projet initial.
- Classement local des meilleurs scores par mission, fantôme/replay.
- Éditeur d'arènes pour le duel, arènes partagées par code.
- Mode entraînement libre contre un type de char au choix.
- Vibrations manette/téléphone à l'explosion, retour haptique.
- Statistiques de partie (précision, ricochets, mines) en fin de mission.

## Ordre recommandé

1. P1.1 fuite mémoire invité + P1.3 poignée de main mode/version.
2. P1.2 reconnexion + P3.11 partage du code (lien/QR).
3. P2.6/7 layouts et missions 21-100 fidèles.
4. P3.15 PWA + P3.16 accessibilité.
5. Charge! et menu commun.
