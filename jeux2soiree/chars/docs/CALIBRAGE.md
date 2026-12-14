# Phase 5 — Tests et calibrage Tanks!

## Tests automatisés
`node tests/run.mjs` — 30 tests, tous verts au 14 décembre 2026.
Le harnais charge le vrai script du jeu (stubs DOM/Three.js) et
simule la logique à pas fixe 120 Hz sans navigateur.

Couvert : paramètres des 9 types, médailles, compositions et
effectifs semi-aléatoires, tir direct, rebond mortel sur soi-même,
limites 5 obus / 2 mines, mine de proximité, annulation obus contre
obus, visée par ricochet du vert, poof du blanc, mort et
non-réapparition des ennemis détruits, bloc bois destructible,
trou traversé par les obus, vie supplémentaire, déblocage 21-100,
2 joueurs, sauvegarde, 60 s de simulation sans crash,
performance (60 s de jeu simulées en ~0,1 s).

**Bug trouvé et corrigé par les tests** : le joueur ne pouvait pas
tirer pendant les 1 à 2 premières secondes d'une mission (délai de
tir initial hérité des ennemis). Corrigé : délai initial nul pour
les joueurs.

## Mesures de calibrage actuelles (arène 30 × 19 unités)
| Élément | Vitesse | Traversée longueur arène |
|---|---|---|
| Char joueur | 4,4 u/s | ~6,8 s |
| Obus lent | 9,5 u/s | ~3,2 s |
| Roquette | 18 u/s | ~1,7 s |
| Char noir | 5,6 u/s | ~5,4 s |
| Gris / turquoise | ~2,0 u/s | ~15 s |

Ratios à valider contre l'original : obus ≈ 2,2× la vitesse du
char joueur, roquette ≈ 1,9× l'obus lent, noir plus rapide que
l'obus lent en relatif latéral mais pas en poursuite directe.

## Reste à calibrer avec Damien (observation / sensation)
- Vitesses absolues : le char semble-t-il trop rapide/lent ?
  Les obus laissent-ils le temps d'esquiver comme sur Wii ?
- Layouts des arènes 1-20 au bloc près (captures de l'original).
- Cadences de tir et délais de réaction IA par type.
- Rayon d'explosion des mines et délai d'armement.
- Angle de caméra et proportions des chars (phase 3).
