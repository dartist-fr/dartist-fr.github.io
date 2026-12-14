// Tests automatisés Tanks! — charge le script du jeu avec des stubs
// DOM/Three.js et simule la logique à pas fixe, sans navigateur.
// Lancer : node tests/run.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
/* graine fixe : tests reproductibles */
let _seed=987654;
Math.random=()=>{_seed=(_seed*1103515245+12345)%2147483648;return _seed/2147483648;};
const html = readFileSync(join(here, '..', 'index.html'), 'utf8');
let code = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
code = code.replace("import * as THREE from 'three';", 'const THREE = globalThis.__THREE;');
code += `\nglobalThis.__T = {G,TYPES,MISSIONS,save,step,startGame,startMission,fire,layMine,
  explode,killTank,compositionFor,medalFor,shotHits,findRicochet,losBlocked,ARENA,STEP,saveProgress,gameOver,layoutFor,moveTank,tankFree,TANK_R,NET,makeRoomCode,netSnapshot,netApplyState,startVersus,versusRound,aimEnd};`;
writeFileSync(join(here, '.game-under-test.mjs'), code);

/* ---------- Stubs ---------- */
class V3 { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;} }
class Obj {
  constructor(){ this.position=new V3(); this.rotation=new V3();
    this.scale=new V3(1,1,1); this.scale.setScalar=s=>{this.scale.x=this.scale.y=this.scale.z=s;};
    this.scale.multiplyScalar=s=>{this.scale.x*=s;this.scale.y*=s;this.scale.z*=s;};
    this.children=[]; this.userData={}; this.visible=true; this.castShadow=false; this.receiveShadow=false; }
  add(c){this.children.push(c);} remove(c){this.children=this.children.filter(x=>x!==c);}
  lookAt(){} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f));}
}
class Mesh extends Obj { constructor(geo,mat){super();this.geometry=geo;this.material=mat||{};} }
class Mat { constructor(o={}){Object.assign(this,o);} }
globalThis.__THREE = {
  WebGLRenderer: class extends Obj { constructor(){super();this.domElement={addEventListener(){}};this.shadowMap={};}
    setPixelRatio(){} setSize(){} render(){} },
  Scene: class extends Obj { add(c){this.children.push(c);} },
  PerspectiveCamera: class extends Obj { constructor(){super();this.aspect=1;}
    updateProjectionMatrix(){} },
  HemisphereLight: Obj, DirectionalLight: class extends Obj {
    constructor(){super();this.shadow={mapSize:{set(){}},camera:{}};} },
  Fog: Obj, Color: class { constructor(c){this.c=c;} },
  Mesh, Group: Obj,
  BoxGeometry: Obj, CylinderGeometry: Obj, SphereGeometry: Obj,
  ConeGeometry: Obj, TorusGeometry: Obj, PlaneGeometry: Obj,
  MeshStandardMaterial: Mat, MeshBasicMaterial: Mat,
  CanvasTexture: class { constructor(){this.repeat={set(){}};} },
  RepeatWrapping: 1, SRGBColorSpace: 'srgb',
  Raycaster: class { setFromCamera(){} },
  BufferGeometry: class { constructor(){this.attributes={};}
    setAttribute(n,a){this.attributes[n]=a;} },
  BufferAttribute: class { constructor(arr,n){this.array=arr;this.itemSize=n;} },
  Points: Obj, PointsMaterial: Mat,
  Plane: class { constructor(n,c){this.normal=n;this.constant=c;} },
  Vector2: V3, Vector3: V3,
};
globalThis.__THREE.Raycaster.prototype.ray = { intersectPlane:(p,out)=>{out.set(0,0,0);return out;} };

const els = {};
const makeEl = () => ({ style:{}, textContent:'', innerHTML:'', onclick:null,
  classList:{add(){},remove(){},contains:()=>false}, appendChild(){},
  addEventListener(){}, querySelector:()=>makeEl(), querySelectorAll:()=>[], click(){}, setPointerCapture(){},
  getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),
  getContext:()=>new Proxy({},{get:(t,k)=>k in t?t[k]:()=>{},set:()=>true}) });
globalThis.document = {
  cookie:'',
  getElementById:id=>els[id]??=makeEl(),
  querySelector:()=>makeEl(), createElement:()=>makeEl(),
  body:makeEl(), addEventListener:()=>{},
};
const store = { 'chars-tanks-save-v1': JSON.stringify({sound:false}) };
globalThis.localStorage = { getItem:k=>store[k]??null,
  setItem:(k,v)=>store[k]=v, removeItem:k=>delete store[k] };
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[]},configurable:true});
globalThis.innerWidth = 1600; globalThis.innerHeight = 900;
globalThis.devicePixelRatio = 1;
globalThis.addEventListener = ()=>{};
globalThis.requestAnimationFrame = ()=>{};
globalThis.window = globalThis;

await import('./.game-under-test.mjs');
const T = globalThis.__T, { G } = T;
let pass=0, fail=0;
const ok=(name,cond)=>{ cond?pass++:fail++;
  console.log(`${cond?'✅':'❌'} ${name}`); };
const run=(seconds)=>{ const n=Math.round(seconds/T.STEP);
  for(let i=0;i<n;i++) T.step(T.STEP); };
const player=()=>G.tanks.find(t=>t.isPlayer);
const enemies=()=>G.tanks.filter(t=>!t.isPlayer);

/* ---------- Règles de base ---------- */
ok('9 types d\'ennemis définis',
  ['brown','grey','teal','yellow','pink','green','purple','white','black']
    .every(t=>T.TYPES[t]));
ok('Joueur : 5 obus / 1 rebond / 2 mines',
  T.TYPES.player.bullets===5&&T.TYPES.player.bounces===1&&T.TYPES.player.mines===2);
ok('Vert : 2 roquettes / 2 rebonds, immobile',
  T.TYPES.green.bullets===2&&T.TYPES.green.bounces===2&&T.TYPES.green.speed===0);
ok('Noir : roquettes sans rebond, le plus rapide',
  T.TYPES.black.rocket&&T.TYPES.black.bounces===0&&
  T.TYPES.black.speed>Math.max(...Object.values(T.TYPES).map(t=>t.speed).filter(s=>s<T.TYPES.black.speed)));
ok('Médailles 5/10/20/30',
  T.medalFor(4)===0&&T.medalFor(5)===1&&T.medalFor(10)===2&&
  T.medalFor(20)===3&&T.medalFor(30)===4);
ok('Mission 1 = 1 brun, mission 20 = 2 blancs',
  T.compositionFor(1).join()==='brown'&&T.compositionFor(20).join()==='white,white');
ok('Mission 50 = 2 noirs', T.compositionFor(50).join()==='black,black');
ok('Effectifs semi-aléatoires 21→4, 34→5, 61→6, 81→7, 91→8',
  [21,34,61,81,91].map(m=>T.compositionFor(m).length).join()==='4,5,6,7,8');

/* ---------- Simulation ---------- */
T.startGame(1,true);
ok('Mission 1 : 1 joueur + 1 ennemi', G.tanks.length===2&&enemies().length===1);
run(2.8); // gel de départ écoulé
const p=player(), e=enemies()[0];
p.x=-10;p.z=6.5;p.turret=0;e.x=10;e.z=6.5;e.cool=99;
T.fire(p);
ok('Tir : 1 obus en vol', G.bullets.length===1);
run(2.4);
ok('Obus direct mortel + score', !e.alive&&G.score[0]===1);
run(1.8);
ok('Mission accomplie → mission 2', G.mission===2);

/* Rebond mortel sur soi-même */
T.startGame(1,true); run(2.8);
const p2=player(); p2.x=0;p2.z=0;p2.turret=Math.PI/2; // tir vers le mur sud, retour
enemies()[0].cool=99; enemies()[0].x=13; enemies()[0].z=-8;
T.fire(p2); run(2.6);
ok('Son propre obus rebondi peut tuer le joueur', !p2.alive);

/* Limites obus/mines */
T.startGame(1,true); run(2.8);
const p3=player(); p3.turret=-Math.PI/2; enemies()[0].cool=99;
for(let i=0;i<8;i++){p3.cool=0;T.fire(p3);}
ok('Maximum 5 obus simultanés', G.bullets.filter(b=>b.owner===p3).length===5);
T.layMine(p3);T.layMine(p3);T.layMine(p3);
ok('Maximum 2 mines simultanées', G.mines.filter(m=>m.owner===p3).length===2);

/* Mine : proximité + destruction de bloc bois */
T.startGame(1,true); run(2.8);
const p4=player(), e4=enemies()[0];
e4.x=5;e4.z=0;e4.cool=99;p4.x=5;p4.z=0;
T.layMine(p4); p4.x=-12;p4.z=8; // mine sous l'ennemi, armée après 0,7 s
run(1.0);
ok('Mine de proximité mortelle', !e4.alive);

/* Obus contre obus : annulation */
T.startGame(1,true); run(2.8);
const p5=player(), e5=enemies()[0];
p5.x=-8;p5.z=6.5;p5.turret=0;e5.x=8;e5.z=6.5;e5.turret=Math.PI;e5.cool=0;
T.fire(p5); T.fire(e5); run(2.8);
ok('Obus contre obus : les deux disparaissent, personne ne meurt',
  G.bullets.length===0&&p5.alive&&e5.alive);

/* Visée par ricochet (IA verte) */
T.startGame(1,true); run(2.8);
G.mission=12; T.startMission(); run(2.8);
const green=G.tanks.find(t=>t.type==='green');
ok('Mission 12 : chars verts présents', !!green);
if(green){
  const pl=player(); pl.x=green.x; pl.z=green.z+6;
  const a=T.findRicochet(green,{x:pl.x,z:pl.z});
  ok('Le vert trouve un angle de tir (direct ou ricochet)', a!==null);
}

/* Blanc invisible après le poof */
G.mission=20; T.startMission(); run(2.8);
const white=G.tanks.find(t=>t.type==='white');
run(0.6);
ok('Blanc invisible après ~1,3 s (poof)', !!white&&white.poofed===true);

/* Mort du joueur : ennemis détruits non réapparus */
T.startGame(1,true); G.mission=3; T.startMission(); run(2.8);
const before=enemies().length;
T.killTank(enemies()[0],player()); run(.1);
T.killTank(player(),null); run(2.2);
ok('Après mort : vie perdue, ennemi détruit absent au retour',
  G.lives===2&&enemies().filter(t=>t.alive).length===before-1);

/* Sauvegarde */
ok('Sauvegarde écrite (localStorage)', !!store['chars-tanks-save-v1']);

/* Tenue en charge : 60 s de simulation mission 15 sans erreur */
G.mission=15; T.startMission();
let crashed=false;
try{ run(60); }catch(err){ crashed=true; console.log(err); }
ok('60 s de simulation (mission 15, violets) sans crash', !crashed);

/* Bloc bois destructible par obus */
T.startGame(1,true); G.mission=3; T.startMission(); run(2.8);
const wood=G.blocks.find(b=>b.kind==='B'&&b.x>-4&&b.x<4);
const pw=player(); pw.x=wood.x;pw.z=wood.z+5;pw.turret=-Math.PI/2;
enemies().forEach(e=>e.cool=99);
T.fire(pw); run(.8);
ok('Bloc en bois détruit par un obus', !wood.alive);

/* Trou : bloque les chars, pas les obus */
G.mission=4; T.startMission(); run(2.8);
const hole=G.blocks.find(b=>b.kind==='H');
ok('Mission 4 : trous présents', !!hole);
if(hole){
  const ph=player(); ph.x=hole.x-3;ph.z=hole.z;ph.turret=0;
  enemies().forEach(e=>e.cool=99);
  T.fire(ph); run(.5);
  ok('Obus traverse le trou', G.bullets.length===1&&G.bullets[0].x>hole.x);
}

/* Vie supplémentaire mission 5 + déblocage mission 20 */
T.startGame(1,true); G.mission=5; G.lives=3; T.startMission(); run(2.8);
enemies().slice().forEach(e=>T.killTank(e,player())); run(2.2);
ok('Mission 5 accomplie : vie supplémentaire + mission 6',
  G.lives===4&&G.mission===6);
G.mission=20; T.startMission(); run(2.8);
enemies().slice().forEach(e=>T.killTank(e,player())); run(2.2);
ok('Mission 20 : déblocage 21-100 + fin de session',
  T.save.unlocked100===true&&G.mode==='menu'&&T.save.continueMission===21);

/* 2 joueurs */
T.startGame(2); run(2.8);
ok('2 joueurs : deux chars joueurs (bleu + rouge)',
  G.tanks.filter(t=>t.isPlayer).length===2);

/* Sauvegarde du niveau en cours (reprendre plus tard) */
T.startGame(1,true); G.mission=7; G.score[0]=42; G.lives=4; T.startMission();
ok('Niveau en cours sauvegardé (mission/score/vies)',
  T.save.continueMission===7&&T.save.continueScore===42&&T.save.continueLives===4);

/* Progression jamais perdue */
ok('Cookie miroir de sauvegarde écrit', document.cookie.includes('chars-save='));
ok('Missions accomplies mémorisées', T.save.completedMission>=20);
T.save.continueMission=12;T.save.continueScore=77;T.save.continueLives=2;
const modeBefore=G.mode, missionBefore=G.mission;
T.startGame(1); // sans confirmation : ne doit pas écraser
ok('Nouvelle partie sans confirmation ne perd pas la progression',
  T.save.continueMission===12&&G.mission===missionBefore);
G.players=1;G.mission=14;G.score=[90,0];G.lives=-1;T.gameOver();
ok('Game over : checkpoint conservé mission 14, 3 vies',
  T.save.continueMission===14&&T.save.continueLives===3&&T.save.highestMission>=14);
G.mission=17;T.startMission();
ok('Arène mission 17 : murs de petits blocs', G.blocks.length>40&&G.blocks[0].hw<0.5);

/* Hitbox : char coincé dans un mur, obus rasant, roquette rapide */
T.startGame(1,true); run(2.8);
const wall=G.blocks.find(b=>b.alive&&b.kind!=='H');
const ph=player(), eh=enemies()[0];
ph.x=wall.x; ph.z=wall.z; ph.vx=4; ph.vz=0; // centre dans le mur
T.moveTank(ph,1/120);
ok('Char dans un mur : ressorti, pas coincé', T.tankFree(ph.x,ph.z));
ph.x=wall.x-wall.hw-T.TANK_R+.02; ph.z=wall.z; ph.vx=4.4; ph.vz=0;
for(let i=0;i<60;i++)T.moveTank(ph,1/120);
ok('Char poussé contre un mur : glisse sans traverser ni coincer',
  ph.x<=wall.x-wall.hw-T.TANK_R+.05&&T.tankFree(ph.x,ph.z));
/* obus qui rase le coin de la coque (hors ancien cercle, dans le rectangle) */
T.startGame(1,true); run(2.8);
const pg=player(), eg=enemies()[0];
pg.x=-10;pg.z=6.5;pg.turret=0;eg.x=8;eg.z=6.5+.58;eg.hull=0;eg.cool=99;
T.fire(pg); run(2.2);
ok('Obus rasant le coin de la coque : touche', !eg.alive);
/* roquette rapide contre un mur : pas de tunnel */
G.mission=5; T.startMission(); run(2.8);
const teal=G.tanks.find(x=>x.type==='teal');
const pr=player(); pr.x=-12;pr.z=0;pr.turret=0;
teal.x=-8;teal.z=0;teal.turret=0;teal.cool=0;
enemies().forEach(e=>{e.cool=99;});
teal.cool=0; T.fire(teal); run(1.6);
ok('Roquette : rebondit/meurt au mur sans traverser l\'arène',
  G.bullets.every(b=>Math.abs(b.x)<=15&&Math.abs(b.z)<=9.5));

/* 2 joueurs en ligne : code + état hôte -> invité */
ok('Code de partie : 4 caractères sans ambiguïté',
  /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/.test(T.makeRoomCode()));
T.startGame(2); run(2.8);
const snap=T.netSnapshot();
ok('État hôte : mission, 2 joueurs, blocs sérialisés',
  snap.mission===1&&snap.tanks.filter(x=>x.isPlayer).length===2&&
  snap.blocks.length===G.blocks.length);
snap.tanks[1].x=-5; snap.tanks[1].z=2;
T.NET.role='guest';
T.netApplyState(snap);
run(.5);
const guestTank=G.tanks[1];
ok('Invité : le char J2 suit la position reçue',
  Math.abs(guestTank.x-(-5))<.6&&Math.abs(guestTank.z-2)<.6);
T.NET.role=null;

/* Vitesses relatives documentées */
ok('Vitesses : immobile < lente < normale < rapide < très rapide',
  T.TYPES.brown.speed===0&&T.TYPES.green.speed===0&&
  T.TYPES.grey.speed<T.TYPES.player.speed&&
  T.TYPES.pink.speed===T.TYPES.player.speed&&
  T.TYPES.yellow.speed>T.TYPES.player.speed&&
  T.TYPES.purple.speed===T.TYPES.yellow.speed&&
  T.TYPES.black.speed>T.TYPES.purple.speed);
ok('Premières apparitions documentées',
  [T.TYPES.brown.first,T.TYPES.grey.first,T.TYPES.teal.first,T.TYPES.yellow.first,
   T.TYPES.pink.first,T.TYPES.green.first,T.TYPES.purple.first,T.TYPES.white.first,
   T.TYPES.black.first].join()==='1,2,5,8,10,12,15,20,50');

/* Duel 1 contre 1 */
T.startVersus(); run(2);
ok('Duel : 2 joueurs face a face, aucun ennemi',
  G.versus===true&&G.tanks.length===2&&G.tanks.every(x=>x.isPlayer));
T.killTank(G.tanks[1],G.tanks[0]); run(4);
ok('Duel : point pour J1 et nouvelle manche',
  G.score[0]===1&&G.tanks.every(x=>x.alive));
G.score=[4,0];
T.killTank(G.tanks[1],G.tanks[0]); run(2.2);
ok('Duel : premier a 5 remporte le duel', G.mode==='menu');
G.versus=false;

/* Classes d'état CSS : aucun sélecteur sur les anciens noms du refactoring */
ok('CSS : états is-playing/is-touch, aucun .playing/.touch périmé',
  html.includes('body:not(.is-playing) #help')&&
  html.includes('body.is-touch.is-playing #touchUI')&&
  !/body(?::not)?\(\.(?:playing|touch)\)|body\.(?:playing|touch)[\s{]/.test(html));

/* Demarrage : le drapeau anti-ecran-erreur est bien pose */
ok('Drapeau de demarrage pose (pas de faux ecran librairies)',
  html.includes('window.__charsStarted=true;'));

/* Visee : s'arrete au mur, va jusqu'a la croix sinon */
T.startGame(1,true); run(2.8);
const p1=G.tanks[0]; p1.x=-12;p1.z=0;p1.turret=0;
const endWall=T.aimEnd(p1,null);
ok('Visee bornee par l arene ou un mur', endWall.dist<=27&&endWall.x<=15);
p1.turret=Math.PI;
const endLeft=T.aimEnd(p1,null);
ok('Visee vers la gauche s arrete au bord', Math.abs(endLeft.x+15)<.01);

/* Responsive : aucun titre/code en taille fixe qui deborde sur petit ecran */
ok('Responsive : titres et code en clamp vw, pas de 56px fixe',
  html.includes('#titleScreen h1{font-size:clamp(1.5rem,10.5vw,5.75rem)')&&
  html.includes('.menu__preview h1{font-size:clamp(1.5rem,11vw,3.125rem)')&&
  html.includes('.panel__code{font-size:clamp(1.75rem,11vw,3.25rem)')&&
  !html.includes('#titleScreen h1{font-size:56px}')&&
  html.includes('inset:68px 12px auto 12px'));

/* Identite jouet en bois : plus aucun reste de la DA neon arcade */
ok('Identite jouet en bois sans neon arcade',
  html.includes('Identite jouet en bois')&&!html.includes('#0b0616')&&!html.includes('Press Start 2P'));

/* Charge! : page liee depuis le menu, regles 90s / Perfect / rouge / medailles */
const chargeHtml=await import('node:fs').then(fs=>fs.readFileSync(new URL('../charge.html',import.meta.url),'utf8'));
ok('Charge! lie depuis le menu Chars', html.includes('href="charge.html"'));
ok('Charge! regles 90s Perfect +5 rouge 10 medailles 325',
  chargeHtml.includes('time:90')&&chargeHtml.includes('perfectBonus:5')&&
  chargeHtml.includes('red:10')&&chargeHtml.includes('325'));

/* Performance simulation */
G.mission=19; T.startMission();
const t0=performance.now(); run(60); const ms=performance.now()-t0;
ok(`Performance : 60 s de jeu simulées en ${ms.toFixed(0)} ms (< 2000)`, ms<2000);

console.log(`\n${pass} réussis, ${fail} échoués`);
process.exit(fail?1:0);
