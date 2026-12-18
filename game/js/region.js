// M1. A whole zone as one country, walked without a cut. Every road, track and place stands where the zone sheet
// draws it, at true scale (data/regions/<zone>.json, built by tools/gen_region.js). What the sheet does not draw
// is laid by rule and is new: the lie of the ground, standing water away from the ways, reed, and the slowing of
// a walker off the road. Address: region.html#<zone> or region.html#<place id> to start at a place.
import * as THREE from '../vendor/three.module.js';
import { sheet, tile, reedTuft, heronPic, ANIM, SHEET_COLS, SHEET_ROWS, loadBaked } from './art.js';
import { groundMaps, groundMaterial, GROUND_HOL, GROUND_HOL_BY, GROUND_WATER, GROUND_WET } from './ground.js';
import { Talk, loadTalk, TALK_CSS, voiceFor } from './talk.js';
import { Weather, WeatherOld, loadWeather, loadWeatherSystem } from './weather.js';
import { face as sunFace, part as dayPart, holds as whenHolds } from './sun.js';
import { Frame } from './post.js';
import { WATER_Y, buildAsh } from './world.js';
import { loadZone, loadRegion, zoneFor } from './data.js';
import { openBook } from './book.js';
import { makeRng, Fight, FORMS } from './fight.js';
import { Tactics, STONE } from './tactics.js';
import { Cover, bladeClump } from './cover.js';
import { shadeWall, quoins, driftGeo, dress, roofPanel, mergeBoxes } from './masonry.js';
import { surfTile } from './surface.js';
import { makeFireLight } from './firelight.js';
import { RIM } from './rim.js';
import { sway, wxScene, WxState, WX_OFF } from './wxlook.js';
import { bakeHeights, stillWater, WATERU, OLDWATER } from './water.js';
import { buildPlants, loadPlants, OLDPLANTS } from './plants.js';
import { buildLife, loadLife, OLDLIFE } from './life.js';
import { buildStruct, loadStruct, OLDSTRUCT } from './struct.js';
import { buildProps, loadProps, OLDPROPS } from './props.js';
import { prepRivers, drawRivers, loadRivers, OLDRIVERS } from './rivers.js';
import { loadCutscene, Cutscene, markSeen, wasSeen, seenList } from './cutscene.js';
import { buildBrackenreach, townFloor, loadTown, OLDTOWN, OLDFAR, riverOn } from './brackenreach.js';
import { loadDryWays, prepDryWays, buildDryWays, OLDDRY } from './dryways.js';
import { TravelNet } from './travel.js';
import { Score, NOMUSIC, BEATS as SCORE_BEATS } from './score.js';
import { Sound, NOSOUND, step as sStep, swing as sSwing, impact as sImpact, body as sBody, bow as sBow, sling as sSling, beast as sBeast, working as sWorking, levelUp as sLevel, page as sPage, door as sDoor, stair as sStair, drownedBell } from './sound.js';
import { stoneTile, stoneLike, weatherScene, markInside, sootFilm as sootFilm0, sootCrown as sootCrown0, WEATHER, WEATHER_BY_ZONE } from './stone.js';
import { mileWall, keptHand, covenant, memorialWall, darnelSign, beamDates, paintedSky, mileBoard, shellChalk, benchCuts, coldMark, reedMat, pitBoard, PIT_NAMES, coachTimetable, brassTag, hallPostWords, bandTally } from './words.js';
import { makeBeast, poseBeast, hasBeast } from './beast.js';
import { makeBody, pose as pose3d, arm as arm3d, wound as wound3d, has3d, weaponKind, kitOf as makeLookKit, personByName } from './body.js';
import { indexThings, thingsWithKit, kitAt, readGear, wear, canWear, takeOff, slotsFor, kgOf, blowOf, weaponOf, armourOf, SLOTS as GEAR_SLOTS } from './gear.js';
import { loadSlice, loadRules } from './data.js';
import { loadLevels } from './levels.js';

const PX = 0.015, $ = (id) => document.getElementById(id);
const OFF_ROAD = 0.55, RUN = 2.6, ROAD_W = 5.0, TRACK_W = 1.8;      // new: a walker off the ways in the fen goes at 55 parts in 100; running is 2.6 times a walk
const hash = location.hash.replace(/^#/, '') || 'z3';
// the hour (new, sitting 69). ?hour=0..24 starts the clock at that hour and the day runs on, an hour of the country to a
// minute of play; ?day= is the day's number, which fixes the sun's face (lore/the-calendar.md, CANON O8). Without
// ?hour the light is the one every scene was made under and nothing is gated by the hour, so the beats play as before.
const QS = new URLSearchParams(location.search), clock = { hour: QS.has('hour') ? (((+QS.get('hour') || 0) % 24) + 24) % 24 : null, day: QS.has('day') ? Math.max(0, +QS.get('day') | 0) : 1, rate: 1 / 60, part: null };
const canvas = $('view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1);
const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
scene.fog = new THREE.FogExp2(0x24282b, 0.0125); scene.background = scene.fog.color;      // O48: no black anywhere: where nothing stands, the haze
const camera = new THREE.PerspectiveCamera(31, 16 / 9, 2, 700);
const OLDCAM = /[?&]oldcam\b/.test(location.search), CAM_H = OLDCAM ? 10.2 : 8.7, CAM_D = OLDCAM ? 14.5 : 12.3;      // the play camera a little nearer, so people read larger (sitting 146; ?oldcam shows the old)
const frame = new Frame(renderer, scene, root, camera), ash = buildAsh(root);
let w11Dark = 1;      // W11's dark, 1 when the scene does not hold it
const hemi = new THREE.HemisphereLight(0x9aa6b3, 0x5d564f, 1.7); root.add(hemi); const sunL = new THREE.DirectionalLight(0xff9a6a, 0.9); sunL.position.set(-21, 25, -50); root.add(sunL);
// the sun's own shadows (sitting 101, O54): a map 32 m across that follows the party, drawn once a frame before the world (not in the
// meres' mirror); the figures cast, and the land, the walls and the growth take it. ?noshadow leaves only the round shadows underfoot.
const SHADOWS = !/[?&]noshadow\b/.test(location.search), sunDir = new THREE.Vector3(-21, 25, -50);
if (SHADOWS) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; sunL.castShadow = true; const sc = sunL.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 220; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = -0.0008; sunL.shadow.normalBias = 0.04; root.add(sunL.target); }
const shadowsFollow = () => { if (!SHADOWS) return; sunL.target.position.set(camAt.x, camY, camAt.z); sunL.position.copy(sunL.target.position).addScaledVector(sunDir.clone().normalize(), 110); let n = 0; root.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && !o.userData.rs && o.material && !o.material.isMeshBasicMaterial && !o.material.isShaderMaterial) { o.receiveShadow = true; o.userData.rs = 1; n++; } }); return n; };
const say = (t) => { const e = $('tell'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 5200); };
const sharp = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; };      // a painted or carved face meant to be read close (sitting 108)
const tex = (cv, rx = 1, rz = 1) => { const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz);
  if (cv._fine && !OLDSTONE) { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (cv._src) t.source = cv._src; else cv._src = t.source; }      // the fine stone (sitting 116): mipmapped, and one upload however many walls use it
  return t; };
const OLDSTONE = /[?&]oldstone\b/.test(location.search), sootFilm = (...a) => OLDSTONE ? new THREE.Group() : sootFilm0(...a), sootCrown = (...a) => OLDSTONE ? new THREE.Group() : sootCrown0(...a);

// ---- figures: one drawing per kind, shared by everyone of that kind
const base = {}; const texOfKind = (k) => { if (k.startsWith('person-')) k = 'folk-a';      /* a described person's drawn stand-in: the 3D body is what is seen */ if (!base[k]) { const s = sheet(k), t = new THREE.CanvasTexture(s.canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; base[k] = { s, t }; } const b = base[k], t = b.t.clone(); t.repeat.set(1 / SHEET_COLS, 1 / SHEET_ROWS); t.needsUpdate = true; return { s: b.s, t }; };
const STRIDE = { gravenback: 1.8, greymaw: 1.25, 'greymaw-yellow': 1.25, boar: 1.0, rook: 0.24 };      // metres to one walk cycle
// a blow's phases (O46): the attack frames' wind-up runs to 0.4 of the strip, the strike to 0.6, the stop holds by 0.65, the recoil goes home
function phaseK(e, [w, s, st, r]) { return e < w ? 0.4 * e / w : e < w + s ? 0.4 + 0.2 * (e - w) / s : e < w + s + st ? 0.6 + 0.05 * (e - w - s) / st : Math.min(1, 0.65 + 0.35 * (e - w - s - st) / r); }
// O48: who is drawn in 3D (?flat keeps the drawn figures), and what each holds until the gear says otherwise
const has3dKit = (kind) => { const b = has3d(kind) ? makeLookKit(kind) : null; return b; }, NO3D = /[?&]flat\b/.test(location.search), KIT3D = { rafe: { right: 'sword', left: 'shield' }, merrick: { right: 'glaive' }, edda: { right: 'maul', back: 'stake' } };
class Fig {
  constructor(kind, x, z, face = 1) {
    const { s, t } = texOfKind(kind); this.kind = kind; this.pos = new THREE.Vector3(x, 0, z); this.to = null; this.face = face; this.t = Math.random() * 3; this.dist = 0; this.speed = 2.3; this.tex = t;
    if (hasBeast(kind) && !NO3D) { this.body = makeBeast(kind); this.beast = true; this.mesh = this.body.group; this.yaw = face > 0 ? Math.PI / 2 : -Math.PI / 2; root.add(this.mesh); }
    else if (has3d(kind) && !NO3D) { this.body = makeBody(kind); arm3d(this.body, KIT3D[kind] || this.body.look.kit || {}); this.mesh = this.body.group; this.yaw = face > 0 ? Math.PI / 2 : -Math.PI / 2; root.add(this.mesh); }
    if (this.body) this.mesh.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.rs = 1; } });      // a figure casts its own shadow (sitting 101) and does not take its own      // O48: the three in 3D
    else {
    const g = new THREE.PlaneGeometry(s.fw * PX, s.fh * PX); g.translate(4 * PX, s.fh * PX / 2 - 10 * PX, 0);
    this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); this.mesh.rotation.x = -0.2; root.add(this.mesh); }
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.55; this.shadow = sh; root.add(sh);
  }
  setKind(kind) { if (this.body) { this.kind = kind; if (!this.beast) { const K = KIT3D[kind] || (has3dKit(kind)); if (K) arm3d(this.body, K); } return; } const { s, t } = texOfKind(kind); this.kind = kind; this.tex = t; this.mesh.material.map = t; this.mesh.material.needsUpdate = true; }
  play(name, dur, hold, ph) { this.anim = { name, t0: this.t, dur, hold: !!hold, ph: ph || null }; }
  update(dt, speed) {
    this.t += dt; let moving = false;
    if (this.to) { const d = this.to.clone().sub(this.pos); d.y = 0; const L = d.length(); if (L > 0.05) { const st = Math.min(L, (speed || this.speed) * dt); d.normalize();
      if (this.solid) { const c0 = clearance(this.pos.x, this.pos.z), free = (x, z) => { const c = clearance(x, z); return c > 0.24 || c >= c0 - 0.01; };      // a step is free if it ends clear, or no deeper in a wall than before
        if (!free(this.pos.x + d.x * st, this.pos.z + d.z * st)) { let ok = false; const sg = this.slide || 1; for (const a of [0.5, 1.0, 1.5, 1.57].flatMap((v) => [v * sg, -v * sg])) { const c = Math.cos(a), s = Math.sin(a), rx = d.x * c - d.z * s, rz = d.x * s + d.z * c; if (free(this.pos.x + rx * st, this.pos.z + rz * st)) { d.set(rx, 0, rz); this.slide = Math.sign(a); ok = true; break; } } if (!ok) { this.to = null; return this.update(0); } } }      // the one who walks goes round a wall, never through it
      this.pos.addScaledVector(d, st); this.dist += st; moving = true; this.lastD = d.clone(); if (Math.abs(d.x) > 0.2) this.face = d.x > 0 ? 1 : -1; } else this.to = null; }
    this.pos.y = height(this.pos.x, this.pos.z) + (this.lift || 0);
    const fr = (name, k) => { const A = ANIM[name] || ANIM.idle; return A[0] + Math.min(A[1] - 1, Math.floor(k * A[1])); };      /* a pose with no sprite of its own (the cutscenes' sit and kneel) shows the stance */
    let col = moving ? fr('walk', (this.dist / (STRIDE[this.kind] || 1.55)) % 1) : fr(this.ready ? 'ready' : 'idle', (this.t * 0.45) % 1);
    if (this.anim) { let k = (this.t - this.anim.t0) / this.anim.dur; if (k >= 1 && !this.anim.hold) this.anim = null; else { if (this.anim.ph) k = phaseK(this.t - this.anim.t0, this.anim.ph); col = fr(this.anim.name, Math.min(0.999, k)); } }
    if (this.body) { let nm = moving ? ((speed || this.speed) > 3.2 ? 'run' : 'walk') : this.ready ? 'ready' : 'idle', k = moving ? (this.dist / ((speed || this.speed) > 3.2 ? 2.6 : 1.55)) % 1 : 0;
      if (this.anim) { nm = this.anim.name; const e = this.t - this.anim.t0; k = this.anim.ph ? phaseK(e, this.anim.ph) : Math.min(0.999, e / this.anim.dur); if (this.anim.hold && k >= 0.999) k = 0.999; }
      let want = this.yaw; if (moving && this.lastD) { want = Math.atan2(this.lastD.x, this.lastD.z); this.yawTo = null; } else if (this.yawTo != null) want = this.yawTo; else want = this.face > 0 ? Math.PI / 2 : -Math.PI / 2;
      let dy = ((want - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; this.yaw += dy * Math.min(1, dt * 9); this.mesh.rotation.set(0, this.yaw, 0);
      if (this.beast) poseBeast(this.body, nm, nm === 'walk' || nm === 'run' ? (this.dist / (this.body.bird ? 0.24 : (speed || this.speed) > 3.2 ? 1.9 : 1.25)) % 1 : k, this.t, { ready: this.ready, lift: this.lift }); else pose3d(this.body, nm, k, this.t, { ready: this.ready, speed: moving ? (speed || this.speed) : 0 }); }
    else this.tex.offset.set((col % SHEET_COLS) / SHEET_COLS, 1 - (Math.floor(col / SHEET_COLS) + 1) / SHEET_ROWS);
    this.mesh.position.copy(this.pos); if (this.knock) { const q = this.knock; q.t += dt; const p = Math.min(1, q.t / q.dur), f = q.slide ? (1 - p) * (1 - p) : p < 0.2 ? Math.sin(p / 0.2 * Math.PI / 2) : (1 - (p - 0.2) / 0.8) ** 2; this.mesh.position.x += q.x * f; this.mesh.position.z += q.z * f; if (p >= 1) this.knock = null; }
    if (this.body) this.mesh.scale.setScalar((this.small || 1) * (this.body.look && this.body.look.h > 2.2 ? 1 : (this.big || 1)));      // a body built at the bestiary's height (troll, ogre) is not scaled again else { this.mesh.scale.x = this.face * (this.small || 1) * (this.big || 1); this.mesh.scale.y = (this.big || 1) * (this.small || 1); }      // small scales the whole figure, not only its width this.shadow.position.set(this.pos.x, this.pos.y + 0.02, this.pos.z);
  }
}

// ---- the ground: where the ways run, where the places stand, and the rule for everything between
let R = null, segs = [];
const noise = (x, z) => { const s = Math.sin(x * 0.021 + Math.sin(z * 0.017) * 1.7) + Math.sin(z * 0.027 + Math.sin(x * 0.013) * 2.1) + Math.sin((x + z) * 0.061) * 0.5; return s / 2.5; };
function nearWay(x, z) {       // distance to the nearest road or track, and which kind
  let best = 1e9, kind = null, qx = x, qz = z;
  for (const s of segs) { const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / s.L2)), d = Math.hypot(x - s.ax - t * dx, z - s.az - t * dz); if (d < best) { best = d; kind = s.kind; qx = s.ax + t * dx; qz = s.az + t * dz; } }
  return { d: best, kind, qx, qz };
}
function nearPlace(x, z) { let best = 1e9, p = null; for (const q of R.places) { const d = Math.hypot(x - q.at[0], z - q.at[1]); if (d < best) { best = d; p = q; } } return { d: best, p }; }
let houses = [];
// a building and where a point stands against it: local metres, and how far outside its walls (0 inside)
function houseAt(x, z) { for (const b of houses) { const lx = x - b.at[0], lz = z - b.at[1], ex = Math.max(0, Math.abs(lx) - b.half[0]), ez = Math.max(0, Math.abs(lz) - b.half[1]), d = Math.hypot(ex, ez); if (d < (COUNTRY === 'upland' ? 20 : 10)) return { b, lx, lz, d }; } return null; }
const PAD = 0.1;
// O48: the ground around the company filled in 3D (cover.js): nothing on a way, in a land, in a house or in deep water
let cover = null, segGrid = null; const SG = 32;
function coverFree(x, z) { const L = segGrid.get(Math.floor(x / SG) + ',' + Math.floor(z / SG)) || []; for (const s of L) { const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / s.L2)), d = Math.hypot(x - s.ax - t * dx, z - s.az - t * dz); if (d < (s.kind === 'road' ? ROAD_W / 2 + 1.3 : TRACK_W / 2 + 0.45)) return false; }
  if (inLand(x, z, 1)) return false; const hs = houseAt(x, z); if (hs && hs.d < 1.2) return false; if (COUNTRY === 'fen' && height(x, z) < WATER_Y - 0.35) return false; return true; }
function coverWet(x, z) { if (COUNTRY === 'fen') return Math.max(0, Math.min(1, (0.15 - height(x, z)) / 0.5)); return Math.max(0, Math.min(1, noise(x * 0.045 + 31, z * 0.045 - 8) * 1.4 - 0.3)); }
function coverStep() { if (!state.ready || !R || !segs.length || state.noCover) return; if (!cover) { segGrid = new Map(); for (const s of segs) { const pad = 6, a0 = Math.floor((Math.min(s.ax, s.bx) - pad) / SG), a1 = Math.floor((Math.max(s.ax, s.bx) + pad) / SG), b0 = Math.floor((Math.min(s.az, s.bz) - pad) / SG), b1 = Math.floor((Math.max(s.az, s.bz) + pad) / SG); for (let i = a0; i <= a1; i++) for (let j = b0; j <= b1; j++) { const k = i + ',' + j; if (!segGrid.has(k)) segGrid.set(k, []); segGrid.get(k).push(s); } }
    cover = new Cover(root, { country: COUNTRY, height, free: coverFree, wet: coverWet }); const vis = !(state.surfaceOnly && state.surfaceOnly[0]) || state.surfaceOnly[0].visible; for (const m of cover.mesh) { m.visible = vis; (state.surfaceOnly = state.surfaceOnly || []).push(m); } }
  cover.update(camAt.x, camAt.z); }
const sm1 = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
function height(x, z) { const sf = siteFloor(x, z); if (sf !== null) return sf; const bf = bank && bank.cur === 1 ? bankFloor(x, z) : null; if (bf !== null) return bf; const uf = under && under.cur === 1 ? underFloor(x, z) : null; if (uf !== null) return uf; const h = ground(x, z), hs = houses.length ? houseAt(x, z) : null; if (!hs) return h; const b = hs.b, pad = b.pad === undefined ? PAD : b.pad;
  if (hs.d === 0 && b.cur > 0) return pad + b.cur * b.floor_h;      // on an upper floor
  if (b.water && hs.d > 0) { const wd = Math.hypot(hs.lx - b.water.at[0], hs.lz - b.water.at[1]); if (wd < 5) { const k = Math.min(1, Math.max(0, (5 - wd) / 3)); return pad + ((WATER_Y - 0.5) - pad) * k; } }      // the culvert's arch stands half in water
  if (COUNTRY === 'upland') { const t = Math.min(1, Math.max(0, (hs.d - 2.5) / 15)), k = 1 - t * t * (3 - 2 * t); return h + (pad - h) * k; }      // in the hills a house's yard is levelled gently into the slope
  const k = Math.min(1, Math.max(0, (10 - hs.d) / 4.5)); return h + (pad - h) * k; }
// the upland (the Bell Road country and every zone that is not fen): firm ground climbing north in long grey swells,
// the ways laid on it at an easy grade, the ground beside a way falling or rising to meet it over a few metres. New
// and by rule: how high it climbs (52 m over the zone from south to north: "climbing all the way"), the swells'
// size and height, and the grade of the ways.
// ---- the Roofed Mile (M2 part three): an avalanche gallery roofing the Bell Road where it runs under a shale slope,
// built along the zone's own way between its two mouths. The atlas: open arches on the valley side, thick piers, a
// recess between each pair of piers, a solid inner wall, a roof buried under old falls of grey shale; inside, almost
// clean ground, walls streaked with something greasy, strips of hide hanging from cracks under the roof; the keystones
// cut with marks. New and by rule: the bay (5 m), every height and depth, the hill's rise behind the inner wall and its
// fall to the valley, where the hides hang, the cracks into the roof-space.
const GALLERY = { zone: 'z2', north: 'z2-10', south: 'z2-15', bay: 5 };
let gal = null;
function galleryPrep() { gal = null; if (!R || R.zone !== GALLERY.zone) return; const a = R.places.find((p) => p.id === GALLERY.north), b = R.places.find((p) => p.id === GALLERY.south); if (!a || !b) return;
  const near = (q, p) => Math.hypot(q[0] - p.at[0], q[1] - p.at[1]) < 1.5, rt = R.routes.find((r) => r.kind !== 'listen' && r.pts.length <= 4 && near(r.pts[0], a) && near(r.pts[r.pts.length - 1], b)); if (!rt) return;
  const sg = []; let s = 0; for (let i = 1; i < rt.pts.length; i++) { const [ax, az] = rt.pts[i - 1], [bx, bz] = rt.pts[i], l = Math.hypot(bx - ax, bz - az); sg.push({ ax, az, bx, bz, l, s0: s, tx: (bx - ax) / l, tz: (bz - az) / l }); s += l; }
  const xs = rt.pts.map((q) => q[0]), zs = rt.pts.map((q) => q[1]); gal = { route: rt.id, sg, L: s, box: [Math.min(...xs) - 150, Math.min(...zs) - 60, Math.max(...xs) + 150, Math.max(...zs) + 60] }; }
// where a point lies against the gallery: s along it from the north mouth, d across it (east, the hill side, positive)
function galAt(x, z) { if (!gal) return null; const B = gal.box; if (x < B[0] || x > B[2] || z < B[1] || z > B[3]) return null; let best = null;
  for (const q of gal.sg) { const t = Math.max(-40, Math.min(q.l + 40, (x - q.ax) * q.tx + (z - q.az) * q.tz)), tc = Math.max(0, Math.min(q.l, t)), px = q.ax + q.tx * tc, pz = q.az + q.tz * tc, e = Math.hypot(x - px, z - pz); if (!best || e < best.e) best = { e, s: q.s0 + t, d: (x - px) * q.tz - (z - pz) * q.tx, qx: px, qz: pz, tx: q.tx, tz: q.tz }; }
  best.in = best.s >= 0 && best.s <= gal.L; return best; }
const smooth01 = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// the hill the gallery runs under: rising behind the inner wall to the shale, falling away below the arches (new)
function galOff(x, z) { const g = galAt(x, z); if (!g) return 0; const k = g.s < 0 ? smooth01(1 + g.s / 30) : g.s > gal.L ? smooth01(1 - (g.s - gal.L) / 30) : 1; if (!k || Math.abs(g.d) <= 4.7) return 0;
  if (g.d > 0) return g.d < 7.0 ? 0 : k * (6.6 + Math.min(g.d - 4.7, 46) * 0.42) * smooth01(1 - (g.d - 50) / 70);      // sitting 108: the hill starts a ground cell behind the inner wall's back, so the 1.6 m ground no longer rises through the recesses and buries the travellers' walls
  return -k * Math.min(-g.d - 4.7, 40) * 0.22 * smooth01(1 - (-g.d - 40) / 60); }
let galBuilt = null;
function buildGallery() { if (!gal) return; const L = gal.L, BAY = GALLERY.bay, nb = Math.max(2, Math.round(L / BAY)), bay = L / nb, CH = 4;      // chunks of four bays: the roof lifts over the party's chunk and its neighbours
  const at = (s, d) => { const sc = Math.max(0, Math.min(L, s)); let q = gal.sg[0]; for (const g2 of gal.sg) if (sc >= g2.s0 - 1e-6) q = g2; const t = sc - q.s0 + (s - sc); return [q.ax + q.tx * t + q.tz * d, q.az + q.tz * t - q.tx * d, Math.atan2(q.tx, q.tz)]; };
  const base = (s) => { const [x, z] = at(s, 0); return upLow(x, z); };
  const ash = ashlarCanvas(), greasy = document.createElement('canvas'), GS = ash.width / 64; greasy.width = greasy.height = ash.width; greasy._fine = ash._fine; { const c = greasy.getContext('2d'); c.drawImage(ash, 0, 0); c.scale(GS, GS); let q = 31; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 14; i++) { const x = r() * 64, w = 1 + r() * 3, h = 20 + r() * 44; const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(30,26,20,0.55)'); gr.addColorStop(1, 'rgba(30,26,20,0)'); c.fillStyle = gr; c.fillRect(x, 0, w, h); } }
  const names = document.createElement('canvas'); names.width = names.height = greasy.width; names._fine = greasy._fine; { const c = names.getContext('2d'); c.drawImage(greasy, 0, 0); c.scale(GS, GS); let q = 37; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; c.strokeStyle = 'rgba(40,36,30,0.85)'; c.lineWidth = 0.7;      // centuries of names, dates and marks: a boat, a hand, a family's children, a cart
    for (let i = 0; i < 40; i++) { const x = r() * 58, y = 4 + r() * 52; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(x + k * 2, y); c.lineTo(x + k * 2 + (r() - 0.5) * 2, y - 2 - r() * 2); } c.stroke(); }
    c.beginPath(); c.moveTo(8, 20); c.lineTo(20, 20); c.lineTo(17, 24); c.lineTo(11, 24); c.closePath(); c.moveTo(14, 20); c.lineTo(14, 12); c.lineTo(19, 18); c.stroke();      // a boat
    c.beginPath(); c.moveTo(40, 30); for (let f = 0; f < 5; f++) { c.lineTo(38 + f * 2.4, 22 - (f === 0 ? -3 : f % 2)); c.lineTo(39 + f * 2.4, 30); } c.stroke();      // a hand
    c.beginPath(); c.rect(30, 46, 12, 5); c.arc(33, 53, 2, 0, 7); c.moveTo(41, 53); c.arc(39, 53, 2, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(48, 36 + i * 3); c.lineTo(58, 36 + i * 3); c.stroke(); } }      // a cart; a list
  const shaleCv = fleck(64, '#5d5e5c', ['#6c6d6a', '#4a4b49', '#7a7b77', '#525350', '#3f403e'], 1400, 41, 7, 2), hideM = new THREE.MeshLambertMaterial({ color: 0x5a4434, side: THREE.DoubleSide });
  const M = { wall: new THREE.MeshLambertMaterial({ map: tex(greasy) }), names: new THREE.MeshLambertMaterial({ map: tex(greasy) }),      /* sitting 108: the readable cuts are laid over it (words.js), so the old scratch tile is retired */ ash: new THREE.MeshLambertMaterial({ map: tex(ash) }), shale: new THREE.MeshLambertMaterial({ map: tex(shaleCv), side: THREE.DoubleSide }), flags: new THREE.MeshLambertMaterial({ map: tex(tile('road', 256)), color: 0x9a968e }), mark: new THREE.MeshBasicMaterial({ color: 0x2a2622 }) };
  const walls = R.places.find((p) => p.id === 'z2-11'), wallS = walls ? galAt(...walls.at).s : -1e9;
  // boxes and quads gathered per chunk and per material into one mesh each, so the mile is a few hundred draws, not thousands
  const chunks = [], E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), M4 = new THREE.Matrix4();
  const chunk = (i) => chunks[Math.floor(i / CH)] || (chunks[Math.floor(i / CH)] = { s: (Math.floor(i / CH) + 0.5) * CH * bay, roof: {}, rest: {} });
  const put = (bin, mk, geo) => { (bin[mk] || (bin[mk] = [])).push(geo); };
  const boxG = (w, h, dd, x, y, z, ry, uvk = 1.6) => { const g = new THREE.BoxGeometry(w, h, dd), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4), across = f < 2 ? dd : w, up = f === 2 || f === 3 ? dd : h; uv.setXY(i, uv.getX(i) * across / uvk, uv.getY(i) * up / uvk); } M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), Sc.set(1, 1, 1)); g.applyMatrix4(M4); return g.toNonIndexed(); };
  const quadG = (p, uvs) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([...uvs[0], ...uvs[1], ...uvs[2], ...uvs[0], ...uvs[2], ...uvs[3]], 2)); g.computeVertexNormals(); return g; };
  const B = (bin, mk, w, h, dd, s, d, y) => { const [x, z, ry] = at(s, d); put(bin, mk, boxG(w, h, dd, x, y, z, ry - Math.PI / 2)); };      // w along the gallery, dd across it (sitting 108: turned a quarter, so w truly runs along; before, every piece lay across and the recess walls stood edge-on)
  const solidAt = (s0, s1, d, r) => { const [ax, az] = at(s0, d), [bx, bz] = at(s1, d); solid.push({ ax, az, bx, bz, r }); };
  const PIER = 1.2, SPRING = 3.2, VAULT = 5.4, D_OUT = -3.4, D_IN = 3.4, D_REC = 4.6;
  for (let i = 0; i <= nb; i++) { const s = i * bay, c = chunk(Math.min(i, nb - 1)), y0 = base(s);      // a pier on the valley side, and the inner wall's buttress opposite
    B(c.rest, 'ash', PIER, VAULT + 0.1, 1.4, s, D_OUT, y0 + (VAULT + 0.1) / 2); solidAt(s - PIER / 2, s + PIER / 2, D_OUT, 0.7);
    B(c.rest, i > 0 && i < nb && Math.abs(s - wallS) < 16 ? 'names' : 'wall', PIER + 0.4, VAULT + 0.1, D_REC - D_IN + 1.0, s, (D_IN + D_REC) / 2 + 0.3, y0 + (VAULT + 0.1) / 2); }
  for (let i = 0; i < nb; i++) { const s0 = i * bay, s1 = s0 + bay, sm = (s0 + s1) / 2, c = chunk(i), y0 = base(sm), open = bay - PIER, rr = open / 2;
    for (let k = 0; k < 9; k++) { const a = Math.PI - (k + 0.5) / 9 * Math.PI, xs = Math.cos(a) * rr, yr = SPRING + Math.sin(a) * rr, h = VAULT + 0.3 - yr; B(c.rest, k === 4 ? 'ash' : 'ash', open / 9 + 0.01, h, k === 4 ? 1.55 : 1.4, sm + xs, D_OUT, y0 + yr + h / 2); }      // the arch ring and the spandrel over it
    { const [x, z, ry] = at(sm, D_OUT - 0.78); put(c.rest, 'mark', boxG(0.22, 0.04, 0.02, x, y0 + SPRING + rr + 0.2, z, ry - Math.PI / 2)); put(c.rest, 'mark', boxG(0.04, 0.26, 0.02, x, y0 + SPRING + rr + 0.2, z, ry - Math.PI / 2)); }      // the keystone's Holding mark
    // the recess in the inner wall between each pair of piers, and the inner wall behind it
    const wm = Math.abs(sm - wallS) < 16 ? 'names' : 'wall'; B(c.rest, wm, open, VAULT + 0.1, 0.6, sm, D_REC + 0.3, y0 + (VAULT + 0.1) / 2); solidAt(s0, s1, D_REC + 0.1, 0.35); solidAt(s0 + PIER / 2, s0 + PIER / 2 + 0.01, (D_IN + D_REC) / 2, 0.9); solidAt(s1 - PIER / 2, s1 - PIER / 2 + 0.01, (D_IN + D_REC) / 2, 0.9);
    // the floor, almost clean; the vault; above it the roof-space, and over that the shale
    { const p = [at(s0, D_OUT + 0.7), at(s1, D_OUT + 0.7), at(s1, D_REC), at(s0, D_REC)].map(([x, z], j) => [x, (j < 2 || j === 3 ? (j === 0 || j === 3 ? base(s0) : base(s1)) : base(s1)) + 0.06, z]); put(c.rest, 'flags', quadG([p[0], p[1], p[2], p[3]], [[0, 0], [8.1 / 2.6, 0], [8.1 / 2.6, bay / 2.6], [0, bay / 2.6]])); }
    const crack = (i * 7919) % 13 === 3;      // a few cracks in the vault up into the roof-space (new)
    if (!crack) B(c.roof, 'ash', bay + 0.02, 0.5, D_REC - D_OUT + 1.6, sm, (D_OUT + D_REC) / 2 + 0.1, y0 + VAULT + 0.25);
    else { B(c.roof, 'ash', bay * 0.35, 0.5, D_REC - D_OUT + 1.6, s0 + bay * 0.175, (D_OUT + D_REC) / 2 + 0.1, y0 + VAULT + 0.25); B(c.roof, 'ash', bay * 0.35, 0.5, D_REC - D_OUT + 1.6, s1 - bay * 0.175, (D_OUT + D_REC) / 2 + 0.1, y0 + VAULT + 0.25); }
    { const e0 = -4.9, e1 = 14, ya = (s, d) => base(s) + (d <= 4.7 ? 6.3 + (d - e0) * 0.02 : 6.6 + Math.min(d - 4.7, 46) * 0.42) + 0.15; const p = [[...at(s0, e0)], [...at(s1, e0)], [...at(s1, e1)], [...at(s0, e1)]].map(([x, z], j) => [x, ya(j === 0 || j === 3 ? s0 : s1, j < 2 ? e0 : e1), z]);
      put(c.roof, 'shale', quadG(p, [[0, 0], [bay / 3, 0], [bay / 3, 19 / 3], [0, 19 / 3]])); const q = [[...at(s0, e0)], [...at(s1, e0)]].map(([x, z]) => [x, z]); put(c.roof, 'shale', quadG([[q[0][0], y0 + VAULT, q[0][1]], [q[1][0], y0 + VAULT, q[1][1]], [q[1][0], ya(s1, e0), q[1][1]], [q[0][0], ya(s0, e0), q[0][1]]], [[0, 0], [bay / 3, 0], [bay / 3, 0.4], [0, 0.4]])); }      // the shale's eave over the arches
    if ((i * 31) % 7 === 2) for (let k = 0; k < 3; k++) { const [x, z, ry] = at(s0 + 1 + k * 1.2, D_REC - 0.2), hh = 0.6 + ((i + k) % 3) * 0.3, o = new THREE.Mesh(new THREE.PlaneGeometry(0.16, hh), hideM); o.position.set(x, y0 + VAULT - hh / 2 - 0.05, z); o.rotation.y = ry + Math.PI / 2; (c.hides || (c.hides = [])).push(o); }      // strips of hide hanging from the cracks under the roof
    if (crack) for (let k = 0; k < 10; k++) { const [x, z, ry] = at(s0 + 0.4 + (k % 5) * 0.4, D_REC - 0.6 - Math.floor(k / 5) * 0.5); (c.bones || (c.bones = [])).push([x, y0 + VAULT + 0.55, z, ry + k]); } }      // bones packed into the roof-space's corners
  // the two mouths: an arch across the road at each end, the drag marks at the south mouth crossing from the downhill verge
  for (const s of [0, L]) { const c = chunk(s === 0 ? 0 : nb - 1), y0 = base(s), span = D_REC - D_OUT, rr = span / 2 - 0.4, mid = (D_OUT + D_REC) / 2;
    for (let k = 0; k < 11; k++) { const a = Math.PI - (k + 0.5) / 11 * Math.PI, dx = Math.cos(a) * rr, yr = 2.2 + Math.sin(a) * rr, h = VAULT + 0.9 - yr; B(c.rest, 'ash', 1.4, h, span / 11 + 0.02, s, mid + dx, y0 + yr + h / 2); } }
  { const s = L - 1, y0 = base(L); for (let k = 0; k < 4; k++) { const [x, z, ry] = at(s - k * 0.9, -9 + k * 2), o = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 9), new THREE.MeshLambertMaterial({ color: 0x2e2722, transparent: true, opacity: 0.7, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.rotation.z = -ry - 0.25; o.position.set(x, height(x, z) + 0.07, z); root.add(o); } }
  // what the atlas puts inside: the recesses' leavings; the sheep behind the third pier, its hindquarters gone; the man beyond the fifth
  const thing = (s, d, list) => { const [x, z, ry] = at(s, d), y = base(s) + 0.06; const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; for (const [w, h, dd, ox, oy, oz, col, rot] of list) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), new THREE.MeshLambertMaterial({ color: col })); o.position.set(ox, oy, oz); if (rot) o.rotation.set(...rot); g.add(o); } root.add(g); return g; };
  const sR = L - bay * 1.5; thing(sR, D_REC - 0.6, [[0.3, 0.12, 0.25, -0.6, 0.06, 0.2, 0x3e3226], [0.25, 0.1, 0.2, -0.3, 0.05, -0.1, 0x3a2e22], [0.28, 0.1, 0.22, -0.8, 0.05, -0.2, 0x463828], [0.36, 0.14, 0.18, 0.4, 0.07, 0.1, 0x6e5a44, [0, 0, 0.3]], [0.36, 0.14, 0.18, 0.62, 0.07, 0.16, 0x6e5a44, [0, 0.4, -0.2]], [0.7, 0.3, 0.5, 0.2, 0.32, -0.3, 0x5a4636, [0.2, 0.3, 0]], [0.04, 0.05, 0.55, 0.2, 0.5, -0.3, 0xb87333]]);      // old dung, a split bowl, a pack saddle with its strap mended in copper wire
  // the Mile's due (O41): carriers leave a heel of bread in the recess by the south mouth for whatever lives in the roof. Old heels gone
  // hard and grey-green, crumbs, one fresher; the carrier in "The detour" leaves another (new: how many lie there and how they look)
  { const sB = L - bay * 0.5, [bx, bz, bry] = at(sB, D_REC - 0.55), by = base(sB) + 0.06, G2 = new THREE.Group(); G2.position.set(bx, by, bz); G2.rotation.y = bry; root.add(G2);
    const heel = (x, z, col, sc, rot) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: col })); o.scale.set(1.3 * sc, 0.8 * sc, 0.9 * sc); o.position.set(x, 0, z); o.rotation.y = rot; G2.add(o); const cut = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0xcdbb94, side: THREE.DoubleSide })); cut.scale.set(1.3 * sc, 0.8 * sc, 1); cut.position.set(x, 0.001, z); cut.rotation.y = rot; G2.add(cut); return o; };
    [[-0.3, 0.1, 0x5e6a4e, 0.9, 0.4], [-0.1, -0.15, 0x6a6650, 1.0, 2.2], [0.15, 0.12, 0x4e5844, 0.8, 1.1], [0.35, -0.05, 0x7a6a4a, 1.1, 3.0]].forEach(([x, z, c2, sc, r2]) => heel(x, z, c2, sc, r2));      // old heels, gone hard, grey-green with mould
    for (let i = 0; i < 14; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.02), new THREE.MeshLambertMaterial({ color: 0x8a7a58 })); o.position.set(Math.sin(i * 2.3) * 0.45, 0.006, Math.cos(i * 1.7) * 0.25); G2.add(o); }      // crumbs, picked at
    const fresh = heel(0.0, 0.25, 0x9a6a3a, 1.1, 0.8); fresh.visible = false; gal.bread = { at: [bx, bz], fresh }; state.milesDue = [+bx.toFixed(1), +bz.toFixed(1)]; }
  const sS = L - bay * 2.5; thing(sS, D_OUT + 1.2, [[0.9, 0.45, 0.55, 0.25, 0.25, 0, 0xc8c2b0], [0.28, 0.3, 0.26, 0.82, 0.38, 0, 0xb8b2a0], [0.6, 0.04, 0.5, -0.4, 0.02, 0, 0x2a1414], ...[0, 1, 2, 3].map((k) => [0.04, 0.04, 0.42, -0.2 - k * 0.14, 0.12, 0, 0xd8d0bc, [0.4, 0, 0]])]);      // the sheep, its hindquarters gone
  const sM = L - bay * 4.6; thing(sM, 1.2, [[1.7, 0.28, 0.5, 0, 0.16, 0, 0x3a3630], [0.26, 0.24, 0.26, 0.98, 0.16, 0, 0x7a6a5a], [0.5, 0.5, 0.4, -0.3, 0.25, 0.6, 0x4e4234]]);      // a man under his cloak, his pack beside him
  // the travellers' walls (sitting 108): four recesses by z2-11 carry readable cuts, a boat, a hand, the Barrowby children, a cart (words.js; every name and date new)
  { const near = []; for (let i = 0; i < nb; i++) { const sm = (i + 0.5) * bay; if (Math.abs(sm - wallS) < 16) near.push([Math.abs(sm - wallS), sm]); } near.sort((p, q) => p[0] - q[0]);
    near.slice(0, 4).sort((p, q) => p[1] - q[1]).forEach(([, sm], k) => { const [x, z, ry] = at(sm, D_REC - 0.02), w = Math.min(bay - PIER - 0.3, 3.4); decal(root, sharp(mileWall(k)), w, w / 2, x, base(sm) + 1.55, z, ry - Math.PI / 2); }); }
  gal.atFn = at; gal.base = base; gal.cracks = []; for (let i = 0; i < nb; i++) if ((i * 7919) % 13 === 3) gal.cracks.push((i + 0.5) * bay);
  // the overturned handcart (lore/items-and-texts.md: Annet's company carried six sacks of lime up the Bell Road; "the handcart in the gallery still holds two"). Where it lies, by the third arch, is new.
  { const sC = L - bay * 3.2, [x, z, ry] = at(sC, 0.4), y = base(sC) + 0.05, cart = new THREE.Group(), wd = new THREE.MeshLambertMaterial({ map: tex(woodTile()), color: 0xc4ab8c });
    cart.position.set(x, y, z); cart.rotation.y = ry + 0.5; root.add(cart); const body = new THREE.Group(); body.rotation.x = 1.38; body.position.y = 0.45; cart.add(body); const bb = (w, h, d2, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d2), wd); o.position.set(px, py, pz); body.add(o); };
    bb(1.6, 0.06, 0.9, 0, 0, 0); bb(1.6, 0.35, 0.05, 0, 0.18, 0.45); bb(1.6, 0.35, 0.05, 0, 0.18, -0.45); bb(0.05, 0.35, 0.9, 0.8, 0.18, 0); bb(1.9, 0.07, 0.07, -1.5, 0.0, 0.3); bb(1.9, 0.07, 0.07, -1.5, 0.0, -0.3);      // the bed with its sides and tail-board, and the shafts, all tipped over on one side
    for (const sz of [-0.5, 0.5]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 14), wd); wh.rotation.x = Math.PI / 2; wh.position.set(0.15, -0.15, sz); body.add(wh); for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, 0.04), wd); sp.rotation.z = k * Math.PI / 4; sp.position.set(0.15, -0.15, sz + (sz > 0 ? 0.04 : -0.04)); body.add(sp); } }      // the wheels, one in the air
    const sacks = new THREE.Group(); cart.add(sacks); for (const [sx, sz] of [[0.5, 0.15], [0.75, -0.25]]) { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 7), new THREE.MeshLambertMaterial({ color: 0xd8d4c8 })); sk.scale.set(1.2, 0.6, 0.85); sk.position.set(sx, 0.2, sz); sacks.add(sk); }
    for (let i = 0; i < 18; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.14), new THREE.MeshBasicMaterial({ color: 0xe8e6e0 })); d.rotation.x = -Math.PI / 2; d.position.set(0.4 + Math.sin(i * 2.1) * 0.9, 0.02, Math.cos(i * 1.7) * 0.8); sacks.add(d); }      // whitened paving where a sack has wept
    solid.push({ ax: x, az: z, bx: x, bz: z, r: 0.9 }); gal.cart = { x, z, sacks }; }
  galBuilt = { chunks: [], nb, bay, L };
  for (const c of chunks) { if (!c) continue; const mk = (bin) => { const grp = new THREE.Group(); for (const [k, list] of Object.entries(bin)) { const tot = list.reduce((n, g) => n + g.attributes.position.count, 0), P = new Float32Array(tot * 3), N = new Float32Array(tot * 3), U = new Float32Array(tot * 2); let o = 0; for (const g of list) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; } const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(U, 2)); grp.add(new THREE.Mesh(bg, M[k])); } root.add(grp); return grp; };
    const roof = mk(c.roof), rest = mk(c.rest); for (const h of c.hides || []) rest.add(h); if (c.bones) for (const [x, y, z, r] of c.bones) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.4), new THREE.MeshLambertMaterial({ color: 0xc9c1ad })); o.position.set(x, y, z); o.rotation.y = r; roof.add(o); }
    galBuilt.chunks.push({ s: c.s, roof }); }
  state.gallery = { bays: nb, bay: +bay.toFixed(2), length: Math.round(L), chunks: galBuilt.chunks.length, walls: Math.round(wallS), sheep: Math.round(sS), man: Math.round(sM) };
}
// the roof lifts over the party while they are under it: their stretch and the next on either hand
function galView() { if (!galBuilt) return; const lead = party[0], g = galAt(lead.pos.x, lead.pos.z), under = g && g.in && Math.abs(g.d) < 5.2; for (const c of galBuilt.chunks) c.roof.visible = !(under && Math.abs(c.s - g.s) < 32); }
// ---- Hollowmere Dam (M2 part three): a great grey wall across an upland valley, forty metres high, a road along its
// top, the sluice-house at its centre; behind it still water over the drowned village of Hollow, its tower top a hand
// above the water; at its foot the weep. The valley is cut into the upland under the dam, and the lake filled behind it.
// New and by rule: the valley's shape and run, the lake's depth and shore, the batter of the dam's face, where the
// stream from the weep runs, the parapets' mile-marks, the warden's garden wall.
let dam = null;
function damPrep() { dam = null; const L = lands.find((q) => q.plan === 'hollowmere-dam'); if (!L) return; const st = L.areas.find((a) => a.k === 'street' && a.rect), wt = L.areas.find((a) => a.k === 'water' && a.rect); if (!st || !wt) return;
  const [[sx0, sz0], [sx1, sz1]] = st.rect, xc = (sx0 + sx1) / 2, zc = (sz0 + sz1) / 2, crest = upLow0(L.at[0] + xc, L.at[1] + zc);
  dam = { L, ox: L.at[0], oz: L.at[1], xc, hw: (sx1 - sx0) / 2, x0: sx0, x1: sx1, z0: sz0, z1: sz1, crest, lake: wt.rect, lakeY: crest - 3, H: 40, pit: (L.areas.find((a) => a.k === 'pit' && a.poly) || {}).poly || null }; L.damLand = true; }
const damV = (lx) => { const t = Math.abs(lx - dam.xc) / (dam.hw + 8); return t < 1 ? 1 - t * t : 0; };
function damBlend(x, z, n) { if (!dam) return n; const lx = x - dam.ox, lz = z - dam.oz, B = dam.lake; if (lx < B[0][0] - 60 || lx > B[1][0] + 60 || lz < B[0][1] - 60 || lz > dam.z1 + 260) return n;
  const ex = Math.max(0, Math.abs(lx - dam.xc) - dam.hw - 8), v = damV(lx);
  if (dam.pit && inPoly(lx, lz, dam.pit)) { const zs = Math.min(...dam.pit.map((q) => q[1])), ze = Math.max(...dam.pit.map((q) => q[1])), f = (lz - zs) / (ze - zs); return dam.crest - 0.4 - f * dam.H * Math.max(v, 0.18) * 0.8; }      // the spillway: a stone channel running down beside the dam, dry
  if (lz >= dam.z0 - 2.4 && lz <= dam.z1 + 0.4) { const w = smooth01(1 - ex / 25); return dam.crest * w + n * (1 - w); }      // the crest, and its wing ends going into the hill
  if (lz > dam.z1) { const along = smooth01(1 - (lz - dam.z1 - 80) / 160), depth = dam.H * v * along, w = smooth01(1 - ex / 18) * (along > 0 ? 1 : 0); const t = dam.crest - depth + noise(x * 2, z * 2) * 0.6 * v; return t * w + n * (1 - w); }      // the valley below
  const inLake = lx >= B[0][0] && lx <= B[1][0] && lz >= B[0][1];      // the lake bed, deep in the middle, and a shore round it above the water
  if (inLake) return dam.lakeY - 2 - 12 * damV(lx) * smooth01((lz - B[0][1]) / 14);
  const out = Math.max(B[0][0] - lx, lx - B[1][0], B[0][1] - lz, 0), w = smooth01(1 - out / 28); return Math.max(n, dam.lakeY + 0.9) * w + n * (1 - w); }
// where there is water to wade or drown in, in the hills: the lake (the warm gorge is drawn, and walked dry, as its sheet's low-water way)
const waterY = (x, z) => { const w0 = waterY0(x, z); return riv && w0 < -1e8 ? riv.wet(x, z) : w0; };      // sitting 127: the rivers' water too, for what grows, lives, lies and sounds there
const waterY0 = (x, z) => { if (COUNTRY !== 'upland') return WATER_Y; for (const L of lands) if (L.sump && inPoly(x - L.at[0], z - L.at[1], L.sump.poly)) return L.sump.level; if (!dam) return -1e9; const lx = x - dam.ox, lz = z - dam.oz, B = dam.lake; return lx >= B[0][0] - 4 && lx <= B[1][0] + 4 && lz >= B[0][1] - 4 && lz < dam.z0 - 2.4 ? dam.lakeY : -1e9; };
function buildDam(L, K) { if (!dam || dam.L !== L) return; const { box, house, drywall, blockAt, roofOver, ashM, woodM, slateM, dark, iron } = K, c = dam.crest, G = L.group, rnd = makeRng(4040), y0 = c + 0.06;
  // the wall: slices across the valley, battered on the downstream face, down to the valley's floor
  for (let x = dam.x0 - 10; x < dam.x1 + 10; x += 2) { const v = damV(x + 1), h = Math.max(1.5, dam.H * v + 1.5); for (let k = 0; k < 4; k++) { const top = c - k * h / 4, z1 = dam.z1 + 0.45 * (h - 1.5) * (k + 1) / 4 + 0.4, z0 = dam.z0 - 2.4; box(2.02, h / 4 + 0.02, z1 - z0, ashM, x + 1, top - h / 8, (z0 + z1) / 2); } }
  // the road along the top, paved, between two low parapets with a mile-mark cut every twenty metres
  { const rd = new THREE.Mesh(new THREE.PlaneGeometry(dam.x1 - dam.x0 + 20, dam.z1 - dam.z0), new THREE.MeshLambertMaterial({ map: tex(paleRoad(), (dam.x1 - dam.x0) / 5, 1), color: 0xb8b2a6 })); rd.rotation.x = -Math.PI / 2; rd.position.set((dam.x0 + dam.x1) / 2, y0 + 0.02, (dam.z0 + dam.z1) / 2); G.add(rd); }
  const hall = L.areas.find((a) => a.k === 'hall' && a.rect), hx0 = hall ? hall.rect[0][0] - 0.5 : 1e9, hx1 = hall ? hall.rect[1][0] + 0.5 : -1e9;
  for (const [z, side] of [[dam.z0 - 1.3, -1], [dam.z1 + 0.3, 1]]) for (let x = dam.x0 - 8; x < dam.x1 + 8; x += 2) { if (x + 2 > hx0 && x < hx1 && side < 0) continue; box(2.02, 0.95, 0.55, ashM, x + 1, y0 + 0.47, z); if (Math.round(x) % 20 === 0 && side > 0) box(0.5, 1.2, 0.6, ashM, x + 1, y0 + 0.6, z + 0.1); }
  solid.push({ ax: dam.ox + dam.x0 - 8, az: dam.oz + dam.z1 + 0.3, bx: dam.ox + dam.x1 + 8, bz: dam.oz + dam.z1 + 0.3, r: 0.3 }, { ax: dam.ox + dam.x0 - 8, az: dam.oz + dam.z0 - 1.3, bx: dam.ox + hx0, bz: dam.oz + dam.z0 - 1.3, r: 0.3 }, { ax: dam.ox + hx1, az: dam.oz + dam.z0 - 1.3, bx: dam.ox + dam.x1 + 8, bz: dam.oz + dam.z0 - 1.3, r: 0.3 });
  // the lake: still grey water over the drowned village
  { const B = dam.lake, w = B[1][0] - B[0][0] + 50, d = (dam.z0 - 1.6) - (B[0][1] - 22), wm = new THREE.Mesh(new THREE.PlaneGeometry(w, d), OLDWATER ? new THREE.MeshLambertMaterial({ color: 0x46545a, transparent: true, opacity: 0.8, depthWrite: false }) : stillWater({ level: dam.lakeY, deep: [0.022, 0.036, 0.034], shallow: [0.06, 0.07, 0.055] }));      /* V5: Hollowmere, grey-green, the banks in it */ wm.rotation.x = -Math.PI / 2; wm.position.set((B[0][0] + B[1][0]) / 2, dam.lakeY, (B[0][1] - 22 + dam.z0 - 1.6) / 2); G.add(wm); }
  const vil = L.areas.find((a) => a.k === 'ruin' && a.rect); if (vil) { const [[x0, z0], [x1, z1]] = vil.rect, cols = 4, rows = 2; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const cx = x0 + (i + 0.5) * (x1 - x0) / cols, cz = z0 + (j + 0.5) * (z1 - z0) / rows, yb = dam.lakeY - 2.6 - (i + j) % 3 * 0.4; box(4.2, 3.0, 3.4, ashM, cx, yb - 1.5, cz); const rf = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.6, 4), slateM); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.8); rf.position.set(cx, yb + 0.8, cz); G.add(rf); } }      // the roofs of the village under the water
  const tw = L.marks.find((m) => m.t === 'tower'); if (tw) { const [tx, tz] = tw.at, bedY = dam.lakeY - 2 - 12 * damV(tx), top = dam.lakeY + 0.18, h = top - bedY; dam.towerTop = box(3.6, h, 3.6, ashM, tx, bedY + h / 2, tz); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.9, 1.4, 0.9, ashM, tx + a * 1.35, top + 0.0, tz + b * 1.35);      // the tower top, a hand above the water, its bell still in it
    const bell = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.8], [0.22, 0.78], [0.34, 0.62], [0.4, 0.36], [0.5, 0.1], [0.56, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 14), new THREE.MeshLambertMaterial({ color: 0x5a4a2e })); bell.position.set(tx, top - 0.5, tz); G.add(bell); }
  // the sluice-house: tall and narrow, astride the dam, like a chapel, with the wheel two storeys high where the altar would be
  if (hall) { const [[x0, z0], [x1, z1]] = hall.rect, Hh = 7.5, walls = [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]], zr = (dam.z0 + dam.z1) / 2;
    for (const [p, q] of walls) { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, door = Math.abs(dx) < 0.01 && p[1] <= zr + 1.8 && q[1] >= zr - 1.8 || Math.abs(dx) < 0.01 && q[1] <= zr + 1.8 && p[1] >= zr - 1.8;      // the one great door on the road's west, a narrow door east (new)
      const gw = !door ? 0 : p[0] < (x0 + x1) / 2 ? 3.4 : 1.2, mid = l / 2, segs2 = gw ? [[0, mid - gw / 2], [mid + gw / 2, l]] : [[0, l]];
      for (const [a, b] of segs2) { if (b - a < 0.1) continue; box(b - a, Hh, 0.7, ashM, p[0] + ux * (a + b) / 2, y0 + Hh / 2, p[1] + uz * (a + b) / 2, -Math.atan2(uz, ux)); solid.push({ ax: dam.ox + p[0] + ux * a, az: dam.oz + p[1] + uz * a, bx: dam.ox + p[0] + ux * b, bz: dam.oz + p[1] + uz * b, r: 0.35 }); }
      if (gw) box(gw, Hh - (gw > 2 ? 4.2 : 2.3), 0.7, ashM, p[0] + ux * mid, y0 + Hh - (Hh - (gw > 2 ? 4.2 : 2.3)) / 2, p[1] + uz * mid, -Math.atan2(uz, ux)); }
    roofOver(hall.rect, y0 + Hh, 'slate');
    const wl = L.marks.find((m) => m.t === 'winding'), [wx, wz] = wl ? wl.at : [(x0 + x1) / 2, z0 + 1.5], wheelZ = z0 + 1.3, ir = new THREE.MeshLambertMaterial({ color: 0x5e3a22 });      // the wheel, rusted but whole
    const rim = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.14, 8, 32), ir); rim.position.set(wx, y0 + 3.4, wheelZ); G.add(rim); for (let i = 0; i < 8; i++) { const sp = box(0.1, 6.0, 0.1, ir, wx, y0 + 3.4, wheelZ); sp.rotation.z = i * Math.PI / 8; } box(0.4, 0.4, 1.2, iron, wx, y0 + 3.4, wheelZ); for (const s of [-1, 1]) box(0.3, 3.6, 0.3, woodM, wx + s * 0.5, y0 + 1.8, wheelZ + 0.4); blockAt(wx, wheelZ, 1.2);
    for (let i = 0; i < 3; i++) box(1.2, 0.8, 0.12, woodM, (x0 + x1) / 2 - 2 + i * 2, dam.lakeY + 0.2, z0 - 0.2); }      // the oak sluice gates, shod with iron, under the house
  // the warden's house at the east end, lived in; its walled garden (new)
  const wh = L.areas.find((a) => a.k === 'room' && a.rect); if (wh) { house(wh, { h: 3.0, roof: 'slate', doorToward: [wh.rect[0][0] - 6, (dam.z0 + dam.z1) / 2], smoke: true }); const [[x0, z0], [x1, z1]] = wh.rect; for (const [p, q] of [[[x1, z1], [x1 + 8, z1]], [[x1 + 8, z1], [x1 + 8, z1 + 9]], [[x1 + 8, z1 + 9], [x0, z1 + 9]], [[x0, z1 + 9], [x0, z1 + 2]]]) drywall(p, q, 1.2, 0.6); }
  // the weep: a dark wet streak down the dam's foot, and a stream where there should be dry grass, colder than the lake
  const wp = L.labels.find((q) => q.z === 4); if (wp) { const wx = wp.at[0], v = damV(wx), h = dam.H * v, st = new THREE.Mesh(new THREE.PlaneGeometry(2.6, Math.hypot(h, 0.45 * h)), new THREE.MeshLambertMaterial({ color: 0x2e4a30, transparent: true, opacity: 0.75, depthWrite: false })); st.position.set(wx, c - h / 2, dam.z1 + 0.45 * h / 2 + 0.5); st.rotation.x = -Math.atan2(0.45, 1); G.add(st);
    const P = []; for (let k = 0; k <= 30; k++) { const z = dam.z1 + 0.45 * h + 1 + k * 4, x = wx + Math.sin(k * 0.6) * 2.5; P.push([dam.ox + x, dam.oz + z]); } for (let k = 1; k < P.length; k++) { const [ax, az] = P[k - 1], [bx, bz] = P[k], l = Math.hypot(bx - ax, bz - az), m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, l), new THREE.MeshLambertMaterial({ color: 0x5a7478 })); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(bx - ax, bz - az); m.position.set((ax + bx) / 2, height((ax + bx) / 2, (az + bz) / 2) + 0.05, (az + bz) / 2); root.add(m); } L.spots.weep = [wx + 2, dam.z1 + 0.45 * h + 4]; }
  // the spillway: its stone sides, its floor dry thirty years; bones in it, and the Greymaw's den
  if (dam.pit) { const P = dam.pit, a = [P[0], P[3]], b = [P[1], P[2]]; for (const [p, q] of [a, b]) { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, y = height(dam.ox + x, dam.oz + z); box(2.1, 1.6, 0.8, ashM, x, y + 0.6, z, -Math.atan2(q[1] - p[1], q[0] - p[0])); } }
    for (const m of L.marks.filter((q) => q.t === 'bones' || q.t === 'nest')) { const [mx, mz] = m.at, y = height(dam.ox + mx, dam.oz + mz); for (let i = 0; i < 18; i++) box(0.06, 0.06, 0.3 + rnd() * 0.4, new THREE.MeshLambertMaterial({ color: m.t === 'bones' ? 0xd2cab6 : [0x3f372c, 0x5a4b3a, 0xbfb7a6][i % 3] }), mx + (rnd() - 0.5) * 3, y + 0.05, mz + (rnd() - 0.5) * 3, rnd() * 3); } }
  L.spots.road = [dam.x0 + 3, (dam.z0 + dam.z1) / 2]; L.spots.track = L.spots.road; if (wh) L.spots.fire = [wh.rect[0][0] - 1.5, (wh.rect[0][1] + wh.rect[1][1]) / 2]; state.dam = { crest: +c.toFixed(1), lake: +dam.lakeY.toFixed(1), height: dam.H, length: Math.round(dam.x1 - dam.x0) };
}
// ---- Rook's Stair (M2 part four): a stepped pit of grey stone cut into the hill, its benches at the heights its second
// sheet gives (the upper bench +8 m, the middle +4, the working floor 0, the sump shelf -2). The atlas calls it about
// 40 m deep: the face behind the Hanging Shed climbs to 40 m above the working floor at the pit's north-east corner, and
// falls to the upper bench's height along the west and the south opens on the bottom's way out (new: the rim's heights).
function rooksPrep(L) { if (!L.heights) return; const A = L.areas.find((a) => a.z === 'A'), rock = L.areas.find((a) => a.k === 'rock' && a.poly), mid = [(A.rect[0][0] + A.rect[1][0]) / 2, (A.rect[0][1] + A.rect[1][1]) / 2];
  const xs = rock.poly.map((q) => q[0]), zs = rock.poly.map((q) => q[1]); L.pit = { y0: upLow0(L.at[0] + mid[0], L.at[1] + mid[1]) - L.heights.A, h: L.heights, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], rock: rock.poly };
  const F = L.areas.find((a) => a.z === 'F'); if (F) L.sump = { poly: F.poly, level: L.pit.y0 + L.heights.F + 0.4 }; }
function rooksLevel(L, lx, lz) { const P = L.pit, H = P.h, [x0, z0, x1, z1] = P.box, A = (z) => L.areas.find((a) => a.z === z), inn = (z, m = 0) => { const a = A(z); return a && inA(a, lx, lz, m); };
  const zC0 = A('C').poly[0][1], zG0 = A('G').poly[0][1], zG1 = A('G').poly[2][1];
  if (inPoly(lx, lz, P.rock) || inn('A') || inn('J') || inn('H')) {
    if (inn('F')) { const e = Math.min(...A('F').poly.map((q, i, a) => { const b = a[(i + 1) % a.length], dx = b[0] - q[0], dz = b[1] - q[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((lx - q[0]) * dx + (lz - q[1]) * dz) / l2)); return Math.hypot(lx - q[0] - dx * t, lz - q[1] - dz * t); })); return H.F - (e > 1.6 ? 2.2 : 0); }      // the sump: a shallow margin, then cold black water
    if (inn('B')) { const b = A('B').rect; return H.A + (H.C - H.A) * Math.max(0, Math.min(1, (lz - b[0][1]) / (b[1][1] - b[0][1]))); }      // the service cut, going down from the gate to the middle bench
    if (inn('D')) { const d = A('D').poly, za = d[0][1], zb = d[2][1]; return H.C + (H.G - H.C) * Math.max(0, Math.min(1, (lz - za) / (zb - za))) + noise(lx * 6, lz * 6) * 0.25; }      // the scree ramp
    if (inn('I')) return H.G + 1.5;
    if (inn('A') || lz < zC0 - 0.6) return H.A;
    if (lz < zG0 - 5) return H.C;
    if (lz < zG0 - 0.5) return H.C + (H.G - H.C) * Math.max(0, Math.min(1, (lz - (zG0 - 5)) / 1.2));      // the face below the middle bench's cracked outer edge
    return H.G; }
  const ex = Math.max(x0 - lx, lx - x1, 0), ez = Math.max(z0 - lz, lz - z1, 0), d = Math.hypot(ex, ez); if (d > 60) return null;
  let rim = H.A; if (lx > x1) rim = H.A + 32 * smooth01((zG1 - lz) / (zG1 - z0)); else if (lz > z1) rim = H.G; else if (lz < z0 && lx > (x0 + x1) / 2) rim = H.A + 32 * smooth01((lx - (x0 + x1) / 2) / ((x1 - x0) / 2)) * smooth01(1 - ez / 30);
  const w = smooth01(1 - (d - 2) / 26); return { rim: rim + noise(lx * 3, lz * 3) * 0.6 * Math.min(1, d / 4), w }; }
// ---- Halwen House's service works under the yard (sheet 2): down the stair under the water inspection point (Q), up it again (E)
let under = null;
function underFloor(x, z) { const U = under; if (!U) return null; const lx = x - U.ox, lz = z - U.oz, y = U.yAt ? U.yAt(lx, lz) : U.y; for (const r of U.walk) if (inR(lx, lz, r)) return y + (r.dy || 0); return null; }
function underClimb(dir) { const U = under; if (!U || !U.built) return false; const lead = party[0], lx = lead.pos.x - U.ox, lz = lead.pos.z - U.oz;
  const go = (cur, x, z, line) => { U.cur = cur; party.forEach((f, i) => { f.pos.set(x - i * 0.6, 0, z + (i % 2) * 0.4); f.to = null; f.update(0); }); trail.length = 0; route = null; camAt.set(x, 0, z); state.room = null; underShow(); say(line); return true; };
  if (U.ways) { for (const w of U.ways) { if (U.cur === 0 && Math.hypot(lx - w.at[0], lz - w.at[1]) < 2.8) { if (dir > 0) return false; return go(1, U.ox + w.foot[0], U.oz + w.foot[1], U.line[0]); }      // several grates, each its own way down (Coldbarrow's drains)
      if (U.cur === 1 && Math.hypot(lx - w.foot[0], lz - w.foot[1]) < 3) { if (dir < 0) { say('The rungs go up to the grate.'); return true; } return go(0, U.ox + w.at[0] + 1.8, U.oz + w.at[1] + 1.2, U.line[1]); } } return false; }
  if (U.cur === 0 && Math.hypot(lx, lz) < 2.8) { if (dir > 0) return false; return go(1, U.ox + U.foot[0], U.oz + U.foot[1], 'Down the stair under the water inspection point. The service passage, low, beside the feeder channel.'); }
  if (U.cur === 1 && Math.hypot(lx - U.foot[0], lz - U.foot[1]) < 3) { if (dir < 0) { say('The stair goes up to the service yard.'); return true; } return go(0, U.ox + 0.6, U.oz + 2.2, 'Up into the service yard.'); }
  return false; }
function underShow() { const U = under, down = U.cur === 1; for (const p of party) { BANK_KEEP.add(p.mesh); BANK_KEEP.add(p.shadow); } BANK_KEEP.add(lamp); BANK_KEEP.add(moths); BANK_KEEP.add(hemi); BANK_KEEP.add(U.group);
  if (down) { U.hidden = root.children.filter((o) => o.visible && !BANK_KEEP.has(o) && !o.isDirectionalLight); for (const o of U.hidden) o.visible = false; } else if (U.hidden) { for (const o of U.hidden) o.visible = true; U.hidden = null; }
  U.group.visible = down; }
function underView() { const U = under; if (!U || U.cur !== 1) return; scene.fog.color.set(0x0c0b0a); scene.fog.density = 0.03; state.indoors = true; }
function underRoomAt(x, z) { const U = under; if (!U || U.cur !== 1) return null; const lx = x - U.ox, lz = z - U.oz, a = U.areas.filter((q) => q.room && q.rect && inR(lx, lz, q.rect, 0.8))[0]; return { b: U, id: a ? a.room : null, inside: true }; }
let COUNTRY = 'fen';
const FEN = /^z(3|4|4b)$/;
const upLow = (x, z) => damBlend(x, z, upLow0(x, z) + galOff(x, z));
const ZRISE = { z1: [56, 70] };      // where an upland zone's ground starts at its foot and how far it climbs to its head: the Bell Road from 4 m rising 52 (sitting 62); the highland edge from Coldbarrow's 56 m rising 70 to the rim's foot (new: the lore gives no heights, only that the upper road is two days of climbing)
// V1 (sitting 102): the upland's broad lie from the lie of the land (data/relief/<zone>.json through relief.js), sampled once on a
// 12 m grid over the country and softened over about 50 m; the country still lays its own ways, places, walls and water on it, and
// its own small swells (upHigh). ?oldground keeps the old straight fall from the zone's head to its foot.
let RLF = null, riv = null, RIVERS = null, rivers = null, TOWN = null;
async function loadRelief(zone) { if (!window.RELIEF || /[?&]oldground\b/.test(location.search)) return null; for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'relief/' + zone + '.json'); if (r.ok) { const d = await r.json(); return { d, C: window.RELIEF.compile(Object.assign({ id: zone, places: d.places, routes: d.routes }, d.design)) }; } } catch (e) { /* the next */ } } return null; }
function reliefGrid(rl) { const S = 12, M = 160, x0 = R.bounds.x[0] - M, z0 = R.bounds.y[0] - M, nx = Math.ceil((R.bounds.x[1] + M - x0) / S) + 1, nz = Math.ceil((R.bounds.y[1] + M - z0) / S) + 1, W = rl.d.frame.w, Hh = rl.d.frame.h;
  let g = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = rl.C.height(Math.max(0, Math.min(W, x0 + i * S)), Math.max(0, Math.min(Hh, z0 + j * S)));
  for (let pass = 0; pass < 2; pass++) { const h = new Float32Array(g.length), v = new Float32Array(g.length), r = 2;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const q = Math.max(0, Math.min(nx - 1, i + k)); s += g[j * nx + q]; n++; } h[j * nx + i] = s / n; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const q = Math.max(0, Math.min(nz - 1, j + k)); s += h[q * nx + i]; n++; } v[j * nx + i] = s / n; } g = v; }
  return { S, x0, z0, nx, nz, g }; }
const reliefAt = (x, z) => { const G = RLF.grid, fx = Math.max(0, Math.min(G.nx - 1.001, (x - G.x0) / G.S)), fz = Math.max(0, Math.min(G.nz - 1.001, (z - G.z0) / G.S)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j, g = G.g, n = G.nx;
  return (g[j * n + i] * (1 - u) + g[j * n + i + 1] * u) * (1 - w) + (g[(j + 1) * n + i] * (1 - u) + g[(j + 1) * n + i + 1] * u) * w; };
// V1 in the fen: the design's Causeway bank (3.4 m) is the fen's own datum, so the water, the Causeway and everything at or below it
// keep the levels every beat was built on; ground the design puts higher rises with it, by a soft knee, and dries as it climbs (new).
const LIFT0 = 3.4;
// Where the atlas keeps water on ground the design raises, the fen's level is kept: the Long Stable's piers "going off into the reeds to
// the north-west", "open ground near water" (atlas, Act One), joined to Withy Bottom's wet (new: the arm's line and width).
const FEN_LOW = { z3: [['z3-13', 'z3-8', 42, 40]] };
let fenLow = null;
const lowK = (x, z) => { if (!fenLow) { fenLow = []; for (const [a, b, r, past] of FEN_LOW[R.zone] || []) { const A = R.places.find((p) => p.id === a), B = R.places.find((p) => p.id === b); if (!A || !B) continue; const dx = B.at[0] - A.at[0], dz = B.at[1] - A.at[1], l = Math.hypot(dx, dz); fenLow.push({ ax: A.at[0], az: A.at[1], ux: dx / l, uz: dz / l, l: l + past, r }); } }
  let k = 1; for (const q of fenLow) { const t = Math.max(0, Math.min(q.l, (x - q.ax) * q.ux + (z - q.az) * q.uz)), d = Math.hypot(x - q.ax - q.ux * t, z - q.az - q.uz * t), u = Math.max(0, Math.min(1, (d - q.r) / 45)); k = Math.min(k, u * u * (3 - 2 * u)); } return k; };
const fenLiftF = (x, z) => { if (COUNTRY !== 'fen' || !RLF || !RLF.grid) return 0; const d = reliefAt(x, z) - LIFT0; return d <= 0 ? 0 : d * d / (d + 1.2) * lowK(x, z); };
const landLift = (L) => { if (L.lift === undefined) { const [[x0, z0], [x1, z1]] = L.bounds; L.lift = fenLiftF(L.at[0] + (x0 + x1) / 2, L.at[1] + (z0 + z1) / 2); } return L.lift; };
function fenLift(x, z) { if (COUNTRY !== 'fen' || !RLF || !RLF.grid) return 0; const f = fenLiftF(x, z), la = lands.length ? landAt(x, z, 30) : null; if (!la) return f; const { L, lx, lz } = la, [[x0, z0], [x1, z1]] = L.bounds, d = Math.hypot(Math.max(0, x0 - lx, lx - x1), Math.max(0, z0 - lz, lz - z1)), k = Math.max(0, Math.min(1, 1 - (d - 4) / 26)); return f + (landLift(L) - f) * k; }
const upLow0 = (x, z) => RLF && RLF.grid ? reliefAt(x, z) + 3.5 * noise(x * 1.3 + 50, z * 1.3) : (ZRISE[R.zone] || [4, 52])[0] + (1 - z / (R.bounds.y[1] || 1)) * (ZRISE[R.zone] || [4, 52])[1] + 9 * (noise(x * 0.35 + 211, z * 0.35 - 97) + 1) / 2 + 3.5 * noise(x * 1.3 + 50, z * 1.3);
const upHigh = (x, z) => upLow(x, z) + 4.5 * noise(x * 2.6 - 300, z * 2.6 + 140) + 1.2 * noise(x * 7 + 13, z * 7 - 7) + 0.25 * noise(x * 23, z * 19);
function upland(x, z) { const gg = gal ? galAt(x, z) : null; if (gg && gg.in && Math.abs(gg.d) < 4.75) return upLow(gg.qx, gg.qz) + 0.04;
  if (dam) { const lx = x - dam.ox, lz = z - dam.oz; if (lx > dam.x0 - 12 && lx < dam.x1 + 12 && (lz < dam.z0 - 2.4 || lz > dam.z1 + 0.4) && lz > dam.lake[0][1] - 30 && lz < dam.z1 + 240) return upLow(x, z) + 0.6 * noise(x * 5 + 13, z * 5 - 7); }      // the lake's bed and the valley below the dam keep their own fall, right up to the wall
  const w = nearWay(x, z), half = w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2, on = upLow(w.qx, w.qz);
  if (w.d <= half + 0.3) return riv ? riv.ford(x, z, on + (w.kind === 'road' ? 0.22 : 0.06)) : on + (w.kind === 'road' ? 0.22 : 0.06); const t = Math.min(1, (w.d - half - 0.3) / 16), k = t * t * (3 - 2 * t), h = on * (1 - k) + (upHigh(x, z) - hollowDip(x, z)) * k; return riv ? riv.ford(x, z, riv.cut(x, z, h, w)) : h; }
// what stands in the upland, by rule and from the Bell Road's own lines: drystone walls on both sides of the road,
// broken at every way that joins it, at every place beside it and every so often for a gate long gone, with field walls
// running off up the slopes; sheep-turf tussocks and grey boulders; birch only where a place's own sheet names birch
// (the drove road, the lower track's turning, the lodge in the birch), bare for the winter. New: every count, size and
// spacing, the gaps, the field walls' lines.
// the chapel towers of the carrying line, drawn for each "… tower" place: a square stone tower standing above the road
// on its rise, roofless, its bell-frame showing against the sky, with the roofless chapel against its foot. Which bells
// hang is the lore's count laid on by rule (new): four are still in their frames, wrapped (the eighth, seventh and sixth
// here, and Edrin's at the fifth, whose frame stands in his yard); the fourth's lies broken in its yard as its sheet
// says; the third's and second's are gone. The seventh is rung only from the foot, with a long rope, as its sheet says.
// New: every size, the chapels' plan, the offset from the road.
const TOWER_BELL = { eighth: 'hung', seventh: 'hung', sixth: 'hung', fourth: 'broken', third: 'gone', second: 'gone' };
// The Halwen Stones (z2-37; the atlas and site-z2-37-1): new-cut boundary stones along the road, the Halwen mark on each,
// "Possession has been resumed" chalked on every one in one hand, one knocked over. The mark's design is O41's (halwenMark,
// below), cut in each stone's panel; the chalk is drawn as a hand's
// strokes, not letters. New: seven stones, 6 m apart on the verge of the place's side, their size and colour, which one
// lies on its face.
let halwenStones = null;
// The Halwen mark (O41): an open hand, palm out, holding three ears of grain upright, cut as plain lines a mason can cut
// in an afternoon. 'cut' draws it as grooves in a pale face (the new boundary stones); 'relief' as a raised carving
// (the house emblem over the inner doorway), with 'chipped' for its fingers chipped away (lore/halwen-house.md). The
// proportions, the spread of the fingers and how the stalks pass the thumb are new.
function halwenMark(size, how) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), k = size / 128;
  if (how.bg) { g.fillStyle = how.bg; g.fillRect(0, 0, size, size); let q = 41; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900 * k * k; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,36,30,0.10)' : 'rgba(255,250,236,0.10)'; g.fillRect(r() * size, r() * size, 1 + r() * 2 * k, 1); } }
  const path = () => { const P = []; const L = (pts) => P.push(pts.map(([x, y]) => [x * k, y * k]));
    const cap = (bx, by, tx, ty, w) => { const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy * w / 2, ny = ux * w / 2, o = [[bx + nx, by + ny], [tx + nx, ty + ny]]; for (let a = 1; a < 8; a++) { const t = Math.PI * a / 8, c = Math.cos(t), sn = Math.sin(t); o.push([tx + nx * c + ux * w / 2 * sn, ty + ny * c + uy * w / 2 * sn]); } o.push([tx - nx, ty - ny], [bx - nx, by - ny]); L(o); };      // a finger: two sides and a rounded tip, open at its root
    const F = how.chipped ? [[44, 66, 43, 58], [54, 62, 54, 54], [64, 60, 64, 52], [74, 62, 75, 54]] : [[44, 66, 40, 42], [54, 62, 52, 30], [64, 60, 64, 24], [74, 62, 77, 32]];      // four fingers upright, a little spread (or chipped back to their roots)
    for (const [bx, by, tx, ty] of F) cap(bx, by, tx, ty, 9);
    if (how.chipped) for (const [, , tx, ty] of F) L([[tx - 4.5, ty + 1], [tx - 1.5, ty - 1.5], [tx + 1, ty + 1], [tx + 4.5, ty - 1]]);      // the broken ends, ragged
    cap(82, 88, how.chipped ? 88 : 100, how.chipped ? 80 : 66, 10);      // the thumb out to the side
    L([[39.5, 66], [42, 92], [48, 106], [50, 120]]); L([[79, 64], [80, 80]]); L([[86, 92], [82, 104], [78, 120]]);      // the palm's sides down to the wrist
    L([[50, 120], [78, 120]]); L([[48, 84], [70, 80]]); L([[60, 100], [72, 94]]);      // the wrist, the creases of the palm
    for (const [x0, y0, x1, y1] of [[49, 44, 40, 10], [59, 34, 64, 4], [70, 36, 86, 10]]) { L([[x0, y0], [x1, y1]]);      // three stalks held up between the fingers, their ears above the hand
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; for (let j = 0; j < 4; j++) { const cx = x1 - ux * (3 + j * 5), cy = y1 - uy * (3 + j * 5); L([[cx - uy * 5 + ux * 4, cy + ux * 5 + uy * 4], [cx, cy], [cx + uy * 5 + ux * 4, cy - ux * 5 + uy * 4]]); } }
    return P; };
  const draw = (col, w, dx, dy) => { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.lineJoin = 'round'; for (const pts of path()) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx * k, y + dy * k) : g.moveTo(x + dx * k, y + dy * k))); g.stroke(); } };
  if (how.cut) { draw('rgba(255,252,240,0.55)', 4.5, 1.2, 1.2); draw(how.cut, 4, 0, 0); draw('rgba(0,0,0,0.35)', 1.4, -0.6, -0.6); }      // a groove: lit on its lower lip, dark in its throat
  else { draw('rgba(20,16,12,0.55)', 7, 2, 2.5); draw(how.relief, 6, 0, 0); draw('rgba(255,248,230,0.35)', 2, -1, -1);      // raised: its shadow, its face, the light on its upper edge
    if (how.chipped) { g.fillStyle = 'rgba(236,228,210,0.8)'; for (const [x, y] of [[43, 50], [54, 46], [64, 44], [75, 46], [90, 74]]) { g.beginPath(); g.ellipse(x * k, y * k, 4.5 * k, 3 * k, 0.3, 0, 6.283); g.fill(); } } }      // the fresh pale stone where each finger was struck off
  return c; }
// Z1's frost line (z1-49): "a line across the slope where the frost simply stops". The frost lies on the side away from the warm ground and
// stops dead at the line; past it the turf is green and bare (new: the warm side, taken by rule as the side facing the middle of Z1's warm
// places; the line's length, the frost's reach and its look)
function buildFrostLine() { const p = R.places.find((q) => q.id === 'z1-49'); if (!p) return;
  const warm = R.places.filter((q) => q.id !== p.id && /warm|vent|steam|boil/i.test(q.name)), cx = warm.reduce((s, q) => s + q.at[0], 0) / warm.length, cz = warm.reduce((s, q) => s + q.at[1], 0) / warm.length;
  const dl = Math.hypot(cx - p.at[0], cz - p.at[1]) || 1, wx = (cx - p.at[0]) / dl, wz = (cz - p.at[1]) / dl, tx = -wz, tz = wx, half = 70, reach = 32;
  let q = 4909; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, list = [];
  for (let i = 0; i < 2600; i++) { const s = (r() * 2 - 1) * half, d = Math.pow(r(), 1.6) * reach * (1 - Math.abs(s) / half * 0.6), x = p.at[0] + tx * s - wx * (d + 0.05), z = p.at[1] + tz * s - wz * (d + 0.05); list.push([x, height(x, z) + 0.03, z, 0.5 + r() * 1.3, r() * 3]); }
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'); for (let i = 0; i < 700; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 30, x = 32 + Math.cos(a) * rr, y = 32 + Math.sin(a) * rr; g.fillStyle = `rgba(${228 + Math.floor(r() * 24)},${234 + Math.floor(r() * 18)},244,${(0.25 + r() * 0.5) * (1 - rr / 32)})`; g.fillRect(x, y, 1 + (r() < 0.2 ? 1 : 0), 1); } }      // rime, speckled, thinning to its edge
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: tex(cv), transparent: true, depthWrite: false, color: 0xf2f4f6 }), list.length), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  list.forEach(([x, y, z, s, ry], i) => { e.set(-Math.PI / 2, 0, ry); qq.setFromEuler(e); v.set(x, y, z); sc.set(s, s, 1); m4.compose(v, qq, sc); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im);
  const n = 40, green = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0x4f6a3a, transparent: true, opacity: 0.35, depthWrite: false }), n);      // the warm side's turf a shade greener, starting at the line
  for (let i = 0; i < n; i++) { const s = -half + (i + 0.5) * 2 * half / n, x = p.at[0] + tx * s + wx * 4, z = p.at[1] + tz * s + wz * 4; e.set(-Math.PI / 2, 0, Math.atan2(tz, tx)); qq.setFromEuler(e); v.set(x, height(x, z) + 0.02, z); sc.set(2 * half / n + 0.2, 8, 1); m4.compose(v, qq, sc); green.setMatrixAt(i, m4); } green.frustumCulled = false; root.add(green);
  state.frostLine = { at: p.at, warmToward: [+wx.toFixed(2), +wz.toFixed(2)], patches: list.length }; }
// Three Z1 places the map rulings settle (O41), each built here from its own plan and the zone sheet's place:
//  - the Listeners' Cairn (z1-22): a waist-high pile beside the way that crosses its plan's ground, its top stone bound in grey
//    felt, the felt left under it (site-z1-22-1). New: which side of the way and how far off it (2.6 m), the stones' count and size.
//  - the Charter Stones (z1-59): nine squared gritstone posts a man's height tall, north and south about 200 m apart, over a mile;
//    a pick cut on each uphill face and a crown on each downhill face, black slag at each foot, orange lichen; the fourth pushed over
//    with its pit open (slag and a wedge); the ninth with no crown, its downhill face dressed flat. New: the line's place is set so the
//    fourth lies by the Charter's Heirs at their fallen post (z1-67) and the track from the Dropping Place meets the line there, so the
//    sheet's first post stands 600 m south of it (the sheet is not to scale along the line); the posts' size and the cuts' look.
//  - the Tower That Never Rang (z1-61): drawn at 1 m a square, turned so the sheet's masons' track comes in along the zone's track
//    from Quarry-troll ground: the low-walled yard with the hard lime pit, the banker stone and the heap of unused blocks; the waiting
//    bell on the turf under a rotten canvas; the stump, four walls to twice a man's height with the door arch turned and the stair
//    begun, nine steps that end in sky; oak scaffold poles in their sockets; the ladder; two blocks left on the track. New: the
//    turn, wall thickness, the arch's width, the stair's run, the bell's size. Its knoll waits for the ground pass (V1).
let z1Ruled = null; const RULED_BUILT = new Set(['z1-22', 'z1-59', 'z1-61']);      // built by buildZ1Ruled, so no door frame stands for them
function buildZ1Ruled() { z1Ruled = {}; const rnd = makeRng(2261), L2 = (c) => new THREE.MeshLambertMaterial({ color: c }), G = new THREE.Group(); root.add(G);
  const put = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
  const fieldM = L2(0x8a867c), feltM = L2(0x8d8a84), gritM = new THREE.MeshLambertMaterial({ map: tex(ashlarCanvas(), 1, 2), color: 0x9a968a }), slagM = L2(0x1c1a1a), lichM = L2(0xc8782e), paleM = new THREE.MeshLambertMaterial({ map: tex(ashlarCanvas(), 2, 1), color: 0xd8d2c2 }), oakM = L2(0x7e7870), limeM = L2(0xe6e2d6), bronzeM = L2(0x5e8a6e), canvasM = L2(0x8a7e62);
  // the Listeners' Cairn
  { const p = R.places.find((q) => q.id === 'z1-22'); if (p) { const w = nearWay(p.at[0], p.at[1]), dx = p.at[0] - w.qx, dz = p.at[1] - w.qz, l = Math.hypot(dx, dz) || 1, half = w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2, cx = w.qx + dx / l * (half + 2.6), cz = w.qz + dz / l * (half + 2.6), y = height(cx, cz);
    let k = 0; for (let row = 0; row < 4; row++) { const n = [8, 6, 4, 1][row], rr = [0.75, 0.55, 0.32, 0][row]; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + row, sz = 0.34 - row * 0.04 + rnd() * 0.1, st = put(new THREE.DodecahedronGeometry(sz, 0), fieldM, cx + Math.cos(a) * rr, y + 0.14 + row * 0.24, cz + Math.sin(a) * rr, rnd() * 3); st.scale.set(1.2, 0.75, 1); st.rotation.x = rnd(); k++; } }
    const top = put(new THREE.SphereGeometry(0.26, 12, 8), feltM, cx, y + 1.0, cz); top.scale.set(1.15, 0.8, 1); for (const a of [0.3, 1.9]) { const b = put(new THREE.TorusGeometry(0.235, 0.018, 5, 16), L2(0x5a5650), cx, y + 1.0, cz, a); b.rotation.x = Math.PI / 2 * 0.9; }      // the top stone bound in felt, tied round twice
    const fb = put(new THREE.BoxGeometry(0.5, 0.08, 0.32), feltM, cx + dx / l * 0.95, y + 0.06, cz + dz / l * 0.95, Math.atan2(dx, dz)); fb.rotation.z = 0.05;      // the felt, folded, under the cairn's edge
    solid.push({ ax: cx, az: cz, bx: cx, bz: cz, r: 0.9 }); z1Ruled.cairn = { at: [+cx.toFixed(1), +cz.toFixed(1)], stones: k, off: +(Math.hypot(cx - w.qx, cz - w.qz)).toFixed(1), way: w.kind }; } }
  // the Charter Stones
  { const p = R.places.find((q) => q.id === 'z1-59'), h = R.places.find((q) => q.id === 'z1-67'); if (p) { const fx = (p.at[0] + (h ? h.at[0] : p.at[0])) / 2, fz = h ? h.at[1] - 6 : p.at[1], posts = [];
    const cutTex = (what) => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.drawImage(ashlarCanvas(), 0, 0, 64, 64); g.drawImage(ashlarCanvas(), 0, 64, 64, 64); g.fillStyle = 'rgba(150,146,134,0.55)'; g.fillRect(0, 0, 64, 128);
      g.strokeStyle = '#2e2b26'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
      if (what === 'pick') { g.moveTo(14, 30); g.quadraticCurveTo(32, 16, 50, 30); g.moveTo(32, 22); g.lineTo(32, 66); }      // a pick: the head's curve, the shaft
      else if (what === 'crown') { g.moveTo(14, 50); g.lineTo(50, 50); g.moveTo(14, 50); g.lineTo(14, 34); g.lineTo(23, 42); g.lineTo(32, 28); g.lineTo(41, 42); g.lineTo(50, 34); g.lineTo(50, 50); }      // a crown: a band and three points
      g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(200,120,46,0.75)'; g.beginPath(); g.arc(6 + rnd() * 52, 70 + rnd() * 54, 2 + rnd() * 4, 0, 6.283); g.fill(); }      // orange lichen low on the face
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t }); };
    const pickM = cutTex('pick'), crownM = cutTex('crown'), flatM = cutTex('flat');
    for (let k = 1; k <= 9; k++) { const x = fx + (rnd() - 0.5) * 3, z = fz + (4 - k) * 200, y = height(x, z), up = height(x, z - 6) > height(x, z + 6) ? -1 : 1;      // the first post south, the line running north; uphill read off the ground at each post
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, sl = put(new THREE.DodecahedronGeometry(0.16 + rnd() * 0.08, 0), slagM, x + Math.cos(a) * 0.55, y + 0.04, z + Math.sin(a) * 0.55, rnd() * 3); sl.scale.y = 0.5; }      // black slag at its foot
      if (k === 4) { const pit = put(new THREE.CircleGeometry(0.7, 14), L2(0x141210), x, y + 0.03, z); pit.rotation.x = -Math.PI / 2; put(new THREE.BoxGeometry(0.1, 0.18, 0.4), L2(0x5a4e40), x + 0.2, y + 0.08, z - 0.1, 0.6);      // the open pit: slag and a wedge
        const lay = new THREE.Group(); lay.position.set(x + 1.6, y + 0.24, z + 0.4); lay.rotation.set(0, 0.35, Math.PI / 2); G.add(lay); const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.85, 0.46), [gritM, gritM, gritM, gritM, up < 0 ? crownM : pickM, up < 0 ? pickM : crownM]); lay.add(body);      // the fourth, pushed over, lying by it
        solid.push({ ax: x + 1.6, az: z - 0.5, bx: x + 1.6, bz: z + 1.3, r: 0.3 }); posts.push([+x.toFixed(1), +z.toFixed(1), 'pushed over']); continue; }
      const faces = [gritM, gritM, gritM, gritM, up > 0 ? pickM : (k === 9 ? flatM : crownM), up > 0 ? (k === 9 ? flatM : crownM) : pickM];      // +z face, -z face: the pick on the uphill face, the crown downhill (the ninth dressed flat)
      put(new THREE.BoxGeometry(0.46, 1.85, 0.46), faces, x, y + 0.9, z); solid.push({ ax: x, az: z, bx: x, bz: z, r: 0.35 }); if (k === 1) { put(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 14), L2(0x6a6e72), x, y + 1.835, z); const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cg = cv.getContext('2d'); cg.fillStyle = '#767a7e'; cg.fillRect(0, 0, 64, 64); cg.strokeStyle = '#3e4246'; cg.lineWidth = 4; cg.beginPath(); cg.moveTo(16, 42); cg.lineTo(48, 42); cg.lineTo(48, 26); cg.lineTo(40, 34); cg.lineTo(32, 20); cg.lineTo(24, 34); cg.lineTo(16, 26); cg.closePath(); cg.stroke(); const sm = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14), new THREE.MeshLambertMaterial({ map: sharp(cv) })); sm.rotation.x = -Math.PI / 2; sm.position.set(x, y + 1.849, z); G.add(sm); }      /* sitting 111: the first post's lead seal, let into its top and stamped with the Crown's mark (site-z1-59-1) */ posts.push([+x.toFixed(1), +z.toFixed(1), k === 9 ? 'no crown' : 'pick and crown']); }
    z1Ruled.charter = { posts, apart: 200, fourthBy: h ? h.id : null }; } }
  // the Tower That Never Rang
  { const p = R.places.find((q) => q.id === 'z1-61'), tr = R.routes.find((r) => r.kind !== 'listen' && Math.hypot(r.pts[r.pts.length - 1][0] - (p ? p.at[0] : 0), r.pts[r.pts.length - 1][1] - (p ? p.at[1] : 0)) < 2); if (p && tr) {
    const a = tr.pts[tr.pts.length - 2], b = tr.pts[tr.pts.length - 1], th = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(23 - 28, 21 - 12), cs = Math.cos(th), sn = Math.sin(th);      // the sheet's track end (21,23) at the place, its last stretch along the zone's track
    const W = (q) => { const x = q[0] - 21, z = q[1] - 23; return [p.at[0] + x * cs - z * sn, p.at[1] + x * sn + z * cs]; }, ry = -th, y0 = height(...p.at);
    const wall = (q0, q1, h, t, m) => { const [ax, az] = W(q0), [bx, bz] = W(q1), l = Math.hypot(bx - ax, bz - az), o = put(new THREE.BoxGeometry(l, h, t), m, (ax + bx) / 2, Math.min(height(ax, az), height(bx, bz)) + h / 2, (az + bz) / 2, -Math.atan2(bz - az, bx - ax)); solid.push({ ax, az, bx, bz, r: t / 2 + 0.1 }); return o; };
    const yard = [[21, 9], [42, 9], [42, 25], [21, 25]]; for (let i = 0; i < 4; i++) { const q0 = yard[i], q1 = yard[(i + 1) % 4]; if (i === 3) { wall(q1, [21, 21.5], 0.8, 0.45, fieldM); wall([21, 24.5], q0, 0.8, 0.45, fieldM); continue; } wall(q0, q1, 0.8, 0.45, fieldM); }      // the low yard wall, its gap where the track comes in (new)
    const T = 3.6, th2 = 0.7; wall([33, 11], [40, 11], T, th2, paleM); wall([33, 11], [33, 18], T, th2, paleM); wall([40, 11], [40, 18], T, th2, paleM); wall([37.5, 18], [40, 18], T, th2, paleM); wall([33, 18], [35.2, 18], T, th2, paleM);      // the stump: the door arch in the south wall
    { const [cx, cz] = W([36.35, 18]), y = height(cx, cz); for (let k = 0; k < 9; k++) { const an = Math.PI * (k + 0.5) / 9, o = put(new THREE.BoxGeometry(0.42, 0.34, th2), paleM, cx + Math.cos(an) * 1.15 * Math.cos(th), y + 2.0 + Math.sin(an) * 1.15, cz + Math.cos(an) * 1.15 * Math.sin(th), ry); o.rotation.z = an - Math.PI / 2; } put(new THREE.BoxGeometry(2.3, T - 3.3, th2), paleM, cx, y + 3.3 + (T - 3.3) / 2, cz, ry); }      // the arch turned, and the courses over it
    for (let k = 0; k < 9; k++) { const [x, z] = W([33.9 + k * 0.62, 11.75]); put(new THREE.BoxGeometry(0.62, 0.3 * (k + 1), 0.9), paleM, x, height(x, z) + 0.15 * (k + 1), z, ry); }      // nine steps up the north wall's inside, ending in sky
    for (const q of [[33, 11], [40, 11], [40, 18], [33, 18], [36.5, 11], [40, 14.5]]) { const [x, z] = W(q), y = height(x, z); const pole = put(new THREE.CylinderGeometry(0.09, 0.11, 6.4, 6), oakM, x, y + 3.2, z); pole.rotation.z = (rnd() - 0.5) * 0.06; }      // oak scaffold poles still in their sockets
    { const [x, z] = W([38.5, 16.5]), y = height(x, z), ld = new THREE.Group(); ld.position.set(x, y, z); ld.rotation.y = ry; G.add(ld); for (const o of [-0.25, 0.25]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 3.4, 0.07), oakM); r.position.set(o, 1.6, 0); r.rotation.x = -0.25; ld.add(r); } for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), oakM); r.position.set(0, 0.3 + i * 0.36, 0.08 - i * 0.09); ld.add(r); } }      // the ladder against the wall
    { const [x, z] = W([27, 14]), y = height(x, z); put(new THREE.CylinderGeometry(0.5, 0.78, 1.15, 18, 1, true), bronzeM, x, y + 0.58, z).material.side = THREE.DoubleSide; put(new THREE.TorusGeometry(0.78, 0.06, 6, 18), bronzeM, x, y + 0.03, z).rotation.x = Math.PI / 2; put(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 18), bronzeM, x, y + 1.15, z);      // the waiting bell, standing mouth down on the turf
      const cv = put(new THREE.SphereGeometry(1.0, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), canvasM, x, y + 0.5, z, 0.4); cv.scale.set(1.05, 1.05, 0.95); cv.material.side = THREE.DoubleSide; for (let i = 0; i < 5; i++) { const h2 = put(new THREE.PlaneGeometry(0.4 + rnd() * 0.3, 0.3 + rnd() * 0.2), L2(0x2a261e), x + (rnd() - 0.5) * 1.2, y + 0.9 + rnd() * 0.4, z + (rnd() - 0.5) * 1.2, rnd() * 3); h2.rotation.x = -1.2; }      // under its rotten canvas, holed
      solid.push({ ax: x, az: z, bx: x, bz: z, r: 0.95 }); }
    { const [x, z] = W([24, 11]), y = height(x, z); put(new THREE.BoxGeometry(1.0, 0.75, 0.7), paleM, x, y + 0.38, z, ry); solid.push({ ax: x, az: z, bx: x, bz: z, r: 0.55 }); }      // the banker stone
    { const [x, z] = W([29, 21]), y = height(x, z), lp = put(new THREE.CircleGeometry(1.4, 16), limeM, x, y + 0.04, z); lp.rotation.x = -Math.PI / 2; }      // the lime pit gone hard (where, is new)
    for (let i = 0; i < 9; i++) { const [x, z] = W([24 + (i % 3) * 0.95, 19.5 + Math.floor(i / 3) * 0.75]), y = height(x, z); put(new THREE.BoxGeometry(0.85, 0.42, 0.6), paleM, x, y + 0.21 + (i % 4 === 3 ? 0.42 : 0), z, ry + (rnd() - 0.5) * 0.2); }      // a heap of unused blocks (where, is new)
    for (const q of [[14.6, 26.2], [15.7, 25.6]]) { const [x, z] = W(q), y = height(x, z); put(new THREE.BoxGeometry(0.85, 0.42, 0.6), paleM, x, y + 0.21, z, ry + rnd() * 0.6); }      // two blocks left on the track where the team stopped
    { const pts = [[0, 33], [12, 28], [21, 23]].map(W); for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az); for (let s2 = 0; s2 < l; s2 += 1.5) { const x = ax + (bx - ax) * s2 / l, z = az + (bz - az) * s2 / l, o = put(new THREE.PlaneGeometry(2.0, 1.6), L2(0x5e6a44), x, height(x, z) + 0.05, z); o.rotation.x = -Math.PI / 2; o.rotation.z = -Math.atan2(bz - az, bx - ax); } } }      // the sledge-way of worn turf
    z1Ruled.tower = { at: p.at, turn: +(th * 180 / Math.PI).toFixed(0), y0: +y0.toFixed(1) }; } }
  state.z1Ruled = z1Ruled; }
// ---- sitting 113: the Bell Road's five small sites (atlas 10-zones, "new small sites", and their plans and sheets), drawn in
// the country where until now only a door frame stood for each. The Wether Bield: a curved dry-stone windbreak open to the
// south, a flock's bones lying close in its lee, a bell-wether's collar with no bell. The Lime Fall: the broken wagon, its
// split sacks, the road white for a hundred paces, the scrapings. The Moth Barn: stone walls under a sound roof, the beams grey
// with ash-moths, the door to the road. The Carriers' Pit: the pit white with lime, the board of names over it, the spring's lime
// heaped by it. The Last Coach: a coach on its side in a rock cutting, its doors stood up round a hearth of road stones, its
// horses' bones by the shafts, the timetable pinned inside. New: every size, shape, count and place, the names and the hours.
const BELL_SITES = ['z2-5', 'z2-9', 'z2-19', 'z2-25', 'z2-31'];
for (const id of [...BELL_SITES, 'z2-21', 'z2-37', 'z2-4', 'z2-8', 'z2-17', 'z2-26', 'z2-32', 'z2-38', 'z1-24', 'z1-23', 'z3-35', 'z3-37', 'z3-42', 'z3-48']) RULED_BUILT.add(id);      // drawn by their own builders: no door frame beside them (sitting 113)
let bellSites = null;
function buildBellSites() { bellSites = {}; const G = new THREE.Group(); root.add(G); const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const put = (geo, m, x, y, z, ry = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz); G.add(o); return o; }, bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const frame = (id) => { const p = R.places.find((q) => q.id === id); if (!p) return null; let sg = null, bd = 1e9; for (const q of segs) { const dx = q.bx - q.ax, dz = q.bz - q.az, t = Math.max(0, Math.min(1, ((p.at[0] - q.ax) * dx + (p.at[1] - q.az) * dz) / q.L2)), d = Math.hypot(p.at[0] - q.ax - t * dx, p.at[1] - q.az - t * dz); if (d < bd) { bd = d; sg = { q, t }; } }
    const { q, t } = sg, L = Math.sqrt(q.L2), tx = (q.bx - q.ax) / L, tz = (q.bz - q.az) / L, cx = q.ax + (q.bx - q.ax) * t, cz = q.az + (q.bz - q.az) * t, side = ((p.at[0] - cx) * -tz + (p.at[1] - cz) * tx) >= 0 ? 1 : -1, nx = -tz * side, nz = tx * side, half = (q.kind === 'road' ? ROAD_W : TRACK_W) / 2;
    return { p, cx, cz, tx, tz, nx, nz, half, at: (a, o) => [cx + tx * a + nx * o, cz + tz * a + nz * o], ry: Math.atan2(tx, tz) }; };      // a frame on the way: a along it, o out to the place's side
  const stoneM = M(0x8f8a80), dryM = [0xc8c2b4, 0xb0aa9c, 0xd6d0c2, 0x9e988a].map((c) => new THREE.MeshLambertMaterial({ map: tex(rubbleTile(), 0.35, 0.3), color: c })), boneM = M(0xd8d2c2), limeM = M(0xe8e4da, { emissive: 0x141412 }), woodM = M(0x5a4838), darkM = M(0x1e1b18), sackM = M(0x8a7e62), H = (x, z) => height(x, z);
  const dry = (A, B, hgt, th, r) => { const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / 0.55)); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = A[0] + dx * f, z = A[1] + dz * f, y0 = H(x, z); for (let k = 0; k < Math.round(hgt / 0.26); k++) { const t2 = th * (0.85 - k * 0.06), s = put(bx(l / n * (0.8 + r() * 0.3), 0.22, t2 * (0.85 + r() * 0.3)), dryM[Math.floor(r() * 4)], x + (r() - 0.5) * 0.1, y0 + 0.12 + k * 0.25, z + (r() - 0.5) * 0.1, -Math.atan2(dz, dx) + (r() - 0.5) * 0.2); s.scale.y = 0.8 + r() * 0.35; s.rotation.z = (r() - 0.5) * 0.1; }      /* each stone its own size, tone and tilt, battered in toward the top */ } solid.push({ ax: A[0], az: A[1], bx: B[0], bz: B[1], r: th / 2 + 0.1 }); };
  // a sheep's bones where it lay: the skull, the long bones, the rack of ribs, the spine in a line
  const sheep = (x, z, a, r) => { const y = H(x, z) + 0.03, ux = Math.cos(a), uz = Math.sin(a); const sk = put(new THREE.SphereGeometry(0.09, 8, 6), boneM, x + ux * 0.55, y + 0.05, z + uz * 0.55); sk.scale.set(1.5, 0.8, 0.9); sk.rotation.y = -a;
    for (let i = 0; i < 7; i++) put(bx(0.06, 0.05, 0.06), boneM, x + ux * (0.35 - i * 0.12), y + 0.02, z + uz * (0.35 - i * 0.12));
    for (let i = 0; i < 6; i++) { const rb = put(new THREE.TorusGeometry(0.13, 0.012, 4, 8, Math.PI), boneM, x + ux * (0.25 - i * 0.07), y + 0.02, z + uz * (0.25 - i * 0.07), -a + Math.PI / 2, Math.PI / 2 + (r() - 0.5) * 0.6); rb.scale.set(1, 0.6 + r() * 0.3, 1); }
    for (let i = 0; i < 4; i++) put(bx(0.025, 0.025, 0.3), boneM, x + (r() - 0.5) * 0.8, y, z + (r() - 0.5) * 0.8, r() * 3); };
  // the Wether Bield
  { const f = frame('z2-5'); if (f) { const r = makeRng(5051), [cx, cz] = f.at(0, f.half + 9), R0 = 6.5; const arc = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.12 + i * 0.76 / 12); arc.push([cx + Math.cos(a) * R0, cz + Math.sin(a) * R0]); }      // open to the south: the wall bows round the north
      for (let i = 1; i < arc.length; i++) dry(arc[i - 1], arc[i], 1.3, 0.7, r); const cap = makeRng(5052); for (let i = 1; i < arc.length; i++) { const [x, z] = arc[i]; put(bx(0.7, 0.16, 0.6), M(0x7a7a5a), x, H(x, z) + 1.42, z, cap() * 3); }
      const lay = []; for (let i = 0; i < 14; i++) { const a = Math.PI * (0.1 + r() * 0.8), d = 1 + r() * 4.2, x = cx + Math.cos(a) * d * 0.9, z = cz - R0 * 0.35 + Math.sin(a) * d * 0.7; sheep(x, z, -Math.PI / 2 + (r() - 0.5) * 0.9, r); lay.push([x, z]); }      // close together in the lee, heads to the wall
      for (let i = 0; i < 20; i++) put(bx(0.18 + r() * 0.2, 0.012, 0.1 + r() * 0.1), M(0xb6ae98), cx + (r() - 0.5) * 8, H(cx, cz) + 0.012, cz - 1 + r() * 4, r() * 3);      // wool gone grey, flat in the grass
      const [kx, kz] = lay[6]; const col = put(new THREE.TorusGeometry(0.16, 0.025, 5, 16), M(0x4a3626), kx + 0.5, H(kx, kz) + 0.03, kz + 0.2, 0, Math.PI / 2); col.scale.set(1.15, 1, 1); put(bx(0.06, 0.01, 0.08), M(0x2e2c2b), kx + 0.5, H(kx, kz) + 0.04, kz + 0.04); put(new THREE.TorusGeometry(0.035, 0.008, 4, 8), M(0x3a3836), kx + 0.5, H(kx, kz) + 0.04, kz - 0.01, 0, Math.PI / 2);      // the collar, its bell-strap and staple empty
      bellSites.bield = { at: [+cx.toFixed(1), +cz.toFixed(1)], sheep: lay.length, collar: [+kx.toFixed(1), +kz.toFixed(1)] }; } }
  // the Lime Fall
  { const f = frame('z2-9'); if (f) { const r = makeRng(5091), n = 30;
      for (let i = 0; i < n; i++) { const a = -36 + i * 2.5 + (r() - 0.5), w = f.half * 2 * (0.7 + r() * 0.35), o = (r() - 0.5) * 0.6, [x, z] = f.at(a, o), s = put(new THREE.PlaneGeometry(w, 2.6 + r()), M(0xe2ddd0, { transparent: true, opacity: 0.55 + r() * 0.3, depthWrite: false }), x, H(x, z) + 0.035, z, f.ry, -Math.PI / 2); s.renderOrder = 2; }      // the road white for a hundred paces
      for (let i = 0; i < 14; i++) { const [x, z] = f.at(-30 + r() * 60, f.half + 0.3 + r() * 1.6); put(new THREE.CircleGeometry(0.4 + r() * 0.6, 10), M(0xd4cfc2), x, H(x, z) + 0.03, z, 0, -Math.PI / 2); }      // and spilt onto the verge
      const [wx, wz] = f.at(-6, f.half + 2.4), y = H(wx, wz), ry = f.ry + 0.25, wag = new THREE.Group(); wag.position.set(wx, y, wz); wag.rotation.set(0, ry, 0.12); G.add(wag);      // the wagon, down on its broken axle
      const wp = (geo, m, x, yy, z, rx = 0, ry2 = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, yy, z); o.rotation.set(rx, ry2, rz); wag.add(o); return o; };
      wp(bx(1.6, 0.1, 3.4), woodM, 0, 0.55, 0); for (const sx of [-0.78, 0.78]) wp(bx(0.08, 0.5, 3.4), woodM, sx, 0.8, 0); wp(bx(1.6, 0.5, 0.08), woodM, 0, 0.8, 1.68); wp(bx(0.1, 0.1, 2.6), woodM, 0.2, 0.5, 2.9, 0, 0.1);      // bed, sides, front board, the shaft
      for (const [sx, sz, up] of [[-0.85, 1.0, 1], [0.85, 1.0, 1], [-0.85, -1.1, 1], [0.85, -1.1, 0]]) { const wh = wp(cyl(0.55, 0.55, 0.1, 14), woodM, up ? sx : sx + 0.5, up ? 0.5 : 0.08, sz, 0, 0, up ? Math.PI / 2 : 0); }      // one rear wheel off, lying flat
      wp(cyl(0.06, 0.06, 0.9, 6), darkM, 0.45, 0.18, -1.1, 0, 0, Math.PI / 2 + 0.3);      // the axle's broken end
      for (let i = 0; i < 6; i++) { const s = wp(new THREE.CapsuleGeometry(0.22, 0.45, 4, 8), sackM, -0.4 + (i % 2) * 0.8, 0.8, -1.2 + Math.floor(i / 2) * 1.0, Math.PI / 2, 0, (r() - 0.5) * 0.4); s.scale.set(1, 1, 0.75); }
      for (let i = 0; i < 4; i++) { const [x, z] = f.at(-4 + i * 0.6, f.half + 0.6 + r() * 0.8); const s = put(new THREE.CapsuleGeometry(0.2, 0.35, 4, 8), sackM, x, H(x, z) + 0.14, z, r() * 3, Math.PI / 2); s.scale.z = 0.55; const sp = put(new THREE.CircleGeometry(0.5, 10), limeM, x + 0.3, H(x, z) + 0.02, z, 0, -Math.PI / 2); }      // split sacks, the lime spilt out of them
      solid.push({ ax: wx - f.tx * 1.7, az: wz - f.tz * 1.7, bx: wx + f.tx * 1.7, bz: wz + f.tz * 1.7, r: 0.9 });
      for (let i = 0; i < 9; i++) { const [x, z] = f.at(6 + i * 3.1 + r(), f.half + 0.4 + r() * 0.6); const sc = put(new THREE.CircleGeometry(0.28 + r() * 0.2, 9), M(0x6a6458), x, H(x, z) + 0.04, z, 0, -Math.PI / 2); }      // the scrapings: small hollows where carriers knelt and scraped
      bellSites.limeFall = { wagon: [+wx.toFixed(1), +wz.toFixed(1)], patches: n }; } }
  // the Moth Barn
  { const f = frame('z2-19'); if (f) { const r = makeRng(5191), [bxx, bzz] = f.at(0, f.half + 7.5), W2 = 6, D2 = 3.6, Hh = 3.2, y0 = Math.min(H(bxx, bzz), H(...f.at(0, f.half + 3.5))) - 0.05, B = new THREE.Group(); B.position.set(bxx, y0, bzz); B.rotation.y = Math.atan2(f.nx, f.nz); G.add(B);      // long side to the road, door facing it
      const bp = (geo, m, x, y, z, ry = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); B.add(o); return o; }, wallM = new THREE.MeshLambertMaterial({ map: tex(gritTile(), 4, 1.4), color: 0x9a958c }), slate = OLDSURF ? M(0x4a4a48, { side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: tex(surfTile('slate'), 8, 3), color: 0xc8c8c4, side: THREE.DoubleSide });
      bp(bx(W2 * 2, Hh, 0.6), wallM, 0, Hh / 2, D2); for (const sx of [-W2, W2]) bp(bx(0.6, Hh, D2 * 2), wallM, sx, Hh / 2, 0);
      for (const [a, b] of [[-W2, -1.3], [1.3, W2]]) bp(bx(b - a, Hh, 0.6), wallM, (a + b) / 2, Hh / 2, -D2); bp(bx(2.6, Hh - 2.6, 0.6), wallM, 0, 2.6 + (Hh - 2.6) / 2, -D2);      // the road wall, its door 2.6 wide
      for (const sg of [-1, 1]) { const sl = Math.hypot(D2 + 0.4, 2.0), m = bp(new THREE.PlaneGeometry(W2 * 2 + 0.8, sl), slate, 0, Hh + 1.0, sg * (D2 + 0.4) / 2); m.rotation.x = Math.atan2(-sg * (D2 + 0.4), 2.0); }      // the roof, sound
      for (const sx of [-1, 1]) { const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([sx * W2, Hh, -D2 - 0.3, sx * W2, Hh, D2 + 0.3, sx * W2, Hh + 2.0, 0], 3)); tg.computeVertexNormals(); bp(tg, M(0x8f8a80, { side: THREE.DoubleSide }), 0, 0, 0); }      // the gables
      const mc = document.createElement('canvas'); mc.width = 256; mc.height = 32; { const g = mc.getContext('2d'); g.fillStyle = '#4a3c2e'; g.fillRect(0, 0, 256, 32); for (let i = 0; i < 700; i++) { g.fillStyle = ['#9a968e', '#b8b2a6', '#7e7a72', '#c8c2b6'][i % 4]; const x = r() * 256, y = r() * 32; g.beginPath(); g.ellipse(x, y, 2.2, 1.2, r() * 3, 0, 6.28); g.fill(); } }      // ash-moths, wings shut, close as scales
      const mothM = new THREE.MeshLambertMaterial({ map: tex(mc, 1, 1) }); for (let i = 0; i < 6; i++) { const x = -W2 + 1 + i * (W2 * 2 - 2) / 5; bp(bx(0.26, 0.28, D2 * 2), mothM, x, Hh - 0.2, 0); } bp(bx(W2 * 2, 0.24, 0.24), mothM, 0, Hh + 1.6, 0);      // the tie-beams and the ridge, grey with them
      for (let i = 0; i < 26; i++) { const m = bp(new THREE.PlaneGeometry(0.06, 0.035), M(0xb0aa9e, { side: THREE.DoubleSide }), -1.2 + r() * 2.4, 2.4 + r() * 0.5, -D2 - 0.31, 0); m.rotation.z = r() * 3; }      // a few on the door's head outside
      for (let i = 0; i < 6; i++) bp(bx(0.4 + r() * 0.3, 0.3, 0.3), M([0x6a5e48, 0x5a4e3c][i % 2]), -W2 + 1.2 + r() * 3, 0.15, D2 - 0.8 - r() * 1.2, r() * 3);      // a little hay and a broken hurdle by the back wall
      const wx0 = (a, b) => { const c = Math.cos(B.rotation.y), s = Math.sin(B.rotation.y); return [bxx + a * c + b * s, bzz - a * s + b * c]; };
      for (const [a, b, c2, d] of [[-W2, D2, W2, D2], [-W2, -D2, -W2, D2], [W2, -D2, W2, D2], [-W2, -D2, -1.3, -D2], [1.3, -D2, W2, -D2]]) { const A = wx0(a, b), Bq = wx0(c2, d); solid.push({ ax: A[0], az: A[1], bx: Bq[0], bz: Bq[1], r: 0.35 }); }
      bellSites.mothBarn = { at: [+bxx.toFixed(1), +bzz.toFixed(1)], door: wx0(0, -D2).map((v) => +v.toFixed(1)) }; } }
  // the Carriers' Pit
  { const f = frame('z2-25'); if (f) { const r = makeRng(5251), [px, pz] = f.at(4, f.half + 10), y = H(px, pz), R1 = 3.6;
      const lime = put(new THREE.CircleGeometry(R1, 28), limeM, px, y + 0.06, pz, 0, -Math.PI / 2); for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = r() * R1 * 0.9; put(new THREE.SphereGeometry(0.15 + r() * 0.3, 7, 5), limeM, px + Math.cos(a) * d, y + 0.02, pz + Math.sin(a) * d).scale.y = 0.35; }      // the pit, white with every spring's lime
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, s = put(new THREE.SphereGeometry(0.9, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4a4434), px + Math.cos(a) * (R1 + 0.5), H(px + Math.cos(a) * (R1 + 0.5), pz + Math.sin(a) * (R1 + 0.5)) - 0.2, pz + Math.sin(a) * (R1 + 0.5), -a); s.scale.set(0.9, 0.55, 0.6); }      // the spoil heaped round its lip
      for (let i = 0; i < 20; i++) { const a0 = i / 20 * 6.283, a1 = (i + 1) / 20 * 6.283; solid.push({ ax: px + Math.cos(a0) * R1, az: pz + Math.sin(a0) * R1, bx: px + Math.cos(a1) * R1, bz: pz + Math.sin(a1) * R1, r: 0.3 }); }
      const ux = -f.nx, uz = -f.nz, bxp = px + ux * (R1 + 1.6), bzp = pz + uz * (R1 + 1.6), byy = H(bxp, bzp), ry = Math.atan2(ux, uz);      // the board on the pit's road side, facing the road
      const bt = sharp(pitBoard()), face = new THREE.MeshLambertMaterial({ map: bt }), side2 = M(0x5a4838), board = put(new THREE.BoxGeometry(2.4, 1.5, 0.08), [side2, side2, side2, side2, face, side2], bxp, byy + 1.55, bzp, ry);
      for (const o of [-1.1, 1.1]) put(bx(0.14, 2.3, 0.14), woodM, bxp + Math.cos(ry) * o, byy + 1.15, bzp - Math.sin(ry) * o, ry); solid.push({ ax: bxp, az: bzp, bx: bxp, bz: bzp, r: 0.6 });
      const [lx, lz] = f.at(13, f.half + 6); put(cyl(0.2, 1.1, 0.7, 12), limeM, lx, H(lx, lz) + 0.3, lz); for (let i = 0; i < 2; i++) put(new THREE.CapsuleGeometry(0.2, 0.4, 4, 8), sackM, lx + 1.1 + i * 0.5, H(lx, lz) + 0.15, lz + 0.4, r() * 3, Math.PI / 2).scale.z = 0.5; put(cyl(0.02, 0.02, 1.4, 5), woodM, lx - 1.0, H(lx, lz) + 0.55, lz + 0.2, 0, 0, 0.6); put(bx(0.25, 0.03, 0.3), M(0x4a4846), lx - 1.45, H(lx, lz) + 0.08, lz + 0.2);      // this spring's lime heaped ready, its sacks, a shovel
      bellSites.pit = { at: [+px.toFixed(1), +pz.toFixed(1)], board: [+bxp.toFixed(1), +bzp.toFixed(1)], lines: PIT_NAMES.length }; } }
  // the Last Coach
  { const f = frame('z2-31'); if (f) { const r = makeRng(5311), rock = M(0x6e6a62), len = 46;
      for (const [o0, sg] of [[f.half + 7.5, 1], [-(f.half + 2.2), -1]]) for (let i = 0; i < 18; i++) { const a = -len / 2 + i * len / 17, [x, z] = f.at(a, o0 + sg * r() * 0.6), hh = 2.6 + r() * 1.6, s = put(new THREE.DodecahedronGeometry(1.4 + r() * 0.5, 0), rock, x + f.nx * sg * 0.6, H(x, z) + hh / 2 - 0.4, z + f.nz * sg * 0.6, r() * 3); s.scale.set(1.3, hh / 2.2, 1.0); }      // the cutting's rock walls
      for (const [o0, sg] of [[f.half + 7.5, 1], [-(f.half + 2.4), -1]]) { const A = f.at(-len / 2, o0), Bq = f.at(len / 2, o0); solid.push({ ax: A[0], az: A[1], bx: Bq[0], bz: Bq[1], r: 1.2 }); }
      const [kx, kz] = f.at(-3, f.half + 3.2), ky = H(kx, kz), C = new THREE.Group(); C.position.set(kx, ky, kz); C.rotation.y = Math.atan2(-f.nz, f.nx); G.add(C);      // the coach on its side, its roof to the cutting wall
      const cp = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); C.add(o); return o; }, paint = M(0x3a2c24), paint2 = M(0x5a2a22), inner = M(0x2a2420);
      const Lc = 3.6, Wc = 1.6, Hc = 1.8; cp(bx(Hc, 0.08, Lc), paint, 0, 0.04, 0); cp(bx(Hc, Wc, 0.08), paint, 0, Wc / 2, Lc / 2); cp(bx(Hc, Wc, 0.08), paint, 0, Wc / 2, -Lc / 2);      // lying on its side: the lower side is the floor, the ends stand
      cp(bx(0.08, Wc, Lc), paint2, Hc / 2, Wc / 2, 0); cp(bx(0.08, Wc, Lc), inner, -Hc / 2, Wc / 2, 0);      // its roof against the cutting, its floor toward the road
      for (const zz of [-Lc / 2 + 0.3, Lc / 2 - 0.3]) cp(bx(Hc, 0.08, 0.6), paint, 0, Wc, zz); cp(bx(Hc, 0.08, 0.5), paint, 0, Wc, 0);      // the upper side, its two door holes open to the sky
      for (const zz of [-Lc / 2 + 0.55, Lc / 2 - 0.55]) { const wm = M(0x4a3a2a); cp(new THREE.TorusGeometry(0.62, 0.05, 5, 18), wm, -Hc / 2 - 0.15, Wc + 0.12, zz, Math.PI / 2, 0, 0); cp(cyl(0.1, 0.1, 0.16, 8), wm, -Hc / 2 - 0.15, Wc + 0.12, zz); for (let i = 0; i < 6; i++) cp(bx(1.2, 0.04, 0.05), wm, -Hc / 2 - 0.15, Wc + 0.12, zz, 0, i * Math.PI / 6, 0); }      // the upper wheels, lying flat now, up off the ground on their axles
      const tt = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshLambertMaterial({ map: sharp(coachTimetable()) })); tt.position.set(-0.2, 0.09, -0.85); tt.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + 0.08); C.add(tt);      // the timetable pinned inside, face up under the door hole
      cp(bx(0.1, 0.1, 2.8), woodM, 0.2, 0.08, Lc / 2 + 1.4, 0, 0.15); cp(bx(0.1, 0.1, 2.8), woodM, -0.6, 0.08, Lc / 2 + 1.5, 0, -0.1);      // the shafts
      for (let i = 0; i < 2; i++) { const hx = (i ? 1.3 : -0.9), hz = Lc / 2 + 2.6 + i * 1.2; const sk = cp(new THREE.SphereGeometry(0.13, 8, 6), boneM, hx, 0.08, hz); sk.scale.set(0.9, 0.7, 2.0); for (let k = 0; k < 8; k++) cp(bx(0.05, 0.04, 0.35 + r() * 0.3), boneM, hx + (r() - 0.5) * 1.2, 0.03, hz + (r() - 0.5) * 1.4, 0, r() * 3); for (let k = 0; k < 7; k++) cp(new THREE.TorusGeometry(0.22, 0.016, 4, 8, Math.PI), boneM, hx + 0.4, 0.03, hz - 0.4 + k * 0.1, Math.PI / 2, 0, 0); }      // the horses, long eaten: picked bones by the shafts
      solid.push({ ax: kx - f.tx * 1.9, az: kz - f.tz * 1.9, bx: kx + f.tx * 1.9, bz: kz + f.tz * 1.9, r: 1.0 });
      const [hx, hz] = f.at(6.5, f.half + 3.4), hy = H(hx, hz); for (let i = 0; i < 9; i++) { const a = i * 0.7; put(bx(0.3, 0.18, 0.24), M(0x6a665e), hx + Math.cos(a) * 0.55, hy + 0.09, hz + Math.sin(a) * 0.45, a); } for (let i = 0; i < 4; i++) put(bx(0.3, 0.05, 0.1), darkM, hx + (r() - 0.5) * 0.4, hy + 0.05, hz + (r() - 0.5) * 0.4, r() * 3);      // the hearth of road stones, cold
      for (const s of [-1, 1]) { const [dx2, dz2] = f.at(6.5 + s * 1.3, f.half + 4.4), d = put(bx(0.9, 1.5, 0.06), paint2, dx2, H(dx2, dz2) + 0.75, dz2, f.ry + Math.PI / 2 + s * 0.5); put(bx(0.4, 0.4, 0.03), M(0x8a7a5a), dx2, H(dx2, dz2) + 1.15, dz2, f.ry + Math.PI / 2 + s * 0.5).position.addScaledVector(new THREE.Vector3(f.tx, 0, f.tz), 0); }      // the coach's two doors, stood up as walls round it
      bellSites.coach = { at: [+kx.toFixed(1), +kz.toFixed(1)], hearth: [+hx.toFixed(1), +hz.toFixed(1)] }; } }
  state.bellSites = bellSites; }
// ---- sitting 114: the venting slopes' places on the highland edge (atlas 4-the-citadels "The venting slopes and the Bloom
// drifts"; the plans venting-slopes and upper-road; the bestiary's corpse-caps and slagskink), drawn where only a door frame
// stood. The Bloom drifts (z1-6, z1-13): grey dust lying like snow in a still hollow, white threads in the soil, the hanging
// spores, the miners' dead under corpse-caps with their brass tags. The flower ground (z1-7): green turf in a grey season,
// primroses and coltsfoot, steam off the stones, bees out early. The vent line (z1-14): cracks and fumaroles across the hill,
// a crust round each, a pool hot enough to boil, and a row of slagskinks chins-up on the rock above one crack. The edge of the
// venting slopes (z1-19): the warm turf beginning at the road's edge, the first steam. The Greystair fork (z1-5): a fork stone,
// its arms' cuts worn so you must know which is which. New: every size, count, colour and place, the tags' numbers.
for (const id of ['z1-5', 'z1-6', 'z1-7', 'z1-13', 'z1-14', 'z1-19']) RULED_BUILT.add(id);
let ventSlopes = null;
function buildVentSlopes() { ventSlopes = {}; const G = new THREE.Group(); root.add(G); const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const put = (geo, m, x, y, z, ry = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz); G.add(o); return o; }, H = (x, z) => height(x, z), flat = (geo, m, x, z, lift = 0.02, ry = 0) => put(geo, m, x, H(x, z) + lift, z, ry, -Math.PI / 2);
  const site = (id, off) => { const p = R.places.find((q) => q.id === id); if (!p) return null; const w = nearWay(p.at[0], p.at[1]), half = (w.kind === 'road' ? ROAD_W : TRACK_W) / 2; let dx = p.at[0] - w.qx, dz = p.at[1] - w.qz, l = Math.hypot(dx, dz);
    if (l < 0.5) { let best = -1; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, d = nearWay(p.at[0] + Math.cos(a) * 4, p.at[1] + Math.sin(a) * 4).d; if (d > best) { best = d; dx = Math.cos(a); dz = Math.sin(a); } } l = 1; }      /* a place on its way: stand off to the side that leaves the way fastest */
    const nx = dx / l, nz = dz / l; if (w.d > half + off) return { p, x: p.at[0], z: p.at[1], nx, nz, w };      /* a place off its way stays where the sheet puts it */
    return { p, x: w.qx + nx * (half + off), z: w.qz + nz * (half + off), nx, nz, w }; };
  const steam = (x, z, y, n = 4, s = 1.4, col = 0xf2efe8) => { for (let k = 0; k < n; k++) { const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: col })); sm.position.set(x, y + 0.6 + k * 0.9, z); sm.scale.set(s + k * 0.6, s + k * 0.6, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); } };
  const softCv = document.createElement('canvas'); softCv.width = softCv.height = 64; { const g = softCv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const softT = new THREE.CanvasTexture(softCv), soft = (c, op) => new THREE.MeshLambertMaterial({ map: softT, color: c, transparent: true, opacity: op, depthWrite: false });      /* a patch with soft edges, so it lies on the ground and does not sit on it */
  const dust = soft(0xa8a49a, 0.75), thread = M(0xe8e6e0), boneM = M(0xd0c8b4), cap = M(0xd8d0bc), stalk = M(0x8a8478), coat = M(0x3a3028), brass = (n) => new THREE.MeshLambertMaterial({ map: sharp(brassTag(n)), emissive: 0x1a1206, transparent: true, alphaTest: 0.2 });
  // the Bloom drifts: a still hollow, grey dust, white threads, the hanging spores, the dead under corpse-caps with their tags
  const drift = (id, seed, nos) => { const s = site(id, 9); if (!s) return; const r = makeRng(seed), { x, z } = s, R1 = 6.5;
    for (let i = 0; i < 14; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R1, d2 = flat(new THREE.PlaneGeometry(4 + r() * 4, 4 + r() * 4), dust, x + Math.cos(a) * d, z + Math.sin(a) * d, 0.03 + i * 0.001); d2.scale.y = 0.6 + r() * 0.5; d2.renderOrder = 1; }      // grey dust lying like snow
    for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (R1 + 2), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; flat(new THREE.PlaneGeometry(0.02, 0.5 + r() * 1.2), thread, px, pz, 0.045, r() * 3); }      // white threads in the soil
    const tags = []; nos.forEach((n, i) => { const a = i * 2.3 + r(), d = 1.5 + r() * 3, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, y = H(bx, bz), ry = r() * 6.28, ux = Math.sin(ry), uz = Math.cos(ry);      // a hewer where he lay down
      const body = put(new THREE.CapsuleGeometry(0.2, 1.0, 4, 8), coat, bx, y + 0.12, bz, ry, Math.PI / 2); body.scale.set(1.2, 1, 0.55);
      const sk = put(new THREE.SphereGeometry(0.11, 8, 6), boneM, bx + ux * 0.8, y + 0.1, bz + uz * 0.8); sk.scale.set(1, 0.85, 1.2);
      for (const sd of [-1, 1]) put(new THREE.CylinderGeometry(0.03, 0.025, 0.55, 5), boneM, bx + ux * 0.2 + uz * sd * 0.28, y + 0.05, bz + uz * 0.2 - ux * sd * 0.28, ry + sd * 0.4, Math.PI / 2);      // the arms out of the sleeves
      for (let k = 0; k < 9; k++) { const cx = bx + (r() - 0.5) * 0.9 + ux * (r() - 0.3) * 0.9, cz = bz + (r() - 0.5) * 0.9 + uz * (r() - 0.3) * 0.9, h = 0.1 + r() * 0.2; put(new THREE.CylinderGeometry(0.015, 0.02, h, 5), stalk, cx, y + 0.2 + h / 2, cz); const c = put(new THREE.SphereGeometry(0.05 + r() * 0.05, 8, 5, 0, 6.283, 0, Math.PI / 2), cap, cx, y + 0.2 + h, cz); c.scale.y = 0.6; }      // corpse-caps fruiting from him
      const t = put(new THREE.CircleGeometry(0.035, 12), brass(n), bx + ux * 0.62, y + 0.24, bz + uz * 0.62, ry, -Math.PI / 2 + 0.3); put(new THREE.TorusGeometry(0.06, 0.006, 4, 10), M(0x3a2c1e), bx + ux * 0.66, y + 0.23, bz + uz * 0.66, ry, Math.PI / 2 - 0.2);      // the brass tag on its thong at the neck
      tags.push({ n, at: [+(bx + ux * 0.62).toFixed(2), +(bz + uz * 0.62).toFixed(2)] }); });
    for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R1, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xc8c4b8, opacity: 0.85 })); sp.position.set(x + Math.cos(a) * d, H(x, z) + 0.6 + r() * 1.0, z + Math.sin(a) * d); sp.scale.set(3 + r() * 2.5, 1.4 + r() * 0.8, 1); root.add(sp); }      // the spores, hanging still: they do not rise like steam
    ventSlopes[id] = { at: [+x.toFixed(1), +z.toFixed(1)], dead: nos.length, tags }; };
  drift('z1-6', 6061, [412, 1187, 305]); drift('z1-13', 6131, [77, 954]);
  // the flower ground: green turf, primroses low in clumps, coltsfoot on scaly stalks, steam off the stones, bees out early
  { const s = site('z1-7', 7); if (s) { const r = makeRng(6071), { x, z } = s, R1 = 9;
      for (let i = 0; i < 16; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R1, g = flat(new THREE.PlaneGeometry(5 + r() * 5, 5 + r() * 5), soft(0x5a7a38, 0.6), x + Math.cos(a) * d, z + Math.sin(a) * d, 0.025 + i * 0.001); g.scale.y = 0.7 + r() * 0.4; g.renderOrder = 1; }      // green turf when everything else is grey
      const prim = new THREE.InstancedMesh(new THREE.CircleGeometry(0.035, 5), M(0xf0e6a0, { side: THREE.DoubleSide }), 260), colt = new THREE.InstancedMesh(new THREE.CircleGeometry(0.03, 9), M(0xf2c21e, { side: THREE.DoubleSide }), 140), cstalk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.01, 1, 4), M(0x8a6a58), 140), leaf = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), M(0x4f6e2e), 220);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(); let ip = 0, ic = 0, il = 0;
      for (let k = 0; k < 44; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * R1, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, colts = r() < 0.4;
        for (let j = 0; j < 6 && il < 220; j++) { const px = cx + (r() - 0.5) * 0.5, pz = cz + (r() - 0.5) * 0.5; m4.compose(v.set(px, H(px, pz) + 0.03, pz), q.setFromEuler(e.set(0, r() * 3, 0)), sc.set(1.4, 0.35, 0.8)); leaf.setMatrixAt(il++, m4); }      // the leaves in rosettes; early herbs among them
        for (let j = 0; j < (colts ? 5 : 7); j++) { const px = cx + (r() - 0.5) * 0.6, pz = cz + (r() - 0.5) * 0.6, y = H(px, pz);
          if (colts && ic < 140) { const h = 0.12 + r() * 0.1; m4.compose(v.set(px, y + h / 2, pz), q.identity(), sc.set(1, h, 1)); cstalk.setMatrixAt(ic, m4); m4.compose(v.set(px, y + h + 0.01, pz), q.setFromEuler(e.set(-Math.PI / 2 + (r() - 0.5) * 0.6, 0, 0)), sc.set(1, 1, 1)); colt.setMatrixAt(ic++, m4); }      // coltsfoot: a yellow head on a scaly stalk, no leaf yet
          else if (!colts && ip < 260) { m4.compose(v.set(px, y + 0.07, pz), q.setFromEuler(e.set(-Math.PI / 2 + 0.5, r() * 6, 0)), sc.set(1, 1, 1)); prim.setMatrixAt(ip++, m4); } } }      // primroses, pale yellow, low among their leaves
      for (const [im, n] of [[prim, ip], [colt, ic], [cstalk, ic], [leaf, il]]) { im.count = n; im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; G.add(im); }
      for (let i = 0; i < 4; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R1 * 0.8, sx = x + Math.cos(a) * d, sz = z + Math.sin(a) * d, st = put(new THREE.DodecahedronGeometry(0.4 + r() * 0.3, 0), M(0x7e7a70), sx, H(sx, sz) + 0.15, sz, r() * 3); st.scale.y = 0.6; steam(sx, sz, H(sx, sz) - 0.4, 3, 0.9); }      // steam curling off the stones
      for (let i = 0; i < 12; i++) { const bx = x + (r() - 0.5) * R1 * 1.4, bz = z + (r() - 0.5) * R1 * 1.4, b = put(new THREE.SphereGeometry(0.018, 6, 4), M(0x3a2a10), bx, H(bx, bz) + 0.3 + r() * 0.5, bz); b.scale.set(1.4, 1, 1); put(new THREE.PlaneGeometry(0.03, 0.02), M(0xd8d4c8, { transparent: true, opacity: 0.6, side: THREE.DoubleSide }), bx, b.position.y + 0.02, bz, r() * 3); }      // bees, a month early
      ventSlopes.flowers = { at: [+x.toFixed(1), +z.toFixed(1)], primroses: ip, coltsfoot: ic }; } }
  // the vent line: a row of cracks and fumaroles, crusts, a boiling pool, and slagskinks in a row on the rock above one crack
  { const s = site('z1-14', 6); if (s) { const r = makeRng(6141), { x, z } = s, tx = -s.nz, tz = s.nx, crust = [M(0xd8c45a), M(0xe6e0cc), M(0xb8a040)], crackM = M(0x0e0c0a), rimM = M(0x5a544a);
      for (let i = 0; i < 7; i++) { const a = -14 + i * 4.6 + (r() - 0.5) * 1.5, o = (r() - 0.5) * 2, cx = x + tx * a + s.nx * o, cz = z + tz * a + s.nz * o, ry = Math.atan2(tx, tz) + (r() - 0.5) * 0.6, len = 1.6 + r() * 2.2;
        flat(new THREE.PlaneGeometry(0.22 + r() * 0.15, len), crackM, cx, cz, 0.05, ry);      // the crack
        for (let k = 0; k < 8; k++) { const t = (r() - 0.5) * len, sd = r() < 0.5 ? -1 : 1, px = cx + Math.sin(ry) * t + Math.cos(ry) * sd * (0.2 + r() * 0.25), pz = cz + Math.cos(ry) * t - Math.sin(ry) * sd * (0.2 + r() * 0.25); flat(new THREE.CircleGeometry(0.1 + r() * 0.18, 7), crust[k % 3], px, pz, 0.055); }      // sulphur and salt crusting its lips
        if (i % 2 === 0) { const m = put(new THREE.ConeGeometry(0.7, 0.45, 9, 1, true), rimM, cx, H(cx, cz) + 0.18, cz); steam(cx, cz, H(cx, cz), 5, 1.6); } else steam(cx, cz, H(cx, cz) - 0.3, 3, 1.0); }      // a fumarole's low cone every other crack
      { const px = x + tx * 3 + s.nx * 3, pz = z + tz * 3 + s.nz * 3, y = H(px, pz); put(new THREE.TorusGeometry(1.0, 0.18, 6, 16), M(0x6a6458), px, y + 0.05, pz, 0, Math.PI / 2); flat(new THREE.CircleGeometry(0.95, 18), M(0x6e8a86, { emissive: 0x0a1210 }), px, pz, 0.08); for (let k = 0; k < 6; k++) flat(new THREE.RingGeometry(0.05, 0.07, 10), M(0xc8d4d0), px + (r() - 0.5) * 1.2, pz + (r() - 0.5) * 1.2, 0.09); steam(px, pz, y, 5, 1.8); ventSlopes.pool = [+px.toFixed(1), +pz.toFixed(1)]; solid.push({ ax: px, az: pz, bx: px, bz: pz, r: 1.1 }); }      // a pool hot enough to boil
      { const cx = x + tx * 9 + s.nx * 4, cz = z + tz * 9 + s.nz * 4, y = H(cx, cz), ry = Math.atan2(tx, tz);      // the rock face over one crack, warm, and a row of slagskinks on it chins-up
        const rock = put(new THREE.DodecahedronGeometry(1.0, 1), M(0x4e4a44), cx + s.nx * 1.1, y + 0.6, cz + s.nz * 1.1, Math.atan2(s.nx, s.nz)); rock.scale.set(1.7, 1.0, 0.75); flat(new THREE.PlaneGeometry(0.26, 2.8), crackM, cx, cz, 0.05, ry + Math.PI / 2); steam(cx, cz, y - 0.3, 3, 0.9);
        const skM = M(0x0c0b0a, { emissive: 0x050404 }), bel = M(0x6e6a64); for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3, lx = cx + tx * a + s.nx * 0.33, lz = cz + tz * a + s.nz * 0.33, ly = y + 0.62 + (i % 2) * 0.05; const g = new THREE.Group(); g.position.set(lx, ly, lz); g.rotation.order = 'YXZ'; g.rotation.set(-0.12, Math.atan2(-s.nx, -s.nz), 0); g.scale.setScalar(1.15); G.add(g);
          const bd = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.07, 3, 6), skM); bd.rotation.x = Math.PI / 2 + 0.6; g.add(bd); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 4), skM); hd.position.set(0, 0.045, 0.03); hd.scale.set(1, 0.8, 1.3); g.add(hd); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.09, 4), skM); tl.position.set(0, -0.06, -0.04); tl.rotation.x = -2.4; g.add(tl); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.004), bel); bl.position.set(0, 0, -0.012); bl.rotation.x = 0.6; g.add(bl); }
        solid.push({ ax: cx + s.nx * 0.9 - tx * 1.6, az: cz + s.nz * 0.9 - tz * 1.6, bx: cx + s.nx * 0.9 + tx * 1.6, bz: cz + s.nz * 0.9 + tz * 1.6, r: 0.6 }); ventSlopes.skinks = { at: [+cx.toFixed(2), +cz.toFixed(2)], n: [+s.nx.toFixed(3), +s.nz.toFixed(3)], y: +(y + 0.62).toFixed(2) }; }
      ventSlopes.vents = { at: [+x.toFixed(1), +z.toFixed(1)], cracks: 7 }; } }
  // the edge of the venting slopes: the warm turf begins, greener, frost-free, the first steam
  { const s = site('z1-19', 3); if (s) { const r = makeRng(6191), { x, z } = s, tx = -s.nz, tz = s.nx;
      for (let i = 0; i < 10; i++) { const a = -12 + i * 2.7, o = 1 + r() * 5, gx = x + tx * a + s.nx * o, gz = z + tz * a + s.nz * o, g = flat(new THREE.PlaneGeometry(3.5 + r() * 3, 3.5 + r() * 3), soft(0x56743a, 0.55), gx, gz, 0.025 + i * 0.001); g.scale.y = 0.6 + r() * 0.4; g.renderOrder = 1; }
      for (let i = 0; i < 3; i++) { const a = -6 + i * 6 + r() * 2, gx = x + tx * a + s.nx * (5 + r() * 3), gz = z + tz * a + s.nz * (5 + r() * 3); steam(gx, gz, H(gx, gz) - 0.4, 2, 0.8); }
      ventSlopes.edge = { at: [+x.toFixed(1), +z.toFixed(1)] }; } }
  // the Greystair fork: a fork stone, its two arms' cuts worn so you must know which arm is which
  { const s = site('z1-5', 1.2); if (s) { const { x, z } = s, y = H(x, z), ry = Math.atan2(s.nx, s.nz); const st = put(new THREE.BoxGeometry(0.42, 1.25, 0.28), new THREE.MeshLambertMaterial({ map: tex(ashlarCanvas(), 1, 2), color: 0x9a968a }), x, y + 0.55, z, ry); st.rotation.z = 0.08;
      const cut = M(0x4a463e); for (const [sd, worn] of [[-1, false], [1, true]]) { const g = put(new THREE.BoxGeometry(0.22, 0.035, 0.01), worn ? M(0x7a766c) : cut, x - Math.sin(ry) * 0.145 + Math.cos(ry) * sd * 0.05, y + 0.95 + (sd > 0 ? -0.12 : 0), z - Math.cos(ry) * 0.145 - Math.sin(ry) * sd * 0.05, ry, 0, sd * 0.35); }      // two arrows cut, one worn almost away
      for (let i = 0; i < 5; i++) { const a = i * 1.3, px = x + Math.cos(a) * 0.5, pz = z + Math.sin(a) * 0.5; put(new THREE.DodecahedronGeometry(0.14, 0), M(0x7a766c), px, H(px, pz) + 0.07, pz, a); }      // packing stones at its foot
      solid.push({ ax: x, az: z, bx: x, bz: z, r: 0.35 }); ventSlopes.fork = { at: [+x.toFixed(1), +z.toFixed(1)] }; } }
  state.ventSlopes = ventSlopes; }
function buildHalwenStones() { halwenStones = null; const p = R.places.find((q) => q.id === 'z2-37'); if (!p) return;
  let sg = null, bd = 1e9; for (const q of segs) { if (q.kind !== 'road') continue; const dx = q.bx - q.ax, dz = q.bz - q.az, t = Math.max(0, Math.min(1, ((p.at[0] - q.ax) * dx + (p.at[1] - q.az) * dz) / q.L2)), d = Math.hypot(p.at[0] - q.ax - t * dx, p.at[1] - q.az - t * dz); if (d < bd) { bd = d; sg = { q, t }; } } if (!sg) return;
  const { q, t } = sg, L = Math.sqrt(q.L2), tx = (q.bx - q.ax) / L, tz = (q.bz - q.az) / L, cx = q.ax + (q.bx - q.ax) * t, cz = q.az + (q.bz - q.az) * t, side = ((p.at[0] - cx) * -tz + (p.at[1] - cz) * tx) >= 0 ? 1 : -1, off = ROAD_W / 2 + 0.3;      // on the verge, inside the road's wall
  const markT = new THREE.CanvasTexture(halwenMark(128, { bg: '#bdb5a3', cut: '#5e584c' })); markT.colorSpace = THREE.SRGBColorSpace; markT.anisotropy = 4;
  const pale = new THREE.MeshLambertMaterial({ color: 0xcfc8b8 }), cut = new THREE.MeshLambertMaterial({ color: 0xb4ac9a }), markM = new THREE.MeshLambertMaterial({ map: markT }), chalk = new THREE.MeshLambertMaterial({ color: 0xf2efe6, emissive: 0x1a1a18 }), G = new THREE.Group(), pts = []; let fallen = null;
  for (let i = -3; i <= 3; i++) { const x = cx + tx * i * 6 - tz * off * side, z = cz + tz * i * 6 + tx * off * side, y = height(x, z), ry = Math.atan2(tx, tz);
    if (i === 1) { const fx = x - tz * 0.1 * side, fz = z + tx * 0.1 * side, st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 1.0), pale); st.position.set(fx, height(fx, fz) + 0.1, fz); st.rotation.y = ry + 1.35; G.add(st); fallen = [fx, fz]; pts.push([x, z]); continue; }      // on its face in the verge: its mark and chalk are under it
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry + (side > 0 ? Math.PI / 2 : -Math.PI / 2);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.95, 0.24), pale); st.position.y = 0.42; g.add(st);
    const pn = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.02), cut); pn.position.set(0, 0.68, 0.122); g.add(pn);      // the cut panel, sunk a little into the face
    const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), markM); mk.position.set(0, 0.68, 0.1335); g.add(mk);      // the Halwen mark cut in it (O41)
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.34 - k * 0.07, 0.018, 0.01), chalk); c.position.set(-0.02 + k * 0.02, 0.42 - k * 0.07, 0.128); c.rotation.z = (k % 2 ? -0.06 : 0.05); g.add(c); }      // chalk, in one hand
    G.add(g); pts.push([x, z]); }
  root.add(G); halwenStones = { pts, fallen, mid: [cx, cz] }; }
function buildTowers(sheets) {
  const ash = OLDSTONE ? (() => { const ash = document.createElement('canvas'); ash.width = ash.height = 64; { const c = ash.getContext('2d'); c.fillStyle = '#56524a'; c.fillRect(0, 0, 64, 64); let q = 9; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;      // squared rubble stone in courses, weathered grey, lichen on it
    for (let row = 0; row < 4; row++) { let x = -(row % 2) * 9; while (x < 64) { const w = 12 + rr() * 10, k = 150 + rr() * 40; c.fillStyle = `rgb(${k},${k - 4},${k - 12})`; c.fillRect(x + 1, row * 16 + 1, w - 2, 14); for (let j = 0; j < 14; j++) { c.fillStyle = rr() < 0.5 ? 'rgba(60,58,50,0.25)' : 'rgba(210,206,190,0.2)'; c.fillRect(x + 1 + rr() * (w - 3), row * 16 + 1 + rr() * 13, 1 + rr() * 2, 1); } if (rr() < 0.3) { c.fillStyle = 'rgba(150,160,110,0.35)'; c.fillRect(x + 2 + rr() * 6, row * 16 + 3 + rr() * 6, 3 + rr() * 4, 2 + rr() * 3); } x += w; } } } return ash; })() : stoneTile('ashlar');
  const stone = new THREE.MeshLambertMaterial({ map: tex(ash), vertexColors: true }), quoinT = new THREE.MeshLambertMaterial({ map: faceMap(), color: 0x9a968c, vertexColors: true }), ashT = new THREE.MeshLambertMaterial({ color: 0x615e58, vertexColors: true }), wood = new THREE.MeshLambertMaterial({ map: tex(woodTile()), color: 0x6e5a48 }),
    bronze = new THREE.MeshLambertMaterial({ color: 0x6f5a36, emissive: 0x120c04 }), felt = new THREE.MeshLambertMaterial({ color: 0x5a5046 }), rope = new THREE.MeshLambertMaterial({ color: 0x8a7a5a });
  const out = [];
  let tq = 77; const trnd = () => (tq = (tq * 16807) % 2147483647) / 2147483647;
  for (const p of R.places) { const m = /^The (\w+) tower/.exec(p.name); if (!m || !TOWER_BELL[m[1].toLowerCase()]) continue; const st = TOWER_BELL[m[1].toLowerCase()], sh = sheets && sheets.get(p.id);
    const w = nearWay(p.at[0], p.at[1]); let ux = p.at[0] - w.qx, uz = p.at[1] - w.qz, L = Math.hypot(ux, uz); if (L < 1) { ux = 1; uz = 0; L = 1; } ux /= L; uz /= L;
    const cx = w.qx + ux * 17, cz = w.qz + uz * 17, ry = Math.atan2(-ux, -uz), G = new THREE.Group(), base = Math.min(...[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([a, b]) => height(cx + a, cz + b))) - 0.3;
    G.position.set(cx, base, cz); G.rotation.y = ry; root.add(G);
    const box = (w2, h, d, mat, x, y, z) => { const geo = new THREE.BoxGeometry(w2, h, d); if (mat === stone) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4), across = f < 2 ? d : w2, up = f === 2 || f === 3 ? d : h; uv.setXY(i, uv.getX(i) * across / 1.6, uv.getY(i) * up / 1.6); } shadeWall(geo, { y0: y - 0.3, tint: 0.9 + trnd() * 0.12, head: 1, top: 11.5 }); } const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); G.add(o); return o; };
    const T = 4.6, H = 11.5, th = 0.7, bel = H - 3.2;
    // the shaft, four walls with a door toward the road, slit windows; then the belfry stage, open on all four faces
    box(T, bel, th, stone, 0, bel / 2, -T / 2 + th / 2); box(th, bel, T, stone, -T / 2 + th / 2, bel / 2, 0); box(th, bel, T, stone, T / 2 - th / 2, bel / 2, 0);
    box((T - 1.2) / 2, bel, th, stone, -(T + 1.2) / 4, bel / 2, T / 2 - th / 2); box((T - 1.2) / 2, bel, th, stone, (T + 1.2) / 4, bel / 2, T / 2 - th / 2); box(1.2, bel - 2.4, th, stone, 0, 2.4 + (bel - 2.4) / 2, T / 2 - th / 2);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(1.1, H - bel, 1.1, stone, a * (T / 2 - 0.55), bel + (H - bel) / 2, b * (T / 2 - 0.55));
    for (const [a, b, rx] of [[0, -1, 0], [0, 1, 0], [-1, 0, 1], [1, 0, 1]]) { const o = box(rx ? 0.5 : T, 0.5, rx ? T : 0.5, stone, a * (T / 2 - 0.25), H - 0.25, b * (T / 2 - 0.25)); }      // the parapet course, roofless
    for (let i = 0; i < 7; i++) { const a = i * 0.9, r2 = 0.6 + (i % 3) * 0.25; box(0.6, 0.35, 0.4, stone, Math.cos(a) * r2 * 1.6, H + 0.1 - (i % 2) * 0.2, Math.sin(a) * r2 * 1.4).rotation.y = a; }      // the roof is gone: only a few stones left on the top course
    // the bell-frame: two oak posts and a beam across the belfry
    box(0.3, 2.9, 0.3, wood, -1.3, bel + 1.45, 0); box(0.3, 2.9, 0.3, wood, 1.3, bel + 1.45, 0); box(3.0, 0.32, 0.36, wood, 0, bel + 2.85, 0);
    if (st === 'hung') { const bell = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.98], [0.28, 0.96], [0.42, 0.8], [0.48, 0.45], [0.62, 0.12], [0.7, 0], [0.66, -0.04]].map(([x, y]) => new THREE.Vector2(x, y)), 18), bronze); bell.position.set(0, bel + 1.65, 0); G.add(bell);
      const tg = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), felt); tg.scale.set(1, 1.25, 1); tg.position.set(0, bel + 1.72, 0); G.add(tg);      // its tongue bound in felt
      if (/rope/i.test(((sh && sh.use) || []).join(' '))) { const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, bel + 1.2, 5), rope); rp.position.set(0.25, (bel + 1.2) / 2 + 0.3, 0.2); G.add(rp); towerRopes.push({ place: p.id, G, rp, bel }); } }
    if (st === 'broken') { for (let i = 0; i < 6; i++) { const sh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.62 - i * 0.04, 0.68, 0.5 + (i % 3) * 0.2, 9, 1, true, i * 1.05, 0.8 + (i % 2) * 0.5), bronze); sh2.material.side = THREE.DoubleSide; sh2.position.set(3.6 + (i % 3) * 0.9, 0.2 + (i % 2) * 0.05, 3.4 + Math.floor(i / 3) * 1.1); sh2.rotation.set(1.2 + i * 0.3, i, 0.4 * i); G.add(sh2); } }
    // the chapel, roofless, against the tower's foot on the side away from the road
    const cw = 6.2, cl = 10, ch = 3.4, z0 = -T / 2 - cl; box(th, ch, cl, stone, -cw / 2 + th / 2, ch / 2, z0 + cl / 2); box(th, ch, cl, stone, cw / 2 - th / 2, ch / 2, z0 + cl / 2); box(cw, ch + 1.6, th, stone, 0, (ch + 1.6) / 2, z0 + th / 2);
    for (let i = 0; i < 9; i++) box(0.5 + (i % 3) * 0.3, 0.3, 0.4, stone, (i % 3 - 1) * 1.4, 0.15, z0 + 1.5 + i * 0.9).rotation.y = i;      // fallen roofstone in the nave
    // what a walker cannot pass: the tower's walls (the door open) and the chapel's
    const loc = (a, b) => [cx + a * Math.cos(ry) + b * Math.sin(ry), cz - a * Math.sin(ry) + b * Math.cos(ry)], seg = (A, B, r = 0.45) => { const [ax, az] = loc(...A), [bx, bz] = loc(...B); solid.push({ ax, az, bx, bz, r }); };
    const h2 = T / 2 - 0.35; seg([-h2, -h2], [h2, -h2]); seg([-h2, -h2], [-h2, h2]); seg([h2, -h2], [h2, h2]); seg([-h2, h2], [-0.6, h2]); seg([0.6, h2], [h2, h2]);
    seg([-cw / 2 + 0.35, -T / 2], [-cw / 2 + 0.35, z0]); seg([cw / 2 - 0.35, -T / 2], [cw / 2 - 0.35, z0]); seg([-cw / 2, z0 + 0.35], [cw / 2, z0 + 0.35]);
    // masonry (sitting 104): quoins at the shaft's corners and the chapel's back corners, ash drifted against the walls
    { const gl = (a, b) => { const [x, z] = loc(a, b); return height(x, z) - base; }, wd = (nx, nz) => [nx * Math.cos(ry) + nz * Math.sin(ry), -nx * Math.sin(ry) + nz * Math.cos(ry)], hs = T / 2 - th / 2;
      dress(G, { rect: [[-hs, -hs], [hs, hs]], t: th, H: bel, ground: gl, world: wd, gaps: [{ at: [0, hs], w: 1.2 }], rnd: trnd, quoinM: quoinT, ashM: ashT, y0: 0 });
      dress(G, { rect: [[-cw / 2 + th / 2, z0 + th / 2], [cw / 2 - th / 2, -T / 2]], t: th, H: ch, ground: gl, world: wd, rnd: trnd, quoinM: quoinT, ashM: ashT, y0: 0, ruin: true, sides: [0, 1, 3], quoinAt: (sx, sz) => sz < 0 }); }
    out.push({ place: p.id, bell: st, at: [Math.round(cx), Math.round(cz)] }); }
  state.towers = out;
}
// the pale road: crushed limestone and quarry grit packed by two hundred years of iron carts, two worn ruts, the
// crown grassed in the middle where the road has gone quiet (new: all of it, from the lore's "a pale road")
function paleRoad() { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#b9b3a4'; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 3200; i++) { g.fillStyle = ['#c9c3b4', '#a8a293', '#d4cfc2', '#9c9688', '#bdb5a2'][i % 5]; const x = r() * 128, y = r() * 256; g.fillRect(x, y, 1 + r() * 2.5, 1 + r() * 2.5); }
  for (const rx of [30, 98]) { g.fillStyle = 'rgba(110,104,92,0.35)'; g.fillRect(rx - 9, 0, 18, 256); g.fillStyle = 'rgba(90,86,76,0.25)'; g.fillRect(rx - 5, 0, 10, 256); }
  for (let i = 0; i < 260; i++) { g.strokeStyle = ['#7c7e56', '#8c8a5e', '#6c6e4c'][i % 3]; const x = 54 + r() * 20, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 2 - r() * 4); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.strokeStyle = ['#6e7050', '#7c7a54'][i % 2]; const x = r() < 0.5 ? r() * 8 : 120 + r() * 8, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 2 - r() * 4); g.stroke(); }
  return c; }
const inLand = (x, z, m = 2) => lands.some((L) => inR(x - L.at[0], z - L.at[1], L.bounds, m)) || (() => { const g = gal ? galAt(x, z) : null; return !!(g && g.s > -m && g.s < gal.L + m && Math.abs(g.d) < 5.5 + m); })();
function buildUpland(sheets) {
  const r = makeRng(7177), stoneM = new THREE.MeshLambertMaterial({ map: tex(gritTile()), color: 0xe2dccf });
  const ds = document.createElement('canvas'); ds.width = 64; ds.height = 64; { const c = ds.getContext('2d'); c.fillStyle = '#2c2a26'; c.fillRect(0, 0, 64, 64); let q = 3; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;      // drystone: flat grey stones laid in courses, dark gaps, no mortar
    for (let row = 0; row < 8; row++) { let x = -rr() * 10; while (x < 64) { const w = 6 + rr() * 11, sh = ['#9c988e', '#8a867c', '#aaa69a', '#7e7a70', '#b4b0a4'][Math.floor(rr() * 5)]; c.fillStyle = sh; c.fillRect(x + 0.7, row * 8 + 0.8, w - 1.2, 6.6); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 0.7, row * 8 + 0.8, w - 1.2, 1.4); x += w; } } }
  const dryM = new THREE.MeshLambertMaterial({ map: tex(ds) });
  const pieces = [], places = R.places.map((p) => p.at);
  const otherWay = (x, z, rid) => segs.some((q) => q.route !== rid && (() => { const dx = q.bx - q.ax, dz = q.bz - q.az, t = Math.max(0, Math.min(1, ((x - q.ax) * dx + (z - q.az) * dz) / q.L2)); return Math.hypot(x - q.ax - t * dx, z - q.az - t * dz) < 5; })());
  const lay = (A, B, gapEvery, rid) => { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz); if (L < 2) return; const ux = dx / L, uz = dz / L, n = Math.round(L / 1.3), l = L / n; let run = null, next = gapEvery[0] + r() * (gapEvery[1] - gapEvery[0]);
    const close = () => { if (run && run.b > run.a) solid.push({ ax: A[0] + ux * run.a, az: A[1] + uz * run.a, bx: A[0] + ux * run.b, bz: A[1] + uz * run.b, r: 0.32 }); run = null; };
    for (let i = 0; i < n; i++) { const m = (i + 0.5) * l, x = A[0] + ux * m, z = A[1] + uz * m;
      if (m > next) { next = m + 3 + gapEvery[0] + r() * (gapEvery[1] - gapEvery[0]); close(); i += 2; continue; }      // a gate long gone
      if (places.some((p) => Math.hypot(p[0] - x, p[1] - z) < 10) || inLand(x, z, 3) || (rid !== undefined && otherWay(x, z, rid))) { close(); continue; }
      const h = 0.95 + r() * 0.3; pieces.push([x, height(x, z), z, l + 0.04, h, 0.62, -Math.atan2(uz, ux)]); if (!run) run = { a: m - l / 2, b: m + l / 2 }; else run.b = m + l / 2; }
    close(); };
  for (const rt of R.routes) { if (rt.kind !== 'road') continue; const off = ROAD_W / 2 + 1.9;
    for (let i = 1; i < rt.pts.length; i++) { const a = rt.pts[i - 1], b = rt.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L;
      for (const s of [-1, 1]) lay([a[0] + nx * off * s + dx / L * 2, a[1] + nz * off * s + dz / L * 2], [b[0] + nx * off * s - dx / L * 2, b[1] + nz * off * s - dz / L * 2], [40, 80], rt.id); } }
  // field walls running off the road walls up over the rise
  const roads = R.routes.filter((q) => q.kind === 'road'); let fw = 0;
  for (let k = 0; k < 400 && fw < 26; k++) { const rt = roads[Math.floor(r() * roads.length)], i = 1 + Math.floor(r() * (rt.pts.length - 1)), a = rt.pts[i - 1], b = rt.pts[i], t = r(), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 60) continue;
    const s = r() < 0.5 ? -1 : 1, nx = -dz / L * s, nz = dx / L * s, bend = (r() - 0.5) * 0.6, ux = nx * Math.cos(bend) - nz * Math.sin(bend), uz = nx * Math.sin(bend) + nz * Math.cos(bend), x0 = a[0] + dx * t + nx * (ROAD_W / 2 + 2.2), z0 = a[1] + dz * t + nz * (ROAD_W / 2 + 2.2), len = 80 + r() * 180, x1 = x0 + ux * len, z1 = z0 + uz * len;
    if (x1 < R.bounds.x[0] - 60 || x1 > R.bounds.x[1] + 60) continue; lay([x0, z0], [x1, z1], [50, 110]); fw++; }
  if (pieces.length) { const g = new THREE.BoxGeometry(1, 1, 1), uvs = g.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setXY(i, uvs.getX(i) * 1.3, uvs.getY(i) * 1.0);
    const im = new THREE.InstancedMesh(g, dryM, pieces.length), cap = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stoneM, pieces.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cl = new THREE.Color();
    pieces.forEach(([x, y, z, l, h, t, ry], i) => { q.setFromEuler(e.set(0, ry, (r() - 0.5) * 0.04)); m4.compose(new THREE.Vector3(x, y + h / 2 - 0.12, z), q, new THREE.Vector3(l, h, t)); im.setMatrixAt(i, m4); const k = 0.85 + r() * 0.3; im.setColorAt(i, cl.setRGB(k, k * 0.99, k * 0.95));
      m4.compose(new THREE.Vector3(x, y + h - 0.02, z), q, new THREE.Vector3(l, 0.22, t * 0.75)); cap.setMatrixAt(i, m4); cap.setColorAt(i, cl.setRGB(k * 0.9, k * 0.9, k * 0.86)); });      // the cope: a course of stones on edge along the top
    for (const o of [im, cap]) { o.frustumCulled = false; root.add(o); state.surfaceOnly.push(o); } }
  // sheep-turf tussocks and grey boulders
  const tuft = document.createElement('canvas'); tuft.width = 32; tuft.height = 24; { const c = tuft.getContext('2d'); c.lineWidth = 1; for (let i = 0; i < 46; i++) { c.strokeStyle = ['#a89c6c', '#bcae7c', '#8a7e56', '#c8bc8e', '#6e6a4a'][i % 5]; const a = -Math.PI / 2 + (((i * 37) % 46) / 46 - 0.5) * 2.2, l = 9 + ((i * 13) % 12), bx = 16 + ((i * 7) % 7) - 3; c.beginPath(); c.moveTo(bx, 24); c.quadraticCurveTo(bx + Math.cos(a) * l * 0.5, 24 + Math.sin(a) * l * 0.6, bx + Math.cos(a) * l + (a > -1.57 ? 2 : -2), 24 + Math.sin(a) * l); c.stroke(); } }      // a tussock of winter moor grass, bleached
  const tG = new THREE.PlaneGeometry(1.1, 0.8); tG.translate(0, 0.36, 0); const tufts = [], rocks = [], [x0, x1] = R.bounds.x, [z0, z1] = R.bounds.y;
  const near = () => { const sg = segs[Math.floor(r() * segs.length)], t = r(), a = r() * 6.283, d = 4 + r() * r() * 90; return [sg.ax + (sg.bx - sg.ax) * t + Math.cos(a) * d, sg.az + (sg.bz - sg.az) * t + Math.sin(a) * d]; };
  for (let i = 0; i < 26000 && tufts.length < 16000; i++) { const [x, z] = r() < 0.65 ? near() : [x0 - 60 + r() * (x1 - x0 + 120), z0 - 60 + r() * (z1 - z0 + 120)], w = nearWay(x, z); if (w.d < (w.kind === 'road' ? ROAD_W / 2 + 2.8 : TRACK_W / 2 + 0.6) || inLand(x, z)) continue; tufts.push([x, height(x, z), z, 0.6 + r() * 0.9]); }
  { const im = new THREE.InstancedMesh(tG, sway(new THREE.MeshLambertMaterial({ map: tex(tuft), alphaTest: 0.5, side: THREE.DoubleSide }), 1.2), tufts.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0, 0)); tufts.forEach((p, i) => { m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, new THREE.Vector3(p[3], p[3], 1)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im); state.surfaceOnly.push(im); }
  for (let i = 0; i < 4000 && rocks.length < 700; i++) { const [x, z] = r() < 0.5 ? near() : [x0 - 60 + r() * (x1 - x0 + 120), z0 - 60 + r() * (z1 - z0 + 120)], w = nearWay(x, z); if (w.d < (w.kind === 'road' ? ROAD_W / 2 + 3 : 2) || inLand(x, z)) continue; rocks.push([x, height(x, z), z, 0.25 + r() * r() * 1.3, r() * 6]); }
  { const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), stoneM, rocks.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); rocks.forEach(([x, y, z, s, a], i) => { q.setFromEuler(e.set(a, a * 1.7, a * 0.3)); m4.compose(new THREE.Vector3(x, y + s * 0.3, z), q, new THREE.Vector3(s, s * 0.7, s * 0.9)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im); state.surfaceOnly.push(im); for (const [x, , z, s] of rocks) if (s > 0.8) solid.push({ ax: x, az: z, bx: x, bz: z, r: s * 0.8 }); }
  // birch, bare for the winter, only where a place's own sheet names birch
  const birchAt = R.places.filter((p) => { const s = sheets && sheets.get(p.id); return /birch/i.test(p.name + ' ' + ((s && s.use) || []).join(' ')); }).map((p) => p.at), trunks = [], twigs = [];
  for (const [bx, bz] of birchAt) for (let k = 0; k < 300 && trunks.length < birchAt.length * 70; k++) { const a = r() * 6.283, d = 6 + Math.sqrt(r()) * 46, x = bx + Math.cos(a) * d, z = bz + Math.sin(a) * d, w = nearWay(x, z); if (w.d < (w.kind === 'road' ? ROAD_W / 2 + 3 : 2.4) || inLand(x, z, 4)) continue; const h = 5 + r() * 4, y = height(x, z); trunks.push([x, y, z, h, (r() - 0.5) * 0.12]); for (let j = 0; j < 5; j++) twigs.push([x, y + h * (0.55 + j * 0.09), z, 1.0 + r() * 1.4, r() * 6.283]); solid.push({ ax: x, az: z, bx: x, bz: z, r: 0.25 }); }
  // the lower track runs through the birch to the Old Charcoal Lodge (the atlas: "The lower track through the birch: Greymaw
  // country"), so birch stands along it both sides, thinning away from it (new: the band's 3 to 38 m and the count)
  { const p49 = R.places.find((p) => /lower track's turning/i.test(p.name)), p40 = R.places.find((p) => /Old Charcoal Lodge/i.test(p.name)), lt = p49 && p40 && R.routes.find((q) => q.kind === 'track' && Math.hypot(q.pts[0][0] - p49.at[0], q.pts[0][1] - p49.at[1]) < 30 && Math.hypot(q.pts[q.pts.length - 1][0] - p40.at[0], q.pts[q.pts.length - 1][1] - p40.at[1]) < 30);
    if (lt) { const n0 = trunks.length; for (let i = 0; i < lt.pts.length - 1; i++) { const [ax, az] = lt.pts[i], [bx, bz] = lt.pts[i + 1], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l;
        for (let k = 0; k < l * 2.6 && trunks.length - n0 < 760; k++) { const u = r(), sd = r() < 0.5 ? -1 : 1, off = 3 + Math.pow(r(), 1.4) * 35, x = ax + (bx - ax) * u + nx * sd * off, z = az + (bz - az) * u + nz * sd * off, w = nearWay(x, z); if (w.d < 2.6 || inLand(x, z, 4)) continue; const h = 5 + r() * 4.5, y = height(x, z); trunks.push([x, y, z, h, (r() - 0.5) * 0.12]); for (let j = 0; j < 5; j++) twigs.push([x, y + h * (0.55 + j * 0.09), z, 1.0 + r() * 1.4, r() * 6.283]); solid.push({ ax: x, az: z, bx: x, bz: z, r: 0.25 }); } } } }
  if (trunks.length) { const bark = document.createElement('canvas'); bark.width = 8; bark.height = 32; { const c = bark.getContext('2d'); c.fillStyle = '#d9d6cc'; c.fillRect(0, 0, 8, 32); for (let i = 0; i < 14; i++) { c.fillStyle = '#2b2925'; c.fillRect((i * 3) % 8, (i * 7) % 32, 2 + (i % 3), 1); } }
    const tg = new THREE.CylinderGeometry(0.07, 0.13, 1, 6); tg.translate(0, 0.5, 0); const im = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial({ map: tex(bark, 1, 4) }), trunks.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    trunks.forEach(([x, y, z, h, lean], i) => { q.setFromEuler(e.set(lean, 0, lean * 0.7)); m4.compose(new THREE.Vector3(x, y - 0.1, z), q, new THREE.Vector3(1, h, 1)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im); state.surfaceOnly.push(im);
    const bg = new THREE.CylinderGeometry(0.01, 0.03, 1, 4); bg.translate(0, 0.5, 0); const bm = new THREE.InstancedMesh(bg, sway(new THREE.MeshLambertMaterial({ color: 0x3a3029 }), 3), twigs.length);
    twigs.forEach(([x, y, z, l, a], i) => { q.setFromEuler(e.set(Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8)); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, l, 1)); bm.setMatrixAt(i, m4); }); bm.frustumCulled = false; root.add(bm); state.surfaceOnly.push(bm); }
  state.upland = { walls: pieces.length, fieldWalls: fw, tufts: tufts.length, rocks: rocks.length, birch: trunks.length };
}
function ground(x, z) { let g = ground0(x, z); if (DW) g = DW.adjust(x, z, g); for (const f of RIVON) g = f(x, z, g); return g; }      // sitting 131: the dry ways laid over the country's own ground; sitting 135: Brackenreach's river run on past the town      // sitting 131: the dry ways laid over the country's own ground
function ground0(x, z) {
  if (COUNTRY === 'upland') return lands.length ? upLand(x, z, upland(x, z)) : upland(x, z);
  let mere = null; if (site) { const lx = x - site.at[0], lz = z - site.at[1]; if (Math.abs(lx) < 60 && Math.abs(lz) < 50 && inPoly(lx / 1.12, lz / 1.12, site.ground)) return -7; const sp = spurAt(x, z); if (sp !== null) return sp; const r = Math.hypot(lx / 52, lz / 44); if (r < 2.4) mere = { deep: WATER_Y - 1.4 - (r < 1.6 ? 0 : 0), t: Math.max(0, Math.min(1, (r - 1.7) / 0.7)) }; }      // the site's island stands on its own; round it the mere is deep (its fabric: everything else is water)      // the site's island stands on its own; under it the mere is deep
  let lg = null, lk = 0; const la = lands.length ? landAt(x, z, 30) : null, lf0 = fenLiftF(x, z); let lift = lf0;
  if (la) { const { L, lx, lz } = la, f = landFloor(L, lx, lz, x, z), LL = landLift(L); if (f !== null && f.only) return f.y + LL; if (f !== null) { lg = f.y; lk = 1; lift = LL; }
    else { const [[x0, z0], [x1, z1]] = L.bounds, d = Math.hypot(Math.max(0, x0 - lx, lx - x1), Math.max(0, z0 - lz, lz - z1)); lg = 0.1 + noise(x * 3.1, z * 3.1) * 0.04; lk = Math.max(0, Math.min(1, 1 - (d - 4) / 26)); lift = lf0 + (LL - lf0) * lk; } }      // a land's own ground: dry turf on the plan's ground, its cuts, ponds and reed as the plan draws them, falling to the country round it
  const w = nearWay(x, z); const half = w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2;
  if (w.d <= half + 0.3) return (w.kind === 'road' ? 0.22 : lk >= 1 ? Math.max(0.06, lg) : 0.06) + lift;
  const n = noise(x, z), pl = nearPlace(x, z).d;
  const firm = Math.min(1, Math.max(0, (w.d - half - (w.kind === 'road' ? 1.4 : 2)) / (w.kind === 'road' ? 3.5 : 9))), keep = Math.min(1, Math.max(0, (pl - 14) / 16));        // the ground falls away from a way over nine metres, and holds up round a place
  const wet = (n > -0.05 ? Math.min(1, (n + 0.05) / 0.3) : 0) * Math.max(0, 1 - lift / 2);      // the firm ground the design raises holds no standing wet
  let g0 = 0.05 - firm * 0.12 + n * 0.1 - wet * firm * keep * 3.6; if (lk) g0 = lg * lk + g0 * (1 - lk); return (mere ? Math.min(g0, mere.deep + (g0 - mere.deep) * mere.t) : g0) + lift;
}
const dry = (x, z) => height(x, z) > waterY(x, z) + 0.15;

const state = { ready: false, places: [], labels: [], near: null, walked: 0, zone: null };
const party = [], keys = {}; let tNow = 0, book = null, route = null;
const camAt = new THREE.Vector3();
const lamp = new THREE.PointLight(0xffa860, 13, 22, 1.5); root.add(lamp);
// V3 (sitting 118): every fire and lit doorway a source; the nearest few get real light, all lay a glow; ?oldlight for each fire its own light
const OLDLIGHT = /[?&]oldlight\b/.test(location.search), fireL = OLDLIGHT ? null : makeFireLight(root); let fireDark = 0.55;
// ash-moths: the bestiary has them anywhere a flame burns, so a few turn round Edda's lamp
const moths = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3)), new THREE.PointsMaterial({ color: 0xd8d2c4, size: 0.07, transparent: true, opacity: 0.85 })); moths.frustumCulled = false; root.add(moths);
let talk = null, wx = null; const wxs = new WxState(); let wxScan = 0, PLANTS = null, plants = null, LIFE = null, life = null, STRUCT = null, struct = null, PROPS = null, props = null;
// ---- sound (sitting 120: sound.js). It wakes on the first key or click, as browsers require; M mutes; ?nosound has none.
const snd = new Sound(); window.__sound = snd; const sndR = makeRng(12001), sndV = new THREE.Vector3(); let sndWas = { indoors: false, floor: 0, room: null }, sndLap = 0, sndLapT = 0, sndHowl = 40, sndBell = 30;
snd.where = (x, z) => { sndV.set(x, camY + 1, z).applyMatrix4(camera.matrixWorldInverse); return { d: Math.hypot(x - camAt.x, z - camAt.z), pan: Math.max(-1, Math.min(1, sndV.x / Math.max(6, -sndV.z) * 1.4)) }; };
if (!NOSOUND) { const wake = () => { snd.start(); }; addEventListener('pointerdown', wake, { once: true }); addEventListener('keydown', wake, { once: true }); }
addEventListener('keydown', (e) => { if (e.repeat || e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'm' && snd.ctx) say(snd.toggleMute() ? 'Sound off (M).' : 'Sound on (M).'); if (k === 'b' && snd.on) snd.play(sPage); });
// what the ground is under a foot: the fen's peat, the Causeway's stone, boards and flags indoors, the uplands' turf, scree and gravel, water
function groundKind(x, z) { const wet = WX_OFF ? 0 : wxs.wet;
  if (bank && bank.cur === 1) return { kind: 'turf', wet: 0, soft: 0.45 };      // knee-deep ash: sound dies in it (the sheet)
  if (under && under.cur === 1) return { kind: 'flags', wet: 0.3, soft: 0.9 };
  if (site && site.cur > 0 && siteFloor(x, z) !== null) return { kind: 'boards', wet: 0 };
  if (state.indoors) return { kind: state.floor > 0 ? 'boards' : 'flags', wet: 0 };
  if (height(x, z) < waterY(x, z) - 0.05) return { kind: 'splash', wet };
  const w = nearWay(x, z), up = COUNTRY === 'upland';
  if (w.kind === 'road' && w.d < ROAD_W / 2 + 0.2) return { kind: up ? 'gravel' : 'stone', wet };
  if (w.kind && w.d < TRACK_W / 2 + 0.3) return { kind: up ? 'gravel' : 'peat', wet: up ? wet : Math.max(wet, 0.3) };
  return { kind: !up ? 'peat' : R.zone === 'z1' ? 'scree' : 'turf', wet: !up ? Math.max(wet, 0.25) : wet }; }
// the score (sitting 121: score.js): the country's theme, turned by the hour and the weather; a fight's pulse by its threat;
// a staged chapter's own colour; a close at a chapter's end. Quieter in a room, quieter still in the Bank.
let sco = null, scoT = 0, scoDone = -1, scoRun = null;
function threatNow() { if (!(mode === 'tactic' || mode === 'fight') || !tac) return 0; const k = (tac.pack && tac.pack.kind) || '', foes = (tac.units || []).filter((u) => u.side === 'enemy' && !u.down).length; if (!foes) return 0;
  let t = /troll|ogre|gravenback|crawler|clapperhang/.test(k) ? 3 : foes >= 4 ? 2 : 1; if (tac.beat) t = Math.min(3, t + 1); return t; }
function scoreStep(dt) { if (NOMUSIC || !snd.on) return; if (!sco) sco = new Score(snd.ctx, snd.music); scoT -= dt; if (scoT > 0) return; scoT = 0.1;
  const run = story && story.run, done = story && story.done ? story.done.length : 0; if (run) scoRun = run.id; if (scoDone >= 0 && done > scoDone && scoRun) { sco.close(snd.ctx.currentTime + 0.3); scoRun = null; } scoDone = done;      /* a close only when a chapter being played ends */
  sco.set({ theme: COUNTRY === 'fen' ? 'fen' : R.zone === 'z1' ? 'high' : 'bell', night: state.part === 'night', wx: wx ? wx.id : 'ashfall', indoors: bank && bank.cur === 1 ? 2 : state.indoors ? 1 : 0, fight: threatNow(), beat: run && SCORE_BEATS[run.id] ? run.id : null, title: false }); sco.update(); }
// V7 (sitting 124): the small life moves; still weather brings the midges out, ashfall and a squall send the herons to ground
const lifeP = []; function lifeStep(dt) { const sh = (id) => (wx ? wx.share(id) : 0), indoors = !!state.indoors || !!(bank && bank.cur === 1) || !!(under && under.cur === 1); life.hide(indoors); if (indoors) return;
  lifeP.length = 0; for (const f of party) if (f.mesh && f.mesh.visible) lifeP.push([f.pos.x, f.pos.z]);
  life.update(dt, tNow, camera.position, lifeP, { part: clock.part || dayPart(clock.hour || 12), still: sh('calm'), hide: sh('ashfall') + sh('squall') > 0.5 }); }
function soundStep(dt) { if (plants) plants.view(camAt.x, camAt.z, tNow); if (life) lifeStep(dt); scoreStep(dt); if (!snd.on || !wx) return; const sh = (id) => wx.share(id), n = wx.now(), run = !!(keys.shift || state.run);
  snd.ears(n.hearing, !!state.indoors || !!(bank && bank.cur === 1), sh('miasma'));
  for (const f of party) { if (!f.mesh || !f.mesh.visible) continue; const p = f.pos, s = f.sndS || (f.sndS = { x: p.x, z: p.z, acc: sndR() }); const d = Math.hypot(p.x - s.x, p.z - s.z); s.x = p.x; s.z = p.z;
    if (d > 3 || mode === 'fight' && !f.to) { s.acc = 0; continue; } s.acc += d; const stride = run ? 1.3 : 0.76;
    if (s.acc >= stride) { s.acc -= stride; const g = groundKind(p.x, p.z); const kind = g.kind !== 'splash' && g.wet > 0.5 && (g.kind === 'stone' || g.kind === 'gravel' || g.kind === 'peat') && sndR() < g.wet * 0.18 ? 'splash' : g.kind; snd.play(sStep, p.x, p.z, 8, kind, { run, wet: g.wet, soft: (g.soft || 1) * 0.75 }); } }      // now and then a foot finds a puddle
  if (state.indoors !== sndWas.indoors) { snd.play(sDoor, party[0].pos.x, party[0].pos.z, 10, { open: true }); sndWas.indoors = state.indoors; }
  if ((state.floor || 0) !== sndWas.floor) { snd.play(sStair, party[0].pos.x, party[0].pos.z, 10); sndWas.floor = state.floor || 0; }
  // the water at the edge: how much of a ring about the lead is water, looked at twice a second
  sndLapT -= dt; if (sndLapT <= 0) { sndLapT = 0.5; const L = party[0].pos; let w = 0; for (let i = 0; i < 8; i++) { const a = i * 0.785, x = L.x + Math.cos(a) * 6, z = L.z + Math.sin(a) * 6; if (height(x, z) < waterY(x, z) - 0.1) w++; } sndLap = (state.indoors || (bank && bank.cur === 1)) ? 0 : w / 8; }
  const fire = fireL && fireL.nearest ? fireL.nearest(camAt.x, camAt.z) : null, fk = fire ? Math.max(0, 1 - fire.d / (14 * n.hearing)) : 0, fw = fire ? snd.where(fire.x, fire.z) : null;
  snd.bed.update(dt, sh, { indoors: !!state.indoors, lap: sndLap * (1 - 0.6 * sh('hoarfrost')), fire: fk * fk, firePan: fw ? fw.pan : 0 });
  // the Greymaw's sign: a howl answered from two directions (bestiary), far off, at night and in the frost, on the open fen and road
  const night = state.part === 'night' || state.part === 'dusk'; sndHowl -= dt;
  if (sndHowl <= 0) { sndHowl = 120 + sndR() * 200; if (!state.indoors && !(bank && bank.cur === 1) && (night || sh('hoarfrost') > 0.5) && sh('squall') < 0.3 && R.zone !== 'z1') { const a = sndR() * 6.28, b = a + 1.6 + sndR() * 2.4, L = party[0].pos; snd.play(sBeast, L.x + Math.cos(a) * 70, L.z + Math.sin(a) * 70, 45, 'greymaw', 'howl'); setTimeout(() => { if (snd.on) snd.play(sBeast, L.x + Math.cos(b) * 85, L.z + Math.sin(b) * 85, 45, 'greymaw', 'howl'); }, 2600 + sndR() * 1800); } }
  // the Bell Pool: on still nights a bell sounds from under the water (atlas). Heard only below, in the Bank
  sndBell -= dt; if (sndBell <= 0) { sndBell = 50 + sndR() * 70; if (bank && bank.cur === 1 && sh('calm') > 0.5 && night) { const pool = (bank.areas || []).find((a) => a.k === 'water' && /Bell Pool/.test(a.name || '')); const x = pool && pool.circle ? bank.at[0] + pool.circle[0] : null, z = pool && pool.circle ? bank.at[1] + pool.circle[1] : null; snd.play(drownedBell, x, z, 60, 0.12); } }
}
const herons = [], trail = []; let camY = 0;
const WADE = 0.75, WADE_PACE = 0.4;          // new: water to the thigh can be waded at 40 parts in 100; deeper, the mere takes a walker
const canGo = (x, z) => { if (under && under.cur === 1) return underFloor(x, z) !== null; if (bank && bank.cur === 1) return bankFloor(x, z) !== null && !blocked(x, z); if (site && site.cur > 0) { const f = siteFloor(x, z), lx = x - site.at[0], lz = z - site.at[1]; if (f === null || (site.cur === 2 && !inR(lx, lz, site.steps))) { if (site.cur === 2 && tNow - (state.wadeSaid || -99) > 6) { state.wadeSaid = tNow; say('The steps down: do not wade. Eels.'); } return false; } return !blocked(x, z); } return height(x, z) > waterY0(x, z) - WADE && !blocked(x, z); };      /* a river can be waded anywhere (sitting 127) */
const solid = [];       // wall pieces and blocking props, as segments in metres with a half-thickness
// how far a point stands clear of every solid (negative inside one)
function clearance(x, z) { if (under && under.cur === 1) return 1e9; let c = 1e9; for (const q of solid) { if (q.b && (q.k || 0) !== q.b.cur) continue; const dx = q.bx - q.ax, dz = q.bz - q.az, L = Math.hypot(dx, dz); let d; if (L < 0.01) d = Math.hypot(x - q.ax, z - q.az); else { const ux = dx / L, uz = dz / L, al = (x - q.ax) * ux + (z - q.az) * uz, pe = Math.abs((x - q.ax) * uz - (z - q.az) * ux), out = al < 0 ? -al : al > L ? al - L : 0, side = pe - q.r; d = out > 0 && side > 0 ? Math.hypot(out, side) : Math.max(out, side); c = Math.min(c, d); continue; } c = Math.min(c, d - q.r); } return c; }      // square-ended, as blocked() is
function blocked(x, z) { if (under && under.cur === 1) return false; for (const q of solid) { if (q.b && (q.k || 0) !== q.b.cur) continue; const dx = q.bx - q.ax, dz = q.bz - q.az, L = Math.hypot(dx, dz); if (L < 0.01) { if (Math.hypot(x - q.ax, z - q.az) < q.r + 0.28) return true; continue; } const ux = dx / L, uz = dz / L, sx = (x - q.ax) * ux + (z - q.az) * uz, px = Math.abs((x - q.ax) * uz - (z - q.az) * ux); if (sx > -0.24 && sx < L + 0.24 && px < q.r + 0.24) return true; } return false; }      // square-ended: a door's full width is clear
// what falls: sleet in long slanted streaks, cinders on the red wind, frost-glitter in the hard cold. Ash is the ordinary night's.
const fallN = 1400, fallG = new THREE.BufferGeometry(); { const p = new Float32Array(fallN * 3), sd = new Float32Array(fallN); for (let i = 0; i < fallN; i++) { p[i * 3] = Math.random() * 60 - 30; p[i * 3 + 1] = Math.random() * 20; p[i * 3 + 2] = Math.random() * 44 - 22; sd[i] = Math.random(); } fallG.setAttribute('position', new THREE.BufferAttribute(p, 3)); fallG.setAttribute('seed', new THREE.BufferAttribute(sd, 1)); }
const fallM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, sleet: { value: 0 }, cinder: { value: 0 }, frost: { value: 0 } },
  vertexShader: `attribute float seed; uniform float t, sleet, cinder, frost; uniform vec3 c; varying vec4 col;
    void main(){ vec3 p = position; float kind = seed < .5 ? 0. : (seed < .8 ? 1. : 2.); float on = kind < .5 ? sleet : (kind < 1.5 ? cinder : frost);
      float vy = kind < .5 ? 15. : (kind < 1.5 ? 1.2 : .15), vx = kind < .5 ? 4. : (kind < 1.5 ? 11. + seed*6. : .2);
      p.y = mod(p.y - t*vy*(.7+seed), 20.) - 2. + c.y; p.x = mod(p.x + t*vx + sin(t*2.+seed*40.)*(kind > .5 && kind < 1.5 ? .8 : .05) + 30. - c.x, 60.) - 30. + c.x; p.z = mod(p.z + 22. - c.z, 44.) - 22. + c.z;
      vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv; gl_PointSize = on < .02 ? 0. : (kind < .5 ? 52. : (kind < 1.5 ? 60. : 30.)) / -mv.z * (.6 + seed);
      col = kind < .5 ? vec4(.62,.68,.74,.55*on) : (kind < 1.5 ? vec4(1.,.42+.3*fract(seed*7.),.08,.9*on*(.6+.4*sin(t*9.+seed*50.))) : vec4(.8,.9,1.,.7*on*step(.6, sin(t*3.+seed*90.)))); }`,
  fragmentShader: 'varying vec4 col; void main(){ gl_FragColor = col; }' });
{ const pts = new THREE.Points(fallG, fallM); pts.frustumCulled = false; root.add(pts); }
// sleet and cinders fall as streaks: each is a short line from where it is back along the way it is going
const streakN = 2600, streakG = new THREE.BufferGeometry(); { const p = new Float32Array(streakN * 6), sd = new Float32Array(streakN * 2), tl = new Float32Array(streakN * 2); for (let i = 0; i < streakN; i++) { const x = Math.random() * 60 - 30, y = Math.random() * 20, z = Math.random() * 44 - 22, r = Math.random(); for (let k = 0; k < 2; k++) { p.set([x, y, z], (i * 2 + k) * 3); sd[i * 2 + k] = r; tl[i * 2 + k] = k; } } streakG.setAttribute('position', new THREE.BufferAttribute(p, 3)); streakG.setAttribute('seed', new THREE.BufferAttribute(sd, 1)); streakG.setAttribute('tail', new THREE.BufferAttribute(tl, 1)); }
const OLDSLEET = /[?&]oldsleet\b/.test(location.search);      // sitting 146: sleet's streaks longer and brighter so they read at play size; ?oldsleet shows the old
const streakM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, sleet: { value: 0 }, cinder: { value: 0 }, sLen: { value: OLDSLEET ? .05 : .06 }, sA: { value: OLDSLEET ? .5 : .62 } },
  vertexShader: `attribute float seed, tail; uniform float t, sleet, cinder, sLen, sA; uniform vec3 c; varying vec4 col;
    void main(){ vec3 p = position; float cin = step(.62, seed), on = cin > .5 ? cinder : sleet;
      vec3 v = cin > .5 ? vec3(10. + seed*7., 1.0 + sin(t*1.7 + seed*60.)*1.6, 1.5*sin(seed*30.)) : vec3(4.2, -15.*(.75+seed*.5), .6);
      float age = t*(.8+seed*.4); vec3 q = p + v*age; q.y = mod(q.y, 20.) - 2. + c.y; q.x = mod(q.x + 30. - c.x, 60.) - 30. + c.x; q.z = mod(q.z + 22. - c.z, 44.) - 22. + c.z;
      q -= v * tail * (cin > .5 ? .05 : sLen);
      vec4 mv = modelViewMatrix * vec4(q,1.); gl_Position = projectionMatrix * mv;
      col = cin > .5 ? vec4(1., .45 + .35*fract(seed*7.), .1, on * (1. - tail*.6) * (.75 + .25*sin(t*9. + seed*50.))) : vec4(.6, .66, .72, on * sA * (1. - tail*.7)); }`,
  fragmentShader: 'varying vec4 col; void main(){ gl_FragColor = col; }' });
{ const ls = new THREE.LineSegments(streakG, streakM); ls.frustumCulled = false; root.add(ls); }
// the level about the party: the lowest of where they stand and the mean of a ring 30 m out (water counts as its surface)
function wxGround() { const v = window.__region && window.__region.view, c = v && v.at ? { x: v.at[0], z: v.at[2] } : camAt; if (!c) return null; const hw = (x, z) => Math.max(height(x, z), waterY(x, z)); let m = 0; for (let i = 0; i < 10; i++) { const a = i * 0.628; m += hw(c.x + Math.cos(a) * 30, c.z + Math.sin(a) * 30); } return Math.min(hw(c.x, c.z), m / 10); }
// O56: the party and the people within earshot notice the weather (data/weather/system.json: party, heard; new lines, the folk names the lore's)
const WX_KEY = 'long-account-weather-1', wxLater = []; let wxSys = null, wxSaveT = 0;
function wxSave() { if (!wx || !wx.save || wx.pinned) return; try { localStorage.setItem(WX_KEY, JSON.stringify(wx.save())); } catch (e) { /* no storage */ } }
function wxNotice(id) { if (!wxSys || !wx || wx.pinned && !window.__wxTalk) return; const lead = party[0]; if (!lead) return; const r = makeRng(Math.floor(tNow * 131) + 7);
  if (talk && !state.indoors) { const opts = (wxSys.party[id] || []).filter((ex) => ex.every((l) => talk.here(l.who, l.say))); if (opts.length) talk.speak(opts[Math.floor(r() * opts.length)]); }
  const near = []; for (const p of state.places || []) for (const q of p.people || []) if (q.fig && q.fig.mesh && q.fig.mesh.visible) near.push(q.fig); for (const b of houses) for (const q of b.people || []) if (q.fig && q.fig.mesh && q.fig.mesh.visible) near.push(q.fig);
  const f = near.filter((g) => Math.hypot(g.pos.x - lead.pos.x, g.pos.z - lead.pos.z) < 22).sort((a, b) => Math.hypot(a.pos.x - lead.pos.x, a.pos.z - lead.pos.z) - Math.hypot(b.pos.x - lead.pos.x, b.pos.z - lead.pos.z))[0];
  const heard = wxSys.heard[id] || []; if (f && talk && heard.length) talk.q.push({ at: talk.t + 4.5, who: '@' + f.pos.x.toFixed(2) + ',' + f.pos.z.toFixed(2) + ',' + (f.pos.y + 2.3).toFixed(2), say: heard[Math.floor(r() * heard.length)] });
  state.wxNoticed = (state.wxNoticed || 0) + 1; }
function weatherLook(dt) {
  if (!wx) return 1; wx.tick(dt); if (wx.save && tNow - wxSaveT > 20) { wxSaveT = tNow; wxSave(); } while (wxLater.length && wxLater[0].at <= tNow) wxLater.shift().fn(); const n = wx.now(), sh = (id) => wx.share(id);
  scene.fog.density = 0.0125 * Math.pow(24 / n.sight, 0.62);
  const fc = new THREE.Color(0x24282b).lerp(new THREE.Color(0x2c3a2a), sh('miasma')).lerp(new THREE.Color(0x3a1f14), sh('squall') * 0.8).lerp(new THREE.Color(0x1d2733), sh('hoarfrost') * 0.8).lerp(new THREE.Color(0x1c2024), sh('sleet') * 0.6); scene.fog.color.copy(fc);
  hemi.intensity = (state.indoors ? 0.42 : 1) * ((SHADOWS ? 1.45 : 1.7) + 0.9 * sh('hoarfrost') + 0.35 * sh('calm') - 0.35 * sh('sleet') - 0.2 * sh('miasma')); hemi.color.set(0x9aa6b3).lerp(new THREE.Color(0xbfd6ff), sh('hoarfrost')).lerp(new THREE.Color(0xff9a6a), sh('squall') * 0.6).lerp(new THREE.Color(0xa9c49a), sh('miasma') * 0.5);
  fallM.uniforms.t.value = tNow; fallM.uniforms.c.value.set(camAt.x, OLDSLEET ? 0 : camY, camAt.z);      /* sitting 146: what falls is about the party's own height; it fell at sea level before, so in the hills it fell under the ground */ fallM.uniforms.sleet.value = 0; fallM.uniforms.cinder.value = sh('squall') * 0.5; streakM.uniforms.t.value = tNow; streakM.uniforms.c.value.set(camAt.x, OLDSLEET ? 0 : camY, camAt.z); const roofed = state.indoors ? 0.06 : 1; streakM.uniforms.sleet.value = sh('sleet') * roofed; streakM.uniforms.cinder.value = sh('squall') * roofed; fallM.uniforms.frost.value *= roofed; fallM.uniforms.frost.value = sh('hoarfrost');
  ash.uniforms.px.value = (state.indoors ? 0.15 : 1) * 2 * (sh('ashfall') + 0.5 * sh('miasma') + 0.6 * sh('sleet') + 0.8 * sh('squall'));        // nothing falls in the Calm or the frost
  { const out = sh('ashfall') + sh('squall') < 0.5; for (const h of herons) h.visible = out; }      // the lore: herons go to ground in ashfall and in a squall
  moths.visible = sh('sleet') < 0.5; lamp.intensity = 13 * (1 + 0.25 * sh('squall') - 0.3 * sh('sleet'));
  state.weather = n.id; state.sight = n.sight; hourLook(dt);
  WATERU.uSleet.value = state.indoors ? 0 : sh('sleet');
  if (!WX_OFF) { wxs.update(dt, tNow, sh, clock.hour, state.indoors, wxGround, scene.fog.color); state.wet = Math.round(wxs.wet * 100) / 100; state.ashLying = Math.round(wxs.ash * 100) / 100; if (tNow - wxScan > 4) { wxScan = tNow; state.wxPatched += wxScene(root); } } hemi.intensity *= w11Dark; if (clock.hour == null) sunL.intensity = SHADOWS ? 1.4 : 0.9; sunL.intensity *= w11Dark; return n.footing; }      // W11: the dark of the service passage        // Edda's lamp, as on the Causeway
// ---- the hour's light (new, sitting 69). The weather sets the light as it always has; the hour then moves it,
// so a miasma stays green and a frost blue at every hour. The look every scene was made under is near the dusk's:
// at dusk it is only warmed and dimmed a little. Night is the open rules' darkness with the ash for a sky: the fog closes, the ground goes blue-black,
// and Edda's lamp is worth more. By day (O8) the far haze is dun: a coin day is grey and flat, a coal day a brown
// gloom, and a clear noon, ten to half past two on the days the calendar gives it, burns through. Every sunrise and
// sunset shows the coal sun, red and low. A Bright Hour is not made here.
let lampK = 1;
const smo = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const TOD = {      // each against the scenes' own look: dusk, night, then a coin day, a clear noon and a coal day
  fog: { dusk: [1.22, 0.95, 0.83], night: [0.26, 0.28, 0.36], coin: [1.42, 1.3, 1.16], clear: [1.95, 1.8, 1.6], coal: [1.12, 0.88, 0.76] },
  hemi: { dusk: [1.14, 0.96, 0.86], night: [0.7, 0.82, 1.08], coin: [1.06, 1.0, 0.9], clear: [1.26, 1.18, 1.05], coal: [1.08, 0.9, 0.8] },
  hemiI: { dusk: [0.94, 0.94, 0.94], night: [0.17, 0.17, 0.17], coin: [1.08, 1.08, 1.08], clear: [1.32, 1.32, 1.32], coal: [0.86, 0.86, 0.86] },
  sun: { dusk: [1.0, 0.6, 0.42], night: [0, 0, 0], coin: [0.36, 0.35, 0.33], clear: [1.4, 1.3, 1.15], coal: [0.4, 0.26, 0.21] },
  skyLo: { dusk: [0.05, 0.062, 0.072], night: [0.012, 0.014, 0.018], coin: [0.1, 0.1, 0.095], clear: [0.15, 0.16, 0.16], coal: [0.06, 0.05, 0.05] },
  skyHi: { dusk: [0.3, 0.19, 0.13], night: [0.05, 0.04, 0.035], coin: [0.28, 0.26, 0.22], clear: [0.44, 0.43, 0.39], coal: [0.2, 0.12, 0.09] },
  glit: { dusk: [0.5, 0.33, 0.2], night: [0.1, 0.08, 0.06], coin: [0.3, 0.28, 0.24], clear: [0.62, 0.56, 0.44], coal: [0.3, 0.18, 0.12] } };
const PART_SAY = { dawn: 'Dawn. The coal sun comes up out of the ash, red.', day: { coin: 'Day: a pale coin behind the ash, and grey light.', clear: 'Day. A clear noon is due: the sun will burn through about ten.', coal: 'A coal day: the dark disc all day, its edge red.' }, dusk: 'Dusk. The coal sun goes down into the ash.', night: 'Night. The Quiet, until dawn.' };
function hourLook(dt) {
  if (clock.hour == null) return;
  if (mode === 'walk') clock.hour = (clock.hour + dt * clock.rate) % 24;
  const f = sunFace(clock.day, clock.hour / 24), part = dayPart(clock.hour), hi = smo(0.1, 0.35, f.el), nt = 1 - f.up, dk = f.up * (1 - hi), dy = f.up * hi;
  const mixOf = (key) => { const T = TOD[key], d = f.kind === 'coal' ? T.coal : T.coin.map((v, i) => v + (T.clear[i] - v) * f.clear); return T.dusk.map((v, i) => v * dk + T.night[i] * nt + d[i] * dy); };
  const fr = mixOf('fog'), hr = mixOf('hemi'), indoorsK = state.indoors ? 0.5 : 1, ease = (v) => 1 + (v - 1) * indoorsK;
  scene.fog.color.setRGB(scene.fog.color.r * fr[0], scene.fog.color.g * fr[1], scene.fog.color.b * fr[2]); scene.fog.density *= 1 + 0.4 * nt * indoorsK;
  hemi.color.setRGB(hemi.color.r * hr[0], hemi.color.g * hr[1], hemi.color.b * hr[2]); hemi.intensity *= ease(mixOf('hemiI')[0]);
  const sc = mixOf('sun'), si = Math.max(sc[0], sc[1], sc[2]); sunL.intensity = (SHADOWS ? 1.4 : 0.9) * si; if (si > 0) sunL.color.setRGB(sc[0] / si, sc[1] / si, sc[2] / si);
  sunDir.set(Math.cos(f.az) * 50 * Math.max(0.25, Math.cos(f.el)), 6 + Math.sin(Math.max(0, f.el)) * 60, -50 + Math.sin(f.az) * 18);      // east at dawn, high and to the south at noon, west at dusk
  const wu = frame.water && frame.water.material.uniforms; if (wu && wu.skyLo) { wu.skyLo.value.fromArray(mixOf('skyLo')); wu.skyHi.value.fromArray(mixOf('skyHi')); wu.glitC.value.fromArray(mixOf('glit')); }
  lampK = 1 + 0.45 * nt - 0.3 * dy; fireDark = Math.min(1, nt + dk * 0.55);
  RIM.value = 0.06 + 0.3 * fireDark;      /* the edge of light on people and beasts, stronger as the light goes (rim.js, sitting 146) */
  if (townTime) townTime(clock.hour);      // Brackenreach's ladders and lamps by the hour (sitting 130)
  state.hour = Math.round(clock.hour * 100) / 100; state.part = part; state.sun = f.kind; state.clear = Math.round(f.clear * 100) / 100;
  if (part !== clock.part) { const first = clock.part === null; clock.part = part; onPart(part, first); const w = PART_SAY[part]; say(typeof w === 'string' ? w : f.kind === 'clear' && clock.hour >= 10 && clock.hour < 14.5 ? 'A clear noon: the sun burns through the ash, and things throw shadows.' : w[f.kind]); }
}


const OLDLOAD = /[?&]oldload\b/.test(location.search);      // sitting 133: ?oldload measures the hollows as before
let LT0 = 0; const LT = (n) => { const t = performance.now(); (state.loadMs = state.loadMs || {})[n] = Math.round(t - LT0); LT0 = t; };      // sitting 133: where the loading goes, step by step
function build(zoneData) {
  LT0 = performance.now(); state.loadMs = { before: Math.round(LT0) };
  for (const r of R.routes) if (r.kind !== 'listen') for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i]; segs.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], L2: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, kind: r.kind, route: r.id }); }
  COUNTRY = FEN.test(R.zone) ? 'fen' : 'upland'; state.country = COUNTRY;
  // each country's own grade (sitting 100, O54; new): the Causeway's fen cool and damp, the Bell Road warmer with its stone and its
  // lime, the highland edge cold and clear. A tint, how much colour, how much contrast, and a lift in the dark
  { const GR = { z3: [[0.97, 1.0, 1.04], 0.86, 1.05, 0], z2: [[1.05, 1.0, 0.94], 0.94, 1.06, 0.004], z1: [[0.94, 0.99, 1.07], 0.8, 1.12, 0.012] }[R.zone]; if (GR && !/[?&]nograde\b/.test(location.search)) Object.assign(frame.grade, { tint: new THREE.Vector3(...GR[0]), sat: GR[1], con: GR[2], lift: GR[3] }); }
  houses = R.buildings || []; if (R.sites && R.sites[0]) site = { ...R.sites[0], cur: 0, built: false };
  lands = (R.lands || []).map((L) => ({ ...L, cur: 0, floors: 1, roof: true, rooms: {}, people: [] }));
  COUNTRY = FEN.test(R.zone) ? 'fen' : 'upland'; galleryPrep(); damPrep(); if (COUNTRY === 'upland') for (const L of lands) upLandPlane(L);
  for (const L of lands) L.townF = L.plan === 'brackenreach' && TOWN ? townFloor(L, TOWN) : null;
  RIVON = lands.filter((L) => L.townF).map((L) => riverOn(L, TOWN)).filter(Boolean);      // sitting 135: the river past the town's ends
  for (const L of lands) for (const r of L.routes.filter((q) => (COUNTRY !== 'upland' || q.k === 'track' || q.k === 'road') && !(L.plan === 'brackenreach' && q.k === 'secret' && !OLDFAR))) for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i]; segs.push({ ax: L.at[0] + a[0], az: L.at[1] + a[1], bx: L.at[0] + b[0], bz: L.at[1] + b[1], L2: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, kind: 'track', land: L.plan }); }      // the plan's own ways are tracks in the country
  DW = DRY && COUNTRY !== 'upland' ? prepDryWays(DRY, R.zone, R, segs, WATER_Y, noise) : null; if (DW) state.dryWays = [...DW.ids];      // sitting 131: the dry ways laid in the fen's ground, south of the Causeway (O41)
  // sitting 127: the relief's rivers, each in its own cut channel (rivers.js, data/rivers/); kept off the lands, the Bent Span's gorge and the
  // dam's valley (90 m round), the Roofed Mile, and the ground round every place (35 m round a hunting ground, threshold, atlas place or great complex, 14 m round a wayside or place, let in
  // over 16 to 20) so no beat's ground moves
  riv = null; if (COUNTRY === 'upland' && RLF && RIVERS && RIVERS.zones[R.zone] && !OLDRIVERS) { const WIDE = { 'bent-span': 90, 'hollowmere-dam': 90 }, sst1 = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const keep = (x, z) => { let k = 1; for (const L of lands) { const [[lx0, lz0], [lx1, lz1]] = L.bounds, m = WIDE[L.plan] || 30, d = Math.hypot(Math.max(0, L.at[0] + lx0 - x, x - L.at[0] - lx1), Math.max(0, L.at[1] + lz0 - z, z - L.at[1] - lz1)); k = Math.min(k, sst1(m, m + 20, d)); }
      if (gal) { const g = galAt(x, z); if (g && g.s > -40 && g.s < gal.L + 40) k = Math.min(k, sst1(25, 45, Math.abs(g.d))); }      /* clear of the Roofed Mile's walls and roof */
      for (const p of R.places) { const [r0, r1] = /^(Wayside|Place)$/.test(p.kind) ? [14, 30] : [35, 55]; k = Math.min(k, sst1(r0, r1, Math.hypot(x - p.at[0], z - p.at[1]))); }
      if (!OLDCROSS) for (const c of (RIVERS.zones[R.zone] || {}).crossings || []) if (c.clear) k = Math.max(k, 1 - sst1(c.clear - 4, c.clear, Math.hypot(x - c.at[0], z - c.at[1]))); return k; };      /* shortfall 6 (sitting 142): a crossing decided for a bridge or ford opens the ground round itself only; ?oldcross keeps it as it stood */      /* a hunting ground, a threshold, an atlas place or a great complex 35 m (a fight's ground), a wayside or a place 14 m (what is drawn at its mark) */
    riv = prepRivers({ rivers: RLF.C.rivers, cat: RIVERS.zones[R.zone], base: (x, z) => upland(x, z), keep, segs, roadHalf: ROAD_W / 2, trackHalf: TRACK_W / 2 }); state.rivers = { runs: riv.runs.length, water: riv.water.length, crossings: riv.crossings.length, ms: riv.ms }; }
  LT('prep');
  const [x0, x1] = R.bounds.x, [z0, z1] = R.bounds.y, M = 90, step = 4;
  const nx = Math.ceil((x1 - x0 + 2 * M) / step), nz = Math.ceil((z1 - z0 + 2 * M) / step);
  // the ground, a height at every six metres, tinted by wetness and by a slow patchwork so no two fields look alike
  const g = new THREE.PlaneGeometry(nx * step, nz * step, nx, nz); g.rotateX(-Math.PI / 2); g.translate(x0 - M + nx * step / 2, 0, z0 - M + nz * step / 2);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), gmx = new Float32Array(pos.count * 3);
  const patches = COUNTRY !== 'upland' ? [] : [...lands.map((L) => [L.at[0] + L.bounds[0][0] - 30, L.at[1] + L.bounds[0][1] - 30, L.at[0] + L.bounds[1][0] + 30, L.at[1] + L.bounds[1][1] + 30]), ...(gal ? [gal.box] : [])];
  const under = (x, z) => patches.some((P) => x > P[0] + 6 && x < P[2] - 6 && z > P[1] + 6 && z < P[3] - 6);
  const paint = (x, z, h, col, i, S) => { const n = noise(x * 2.3 + 40, z * 2.3 - 17), wet = COUNTRY === 'fen' ? Math.max(0, Math.min(1, (0.05 - h) / 0.6)) : 0, v = 0.95 + n * 0.3 - wet * 0.35; col[i * 3] = v * (1 - wet * 0.1); col[i * 3 + 1] = v * (1 + n * 0.05); col[i * 3 + 2] = v * (0.96 + wet * 0.12);
    if (COUNTRY === 'upland') { const top = Math.max(0, Math.min(1, (h - upLow(x, z)) * 0.25 + 0.5)), ash = Math.max(0, noise(x * 0.9 - 30, z * 0.9 + 12)), sx = S ? S[0] : height(x + 3, z) - height(x - 3, z), sz = S ? S[1] : height(x, z + 3) - height(x, z - 3), lit = Math.max(0.55, Math.min(1.3, 1 + (-sx - sz) * 0.09)), vv = v * lit;      // hill-shade, the light from the north-west
      col[i * 3] = vv * (0.86 + top * 0.12 + ash * 0.18); col[i * 3 + 1] = vv * (0.92 + top * 0.08 + ash * 0.1); col[i * 3 + 2] = vv * (0.8 + ash * 0.2); } const tn = lands.length ? landTint(x, z) : null; if (tn) { col[i * 3] *= tn[0]; col[i * 3 + 1] *= tn[1]; col[i * 3 + 2] *= tn[2]; } };
  // V2 (sitting 115): how much of each of the country's four ground tiles lies here: [wet or stone, ash, reed, lime or cinder]
  const GMIX = { lime: (R.places || []).filter((p) => /kiln|lime/i.test(p.name)).map((p) => p.at), slag: (R.places || []).filter((p) => /slag|cinder|vent/i.test(p.name)).map((p) => p.at) };
  const sst = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const gCache = new Map(), hLat = new Map(), hAt = (gx, gz) => { const k = gx * 100003 + gz; let v = hLat.get(k); if (v === undefined) { v = height(gx * 3, gz * 3); hLat.set(k, v); } return v; };      /* sitting 133: each lattice point's height worked once, not up to nine times */
  const gmixAt = (x, z, h, out, i) => { const gx = Math.round(x / 3), gz = Math.round(z / 3), key = gx * 100003 + gz, hit = gCache.get(key); if (hit) { out[i * 3] = hit[0]; out[i * 3 + 1] = hit[1]; out[i * 3 + 2] = hit[2]; return; } x = gx * 3; z = gz * 3; h = hAt(gx, gz);      /* worked on a three-metre lattice and kept, so the fine land patches cost nothing more */
    const n1 = noise(x * 0.9 + 13, z * 0.9 - 41), n2 = noise(x * 0.37 - 7, z * 0.41 + 19), n3 = noise(x * 2.1 + 3, z * 1.9 + 77);
    const hol = OLDLOAD ? (height(x + 8, z) + height(x - 8, z) + height(x, z + 8) + height(x, z - 8)) / 4 - h : (hAt(gx + 3, gz) + hAt(gx - 3, gz) + hAt(gx, gz + 3) + hAt(gx, gz - 3)) / 4 - h;      // a hollow lies lower than the ground round it (sitting 133: measured 9 m out on the lattice, was 8)
    let a = 0, b = 0, c = 0;
    if (COUNTRY === 'fen') { const wet = Math.max(0, Math.min(1, (0.05 - h) / 0.6)); a = sst(0.05, 0.6, wet + n3 * 0.15); b = (sst(0.35, 0.9, n1) * 0.35 + sst(0.08, 0.5, hol) * 0.4) * (1 - a); c = sst(0.3, 0.8, n2 + (wet > 0.05 && wet < 0.5 ? 0.3 : 0)) * 0.45 * (1 - a); }      /* the fen stays peat-dark: ash only in drifts and hollows, reed litter in patches and at the wet's edge */
    else { const sx = hAt(gx + 1, gz) - hAt(gx - 1, gz), sz = hAt(gx, gz + 1) - hAt(gx, gz - 1), sl = Math.hypot(sx, sz) / 6; a = sst(0.16, 0.5, sl + n3 * 0.08) * 0.95 + sst(0.45, 0.8, n1) * 0.35; b = sst(0.15, 1.1, hol) * 0.85 + sst(0.3, 0.9, n2) * 0.25;
      const near = (L, r) => L.reduce((m, q) => Math.max(m, sst(r, r * 0.3, Math.hypot(x - q[0], z - q[1]))), 0);
      c = R.zone === 'z1' ? Math.max(sst(0.35, 0.75, n2 * 0.7 + n3 * 0.3) * 0.75, near(GMIX.slag, 60) * 0.8) : Math.max(near(GMIX.lime, 32) * 0.7, sst(0.55, 0.9, n3) * 0.2); }
    const sum = a + b + c; if (sum > 1) { a /= sum; b /= sum; c /= sum; } gCache.set(key, [a, b, c]); out[i * 3] = a; out[i * 3 + 1] = b; out[i * 3 + 2] = c; };
  const galLow = (x, z, h, r = 20) => { const g2 = gal ? galAt(x, z) : null; return g2 && g2.s > -30 && g2.s < gal.L + 30 && Math.abs(g2.d) < r ? Math.min(h, upLow(g2.qx, g2.qz)) : h; };      // sitting 108: under the Roofed Mile the coarse ground drops to the gallery's floor first, so its six-metre slopes off the hill cannot cut through the arcade
  // sitting 133: the hill-shade's slope read from the grid's own neighbours (k cells each way, scaled to the old six metres) instead of
  // four more heights a vertex; at the grid's edge, as before. ?oldload works it as before
  const slopeOf = (Hs, i, W, N, k, sc) => { const c = i % W, r = (i - c) / W; return OLDLOAD || c < k || c >= W - k || r < k || r >= N / W - k ? undefined : [(Hs[i + k] - Hs[i - k]) * sc, (Hs[i + k * W] - Hs[i - k * W]) * sc]; };
  { const Hs = new Float32Array(pos.count); for (let i = 0; i < pos.count; i++) Hs[i] = height(pos.getX(i), pos.getZ(i));
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = Hs[i]; pos.setY(i, under(x, z) ? galLow(x, z, h) - 2.5 : riv ? h - riv.sink(x, z) : h);      /* sitting 127: let down under the rivers' finer ground */ paint(x, z, h, col, i, COUNTRY === 'upland' ? slopeOf(Hs, i, nx + 1, pos.count, 1, 6 / (2 * step)) : undefined); gmixAt(x, z, h, gmx, i); } }
  LT('ground');
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('gmix', new THREE.BufferAttribute(gmx, 3)); g.computeVertexNormals();
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 7, pos.getZ(i) / 7);
  // fen ground, drawn for this country: black peat, dead grass laid flat by the wind, standing wet in the hollows
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; { const c = gc.getContext('2d'); c.fillStyle = '#3a3528'; c.fillRect(0, 0, 256, 256); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { c.fillStyle = ['#2a271f', '#454030', '#322e24', '#4d4a34', '#26241d'][i % 5]; const x = r() * 256, y = r() * 256, w = 2 + r() * 9, h = 1 + r() * 3; c.fillRect(x, y, w, h); c.fillRect(x - 256, y, w, h); c.fillRect(x, y - 256, w, h); }
    for (let i = 0; i < 1500; i++) { c.strokeStyle = ['#6b6a40', '#585a36', '#7a744a', '#4a4c30'][i % 4]; c.lineWidth = 1; const x = r() * 256, y = r() * 256, l = 3 + r() * 7, a = -0.5 + r() * 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 40; i++) { c.fillStyle = '#1c1f1f'; const x = r() * 240, y = r() * 240; c.beginPath(); c.ellipse(x, y, 3 + r() * 7, 2 + r() * 3, 0, 0, 7); c.fill(); } }
  if (COUNTRY === 'upland') { const c = gc.getContext('2d'); c.fillStyle = '#6a6a58'; c.fillRect(0, 0, 256, 256); let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;      // upland ground, drawn for this country: short grey sheep-turf, ash in it, stone showing through
    for (let i = 0; i < 2400; i++) { c.fillStyle = ['#76765e', '#5e5f4c', '#80806a', '#56574a', '#8a8a78'][i % 5]; const x = r() * 256, y = r() * 256; c.fillRect(x, y, 1 + r() * 3, 1 + r() * 2); }
    for (let i = 0; i < 1800; i++) { c.strokeStyle = ['#8a8a62', '#767c54', '#98946a', '#6a6e4c'][i % 4]; c.lineWidth = 1; const x = r() * 256, y = r() * 256, l = 2 + r() * 4, a = -1.9 + r() * 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 70; i++) { c.fillStyle = ['#8a8780', '#77746d', '#9a978f'][i % 3]; const x = r() * 250, y = r() * 250; c.beginPath(); c.ellipse(x, y, 1.5 + r() * 3, 1 + r() * 2, r() * 3, 0, 7); c.fill(); }
  }
  GROUND_HOL.value.set(...(GROUND_HOL_BY[COUNTRY === 'fen' ? 'fen' : R.zone] || [0, 1, 0])); GROUND_WET.sel.value.set(COUNTRY === 'fen' ? 1 : 0, COUNTRY === 'fen' ? 0 : 1);      /* O56: the fen's peat holds the wet; the uplands' stone sheds it */ const gMaps = /[?&]oldground\b|[?&]flatground\b/.test(location.search) ? null : groundMaps(COUNTRY === 'fen' ? 'fen' : R.zone, renderer.capabilities.getMaxAnisotropy ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 4), gMat = (o) => gMaps ? groundMaterial(gMaps, o) : new THREE.MeshLambertMaterial({ map: tex(gc), vertexColors: true, ...o });      /* V2 (sitting 115): four tiles blended; ?flatground keeps the old single tile */
  { const gm = new THREE.Mesh(g, gMat({ polygonOffset: COUNTRY === 'upland', polygonOffsetFactor: 2, polygonOffsetUnits: 2 })); root.add(gm); (state.surfaceOnly = state.surfaceOnly || []).push(gm);
    // O48: no black past the country's edge. The land goes on under the haze, 1.5 km each way: in the hills it rises into far ridges, in the fen it lies low and wet
    { const E = 1500, st2 = 30, sx = Math.ceil((x1 - x0 + 2 * E) / st2), sz = Math.ceil((z1 - z0 + 2 * E) / st2), sg = new THREE.PlaneGeometry(sx * st2, sz * st2, sx, sz); sg.rotateX(-Math.PI / 2); sg.translate(x0 - E + sx * st2 / 2, 0, z0 - E + sz * st2 / 2);
      const sp = sg.attributes.position, sc = new Float32Array(sp.count * 3), sgx = new Float32Array(sp.count * 3), ix0 = x0 - M + 8, ix1 = x1 + M - 8, iz0 = z0 - M + 8, iz1 = z1 + M - 8;
      for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), cx = Math.min(ix1, Math.max(ix0, x)), cz = Math.min(iz1, Math.max(iz0, z)), d = Math.hypot(x - cx, z - cz), h0 = d < 1 ? galLow(cx, cz, height(cx, cz), 45) : height(cx, cz);      /* sitting 108: the far skirt's thirty-metre cells kept under the Roofed Mile too */
        const far = noise(x * 0.004 + 7, z * 0.004 - 3) * 0.5 + 0.5, ridge = Math.abs(noise(x * 0.0021 - 11, z * 0.0019 + 5)), y = d < 1 ? h0 - (riv ? 8 : 3) : COUNTRY === 'upland' ? h0 + (90 * far + 60 * (1 - ridge)) * sm1(d / 700) + noise(x * 0.03, z * 0.03) * 2.5 * sm1(d / 60) : h0 + (8 * far) * sm1(d / 900) - 0.15 * sm1(d / 40);
        sp.setY(i, y); paint(x, z, y, sc, i); gmixAt(x, z, y, sgx, i); if (d > 1) { const k = Math.min(1, d / 900); sc[i * 3] *= 1 - k * 0.25; sc[i * 3 + 1] *= 1 - k * 0.22; sc[i * 3 + 2] *= 1 - k * 0.15; } }
      sg.setAttribute('color', new THREE.BufferAttribute(sc, 3)); sg.setAttribute('gmix', new THREE.BufferAttribute(sgx, 3)); sg.computeVertexNormals(); const su = sg.attributes.uv; for (let i = 0; i < su.count; i++) su.setXY(i, sp.getX(i) / 7, sp.getZ(i) / 7);
      const sk = new THREE.Mesh(sg, gMat({ polygonOffset: true, polygonOffsetFactor: 6, polygonOffsetUnits: 6 })); root.add(sk); state.surfaceOnly.push(sk); }
    LT('skirt');
    // in the hills each land has its own finer ground laid over the country's, so a gorge, a kiln's yard or a fold's lanes are drawn true
    for (const [ax0, az0, ax1, az1] of patches) { const w = ax1 - ax0, d = az1 - az0, st = Math.max(w, d) > 200 ? 1.6 : 1.0, px = Math.ceil(w / st), pz = Math.ceil(d / st);
      const pg = new THREE.PlaneGeometry(px * st, pz * st, px, pz); pg.rotateX(-Math.PI / 2); pg.translate(ax0 + px * st / 2, 0, az0 + pz * st / 2);
      const pp = pg.attributes.position, pc = new Float32Array(pp.count * 3), pgx = new Float32Array(pp.count * 3), Hs = new Float32Array(pp.count), kk = Math.max(1, Math.round(3 / st)); for (let i = 0; i < pp.count; i++) { Hs[i] = height(pp.getX(i), pp.getZ(i)); pp.setY(i, Hs[i]); }
      for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), h = Hs[i]; paint(x, z, h, pc, i, slopeOf(Hs, i, px + 1, pp.count, kk, 6 / (2 * kk * st))); gmixAt(x, z, h, pgx, i); }
      pg.setAttribute('color', new THREE.BufferAttribute(pc, 3)); pg.setAttribute('gmix', new THREE.BufferAttribute(pgx, 3)); pg.computeVertexNormals(); const pu = pg.attributes.uv; for (let i = 0; i < pu.count; i++) pu.setXY(i, pp.getX(i) / 7, pp.getZ(i) / 7);
      const pm = new THREE.Mesh(pg, gMat({ polygonOffset: false })); root.add(pm); state.surfaceOnly.push(pm); }
    // sitting 127: along each river, where its channel is cut, a finer ground a metre across and two along, so the banks are drawn true
    if (riv) { let nv = 0; const RC = riv.REACH, NC = RC * 2 + 1; for (const r of riv.runs) { let k0 = -1; for (let k = 0; k <= r.pts.length; k++) { const on = k < r.pts.length && r.kk[k] > 0 && !under(r.pts[k][0], r.pts[k][1]);      /* where a land's or the Mile's own finer ground lies, that is drawn */ if (on && k0 < 0) k0 = k; if (on || k0 < 0) continue; const k1 = k - 1; if (k1 - k0 >= 2) {
        const n = k1 - k0 + 1, P = new Float32Array(n * NC * 3), C = new Float32Array(n * NC * 3), X = new Float32Array(n * NC * 3), UV = new Float32Array(n * NC * 2), I = [];
        for (let a = 0; a < n; a++) { const k2 = k0 + a, pa = r.pts[Math.max(0, k2 - 1)], pb = r.pts[Math.min(r.pts.length - 1, k2 + 1)]; let dx = pb[0] - pa[0], dz = pb[1] - pa[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
          for (let c = 0; c < NC; c++) { const o = c - RC, x = r.pts[k2][0] - dz * o, z = r.pts[k2][1] + dx * o, h = height(x, z), i = a * NC + c; P[i * 3] = x; P[i * 3 + 1] = h; P[i * 3 + 2] = z; UV[i * 2] = x / 7; UV[i * 2 + 1] = z / 7; paint(x, z, h, C, i); gmixAt(x, z, h, X, i); }
          if (a) { const q0 = (a - 1) * NC, q1 = a * NC; for (let c = 0; c < NC - 1; c++) I.push(q0 + c, q0 + c + 1, q1 + c, q0 + c + 1, q1 + c + 1, q1 + c); } }
        const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(P, 3)); rg.setAttribute('color', new THREE.BufferAttribute(C, 3)); rg.setAttribute('gmix', new THREE.BufferAttribute(X, 3)); rg.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); rg.setIndex(I); rg.computeVertexNormals(); nv += n * NC;
        const rm = new THREE.Mesh(rg, gMat({ polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));      /* the ways' ribbons lie over it, as over the country's own */ rm.userData.rivers = true; root.add(rm); state.surfaceOnly.push(rm); } k0 = -1; } } state.rivers.groundVerts = nv; } }
  LT('fine ground');
  frame.water.scale.set(5, 5, 1); frame.water.position.set((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2); if (COUNTRY === 'upland') { frame.water.visible = false; frame.noWater = true; }
  // the ways: a ribbon along each drawn line. A road is paved and stands a little proud on its bank; a track is worn earth.
  const roadM = new THREE.MeshLambertMaterial({ map: tex(tile('road', 256)) }), bankM = new THREE.MeshLambertMaterial({ map: tex(rubbleTile()) }), trackM = new THREE.MeshLambertMaterial({ map: tex(tile('mud', 128)), color: 0xb9a184 });
  roadM.userData.puddle = 1; trackM.userData.puddle = 2;      // V4: water stands on the ways after sleet, most on the tracks
  const ribbon = (pts, w, y, mat, vScale) => { const P = [], UV = [], I = []; let run = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; if (i) run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const Y = typeof y === 'function' ? y(pts[i]) : y; P.push(pts[i][0] - dz * w / 2, Y, pts[i][1] + dx * w / 2, pts[i][0] + dz * w / 2, Y, pts[i][1] - dx * w / 2); UV.push(0, run / vScale, w / vScale, run / vScale); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); bg.setIndex(I); bg.computeVertexNormals(); const m = new THREE.Mesh(bg, mat); m.material.side = THREE.DoubleSide; root.add(m); };
  const dense = (pts, st = 6) => { const o = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let k = i === 1 ? 0 : 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  if (COUNTRY === 'upland') { roadM.map = tex(paleRoad()); trackM.map = tex(paleRoad()); trackM.color.set(0xa89e88); const vergeM = new THREE.MeshLambertMaterial({ map: tex(paleRoad()), color: 0x8e8a7c }); const up = (o) => (p) => height(p[0], p[1]) + o - 0.2;      // the pale road between its walls, laid on the hills
    for (const r of R.routes) { if (r.kind === 'listen') continue; const d = dense(r.pts); if (r.kind === 'road') { ribbon(d, ROAD_W + 0.9, up(0.12), vergeM, 2.4); ribbon(d, ROAD_W, up(0.235), roadM, 5); } else ribbon(d, TRACK_W, up(0.225), trackM, 2.4); }
    buildUpland(zoneData.sheets); buildTowers(zoneData.sheets); if (R.zone === 'z2') { buildHalwenStones(); buildBellSites(); } if (R.zone === 'z1') { buildFrostLine(); buildZ1Ruled(); buildVentSlopes(); } }
  LT('ways and upland');
  const fl = (o) => (p) => o + fenLift(p[0], p[1]);
  if (COUNTRY !== 'upland') for (const r of R.routes) { if (r.kind === 'listen' || (DW && DW.ids.has(r.id))) continue; const d = dense(r.pts);      /* sitting 131: the dry ways look like nothing at all, no worn track */ if (r.kind === 'road') { ribbon(d, ROAD_W + 2.4, fl(0.12), bankM, 2.4); ribbon(d, ROAD_W, fl(0.23), roadM, 4); } else ribbon(d, TRACK_W, fl(0.09), trackM, 2.4); }
  for (const L of lands) for (const r of L.routes.filter((q) => (COUNTRY !== 'upland' || q.k === 'track' || q.k === 'road') && !(L.plan === 'brackenreach' && q.k === 'secret' && !OLDFAR))) ribbon(dense(r.pts.map((q) => [L.at[0] + q[0], L.at[1] + q[1]]), COUNTRY === 'upland' ? 1.5 : 6), TRACK_W, COUNTRY === 'upland' ? (p) => height(p[0], p[1]) + 0.03 : fl(0.09), trackM, 2.4);
  // reed, by rule: thick where the ground goes under water, thin along the verges, none on the ways
  const reedAreas = lands.flatMap((L) => L.areas.filter((a) => a.k === 'reed' && a.rect).map((a) => [L, a.rect]));
  const spot = () => { if (reedAreas.length && rnd() < 0.06) { const [L, [[ax, az], [cx, cz]]] = reedAreas[Math.floor(rnd() * reedAreas.length)]; return [L.at[0] + ax + rnd() * (cx - ax), L.at[1] + az + rnd() * (cz - az)]; } if (rnd() < 0.6) { const sg = segs[Math.floor(rnd() * segs.length)], t = rnd(), a = rnd() * 6.283, d = 3 + rnd() * rnd() * 60; return [sg.ax + (sg.bx - sg.ax) * t + Math.cos(a) * d, sg.az + (sg.bz - sg.az) * t + Math.sin(a) * d]; } return [x0 - 40 + rnd() * (x1 - x0 + 80), z0 - 40 + rnd() * (z1 - z0 + 80)]; };
  // O48: the reeds in 3D (?flat keeps the drawn ones): stems bent by the wind, straw at the tips; four clumps, each its own seed
  let reedG = new THREE.PlaneGeometry(0.75, 1.05); reedG.translate(0, 0.5, 0);
  let reedM = [1, 2, 3, 4].map((i) => new THREE.MeshLambertMaterial({ map: tex(reedTuft(i)), alphaTest: 0.5, side: THREE.DoubleSide }));
  const reed3 = !NO3D ? [11, 23, 37, 53].map((sd2) => bladeClump(7, 1.05, 0.03, ['#3a3424', '#8a7a52', '#a8966a', '#6e6446', '#b8a67a'], 0.35, sd2)) : null;
  if (reed3) reedM = reed3.map(() => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  reedM = reedM.map((m) => sway(m, 0.9));      /* V4: the reeds move in the wind */
  let sd = 20261214; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const lists = [[], [], [], []];
  let reedN = 0; for (let i = 0; i < (COUNTRY === 'fen' ? 60000 : 0) && reedN < 20000; i++) { const [x, z] = spot(), lf = fenLift(x, z), h = height(x, z) - lf; if (h > -0.05 || h < WATER_Y - 0.5) continue; if (h < WATER_Y + 0.1 && rnd() < 0.75) continue; lists[i % 4].push([x, Math.max(h, WATER_Y) + lf, z, 0.8 + rnd() * 0.9]); reedN++; }      // reed by the ground's own wet, on risen ground too
  lists.forEach((l, k) => { const im = new THREE.InstancedMesh(reed3 ? reed3[k] : reedG, reedM[k], l.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0, 0)), q3 = new THREE.Quaternion(), e3 = new THREE.Euler(); l.forEach((p, i) => { if (reed3) q3.setFromEuler(e3.set(0, (p[0] * 7.3 + p[2] * 3.1) % 6.283, 0)); m4.compose(new THREE.Vector3(p[0], p[1], p[2]), reed3 ? q3 : q, reed3 ? new THREE.Vector3(p[3], p[3] * 1.1, p[3]) : new THREE.Vector3(p[3], p[3], 1)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im); state.surfaceOnly.push(im); });
  state.reeds = lists.flat().length;
  // more of what grows and lives in a fen, each by rule and each from the lore: sedge tussocks on the wet ground,
  // drowned bog-pine snags standing in the meres (the bog-pine the peat-cutters dig), and gallows herons, which the
  // bestiary puts on mere, river and dead trees, standing only where a place's own sheet names them
  const sedgeC = document.createElement('canvas'); sedgeC.width = 24; sedgeC.height = 16; { const c = sedgeC.getContext('2d'); for (let i = 0; i < 26; i++) { c.fillStyle = ['#5d6238', '#4a5230', '#767a48', '#3a4127'][i % 4]; const x = 2 + (i * 7) % 20, h = 5 + (i * 5) % 10; c.fillRect(x + (i % 3) - 1, 16 - h, 1, h); } }
  const sedgeG = new THREE.PlaneGeometry(0.9, 0.6); sedgeG.translate(0, 0.28, 0); const sedge = [];
  for (let i = 0; i < (COUNTRY === 'fen' ? 60000 : 0) && sedge.length < 18000; i++) { const [x, z] = spot(), h = height(x, z); if (h > 0.02 || h < -0.7) continue; sedge.push([x, h, z, 0.7 + rnd() * 0.8]); }
  { const s3 = !NO3D ? bladeClump(6, 0.55, 0.035, ['#2a2e1e', '#5d6238', '#767a48', '#4a5230'], 0.6, 71) : null, im = new THREE.InstancedMesh(s3 || sedgeG, sway(s3 ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: tex(sedgeC), alphaTest: 0.5, side: THREE.DoubleSide }), 1.1), sedge.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0, 0)), q3 = new THREE.Quaternion(), e3 = new THREE.Euler(); sedge.forEach((p, i) => { if (s3) q3.setFromEuler(e3.set(0, (p[0] * 5.1 + p[2] * 2.3) % 6.283, 0)); m4.compose(new THREE.Vector3(p[0], p[1], p[2]), s3 ? q3 : q, s3 ? new THREE.Vector3(p[3], p[3], p[3]) : new THREE.Vector3(p[3], p[3], 1)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im); }
  const snagM = new THREE.MeshLambertMaterial({ color: 0x1f1e1e }); let snags = 0;
  for (let i = 0; i < (COUNTRY === 'fen' ? 14000 : 0) && snags < 700; i++) { const [x, z] = spot(), h = height(x, z); if (h > WATER_Y - 0.1) continue; const hh = 1.6 + rnd() * 3.2, m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16 + rnd() * 0.1, hh, 5), snagM); m.position.set(x, WATER_Y + hh / 2 - 0.3, z); m.rotation.z = (rnd() - 0.5) * 0.35; m.rotation.x = (rnd() - 0.5) * 0.2; root.add(m); if (rnd() < 0.5) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.9, 4), snagM); b.position.set(x + 0.3, WATER_Y + hh * 0.7, z); b.rotation.z = 1.0; root.add(b); } snags++; }
  state.sedge = sedge.length; state.snags = snags; state.herons = 0; state.heronTex = tex(heronPic());
  LT('reeds');
  // the places, each at its own position, with what its sheet says is there
  const stoneM = new THREE.MeshLambertMaterial({ map: tex(gritTile()) }), woodM = new THREE.MeshLambertMaterial({ map: tex(woodTile()), color: 0x8a7460 }), dark = new THREE.MeshLambertMaterial({ color: 0x1d1b1a });
  const PM = { stoneM, woodM, dark, turf: new THREE.MeshLambertMaterial({ color: 0x3e3a26 }), withy: new THREE.MeshLambertMaterial({ color: 0x7a6a42, side: THREE.DoubleSide }), smoke: new THREE.MeshBasicMaterial({ color: 0x8a8478, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }), glow: new THREE.MeshBasicMaterial({ color: 0x7a2a08 }), puff: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(96,92,86,0.32)'); g.addColorStop(1, 'rgba(96,92,86,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); })() };
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };
  const marks = $('marks');
  for (const p of R.places) {
    const s = zoneData.sheets.get(p.id), w = nearWay(p.at[0], p.at[1]);
    // a place stands beside its way, not on it: three metres clear of a road's edge on the side it was drawn
    let [x, z] = p.at; const use = (s.use || []).join(' ; ').toLowerCase() + ' ' + s.name.toLowerCase(), y = () => height(x, z);
    const props = [], taken = [], anchors = {}; let k = 0, mark = 0; const spot = () => { const a = k++ * 2.1 + p.n, q = [x + Math.cos(a) * 3.2, z + Math.sin(a) * 2.2 - 2.5]; taken.push(q); return q; };
    const named = (nm) => { if (taken[mark] && !anchors[nm]) anchors[nm] = taken[mark]; mark = taken.length; }, pushP = props.push.bind(props); props.push = (...n) => { n.forEach(named); return pushP(...n); };      // each prop's first spot, so a person the sheet puts at it can stand there
    const ownB = houses.some((b) => b.place === p.id) || (R.sites || []).some((q) => q.place === p.id) || lands.some((q) => q.place === p.id), has = (re) => !ownB && re.test(use), uses = (re) => !ownB && re.test((s.use || []).join(' ; ').toLowerCase());      // a place with its own building has its props from the plan
    if (has(/cairn/)) { const [px, pz] = spot(); for (let i = 0; i < 9; i++) add(new THREE.DodecahedronGeometry(0.34 - i * 0.02), stoneM, px + Math.cos(i * 2.4) * (0.5 - i * 0.05), height(px, pz) + 0.2 + Math.floor(i / 3) * 0.36, pz + Math.sin(i * 2.4) * (0.5 - i * 0.05), i); props.push('cairn'); }
    if (has(/stump/)) { const [px, pz] = spot(); if (p.id === 'z3-7') gallowsPost(px, pz, add, PM); else add(new THREE.CylinderGeometry(0.42, 0.5, 0.7, 9), woodM, px, height(px, pz) + 0.35, pz); props.push('stump'); }
    if (has(/milestone|the stones?:/)) { const [px, pz] = spot(); if (p.id === 'z3-14') namingStone(px, pz, add, PM); else add(new THREE.BoxGeometry(0.8, 1.4, 0.4), stoneM, px, height(px, pz) + 0.7, pz, 0.2).rotation.z = 0.05; props.push('stone'); }
    if (has(/\bposts?\b/)) { const [px, pz] = spot(); add(new THREE.BoxGeometry(0.2, 2.4, 0.2), woodM, px, height(px, pz) + 1.2, pz); props.push('post'); }
    if (uses(/board/)) { const [px, pz] = spot(); add(new THREE.BoxGeometry(1.6, 1.1, 0.08), woodM, px, height(px, pz) + 1.5, pz); add(new THREE.BoxGeometry(0.1, 1.0, 0.1), woodM, px - 0.7, height(px, pz) + 0.5, pz); add(new THREE.BoxGeometry(0.1, 1.0, 0.1), woodM, px + 0.7, height(px, pz) + 0.5, pz); props.push('board'); }
    if (uses(/\bbell\b/)) { const [px, pz] = spot(), h0 = height(px, pz); add(new THREE.BoxGeometry(0.14, 2.5, 0.14), woodM, px, h0 + 1.25, pz); add(new THREE.BoxGeometry(0.9, 0.12, 0.12), woodM, px + 0.35, h0 + 2.45, pz); add(new THREE.CylinderGeometry(0.14, 0.3, 0.42, 10), new THREE.MeshLambertMaterial({ color: 0x8a6a2c }), px + 0.7, h0 + 2.15, pz); props.push('bell'); }
    if (has(/\bcart\b|wagon/)) { const [px, pz] = spot(), h0 = height(px, pz); add(new THREE.BoxGeometry(2.2, 0.5, 1.1), woodM, px, h0 + 0.75, pz, 0.3); for (const sx of [-0.8, 0.8]) { const wh = add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 12), woodM, px + sx, h0 + 0.5, pz + 0.6, 0.3); wh.rotation.x = Math.PI / 2; } props.push('cart'); }
    if (has(/\bstack\b|peat/)) { const [px, pz] = spot(), h0 = height(px, pz); for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(1.6 - i * 0.3, 0.4, 1.0 - i * 0.15), new THREE.MeshLambertMaterial({ color: 0x2c2520 }), px, h0 + 0.2 + i * 0.4, pz); props.push('stack'); }
    const lit = has(/hearth|\bfire\b|kiln/) && !has(/\bcold\b|can be laid|dead fire|burned out|nobody burns/);
    if (has(/\bfire\b|hearth|kiln/) && !has(/fire-well|fluecowl/)) { const [px, pz] = spot(), h0 = height(px, pz); if (p.id === 'z3-10') outsideFire(px, pz, add, PM); add(new THREE.CylinderGeometry(0.95, 1.05, 0.3, 10), stoneM, px, h0 + 0.15, pz); if (!lit) coldFires.push([px, pz, h0, p.id, (s.use || []).find((u) => /fire/i.test(u)) || '']); if (lit) { litFires.push([px, pz]); add(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa24a }), px, h0 + 0.36, pz).scale.y = 0.45; if (fireL) fireL.add(px, h0 + 1.1, pz + 0.4, { gy: h0, power: 22, dist: 16 }); else { const l = new THREE.PointLight(0xff9a50, 22, 16, 1.6); l.position.set(px, h0 + 1.1, pz + 0.4); root.add(l); } } props.push(lit ? 'fire, lit' : 'fire ring, cold'); }
    pushP(...moreProps(p, s, x, z, has, spot, add, PM, named));
    const own = houses.find((b) => b.place === p.id) || (R.sites || []).find((q) => q.place === p.id) || lands.find((q) => q.place === p.id), ofBuilt = p.into && (houses.some((b) => b.plan === p.into.plan) || (R.sites || []).some((q) => q.plan === p.into.plan) || lands.some((q) => q.plan === p.into.plan) || (gal && p.into.plan === 'roofed-mile'));
    if (p.into && !ofBuilt && !RULED_BUILT.has(p.id) && !(DW && (DW.Z.wet_places.includes(p.id) || p.id === 'z3-27' || p.id === 'z3-25'))) {      /* sitting 131: the dry ways' places are drawn by dryways.js, no door frame */ for (const sx of [-0.8, 0.8]) add(new THREE.BoxGeometry(0.18, 2.3, 0.18), dark, x + sx, y() + 1.15, z - 4.2); add(new THREE.BoxGeometry(1.9, 0.18, 0.2), dark, x, y() + 2.3, z - 4.2); props.push('door'); }
    const people = []; if (!(houses.some((q) => q.place === p.id) || (R.sites || []).some((q) => q.place === p.id))) pending.push({ p, s, x, z, anchors, people, land: lands.find((q) => q.place === p.id) || null });      // stood once every building is up (standPeople)
    if ((s.hunts || []).some((h) => /heron/i.test(h.what || ''))) for (let i = 0; i < 2; i++) {      // the sheet names gallows herons here: they stand in the nearest water
      for (let a = 0; a < 40; a++) { const ang = a * 0.7 + i * 2.1 + p.n, rr = 8 + a * 1.2, hx = x + Math.cos(ang) * rr, hz = z + Math.sin(ang) * rr * 0.7; if (height(hx, hz) < WATER_Y - 0.05) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), new THREE.MeshLambertMaterial({ map: state.heronTex, alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set(hx, WATER_Y + 0.6, hz); m.rotation.x = -0.15; m.scale.x = i ? -1 : 1; root.add(m); herons.push(m); state.herons++; break; } } }
    const tag = document.createElement('div'); tag.className = 'tag place'; tag.textContent = p.name; tag.hidden = true; marks.append(tag);
    state.places.push({ ...p, x, z, props, people, tag, anchors, hunts: (s.hunts || []).length });
  }
  LT('places');
  // a room whose sheet keeps a fire ("one fire") and names a fluecowl over it, in a plan that draws no hearth: the
  // hearth is laid against the room's far end wall, where its chimney stands in the gable (new: set by rule, sitting 69)
  for (const b of houses) { if (b.marks.some((m) => m.t === 'fire')) continue; const ar = b.areas.find((a) => a.room && a.rect && (zoneData.sheets.get(a.room) || {}).hunts && zoneData.sheets.get(a.room).hunts.some((h) => /fluecowl/i.test(h.what || '')) && /\bfire\b|hearth/i.test(zoneData.sheets.get(a.room).light || '')); if (!ar) continue;
    const [[x0, z0], [x1, z1]] = ar.rect; b.marks.push({ t: 'fire', floor: ar.floor || 0, label: 'the hearth (new, by rule)', s: 1, at: x1 - x0 >= z1 - z0 ? [x1 - 1.6, (z0 + z1) / 2 + 1.5] : [(x0 + x1) / 2, z0 + 1.6] }); }
  for (const b of houses) buildHouse(b, zoneData);
  if (site) buildSite(site, zoneData);
  LT('houses');
  for (const L of lands) (COUNTRY === 'upland' ? buildUpLand : buildLand)(L, zoneData);
  LT('lands');
  buildGallery();
  if (DW) state.dry = buildDryWays(DW, { root, height, rng: makeRng(13107), WATER: WATER_Y, R });      // sitting 131: the stakes, their notches, the junction's ring
  LT('gallery, dry ways');
  standPeople();
  if (R.deeps && R.deeps[0]) buildBank(R.deeps[0], zoneData);
  // Lew Ashby (his sheet: "in the game, at the Outside Fire's edge"), three paces from the fire, the coughers' rule
  { const of = state.places.find((p) => p.id === 'z3-10'); if (of) { let fx = of.x, fz = of.z, bd = 1e9; for (const [x, z] of litFires) { const d = Math.hypot(x - of.x, z - of.z); if (d < bd) { bd = d; fx = x; fz = z; } } lew = new Fig('lew', fx + 2.4, fz + 0.6, -1); lew.speed = 0; lew.update(0); state.lewAt = [fx + 2.4, fz + 0.6]; } }
  buildDen();
  if (R.zone === 'z3') fenWords();
  if (R.zone === 'z3' && !OLDMILE) mileMarkers();      // the Causeway's leaning mile markers (sitting 147)      // the Watch's words on the fen's north edge (sitting 107)
  LT('people, bank, den');
  if (riv) { rivers = drawRivers(riv, { root, height, rng: makeRng(12717) }); Object.assign(state.rivers, { bridges: rivers.bridges, fords: rivers.fords, waterVerts: rivers.wverts }); }      // sitting 127 (rivers.js)
  LT('rivers');
  if (!OLDSTONE && !/[?&]noweather\b/.test(location.search)) { WEATHER.value.set(...(WEATHER_BY_ZONE[R.zone] || [0.7, 0.7, 0.7])); state.weathered = weatherScene(root); }      // moss, lichen, run-off and ash on the stone (sitting 116: stone.js)
  LT('weathering');
  if (STRUCT && !OLDSTRUCT) {      // V8 (sitting 125): every built place worn by the state its sheets and the lore give it (struct.js)
    const planAt = (x, z) => { for (const b of houses) if (Math.abs(x - b.at[0]) < b.half[0] + 3 && Math.abs(z - b.at[1]) < b.half[1] + 3) return b.plan; for (const L of lands) { const [[lx0, lz0], [lx1, lz1]] = L.bounds; if (x > L.at[0] + lx0 - 3 && x < L.at[0] + lx1 + 3 && z > L.at[1] + lz0 - 3 && z < L.at[1] + lz1 + 3) return L.plan; } for (const s of R.sites || []) if (s.at && Math.hypot(x - s.at[0], z - s.at[1]) < 45) return s.plan; return null; };
    struct = buildStruct({ root, cat: STRUCT, rng: makeRng(12511), planAt, zone: R.zone }); state.struct = struct.stats; }
  LT('struct');
  if (!OLDWATER) { const [bx0, bx1] = R.bounds.x, [bz0, bz1] = R.bounds.y, hb = bakeHeights(renderer, root, [bx0 - 300, bz0 - 300, bx1 + 300, bz1 + 300]); state.waterHeights = hb ? hb.meshes : 0;      // V5 (sitting 122): the ground's heights, for the water's depth
    if (COUNTRY !== 'upland') { GROUND_WATER.lv.value = WATER_Y; GROUND_WATER.box.value.set(-1e6, -1e6, 1e6, 1e6); }
    else if (dam) { const B = dam.lake; GROUND_WATER.lv.value = dam.lakeY; GROUND_WATER.box.value.set(B[0][0] + dam.ox - 40, B[0][1] + dam.oz - 40, B[1][0] + dam.ox + 40, B[1][1] + dam.oz + 40); } }
  LT('bake');
  let hFast = height; if ((PLANTS && !OLDPLANTS) || (LIFE && !OLDLIFE)) {
    // the ground's heights, read back from the water's bake (sitting 122) so a plant costs a lookup, not a walk of the land
    let hRead = null; if (WATERU.rt) { const rt = WATERU.rt, n = rt.width, buf = new Float32Array(n * n * 4); try { renderer.readRenderTargetPixels(rt, 0, 0, n, n, buf); const B = WATERU.hBox.value; hRead = { buf, n, x0: B.x, z0: B.y, x1: B.z, z1: B.w }; } catch (e) { hRead = null; } }
    hFast = hRead ? (x, z) => { const { buf, n } = hRead, u = (x - hRead.x0) / (hRead.x1 - hRead.x0) * n - 0.5, v = (hRead.z1 - z) / (hRead.z1 - hRead.z0) * n - 0.5, i = Math.max(0, Math.min(n - 2, Math.floor(u))), j = Math.max(0, Math.min(n - 2, Math.floor(v))), fu = Math.min(1, Math.max(0, u - i)), fv = Math.min(1, Math.max(0, v - j));
      const g = (a, b) => buf[(b * n + a) * 4]; const hv = g(i, j) * (1 - fu) * (1 - fv) + g(i + 1, j) * fu * (1 - fv) + g(i, j + 1) * (1 - fu) * fv + g(i + 1, j + 1) * fu * fv; return hv < -50 ? height(x, z) : hv; } : height;
  }
  LT('read heights');
  if ((LIFE && !OLDLIFE) || (PROPS && !OLDPROPS)) { const t1 = performance.now(), [bx0, bx1] = R.bounds.x, [bz0, bz1] = R.bounds.y;      // V7 (sitting 124): small life and the signs of people (life.js)
    // what stands overhead: every drawn mesh but the plants, by its box, so a thing is never laid under a roof or inside a house
    const GC = 8, gridOf = () => new Map(), gput = (g, x0, z0, x1, z1, v) => { for (let i = Math.floor(x0 / GC); i <= Math.floor(x1 / GC); i++) for (let j = Math.floor(z0 / GC); j <= Math.floor(z1 / GC); j++) { const k = i * 100003 + j; let a = g.get(k); if (!a) g.set(k, a = []); a.push(v); } }, gget = (g, x, z) => g.get(Math.floor(x / GC) * 100003 + Math.floor(z / GC)) || [];
    const cand = []; root.updateMatrixWorld(true); root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || !m.visible || m.userData.plants || m.userData.life || m.userData.rivers || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); if (bb.max.y - bb.min.y < 0.6 && bb.max.x - bb.min.x < 0.6) return; cand.push({ m, bb }); }); const cg = gridOf(); for (const c of cand) if (c.bb.max.x - c.bb.min.x < 400 && c.bb.max.z - c.bb.min.z < 400) gput(cg, c.bb.min.x, c.bb.min.z, c.bb.max.x, c.bb.max.z, c);
    const sg = gridOf(); for (const q of solid) { if (q.b) continue; const r = (q.r || 0.3) + 0.3; gput(sg, Math.min(q.ax, q.bx) - r, Math.min(q.az, q.bz) - r, Math.max(q.ax, q.bx) + r, Math.max(q.az, q.bz) + r, q); }
    const wg = gridOf(); for (const g of segs) gput(wg, Math.min(g.ax, g.bx) - 6, Math.min(g.az, g.bz) - 6, Math.max(g.ax, g.bx) + 6, Math.max(g.az, g.bz) + 6, g);
    const blockedF = (x, z) => { for (const q of gget(sg, x, z)) { const dx = q.bx - q.ax, dz = q.bz - q.az, L = Math.hypot(dx, dz); if (L < 0.01) { if (Math.hypot(x - q.ax, z - q.az) < q.r + 0.28) return true; continue; } const ux = dx / L, uz = dz / L, sx = (x - q.ax) * ux + (z - q.az) * uz, px = Math.abs((x - q.ax) * uz - (z - q.az) * ux); if (sx > -0.24 && sx < L + 0.24 && px < q.r + 0.24) return true; } return false; };
    const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), top = (x, z) => { const list = []; for (const c of gget(cg, x, z)) if (x >= c.bb.min.x && x <= c.bb.max.x && z >= c.bb.min.z && z <= c.bb.max.z) list.push(c.m); if (!list.length) return null; rc.set(new THREE.Vector3(x, 900, z), dn); const h = rc.intersectObjects(list, false)[0]; return h ? h : null; };
    const way = (x, z) => { for (const g of gget(wg, x, z)) { const dx = g.bx - g.ax, dz = g.bz - g.az, t = Math.max(0, Math.min(1, ((x - g.ax) * dx + (z - g.az) * dz) / g.L2)), d = Math.hypot(g.ax + dx * t - x, g.az + dz * t - z); if (d < (g.kind === 'road' ? ROAD_W / 2 + 0.6 : TRACK_W / 2 + 0.4)) return true; } return false; };
    const freeQuick = (x, z) => siteFloor(x, z) === null && hFast(x, z) > waterY(x, z) + 0.05 && !blockedF(x, z);
    const free = (x, z) => { if (!freeQuick(x, z) || way(x, z)) return false; const h = top(x, z); return !(h && h.point.y > hFast(x, z) + 0.8); };
    const smoke = []; const st = smokeTex(); root.traverse((o) => { if (o.isSprite && o.material && o.material.map === st) smoke.push([o.position.x, o.position.y, o.position.z]); });
    const cold = lands.find((L) => L.plan === 'coldbarrow');
    const roofs = (n) => { if (!cold) return []; const [[lx0, lz0], [lx1, lz1]] = cold.bounds, out = [], rr = makeRng(12409); for (let i = 0; i < n * 40 && out.length < n; i++) { const x = cold.at[0] + lx0 + rr() * (lx1 - lx0), z = cold.at[1] + lz0 + rr() * (lz1 - lz0), h = top(x, z); if (!h || h.point.y - hFast(x, z) < 4 || h.point.y - hFast(x, z) > 16 || !h.face) continue; const ny = h.face.normal.clone().transformDirection(h.object.matrixWorld).y; if (ny < 0.5 || ny > 0.985) continue;      /* a pitched roof, not a flat sheet */ if (out.some((q) => Math.hypot(q[0] - x, q[2] - z) < 6)) continue; out.push([x, h.point.y, z]); } return out; };
    const places = state.places.map((q) => { const sh = zoneData.sheets.get(q.id) || {}; return { id: q.id, x: q.x, z: q.z, text: [sh.name, sh.light, sh.sound, sh.smell, JSON.stringify(sh.use || []), JSON.stringify(sh.finds || []), JSON.stringify(sh.hunts || [])].join(' | ') }; });
    const fireAt = [...houses.filter((b) => (b.marks || []).some((m) => m.t === 'fire')).map((b) => [b.at[0], b.at[1]]), ...lands.flatMap((L) => (L.marks || []).filter((m) => m.t === 'fire' && m.at).map((m) => [L.at[0] + m.at[0], L.at[1] + m.at[1]]))];
    if (LIFE && !OLDLIFE) {
    life = buildLife({ zone: R.zone, cat: LIFE, root, rng: makeRng(12407), height: hFast, waterY, free, freeQuick, places, smoke, fireAt, fires: litFires.map(([x, z]) => [x, z]), segs, bounds: [bx0, bz0, bx1, bz1], roofs });
    life.free = freeQuick; state.life = { creatures: life.creatures, counts: life.counts, where: life.where, signs: life.signs, cover: life.cover, hearths: life.hearths, ms: Math.round(performance.now() - t1) }; }
    if (PROPS && !OLDPROPS) { props = buildProps({ zone: R.zone, cat: PROPS, root, rng: makeRng(12613), height: hFast, free, places, segs, hearths: life ? life.hearthList : [] }); state.props = props.counts; } }      // V9 (sitting 126): props by the hundred (props.js)
  LT('life, props');
  if (PLANTS && !OLDPLANTS) { const t1 = performance.now(), [bx0, bx1] = R.bounds.x, [bz0, bz1] = R.bounds.y, pl = state.places.map((q) => [q.x, q.z]);      // V6 (sitting 123): plants, by the catalogue (plants.js)
    // where nothing may grow, drawn once into a 2 m grid: the ways and their verges, the places, the walls and solids, the lands' yards
    const CS = 2, gx0 = bx0 - 20, gz0 = bz0 - 20, gw = Math.ceil((bx1 - bx0 + 40) / CS), gh = Math.ceil((bz1 - bz0 + 40) / CS), mask = new Uint8Array(gw * gh);
    const mark = (x, z, r) => { const i0 = Math.max(0, Math.floor((x - r - gx0) / CS)), i1 = Math.min(gw - 1, Math.floor((x + r - gx0) / CS)), j0 = Math.max(0, Math.floor((z - r - gz0) / CS)), j1 = Math.min(gh - 1, Math.floor((z + r - gz0) / CS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) mask[j * gw + i] = 1; };
    const line = (ax, az, bx, bz, r) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 1.5)); for (let k = 0; k <= n; k++) mark(ax + (bx - ax) * k / n, az + (bz - az) * k / n, r); };
    for (const g of segs) line(g.ax, g.az, g.bx, g.bz, g.kind === 'road' ? ROAD_W / 2 + 1.4 : TRACK_W / 2 + 1);
    for (const q of solid) line(q.ax, q.az, q.bx, q.bz, (q.r || 0.3) + 1);
    for (const [a, b] of pl) mark(a, b, 7);
    if (life) for (const [ax, az, bx, bz] of life.paths) line(ax, az, bx, bz, 0.9);      // the worn paths stay bare (sitting 124)
    if (life) for (const [x, z] of life.sightList) mark(x, z, 2.5);
    for (const L of lands) { const [[lx0, lz0], [lx1, lz1]] = L.bounds; for (let z = lz0 - 3; z <= lz1 + 3; z += CS) line(L.at[0] + lx0 - 3, L.at[1] + z, L.at[0] + lx1 + 3, L.at[1] + z, 0); }
    const clear = (x, z) => { const i = Math.floor((x - gx0) / CS), j = Math.floor((z - gz0) / CS); if (i < 0 || j < 0 || i >= gw || j >= gh || mask[j * gw + i]) return false; return siteFloor(x, z) === null; };
    plants = buildPlants({ zone: R.zone, kinds: PLANTS.kinds, stands: PLANTS.stands, large: PLANTS.large, bounds: [bx0, bz0, bx1, bz1], height: hFast, waterY, clear, places: pl, rng: makeRng(12301), sway, root });
    state.plants = { total: plants.total, stands: plants.stands, big: plants.big, cover: plants.cover, ms: Math.round(performance.now() - t1) }; }
  LT('plants');
  state.wxPatched = wxScene(root);      // V4 (sitting 119): low mist and a general wetness on everything else (wxlook.js)
  const start = R.places.find((p) => p.id === hash) || R.places[0];
  const sx = start.at[0], sz = start.at[1] + 3;
  party.push(new Fig('rafe', sx, sz), new Fig('merrick', sx - 1.3, sz + 0.2), new Fig('edda', sx - 2.6, sz));
  for (const f of party) f.solid = true;
  camAt.set(sx, 0, sz); $('title').textContent = R.name.replace(/^Z\w+ · /, ''); state.ready = true;
  net = new TravelNet(R.routes.filter((r) => r.kind !== 'listen')); knownLoad(); know(start.id);      // sitting 132: the ways as a net to walk on (travel.js)
  LT('end');
}
// ---- road travel that keeps walking (sitting 132; R, O41). J lists the known places (every place whose name has come up as the
// company passed, kept in this browser); one chosen, the company walks the ways to it at a walk, the clock and the weather running as
// they do. It stops for a hunter coming on, a beat, a person by the way, the weather turning, or any key, and says why. The dry ways
// are walked only with Edda in the company (the atlas: "only with a stake-hand on the roster"). What stops it, and how near, is new.
const KNOWN_KEY = () => 'long-account-known-' + (R ? R.zone : '');
function knownLoad() { state.known = new Set(); try { for (const id of JSON.parse(localStorage.getItem(KNOWN_KEY()) || '[]')) state.known.add(id); } catch (e) { /* none kept */ } }
function know(id) { if (!state.known || state.known.has(id)) return; state.known.add(id); try { localStorage.setItem(KNOWN_KEY(), JSON.stringify([...state.known])); } catch (e) { /* not kept */ } }
const stakeHand = () => present('edda') && party[2] && !party[2].away;
const mayWalk = (id) => !(DW && DW.ids.has(id)) || stakeHand();
function travelTo(id) { const p = R.places.find((q) => q.id === id), lead = party[0]; if (!p || !net || mode !== 'walk') return null;
  const g0 = net.near(p.at[0], p.at[1]); if (DW && g0 && DW.ids.has(g0.e.route) && !stakeHand()) { say('Only a stake-hand can lead you on the dry ways.'); state.travelStop = 'stake-hand'; return null; }
  const w = net.path(lead.pos.x, lead.pos.z, p.at[0], p.at[1], mayWalk); if (!w) { say(`No way you know goes to ${p.name}.`); return null; }
  const pts = w.pts.slice(1); if (!pts.length) { say(`${p.name}: you are there.`); return null; }
  route = { id: 'travel', pts, i: 0 }; state.routeDone = null; state.run = false; for (const f of party) f.to = null;
  journey = { to: p, m: w.m, off: w.off, wx: wx ? wx.id : null, met: new Set(allPeople().filter((q) => q.fig.pos.distanceTo(party[0].pos) < 16)), packs: new Set(packs.filter((pk) => pk.state !== 'rest')), beat: story.run ? story.run.id : null, last: [lead.pos.x, lead.pos.z, tNow] };
  state.travel = { to: p.id, m: Math.round(w.m) }; state.travelStop = null; $('orders').replaceChildren();
  say(`On to ${p.name}: about ${Math.round(w.m / 10) * 10} m by the ways, ${Math.max(1, Math.round(w.m / 2.3 / 60))} minutes at a walk. Any key stops.`); return state.travel; }
function travelStop(why) { if (!journey) return; journey = null; if (route && route.id === 'travel') route = null; party[0].to = null; state.travel = null; state.travelStop = why; if (why) say(why); }
function travelStep() { if (!journey) return; const lead = party[0], j = journey;
  if (state.routeDone === 'travel') { journey = null; state.travel = null; state.travelStop = 'arrived'; say(`${j.to.name}.${j.off > 12 ? ` It lies ${Math.round(j.off)} m off the way.` : ''}`); return; }
  if (!route || route.id !== 'travel') return travelStop('You stop.');
  if (mode !== 'walk') return travelStop('');
  if (story.run && story.run.id !== j.beat) return travelStop('You stop: something is happening here.');
  const pk = packs.find((q) => !q.spent && q.state !== 'rest' && !j.packs.has(q) && q.dogs.some((d) => d.fig.mesh.visible && !d.gone)); if (pk) return travelStop(`${pk.kindName || 'Something'}: you stop walking.`);
  const who = allPeople().find((q) => q.fig.mesh.visible && !j.met.has(q) && q.fig.pos.distanceTo(lead.pos) < 9); if (who) { j.met.add(who); return travelStop(`${who.name.replace(/^the /, 'The ')}, by the way. You stop.`); }
  if (wx && wx.id !== j.wx) return travelStop('The weather turns. You stop to look at it.');
  if (tNow - j.last[2] > 6) { if (Math.hypot(lead.pos.x - j.last[0], lead.pos.z - j.last[1]) < 0.6) return travelStop('The way is blocked here.'); j.last = [lead.pos.x, lead.pos.z, tNow]; } }
function travelMenu() { if (journey) { travelStop('You stop.'); return; } if (mode !== 'walk' || !net) return; const lead = party[0];
  const list = [...(state.known || [])].map((id) => R.places.find((q) => q.id === id)).filter((p) => p && Math.hypot(p.at[0] - lead.pos.x, p.at[1] - lead.pos.z) > 30)
    .map((p) => ({ p, w: net.path(lead.pos.x, lead.pos.z, p.at[0], p.at[1], mayWalk) })).filter((q) => q.w).sort((a, b) => a.w.m - b.w.m).slice(0, 10);
  if (!list.length) { say('No place you know lies along the ways from here. Walk, and the places you pass are remembered.'); return; }
  restButtons([...list.map(({ p, w }) => [`${p.name} (${w.m >= 1000 ? (w.m / 1000).toFixed(1) + ' km' : Math.round(w.m / 10) * 10 + ' m'})`, () => travelTo(p.id)]), ['Not now', () => {}]]); state.travelOffered = list.map((q) => q.p.id); }


// ---- a building from its floor plan (data/regions/<zone>.json buildings, written by tools/gen_region.js from the
// plan's own walls, doors, areas and marks). Stone walls stand to their height with the doors cut through; a timber
// partition the fabric says burned is a line of char on the flags; a building drawn floor by floor stands its floors
// one on another, joined by the stair; the roof (where it has one) lifts away while the party is inside, the floors
// above the party's are hidden, and the walls nearest the camera drop to the sill so the room can be seen.
const WHERE = {        // where in a room each sheet's person stands, in the building's metres: by rule, new
  'watchhouse-5': { 'the hall': [0.4, -1.4], 'the tally room': [-2.5, 3.2], 'the hearth': [2.25, 0.35], 'near the hearth': [[1.8, 1.1], [2.35, 1.55]] },
  'watchhouse-4': { 'the doorway': [-5.6, 0.55] },
  'watchhouse-3': { 'the copper in the yard': [-7.6, 3.1] } };
// the Watchhouse yard (new, by rule): Lew Ashby's lean-to by the woodpile, the fallen lean-to whose stone stops the
// drain (the warning book's third entry), where the hearth drain comes out in the yard ditch, where Lew holds it, and
// where his pyre is built. In the house's own metres; west of the track, across from the door.
const LEANTO = { wood: [-10.5, -3.4], lean: [-12.5, -3.2], bundle: [-11.3, -2.5], fallen: [-12.2, 0.4], mouth: [-5.05, 4.8], hold: [-5.85, 3.7], pyre: [-11.2, 4.4] };
const YARD_PROPS = { 'causeway-2': [{ t: 'bell', at: [6.6, 7.2], label: 'on its side, its tongue gone' }] };      // props a yard's own sheet names, placed by rule (new)

// what a place's own sheet names, drawn as the thing it names (M1 part six). Each is laid by rule beside the place
// and is new where the sheet gives no shape: a look-out is a rise with a standing stone; a sledge is runners and a
// load of cut peat; a drowned inn stands to its upper floor in the water with a plank to the road; and so on.
function moreProps(p, s, x, z, has, spot, add, M, named) {
  const out = [], op = out.push.bind(out), h = (px, pz) => height(px, pz), B = (w, hh, d) => new THREE.BoxGeometry(w, hh, d), rnd = makeRng(p.n * 977 + 13);
  const peat = new THREE.MeshLambertMaterial({ color: 0x2c2520 }), bone = new THREE.MeshLambertMaterial({ color: 0xc9c1ad }), rag = clothMat(0x3d3a34), ironM = ironMat(0x2e2c2b), rope = new THREE.MeshLambertMaterial({ color: 0x8b7a55 });
  const { stoneM, woodM, dark } = M; out.push = (...n) => { if (named) n.forEach(named); return op(...n); };
  if (has(/look-out|a look back/)) { const [px, pz] = spot(), h0 = h(px, pz); const m = add(new THREE.SphereGeometry(2.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.turf, px, h0 - 0.2, pz); m.scale.y = 0.35; add(B(0.5, 1.1, 0.4), stoneM, px + 0.6, h0 + 0.65, pz - 0.3, 0.4); out.push('look-out'); }
  if (has(/sledge/)) { const [px, pz] = spot(), h0 = h(px, pz), side = /on its side/.test(s.name.toLowerCase()), broken = /broken runner/.test(s.name.toLowerCase()), g = new THREE.Group();
    for (const o of [-0.45, 0.45]) { const r = new THREE.Mesh(B(0.1, 0.16, broken && o > 0 ? 1.2 : 2.4), woodM); r.position.set(o, 0.08, broken && o > 0 ? 0.6 : 0); g.add(r); }
    for (let i = 0; i < 4; i++) { const sl = new THREE.Mesh(B(1.1, 0.06, 0.12), woodM); sl.position.set(0, 0.2, -0.9 + i * 0.6); g.add(sl); }
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(B(0.42, 0.2, 0.3), peat); t.position.set(-0.24 + (i % 2) * 0.48, 0.34 + Math.floor(i / 4) * 0.2, -0.6 + (i % 3) * 0.6); g.add(t); }
    g.position.set(px, h0, pz); g.rotation.y = 0.5; if (side) { g.rotation.z = Math.PI / 2 * 0.92; g.position.y += 0.55; } root.add(g); out.push(side ? 'sledge on its side' : broken ? 'sledge, a runner broken' : 'sledge');
    if (/dead cutter/.test(s.name.toLowerCase())) { add(B(0.5, 0.18, 1.6), rag, px + 1.4, h0 + 0.09, pz + 0.4, 0.9); add(new THREE.SphereGeometry(0.12, 8, 6), bone, px + 1.9, h0 + 0.12, pz + 1.0); const sl = add(B(0.05, 0.05, 1.5), woodM, px + 0.9, h0 + 0.05, pz + 1.3, 1.4); add(B(0.3, 0.03, 0.14), ironM, sl.position.x + 0.5, h0 + 0.05, sl.position.z + 0.5, 1.4); out.push('the dead cutter and his slane'); } }
  if (has(/cache|lift the flat stone|a horn, split/)) { const [px, pz] = spot(); add(B(0.9, 0.12, 0.7), stoneM, px, h(px, pz) + 0.06, pz, 0.3); out.push('the cache stone'); }
  if (has(/turf hut|cutters' huts/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(2.6, 1.4, 2.2), M.turf, px, h0 + 0.7, pz); const r = add(new THREE.ConeGeometry(2.1, 1.1, 4), M.turf, px, h0 + 1.95, pz, Math.PI / 4); r.scale.z = 0.85; add(B(0.7, 1.1, 0.05), dark, px, h0 + 0.55, pz + 1.11); out.push('turf hut'); }
  if (has(/cut faces|peat faces/)) { for (let i = 0; i < 3; i++) { const [px, pz] = spot(), h0 = h(px, pz); add(B(3.2, 0.5 + i * 0.35, 1.0), peat, px, h0 + 0.25 + i * 0.17, pz - i * 0.9); } out.push('cut faces'); }
  if (has(/piers/)) { const [px, pz] = spot(), h0 = h(px, pz); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const ht = 1.4 + ((i * 7 + r * 3) % 5) * 0.35; add(B(0.75, ht, 0.75), stoneM, px - 7 + i * 2.8, h0 + ht / 2, pz - 2 + r * 4); } out.push(/bridge/.test(use(s)) ? 'the bridge piers' : 'the piers'); }
  if (has(/stepped sides|squared stone|steps down/)) { const [px, pz] = spot(), h0 = h(px, pz); for (let i = 0; i < 5; i++) add(B(5 - i * 0.8, 0.3, 4 - i * 0.6), stoneM, px, h0 - 0.15 - i * 0.3, pz); add(new THREE.PlaneGeometry(1.6, 1.4).rotateX(-Math.PI / 2), dark, px, h0 - 1.6, pz); for (let i = 0; i < 3; i++) add(B(0.9, 0.6, 0.7), stoneM, px + 3 + i * 1.1, h0 + 0.3, pz + 1.5, i); out.push('the cut, stepped'); }
  if (has(/low box/)) { const [px, pz] = spot(); add(B(0.6, 0.35, 0.4), woodM, px, h(px, pz) + 0.18, pz); if (p.id === 'z3-10') { const y0 = h(px, pz); add(B(0.3, 0.05, 0.2), new THREE.MeshLambertMaterial({ color: 0x6d6255 }), px - 0.08, y0 + 0.37, pz, 0.3); add(new THREE.CylinderGeometry(0.018, 0.022, 0.5, 5), woodM, px + 0.05, y0 + 0.39, pz + 0.05, 0).rotation.z = Math.PI / 2; } out.push('the low box'); }      // the doorstep due: one rag, one stick (atlas)
  if (has(/hurdle gate/)) { const [px, pz] = spot(), h0 = h(px, pz); for (let i = 0; i < 5; i++) add(B(0.06, 1.1, 0.06), woodM, px - 1 + i * 0.5, h0 + 0.55, pz); for (let i = 0; i < 4; i++) add(B(2.1, 0.05, 0.05), M.withy, px, h0 + 0.25 + i * 0.25, pz); for (const o of [-6, 6]) add(B(4.4, 0.8, 0.5), stoneM, px + o * 0.85, h0 + 0.4, pz); out.push('the hurdle gate, the walled track'); }
  if (has(/yoke/)) { const [px, pz] = spot(), h0 = h(px, pz); add(new THREE.CylinderGeometry(0.16, 0.2, 2.2, 8), woodM, px, h0 + 1.1, pz); add(new THREE.TorusGeometry(0.28, 0.04, 6, 12, Math.PI), ironM, px + 0.3, h0 + 1.5, pz); out.push('the oak post and its yoke'); }
  if (has(/stone cross|hewers' cross/)) {      /* sitting 111: the Hewers' Cross is a stone cross too (atlas), and had not been drawn */ const [px, pz] = spot(), h0 = h(px, pz); add(B(0.35, 2.0, 0.3), stoneM, px, h0 + 1.0, pz); add(B(1.1, 0.3, 0.3), stoneM, px, h0 + 1.55, pz); if (p.id === 'z1-23') for (const sd of [1, -1]) { const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshBasicMaterial({ map: sharp(coldMark()), transparent: true, opacity: 0.32, depthWrite: false })); cm.position.set(px, h0 + 1.55, pz + sd * 0.152); cm.rotation.y = sd > 0 ? 0 : Math.PI; root.add(cm); } out.push('the stone cross'); }      /* sitting 111: the Hewers' Cross's cold-light mark, three short strokes and a ring, worn into its face (the Z1 book, Q15), pale enough to show in poor light (new: drawn on both faces) */
  if (has(/flat stones|benches|bench pair/)) { const [px, pz] = spot(), h0 = h(px, pz); for (const o of [-1.2, 1.2]) { add(B(1.4, 0.45, 0.6), stoneM, px + o, h0 + 0.22, pz); } if (/warning/.test(use(s))) add(B(0.3, 0.02, 0.3), dark, px - 1.2, h0 + 0.46, pz); out.push('a bench pair'); }
  if (has(/stake-heads|stake: its head notched/) && !(DW && DW.Z.wet_places.includes(p.id))) {      /* sitting 131: the line through z3-26 is dryways.js's */ const [px, pz] = spot(); const n = /notched/.test(use(s)) ? 1 : 9; for (let i = 0; i < n; i++) { const sx = px + i * 1.6, sz = pz - i * 2.2; add(B(0.12, 1.4, 0.12), woodM, sx, Math.max(h(sx, sz), WATER_Y) + 0.2, sz); } out.push(n > 1 ? 'the stake-heads, going out' : 'Edda\'s stake'); }
  if (has(/upper floors?.*plank|upper floor, by plank/)) { const [px, pz] = spot(), w0 = WATER_Y, g = new THREE.Group(); g.position.set(px, 0, pz - 6); root.add(g);
    const wall = (w, d, xx, zz) => { const m = new THREE.Mesh(B(w, 4.6, d), stoneM); m.position.set(xx, w0 + 1.3, zz); g.add(m); }; wall(9, 0.5, 0, -3); wall(9, 0.5, 0, 3); wall(0.5, 6, -4.5, 0); wall(0.5, 6, 4.5, 0);
    const roof = new THREE.Mesh(B(9.6, 0.25, 6.8), new THREE.MeshLambertMaterial({ color: 0x3b3733 })); roof.position.set(0, w0 + 3.8, 0); roof.rotation.z = 0.06; g.add(roof);
    for (let i = 0; i < 3; i++) { const win = new THREE.Mesh(B(0.9, 0.9, 0.55), dark); win.position.set(-2.8 + i * 2.8, w0 + 2.6, 3); g.add(win); }
    const pl = new THREE.Mesh(B(0.5, 0.08, 4.8), woodM); pl.position.set(0.6, w0 + 2.3, 5.4); pl.rotation.x = 0.18; g.add(pl); out.push('the drowned inn, its upper floor by plank'); }
  if (has(/targe/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(0.12, 1.9, 0.12), woodM, px, h0 + 0.95, pz); const t = add(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 14), woodM, px + 0.08, h0 + 1.7, pz); t.rotation.z = Math.PI / 2; add(new THREE.SphereGeometry(0.1, 8, 6), ironM, px + 0.14, h0 + 1.7, pz); out.push('the targe on its stake'); }
  if (has(/shoulder high/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(1.2, 1.6, 0.7), stoneM, px, h0 + 0.8, pz, 0.15); for (let i = 0; i < 10; i++) add(B(0.3 + (i % 3) * 0.1, 0.02, 0.02), dark, px - 0.3, h0 + 0.4 + i * 0.11, pz + 0.36, 0.15); out.push('the Roll Stone'); }
  if (has(/fire-basket/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(0.16, 3.2, 0.16), ironM, px, h0 + 1.6, pz); const bk = add(new THREE.CylinderGeometry(0.5, 0.3, 0.6, 8, 1, true), ironM, px, h0 + 3.4, pz); bk.material = new THREE.MeshLambertMaterial({ color: 0x2e2c2b, side: THREE.DoubleSide }); out.push('the fire-basket'); }
  if (has(/the boat/) && !/band's boat on the old spur/.test('')) { const [px, pz] = spot(), w = Math.min(h(px, pz), WATER_Y) + 0.15; add(B(1.2, 0.4, 3.8), woodM, px, w, pz, 0.6); for (const o of [-1, 0, 1]) add(B(1.1, 0.05, 0.16), woodM, px + Math.sin(0.6) * o, w + 0.22, pz + Math.cos(0.6) * o, 0.6); out.push('the band\'s boat'); }
  if (has(/\btraps\b/)) { const [px, pz] = spot(), w = WATER_Y; for (let i = 0; i < 12; i++) add(B(0.12, 1.4, 0.12), woodM, px - 6 + i * 1.1, w + 0.3, pz + Math.sin(i) * 0.3); add(B(13, 0.06, 0.2), woodM, px, w + 0.75, pz); for (let i = 0; i < 4; i++) { const t = add(new THREE.CylinderGeometry(0.22, 0.12, 0.9, 8, 1, true), M.withy, px - 4 + i * 2.6, w + 0.1, pz + 0.6); t.rotation.x = Math.PI / 2; } out.push('the weir and its traps'); }
  if (has(/dead trees|go by quietly/)) { for (let i = 0; i < 4; i++) { const [px, pz] = spot(), h0 = Math.max(h(px, pz), WATER_Y); const t = add(new THREE.CylinderGeometry(0.08, 0.22, 4 + i * 0.6, 6), dark, px, h0 + 2, pz); t.rotation.z = (rnd() - 0.5) * 0.25; for (let b = 0; b < 3; b++) { const br = add(new THREE.CylinderGeometry(0.03, 0.07, 1.4, 4), dark, px + 0.4, h0 + 2.5 + b * 0.6, pz); br.rotation.z = 0.9 * (b % 2 ? 1 : -1); } } out.push('dead trees'); }
  if (has(/horn cut/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(0.6, 1.3, 0.35), stoneM, px, h0 + 0.65, pz, 0.1).rotation.z = 0.08; add(new THREE.TorusGeometry(0.12, 0.025, 4, 8, Math.PI), dark, px, h0 + 1.0, pz + 0.18); out.push('the last marker'); }
  if (has(/toll post/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(0.3, 2.2, 0.3), woodM, px, h0 + 1.1, pz); add(B(3.2, 0.16, 0.16), woodM, px + 1.5, h0 + 1.0, pz, 0.2); out.push('the old toll post'); }
  if (has(/hot and will not bear|the ground: hot|hot at the lip|warm ground|smoking pit/)) { for (let i = 0; i < 5; i++) { const [px, pz] = spot(), h0 = h(px, pz); for (let k = 0; k < 4; k++) { const sm = new THREE.Sprite(M.puff); sm.position.set(px + (rnd() - 0.5) * 0.6, h0 + 0.6 + k * 0.9, pz); sm.scale.set(1.2 + k * 0.5, 1.2 + k * 0.5, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); } } out.push('smoke out of the ground'); }
  if (has(/rope ring|fire-well/)) { const [px, pz] = spot(), h0 = h(px, pz); add(new THREE.CylinderGeometry(1.4, 1.4, 0.05, 18), M.glow, px, h0 + 0.03, pz); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(B(0.06, 0.5, 0.06), woodM, px + Math.cos(a) * 2, h0 + 0.25, pz + Math.sin(a) * 2); } add(new THREE.TorusGeometry(2, 0.025, 4, 30), rope, px, h0 + 0.4, pz).rotation.x = Math.PI / 2; out.push('the fire-well'); }
  if (has(/ladders/)) { const [px, pz] = spot(), h0 = h(px, pz); for (let i = 0; i < 7; i++) add(B(0.6, 0.05, 0.05), woodM, px, h0 + 0.2 + i * 0.35, pz + 0.1 * i); for (const o of [-0.3, 0.3]) add(B(0.06, 2.6, 0.06), woodM, px + o, h0 + 1.2, pz + 0.3); out.push('a ladder down'); }
  if (has(/the clamp/)) { const [px, pz] = spot(), h0 = h(px, pz); const m = add(new THREE.SphereGeometry(2.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.turf, px, h0 - 0.1, pz); m.scale.set(1.4, 0.55, 1); out.push('the clamp, sealed'); }
  if (has(/boulders/)) { for (let i = 0; i < 5; i++) { const [px, pz] = spot(); const b = add(new THREE.DodecahedronGeometry(0.7 + rnd() * 0.6), stoneM, px, h(px, pz) + 0.5, pz); b.rotation.set(rnd() * 2, rnd() * 2, 0); } out.push('the boulders, cut'); }
  if (has(/upper windows/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(8, 1.2, 5), stoneM, px, h0 + 0.6, pz); const r = add(new THREE.ConeGeometry(5.5, 2, 4), new THREE.MeshLambertMaterial({ color: 0x3b3733 }), px, h0 + 2.2, pz, Math.PI / 4); r.scale.z = 0.62; for (let i = 0; i < 3; i++) add(B(0.8, 0.7, 0.1), dark, px - 2.5 + i * 2.5, h0 + 0.7, pz + 2.52); out.push('the sunk farm, to its upper windows'); }
  if (has(/passing place/)) { const [px, pz] = spot(); for (let i = 0; i < 6; i++) add(B(0.5, 0.3, 0.4), stoneM, px - 2.5 + i, h(px, pz) + 0.15, pz + (i % 2) * 0.3); out.push('the passing place\'s kerb'); }
  if (has(/skeletons|harness/)) { const [px, pz] = spot(), h0 = h(px, pz); for (let i = 0; i < 2; i++) { for (let r = 0; r < 6; r++) add(B(0.04, 0.04, 0.5), bone, px + 2 + i * 1.3, h0 + 0.1, pz - 0.6 + r * 0.22, 0.2); add(B(0.2, 0.2, 0.45), bone, px + 2 + i * 1.3, h0 + 0.12, pz + 0.9); } add(new THREE.TorusGeometry(0.4, 0.04, 6, 14), ironM, px + 2.6, h0 + 0.05, pz + 1.5).rotation.x = Math.PI / 2; out.push('the team\'s bones and harness'); }
  // the Bell Road's own (M2, sitting 80): what Z2's place sheets name that nothing else draws. Every shape, size and count
  // is new and by rule; the lore gives only the thing and, where it gives one, its state
  const chalkM = new THREE.MeshLambertMaterial({ color: 0xeeebe2, emissive: 0x161614 }), paleM = new THREE.MeshLambertMaterial({ color: 0xbdb6a6 }), leatherM = new THREE.MeshLambertMaterial({ color: 0x5c4331 }), copperM = new THREE.MeshLambertMaterial({ color: 0xb06a38, emissive: 0x1a0c04 }), clothM = new THREE.MeshLambertMaterial({ color: 0x3a3630 }), waterM = new THREE.MeshLambertMaterial({ color: 0x1c2a2e, emissive: 0x060a0c }), grassM = new THREE.MeshLambertMaterial({ color: 0x4a4a34 }), fleeceM = new THREE.MeshLambertMaterial({ color: 0xc8c2b0 });
  const scrawl = (px, py, pz, ry, n, w) => { for (let i = 0; i < n; i++) add(B(w - (i % 3) * 0.06, 0.02, 0.012), chalkM, px + Math.cos(ry) * (i % 2 ? 0.03 : -0.02), py - i * 0.06, pz - Math.sin(ry) * 0.02, ry); };      // chalk strokes in one hand, not letters
  const body = (px, pz, h0, ry, sit) => { const m = add(new THREE.SphereGeometry(0.5, 10, 6), clothM, px, h0 + (sit ? 0.42 : 0.16), pz, ry); m.scale.set(sit ? 0.7 : 1.75, sit ? 0.9 : 0.36, sit ? 0.7 : 0.62); const hd = add(new THREE.SphereGeometry(0.13, 8, 6), clothM, px + Math.cos(ry) * (sit ? 0 : 0.95), h0 + (sit ? 0.85 : 0.2), pz - Math.sin(ry) * (sit ? 0 : 0.95)); return hd; };      // a person under a cloak, lying or sitting slumped: never a face
  if (has(/dressed block/)) { const w = nearWay(x, z), px = w.qx, pz = w.qz, h0 = h(px, pz); const b = add(B(1.3, 0.75, 0.85), paleM, px + 0.4, h0 + 0.42, pz, 0.35); b.rotation.z = 0.06; scrawl(px + 0.4, h0 + 0.68, pz + 0.43, 0.35, 2, 0.5); out.push('the dressed block, in the ruts, its chalk nearly gone'); }
  if (has(/message stone/)) { const [px, pz] = spot(), h0 = h(px, pz); for (const sx of [-0.32, 0.32]) add(B(0.2, 0.22, 0.5), stoneM, px + sx, h0 + 0.11, pz); add(B(0.95, 0.2, 0.62), stoneM, px, h0 + 0.32, pz); add(B(0.42, 0.14, 0.5), dark, px, h0 + 0.12, pz + 0.02); out.push('the message stone, its slot under it'); }
  if (has(/pack saddle/)) { const [px, pz] = spot(), h0 = h(px, pz); for (const sx of [-0.22, 0.22]) { const pd = add(B(0.34, 0.16, 0.7), leatherM, px + sx, h0 + 0.1, pz, 0.6); pd.rotation.z = sx * 1.2; } add(B(0.06, 0.03, 0.9), leatherM, px + 0.5, h0 + 0.02, pz + 0.2, 1.1); add(B(0.08, 0.035, 0.12), copperM, px + 0.55, h0 + 0.04, pz + 0.12, 1.1); out.push('the pack saddle, thrown down, a strap mended in copper wire'); }
  if (has(/the heaps:/)) { for (let i = 0; i < 4; i++) { const [px, pz] = spot(), m = add(new THREE.SphereGeometry(2.2 + rnd() * 1.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), stoneM, px, h(px, pz) - 0.2, pz); m.scale.y = 0.42 + rnd() * 0.2; } out.push('the spoil heaps'); }
  if (has(/tallies/)) { const [px, pz] = spot(), h0 = h(px, pz); const b = add(new THREE.DodecahedronGeometry(1.15), stoneM, px, h0 + 0.8, pz); b.scale.y = 0.8; for (let i = 0; i < 7; i++) add(B(0.025, 0.3, 0.01), chalkM, px - 0.45 + i * 0.12, h0 + 1.0, pz + 1.02); scrawl(px + 0.15, h0 + 0.62, pz + 1.0, 0, 2, 0.4); out.push('the Benchwardens\' boulder, chalked'); }
  if (has(/the weep, come this far/)) { const [px, pz] = spot(); let cx = px, cz = pz; for (let i = 0; i < 14; i++) { const h0 = h(cx, cz); add(B(0.5, 0.02, 0.9), waterM, cx, h0 + 0.03, cz, 0.1 * Math.sin(i)); const g = [h(cx + 1, cz) - h0, h(cx, cz + 1) - h0]; cx -= g[0] * 0.8 + 0.1 * Math.sin(i * 1.7); cz -= (g[1] || 0) * 0.8 + 0.6; } out.push('the weep, running in the grass'); }
  if (has(/gatepost/)) { const [px, pz] = spot(), h0 = h(px, pz), n = has(/nine family marks/) ? 9 : 6; add(B(0.32, 1.6, 0.32), stoneM, px, h0 + 0.8, pz); for (let i = 0; i < n; i++) add(B(0.14, 0.025, 0.012), dark, px - 0.02 + (i % 2) * 0.04, h0 + 1.4 - i * 0.12, pz + 0.165); out.push(n === 9 ? 'the gatepost, nine marks one under another' : 'the gatepost, drovers\' marks'); }
  if (has(/wire of an old fold/)) { const [px, pz] = spot(), h0 = h(px, pz); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 1.4, rx = px + Math.cos(a) * 3, rz = pz + Math.sin(a) * 3; add(B(0.6, 0.4 + rnd() * 0.3, 0.4), stoneM, rx, h(rx, rz) + 0.2, rz, -a); } for (const sx of [-1.2, 1.2]) add(B(0.08, 1.1, 0.08), woodM, px + sx, h0 + 0.55, pz - 3.3); add(B(2.4, 0.012, 0.012), dark, px, h0 + 0.95, pz - 3.3); const fl = add(new THREE.SphereGeometry(0.2, 8, 6), fleeceM, px + 0.3, h0 + 0.92, pz - 3.3); fl.scale.set(1.4, 0.8, 0.6); out.push('the old fold, and the fleece on its wire'); }
  if (has(/as if asleep, his crook/)) { const [px, pz] = spot(), h0 = h(px, pz); body(px, pz, h0, 0.4, false); const ck = add(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 5), woodM, px + 0.2, h0 + 0.05, pz + 0.55, 0.4); ck.rotation.z = Math.PI / 2; for (let i = 0; i < 6; i++) add(B(0.035, 0.035, 0.24), bone, px - 1.15 + Math.cos(i) * 0.2, h0 + 0.03, pz + 0.55 + Math.sin(i) * 0.2, i); out.push('the drover under his cloak, his crook, the dog\'s bones'); }
  if (has(/stopped to mend a strap/)) { const [px, pz] = spot(), h0 = h(px, pz); body(px, pz, h0, 0, true); add(B(0.6, 0.5, 0.4), leatherM, px + 0.6, h0 + 0.25, pz, 0.3); add(B(0.04, 0.02, 0.7), leatherM, px + 0.2, h0 + 0.02, pz + 0.4, 0.8); out.push('the carrier at the wall-gap, the strap not mended'); }
  if (has(/the bench\b/) && !has(/bench pair|benches/)) { const [px, pz] = spot(), h0 = h(px, pz); for (const sx of [-0.6, 0.6]) add(B(0.3, 0.42, 0.4), stoneM, px + sx, h0 + 0.21, pz); add(B(1.7, 0.14, 0.48), stoneM, px, h0 + 0.49, pz); for (let i = 0; i < 4; i++) add(B(0.16, 0.012, 0.02), dark, px - 0.5 + i * 0.3, h0 + 0.565, pz + 0.05); out.push('the bench, words cut in it'); }
  if (has(/the spring/)) { const [px, pz] = spot(), h0 = h(px, pz); const w = add(new THREE.CircleGeometry(0.75, 14), waterM, px, h0 + 0.04, pz); w.rotation.x = -Math.PI / 2; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(B(0.34, 0.2, 0.26), stoneM, px + Math.cos(a) * 0.9, h0 + 0.1, pz + Math.sin(a) * 0.9, -a); } out.push('the spring'); }
  if (has(/hut rings/)) { for (let r = 0; r < 3; r++) { const [px, pz] = spot(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rx = px + Math.cos(a) * 2.2, rz = pz + Math.sin(a) * 2.2; add(B(0.6, 0.3, 0.4), stoneM, rx, h(rx, rz) + 0.15, rz, -a); } } out.push('the hut rings'); }
  if (has(/iron plates/)) { const [px, pz] = spot(); for (let i = 0; i < 6; i++) { const rx = px - 2.5 + i, rz = pz + (i % 2) * 0.4; add(B(0.42, 0.55 + (i % 3) * 0.08, 0.04), ironM, rx, h(rx, rz) + 0.28, rz, (i - 2.5) * 0.05); } out.push('the iron plates, standing like small headstones'); }
  if (has(/icehouse|the way in to the icehouse/)) { const [px, pz] = spot(), h0 = h(px, pz); const m = add(new THREE.SphereGeometry(4, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), grassM, px, h0 - 0.4, pz - 2); m.scale.y = 0.6; for (const sx of [-0.75, 0.75]) add(B(0.4, 1.9, 0.5), stoneM, px + sx, h0 + 0.95, pz + 1.6); add(B(1.9, 0.4, 0.5), stoneM, px, h0 + 2.05, pz + 1.6); add(B(1.1, 1.7, 0.1), dark, px, h0 + 0.85, pz + 1.4); out.push('the icehouse mound and its arch'); }
  if (has(/the mound ; the cross|the mound/) && /barrow/i.test(s.name)) { const [px, pz] = spot(), h0 = h(px, pz); const m = add(new THREE.SphereGeometry(5, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2), grassM, px, h0 - 0.5, pz - 3); m.scale.y = 0.45; add(B(0.26, 1.7, 0.2), stoneM, px + 3.2, h0 + 0.85, pz + 2.2); add(B(0.9, 0.24, 0.2), stoneM, px + 3.2, h0 + 1.3, pz + 2.2); out.push('the barrow mound, and its cross'); }
  if (has(/pushed over from uphill/)) { const [px, pz] = spot(); for (let i = 0; i < 26; i++) { const rx = px - 6 + i * 0.48 + rnd() * 0.3, rz = pz + 0.6 + rnd() * 2.6; const st = add(B(0.5, 0.26, 0.36), stoneM, rx, h(rx, rz) + 0.12, rz, rnd() * 3); st.rotation.z = rnd() - 0.5; } for (let i = 0; i < 5; i++) add(B(0.55, 0.3 + (i % 2) * 0.3, 0.45), stoneM, px - 8 + i * 0.5, h(px - 8 + i * 0.5, pz) + 0.25, pz); out.push('the field wall, pushed over from uphill'); }
  if (has(/the stone, with one mark/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(0.45, 1.2, 0.3), stoneM, px, h0 + 0.6, pz, 0.2); add(B(0.16, 0.16, 0.012), dark, px, h0 + 0.9, pz + 0.155); out.push('the stone, with one mark'); }
  // the highland edge's own (M3, sitting 81): what Z1's wayside sheets name. Every shape, size and count is new and by rule
  const slagM = new THREE.MeshLambertMaterial({ color: 0x2a2624, emissive: 0x1a0604 }), capM = new THREE.MeshLambertMaterial({ color: 0xb8b2a2 }), plateM = new THREE.MeshLambertMaterial({ color: 0x6a6c6e }), ashHeapM = new THREE.MeshLambertMaterial({ color: 0x6a665e });
  if (has(/half under the caps/)) { const [px, pz] = spot(), h0 = h(px, pz); body(px, pz, h0, 0.7, false); for (let i = 0; i < 6; i++) { const c = add(new THREE.SphereGeometry(0.32 + rnd() * 0.2, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), capM, px + 0.2 + rnd() * 0.9, h0, pz - 0.5 + rnd() * 1.0); c.scale.y = 0.5; } out.push('the hewer half under the caps'); }
  if (has(/heat-stones/)) { const [px, pz] = spot(), h0 = h(px, pz); body(px, pz, h0, 0.2, false); add(B(0.6, 0.3, 0.45), leatherM, px - 0.2, h0 + 0.42, pz - 0.05, 0.2); for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.11, 7, 5), stoneM, px - 0.35 + i * 0.15, h0 + 0.62, pz - 0.05); out.push('the Company carrier, his heat-stones still strapped on'); }
  if (has(/he did not get up/)) { const [px, pz] = spot(), h0 = h(px, pz); body(px, pz, h0, -0.4, false); for (const sx of [-0.25, 0.25]) add(B(0.06, 0.06, 1.3), woodM, px + sx * Math.cos(0.4), h0 + 0.45, pz + 0.1, -0.4); add(B(0.6, 0.06, 0.06), woodM, px, h0 + 0.48, pz - 0.4, -0.4); out.push('the dead carrier, his frame still on'); }
  if (has(/the boots: left/)) { const [px, pz] = spot(), h0 = h(px, pz); for (let i = 0; i < 6; i++) add(B(0.55, 0.5, 0.45), stoneM, px - 1.4 + i * 0.55, h0 + 0.25, pz); for (const sx of [-0.1, 0.12]) { add(B(0.12, 0.22, 0.12), leatherM, px + sx, h0 + 0.61, pz); add(B(0.12, 0.08, 0.26), leatherM, px + sx, h0 + 0.54, pz + 0.06); } out.push('the hewer\'s spare boots, side by side on the wall'); }
  if (has(/the lumps: still warm/)) { for (let i = 0; i < 7; i++) { const [px, pz] = spot(); const l = add(new THREE.DodecahedronGeometry(0.22 + rnd() * 0.18), slagM, px, h(px, pz) + 0.12, pz); l.rotation.set(rnd() * 2, rnd() * 2, 0); } out.push('the slag lumps, still warm'); }
  if (has(/something heavy went through it/)) { const [px, pz] = spot(); for (const [a, b] of [[-5, -1.4], [1.4, 5]]) for (let xx = a; xx < b; xx += 0.55) add(B(0.55, 0.9, 0.5), stoneM, px + xx, h(px + xx, pz) + 0.45, pz); for (let i = 0; i < 12; i++) { const rx = px - 1.4 + rnd() * 2.8, rz = pz - 2.5 + rnd() * 5; const st = add(B(0.45, 0.25, 0.35), stoneM, rx, h(rx, rz) + 0.12, rz, rnd() * 3); st.rotation.z = rnd() - 0.5; } out.push('the field wall, something heavy gone through it'); }
  if (has(/troll's ground/)) { const [px, pz] = spot(), h0 = h(px, pz); for (const sx of [-0.55, 0.55]) { const half = add(new THREE.SphereGeometry(1.1, 10, 7, sx < 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), stoneM, px + sx, h0 + 0.6, pz); half.rotation.y = 0; } const d = add(new THREE.SphereGeometry(0.45, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3a3426 }), px + 2.2, h0, pz + 0.8); d.scale.y = 0.6; out.push('the split boulder, and troll dung'); }
  if (has(/the ogre is not far/)) { const [px, pz] = spot(), h0 = h(px, pz); const hide = add(new THREE.SphereGeometry(0.6, 10, 6), new THREE.MeshLambertMaterial({ color: 0x4a3a2c }), px, h0 + 0.18, pz, 0.3); hide.scale.set(1.6, 0.4, 0.8); for (let r = 0; r < 6; r++) add(B(0.04, 0.04, 0.55), bone, px + 0.6 + r * 0.14, h0 + 0.22, pz + 0.2, 0.2).rotation.x = 0.5; out.push('the ogre\'s half-eaten kill'); }
  if (has(/the cleaver: a strip of citadel plate/)) { const [px, pz] = spot(), h0 = h(px, pz); add(B(0.16, 0.025, 0.6), plateM, px, h0 + 0.03, pz, 0.7); add(B(0.08, 0.05, 0.22), clothM, px - 0.3 * Math.sin(0.7), h0 + 0.04, pz - 0.3 * Math.cos(0.7), 0.7); out.push('the ork\'s dropped cleaver'); }
  if (has(/orks crave salt/)) { const [px, pz] = spot(), h0 = h(px, pz); const m = add(new THREE.SphereGeometry(2.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), stoneM, px, h0 - 0.2, pz); m.scale.y = 0.4; for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.3, 8, 6), paleM, px - 1 + i * 0.5, h0 + 0.95 - Math.abs(i - 2) * 0.18, pz + 0.5); out.push('the salt-licked stones on the spoil'); }
  if (has(/still roped on, and gone through by goblins/)) { const [px, pz] = spot(), h0 = h(px, pz); const pony = add(new THREE.SphereGeometry(0.6, 10, 6), new THREE.MeshLambertMaterial({ color: 0x5a4636 }), px, h0 + 0.3, pz, 0.5); pony.scale.set(1.9, 0.6, 0.75); add(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshLambertMaterial({ color: 0x5a4636 }), px + 1.25 * Math.cos(0.5), h0 + 0.2, pz - 1.25 * Math.sin(0.5)); add(B(0.7, 0.4, 0.55), leatherM, px, h0 + 0.7, pz, 0.5); add(B(0.04, 0.5, 0.7), new THREE.MeshLambertMaterial({ color: 0x8b7a55 }), px, h0 + 0.62, pz, 0.5); for (let i = 0; i < 5; i++) add(B(0.22, 0.08, 0.16), i % 2 ? clothM : leatherM, px - 1 + rnd() * 2, h0 + 0.04, pz + 0.7 + rnd() * 0.8, rnd() * 3); out.push('the dead pony, its load still roped on and gone through'); }
  // the Dropping Place's heap (a cradle, a loom frame, stove plates) is drawn by its own land, from its plan (buildZ1Site, sitting 82)
  if (has(/greymaw tracks/)) { const [px, pz] = spot(), pm = new THREE.MeshLambertMaterial({ color: 0x0e0c0a }), rim = new THREE.MeshLambertMaterial({ color: 0x8a8070 }), dot = (r0, x, z) => { const y = h(x, z) + 0.02, o = add(new THREE.CircleGeometry(r0, 10), pm, x, y + 0.004, z); o.rotation.x = -Math.PI / 2; const q = add(new THREE.RingGeometry(r0, r0 * 1.45, 10), rim, x, y, z); q.rotation.x = -Math.PI / 2; };      // pressed dark into the ground, the mud pushed up pale round each      // the tracks go round the rim, and none go in (sitting 112; new: the count and the curve)
    for (let i = 0; i < 26; i++) { const a = -2.4 + i * 0.19, R = 5 + Math.sin(i * 0.7) * 0.4, ux = Math.cos(a), uz = Math.sin(a), tx = -uz, tz = ux, side = i % 2 ? 0.14 : -0.14, x = px + ux * (R + side), z = pz + uz * (R + side);
      dot(0.085, x, z); for (let k = 0; k < 4; k++) { const sp = (k - 1.5) * 0.07, fw = 0.13 + (k === 0 || k === 3 ? -0.03 : 0); dot(0.034, x + tx * fw + ux * sp, z + tz * fw + uz * sp); } }
    out.push('Greymaw tracks round the rim'); }
  if (has(/turning|the way on|the way south|the road itself/) && !out.length) { const [px, pz] = spot(), h0 = h(px, pz); add(B(0.16, 1.6, 0.16), woodM, px, h0 + 0.8, pz); for (let i = 0; i < 3; i++) add(B(0.18, 0.02, 0.18), dark, px, h0 + 1.1 + i * 0.12, pz + 0.08); out.push('a way-mark, notched'); }
  return out;
}
const use = (s) => (s.use || []).join(' ; ').toLowerCase();
const smoke = [];

// ---- a site: a great complex on ground of its own, with rooms below the ground and a tower above it, built from
// its plan's sheets as tools/gen_region.js writes them (data/regions/<zone>.json sites). The Drowned Lantern first:
// a low island in the mere, the old spur coming onto it at the landing, the roofless yard and stables, the taproom
// (the only roofed room above ground), the upper floors open to the sky, the lantern tower at its corner, and under
// it the dry cellars and the flooded brew-cellar. Its levels: 0 the island, 1 the dry cellars, 2 the brew-cellar's
// steps, 3 the lamp-room. New and by rule, besides what gen_region.js marks: the island's height above the water, the
// deck's, the walls' heights (taproom 3.6 m, ruins ragged to 2.2 m and 6.5 m, cellars 2.6 m), the three stalls, the
// tables in the taproom, the tower's door, where each of the band stands, and the lantern lit every night.
let site = null;
// shortfall 8 (sitting 141): leaning ruins. The places a beat is staged in keep their walls upright, so nothing a beat's people
// stand by or the camera looks along moves (the plans' names from the stage functions below).
const OLDCROSS = /[?&]oldcross\b/.test(location.search), OLDLEAN = /[?&]oldlean\b/.test(location.search), BEAT_PLANS = new Set(['causeway', 'watchhouse', 'split-kiln', 'halwen-house', 'roofed-mile', 'charcoal-lodge', 'saint-veys-fold', 'bent-span', 'bell-tender']);
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k); };
// a piece of wall turned about its own foot: (nx, nz) the wall's side, deg the lean that way (negative the other way)
function leanPiece(o, nx, nz, hh, deg) { const r = deg * Math.PI / 180, ry = o.rotation.y; o.rotation.order = 'YXZ'; o.rotation.set(r, ry, 0); o.position.x += nx * Math.sin(r) * hh / 2; o.position.z += nz * Math.sin(r) * hh / 2; o.position.y -= (1 - Math.cos(r)) * hh / 2; o.userData.lean = deg; }
const ISLAND_Y = 0.3, DECK_Y = 0.42;
function inPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const inR = (x, z, r, m = 0) => x >= r[0][0] - m && x <= r[1][0] + m && z >= r[0][1] - m && z <= r[1][1] + m;
// the floor under a walker on the site at the level the party is on, or null where the site has no floor
function siteFloor(x, z) {
  const s = site; if (!s || !s.built) return null; const lx = x - s.at[0], lz = z - s.at[1];
  if (s.cur === 0) { if (inR(lx, lz, s.deck)) return DECK_Y; if (inPoly(lx, lz, s.ground)) return ISLAND_Y; return null; }
  if (s.cur === 1) return inR(lx, lz, s.dry) ? s.levels[1].y : null;
  if (s.cur === 2) return inR(lx, lz, s.steps) ? s.stepY : inR(lx, lz, s.brew) ? s.brewY : null;
  if (s.cur === 3) return Math.hypot(lx - s.tower.at[0], lz - s.tower.at[1]) < s.tower.r - 0.4 ? s.tower.lamp_y : null;
  return null;
}
// the old spur: awash along the zone sheet's line, two stretches knee-deep, rising onto the road and onto the landing
function spurAt(x, z) {
  const s = site; if (!s) return null; const P = s.spur.pts; let best = 1e9, at = 0, run = 0;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L))), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best) { best = d; at = run + t * L; } run += L; }
  if (best > 2.3) return null; const f = at / run;
  if (at < 14) return 0.22 + (WATER_Y + 0.04 - 0.22) * (at / 14);
  if (run - at < 12) return DECK_Y + (WATER_Y + 0.04 - DECK_Y) * ((run - at) / 12);
  for (const [a, b] of s.spur.knee) if (f > a && f < b) return WATER_Y - 0.42;
  return WATER_Y + 0.04;
}
function buildSite(S, zoneData) {
  const s = site = { ...S, cur: 0, built: false, rooms: {}, lights: [], cut: [], people: [] }, [ox, oz] = s.at, L0 = s.levels[0], L1 = s.levels[1]; const leanR = makeRng(14113);
  s.deck = L0.areas.find((a) => a.k === 'deck').rect; s.dry = L1.areas.find((a) => a.k === 'room').rect; s.brew = L1.areas.find((a) => a.k === 'water').rect;
  const sd = L1.stairs[1].rect; s.steps = [[sd[0][0], s.dry[1][1] - 0.2], [sd[1][0], s.brew[0][1] + 1.6]]; s.stepY = L1.y - 1.4; s.brewY = L1.deeper.y; s.upStair = L1.stairs[0].rect; s.downStair = L0.stairs[0].rect;
  for (const a of [...L0.areas, ...L1.areas]) if (a.room && zoneData.sheets.get(a.room)) s.rooms[a.room] = zoneData.sheets.get(a.room);
  const top = new THREE.Group(), low = new THREE.Group(), lamp = new THREE.Group(); top.position.set(ox, 0, oz); low.position.set(ox, 0, oz); lamp.position.set(ox, 0, oz); root.add(top, low, lamp); s.top = top; s.low = low; s.lampG = lamp; low.visible = false;
  let q = 61; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const M = (cv, rx, ry, color) => new THREE.MeshLambertMaterial({ map: tex(cv, rx, ry), color: color || 0xffffff });
  const stoneCv = gritTile(), stoneM = M(stoneCv, 1, 1, 0xa39e94), woodM = M(woodTile(), 1, 1, 0x6e5a48), dark = new THREE.MeshLambertMaterial({ color: 0x1c1a19 }), iron = ironMat(0x2e2c2b);
  const box = (G, w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
  // a run of wall: straight, with its doors cut through; a ruin's top ragged; every piece low enough to drop to the
  // sill when the party is behind it
  const wall = (G, a, b, thick, y0, h, k, o = {}) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz), ux = dx / Lw, uz = dz / Lw; if (Lw < 0.05) return;
    const gaps = []; for (const d of o.doors || []) { const al = (d.at[0] - a[0]) * ux + (d.at[1] - a[1]) * uz, off = Math.abs((d.at[0] - a[0]) * uz - (d.at[1] - a[1]) * ux); if (off < 0.2 && al > 0 && al < Lw) gaps.push([al - d.w / 2, al + d.w / 2, d]); }
    for (const g of o.gaps || []) gaps.push(g); gaps.sort((p, r) => p[0] - r[0]);
    const runs = []; let t = 0; for (const [g0, g1] of gaps) { if (g0 > t) runs.push([t, g0]); t = Math.max(t, g1); } if (t < Lw) runs.push([t, Lw]);
    const mat = o.mat || stoneM;
    const lean0 = o.ragged ? (1.2 + leanR() * 2.2) * (leanR() < 0.5 ? -1 : 1) : 0;      /* shortfall 8: a run of ruin leans as one, each piece a little its own way */
    for (const [f0, f1] of runs) { let c = f0; while (c < f1 - 0.01) { const c0 = c, c1 = o.ragged ? Math.min(f1, c + 0.5 + rnd() * 1.0) : Math.min(f1, c + 2.4), hh = o.ragged ? o.ragged[0] + rnd() * (o.ragged[1] - o.ragged[0]) : h, l = c1 - c, mx = a[0] + ux * (c + c1) / 2, mz = a[1] + uz * (c + c1) / 2;
        const p = box(G, l + 0.01, hh, thick, o.ragged ? mat : M(stoneCv, Math.max(1, l / 2), Math.max(1, hh / 2), o.tint || 0xa39e94), mx, y0 + hh / 2, mz, -Math.atan2(uz, ux)); s.cut.push({ o: p, h: hh, y0, mx, mz, k }); c = c1;
        if (o.ragged && !OLDLEAN && !k && hh >= 1.2 && !gaps.some(([g0, g1]) => (c0 + c1) / 2 > g0 - 2 - l / 2 && (c0 + c1) / 2 < g1 + 2 + l / 2) && !(s.spur && s.spur.pts.some((q, i) => i && segD(ox + mx, oz + mz, s.spur.pts[i - 1], q) < 3)) && !(R && R.routes.some((r) => r.pts.some((q, i) => i && segD(ox + mx, oz + mz, r.pts[i - 1], q) < 3)))) { leanPiece(p, -uz, ux, hh, lean0 + (leanR() - 0.5) * 0.6); state.leaning = (state.leaning || 0) + 1; } }      /* shortfall 8: the ruin's pieces lean, as on the land (the Drowned Lantern stages no beat) */
      solid.push({ ax: ox + a[0] + ux * f0, az: oz + a[1] + uz * f0, bx: ox + a[0] + ux * f1, bz: oz + a[1] + uz * f1, r: thick / 2, k, b: s }); }
    if (o.lintel) for (const [g0, g1] of gaps) { if (g1 - g0 > 2.6 && o.lintel === 'small') continue; const mx = a[0] + ux * (g0 + g1) / 2, mz = a[1] + uz * (g0 + g1) / 2, p = box(G, g1 - g0, h - 2.3, thick + 0.04, mat, mx, y0 + 2.3 + (h - 2.3) / 2, mz, -Math.atan2(uz, ux)); s.cut.push({ o: p, h: h - 2.3, y0: y0 + 2.3, mx, mz, k, high: true }); }
  };
  // the island: its ground outline raised out of the mere, trodden ash on mud, the shore broken down into the water
  { const P = s.ground, sh = new THREE.Shape(P.map((p) => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ExtrudeGeometry(sh, { depth: ISLAND_Y - WATER_Y + 1.6, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 2.2, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2); g.translate(0, ISLAND_Y - (ISLAND_Y - WATER_Y + 1.6) - 1.2, 0); const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 6, pos.getZ(i) / 6);
    const isl = new THREE.Mesh(g, M(gritTile(), 1, 1, 0x6f675b)); top.add(isl); s.island = isl;
    for (let i = 0; i < 60; i++) { const a = P[i % P.length], b = P[(i + 1) % P.length], t = rnd(), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + rnd() * 0.4), stoneM); st.position.set(x + (rnd() - 0.5) * 2, WATER_Y + 0.1 + rnd() * 0.5, z + (rnd() - 0.5) * 2); st.rotation.set(rnd() * 3, rnd() * 3, 0); top.add(st); } }
  // the spur: the old road bed coming in awash, its stones showing where it is shallow; drawn in the country's frame
  { const P = site.spur.pts, pts = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let k = i === 1 ? 0 : 1; k <= n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    const bed = M(tile('road', 256), 1, 1, 0x5a5650); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, y = spurAt(mx, mz); if (y < WATER_Y - 0.2) continue; const o = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.05), bed); o.position.set(mx, y - 0.15, mz); o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); root.add(o); if (rnd() < 0.35) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + rnd() * 0.15), stoneM); st.position.set(mx + (rnd() - 0.5) * 3.4, y + 0.05, mz + (rnd() - 0.5) * 1.5); root.add(st); } } }
  // the landing: a timber deck on posts over the water, the band's boat moored below it
  { const [[ax, az], [cx, cz]] = s.deck, w = cx - ax, d = cz - az; for (let i = 0; i < Math.round(w / 0.3); i++) box(top, 0.28, 0.08, d, M(woodTile(), 1, 3, 0x5e4c3c), ax + 0.15 + i * 0.3, DECK_Y - 0.04, az + d / 2);
    for (let x = ax + 0.4; x < cx; x += 2.4) for (const z of [az + 0.3, cz - 0.3]) box(top, 0.22, DECK_Y - WATER_Y + 1.2, 0.22, dark, x, (DECK_Y + WATER_Y - 1.2) / 2, z);
    const bt = L0.marks.find((m) => m.t === 'boat'); if (bt) { const [bx, bz] = bt.at, hull = box(top, 1.3, 0.45, 4.2, M(woodTile(), 1, 2, 0x4a3a2c), bx, WATER_Y + 0.12, bz, 0.4); for (const o of [-1.2, 0, 1.2]) box(top, 1.2, 0.06, 0.18, woodM, bx + Math.sin(0.4) * o, WATER_Y + 0.38, bz + Math.cos(0.4) * o, 0.4); box(top, 0.06, 0.06, 3.4, woodM, bx + 0.6, WATER_Y + 0.42, bz - 0.4, 0.6); hull.rotation.z = 0.03; } }
  const doors0 = L0.doors;
  // the yard and the stables: roofless, the walls broken down to the height of a man or less, three stalls along the north wall
  { const a = L0.areas.find((x) => x.room && /-2$/.test(x.room)), [[x0, z0], [x1, z1]] = a.rect, rr = [0.7, 2.2];
    wall(top, [x0, z0], [x1, z0], 0.6, ISLAND_Y, 2, 0, { ragged: rr }); wall(top, [x1, z0], [x1, z1], 0.6, ISLAND_Y, 2, 0, { ragged: rr, gaps: [[10.2, 14.4]] });
    wall(top, [x1, z1], [x0, z1], 0.6, ISLAND_Y, 2, 0, { ragged: [0.4, 1.2] }); wall(top, [x0, z1], [x0, z0], 0.6, ISLAND_Y, 2, 0, { ragged: rr, gaps: [[18.0, 22.6]] });
    const n = a.cells || 3; for (let i = 1; i < n; i++) wall(top, [x0 + (x1 - x0) * i / n, z0], [x0 + (x1 - x0) * i / n, z0 + 8], 0.35, ISLAND_Y, 1.6, 0, { ragged: [0.9, 1.6], mat: woodM });
    for (const m of L0.marks.filter((x) => x.t === 'cart')) { const [px, pz] = m.at; box(top, 1.0, 0.42, 1.6, woodM, px, ISLAND_Y + 0.6, pz, 0.2); for (const sx of [-0.56, 0.56]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 12), woodM); wh.rotation.z = Math.PI / 2; wh.position.set(px + sx, ISLAND_Y + 0.38, pz + 0.1); top.add(wh); } box(top, 0.06, 0.06, 1.8, woodM, px - 0.3, ISLAND_Y + 0.75, pz + 1.4, 0.2); box(top, 0.06, 0.06, 1.8, woodM, px + 0.3, ISLAND_Y + 0.75, pz + 1.4, 0.2); solid.push({ ax: ox + px, az: oz + pz - 0.5, bx: ox + px, bz: oz + pz + 0.5, r: 0.6, k: 0, b: s }); }
    for (let i = 0; i < 14; i++) { const st = box(top, 0.4 + rnd() * 0.3, 0.2, 0.3, stoneM, x0 + 1 + rnd() * (x1 - x0 - 2), ISLAND_Y + 0.08, z0 + 1 + rnd() * (z1 - z0 - 2), rnd() * 3); st.rotation.z = (rnd() - 0.5) * 0.4; } }
  // the taproom: the only roofed room above ground; grey stone built for the coach trade, the bar across it, the
  // tally wall behind, the fire, and the back room behind a door that shuts. The tower takes its north-east corner.
  const tw = s.tower, inTower = (x, z, m = 0) => Math.hypot(x - tw.at[0], z - tw.at[1]) < tw.r + m;
  { const a = L0.areas.find((x) => x.room && /-3$/.test(x.room)), [[x0, z0], [x1, z1]] = a.rect, H = 3.6; s.tap = a.rect;
    for (const w of L0.walls) for (let i = 1; i < w.pts.length; i++) { let A = w.pts[i - 1], B = w.pts[i]; const clip = (P, Q) => { for (let t = 0; t <= 1; t += 0.02) { const x = P[0] + (Q[0] - P[0]) * t, z = P[1] + (Q[1] - P[1]) * t; if (inTower(x, z, 0.3)) return [x, z]; } return Q; };      // the tower stands in the corner: the walls stop at its round
      if (inTower(A[0], A[1], 0.3)) { const r = clip(B, A); A = r; } if (inTower(B[0], B[1], 0.3)) B = clip(A, B); wall(top, A, B, w.thick, ISLAND_Y, H, 0, { doors: doors0, lintel: true }); }
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M(tile('road', 256), (x1 - x0) / 2.6, (z1 - z0) / 2.6, 0x8f897f)); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, ISLAND_Y + 0.02, (z0 + z1) / 2); top.add(fl);
    // the roof: dark plank under ash, ridged along the long side, lifted away while the party is inside
    const roof = new THREE.Group(), ex = (x1 - x0) / 2 + 0.6, eb = (z1 - z0) / 2 + 0.6, rise = 2.4, sl = Math.hypot(eb, rise), pm = M(woodTile(), ex / 0.8, sl / 0.8, 0x6d6862); pm.side = THREE.DoubleSide;
    for (const sg of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(ex * 2, sl), pm); m.position.set(0, ISLAND_Y + H + rise / 2, sg * eb / 2); m.rotation.x = -sg * Math.atan2(eb, rise); roof.add(m); }
    roof.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); top.add(roof); s.roof = roof;
    const bar = L0.marks.find((m) => m.t === 'table' && m.rect); if (bar) { const [[bx0, bz0], [bx1, bz1]] = bar.rect; box(top, bx1 - bx0, 1.05, bz1 - bz0, new THREE.MeshLambertMaterial({ color: 0x4a3628 }), (bx0 + bx1) / 2, ISLAND_Y + 0.52, (bz0 + bz1) / 2); box(top, bx1 - bx0 + 0.3, 0.07, bz1 - bz0 + 0.2, new THREE.MeshLambertMaterial({ color: 0x7a6248 }), (bx0 + bx1) / 2, ISLAND_Y + 1.08, (bz0 + bz1) / 2); solid.push({ ax: ox + (bx0 + bx1) / 2, az: oz + bz0, bx: ox + (bx0 + bx1) / 2, bz: oz + bz1, r: (bx1 - bx0) / 2 + 0.1, k: 0, b: s }); s.bar = bar.rect;
      for (let i = 0; i < 5; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 6), new THREE.MeshLambertMaterial({ color: 0x8a6a4a })); cup.position.set((bx0 + bx1) / 2, ISLAND_Y + 1.17, bz0 + 1 + i * 2.3); top.add(cup); } }
    // the tally wall: thousands of notches, every share the band has given
    const tl = L0.marks.find((m) => m.t === 'board'); if (tl) { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#4b4339'; x.fillRect(0, 0, 256, 96); let r2 = 5; const R2 = () => (r2 = (r2 * 16807) % 2147483647) / 2147483647; for (let row = 0; row < 11; row++) for (let i = 0; i < 64; i++) { const px = 3 + i * 4 + (row % 2), py = 4 + row * 8; x.fillStyle = R2() < 0.12 ? '#2a241e' : '#c9bfae'; x.fillRect(px, py, 1, 5); if (i % 5 === 4) { x.fillStyle = '#d8cfbe'; x.fillRect(px - 16, py + 2, 18, 1); } }
      const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshLambertMaterial({ map: tex(c) })); p.position.set(tl.at[0] - 1.5, ISLAND_Y + 1.7, z0 + 0.5); top.add(p); }
    const fi = L0.marks.find((m) => m.t === 'fire'); if (fi) { const [fx, fz] = fi.at; for (let i = 0; i < 9; i++) box(top, 0.26, 0.18, 0.22, stoneM, fx + Math.cos(i * 0.7) * 0.55, ISLAND_Y + 0.09, fz + Math.sin(i * 0.7) * 0.45, i * 0.7);
      const fire = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 6), new THREE.MeshBasicMaterial({ color: 0xffa23c, transparent: true, opacity: 0.85 })); fire.position.set(fx, ISLAND_Y + 0.35, fz); top.add(fire); const l = new THREE.PointLight(0xff8a40, 26, 12, 1.4); l.position.set(fx, ISLAND_Y + 1.3, fz + 0.4); top.add(l); s.lights.push({ l, fire, base: 26 }); solid.push({ ax: ox + fx, az: oz + fz, bx: ox + fx, bz: oz + fz, r: 0.5, k: 0, b: s }); litFires.push([ox + fx, oz + fz]); }
    for (const [tx, tz] of [[8.5, -14.5], [8.5, -10], [21.5, -13.5]]) { box(top, 2.2, 0.07, 0.8, woodM, tx, ISLAND_Y + 0.76, tz); for (const o of [-0.95, 0.95]) box(top, 0.08, 0.74, 0.7, woodM, tx + o, ISLAND_Y + 0.37, tz); for (const o of [-0.7, 0.7]) box(top, 2.0, 0.06, 0.28, woodM, tx, ISLAND_Y + 0.44, tz + o); solid.push({ ax: ox + tx - 1, az: oz + tz, bx: ox + tx + 1, bz: oz + tz, r: 0.8, k: 0, b: s }); }
    const bd = doors0.find((d) => d.along === 'x' && d.w < 2); if (bd) { const leaf = box(top, 0.06, 2.1, bd.w * 0.95, M(woodTile(), 1, 2, 0x4e3f33), bd.at[0] - bd.w / 2 + 0.05, ISLAND_Y + 1.05, bd.at[1] + bd.w * 0.47); leaf.rotation.y = 0.15; } }
  // the upper floors: the rooms over the coaching range, their roof long gone, open to the sky; the stair down to the cellars
  { const a = L0.areas.find((x) => x.room && /-4$/.test(x.room)), [[x0, z0], [x1, z1]] = a.rect; s.upper = a.rect;
    wall(top, [x1, z0], [x1, z1], 0.7, ISLAND_Y, 5, 0, { ragged: [2.4, 6.5] }); wall(top, [x1, z1], [x0, z1], 0.7, ISLAND_Y, 5, 0, { ragged: [1.2, 5.5] }); wall(top, [x0, z1], [x0, z0], 0.7, ISLAND_Y, 5, 0, { ragged: [2.2, 6.5], gaps: [[6, 9.5]] });
    wall(top, [(x0 + x1) / 2, z0 + 0.4], [(x0 + x1) / 2, z1 - 6], 0.4, ISLAND_Y, 3, 0, { ragged: [0.6, 3.2] });
    for (let i = 0; i < 6; i++) { const bm = box(top, 0.22, 0.22, 4 + rnd() * 3, woodM, x0 + 2 + rnd() * (x1 - x0 - 4), ISLAND_Y + 0.15, z0 + 3 + rnd() * (z1 - z0 - 6), rnd() * 3); bm.rotation.z = (rnd() - 0.5) * 0.3; }
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M(rubbleTile(), (x1 - x0) / 4, (z1 - z0) / 4, 0x8c867c)); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, ISLAND_Y + 0.02, (z0 + z1) / 2); top.add(fl);
    const [[sx0, sz0], [sx1, sz1]] = s.downStair, hole = new THREE.Mesh(new THREE.PlaneGeometry(sx1 - sx0 - 1, sz1 - sz0 - 1), new THREE.MeshBasicMaterial({ color: 0x07070a })); hole.rotation.x = -Math.PI / 2; hole.position.set((sx0 + sx1) / 2, ISLAND_Y + 0.04, (sz0 + sz1) / 2); top.add(hole);
    for (let i = 0; i < 8; i++) { const c = new THREE.Color(0x46423d).multiplyScalar(Math.pow(1 - i / 8, 1.6)); box(top, sx1 - sx0 - 1.3 - i * 0.06, 0.04, (sz1 - sz0 - 1) / 8 - 0.06, new THREE.MeshLambertMaterial({ color: c }), (sx0 + sx1) / 2, ISLAND_Y + 0.06, sz0 + 0.5 + (i + 0.5) * (sz1 - sz0 - 1) / 8); }      // the steps going down into the dark
    for (const [px, pz] of [[sx0, sz0], [sx1, sz0], [sx0, sz1], [sx1, sz1]]) box(top, 0.3, 0.7, 0.3, stoneM, px, ISLAND_Y + 0.35, pz); }
  // the lantern tower: round, at the corner; a door into the taproom, the spiral stair up the inside of the wall, and
  // the lamp-room at the top in its glass, still whole. The band lights it every night; it is seen across the east fen.
  { const [tx, tz] = tw.at, R = tw.r, H = tw.lamp_y, n = 22, ang = Math.atan2(s.tap[1][1] - tz, s.tap[0][0] - tx), dA = 1.4 / R;
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2, dd = Math.atan2(Math.sin(am - ang), Math.cos(am - ang)); const A = [tx + Math.cos(a0) * R, tz + Math.sin(a0) * R], B = [tx + Math.cos(a1) * R, tz + Math.sin(a1) * R];
      if (Math.abs(dd) < dA) { const p = box(top, Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.02, H - 2.3, 0.9, stoneM, (A[0] + B[0]) / 2, ISLAND_Y + 2.3 + (H - 2.3) / 2, (A[1] + B[1]) / 2, -Math.atan2(B[1] - A[1], B[0] - A[0])); s.cut.push({ o: p, h: H - 2.3, y0: ISLAND_Y + 2.3, mx: (A[0] + B[0]) / 2, mz: (A[1] + B[1]) / 2, k: 0, high: true, tower: true }); continue; }      // the door
      wall(top, A, B, 0.9, ISLAND_Y, H, 0); s.cut[s.cut.length - 1].tower = true; }
    s.towerDoor = [tx + Math.cos(ang) * (R - 1.4), tz + Math.sin(ang) * (R - 1.4)];
    for (let i = 0; i < 40; i++) { const a = ang + Math.PI * 0.35 + i * 0.27, y = ISLAND_Y + (i + 0.5) * (H - ISLAND_Y) / 40; box(top, 1.3, 0.14, 0.5, M(stoneCv, 1, 0.4, 0x9a968f), tx + Math.cos(a) * (R - 1.25), y, tz + Math.sin(a) * (R - 1.25), -a); }
    box(top, 0.5, H, 0.5, stoneM, tx, ISLAND_Y + H / 2, tz);
    // the lamp-room: a stone floor, an iron frame, the glass, and the lamp
    const lf = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.3, 24), stoneM); lf.position.set(tx, H - 0.15, tz); lamp.add(lf);
    const glass = new THREE.MeshLambertMaterial({ color: 0xd8c690, transparent: true, opacity: 0.28, emissive: 0x6a5020, side: THREE.DoubleSide });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(lamp, 0.1, 2.6, 0.1, iron, tx + Math.cos(a) * (R - 0.3), H + 1.3, tz + Math.sin(a) * (R - 0.3)); const pa = a + Math.PI / 12, p = new THREE.Mesh(new THREE.PlaneGeometry(2 * (R - 0.3) * Math.sin(Math.PI / 12), 2.4), glass); p.position.set(tx + Math.cos(pa) * (R - 0.32) * Math.cos(Math.PI / 12), H + 1.3, tz + Math.sin(pa) * (R - 0.32) * Math.cos(Math.PI / 12)); p.rotation.y = -pa + Math.PI / 2; lamp.add(p);
      solid.push({ ax: ox + tx + Math.cos(a) * (R - 0.3), az: oz + tz + Math.sin(a) * (R - 0.3), bx: ox + tx + Math.cos(a + Math.PI / 6) * (R - 0.3), bz: oz + tz + Math.sin(a + Math.PI / 6) * (R - 0.3), r: 0.12, k: 3, b: s }); }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(R + 0.3, 2.2, 24), M(woodTile(), 4, 1, 0x3c3a38)); cap.position.set(tx, H + 2.6 + 1.1, tz); lamp.add(cap); s.cap = cap;
    const lampM = new THREE.MeshBasicMaterial({ color: 0xffd889 }), lb = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 1.1, 12), lampM); lb.position.set(tx, H + 0.9, tz); lamp.add(lb); box(lamp, 1.6, 0.4, 1.6, iron, tx, H + 0.2, tz);
    solid.push({ ax: ox + tx, az: oz + tz, bx: ox + tx, bz: oz + tz, r: 0.9, k: 3, b: s });
    const l = new THREE.PointLight(0xffc870, 70, 70, 1.3); l.position.set(tx, H + 1.4, tz); lamp.add(l); s.lampLight = l;
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; { const x = gc.getContext('2d'), gr = x.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,235,180,1)'); gr.addColorStop(0.25, 'rgba(255,200,110,0.55)'); gr.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(9, 9, 1); sp.position.set(tx, H + 1.2, tz); lamp.add(sp); s.glow = sp; }
  // the dry cellars: four stone-vaulted bays; the Watch's salt, the Watchhouse's rope and the healer's needles, where
  // the band sleeps. Below them, by steps through both walls, the brew-cellar: black water, waist-deep, and eels.
  { const y = L1.y, [[x0, z0], [x1, z1]] = s.dry, H = 2.6, gapX = [s.steps[0][0], s.steps[1][0]];
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M(tile('road', 256), (x1 - x0) / 2.6, (z1 - z0) / 2.6, 0x8a847a)); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, y + 0.02, (z0 + z1) / 2); low.add(fl);
    wall(low, [x0, z0], [x1, z0], 0.9, y, H, 1); wall(low, [x1, z0], [x1, z1], 0.9, y, H, 1); wall(low, [x0, z1], [x0, z0], 0.9, y, H, 1);
    wall(low, [x0, z1], [x1, z1], 0.9, y, H, 1, { gaps: [[gapX[0] - x0, gapX[1] - x0]] });
    const n = L1.areas.find((a) => a.k === 'room').cells || 4; for (let i = 1; i < n; i++) { const xv = x0 + (x1 - x0) * i / n; for (const [za, zb] of [[z0, z0 + 2], [z1 - 2, z1]]) box(low, 0.8, H, zb - za, stoneM, xv, y + H / 2, (za + zb) / 2); const arch = new THREE.Mesh(new THREE.TorusGeometry((z1 - z0) / 2 - 1.6, 0.35, 6, 16, Math.PI), stoneM); arch.rotation.y = Math.PI / 2; arch.position.set(xv, y + H - 0.6, (z0 + z1) / 2); arch.scale.y = 0.35; low.add(arch); solid.push({ ax: ox + xv, az: oz + z0, bx: ox + xv, bz: oz + z0 + 2, r: 0.4, k: 1, b: s }, { ax: ox + xv, az: oz + z1 - 2, bx: ox + xv, bz: oz + z1, r: 0.4, k: 1, b: s }); }
    for (const m of L1.marks) { const [mx, mz] = m.at || [0, 0];
      if (m.t === 'loot' && /salt/.test(m.label || '')) { for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.75, 10), M(woodTile(), 1, 1, 0x7a6048)); b.position.set(mx - 0.9 + (i % 3) * 0.7, y + 0.38, mz - 0.4 + Math.floor(i / 3) * 0.7); low.add(b); } for (let i = 0; i < 3; i++) box(low, 0.5, 0.3, 0.4, new THREE.MeshLambertMaterial({ color: 0xd9d4c8 }), mx + 1.3, y + 0.15 + i * 0.3, mz + 0.2, i * 0.4); solid.push({ ax: ox + mx - 1, az: oz + mz, bx: ox + mx + 1.4, bz: oz + mz, r: 0.6, k: 1, b: s }); }
      else if (m.t === 'loot') { for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 6, 12), new THREE.MeshLambertMaterial({ color: 0x8b7a55 })); t.rotation.x = Math.PI / 2; t.position.set(mx - 0.6 + i * 0.4, y + 0.08 + (i % 2) * 0.16, mz); low.add(t); } box(low, 0.45, 0.2, 0.3, woodM, mx + 1.0, y + 0.1, mz + 0.4); }
      else if (m.t === 'bed') { box(low, 0.8, 0.12, 1.9, new THREE.MeshLambertMaterial({ color: 0x4a3d30 }), mx, y + 0.08, mz); box(low, 0.75, 0.1, 1.0, new THREE.MeshLambertMaterial({ color: 0x6d6255 }), mx, y + 0.18, mz + 0.3); }
      else if (m.t === 'nest') { for (let i = 0; i < 18; i++) box(low, 0.2 + rnd() * 0.3, 0.06, 0.15 + rnd() * 0.25, new THREE.MeshLambertMaterial({ color: [0x3f372c, 0x5a4b3a, 0x2c2621, 0xbfb7a6][i % 4] }), mx + (rnd() - 0.5) * 1.6, s.brewY + 0.95, mz + (rnd() - 0.5) * 1.0, rnd() * 3); } }
    for (const [lx, lz] of [[x0 + 6, z0 + 1.2], [x1 - 14, z1 - 1.2]]) { const l = new THREE.PointLight(0xffa860, 9, 13, 1.5); l.position.set(lx, y + 1.9, lz); low.add(l); const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffc070 })); f.position.copy(l.position); low.add(f); }
    // the stair up, and the steps down to the brew-cellar
    const [[ux0, uz0], [ux1, uz1]] = s.upStair; for (let i = 0; i < 8; i++) box(low, ux1 - ux0 - 0.6, 0.2, (uz1 - uz0) / 8, stoneM, (ux0 + ux1) / 2, y + 0.1 + i * 0.4, uz1 - (i + 0.5) * (uz1 - uz0) / 8);
    const [[bx0, bz0], [bx1, bz1]] = s.brew, by = s.brewY, wy = by + 0.9;
    wall(low, [bx0, bz0], [bx1, bz0], 0.9, by, H + 1.4, 2, { gaps: [[gapX[0] - bx0, gapX[1] - bx0]] }); wall(low, [bx1, bz0], [bx1, bz1], 0.9, by, H, 2); wall(low, [bx1, bz1], [bx0, bz1], 0.9, by, H, 2); wall(low, [bx0, bz1], [bx0, bz0], 0.9, by, H, 2);
    for (let i = 0; i < 7; i++) box(low, gapX[1] - gapX[0] - 0.2, 0.2, 0.6, stoneM, (gapX[0] + gapX[1]) / 2, y - 0.1 - i * (y - wy) / -7 * -1, z1 + 0.2 + i * 0.6);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(bx1 - bx0, bz1 - bz0 - 0.6), new THREE.MeshLambertMaterial({ color: 0x07090a, emissive: 0x050607 })); water.rotation.x = -Math.PI / 2; water.position.set((bx0 + bx1) / 2, wy, (bz0 + bz1) / 2 + 0.3); low.add(water); s.brewWater = water;
    const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(gapX[1] - gapX[0], s.steps[1][1] - bz0), M(tile('road', 256), 2, 2, 0x7e786e)); fl2.rotation.x = -Math.PI / 2; fl2.position.set((gapX[0] + gapX[1]) / 2, s.stepY + 0.02, (bz0 + s.steps[1][1]) / 2); low.add(fl2);
    const l = new THREE.PointLight(0x9fb0b8, 4, 16, 1.6); l.position.set((bx0 + bx1) / 2, by + 3, (bz0 + bz1) / 2); low.add(l);
    solid.push({ ax: ox + gapX[0] - 0.4, az: oz + s.steps[1][1] + 0.25, bx: ox + gapX[1] + 0.4, bz: oz + s.steps[1][1] + 0.25, r: 0.25, k: 2, b: s }); }      // the water's edge at the foot of the steps: do not wade
  // the band, when it is home: the Doleman at the bar, the rest in the room round the fire, lookouts on the landing and the upper floors
  { const fi = (L0.marks.find((m) => m.t === 'fire') || { at: [8.5, -4.5] }).at, spots = { bar: [[s.bar ? s.bar[1][0] + 0.9 : 17, -10.5]], room: [[fi[0] + 1.8, fi[1] - 0.6], [fi[0] - 1.6, fi[1] - 0.9], [fi[0] + 0.6, fi[1] - 2.0], [fi[0] + 2.4, fi[1] - 2.2], [fi[0] - 0.8, fi[1] - 2.6]], landing: [[s.deck[0][0] + 6, -1.5]], 'upper floors': [[s.upper[0][0] + 4, s.upper[0][1] + 15], [s.upper[1][0] - 4, s.upper[0][1] + 3]] }, used = {};
    for (const [room, sh] of Object.entries(s.rooms)) for (const w of sh.who || []) { const where = (w.where || '').replace(/^the /, ''), list = spots[where]; if (!list) continue; const names = /^Wynn Carrow and Cuddy/.test(w.who) ? ['Wynn Carrow', 'Cuddy'] : /lookout/.test(w.who) ? list.map((_, i) => 'a lookout' + i) : [w.who.split(/,| who /)[0].trim()];
      for (const nm of names) { const i = used[where] = (used[where] || 0), p = list[i % list.length]; used[where] = i + 1; const f = new Fig('folk-e', ox + p[0], oz + p[1], p[0] < fi[0] ? 1 : -1); f.speed = 0; f.update(0); s.people.push({ fig: f, name: nm.replace(/\d$/, ''), room }); } } }
  lanternMore(s);      /* sitting 112 */
  s.built = true; state.site = { plan: s.plan, people: s.people.map((p) => p.name), cut: s.cut.length };
}
function siteRoomAt(x, z) {
  const s = site; if (!s || !s.built) return null; const lx = x - s.at[0], lz = z - s.at[1], id = (n) => s.plan + '-' + n;
  if (s.cur === 1) return { b: s, id: id(6), inside: true }; if (s.cur === 2) return { b: s, id: id(7), inside: true }; if (s.cur === 3) return { b: s, id: id(5), inside: true };
  if (Math.hypot(lx - s.tower.at[0], lz - s.tower.at[1]) < s.tower.r - 0.5) return { b: s, id: id(5), inside: true };
  for (const a of s.levels[0].areas) if (a.room && a.rect && inR(lx, lz, a.rect)) return { b: s, id: a.room, inside: a.k === 'hall' || a.k === 'ruin' };
  return inPoly(lx, lz, s.ground) ? { b: s, id: null, inside: false } : null;
}
// the site's stairs: down to the cellars and the brew-cellar's steps, up the tower to the lamp-room (E up, Q down)
function siteClimb(dir) {
  const s = site; if (!s || !s.built) return false; const lead = party[0], lx = lead.pos.x - s.at[0], lz = lead.pos.z - s.at[1];
  const go = (to, p, line) => { s.cur = to; const [px, pz] = p; party.forEach((f, i) => { f.pos.set(s.at[0] + px - i * 0.8, 0, s.at[1] + pz + (i % 2) * 0.5); f.to = null; f.update(0); }); trail.length = 0; route = null; camAt.set(s.at[0] + px, 0, s.at[1] + pz); state.room = null; say(line); return true; };
  const mid = (r) => [(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2];
  if (s.cur === 0 && inR(lx, lz, s.downStair, 1.2)) { if (dir > 0) { say('The stair goes down, not up.'); return true; } const m = mid(s.upStair); return go(1, [s.upStair[0][0] - 1.4, m[1]], 'Down to the dry cellars: four stone-vaulted bays.'); }
  if (s.cur === 1 && inR(lx, lz, s.upStair, 2.2)) { if (dir < 0) { say('Q goes down; this stair goes up.'); return true; } const m = mid(s.downStair); return go(0, [s.downStair[0][0] - 1.4, m[1]], 'Up into the upper floors, under the sky.'); }
  if (s.cur === 1 && lz > s.dry[1][1] - 3 && lx > s.steps[0][0] - 1 && lx < s.steps[1][0] + 1) { if (dir > 0) { say('The steps go down.'); return true; } return go(2, [(s.steps[0][0] + s.steps[1][0]) / 2 + 0.8, s.steps[1][1] - 0.9], 'The brew-cellar: black water, waist-deep. Do not wade.'); }
  if (s.cur === 2) { if (dir < 0) { say('The steps end in the water. Do not wade.'); return true; } return go(1, [(s.steps[0][0] + s.steps[1][0]) / 2 + 0.8, s.dry[1][1] - 1.6], 'Back up into the dry cellars.'); }
  if (s.cur === 0 && Math.hypot(lx - s.tower.at[0], lz - s.tower.at[1]) < s.tower.r - 0.4) { if (dir < 0) { say('This is the foot of the tower.'); return true; } return go(3, [s.tower.at[0] - 1.6, s.tower.at[1] + 1.8], 'The lamp-room, in its glass. The lamp is lit; it is seen across the east fen.'); }
  if (s.cur === 3) { if (dir > 0) { say('The stair ends here, at the lamp.'); return true; } return go(0, [s.towerDoor[0], s.towerDoor[1]], 'The foot of the tower.'); }
  return false;
}
// what can be seen: below ground, only the cellars; above, the island; the walls between the camera and the party drop
function siteView(dt) {
  const s = site; if (!s || !s.built) return; const lead = party[0], lx = lead.pos.x - s.at[0], lz = lead.pos.z - s.at[1], under = s.cur === 1 || s.cur === 2;
  const near = Math.hypot(lx, lz) < 140; s.top.visible = !under; s.low.visible = under; frame.noWater = under; frame.water.visible = !under; for (const m of state.surfaceOnly || []) m.visible = !under;
  const rm = siteRoomAt(lead.pos.x, lead.pos.z), inside = !!(rm && rm.inside) && s.cur === 0, inTap = s.cur === 0 && inR(lx, lz, s.tap);
  if (s.roof) s.roof.visible = !inTap;
  const key = (under ? 'u' : inside ? 'i' + Math.round(lx / 2) + ':' + Math.round(lz / 2) : 'o') + s.cur;
  if (key !== s.shown) { s.shown = key;
    for (const c of s.cut) { const low = (inside || under || s.cur === 3) && c.mz > lz - 0.6 && c.mz - lz < 13 && Math.abs(c.mx - lx) < 18 && (c.k === s.cur || (c.k === 2 && s.cur === 1) || (c.k === 1 && s.cur === 2) || (c.tower && s.cur === 3));
      if (c.high) { c.o.visible = !low; continue; } c.o.scale.y = low ? 0.45 / c.h : 1; c.o.position.y = low ? c.y0 + 0.22 : c.y0 + c.h / 2; } }
  for (const q of s.lights) { q.l.intensity = near && !under ? q.base + Math.sin(tNow * 7 + q.base) * 2.5 : 0; q.fire.scale.set(1, 0.85 + Math.sin(tNow * 11) * 0.15, 1); }
  if (s.lampLight) s.lampLight.intensity = under ? 0 : 60 + Math.sin(tNow * 3) * 4; if (s.glow) s.glow.visible = !under; if (s.cap) s.cap.visible = s.cur !== 3;
  if (near) for (const p of s.people) p.fig.update(dt);
  for (const p of s.people) p.fig.mesh.visible = p.fig.shadow.visible = !under;
}

// ---- a land (M1 part six): a plan drawn at the scale of the country, laid on the ground at its place (data/regions/
// <zone>.json lands, from tools/gen_region.js). The plan's ground is dry turf; a cut bank is cut down into the peat with
// its face standing at the back; a pond, a tank or a sink is water too deep to walk; reed is wet ground. Walls are dry
// stone, chest-high and turf-capped (Bellwether's fabric); a ring drawn as a circle is walled round, its gates open; a
// wall drawn along a way is an alley, two walls a man and a sheep apart; a building stands at a house's size in its
// drawn box. New and by rule: every height and thickness, the alley, the hurdle gates of the twelve pens and their
// numbered posts, the hall's open and roofed ends and the door between, the stack's and the hut's shapes, the trough.
let lands = [];
const pending = [];
const PART = 'winter';      // Part One: the winter of S.30
const inA = (a, x, z, m = 0) => a.rect ? inR(x, z, a.rect, m) : a.circle ? Math.hypot(x - a.circle[0], z - a.circle[1]) < a.circle[2] + m : a.poly ? inPoly(x, z, a.poly) : false;
const sizeA = (a) => a.rect ? (a.rect[1][0] - a.rect[0][0]) * (a.rect[1][1] - a.rect[0][1]) : a.circle ? Math.PI * a.circle[2] ** 2 : 1e9;
function landAt(x, z, m = 0) { for (const L of lands) { const lx = x - L.at[0], lz = z - L.at[1], [[x0, z0], [x1, z1]] = L.bounds; if (lx > x0 - m && lx < x1 + m && lz > z0 - m && lz < z1 + m) return { L, lx, lz }; } return null; }
// what the plan's ground is at a point: null where the plan draws nothing; only: that and nothing else
function landFloor(L, lx, lz, x, z) {
  if (L.townF) return inR(lx, lz, L.bounds) ? { y: L.townF(lx, lz, landLift(L)), only: true } : null;      // sitting 128: Brackenreach's own ground (brackenreach.js)
  for (const a of L.areas) { if (!inA(a, lx, lz)) continue;
    if (a.k === 'water') return { y: -1.1, only: true };      // a tank, a pond, a sink: ringed round so nobody walks in (buildLand)
    if (a.k === 'cinder') return { y: -0.95 + noise(x * 4, z * 4) * 0.04, only: true };       // the floor of a cut bank
    if (a.k === 'reed') return { y: -0.35 + noise(x * 2.7, z * 2.7) * 0.2, only: true }; }
  return inR(lx, lz, L.bounds) ? { y: 0.1 + noise(x * 3.1, z * 3.1) * 0.04 } : null;
}
// a land's ground drawn in its own colours: the fabric's green-gold moss, or turf green; the cut floors black peat
function landTint(x, z) { const la = landAt(x, z, 22); if (!la) return null; const { L, lx, lz } = la, [[x0, z0], [x1, z1]] = L.bounds, d = Math.hypot(Math.max(0, x0 - lx, lx - x1), Math.max(0, z0 - lz, lz - z1)), k = Math.max(0, Math.min(1, 1 - d / 22)); if (COUNTRY === 'upland') return upLandTint(L, lx, lz, k);
  let t = /moss/i.test(L.fabric.colours) ? [1.05, 1.13, 0.6] : /turf green/i.test(L.fabric.colours) ? [0.8, 1.1, 0.62] : null;
  for (const a of L.areas) if (inA(a, lx, lz, 1)) { if (a.k === 'cinder') t = [0.55, 0.45, 0.4]; else if (a.k === 'reed') t = null; }
  for (const m of L.marks) if (m.t === 'bell' && m.at && Math.hypot(lx - m.at[0], lz - m.at[1]) < 7 + noise(x * 5, z * 5) * 2) t = [0.82, 0.72, 0.55];      // the worn ground where buyers stood
  return t ? t.map((c) => 1 + (c - 1) * k) : null; }
// ---- lands in the hills (M2 part two): a plan laid on the upland, its floor a plane fitted to the hill under it, each
// building level on its own floor, a gorge cut where the plan draws one
const polySpanZ = (poly, x) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue; const t = (x - a[0]) / (b[0] - a[0]), z = a[1] + (b[1] - a[1]) * t; lo = Math.min(lo, z); hi = Math.max(hi, z); } return lo < hi ? [lo, hi] : null; };
function upLandPlane(L) { if (L.damLand) { L.pl = null; L.flat = L.areas.filter((a) => /^(room|hall)$/.test(a.k) && a.rect).map((a) => ({ ...a, y: dam.crest + 0.12 })); return; }
  let n = 0, sx = 0, sz = 0, sy = 0, sxx = 0, szz = 0, sxz = 0, sxy = 0, szy = 0; const [[x0, z0], [x1, z1]] = L.bounds;
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const x = x0 + (x1 - x0) * i / 8, z = z0 + (z1 - z0) * j / 8, y = upLow(L.at[0] + x, L.at[1] + z); n++; sx += x; sz += z; sy += y; sxx += x * x; szz += z * z; sxz += x * z; sxy += x * y; szy += z * y; }
  const mx = sx / n, mz = sz / n, my = sy / n, cxx = sxx / n - mx * mx, czz = szz / n - mz * mz, cxz = sxz / n - mx * mz, cxy = sxy / n - mx * my, czy = szy / n - mz * my, det = cxx * czz - cxz * cxz || 1;
  const b = (cxy * czz - czy * cxz) / det, c = (czy * cxx - cxy * cxz) / det; L.pl = [my - b * mx - c * mz, b, c];
  const at = (x, z) => L.pl[0] + L.pl[1] * x + L.pl[2] * z + 0.12, mid = (a) => a.rect ? [(a.rect[0][0] + a.rect[1][0]) / 2, (a.rect[0][1] + a.rect[1][1]) / 2] : a.circle;
  L.flat = L.areas.filter((a) => /^(room|hall|ruin|roomc|ruinc)$/.test(a.k) && (a.rect || a.circle)).map((a) => ({ ...a, y: at(...mid(a)) }));      // a building's floor is level
  const water = L.areas.find((a) => a.k === 'water' && a.poly), band = L.areas.find((a) => a.k === 'garden' && a.poly);
  if (water && band) L.gorge = { water: water.poly, band: band.poly, depth: 8.6 };      // the Bent Span's warm gorge (new: its depth, its walls' fall)
  if (L.plan === 'halwen-house') { const bb = (pts) => [[Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1]))], [Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))]]; L.flat = [...L.walls.slice(0, 2).map((w) => { const r = bb(w.pts); return { k: 'room', rect: r, y: at((r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2) }; }), ...L.flat]; }      // each half of the house on one floor
  if (L.plan === 'rooks-stair') rooksPrep(L);
}
function gorgeAt(L, lx, lz) { const b = polySpanZ(L.gorge.band, lx); if (!b || lz < b[0] || lz > b[1]) return null; const w = polySpanZ(L.gorge.water, lx), D = L.gorge.depth;
  if (!w) return null; if (lz >= w[0] && lz <= w[1]) return -D - 0.1 * noise(lx * 9, lz * 9);
  const t = lz < w[0] ? (lz - b[0]) / Math.max(1, w[0] - b[0]) : (b[1] - lz) / Math.max(1, b[1] - w[1]); return -(D - 0.5) * Math.min(1, Math.max(0, t)) ** 0.85 + noise(lx * 3, lz * 3) * 0.3 * t; }
function upLand(x, z, u) { const la = landAt(x, z, 30); if (la && la.L.pit) { const r = rooksLevel(la.L, la.lx, la.lz); if (r === null) return u; if (typeof r === 'number') return la.L.pit.y0 + r; return u * (1 - r.w) + (la.L.pit.y0 + r.rim) * r.w; }
  if (la && la.L.damLand) { for (const a of la.L.flat) if (inA(a, la.lx, la.lz, 0.5)) return a.y; return u; } if (!la || !la.L.pl) return u; const { L, lx, lz } = la, P = L.pl, w = nearWay(x, z), hw = w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2;
  if (w.kind === 'road' && w.d <= hw + 0.3) return u;      // the road keeps its own grade, over a gorge too: a bridge
  const [[x0, z0], [x1, z1]] = L.bounds, d = Math.hypot(Math.max(0, x0 - lx, lx - x1), Math.max(0, z0 - lz, lz - z1)), y = P[0] + P[1] * lx + P[2] * lz + 0.12;
  if (d === 0) { if (L.gorge) { const g = gorgeAt(L, lx, lz); if (g !== null) return y + g; } for (const a of L.flat) if (inA(a, lx, lz, 1)) return a.y; }
  if (w.d <= hw + 0.3) return d === 0 ? y + 0.03 : u;
  const k = d === 0 ? 1 : Math.max(0, Math.min(1, 1 - (d - 4) / 26)), yy = y + noise(x * 3.1, z * 3.1) * 0.05; return yy * k + u * (1 - k); }
let ashCv = null, dryCv = null, twigCv = null;
// a birch's bare crown: fine dark twigs fanning up from the trunk, on two crossed planes (new)
const twigCanvas = () => twigCv || (twigCv = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); let q = 21; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const br = (x, y, a, l, w, d) => { if (d > 5 || l < 3) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = d < 2 ? '#6a5a52' : '#7e6460'; g.lineWidth = Math.max(0.6, w * 0.7); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); for (let i = 0; i < 2 + (d > 2 ? 1 : 0); i++) br(x2, y2, a + (r() - 0.5) * 1.1, l * (0.62 + r() * 0.2), Math.max(0.5, w * 0.65), d + 1); };
  for (let i = 0; i < 5; i++) br(32, 128 - i * 18, -Math.PI / 2 + (i % 2 ? 0.7 : -0.7) * (0.5 + r() * 0.5), 18 + r() * 10, 1.6, 0); return c; })());
const twigCrown = () => { const a = new THREE.PlaneGeometry(3.0, 5); a.translate(0, 3, 0); const b = a.clone(); b.rotateY(Math.PI / 2); const g = new THREE.BufferGeometry(), pa = [...a.attributes.position.array, ...b.attributes.position.array], ua = [...a.attributes.uv.array, ...b.attributes.uv.array], ia = [...a.index.array, ...[...b.index.array].map((v) => v + 4)]; g.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(ua, 2)); g.setIndex(ia); g.computeVertexNormals(); return g; };
const ashlarCanvasOld = () => ashCv || (ashCv = (() => { const ash = document.createElement('canvas'); ash.width = ash.height = 64; const c = ash.getContext('2d'); c.fillStyle = '#56524a'; c.fillRect(0, 0, 64, 64); let q = 9; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 4; row++) { let x = -(row % 2) * 9; while (x < 64) { const w = 12 + rr() * 10, k = 150 + rr() * 40; c.fillStyle = `rgb(${k},${k - 4},${k - 12})`; c.fillRect(x + 1, row * 16 + 1, w - 2, 14); for (let j = 0; j < 14; j++) { c.fillStyle = rr() < 0.5 ? 'rgba(60,58,50,0.25)' : 'rgba(210,206,190,0.2)'; c.fillRect(x + 1 + rr() * (w - 3), row * 16 + 1 + rr() * 13, 1 + rr() * 2, 1); } if (rr() < 0.3) { c.fillStyle = 'rgba(150,160,110,0.35)'; c.fillRect(x + 2 + rr() * 6, row * 16 + 3 + rr() * 6, 3 + rr() * 4, 2 + rr() * 3); } x += w; } } return ash; })());
const drystoneCanvasOld = () => dryCv || (dryCv = (() => { const ds = document.createElement('canvas'); ds.width = 64; ds.height = 64; const c = ds.getContext('2d'); c.fillStyle = '#2c2a26'; c.fillRect(0, 0, 64, 64); let q = 3; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 8; row++) { let x = -rr() * 10; while (x < 64) { const w = 6 + rr() * 11, sh = ['#9c988e', '#8a867c', '#aaa69a', '#7e7a70', '#b4b0a4'][Math.floor(rr() * 5)]; c.fillStyle = sh; c.fillRect(x + 0.7, row * 8 + 0.8, w - 1.2, 6.6); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 0.7, row * 8 + 0.8, w - 1.2, 1.4); x += w; } } return ds; })());
const ashlarCanvas = () => OLDSTONE ? ashlarCanvasOld() : stoneTile('ashlar'), drystoneCanvas = () => OLDSTONE ? drystoneCanvasOld() : stoneTile('dry');      // the stone (sitting 116: stone.js; ?oldstone for the old tiles)
const faceMap = () => OLDSTONE ? null : tex(stoneTile('face'));
const OLDSURF = /[?&]oldsurf\b/.test(location.search), woodTile = () => OLDSURF ? tile('wood', 64) : surfTile('wood');      // wood, slate, thatch, turf, heather, iron and cloth (sitting 117: surface.js; ?oldsurf for the old)
// a material whose map repeats once every `per` metres over a plane w by h, sharing its texture's upload with the material it came from
const perMetre = (m, w, h, per = 1.6) => { if (OLDSURF || !m.map) return m; const c = m.clone(); c.map = m.map.clone(); c.map.repeat.set(Math.max(1, w / per), Math.max(1, h / per)); c.map.needsUpdate = true; return c; };
// iron with its rust, and cloth with its weave: a dark or a coloured material made from either, keeping its colour
const ironMat = (col = 0x2e2c2b, o = {}) => OLDSURF ? new THREE.MeshLambertMaterial({ color: col, ...o }) : new THREE.MeshLambertMaterial({ map: tex(surfTile('iron'), 2, 2), color: new THREE.Color(col).multiplyScalar(255 / 0x2e).getHex(), ...o });
const clothMat = (col, o = {}) => OLDSURF ? new THREE.MeshLambertMaterial({ color: col, ...o }) : new THREE.MeshLambertMaterial({ map: tex(surfTile('cloth'), 2, 2), color: new THREE.Color(col).multiplyScalar(1.1).getHex(), ...o });      // the quoins' and jambs' dressed faces (sitting 116)
const gritTile = () => OLDSTONE ? tile('grit', 128) : stoneTile('coursed'), rubbleTile = () => OLDSTONE ? tile('rubble', 128) : stoneTile('rubble');
// a canvas drawn by a few lines of rule: n flecks of the given colours over a ground colour
const fleck = (size, ground, cols, n, seed, wmax = 3, hmax = 2) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, size, size); let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(r() * size, r() * size, 1 + r() * wmax, 1 + r() * hmax); } return c; };
// how a hill land is tinted: the court's cobbles, a yard of beaten chalk pale with dust, the chalk cut white, the black
// earth of the burning floors, the beds' dark soil, the gorge's green walls (new: every colour)
function upLandTint(L, lx, lz, k) { let t = null;
  for (const a of L.areas) { if (!inA(a, lx, lz, 0.5)) continue;
    if (a.k === 'snow') t = [1.75, 1.75, 1.7]; else if (a.k === 'void') { const r = Math.hypot(lx - a.circle[0], lz - a.circle[1]) / a.circle[2]; t = [0.28 + 0.12 * Math.abs(Math.sin(r * 9)), 0.26 + 0.1 * Math.abs(Math.sin(r * 9)), 0.25 + 0.08 * Math.abs(Math.sin(r * 9))]; }
    else if (a.k === 'garden' && L.gorge && a.poly) t = [0.55, 0.95, 0.5]; else if (a.k === 'garden' && a.rect && !(a.rect[1][0] - a.rect[0][0] > 60)) t = [0.62, 0.52, 0.42]; else if (a.k === 'yard' && L.plan === 'split-kiln') t = [1.5, 1.48, 1.4]; else if (a.k === 'yard') t = [0.92, 0.9, 0.88]; }
  if (L.plan === 'split-kiln') { const kl = L.areas.find((a) => a.k === 'room' && a.circle); if (kl && !t) { const d = Math.hypot(lx - kl.circle[0], lz - kl.circle[1]); if (d < 45) { const f = 1 + 0.5 * (1 - d / 45); t = [f, f, f * 0.98]; } } }      // pale with dust for a hundred paces round the working kiln
  if (L.gorge) { const w = polySpanZ(L.gorge.water, lx); if (w && lz >= w[0] - 1 && lz <= w[1] + 1) t = [0.5, 0.62, 0.55]; }
  if (L.plan === 'coldbarrow') for (const a of L.areas) { if (!inA(a, lx, lz, 0.5)) continue; if (a.k === 'street') t = [1.12, 1.1, 1.06]; else t = [0.84, 0.82, 0.8]; }      // Coldbarrow: the street trodden pale, the yards between its buildings grey (new)
  if (/^site-z1-/.test(L.plan)) for (const a of L.areas) { if (!inA(a, lx, lz, 0.5)) continue;      // Z1's small sites: the peat cut black, the slag fan grey, the ash pale, the warm strip green (new: every colour)
    if (a.k === 'cinder') t = [0.3, 0.26, 0.23]; else if (a.k === 'heap' && a.poly) t = [1.3, 1.29, 1.26]; else if (a.k === 'heap' && L.plan === 'site-z1-27') t = [1.2, 1.18, 1.14]; else if (a.k === 'heap') t = [0.55, 0.45, 0.38];
    else if (a.k === 'garden') t = [0.8, 1.28, 0.72]; else if (a.k === 'rock') t = [0.62, 0.62, 0.64]; else if (a.k === 'pit' && a.poly) t = [1.05, 1.02, 0.96]; else if (a.k === 'deck') t = [0.86, 0.86, 0.88]; else if (a.k === 'ruin') t = [0.88, 0.86, 0.82]; }
  return t ? t.map((c) => 1 + (c - 1) * k) : null; }
// Z1, the highland edge (M3 part two): the small sites, each drawn from its own sheet (design/floor-plans/data/detail.js) at
// its place. Everything the sheets give is kept as written; every size, count and colour the sheets do not give is new.
function buildZ1Site(L, K) {
  const { box, drywall, blockAt, wallSolid, gapsOn, smokeAt, H, mat, rnd, G, dryM, woodM, dark, iron, turfM, boneM, zoneData } = K, P = L.plan;
  const A = (k) => L.areas.filter((a) => a.k === k), M = (t) => L.marks.filter((m) => m.t === t);
  const lam = (color) => new THREE.MeshLambertMaterial({ color });
  const rockM = mat(fleck(32, '#2e2c2a', ['#24221f', '#3a3734', '#1c1a18', '#46413c'], 260, 41, 3, 2)), slagM = mat(fleck(32, '#7c7a76', ['#8e8c86', '#6a6864', '#a4a29c', '#5c5a56'], 240, 43, 2, 2));
  const peatM = mat(fleck(32, '#1e1914', ['#2a221b', '#151210', '#33291f', '#0f0d0b'], 220, 45, 2, 1)), strawM = mat(fleck(32, '#a08a56', ['#b49c62', '#8a7446', '#c2aa70', '#786238'], 260, 47, 3, 1));
  const ashC = 0x8a8782, clayM = lam(0x8a6e52), clothM = lam(0x5a5048), rust = lam(0x5a3a26);
  const lump = (x, z, s, m, sink = 0.35) => { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), m); o.position.set(x, H(x, z) + s * (1 - sink) * 0.6, z); o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); o.scale.set(1, 0.55 + rnd() * 0.4, 0.8 + rnd() * 0.4); G.add(o); return o; };
  const disc = (x, z, r, color, op = 1, lift = 0.03) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 22), new THREE.MeshLambertMaterial({ color, transparent: op < 1, opacity: op, depthWrite: op >= 1 })); const nx = (H(x - 1, z) - H(x + 1, z)) / 2, nz = (H(x, z - 1) - H(x, z + 1)) / 2; d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(nx, 1, nz).normalize()); d.position.set(x, H(x, z) + lift, z); G.add(d); return d; };      // lying on the slope
  const bones = (x, z, big = 1, n = 9) => { const y = H(x, z); for (let i = 0; i < n; i++) box((0.35 + rnd() * 0.5) * big, 0.06 * big, 0.07 * big, boneM, x + (rnd() - 0.5) * 1.3 * big, y + 0.04, z + (rnd() - 0.5) * 0.9 * big, rnd() * Math.PI);
    for (let i = 0; i < 5; i++) { const rb = new THREE.Mesh(new THREE.TorusGeometry(0.28 * big, 0.025 * big, 4, 10, Math.PI * 0.9), boneM); rb.position.set(x + (i - 2) * 0.13 * big, y + 0.06, z); rb.rotation.set(-Math.PI / 2 + 0.3, Math.PI / 2, 0); G.add(rb); }
    const sk = new THREE.Mesh(new THREE.SphereGeometry(0.13 * big, 8, 6), boneM); sk.scale.set(1, 0.8, big > 1.2 ? 2.4 : 1.2); sk.position.set(x + 0.75 * big, y + 0.1, z + 0.2); G.add(sk); };
  // the downhill way at a point, from the ground itself
  const downhill = (x, z) => { const gx = H(x + 2, z) - H(x - 2, z), gz = H(x, z + 2) - H(x, z - 2), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; };

  if (P === 'site-z1-4') {      // Marget's peat bank: the cut worked back a turf at a time, the black face a spade deep with its top edge cut square, the hump of turves under sods, the slane standing in the cut
    const c = A('cinder')[0], [[x0, z0], [x1, z1]] = c.rect, zf = z0 + 1.2;      // the face along the cut's upslope side (new: which side)
    for (let x = x0; x < x1; x += 1.2) { const y = H(x + 0.6, zf); box(1.22, 0.42, 1.0, peatM, x + 0.6, y + 0.12, zf - 0.5); box(1.22, 0.08, 1.0, turfM, x + 0.6, y + 0.37, zf - 0.5); }      // the face, its top cut square, turf on the uncut moss above
    for (let i = 0; i < 9; i++) disc(x0 + 3 + rnd() * (x1 - x0 - 6), zf + 1 + rnd() * (z1 - zf - 2), 0.5 + rnd() * 0.9, 0x1a1e20, 0.85, 0.035);      // standing wet in the worked floor
    for (let i = 0; i < 14; i++) box(0.45, 0.12, 0.28, peatM, x0 + 4 + i * 1.6 + rnd() * 0.4, H(x0 + 4 + i * 1.6, zf + 2.4) + 0.08, zf + 2.4 + rnd() * 0.5, rnd() * 0.3);      // the last turves cut, laid out to dry (new)
    const h = A('heap')[0]; if (h) { const [hx, hz, hr] = h.circle, y = H(hx, hz), r = Math.max(1.4, hr);      // the stack: turves laid crosswise in courses, under a roof of sods
      for (let k = 0; k < 5; k++) { const w = r * 2 * (1 - k * 0.15); for (let i = 0; i < 6; i++) box(w / 6 - 0.04, 0.24, 0.42, peatM, hx - w / 2 + (i + 0.5) * w / 6, y + 0.12 + k * 0.25, hz + (k % 2 ? 0.2 : -0.2), k % 2 ? 0 : Math.PI / 2 * 0.05); }
      for (const s of [-1, 1]) { const rf = box(r * 2.2, 0.16, r * 1.1, turfM, hx, y + 1.25, hz + s * r * 0.42); rf.rotation.x = s * 0.55; } blockAt(hx, hz, r); }
    const sl = M('stone')[0]; if (sl) { const sx = sl.at[0], sz = Math.min(Math.max(sl.at[1], z0 + 1.6), z1 - 0.6), y = H(sx, sz);      // the slane, standing upright where it was left: its shaft and crutch handle, its winged blade in the face
      box(0.06, 1.15, 0.06, woodM, sx, y + 0.72, sz); box(0.32, 0.05, 0.05, woodM, sx, y + 1.3, sz); box(0.2, 0.32, 0.02, iron, sx, y + 0.06, sz); box(0.02, 0.32, 0.12, iron, sx + 0.1, y + 0.06, sz + 0.05); L.spots.cut = [sx + 1.5, sz + 1]; } }

  if (P === 'site-z1-8') {      // the Warm Skeps: eight straw domes patched with clay, each on a flat stone on three feet with a house mark cut in it, along the strip where frost never lies
    for (const m of M('stone')) { const [mx, mz] = m.at, y = H(mx, mz);
      for (const a of [0.4, 2.5, 4.6]) box(0.1, 0.36, 0.1, dryM, mx + Math.cos(a) * 0.3, y + 0.18, mz + Math.sin(a) * 0.3);
      box(0.92, 0.12, 0.82, dryM, mx, y + 0.42, mz, rnd() * 0.3); box(0.2, 0.012, 0.035, dark, mx + 0.22, y + 0.485, mz + 0.3, 0.6); box(0.035, 0.012, 0.16, dark, mx + 0.26, y + 0.485, mz + 0.3);      // the house mark (new: its shape)
      const sk = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2), strawM); sk.scale.set(1, 1.35, 1); sk.position.set(mx, y + 0.48, mz); G.add(sk);
      for (let k = 1; k < 5; k++) { const t = k / 5, cr = 0.4 * Math.cos(t * Math.PI / 2), ring = new THREE.Mesh(new THREE.TorusGeometry(cr + 0.01, 0.025, 4, 18), strawM); ring.rotation.x = Math.PI / 2; ring.position.set(mx, y + 0.48 + 0.4 * 1.35 * Math.sin(t * Math.PI / 2), mz); G.add(ring); }      // the coils of the straw
      for (let k = 0; k < 2; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), clayM), a = rnd() * 6; p.scale.set(1, 0.6, 0.35); p.position.set(mx + Math.cos(a) * 0.33, y + 0.62 + rnd() * 0.2, mz + Math.sin(a) * 0.33); p.rotation.y = -a; G.add(p); }      // clay patches
      box(0.14, 0.05, 0.06, dark, mx, y + 0.51, mz + 0.39);      // the door at the foot of the dome
      for (let k = 0; k < 7; k++) box(0.022, 0.016, 0.022, lam(0x2a2418), mx + (rnd() - 0.5) * 0.9, y + 0.45 + rnd() * 0.7, mz + 0.4 + rnd() * 0.6);      // bees working (new: how many)
      blockAt(mx, mz, 0.5); } L.spots.skeps = M('stone')[0] ? [M('stone')[0].at[0], M('stone')[0].at[1] + 2.5] : [0, 0]; }

  if (P === 'site-z1-9') {      // the Boiling Stone: nobody built it; a flat slab over a vent, wet and steaming, an iron pot chained to it; the hollow below, its air still, one dead walker
    const v = M('vent')[0].at, y = H(...v), ang = 0.35; box(3.0, 0.32, 2.1, mat(fleck(32, '#4c4a46', ['#5a5852', '#403e3a', '#36342f', '#64605a'], 220, 49, 3, 2), 1, 1, 0xb8b6b2), v[0], y + 0.12, v[1], ang); blockAt(v[0], v[1], 1.4);      // (new: the slab's size)
    disc(v[0], v[1], 2.2, 0x2a2826, 0.55, 0.02);      // the ground wet round it
    for (let k = 0; k < 3; k++) smokeAt(v[0] + (k - 1) * 0.8, v[1] + (rnd() - 0.5) * 0.6, y + 0.2);
    const w = M('well')[0]; if (w) { const dx = w.at[0] - v[0], dz = w.at[1] - v[1], l = Math.hypot(dx, dz) || 1, px = v[0] + dx / l * 1.05, pz = v[1] + dz / l * 0.75, py = y + 0.28;      // the pot on the slab, on the side of the stone the plan marks, chained to a staple
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.34, 12), iron); pot.position.set(px, py + 0.17, pz); G.add(pot); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 4, 14), iron); rim.rotation.x = Math.PI / 2; rim.position.set(px, py + 0.34, pz); G.add(rim);
      const sx = v[0] - dx / l * 0.4, sz = v[1] - dz / l * 0.3; box(0.18, 0.08, 0.05, iron, sx, py + 0.02, sz);
      for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8, ln = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 3, 8), rust); ln.position.set(sx + (px - sx) * t, py + 0.03 + Math.sin(t * Math.PI) * 0.03, sz + (pz - sz) * t); ln.rotation.set(Math.PI / 2 * (k % 2), Math.atan2(px - sx, pz - sz), 0); G.add(ln); } L.spots.pot = [px - dx / l * 0.1 + 1.2, pz + 1.2]; }
    const h = A('pit')[0]; if (h) { const [hx, hz, hr] = h.circle;      // the hollow: darker ground, and a still sheen of air lying in it that does not move
      disc(hx, hz, hr, 0x2e3330, 0.35, 0.04); for (let k = 0; k < 7; k++) { const x = hx + (rnd() - 0.5) * hr * 1.1, z = hz + (rnd() - 0.5) * hr * 1.1, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xc8ccc4, opacity: 0.16 })); sp.position.set(L.at[0] + x, H(x, z) + 0.5, L.at[1] + z); sp.scale.set(5 + rnd() * 3, 1.1, 1); root.add(sp); } }      // low mist lying in it, not lifting (new)
    const b = M('bones')[0]; if (b) { const [bx, bz] = b.at, by = H(bx, bz); bones(bx, bz, 1, 7); box(0.7, 0.05, 0.5, clothM, bx - 0.2, by + 0.05, bz + 0.1, 0.4); box(0.35, 0.3, 0.22, lam(0x4a3e30), bx + 0.6, by + 0.15, bz - 0.4, 0.8); box(1.4, 0.04, 0.04, woodM, bx - 0.3, by + 0.04, bz - 0.6, 0.2); } }      // the walker: bones in a coat, a pack, a stick (new: what lies with them)

  if (P === 'site-z1-10') {      // the Slag Fall: slag tipped over the rim for two hundred years, a grey fan at the black scarp foot; dark lumps of slag-iron among the grey
    const r = A('rock')[0], [[x0, z0], [x1, z1]] = r.rect;
    for (let x = x0 - 6; x < x1 + 6; x += 2.4) { const hh = 8 + rnd() * 4, y = H(x, z0); box(2.5, hh, 2.2 + rnd(), rockM, x, y + hh / 2 - 0.5, z0 - 1.6 - rnd() * 0.8, (rnd() - 0.5) * 0.15); }      // the scarp (new: its height here)
    wallSolid([x0 - 6, z0 - 0.4], [x1 + 6, z0 - 0.4], 0.6);
    const fan = A('heap')[0], n = 340, g = new THREE.DodecahedronGeometry(1, 0), im = new THREE.InstancedMesh(g, slagM, n), dk = new THREE.InstancedMesh(g, mat(fleck(16, '#1a1816', ['#2a1e16', '#0e0d0c', '#3a2618'], 60, 51, 2, 1)), 60), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
    const xs = fan.poly.map((p) => p[0]), zs = fan.poly.map((p) => p[1]); let a = 0, d = 0, tries = 0;
    while ((a < n || d < 60) && tries++ < 6000) { const x = Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + rnd() * (Math.max(...zs) - Math.min(...zs)); if (!inA(fan, x, z)) continue;
      const near = Math.max(0, 1 - Math.abs(z - z0) / 30), sz = 0.12 + rnd() * 0.35 + near * rnd() * 0.5, dark2 = rnd() < 0.15; e.set(rnd() * 3, rnd() * 3, rnd() * 3); q.setFromEuler(e); s3.set(sz, sz * (0.5 + rnd() * 0.4), sz * (0.7 + rnd() * 0.5)); p3.set(x, H(x, z) + sz * 0.25, z); m4.compose(p3, q, s3);
      if (dark2 && d < 60) dk.setMatrixAt(d++, m4); else if (a < n) im.setMatrixAt(a++, m4); }
    im.count = a; dk.count = d; im.frustumCulled = dk.frustumCulled = false; G.add(im); G.add(dk);
    for (const m of M('loot')) for (let k = 0; k < 6; k++) lump(m.at[0] + (rnd() - 0.5) * 2.4, m.at[1] + (rnd() - 0.5) * 2.4, 0.18 + rnd() * 0.2, mat(fleck(16, '#1a1816', ['#2a1e16', '#0e0d0c', '#3a2618'], 60, 53, 2, 1)));      // the slag-iron that still takes a fire
    L.spots.fan = [(x0 + x1) / 2, z1 + 10]; }

  if (P === 'site-z1-18') {      // the Warm Shieling: four low walls of dry field stone, no roof, a door gap; a hearth over the vent crack; a bench along the wall
    const v = M('vent')[0].at, hw = 2.6, hd = 2.1, [dx, dz] = downhill(v[0], v[1]), side = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : (dz > 0 ? 's' : 'n');      // a hut at a hut's size inside the drawn box (new: its size), its door on the downhill side, toward the track
    const c = [[v[0] - hw, v[1] - hd], [v[0] + hw, v[1] - hd], [v[0] + hw, v[1] + hd], [v[0] - hw, v[1] + hd]], sides = { n: [0, 1], e: [1, 2], s: [2, 3], w: [3, 0] };
    for (const [k, [i, j]] of Object.entries(sides)) { const a = c[i], b = c[j], Lw = Math.hypot(b[0] - a[0], b[1] - a[1]); drywall(a, b, 1.15, 0.6, k === side ? [[Lw / 2 - 0.5, Lw / 2 + 0.5]] : []); }
    const fy = H(v[0], v[1]); box(0.16, 0.03, 4.0, dark, v[0], fy + 0.01, v[1], 0.5); for (let k = 0; k < 5; k++) lump(v[0] + Math.cos(k * 1.25) * 0.55, v[1] + Math.sin(k * 1.25) * 0.55, 0.16, dryM); disc(v[0], v[1], 0.42, 0x6a6660, 1, 0.02);      // the crack across the floor, the hearth ring over it, old ash
    const bd = M('bed')[0], bs = bd && Math.abs(bd.at[0] - v[0]) > Math.abs(bd.at[1] - v[1]) ? (bd.at[0] > v[0] ? 'e' : 'w') : (bd && bd.at[1] > v[1] ? 's' : 'n'), bside = bs === side ? (side === 'e' ? 'w' : 'e') : bs;
    if (bside === 'e' || bside === 'w') box(0.5, 0.42, hd * 2 - 0.8, dryM, v[0] + (bside === 'e' ? hw - 0.6 : -hw + 0.6), fy + 0.21, v[1]); else box(hw * 2 - 0.8, 0.42, 0.5, dryM, v[0], fy + 0.21, v[1] + (bside === 's' ? hd - 0.6 : -hd + 0.6));
    L.spots.hut = [v[0] + (side === 'e' ? hw + 1.5 : side === 'w' ? -hw - 1.5 : 0), v[1] + (side === 's' ? hd + 1.5 : side === 'n' ? -hd - 1.5 : 0)]; }

  if (P === 'site-z1-25') {      // the Downhill Den: one low chamber scraped into the side of a spoil gully, its single opening facing downhill; a heap at the back, salt-licked
    const spoilM = mat(fleck(32, '#6e6a62', ['#7c776e', '#5e5a54', '#8a867c', '#524e48'], 240, 55, 3, 2)), gul = A('pit')[0], ch = A('unknown')[0], [cx, cz] = ch.circle, [dx, dz] = downhill(cx, cz), r = 4.2;
    if (gul) { const xs = gul.poly.map((p) => p[0]), zs = gul.poly.map((p) => p[1]); for (let i = 0, t = 0; i < 46 && t < 900; t++) { const x = Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + rnd() * (Math.max(...zs) - Math.min(...zs)); if (!inA(gul, x, z) || Math.hypot(x - cx, z - cz) < r + 1) continue; lump(x, z, 0.5 + rnd() * 1.4, spoilM, 0.55); i++; } }      // the gully's old spoil
    const mound = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), spoilM); mound.scale.set(1, 0.55, 1); mound.position.set(cx - dx * 0.8, H(cx, cz) - 0.2, cz - dz * 0.8); G.add(mound); blockAt(cx - dx * 0.8, cz - dz * 0.8, r - 0.3);
    const mx = cx - dx * 0.8 + dx * (r - 0.5), mz = cz - dz * 0.8 + dz * (r - 0.5), my = H(mx, mz), ry = Math.atan2(dx, dz);      // the mouth, low and dark, facing downhill
    box(1.3, 0.85, 1.2, dark, mx, my + 0.4, mz, ry); for (const s of [-1, 1]) lump(mx + Math.cos(ry) * s * 0.85, mz - Math.sin(ry) * s * 0.85, 0.4, spoilM, 0.3); box(1.8, 0.3, 0.6, spoilM, mx, my + 0.95, mz, ry);
    const lt = M('loot')[0]; if (lt) for (let k = 0; k < 9; k++) { const o = lump(lt.at[0] + (rnd() - 0.5) * 1.8, lt.at[1] + (rnd() - 0.5) * 1.8, 0.2 + rnd() * 0.25, mat(fleck(16, '#8c8a84', ['#d8d6d0', '#a4a29c', '#e8e6e0'], 70, 57 + k, 2, 2))); }      // what the pack carried and could not use, white where it was licked for the salt
    const b = M('bones')[0]; if (b) bones(b.at[0], b.at[1], 1, 6); L.spots.mouth = [mx + dx * 2.5, mz + dz * 2.5]; }

  if (P === 'site-z1-27') {      // the Dropping Place: nothing built; things set down at the steepest bend and left, under ash: a cradle and a loom frame; Greystair stove plates; a hewer's lamp, numbered
    const ashD = (x, z, r) => { disc(x, z, r, ashC, 0.55, 0.03); disc(x + 0.3, z - 0.2, r * 0.6, 0x9c9890, 0.45, 0.035); };
    const h2 = A('heap').find((a) => a.z === 2), h3 = A('heap').find((a) => a.z === 3);
    if (h2) { const [hx, hz] = h2.circle, y = H(hx, hz); ashD(hx, hz, 2.4);
      const cr = new THREE.Group(); cr.position.set(hx - 0.6, y, hz + 0.2); cr.rotation.y = 0.5; G.add(cr); const cw = lam(0x8a8478);      // the cradle, on its rockers, grey with ash
      for (const [w, h, d, x, yy, z] of [[0.9, 0.04, 0.5, 0, 0.16, 0], [0.9, 0.3, 0.04, 0, 0.3, 0.23], [0.9, 0.3, 0.04, 0, 0.3, -0.23], [0.04, 0.34, 0.5, 0.43, 0.32, 0], [0.04, 0.26, 0.5, -0.43, 0.28, 0]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cw); o.position.set(x, yy, z); cr.add(o); }
      for (const s of [-1, 1]) { const rk = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 4, 12, 1.2), cw); rk.rotation.set(0, Math.PI / 2, Math.PI + 0.97); rk.position.set(0, 0.6, s * 0.2); cr.add(rk); }
      const lm = new THREE.Group(); lm.position.set(hx + 0.9, y, hz - 0.3); lm.rotation.set(-0.35, -0.3, 0); G.add(lm);      // the loom frame, leaned against the cradle's side and fallen back
      for (const [w, h, d, x, yy] of [[0.08, 1.7, 0.08, -0.7, 0.85], [0.08, 1.7, 0.08, 0.7, 0.85], [1.5, 0.08, 0.08, 0, 1.6], [1.5, 0.08, 0.08, 0, 0.35], [1.5, 0.06, 0.06, 0, 1.0]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cw); o.position.set(x, yy, 0); lm.add(o); }
      blockAt(hx, hz, 1.2); }
    if (h3) { const [hx, hz] = h3.circle, y = H(hx, hz); ashD(hx, hz, 2.2); for (let k = 0; k < 6; k++) { const p = box(0.62, 0.03, 0.48, iron, hx + (rnd() - 0.5) * 2, y + 0.04 + k * 0.005, hz + (rnd() - 0.5) * 1.6, rnd() * 3); p.rotation.z = (rnd() - 0.5) * 0.12; } ashD(hx + 0.4, hz + 0.3, 1.2); }      // the stove plates, flat shapes half under the ash
    const lp = M('light')[0]; if (lp) { const [lx, lz] = lp.at, y = H(lx, lz); ashD(lx, lz, 0.9); const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.2, 8), iron); lb.position.set(lx, y + 0.12, lz); lb.rotation.z = 1.3; G.add(lb); box(0.06, 0.04, 0.005, lam(0xa88a48), lx + 0.02, y + 0.12, lz + 0.1); }      // the hewer's lamp on its side, its number tag (new: brass)
    for (const m of M('loot').filter((q) => !h2 || Math.hypot(q.at[0] - h2.circle[0], q.at[1] - h2.circle[1]) > 3)) { const [lx, lz] = m.at, y = H(lx, lz); ashD(lx, lz, 1.4); box(0.5, 0.36, 0.4, clothM, lx, y + 0.18, lz, 0.3); box(0.4, 0.3, 0.4, woodM, lx + 0.7, y + 0.15, lz - 0.3, 0.8); }      // more set down: a bundle, a box (new: what)
    L.spots.bend = h2 ? [h2.circle[0] + 3, h2.circle[1] + 2] : [0, 0]; }

  if (P === 'site-z1-28') {      // the Ponies' Shelf: a level ledge cut into the hill with rock behind it, iron rings leaded into the rock, pony bones under two of them, a carrier's horn on a nail
    const d = A('deck')[0], [[x0, z0], [x1, z1]] = d.rect, back = z0 - 0.9;
    for (let x = x0 - 2; x < x1 + 2; x += 2) { const y = H(x, z0 + 0.5), hh = 3.4 + rnd() * 0.8; box(2.05, hh, 1.6, rockM, x + 1, y + hh / 2 - 0.2, back - 0.8); for (let k = 0; k < 3; k++) box(2.05, 0.03, 0.02, lam(0x46423e), x + 1, y + 0.6 + k * 0.9 + rnd() * 0.3, back + 0.01); }      // the cut back wall, its tool lines (new: its height)
    wallSolid([x0 - 2, back + 0.2], [x1 + 2, back + 0.2], 0.4);
    for (const m of M('pillar')) { const [px] = m.at, y = H(px, z0 + 0.5); box(0.16, 0.16, 0.02, lam(0x7a7c80), px, y + 1.05, back + 0.02); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 5, 12), rust); ring.position.set(px, y + 0.95, back + 0.07); G.add(ring); }
    for (const m of M('bones')) bones(m.at[0], m.at[1], 1.8, 12);
    const hn = M('loot')[0]; if (hn) { const hx = hn.at[0], y = H(hx, z0 + 0.5); box(0.03, 0.03, 0.1, iron, hx, y + 1.6, back + 0.05); const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 8), lam(0xb8a888)); horn.position.set(hx + 0.06, y + 1.3, back + 0.1); horn.rotation.z = 2.6; G.add(horn); box(0.01, 0.3, 0.01, lam(0x3a2e22), hx, y + 1.47, back + 0.09); }
    L.spots.shelf = [(x0 + x1) / 2, (z0 + z1) / 2]; }

  if (P === 'coldbarrow') {      // Coldbarrow: a grey town on a shelf of the hills, walled on its north side only; warehouses with hoist beams, a row of smithies, the slaughter yards' long low roofs, the squat fortified store like a keep (the atlas: about half a mile across)
    const { house, roofOver, stoneWall, ashM, slateM } = K, ar = (z) => L.areas.find((a) => a.z === z), lodge = L.areas.find((a) => !a.z && a.k === 'room'), ironM = ironMat(0x1e1d1c);
    // windows down a wall's length, iron shutters on half of them (the sheet's own words), the rest dark (new: their size and spacing)
    const windows = (rect, y0, rows, sides = 'nesw') => { const [[x0, z0], [x1, z1]] = rect; for (const sd of sides) { const along = sd === 'n' || sd === 's', len = along ? x1 - x0 : z1 - z0, n = Math.floor((len - 4) / 6);
      for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) { const t = (i + 0.5) / n, x = along ? x0 + 2 + t * (len - 4) : (sd === 'e' ? x1 + 0.05 : x0 - 0.05), z = along ? (sd === 's' ? z1 + 0.05 : z0 - 0.05) : z0 + 2 + t * (len - 4), shut = rnd() < 0.5;
        box(along ? 1.1 : 0.12, 1.5, along ? 0.12 : 1.1, shut ? ironM : dark, x, y0 + 2.6 + r * 3.4, z); if (shut) box(along ? 1.2 : 0.14, 0.08, along ? 0.14 : 1.2, rust, x, y0 + 2.6 + r * 3.4, z); } } };
    // the north wall, in short lengths so it keeps to the ground, with its one gate on the road (new: its height and thickness)
    const nw = L.walls[0], gate = L.doors.find((d) => d.kind === 'gate' && Math.abs(d.at[1]) < 1), wallM = mat(ashlarCanvas(), 1, 1.6, 0x9a968e), segs = [];
    for (let i = 1; i < nw.pts.length; i++) { const a = nw.pts[i - 1], b = nw.pts[i], Lw = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(Lw / 4);      // one instanced wall, in 4 m lengths that keep to the ground
      for (let k = 0; k < n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], q = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
        if (gate && i === 2 && Math.abs(mx - gate.at[0]) < 6) continue; const y0 = Math.min(H(...p), H(...q)) - 0.4; segs.push([mx, y0, mz, Lw / n + 0.04, -Math.atan2(q[1] - p[1], q[0] - p[0])]); wallSolid(p, q, 0.8); } }
    { const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), wi = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wallM, segs.length), ci = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam(0x8a867e), segs.length);
      segs.forEach(([x, y, z, l, ry], i) => { e.set(0, ry, 0); qq.setFromEuler(e); v.set(x, y + 3.2, z); sc.set(l, 6.4, 1.6); m4.compose(v, qq, sc); wi.setMatrixAt(i, m4); v.set(x, y + 6.55, z); sc.set(l, 0.3, 1.9); m4.compose(v, qq, sc); ci.setMatrixAt(i, m4); });
      wi.frustumCulled = ci.frustumCulled = false; G.add(wi); G.add(ci); }      // (new: its height, thickness and coping)
    if (gate) { const [gx, gz] = gate.at, y = H(gx, gz) - 0.3;      // the gate: two piers, the lintel, and inside it the two painted lines
      for (const s of [-1, 1]) { box(4, 8.4, 2.4, ashM, gx + s * 4, y + 4.2, gz); blockAt(gx + s * 4, gz, 2.2); wallSolid([gx + s * 2, gz], [gx + s * 6, gz], 1.2); }
      box(4.2, 3.6, 2.2, ashM, gx, y + 6.6, gz);
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 320; const g = cv.getContext('2d'); g.fillStyle = '#d6d0c0'; g.textAlign = 'center'; g.font = 'bold 150px Georgia, serif'; g.fillText('SOUTH', 512, 160); g.font = 'bold 42px Georgia, serif'; g.fillText('TAKE NOTHING YOU CANNOT CARRY WHEN THE CART BREAKS', 512, 262);
      let q = 71; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; g.fillRect(r() * 1024, r() * 320, 2 + r() * 7, 1 + r() * 4); }      // the paint worn (new: its colour and its wear)
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(11, 3.44), new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false })); pl.position.set(gx, y + 6.4, gz + 1.25); G.add(pl);
      const pw = new THREE.Mesh(new THREE.PlaneGeometry(12, 3.7), lam(0x6c6962)); pw.position.set(gx, y + 6.4, gz + 1.22); G.add(pw); L.spots.gate = [gx + 2, gz + 6]; }
    // the warehouses: four tall stone stores, a hoist beam out from each gable; one hoist still works, with its chain (new: their size and placing in the block)
    const wh = ar(2); if (wh) { const [[x0, z0], [x1, z1]] = wh.rect, lf = M('lift')[0];
      for (let i = 0; i < 4; i++) { const cx = x0 + (x1 - x0) * (i % 2 ? 0.72 : 0.28), cz = z0 + (z1 - z0) * (i < 2 ? 0.27 : 0.73), r = { rect: [[cx - 20, cz - 11], [cx + 20, cz + 11]] }, hh = house(r, { h: 10, t: 0.9, roof: 'slate', doorToward: [0, cz] }); windows(r.rect, hh.y0, 2, 'ns');
        const ex = cx + 20.4 * (cx > (x0 + x1) / 2 ? 1 : -1), sx = Math.sign(ex - cx), beamY = hh.y0 + 11.6; box(4.2, 0.4, 0.4, woodM, ex + sx * 1.6, beamY, cz); const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.08, 5, 12), iron); wheel.position.set(ex + sx * 3.4, beamY - 0.5, cz); G.add(wheel);
        box(1.8, 3.2, 0.12, woodM, ex + sx * 0.08, hh.y0 + 7.2, cz, Math.PI / 2);      // the loading door high in the gable
        if (lf && Math.hypot(lf.at[0] - cx, lf.at[1] - cz) < 40) { const gy = H(ex + sx * 3.4, cz); for (let k = 0; k * 0.16 < beamY - gy - 0.8; k++) { const ln = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 3, 8), iron); ln.position.set(ex + sx * 3.4, beamY - 0.9 - k * 0.16, cz); ln.rotation.y = (k % 2) * Math.PI / 2; G.add(ln); }
          box(1.2, 0.9, 1.0, woodM, ex + sx * 3.4, gy + 0.45, cz); L.spots.hoist = [ex + sx * 5, cz + 2]; } } }
    // the town's lodging (the plan's unnamed block; the lore names lodging among the town's buildings): four two-storey houses (new: which block is which)
    if (lodge) { const [[x0, z0], [x1, z1]] = lodge.rect; for (let i = 0; i < 4; i++) { const cx = x0 + (x1 - x0) * (0.14 + i * 0.24), cz = (z0 + z1) / 2 + (i % 2 ? 14 : -10), r = { rect: [[cx - 9, cz - 6], [cx + 9, cz + 6]] }, hh = house(r, { h: 6, t: 0.7, roof: 'slate', doorToward: [cx, cz + 20] }); windows(r.rect, hh.y0, 1, 'ns'); } }
    // the smithies' row: a dozen forges standing cold, their chimneys, tools still in the racks; the fixed anvil too heavy for any cart
    const sm = ar(3), glimM = new THREE.MeshLambertMaterial({ color: 0x7a8288, emissive: 0x1c2a34 }); if (sm) { const [[x0, z0], [x1, z1]] = sm.rect;
      for (let i = 0; i < 12; i++) { const row = i < 6 ? 0 : 1, cx = x0 + 26 + (i % 6) * ((x1 - x0 - 52) / 5), cz = row ? z1 - 14 : z0 + 14, r = { rect: [[cx - 8, cz - 6], [cx + 8, cz + 6]] }, hh = house(r, { h: 4, t: 0.7, roof: 'slate', doorToward: [cx, (z0 + z1) / 2] });
        box(2, 9, 2, ashM, cx - 6, hh.y0 + 4.5, cz, 0); box(2.3, 0.4, 2.3, ashM, cx - 6, hh.y0 + 9.1, cz); { const cr = sootCrown(2, 1.6); cr.position.set(cx - 6, hh.y0 + 8.9, cz); G.add(cr); }      // the chimney stack (new: its height)
        const fz = row ? cz - 7.2 : cz + 7.2, ry = H(cx + 3, fz); box(3.2, 0.1, 0.5, woodM, cx + 3, ry + 1.6, fz); for (const s of [-1.5, 1.5]) box(0.1, 1.6, 0.4, woodM, cx + 3 + s, ry + 0.8, fz);
        for (let k = 0; k < 5; k++) { box(0.06, 0.7 + rnd() * 0.4, 0.06, iron, cx + 1.8 + k * 0.6, ry + 1.15, fz); if (k === 1 || (k === 3 && i % 2)) box(0.064, 0.09, 0.064, glimM, cx + 1.8 + k * 0.6, ry + 1.25, fz); } }      // the rack, with its marked tools: the best carry a glim-wright's mark, a faint cold sheen where it is cut (sitting 111; which tools, new)
      const an = M('anvil')[0]; if (an) { const [ax, az] = an.at, y = H(ax, az); box(1.6, 0.9, 1.4, ashM, ax, y + 0.45, az); box(1.5, 0.55, 0.7, iron, ax, y + 1.17, az); const hn = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.1, 8), iron); hn.rotation.z = Math.PI / 2; hn.position.set(ax + 1.3, y + 1.3, az); G.add(hn); box(1.0, 0.35, 0.5, iron, ax, y + 0.75, az); blockAt(ax, az, 1.1); L.spots.anvil = [ax, az + 2.5]; } }
    // the slaughter quarter: long low roofs over killing floors, open-sided on posts, hanging racks under them, blood channels running into the drains; the goblins' nests
    const sq = ar(4); if (sq) { const [[x0, z0], [x1, z1]] = sq.rect;
      for (let i = 0; i < 4; i++) { const cx = (i % 2 ? 0.73 : 0.27) * (x1 - x0) + x0, cz = (i < 2 ? 0.27 : 0.73) * (z1 - z0) + z0, rect = [[cx - 55, cz - 10], [cx + 55, cz + 10]], y = H(cx, cz);
        for (let x = rect[0][0]; x <= rect[1][0] + 0.1; x += 10) for (const z of [rect[0][1], rect[1][1]]) { box(0.35, 3.2, 0.35, woodM, x, H(x, z) + 1.6, z); blockAt(x, z, 0.25); }
        for (const sd of [-1, 1]) { const sl = box(112, 0.22, 10.8, slateM, cx, y + 3.2 + 1.2, cz + sd * 5.1); sl.rotation.x = sd * 0.24; L.roofs.push({ mesh: sl, rect }); }      // low, shallow-pitched (new: their size, the posts, the pitch)
        for (let x = rect[0][0] + 6; x < rect[1][0] - 4; x += 14) { const ry = H(x, cz); box(0.15, 0.15, 14, woodM, x, ry + 2.7, cz); for (let k = 0; k < 6; k++) { const hz = cz - 6 + k * 2.4; box(0.04, 0.4, 0.04, iron, x, ry + 2.45, hz); box(0.14, 0.04, 0.04, iron, x + 0.05, ry + 2.25, hz); } }      // the hanging racks, their hooks
        }
      const grates = M('grate'); for (const g2 of grates) { const [gx, gz] = g2.at, y = H(gx, gz); box(1.4, 0.06, 1.4, iron, gx, y + 0.03, gz); for (let k = 0; k < 5; k++) box(0.08, 0.08, 1.4, dark, gx - 0.56 + k * 0.28, y + 0.06, gz); }
      const gIn = grates.find((g2) => inA(sq, g2.at[0], g2.at[1])); if (gIn) for (let i = 0; i < 4; i++) { const cx = (i % 2 ? 0.73 : 0.27) * (x1 - x0) + x0, cz = (i < 2 ? 0.27 : 0.73) * (z1 - z0) + z0, dx = gIn.at[0] - cx, dz = gIn.at[1] - cz, l = Math.hypot(dx, dz), n = Math.ceil(l / 4);
        for (let k = 0; k < n; k++) { const x = cx + dx * (k + 0.5) / n, z = cz + dz * (k + 0.5) / n; box(l / n + 0.05, 0.03, 0.35, lam(0x5c2c20), x, H(x, z) + 0.02, z, -Math.atan2(dz, dx)); } }      // the blood channels, old, to the grate, still red-brown after thirty years (atlas; sitting 111: the colour)
      for (const ns of M('nest')) { const [nx, nz] = ns.at, y = H(nx, nz); for (let k = 0; k < 22; k++) box(0.2 + rnd() * 0.5, 0.08 + rnd() * 0.1, 0.2 + rnd() * 0.4, lam([0x3f372c, 0x5a4b3a, 0x2c2621, 0xbfb7a6, 0x4a3a30][k % 5]), nx + (rnd() - 0.5) * 3, y + 0.05, nz + (rnd() - 0.5) * 2.4, rnd() * 3); bones(nx + 1.4, nz - 0.6, 0.8, 5); } }      // goblin litter: rags, hide, bones (new)
    // the fortified store: walled, iron-shuttered, the remnant inside; the trough room with its door, the stores, the beds (new: which part is which, its height, its flat roof)
    const st = ar(6); if (st) { const [[x0, z0], [x1, z1]] = st.rect, hh = house(st, { h: 7, t: 1.6 }), y0 = hh.y0;
      for (const w of L.walls.slice(2)) for (let i = 1; i < w.pts.length; i++) stoneWall(w.pts[i - 1], w.pts[i], y0, 4.2, 0.8, L.doors.filter((d) => d.kind === 'door'), {});
      windows([[x0, z0], [x1, z1]], y0, 1, 'nsw'); for (const sd of [z0 - 0.05]) for (let x = x0 + 6; x < x1 - 4; x += 9) box(1.2, 1.6, 0.14, ironM, x, y0 + 4.6, sd);      // iron shutters, every window here shut
      const rf = box(x1 - x0 + 1, 0.6, z1 - z0 + 1, slateM, (x0 + x1) / 2, y0 + 7.3, (z0 + z1) / 2); L.roofs.push({ mesh: rf, rect: st.rect });
      const iw = L.walls[2] ? L.walls[2].pts[0][1] : (z0 + z1) / 2, mx = L.walls[3] ? L.walls[3].pts[0][0] : (x0 + x1) / 2;
      for (let k = 0; k < 4; k++) { const tx = x1 - 10 - k * 7, tz = z0 + 8; box(4.5, 0.8, 1.2, ashM, tx, y0 + 0.4, tz); box(4.1, 0.05, 0.8, lam(0x2a3236), tx, y0 + 0.78, tz); }      // the troughs, with water
      for (let k = 0; k < 18; k++) { const sx = x0 + 6 + (k % 6) * 6.5, sz = iw + 6 + Math.floor(k / 6) * 7; if (sx > mx - 3) continue; box(1.4, 1.0, 1.0, lam(0x6a5a44), sx, y0 + 0.5, sz, rnd() * 0.4); }      // the stores: what is left
      for (let k = 0; k < 5; k++) { const bx = mx + 6 + k * 6, bz = z1 - 6; if (bx > x1 - 3) continue; box(2.0, 0.35, 0.9, woodM, bx, y0 + 0.2, bz); box(1.4, 0.12, 0.8, clothM, bx - 0.2, y0 + 0.42, bz); }      // the beds, the only safe ones in the town (five, for the remnant)
      L.spots.store = [x1 - 12, z0 + 14]; L.spots['trough room'] = L.spots.store; L.spots.beds = [mx + 12, z1 - 10]; }
    // the street's frontage: houses both sides of the one street from the gate to the open south side, grey stone under slate, iron shutters on half
    // the windows (the sheet's own words); left out where the store stands against the road (new: every one of them, their size and spacing)
    { const bodies = [], roofs = [], shutters = [], holes = [], doorsF = [], stA = ar(6), sr = stA ? stA.rect : null;
      for (const side of [-1, 1]) for (let z = 26; z < 600; z += 15 + Math.floor(rnd() * 4)) { const w = 11 + rnd() * 3, d = 9, h = 5 + rnd() * 2.4, cx = side * (25 + 1.5 + d / 2), cz = z + w / 2;
        if (sr && side < 0 && cz > sr[0][1] - 12 && cz < sr[1][1] + 12) continue; if (rnd() < 0.12) { z += 6; continue; }      // a gap here and there for a yard
        const y0 = Math.min(H(cx - d / 2, cz - w / 2), H(cx + d / 2, cz + w / 2)) - 0.3; bodies.push([cx, y0 + h / 2, cz, d, h, w]); roofs.push([cx, y0 + h, cz, d, w]);
        for (const [p, q] of [[[cx - d / 2, cz - w / 2], [cx + d / 2, cz - w / 2]], [[cx + d / 2, cz - w / 2], [cx + d / 2, cz + w / 2]], [[cx + d / 2, cz + w / 2], [cx - d / 2, cz + w / 2]], [[cx - d / 2, cz + w / 2], [cx - d / 2, cz - w / 2]]]) wallSolid(p, q, 0.3);
        const fx = cx - side * (d / 2 + 0.06); doorsF.push([fx, y0 + 1.1, cz]); for (const wz of [cz - w / 3, cz + w / 3]) for (let r = 0; r < (h > 6.2 ? 2 : 1); r++) (rnd() < 0.5 ? shutters : holes).push([fx, y0 + 2.4 + r * 2.6, wz]); }
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      const inst = (geo, m, list, f) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach((it, i) => { f(it); m4.compose(v, q, sc); im.setMatrixAt(i, m4); }); im.frustumCulled = false; G.add(im); };
      inst(new THREE.BoxGeometry(1, 1, 1), mat(ashlarCanvas(), 3, 2, 0x8e8b86), bodies, ([x, y, z, d, h, w]) => { v.set(x, y, z); q.identity(); sc.set(d, h, w); });
      for (const sd of [-1, 1]) inst(new THREE.BoxGeometry(1, 1, 1), slateM, roofs, ([x, y, z, d, w]) => { v.set(x + sd * d / 4, y + d * 0.14, z); e.set(0, 0, -sd * 0.55); q.setFromEuler(e); sc.set(d / 2 / Math.cos(0.55) + 0.5, 0.25, w + 0.6); });
      inst(new THREE.BoxGeometry(0.14, 1.5, 1.1), ironM, shutters, ([x, y, z]) => { v.set(x, y, z); q.identity(); sc.set(1, 1, 1); });
      inst(new THREE.BoxGeometry(0.12, 1.4, 1.0), dark, holes, ([x, y, z]) => { v.set(x, y, z); q.identity(); sc.set(1, 1, 1); });
      inst(new THREE.BoxGeometry(0.14, 2.2, 1.2), woodM, doorsF, ([x, y, z]) => { v.set(x, y, z); q.identity(); sc.set(1, 1, 1); });
      L.frontage = bodies.length; }
    // the drains (the plan's sheet 2): brick vaults under the whole town to the stream, walked stooping; the goblins' road. The ways down are
    // the grates: the two the town sheet draws, each joined by a short drain to the vault beside it, and the third the drains' sheet draws in the
    // warehouses' yard (new: the vaults' width and height, their depth under the town, the joining drains, the light at the grates and the outfall)
    const BL = L.below; if (BL && BL.same) { const UG = new THREE.Group(); UG.visible = false; G.parent.add(UG); UG.position.set(L.at[0], 0, L.at[1]);
      const PL = L.pl || [H(0, 0), 0, 0], yAt = (lx, lz) => PL[0] + PL[1] * lx + PL[2] * lz + 0.12 - BL.depth, Wd = 1.6, Hd = 1.5;
      const runs = BL.areas.filter((a) => a.k === 'street').map((a) => { const [[x0, z0], [x1, z1]] = a.rect, ew = x1 - x0 > z1 - z0; return ew ? { ew, c: (z0 + z1) / 2, a: x0, b: x1 } : { ew, c: (x0 + x1) / 2, a: z0, b: z1 }; });
      const sth = BL.areas.find((a) => a.k === 'water'), streamZ = sth ? sth.rect[0][1] + 4 : 1e9, ew0 = runs.find((r) => r.ew);
      for (const r of runs) if (!r.ew) { if (ew0 && r.a > ew0.c) r.a = ew0.c; if (r.b > streamZ) r.b = streamZ; }      // a drain that stops short of the cross drain joins it; the drains end at the stream
      const nearRun = (x, z) => { let best = null; for (const r of runs) { const along = r.ew ? x : z, across = r.ew ? z : x, t = Math.max(r.a, Math.min(r.b, along)), d = Math.hypot(along - t, across - r.c); if (!best || d < best.d) best = { r, d, at: r.ew ? [t, r.c] : [r.c, t] }; } return best; };
      const ways = [...M('grate').map((g) => g.at), ...BL.marks.filter((m) => m.t === 'grate' && !M('grate').some((g) => Math.hypot(g.at[0] - m.at[0], g.at[1] - m.at[1]) < 30)).map((m) => m.at)].map((at) => { const n = nearRun(...at); if (n.d > 0.5) runs.push(n.r.ew ? { ew: false, c: at[0], a: Math.min(at[1], n.at[1]), b: Math.max(at[1], n.at[1]), stub: true } : { ew: true, c: at[1], a: Math.min(at[0], n.at[0]), b: Math.max(at[0], n.at[0]), stub: true }); return { at, foot: at }; });
      const brick = document.createElement('canvas'); brick.width = brick.height = 64; { const c = brick.getContext('2d'); c.fillStyle = '#241a15'; c.fillRect(0, 0, 64, 64); for (let r = 0; r < 16; r++) for (let x = -(r % 2) * 4; x < 64; x += 8) { const k = 62 + ((x * 7 + r * 13) % 36); c.fillStyle = `rgb(${k + 36},${k + 2},${k - 18})`; c.fillRect(x + 0.5, r * 4 + 0.5, 7, 3); } }
      const brM = new THREE.MeshLambertMaterial({ map: tex(brick, 2, 1) }), flM = new THREE.MeshLambertMaterial({ map: tex(brick, 2, 1), color: 0x7a6e66 }), chM = new THREE.MeshLambertMaterial({ color: 0x15130f }), segs = [];
      for (const r of runs) { const L2 = r.b - r.a, n = Math.max(1, Math.ceil(L2 / 3)); for (let k = 0; k < n; k++) { const m = r.a + (k + 0.5) * L2 / n, x = r.ew ? m : r.c, z = r.ew ? r.c : m; segs.push([x, yAt(x, z), z, L2 / n + 0.05, r.ew]); } }
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), mk = (m, f) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, segs.length); segs.forEach((s2, i) => { f(s2); m4.compose(v, q, sc); im.setMatrixAt(i, m4); }); im.frustumCulled = false; UG.add(im); };
      mk(flM, ([x, y, z, l, ew]) => { v.set(x, y - 0.1, z); sc.set(ew ? l : Wd + 0.8, 0.2, ew ? Wd + 0.8 : l); });
      mk(chM, ([x, y, z, l, ew]) => { v.set(x, y + 0.01, z); sc.set(ew ? l : 0.4, 0.02, ew ? 0.4 : l); });      // the channel down the middle, wet and dark
      for (const sd of [-1, 1]) mk(brM, ([x, y, z, l, ew]) => { v.set(x + (ew ? 0 : sd * (Wd / 2 + 0.25)), y + Hd / 2, z + (ew ? sd * (Wd / 2 + 0.25) : 0)); sc.set(ew ? l : 0.5, Hd, ew ? 0.5 : l); });
      const ribs = segs.filter((_, i) => i % 4 === 0); { const im = new THREE.InstancedMesh(new THREE.TorusGeometry(Wd / 2 + 0.25, 0.12, 4, 10, Math.PI), brM, ribs.length); ribs.forEach(([x, y, z, l, ew], i) => { q.setFromEuler(new THREE.Euler(0, ew ? Math.PI / 2 : 0, 0)); v.set(x, y + Hd, z); sc.set(1, 0.5, 1); m4.compose(v, q, sc); im.setMatrixAt(i, m4); }); im.frustumCulled = false; UG.add(im); }      // the vault's ribs, low
      const walk = runs.map((r) => r.ew ? [[r.a - 0.6, r.c - Wd / 2 + 0.15], [r.b + 0.6, r.c + Wd / 2 - 0.15]] : [[r.c - Wd / 2 + 0.15, r.a - 0.6], [r.c + Wd / 2 - 0.15, r.b + 0.6]]);
      for (const w of ways) { const [gx, gz] = w.at, gy = H(gx, gz); if (!M('grate').some((g) => g.at === w.at)) { box(1.4, 0.06, 1.4, iron, gx, gy + 0.03, gz); for (let k = 0; k < 5; k++) box(0.08, 0.08, 1.4, dark, gx - 0.56 + k * 0.28, gy + 0.06, gz); }      // the grate above, and under it iron rungs and a grey light
        const fy = yAt(gx, gz); for (let k = 0; k < 6; k++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.05), iron); o.position.set(gx, fy + 0.3 + k * (BL.depth - 0.2) / 6, gz - 0.7); UG.add(o); }
        const gl = new THREE.PointLight(0x8a9aa0, 5, 12, 1.6); gl.position.set(gx, fy + 2.4, gz); UG.add(gl); }
      for (const ns of BL.marks.filter((m) => m.t === 'nest')) { const n = nearRun(...ns.at), [nx, nz] = n.at, y = yAt(nx, nz); for (let k = 0; k < 20; k++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.12 + rnd() * 0.3, 0.06, 0.12 + rnd() * 0.25), lam([0x3f372c, 0x5a4b3a, 0x2c2621, 0xbfb7a6][k % 4])); o.position.set(nx + (rnd() - 0.5) * (n.r.ew ? 3 : 1.2), y + 0.04, nz + (rnd() - 0.5) * (n.r.ew ? 1.2 : 3)); o.rotation.y = rnd() * 3; UG.add(o); } }      // goblin litter where the sheet marks their nests
      const south = runs.find((r) => !r.ew && Math.abs(r.b - streamZ) < 1); if (south) { const x = south.c, z = streamZ, y = yAt(x, z), wl = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshLambertMaterial({ color: 0x1e2a2c })); wl.rotation.x = -Math.PI / 2; wl.position.set(x, y - 0.35, z + 3.2); UG.add(wl); const ol = new THREE.PointLight(0x9aa6aa, 6, 16, 1.6); ol.position.set(x, y + 2, z + 2); UG.add(ol); }      // the outfall, grey daylight over the stream
      for (const r of walk) r.dy = 0;
      const nests = BL.marks.filter((m) => m.t === 'nest').map((m) => { const at = nearRun(...m.at).at; return [L.at[0] + at[0], L.at[1] + at[1]]; });
      under = { ox: L.at[0], oz: L.at[1], y: yAt(0, 0), yAt, walk, nests, areas: BL.areas, rooms: {}, ways, foot: ways[0] ? ways[0].foot : [0, 0], group: UG, cur: 0, built: true, line: ['Down the iron rungs under the grate. The drains: brick vaults, walked stooping, scratching everywhere.', 'Up the rungs and out through the grate.'] };
      const sh = zoneData && zoneData.sheets && zoneData.sheets.get(BL.room); if (sh) under.rooms[BL.room] = sh; L.drains = { runs: runs.length, stubs: runs.filter((r) => r.stub).length, ways: ways.length, metres: Math.round(runs.reduce((s2, r) => s2 + r.b - r.a, 0)) }; }
    L.spots.street = [0, 40]; L.spots.road = [0, 600]; L.spots.track = L.spots.gate || [0, 8]; }

  if (P === 'site-z1-39') {      // Wilmot's Fold: a dry-stone ring with one gate, on the high ground; the gatepost cut with notches (a count of days in S.17)
    const w = L.walls[0], gp = M('pillar')[0], gate = gp ? [{ at: gp.at, w: 2.2 }] : [];      // (new: the gate's width)
    for (let i = 1; i < w.pts.length; i++) drywall(w.pts[i - 1], w.pts[i], 1.3, 0.7, gapsOn(w.pts[i - 1], w.pts[i], gate, 2.5).map(([p, q]) => [p, q]));
    if (gp) { const [px, pz] = gp.at, y = H(px, pz), c = L.areas[0].circle, ry = Math.atan2(px - c[0], pz - c[1]); box(0.42, 1.7, 0.38, dryM, px, y + 0.85, pz, ry);
      for (let k = 0; k < 30; k++) box(0.012, 0.03, 0.12, dark, px + Math.sin(ry) * 0.215 + Math.cos(ry) * ((k % 6) - 2.5) * 0.06, y + 0.5 + Math.floor(k / 6) * 0.2, pz + Math.cos(ry) * 0.215 - Math.sin(ry) * ((k % 6) - 2.5) * 0.06, ry + Math.PI / 2);      // the notches (new: how many are drawn; the sheet gives no count)
      blockAt(px, pz, 0.3); L.spots.gate = [px + Math.sin(ry) * 2.5, pz + Math.cos(ry) * 2.5]; } }
}
function buildUpLand(L, zoneData) {
  const [ox, oz] = L.at, G = new THREE.Group(); G.position.set(ox, 0, oz); root.add(G); L.group = G; L.roofs = [];
  const rnd = makeRng(L.plan.length * 7907 + 29), H = (lx, lz) => height(ox + lx, oz + lz);
  const mat = (cv, rx, ry, color) => new THREE.MeshLambertMaterial({ map: tex(cv, rx, ry), color: color || 0xffffff });
  const ashM = mat(ashlarCanvas()), ashS = ashM.clone(), quoinU = new THREE.MeshLambertMaterial({ map: faceMap(), color: 0xa29e94 }), driftU = new THREE.MeshLambertMaterial({ color: 0x615e58, vertexColors: true }), dryM = mat(drystoneCanvas()), woodM = mat(woodTile(), 1, 1, 0x6e5a48), dark = new THREE.MeshLambertMaterial({ color: 0x1c1a19 }), iron = ironMat(0x2e2c2b);
  const slateM = mat(OLDSURF ? fleck(64, '#4d4f52', ['#5c5e60', '#3f4144', '#6a6b6c', '#45474a'], 700, 7, 6, 2) : surfTile('slate')), turfM = mat(OLDSURF ? fleck(32, '#4a4f30', ['#5d6238', '#3c4127', '#6b6a40', '#2f3320'], 220, 3, 1, 4) : surfTile('turf')), heatherM = mat(OLDSURF ? fleck(32, '#4a3b3a', ['#5d4648', '#3c302e', '#6b5258', '#57503a'], 240, 5, 1, 4) : surfTile('heather'));
  const shellM = mat(shellChalk()), chalkM = mat(fleck(64, '#d8d6cc', ['#e8e6dc', '#c8c4b6', '#f0eee6', '#bcb8aa', '#d0ccbc'], 900, 11, 4, 2)),      /* shellM: the Split Kiln's cut, sea-shells in its chalk (sitting 109) */ boneM = new THREE.MeshLambertMaterial({ color: 0xc9c1ad }), soilM = mat(fleck(32, '#3a2f26', ['#4a3c30', '#2c241d', '#52463a'], 200, 13, 2, 2));
  ashS.vertexColors = quoinU.vertexColors = true; const mrnd = makeRng(L.plan.length * 31 + 5), patchS = new THREE.MeshLambertMaterial({ color: 0x3e4043, side: THREE.DoubleSide }), patchW = mat(woodTile(), 1, 1, 0x4f4134), trimU = mat(woodTile(), 1, 1, 0x4a3c30); patchW.side = THREE.DoubleSide;      // its own dice, so nothing else in the land moves      // masonry (sitting 104): the house walls coloured by their height above the ground
  const box = (w, h, d, m, x, y, z, ry = 0) => { const geo = new THREE.BoxGeometry(w, h, d); if (m === ashS) shadeWall(geo, { y0: y - H(x, z), tint: 0.9 + mrnd() * 0.12 }); if (m === ashM || m === ashS || m === dryM || m === chalkM || m === shellM) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4), across = f < 2 ? d : w, up = f === 2 || f === 3 ? d : h; uv.setXY(i, uv.getX(i) * across / 1.6, uv.getY(i) * up / 1.6); } } const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
  const blockAt = (x, z, r) => solid.push({ ax: ox + x, az: oz + z, bx: ox + x, bz: oz + z, r }), wallSolid = (a, b, r = 0.35) => solid.push({ ax: ox + a[0], az: oz + a[1], bx: ox + b[0], bz: oz + b[1], r });
  const S = L.spots = {}, mid = (a) => a.rect ? [(a.rect[0][0] + a.rect[1][0]) / 2, (a.rect[0][1] + a.rect[1][1]) / 2] : a.circle ? a.circle : a.poly ? [a.poly.reduce((s, q) => s + q[0], 0) / a.poly.length, a.poly.reduce((s, q) => s + q[1], 0) / a.poly.length] : [0, 0];
  for (const a of L.areas) if (a.room && zoneData.sheets.get(a.room)) L.rooms[a.room] = zoneData.sheets.get(a.room);
  for (const q of L.labels) if (zoneData.sheets.get(q.room)) L.rooms[q.room] = zoneData.sheets.get(q.room);
  const smokeAt = (x, z, y) => { for (let k = 0; k < 5; k++) { const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false })); sm.position.set(ox + x + (rnd() - 0.5) * 0.4, y + 0.6 + k * 1.0, oz + z); sm.scale.set(1.3 + k * 0.6, 1.3 + k * 0.6, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); } };
  // dry stone in pieces, one instanced mesh, each piece with its cope
  const pieces = [], zoneSegs = segs.filter((q) => !q.land).map((q) => [[q.ax - ox, q.az - oz], [q.bx - ox, q.bz - oz]]);
  const crossings = (a, b, Lw) => { const out = []; for (const [p, q] of zoneSegs) { const d1x = b[0] - a[0], d1z = b[1] - a[1], d2x = q[0] - p[0], d2z = q[1] - p[1], den = d1x * d2z - d1z * d2x; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - a[0]) * d2z - (p[1] - a[1]) * d2x) / den, u = ((p[0] - a[0]) * d1z - (p[1] - a[1]) * d1x) / den; if (t > 0 && t < 1 && u > 0 && u < 1) out.push([t * Lw - 2.2, t * Lw + 2.2]); } return out; };
  const runsOf = (Lw, gaps) => { const runs = []; let c = 0; for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 > c) runs.push([c, g0]); c = Math.max(c, g1); } if (c < Lw) runs.push([c, Lw]); return runs.filter(([p, q]) => q - p > 0.3); };
  const drywall = (a, b, h = 1.35, t = 0.7, gaps = [], tint = 1) => { const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz); if (Lw < 0.1) return; const ux = dx / Lw, uz = dz / Lw;
    for (const [f0, f1] of runsOf(Lw, [...gaps, ...crossings(a, b, Lw)])) { const n = Math.max(1, Math.round((f1 - f0) / 1.3)), l = (f1 - f0) / n;
      for (let i = 0; i < n; i++) { const m = f0 + (i + 0.5) * l, px = a[0] + ux * m, pz = a[1] + uz * m; pieces.push([px, H(px, pz), pz, l + 0.03, h * (0.92 + rnd() * 0.12), t, -Math.atan2(uz, ux), tint]); }
      wallSolid([a[0] + ux * f0, a[1] + uz * f0], [a[0] + ux * f1, a[1] + uz * f1], t / 2); } };
  const gapsOn = (a, b, list, perp = 1.2) => { const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz) || 1, out = []; for (const d of list) { const al = (d.at[0] - a[0]) * dx / Lw + (d.at[1] - a[1]) * dz / Lw, off = Math.abs((d.at[0] - a[0]) * dz / Lw - (d.at[1] - a[1]) * dx / Lw); if (off < perp && al > -d.w / 2 && al < Lw + d.w / 2) out.push([al - d.w / 2, al + d.w / 2, d]); } return out; };
  // a stone wall of dressed or squared stone, standing on its own floor, with its door gaps; sealed doors packed with rubble
  // shortfall 8 (sitting 141, O59): a ruin's broken wall leans where nothing walks against it. Only a piece of a ruin the sheet
  // names (a ragged wall), in a place no beat is staged in, 3 m and more from every way and 2 m from every door, and standing
  // 1.2 m or more; it turns about its own foot, so the stone the party walks against stays where it was. The angles (1.2 to
  // 3.4 degrees, either way) are new. ?oldlean draws them upright, as before.
  const leanRnd = makeRng(14111 + L.plan.length * 31), leanAt = (x, z) => !OLDLEAN && !BEAT_PLANS.has(L.plan) && !L.routes.some((r) => r.pts.some((q, i) => i && segD(x, z, r.pts[i - 1], q) < 3)) && !(R && R.routes.some((r) => r.pts.some((q, i) => i && segD(ox + x, oz + z, r.pts[i - 1], q) < 3)));
  const stoneWall = (a, b, y0, h, t, doorList, o = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz); if (Lw < 0.2) return; const ux = dx / Lw, uz = dz / Lw, ry = -Math.atan2(uz, ux), gs = gapsOn(a, b, doorList); const lean0 = o.ragged ? (1.2 + leanRnd() * 2.2) * (leanRnd() < 0.5 ? -1 : 1) : 0;
    for (const [g0, g1, d] of gs) { const gl = Math.max(0, g0), gr = Math.min(Lw, g1), cx = a[0] + ux * (gl + gr) / 2, cz = a[1] + uz * (gl + gr) / 2;
      if (gr - gl > 0.2 && !o.ragged && d.kind !== 'gate') box(gr - gl, Math.max(0.3, h - 2.2), t, o.m || ashS, cx, y0 + 2.2 + Math.max(0.3, h - 2.2) / 2, cz, ry);      // the lintel over a door
      if (d.kind === 'sealed' || d.kind === 'secret') { for (let i = 0; i < 9; i++) box(0.5 + rnd() * 0.4, 0.35, t * 0.9, o.m || ashS, cx + ux * (rnd() - 0.5) * (gr - gl - 0.4), y0 + 0.2 + Math.floor(i / 3) * 0.4, cz + uz * (rnd() - 0.5) * (gr - gl - 0.4), ry + (rnd() - 0.5) * 0.3); if (d.kind === 'sealed') wallSolid([a[0] + ux * gl, a[1] + uz * gl], [a[0] + ux * gr, a[1] + uz * gr], t / 2); } }      // packed with rubble
    for (const [f0, f1] of runsOf(Lw, gs.map(([p, q]) => [p, q]))) { const n = Math.max(1, Math.round((f1 - f0) / 2.2)), l = (f1 - f0) / n;
      for (let i = 0; i < n; i++) { const m = f0 + (i + 0.5) * l, hh = o.ragged ? Math.max(0.5, h * (0.35 + 0.65 * Math.abs(Math.sin(m * 0.37 + a[0])) * (0.7 + rnd() * 0.3))) : h, px = a[0] + ux * m, pz = a[1] + uz * m, pc = box(l + 0.02, hh, t, o.m || ashS, px, y0 + hh / 2, pz, ry);
        if (o.ragged && hh >= 1.2 && !gs.some(([g0, g1]) => m > g0 - 2 - l / 2 && m < g1 + 2 + l / 2) && leanAt(px, pz)) { leanPiece(pc, -uz, ux, hh, lean0 + (leanRnd() - 0.5) * 0.6); state.leaning = (state.leaning || 0) + 1; } }
      wallSolid([a[0] + ux * f0, a[1] + uz * f0], [a[0] + ux * f1, a[1] + uz * f1], t / 2); } };
  // a gabled roof over a rect, its ridge along the longer side: slate, turf, heather or timber; part of it fallen where said
  const roofOver = (rect, y, kind, broken = 0) => { const [[x0, z0], [x1, z1]] = rect, along = x1 - x0 >= z1 - z0, ha = (along ? x1 - x0 : z1 - z0) / 2 + 0.4, hb = (along ? z1 - z0 : x1 - x0) / 2 + 0.45, rise = Math.max(1.2, hb * 0.6), sl = Math.hypot(hb, rise), m0 = { slate: slateM, turf: turfM, heather: heatherM, timber: mat(woodTile(), 4, 2, 0x5e4c3c) }[kind] || slateM, m = kind === 'timber' ? m0 : perMetre(m0, ha * 2, sl, kind === 'slate' || !kind ? 1.6 : 2.4);      /* sitting 117: slates and turf at their true size */
    const grp = new THREE.Group(); for (const sg of [-1, 1]) { const n = broken ? 4 : 1; for (let i = 0; i < n; i++) { if (broken && rnd() < broken) continue; const pl = broken ? new THREE.Mesh(new THREE.PlaneGeometry(ha * 2 / n, sl), m) : roofPanel(ha * 2, sl, sg, m, mrnd, { sag: 0.07 + 0.015 * ha, patches: kind === 'slate' || kind === 'timber' || !kind ? 2 + Math.floor(mrnd() * 3) : 0, patchM: kind === 'timber' ? patchW : patchS }); pl.material.side = THREE.DoubleSide; pl.position.set(-ha + (i + 0.5) * ha * 2 / n, rise / 2, sg * hb / 2); pl.rotation.x = -sg * Math.atan2(hb, rise); grp.add(pl); } }
    for (const sx of [-1, 1]) { const tg = new THREE.BufferGeometry(), X = sx * (ha - 0.4); tg.setAttribute('position', new THREE.Float32BufferAttribute(sx > 0 ? [X, 0, hb - 0.45, X, 0, -hb + 0.45, X, rise * (hb - 0.45) / hb, 0] : [X, 0, -hb + 0.45, X, 0, hb - 0.45, X, rise * (hb - 0.45) / hb, 0], 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(sx > 0 ? [hb, 0, 0, 0, hb / 2, rise / 1.6] : [0, 0, hb, 0, hb / 2, rise / 1.6], 2)); tg.computeVertexNormals(); const gm = new THREE.Mesh(tg, ashM); gm.material.side = THREE.DoubleSide; grp.add(gm); }
    if (!broken) { const rg = new THREE.Mesh(new THREE.BoxGeometry(ha * 2 + 0.1, 0.2, 0.26), kind === 'turf' || kind === 'heather' ? m : trimU); rg.position.set(0, rise + 0.03, 0); rg.rotation.x = Math.PI / 4; rg.scale.set(1, 0.75, 0.75); grp.add(rg); if (kind !== 'turf' && kind !== 'heather') for (const sg of [-1, 1]) { const fa = new THREE.Mesh(new THREE.BoxGeometry(ha * 2 + 0.04, 0.18, 0.06), trimU); fa.position.set(0, -0.06, sg * (hb + 0.02)); grp.add(fa); } }      // the ridge and the eaves boards (sitting 104)
    grp.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); if (!along) grp.rotation.y = Math.PI / 2; G.add(grp); L.roofs.push({ mesh: grp, rect }); return grp; };
  // a house on its rect: walls standing on its level floor, doors where drawn or one toward the yard (new), its roof
  const house = (a, o = {}) => { const [[x0, z0], [x1, z1]] = a.rect, y0 = (L.flat.find((f) => f.rect === a.rect || (f.rect && f.rect[0][0] === x0 && f.rect[0][1] === z0)) || { y: H((x0 + x1) / 2, (z0 + z1) / 2) }).y, h = o.h || 2.6, t = o.t || 0.6;
    let ds = L.doors.filter((d) => inR(d.at[0], d.at[1], a.rect, 0.8) && !inR(d.at[0], d.at[1], a.rect, -0.8));
    if (!ds.length && o.doorToward) { const [tx, tz] = o.doorToward, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, vx = tx - cx, vz = tz - cz; ds = [Math.abs(vx) / (x1 - x0) > Math.abs(vz) / (z1 - z0) ? { at: [vx > 0 ? x1 : x0, cz], w: 1.2, kind: 'door' } : { at: [cx, vz > 0 ? z1 : z0], w: 1.2, kind: 'door' }]; }
    ds = ds.map((d) => ({ ...d, w: d.kind === 'gate' ? Math.max(3, d.w) : Math.min(1.4, d.w) }));
    const nk0 = G.children.length; for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) stoneWall(p, q, y0, h, t, ds, { ragged: o.ruin, m: o.m });
    if (o.roof && !o.broken) for (const m of G.children.slice(nk0)) if (m.isMesh && m.geometry.type === 'BoxGeometry') markInside(m, (x0 + x1) / 2, (z0 + z1) / 2);      /* sitting 116: a roofed room's inner faces stay clean */
    if (o.smoke && h - 2.2 > 0.3) for (const d of ds) { if (d.kind === 'sealed' || d.kind === 'secret' || d.kind === 'gate') continue; const nx = Math.abs(d.at[0] - x0) < 0.8 ? -1 : Math.abs(d.at[0] - x1) < 0.8 ? 1 : 0, nz = nx ? 0 : Math.abs(d.at[1] - z0) < 0.8 ? -1 : 1, f = sootFilm(d.w, Math.min(1.3, h - 2.25)); f.position.set(d.at[0] + nx * (t / 2 + 0.03), y0 + 2.2, d.at[1] + nz * (t / 2 + 0.03)); f.rotation.y = Math.atan2(nx, nz); G.add(f); if (fireL) fireL.add(ox + d.at[0] + nx * (t / 2 + 0.7), y0 + 1.3, oz + d.at[1] + nz * (t / 2 + 0.7), { gy: y0, power: 6, dist: 7, glow: 0.7, color: 0xffa868, kind: 'door', halo: 0 }); }      /* soot over the door where a fire is kept (sitting 116, new) */
    dress(G, { rect: a.rect, t, H: h, ground: H, gaps: ds, rnd: mrnd, quoinM: o.m ? null : quoinU, ashM: driftU, ruin: !!o.ruin, y0 });      // quoins and ash drifts (sitting 104)
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - t, z1 - z0 - t), mat(tile('road', 256), (x1 - x0) / 2.6, (z1 - z0) / 2.6, 0x8e8a82)); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, y0 + 0.02, (z0 + z1) / 2); G.add(fl);
    if (o.roof) roofOver(a.rect, y0 + h, o.roof, o.broken || 0);
    if (o.smoke) { const cx = x0 + t, cz = (z0 + z1) / 2; box(0.9, h + 2.2, 0.9, ashM, cx, y0 + (h + 2.2) / 2, cz); smokeAt(cx, cz, y0 + h + 2.3); const cr = sootCrown(0.9, 0.9); cr.position.set(cx, y0 + h + 2.2, cz); G.add(cr); }
    return { y0, doors: ds }; };
  const bare = (x, z, h, n = 5, m = woodM) => { const y = H(x, z); const tr = box(0.22, h, 0.22, m, x, y + h / 2, z); for (let i = 0; i < n; i++) { const a = i * 2.4 + x, br = box(0.07, h * 0.4, 0.07, m, x + Math.cos(a) * 0.5, y + h * (0.55 + i * 0.07), z + Math.sin(a) * 0.5); br.rotation.set(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7); } blockAt(x, z, 0.3); return tr; };
  const P = L.plan, A = (k) => L.areas.filter((a) => a.k === k);
  if (P === 'saint-veys-fold') {      // the hospice: the long wall by the road with its one gate, the cobbled court, the timber-roofed dormitory at the front with the gate through it, the low stone range at the back, its doors packed with rubble, three small stone rooms along the side wall, the chapel entrance walled with dressed stone
    const outer = L.walls.find((w) => w.pts.length > 3), court = A('yard')[0], cc = mid(court);
    for (let i = 1; i < outer.pts.length; i++) stoneWall(outer.pts[i - 1], outer.pts[i], H(...outer.pts[i - 1]) - 0.1, 3.2, 0.8, L.doors);
    const dorm = L.areas.find((a) => a.z === 3), range = L.areas.find((a) => a.z === 5), chapel = L.areas.find((a) => a.z === 4), houses6 = L.areas.find((a) => a.z === 6);
    const dm = house(dorm, { h: 3.4, roof: 'timber', t: 0.7 }); const rg = house(range, { h: 2.4, roof: 'slate', t: 0.8 }); house(chapel, { h: 3.0, t: 0.8, roof: 'slate' });
    { const [[x0, z0], [x1, z1]] = houses6.rect, n = 3, w = (x1 - x0) / n; for (let i = 0; i < n; i++) house({ rect: [[x0 + i * w + 0.4, z0], [x0 + (i + 1) * w - 0.4, z0 + Math.min(10, z1 - z0)]] }, { h: 2.4, roof: 'slate', doorToward: cc, smoke: i === 1 }); }      // the Fold's people: three small stone rooms against the side wall
    { const [[x0, z0], [x1, z1]] = court.rect, y = H(cc[0], cc[1]); const cb = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat(fleck(64, '#6c6a64', ['#7c7a72', '#5a5852', '#888680', '#4c4a46'], 900, 17, 5, 4), (x1 - x0) / 4, (z1 - z0) / 4)); cb.rotation.x = -Math.PI / 2; cb.position.set(cc[0], y + 0.03, cc[1]); G.add(cb); }      // the cobbled court
    for (const m of L.marks) { const [mx, mz] = m.at, y = dm.y0;
      if (m.t === 'bed') { box(1.9, 0.08, 0.8, mat(woodTile(), 1, 1, 0x4a3d30), mx, y + 0.3, mz); for (const s of [-0.85, 0.85]) box(0.08, 0.3, 0.7, dark, mx + s, y + 0.15, mz); box(1.2, 0.1, 0.7, new THREE.MeshLambertMaterial({ color: 0x6d6255 }), mx + 0.25, y + 0.38, mz); }
      else if (m.t === 'furnace') { box(0.9, 1.0, 0.9, iron, mx, y + 0.5, mz); const f = box(0.4, 0.3, 0.05, new THREE.MeshBasicMaterial({ color: 0xff9a40 }), mx + 0.46, y + 0.45, mz, Math.PI / 2); const l = new THREE.PointLight(0xff8a40, 16, 10, 1.5); l.position.set(mx + 1, y + 1.2, mz); G.add(l); box(0.2, 3.0, 0.2, iron, mx, y + 2.4, mz); blockAt(mx, mz, 0.6); S.fire = [mx + 1.6, mz]; }
      else if (m.t === 'loot') { for (let i = 0; i < 7; i++) box(0.4 + rnd() * 0.5, 0.3 + rnd() * 0.3, 0.4 + rnd() * 0.4, new THREE.MeshLambertMaterial({ color: [0x6b5d48, 0x5a4e3c, 0x7a6a50, 0x4a4034, 0x8a8478][i % 5] }), mx + (rnd() - 0.5) * 1.6, rg.y0 + 0.2, mz + (rnd() - 0.5) * 1.2, rnd() * 3); }
      else if (m.t === 'nest') { for (let i = 0; i < 20; i++) box(0.2 + rnd() * 0.4, 0.08, 0.2 + rnd() * 0.4, new THREE.MeshLambertMaterial({ color: [0x3f372c, 0x5a4b3a, 0x2c2621, 0xbfb7a6][i % 4] }), mx + (rnd() - 0.5) * 2.2, rg.y0 + 0.06, mz + (rnd() - 0.5) * 1.8, rnd() * 3); for (let i = 0; i < 5; i++) box(0.05, 0.05, 0.5, boneM, mx + (rnd() - 0.5) * 1.6, rg.y0 + 0.1, mz + (rnd() - 0.5) * 1.4, rnd() * 3); } }
    // the painted ceiling: under the dormitory's roof, a summer sky in planks: blue, clouds, swallows, a gold sun with a face
    { const [[x0, z0], [x1, z1]] = dorm.rect;      /* sitting 108: the painted planks at a finer grain (words.js) */
      const ce = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 1, z1 - z0 - 1), new THREE.MeshLambertMaterial({ map: sharp(paintedSky(x1 - x0 - 1, z1 - z0 - 1)) })); ce.rotation.x = Math.PI / 2; ce.position.set((x0 + x1) / 2, dm.y0 + 3.3, (z0 + z1) / 2); G.add(ce); }      // it faces down: seen only from under it
    S.gate = L.doors.find((d) => d.kind === 'gate') ? [L.doors.find((d) => d.kind === 'gate').at[0] - 2.5, L.doors.find((d) => d.kind === 'gate').at[1]] : cc; S.court = cc; S.track = S.gate; }
  if (P === 'split-kiln') {      // two limekilns at the foot of a chalk cut, the yard of beaten chalk, the cottages and the fuel shed below them
    const yard = A('yard')[0], yc = mid(yard);
    for (const a of L.areas.filter((x) => x.k === 'room' && x.rect)) house(a, { h: 2.3, roof: a.z === 4 ? 'timber' : 'slate', doorToward: yc, smoke: !a.z && a.rect[0][1] > -3 });
    for (const w of L.walls) { const a = w.pts[0], b = w.pts[w.pts.length - 1], f = L.flat.find((x) => x.rect && inR(a[0], a[1], x.rect, 0.2)); stoneWall(a, b, f ? f.y : H(...a), 2.3, 0.4, []); }      // the partitions between the cottages
    const kilnAt0 = (a, split) => { const [cx, cz, r] = a.circle, y = (L.flat.find((f) => f.circle === a.circle || (f.circle && f.circle[0] === cx)) || { y: H(cx, cz) }).y, hh = r * 1.9, n = 18;      // a squat stone tower, battered in toward its lip
      for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2; if (split && Math.abs(Math.sin((am - 0.9) / 2)) < 0.1) continue;      // the crack, lip to firemouth, wide enough to walk into
        const isMouth = !split && Math.abs(am - Math.PI / 2) < 0.2, seg = box(2 * Math.PI * r / n + 0.05, isMouth ? hh - 1.4 : hh, 0.9, ashM, cx + Math.cos(am) * (r - 0.45), y + (isMouth ? 1.4 + (hh - 1.4) / 2 : hh / 2), cz + Math.sin(am) * (r - 0.45), -am + Math.PI / 2); seg.rotation.x = 0; seg.scale.z = 1; }
      for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; if (split && Math.abs(Math.sin(((a0 + a1) / 2 - 0.9) / 2)) < 0.1) continue; solid.push({ ax: ox + cx + Math.cos(a0) * (r - 0.4), az: oz + cz + Math.sin(a0) * (r - 0.4), bx: ox + cx + Math.cos(a1) * (r - 0.4), bz: oz + cz + Math.sin(a1) * (r - 0.4), r: 0.45 }); }
      if (!split) { const fm = box(1.0, 1.1, 0.2, new THREE.MeshBasicMaterial({ color: 0xfff2d0 }), cx, y + 0.6, cz + r - 0.15); const l = new THREE.PointLight(0xffe2b0, 40, 22, 1.4); l.position.set(cx, y + 1.2, cz + r + 1.2); G.add(l); litFires.push([ox + cx, oz + cz + r + 1]); const top = new THREE.Mesh(new THREE.CircleGeometry(r - 0.9, 16), new THREE.MeshLambertMaterial({ color: 0x3a302a, emissive: 0x5a1e08 })); top.rotation.x = -Math.PI / 2; top.position.set(cx, y + hh - 0.4, cz); G.add(top); smokeAt(cx, cz, y + hh); S.kiln = [cx, cz + r + 2]; S.fire = S.kiln; }
      else { S.crack = [cx + Math.cos(0.9) * (r + 1.5), cz + Math.sin(0.9) * (r + 1.5)]; for (let i = 0; i < 8; i++) box(0.6 + rnd() * 0.5, 0.4, 0.5, ashM, cx + (rnd() - 0.5) * r, y + 0.2, cz + (rnd() - 0.5) * r, rnd() * 3); } };
    // each kiln is its own group, so it can be cut down to a stump while the party is behind it from the camera
    const kilnAt = (a, split) => { const n0 = G.children.length, [cx, cz, r] = a.circle, y = (L.flat.find((f) => f.circle === a.circle || (f.circle && f.circle[0] === cx)) || { y: H(cx, cz) }).y; kilnAt0(a, split);
      const T = new THREE.Group(); T.position.set(cx, y, cz); for (const o of G.children.slice(n0)) { o.position.x -= cx; o.position.y -= y; o.position.z -= cz; T.add(o); } G.add(T); cutaways.push({ g: T, x: ox + cx, z: oz + cz, r }); };
    for (const a of L.areas.filter((x) => x.circle)) kilnAt(a, a.k === 'ruin');
    // the dead man's place (atlas, new as a site): the worker an untrained correction killed; his tools left where he fell beside the
    // working kiln's draw-hole, lime thrown over them every year. Sitting 109; new: which side of the draw-hole, the tools' count and shapes.
    { const wk = L.areas.find((x) => x.circle && x.k !== 'ruin'); if (wk) { const [cx, cz, rr] = wk.circle, dr = makeRng(1718), px = cx + rr + 0.7, pz = cz + rr * 0.55, gy = H(px, pz), lime = new THREE.MeshLambertMaterial({ color: 0xe8e4d8, emissive: 0x141412 }), crust = new THREE.MeshLambertMaterial({ color: 0xcfc9b8 }), D = new THREE.Group(); D.position.set(px, gy, pz); G.add(D);
      const put2 = (geo, m, x, yy, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, yy, z); o.rotation.set(rx, ry, rz); D.add(o); return o; };
      for (let k = 0; k < 3; k++) { const o = put2(new THREE.SphereGeometry(0.9 - k * 0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), k ? lime : crust, (dr() - 0.5) * 0.4, 0, (dr() - 0.5) * 0.4); o.scale.set(1.4, 0.09 + k * 0.03, 1.0); }      // a year's lime on each year's, the oldest crusted
      for (let k = 0; k < 14; k++) { const a = dr() * 6.28, d = 0.3 + dr() * 1.0, o = put2(new THREE.DodecahedronGeometry(0.06 + dr() * 0.09, 0), k % 3 ? lime : crust, Math.cos(a) * d * 1.3, 0.03, Math.sin(a) * d, dr() * 3, dr() * 3, 0); o.scale.y = 0.6; }      // lumps where it was thrown
      for (let k = 0; k < 5; k++) { const o = put2(new THREE.CircleGeometry(0.4 + dr() * 0.5, 9), new THREE.MeshLambertMaterial({ color: 0xdcd8cc, transparent: true, opacity: 0.75, depthWrite: false }), (dr() - 0.5) * 2.6, 0.02, (dr() - 0.5) * 2.0, -Math.PI / 2, 0, dr() * 3); o.scale.set(1.4, 0.8, 1); }      // the dust it left on the ground
      put2(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 6), crust, 0.1, 0.16, 0.05, 0, 0.5, Math.PI / 2); put2(new THREE.BoxGeometry(0.34, 0.05, 0.12), crust, 1.28 * Math.cos(0.5), 0.16, -1.28 * Math.sin(0.5), 0, 0.5, 0);      // the long draw-rake, its blade out of the heap
      put2(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), crust, -0.35, 0.2, 0.32, 0, -0.9, Math.PI / 2 - 0.08); put2(new THREE.BoxGeometry(0.24, 0.03, 0.3), crust, -0.82, 0.18, 0.2, 0.1, -0.9, 0);      // a shovel
      { const rg = put2(new THREE.TorusGeometry(0.26, 0.03, 6, 18), crust, 0.45, 0.2, -0.38); rg.rotation.x = Math.PI / 2 - 0.25; }      // the riddle, its mesh gone
      put2(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 6), new THREE.MeshLambertMaterial({ color: 0x5a5650 }), -0.2, 0.14, -0.45, Math.PI / 2, 0.2, 0); } }
    // the chalk cut: a white face going up behind the kilns, in benches, along the far edges of the cut
    for (const a of A('snow')) { const pts = a.poly || [[a.rect[0][0], a.rect[0][1]], [a.rect[1][0], a.rect[0][1]], [a.rect[1][0], a.rect[1][1]], [a.rect[0][0], a.rect[1][1]]], zmin = Math.min(...pts.map((q) => q[1])), xmax = Math.max(...pts.map((q) => q[0]));
      for (const [p, q] of pts.map((pp, i) => [pp, pts[(i + 1) % pts.length]])) { const north = Math.abs(p[1] - zmin) < 0.5 && Math.abs(q[1] - zmin) < 0.5, east = Math.abs(p[0] - xmax) < 0.5 && Math.abs(q[0] - xmax) < 0.5; if (!north && !east) continue;
        const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / 2.5)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, px = p[0] + dx * t, pz = p[1] + dz * t, y = H(px, pz); for (let k = 0; k < 4; k++) { const hh = 2.4 + rnd() * 1.4, dd = 1.6 + rnd() * 1.2, jog = (rnd() - 0.5) * 0.9; const o = box(l / n + 0.3 + rnd() * 0.6, hh, dd, shellM, px + (east ? k * 1.7 + jog : jog * 0.4), y + k * 2.4 + hh / 2 - 0.3, pz - (north ? k * 1.7 + jog : jog * 0.4), -Math.atan2(dz, dx) + (rnd() - 0.5) * 0.12); o.rotation.z = (rnd() - 0.5) * 0.06; } }
        wallSolid(p, q, 1.0); } }
    for (const a of A('water').filter((x) => x.rect)) { const [[x0, z0], [x1, z1]] = a.rect, c = mid(a), y = H(...c); const wtr = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshPhongMaterial({ color: 0xb4beb4, emissive: 0x151a18, specular: 0x8a948e, shininess: 90 })); wtr.rotation.x = -Math.PI / 2; wtr.position.set(c[0], y + 0.04, c[1]); G.add(wtr); const edge = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.5, z1 - z0 + 0.5), new THREE.MeshLambertMaterial({ color: 0x6f7770 })); edge.rotation.x = -Math.PI / 2; edge.position.set(c[0], y + 0.02, c[1]); G.add(edge); for (let i = 0; i < 22; i++) { const t = i / 22, side = i % 4, px = side < 2 ? x0 + (x1 - x0) * ((t * 4) % 1) : side === 2 ? x0 - 0.2 : x1 + 0.2, pz = side === 0 ? z0 - 0.2 : side === 1 ? z1 + 0.2 : z0 + (z1 - z0) * ((t * 4) % 1); box(0.5 + rnd() * 0.6, 0.18 + rnd() * 0.2, 0.4 + rnd() * 0.4, chalkM, px, y + 0.1, pz, rnd() * 3); } for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.12 + rnd() * 0.25, 7), new THREE.MeshLambertMaterial({ color: 0xe4e2d8 })); f.rotation.x = -Math.PI / 2; f.position.set(x0 + 0.5 + rnd() * (x1 - x0 - 1), y + 0.06, z0 + 0.4 + rnd() * (z1 - z0 - 0.8)); G.add(f); } for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) wallSolid(p, q, 0.3); }      // the pool in the cut, milky with lime
    for (const a of A('rock')) { const c = mid(a); for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + i * 0.3, 0), chalkM); o.position.set(c[0] + (i - 1) * 1.6, H(...c) + 0.8, c[1]); o.rotation.set(i, i * 2, 0); G.add(o); } blockAt(c[0], c[1], 2.4); }
    for (const m of L.marks.filter((x) => x.t === 'nest')) { const [mx, mz] = m.at; for (let i = 0; i < 16; i++) box(0.3 + rnd() * 0.5, 0.12, 0.3 + rnd() * 0.5, new THREE.MeshLambertMaterial({ color: [0xd8d4c6, 0x9a968a, 0x6a645a, 0xbfb7a6][i % 4] }), mx + (rnd() - 0.5) * 2.4, H(mx, mz) + 0.08, mz + (rnd() - 0.5) * 2, rnd() * 3); for (let i = 0; i < 4; i++) box(0.08, 0.08, 0.8, boneM, mx + (rnd() - 0.5) * 2, H(mx, mz) + 0.12, mz + (rnd() - 0.5) * 2, rnd() * 3); }      // the troll's lie in the cut: bones in the chalk
    S.yard = yc; S.track = yc; }
  if (P === 'charcoal-lodge') {      // a low stone lodge in a clearing of old burning floors, white birch close all round
    const lodge = L.areas.find((a) => a.z === 3), bay = L.areas.find((a) => a.z === 4), [[x0, z0], [x1, z1]] = lodge.rect, y0 = L.flat.find((f) => f.rect && f.rect[0][0] === x0).y;
    const inner = L.walls.find((w) => w.pts.length === 2), xs = inner ? inner.pts[0][0] : (x0 + x1) / 2;
    stoneWall([x0, z0], [x1, z0], y0, 2.6, 0.7, []); stoneWall([x1, z0], [x1, z1], y0, 2.6, 0.7, []);      // the standing rear wall
    stoneWall([x1, z1], [x0, z1], y0, 2.0, 0.6, [{ at: [(xs + x1) / 2, z1], w: 0.8, kind: 'door' }, { at: [(x0 + xs) / 2, z1], w: 3.5, kind: 'door' }], { ragged: true }); stoneWall([x0, z1], [x0, z0], y0, 2.0, 0.6, [], { ragged: true });      // the damaged outer walls; a door only a frame wide
    if (inner) stoneWall(inner.pts[0], inner.pts[1], y0, 2.4, 0.6, [{ at: [xs, (z0 + z1) / 2], w: 0.9, kind: 'door' }]);
    roofOver([[xs, z0], [x1, z1]], y0 + 2.4, 'turf', 0.45);      // the turf roof, half fallen
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 1, z1 - z0 - 1), soilM); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, y0 + 0.02, (z0 + z1) / 2); G.add(fl);
    house(bay, { h: 2.0, roof: 'turf', doorToward: [(x0 + x1) / 2, z1 + 6] });
    for (const m of L.marks) { const [mx, mz] = m.at; if (m.t === 'tree') bare(mx, mz, 9 + rnd() * 4, 6, mat(woodTile(), 1, 3, 0xe6e2d8));
      else if (m.t === 'well') { const y = H(mx, mz); for (let i = 0; i < 9; i++) box(0.5, 0.35, 0.4, ashM, mx + Math.cos(i * 0.7) * 0.9, y + 0.17, mz + Math.sin(i * 0.7) * 0.7, i * 0.7); const w = new THREE.Mesh(new THREE.CircleGeometry(0.7, 12), new THREE.MeshLambertMaterial({ color: 0x223034 })); w.rotation.x = -Math.PI / 2; w.position.set(mx, y + 0.08, mz); G.add(w); blockAt(mx, mz, 0.9); S.spring = [mx - 1.6, mz]; } }
    // the burning floors: black earth in rings, a ring of old clamp-turf round each, charcoal crumbs (new: the rings, the crumbs)
    for (const a of A('void')) { const [cx, cz, r] = a.circle; for (let i = 0; i < 26; i++) { const an = i / 26 * Math.PI * 2, rr = r + 0.4; box(1.4, 0.25, 0.6, turfM, cx + Math.cos(an) * rr, H(cx + Math.cos(an) * rr, cz + Math.sin(an) * rr) + 0.1, cz + Math.sin(an) * rr, -an); }
      for (let i = 0; i < 30; i++) { const an = rnd() * 6.283, rr = Math.sqrt(rnd()) * r; box(0.2, 0.06, 0.14, dark, cx + Math.cos(an) * rr, H(cx + Math.cos(an) * rr, cz + Math.sin(an) * rr) + 0.03, cz + Math.sin(an) * rr, rnd() * 3); } }
    // the birch: white trunks in every direction, close enough to touch two at once, round the clearing
    const [[bx0, bz0], [bx1, bz1]] = L.bounds, trunks = [], clear = (x, z) => A('void').some((a) => Math.hypot(x - a.circle[0], z - a.circle[1]) < a.circle[2] + 3) || inR(x, z, lodge.rect, 4) || inR(x, z, bay.rect, 4) || nearWay(ox + x, oz + z).d < 2.4;
    for (let i = 0; i < 6000 && trunks.length < 1100; i++) { const x = bx0 - 28 + rnd() * (bx1 - bx0 + 56), z = bz0 - 28 + rnd() * (bz1 - bz0 + 56); if (clear(x, z)) continue; const inside = inR(x, z, L.bounds); if (inside && rnd() < 0.55) continue; trunks.push([x, H(x, z), z, 6 + rnd() * 5]); }
    { const bark = document.createElement('canvas'); bark.width = 8; bark.height = 32; const c = bark.getContext('2d'); c.fillStyle = '#ddd9cf'; c.fillRect(0, 0, 8, 32); for (let i = 0; i < 14; i++) { c.fillStyle = '#2b2925'; c.fillRect((i * 3) % 8, (i * 7) % 32, 2 + (i % 3), 1); }
      const tg = new THREE.CylinderGeometry(0.08, 0.14, 1, 6); tg.translate(0, 0.5, 0); const im = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial({ map: tex(bark, 1, 4) }), trunks.length), tw = new THREE.InstancedMesh(twigCrown(), sway(new THREE.MeshLambertMaterial({ map: tex(twigCanvas()), alphaTest: 0.4, side: THREE.DoubleSide, color: 0xb8a8a4 }), 5, 6), trunks.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      trunks.forEach(([x, y, z, h], i) => { q.setFromEuler(e.set((rnd() - 0.5) * 0.1, 0, (rnd() - 0.5) * 0.1)); m4.compose(new THREE.Vector3(ox + x, y - 0.1, oz + z), q, new THREE.Vector3(1, h, 1)); im.setMatrixAt(i, m4); m4.compose(new THREE.Vector3(ox + x, y + h * 0.45, oz + z), q.setFromEuler(e.set(0, rnd() * 3, 0)), new THREE.Vector3(1, h * 0.17, 1)); tw.setMatrixAt(i, m4); if (inR(x, z, L.bounds, 12)) solid.push({ ax: ox + x, az: oz + z, bx: ox + x, bz: oz + z, r: 0.25 }); });      // the twigs a purple haze at the top, bare for the winter
      for (const o of [im, tw]) { o.frustumCulled = false; root.add(o); state.surfaceOnly.push(o); } }
    S.lodge = [xs - 2, z1 + 2]; S.track = S.lodge; S.fire = [(xs + x1) / 2, (z0 + z1) / 2]; L.birch = trunks.length; }
  if (P === 'last-gardens') {      // six stone cottages inside a walled kitchen garden, its wall built higher with whatever the House could spare or lose
    const outer = L.walls.find((w) => w.pts.length > 3), wb = [];
    for (let i = 1; i < outer.pts.length; i++) { const a = outer.pts[i - 1], b = outer.pts[i], y0 = H(...a) - 0.1; stoneWall(a, b, y0, 2.2, 0.7, L.doors); const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
      for (const [f0, f1] of runsOf(l, gapsOn(a, b, L.doors).map(([p, q]) => [p, q]))) for (let m = f0 + 0.4; m < f1 - 0.3; m += 0.7) { const px = a[0] + ux * m, pz = a[1] + uz * m, k = rnd(), y = H(px, pz) + 2.2;      // the raising: roof tiles, broken quernstones, carved lintel
        if (k < 0.55) box(0.62, 0.28 + rnd() * 0.3, 0.5, new THREE.MeshLambertMaterial({ color: [0x7a4a36, 0x6a3e2e, 0x8a5a42][Math.floor(rnd() * 3)] }), px, y + 0.25, pz, -Math.atan2(uz, ux) + (rnd() - 0.5) * 0.2);
        else if (k < 0.8) { const qn = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12), ashM); qn.rotation.x = Math.PI / 2; qn.rotation.z = -Math.atan2(uz, ux); qn.position.set(px, y + 0.34, pz); G.add(qn); }
        else box(0.66, 0.35, 0.5, mat(ashlarCanvas(), 1, 1, 0xd0c8b4), px, y + 0.18, pz, -Math.atan2(uz, ux)); } }
    const garden = L.areas.find((a) => a.k === 'garden' && a.rect && a.rect[1][0] - a.rect[0][0] > 60), gc = mid(garden);
    for (const a of L.areas.filter((x) => x.k === 'garden' && x !== garden)) { const [[x0, z0], [x1, z1]] = a.rect, y = H(...mid(a)), sm = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.8, z1 - z0 - 0.8), mat(soilM.map.image, (x1 - x0) / 2, (z1 - z0) / 2)); sm.rotation.x = -Math.PI / 2; sm.position.set((x0 + x1) / 2, y + 0.06, (z0 + z1) / 2); G.add(sm);
      for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { const g = Math.hypot(q[0] - p[0], q[1] - p[1]) > 15 ? [[Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 - 0.7, Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 + 0.7]] : []; drywall(p, q, 0.6, 0.45, g); }      // a walled plot, a gap in its long sides (new)
      const green = a.z === 2 || rnd() < 0.7; if (green) { const n = Math.round((x1 - x0) * (z1 - z0) / 2.4); for (let i = 0; i < n; i++) { const cx = x0 + 1 + rnd() * (x1 - x0 - 2), cz = z0 + 1 + rnd() * (z1 - z0 - 2), cb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 4), new THREE.MeshLambertMaterial({ color: [0x4f6a3a, 0x5e7a44, 0x3e5a30][i % 3] })); cb.scale.y = 0.6; cb.position.set(cx, y + 0.18, cz); G.add(cb); }
        for (let fx = x0 + 2; fx < x1 - 1; fx += 4) { box(0.08, 1.3, 0.08, woodM, fx, y + 0.65, z0 + 1); box(0.08, 1.3, 0.08, woodM, fx, y + 0.65, z1 - 1); } const scr = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 3, z1 - z0 - 1.6), new THREE.MeshLambertMaterial({ color: 0xb8b4aa, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); scr.rotation.x = -Math.PI / 2; scr.position.set((x0 + x1) / 2, y + 1.3, (z0 + z1) / 2); G.add(scr); } }      // green leaves under ash-screens on frames
    for (const a of L.areas.filter((x) => x.k === 'room')) house(a, a.z === 6 ? { h: 2.2, roof: 'timber', doorToward: gc } : { h: 2.5, roof: 'slate', doorToward: gc, smoke: true });      // the two inhabited houses, heated; the storage shed
    for (const a of A('ruin')) house(a, { h: 2.4, roof: 'slate', broken: 0.5, doorToward: [mid(a)[0], mid(a)[1] + 10] });      // four cottages with no doors, their windows packed with rubble (two drawn)
    for (const a of A('ruin')) { const [[x0, z0], [x1, z1]] = a.rect; for (let i = 0; i < 8; i++) box(0.5, 0.4, 0.6, ashM, (x0 + x1) / 2 + (i % 4 - 1.5) * 0.4, H(...mid(a)) + 0.2 + Math.floor(i / 4) * 0.4, z1, 0); wallSolid([x0, z1], [x1, z1], 0.4); }      // the doorways packed too
    for (const a of A('water').filter((x) => x.rect)) { const [[x0, z0], [x1, z1]] = a.rect, c = mid(a), y = H(...c); for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { box(Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.5, 0.7, 0.5, ashM, (p[0] + q[0]) / 2, y + 0.35, (p[1] + q[1]) / 2, -Math.atan2(q[1] - p[1], q[0] - p[0])); wallSolid(p, q, 0.3); } const w = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({ color: 0x1e2a2c })); w.rotation.x = -Math.PI / 2; w.position.set(c[0], y + 0.45, c[1]); G.add(w); S.cistern = [c[0], z1 + 1.4]; }
    for (const m of L.marks) { const [mx, mz] = m.at; if (m.t === 'tree') { bare(mx, mz, 4.5, 7, mat(woodTile(), 1, 2, 0x5a4636)); S.tree = [mx + 1.5, mz]; } else if (m.t === 'stone') { const y = H(mx, mz); box(1.4, 0.5, 0.5, ashM, mx, y + 0.25, mz); blockAt(mx, mz, 0.6); S.stone = S.stone || [mx, mz + 1]; } else if (m.t === 'loot') { for (let i = 0; i < 5; i++) box(0.5, 0.4, 0.4, new THREE.MeshLambertMaterial({ color: [0x6b5d48, 0x5a4e3c, 0x7a6a50][i % 3] }), mx + (rnd() - 0.5) * 1.2, H(mx, mz) + 0.2, mz + (rnd() - 0.5), rnd() * 3); } }
    { const sh = L.areas.find((a) => a.z === 6 && a.rect); if (sh) { const [[x0, z0], [x1, z1]] = sh.rect, cx = (x0 + x1) / 2 + 2.6, cz = (z0 + z1) / 2 - 0.6; gardenShed(G, cx, cz, H(cx, cz)); } }      /* sitting 110: the storage shed's inspection */
    S.beds = gc; S.track = L.doors[0] ? [L.doors[0].at[0], L.doors[0].at[1] + 2] : gc; S.gate = S.track; }
  if (P === 'bent-span') {      // a stone bridge with a settled arch over a warm gorge; timbers laid in a lane over the damage; the shelter and its winch
    const g = L.gorge, y0 = (lx, lz) => L.pl[0] + L.pl[1] * lx + L.pl[2] * lz + 0.12, deck = A('deck')[0], dx0 = -3.2, dx1 = 3.2, span = (() => { const b = polySpanZ(g.band, 0); return b || [-60, -24]; })(), pier = L.marks.find((m) => m.t === 'pillar');
    const springs = [span[0], pier ? pier.at[1] : (span[0] + span[1]) / 2, span[1]].sort((p, q) => p - q), roadY = (z) => height(ox, oz + z) - 0.05;
    for (let z = span[0]; z < span[1]; z += 1) { const zc = z + 0.5, ry = roadY(zc); let bottom = y0(0, zc) - g.depth;      // the spandrels down to the arch rings
      for (let i = 1; i < springs.length; i++) { const a0 = springs[i - 1], a1 = springs[i]; if (zc < a0 || zc > a1) continue; const hs = (a1 - a0) / 2, t = (zc - (a0 + a1) / 2) / hs, rise = Math.min(hs, g.depth - 1.6) * Math.sqrt(Math.max(0, 1 - t * t)); bottom = y0(0, zc) - g.depth + 0.4 + rise - (i === 1 ? 0.5 : 0); }      // the larger arch has settled half a metre (new)
      const top = ry - 0.25, hh = Math.max(0.3, top - bottom); box(dx1 - dx0, hh, 1.02, ashM, 0, bottom + hh / 2, zc); }
    if (pier) { const pz = pier.at[1], b = y0(0, pz) - g.depth - 0.3; box(dx1 - dx0 + 1.2, 3, 2.6, ashM, 0, b + 1.5, pz); for (const s of [-1, 1]) { const cw = box(1.4, 2.6, 1.4, ashM, s * 0, b + 1.3, pz + s * 1.8, Math.PI / 4); } }      // the pier, its cutwaters
    for (const s of [-1, 1]) for (let z = span[0] - 3; z < span[1] + 3; z += 1.5) { const ry = roadY(z + 0.75); box(0.45, 0.95, 1.52, ashM, s * (dx1 - 0.2), ry + 0.45, z + 0.75); }      // the parapets
    for (const s of [-1, 1]) solid.push({ ax: ox + s * (dx1 - 0.2), az: oz + span[0] - 3, bx: ox + s * (dx1 - 0.2), bz: oz + span[1] + 3, r: 0.25 });
    { const zs = springs[0] + 4, ze = springs[1] - 2; for (let z = zs; z < ze; z += 0.34) box(1.9, 0.1, 0.3, woodM, 0, roadY(z) + 0.09, z); for (const s of [-1, 1]) box(0.12, 0.08, ze - zs, woodM, s * 0.9, roadY((zs + ze) / 2) + 0.16, (zs + ze) / 2); }      // the timbered lane, room for a handcart and no more
    // the warm water, steam lifting off it; moss and fern on the walls
    { const xs = [L.bounds[0][0] - 30, L.bounds[1][0] + 30], segsN = 24, P2 = [], I = []; for (let i = 0; i <= segsN; i++) { const x = xs[0] + (xs[1] - xs[0]) * i / segsN, w = polySpanZ(g.water, Math.max(L.bounds[0][0] + 0.1, Math.min(L.bounds[1][0] - 0.1, x))) || [-50, -36], y = y0(x, (w[0] + w[1]) / 2) - g.depth + 0.4; P2.push(x, y, w[0] - 0.5, x, y, w[1] + 0.5); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); wg.setIndex(I); wg.computeVertexNormals(); const wm = new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ color: 0x3e5a58, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); G.add(wm);
      for (let i = 0; i < 26; i++) { const x = L.bounds[0][0] + rnd() * (L.bounds[1][0] - L.bounds[0][0]), w = polySpanZ(g.water, x); if (!w) continue; const z = w[0] + rnd() * (w[1] - w[0]), sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xf2efe8, opacity: 0.3 })); sm.position.set(ox + x, y0(x, z) - g.depth + 1.6 + (i % 3) * 1.4, oz + z); sm.scale.set(7 + rnd() * 4, 5, 1); sm.userData = { y0: sm.position.y, k: i % 4 }; root.add(sm); smoke.push(sm); }
      const fern = document.createElement('canvas'); fern.width = 24; fern.height = 16; { const c = fern.getContext('2d'); for (let i = 0; i < 9; i++) { c.strokeStyle = ['#4f7a3a', '#3e6a30', '#5e8a44'][i % 3]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(12, 16); c.quadraticCurveTo(12 + (i - 4) * 1.5, 8, 12 + (i - 4) * 2.6, 2 + Math.abs(i - 4)); c.stroke(); } }
      const fm = new THREE.MeshLambertMaterial({ map: tex(fern), alphaTest: 0.5, side: THREE.DoubleSide }), fgeo = new THREE.PlaneGeometry(1.2, 0.8); fgeo.translate(0, 0.35, 0); const fl = []; for (let i = 0; i < 3000 && fl.length < 900; i++) { const x = L.bounds[0][0] + rnd() * (L.bounds[1][0] - L.bounds[0][0]), z = L.bounds[0][1] + rnd() * (L.bounds[1][1] - L.bounds[0][1]), gg = gorgeAt(L, x, z); if (gg === null || gg < -g.depth + 0.4 || gg > -0.8 || Math.abs(x) < 4) continue; fl.push([x, H(x, z), z, 0.7 + rnd() * 0.8]); }
      const fi = new THREE.InstancedMesh(fgeo, sway(fm, 1.6), fl.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); fl.forEach(([x, y, z, s2], i) => { q.setFromEuler(new THREE.Euler(0, rnd() * 3, 0)); m4.compose(new THREE.Vector3(ox + x, y, oz + z), q, new THREE.Vector3(s2, s2, s2)); fi.setMatrixAt(i, m4); }); fi.frustumCulled = false; root.add(fi); L.ferns = fl.length; }
    const shelter = L.areas.find((a) => a.z === 2); if (shelter) house(shelter, { h: 2.4, roof: 'slate', doorToward: [0, mid(shelter)[1]] });
    for (const m of L.marks) { const [mx, mz] = m.at, y = H(mx, mz);
      if (m.t === 'lift') { for (const s of [-1, 1]) box(0.25, 2.2, 0.25, woodM, mx + s * 0.9, y + 1.1, mz); const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.7, 10), woodM); dr.rotation.z = Math.PI / 2; dr.position.set(mx, y + 1.4, mz); G.add(dr); const rp = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 6, 14), new THREE.MeshLambertMaterial({ color: 0x8a7a5a })); rp.rotation.y = Math.PI / 2; rp.position.set(mx + 0.3, y + 1.4, mz); G.add(rp); blockAt(mx, mz, 1.0); S.winch = [mx - 1.6, mz + 1]; }
      else if (m.t === 'deadtree') { const tp = [], t = box(0.5, 0.5, 14, mat(woodTile(), 1, 6, 0x4a3e34), mx - 4, y + 0.6, mz, 0.9); t.rotation.z = 0.15; tp.push(t); for (let i = 0; i < 4; i++) { const br = box(0.12, 0.12, 3, woodM, mx - 6 + i * 2.5, y + 1.2, mz - 1 + i, i); br.rotation.x = 0.5; tp.push(br); } tp.push(box(1.0, 0.1, 1.0, woodM, mx - 1, y + 0.9, mz + 1.2, 0.3)); L.spanTree = { parts: tp, at: [mx, mz], y }; const wh = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 12), woodM); wh.position.set(mx + 1.2, y + 1.0, mz - 0.6); wh.rotation.x = 1.2; G.add(wh); tp.push(wh); }      // the fallen tree against the pier, and what it caught: a cart wheel, a coffin lid
      else if (m.t === 'vent') { for (let k = 0; k < 4; k++) { const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xf2efe8 })); sm.position.set(ox + mx, y + 0.8 + k * 1.2, oz + mz); sm.scale.set(2 + k, 2 + k, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); } } }
    S.track = [6, span[1] + 6]; S.bridge = [0, span[1] + 4]; S.fire = S.winch || S.track; }
  if (P === 'halwen-house') {      // three unequal parts on a slope: the two-storey main block, much of it open; the lower service wing running downhill; the walled garden with the glasshouse range's iron ribs
    const W = L.walls, main = W[0].pts, wing = W[1].pts, bb = (pts) => [[Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1]))], [Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))]], mainR = bb(main), wingR = bb(wing), fy = (r) => (L.flat.find((f) => f.rect && Math.abs(f.rect[0][0] - r[0][0]) < 0.01 && Math.abs(f.rect[0][1] - r[0][1]) < 0.01) || { y: H((r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2) }).y;
    const yM = fy(mainR), yW = fy(wingR), doors = [...L.doors.map((d) => ({ ...d, w: d.kind === 'gate' ? Math.max(2.4, d.w) : Math.min(1.4, d.w) })), { at: [26.4, -30.8], w: 1.6, kind: 'door' }, { at: [1.6, -37.6], w: 4.2, kind: 'breach' }];      // new: the hall's inner doorway into the family passage; the dining room's wall broken open toward the garden
    // the main block: outer walls two storeys high, the upper storey broken open in places; the rooms' walls on the ground floor
    const edges = new Map(), addE = (a, b) => { const k = [a, b].map((q) => q.map((v) => v.toFixed(1)).join(',')).sort().join('|'); if (!edges.has(k)) edges.set(k, [a, b]); };
    for (const a of L.areas.filter((q) => q.rect && /room|hall|street/.test(q.k) && inR((q.rect[0][0] + q.rect[1][0]) / 2, (q.rect[0][1] + q.rect[1][1]) / 2, mainR))) { const [[x0, z0], [x1, z1]] = a.rect; addE([x0, z0], [x1, z0]); addE([x1, z0], [x1, z1]); addE([x1, z1], [x0, z1]); addE([x0, z1], [x0, z0]); }
    const onOuter = (a, b) => [a, b].every((q) => Math.abs(q[0] - mainR[0][0]) < 0.05 || Math.abs(q[0] - mainR[1][0]) < 0.05 || Math.abs(q[1] - mainR[0][1]) < 0.05 || Math.abs(q[1] - mainR[1][1]) < 0.05) && (Math.abs(a[0] - b[0]) < 0.05 ? Math.abs(a[0] - mainR[0][0]) < 0.05 || Math.abs(a[0] - mainR[1][0]) < 0.05 : Math.abs(a[1] - mainR[0][1]) < 0.05 || Math.abs(a[1] - mainR[1][1]) < 0.05);
    for (const [a, b] of edges.values()) stoneWall(a, b, yM, onOuter(a, b) ? 4.4 : 3.8, onOuter(a, b) ? 0.75 : 0.4, doors);
    const upper = new THREE.Group(); G.add(upper); const UB = (w, h, d, x, y, z, ry = 0) => { const o = box(w, h, d, ashM, x, y, z, ry); G.remove(o); upper.add(o); return o; };
    for (let i = 1; i < main.length; i++) { const a = main[i - 1], b = main[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), n = Math.round(l / 1.6); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, open = Math.sin(k * 1.9 + i * 3) > 0.55, hh = open ? 0.6 + Math.abs(Math.sin(k * 0.7)) * 1.6 : 3.8; UB(l / n + 0.02, hh, 0.7, a[0] + dx * t, yM + 4.4 + hh / 2, a[1] + dz * t, -Math.atan2(dz, dx)); if (!open && k % 3 === 1) { const o = UB(0.9, 1.4, 0.74, a[0] + dx * t, yM + 6.2, a[1] + dz * t, -Math.atan2(dz, dx)); o.material = dark; } } }      // the upper storey, open to the sky in places; its windows
    { const [[x0, z0], [x1, z1]] = mainR; for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) { if ((i * 7 + j * 3) % 5 === 0) continue; const w = (x1 - x0) / 10, d = (z1 - z0) / 7; UB(w + 0.02, 0.25, d + 0.02, x0 + (i + 0.5) * w, yM + 4.3, z0 + (j + 0.5) * d); } }      // its floor, with holes where it will not bear
    { const r = roofOver(mainR, yM + 8.2, 'slate', 0.55); G.remove(r); upper.add(r); L.roofs.pop(); } L.roofs.push({ mesh: upper, rect: mainR });      // the steep slate roof, much of it fallen
    // the service wing: low, plain, warm where it is lived in; six rooms in two rows; the kitchen's fire
    for (let i = 1; i < wing.length; i++) stoneWall(wing[i - 1], wing[i], yW, 3.0, 0.6, doors);
    { const k = L.areas.find((a) => a.z === 10), [[x0, z0], [x1, z1]] = k.rect, c = k.cells || 3; for (let i = 1; i < c; i++) { const x = x0 + (x1 - x0) * i / c; stoneWall([x, z0], [x, z1], yW, 2.8, 0.3, [{ at: [x, (z0 + z1) / 2 - 2], w: 1.0 }, { at: [x, (z0 + z1) / 2 + 3], w: 1.0 }]); } stoneWall([x0, (z0 + z1) / 2], [x1, (z0 + z1) / 2], yW, 2.8, 0.3, Array.from({ length: c }, (_, i) => ({ at: [x0 + (x1 - x0) * (i + 0.5) / c, (z0 + z1) / 2], w: 1.0 }))); roofOver(wingR, yW + 3.0, 'slate', 0.15); }
    // the service door: the narrow door between the house's two halves
    { const sd = L.areas.find((a) => a.z === 9); if (sd) { const [[x0, z0], [x1, z1]] = sd.rect, y = (yM + yW) / 2; stoneWall([x0, z0], [x1, z0], y, 3.0, 0.5, doors); stoneWall([x0, z1], [x1, z1], y, 3.0, 0.5, [{ at: [(x0 + x1) / 2, z1], w: 1.0 }]); roofOver(sd.rect, y + 3.0, 'slate'); } }
    // the chapel, narrow, with the carved hand over its door; its paved court; the records tower with its bell-beam and no bell
    const ch = L.areas.find((a) => a.z === 7); if (ch) { const [[x0, z0], [x1, z1]] = ch.rect, y = fy(ch.rect); stoneWall([x0, z0], [x1, z0], y, 5.2, 0.7, doors); stoneWall([x1, z0], [x1, z1], y, 5.2, 0.7, doors); stoneWall([x0, z0], [x0, z1], y, 5.2, 0.7, doors); roofOver(ch.rect, y + 5.2, 'slate', 0.2);
      const hd = doors.find((d) => d.kind === 'gate' && Math.abs(d.at[0] - x0) < 0.1); if (hd) { const hx = hd.at[0] - 0.42, hz = hd.at[1], hy = y + 2.85; box(0.14, 0.78, 0.64, mat(ashlarCanvas(), 1, 1, 0xd8d0c0), hx, hy, hz); const hm = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.7), new THREE.MeshLambertMaterial({ map: sharp(keptHand()) })); hm.position.set(hx - 0.072, hy, hz); hm.rotation.y = -Math.PI / 2; G.add(hm); }      // a hand closed round a flame, the fingers polished by touching, the flame chipped (sitting 108: words.js)
      { const cv = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.46), new THREE.MeshLambertMaterial({ map: sharp(covenant()) })), cxr = Math.min(x1 - 1.6, 26.4); box(1.6, 1.76, 0.14, dark, cxr, y + 1.72, z0 + 0.36); cv.position.set(cxr, y + 1.72, z0 + 0.44); G.add(cv); }      // the covenant recess beside the altar on the uphill wall (lore/halwen-house-private-chapel.md, its words; where it sits new)
      { const mw = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshLambertMaterial({ map: sharp(memorialWall()), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); mw.position.set(x1 - 0.36, y + 1.45, Math.min(z1 - 2.4, z0 + 7.4)); mw.rotation.y = -Math.PI / 2; G.add(mw); }      // the memorial wall on the servants' side
      { const ht0 = L.marks.find((m) => m.t === 'heart'); if (ht0) keptHandChapel(G, ch.rect, y, ht0.at); }      /* sitting 109: the figures, the rail, the altar's wear and what lies behind it */
      const ht = L.marks.find((m) => m.t === 'heart'); if (ht) { box(1.4, 1.0, 0.7, mat(ashlarCanvas(), 1, 1, 0xc4beb0), ht.at[0], y + 0.5, ht.at[1]); for (let i = 0; i < 3; i++) box(2.4, 0.4, 0.5, woodM, ht.at[0] + (i - 1) * 0.1, y + 0.45, ht.at[1] + 2.2 + i * 1.3); } }      // its altar and the benches nine could sit on
    { const nd = L.doors.find((d) => Math.abs(d.at[0] - 32) < 0.1 && Math.abs(d.at[1] + 38.8) < 0.1), ny = fy(mainR); if (nd) { const hinge = new THREE.Group(); hinge.position.set(nd.at[0] - nd.w / 2 + 0.06, ny, nd.at[1] - 0.1); hinge.rotation.y = 0.32; G.add(hinge); const lf = new THREE.Mesh(new THREE.BoxGeometry(nd.w - 0.12, 2.15, 0.06), mat(woodTile(), 1, 2, 0x6a5a48)); lf.position.set((nd.w - 0.12) / 2, 1.075, 0); hinge.add(lf); for (const yy of [0.4, 1.75]) { const st = new THREE.Mesh(new THREE.BoxGeometry(nd.w - 0.2, 0.1, 0.02), mat(woodTile(), 1, 1, 0x5a4a3a)); st.position.set((nd.w - 0.12) / 2, yy, -0.04); hinge.add(st); } const lt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), iron); lt.position.set(nd.w - 0.3, 1.05, -0.05); hinge.add(lt); } }      /* sitting 110: the room nobody claims: its door unlocked, a latch and no lock, standing a hand's width open on the dark. What is inside is the owner's to decide (atlas); nothing is drawn behind it */
    const cc = L.areas.find((a) => a.k === 'yard' && !a.z); if (cc) { const [[x0, z0], [x1, z1]] = cc.rect, cy = fy(ch.rect); const pv = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat(tile('road', 256), (x1 - x0) / 2.6, (z1 - z0) / 2.6, 0x9a968e)); pv.rotation.x = -Math.PI / 2; pv.position.set((x0 + x1) / 2, H((x0 + x1) / 2, (z0 + z1) / 2) + 0.04, (z0 + z1) / 2); G.add(pv); }
    const tw = L.areas.find((a) => a.z === 8 && a.circle); if (tw) { const [cx0, cz, r0] = tw.circle, r = Math.min(r0, 2.6), cx = cx0 - r0 + r, y = H(cx, cz), Ht = 15, n = 14, td = doors.find((d) => Math.hypot(d.at[0] - (cx - r), d.at[1] - cz) < 1.5);      // the records tower: narrow, as the atlas says (O41: 5.2 m across, kept against the door's side of the drawn circle, new), an enclosed stair, one broken tread near the top
      for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, px = cx + Math.cos(a) * (r - 0.35), pz = cz + Math.sin(a) * (r - 0.35); if (Math.hypot(px - (cx - r), pz - cz) < 1.1) { box(2 * Math.PI * r / n + 0.05, Ht - 2.4, 0.7, ashM, px, y + 2.4 + (Ht - 2.4) / 2, pz, -a + Math.PI / 2); continue; } box(2 * Math.PI * r / n + 0.05, Ht - 2.4, 0.7, ashM, px, y + (Ht - 2.4) / 2, pz, -a + Math.PI / 2); if (i % 3 !== 1) box(2 * Math.PI * r / n + 0.05, 2.4, 0.7, ashM, px, y + Ht - 1.2, pz, -a + Math.PI / 2); solid.push({ ax: ox + px, az: oz + pz, bx: ox + px, bz: oz + pz, r: 0.6 }); }
      { const tw2 = r - 0.9, tr = 0.2 + tw2 / 2; box(0.36, Ht - 1.2, 0.36, ashM, cx, y + (Ht - 1.2) / 2, cz); for (let i = 0; i < 44; i++) { if (i === 40) continue; const a = i * 0.55; box(tw2, 0.15, 0.42, ashM, cx + Math.cos(a) * tr, y + 0.3 + i * 0.3, cz + Math.sin(a) * tr, -a); } }      // the narrow stair wound round its newel, the tread near the top missing
      box(0.3, 0.3, r * 2 - 0.4, woodM, cx, y + Ht - 1.0, cz); box(r * 2 - 0.4, 0.3, 0.3, woodM, cx, y + Ht - 1.0, cz);      // the bell-beam, and no bell
      { const cn = new THREE.Mesh(new THREE.ConeGeometry(r + 0.5, 4.2, 20, 1, true), mat(rubbleTile(), 4, 2, 0x5a5e66)); cn.position.set(cx, y + Ht + 2.1, cz); G.add(cn); } for (let i = 0; i < 9; i++) { const a = i * 2.2 + 0.6, sx = cx + Math.cos(a) * (r + 0.02), sz = cz + Math.sin(a) * (r + 0.02); box(0.22, 1.1, 0.12, dark, sx, y + 2.2 + i * 1.35, sz, -a + Math.PI / 2); } box(2 * r + 1.0, 0.35, 0.35, ashM, cx, y + 4.6, cz); }      // its cone of slate, the slit windows climbing with the stair
    // the approach court; the entrance hall: a floor once patterned dark and pale, most pale slabs lifted, their beds holding ash and rain; the estate map inlaid at its middle (new); the staircase without its outer railing; the emblem over the inner doorway
    { const hall = L.areas.find((a) => a.k === 'hall' && !a.z); if (hall) { const [[x0, z0], [x1, z1]] = hall.rect, c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d'), nx = 16, nz = 12, sw = 256 / nx, sh = 192 / nz; let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const pale = (i + j) % 2 === 0; if (pale && r() < 0.78) { g.fillStyle = '#3a3630'; g.fillRect(i * sw, j * sh, sw, sh); g.fillStyle = r() < 0.5 ? '#2a2c2e' : '#4a463e'; g.fillRect(i * sw + 2, j * sh + 2, sw - 4, sh - 4); } else { g.fillStyle = pale ? '#b8b2a4' : '#3e3c3a'; g.fillRect(i * sw + 0.5, j * sh + 0.5, sw - 1, sh - 1); } }      // the pale slabs lifted, their beds holding ash and rainwater
      g.fillStyle = '#7a7466'; g.fillRect(96, 72, 64, 48); g.strokeStyle = '#2e2a26'; g.lineWidth = 1; g.strokeRect(98, 74, 60, 44); for (let i = 0; i < 9; i++) { g.fillStyle = ['#5e6a50', '#6c604c', '#4e5c50'][i % 3]; g.fillRect(102 + r() * 44, 78 + r() * 30, 6 + r() * 10, 5 + r() * 8); } g.beginPath(); g.moveTo(100, 112); g.bezierCurveTo(118, 96, 134, 104, 156, 80); g.stroke();      // the estate map
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.8, z1 - z0 - 0.8), new THREE.MeshLambertMaterial({ map: tex(c) })); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, yM + 0.05, (z0 + z1) / 2); G.add(fl);
      { const rl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 6.92), woodM); rl.position.set(x1 - 0.95, yM + 3.1, z0 + 4.05); rl.rotation.x = 0.65; G.add(rl); const tw = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.09), new THREE.MeshLambertMaterial({ map: carvedTex(['USE BACK STAIR'], 512, 36, 30, 'rgba(18,14,10,0.95)', 'rgba(220,200,170,0.5)'), transparent: true, depthWrite: false })); tw.position.set(0, -0.062, 0.6); tw.rotation.set(Math.PI / 2, 0, Math.PI / 2); rl.add(tw); }      /* sitting 110: the remaining stair rail, USE BACK STAIR scratched on its underside (halwen-house.md) */
      const sx = x1 - 2.2; for (let i = 0; i < 14; i++) box(2.6, 0.3, 0.55, ashM, sx, yM + 0.15 + i * 0.3, z0 + 6.8 - i * 0.42); box(3.0, 0.3, 3.2, ashM, sx, yM + 4.2, z0 + 1.6); box(0.3, 4.4, 0.3, ashM, sx - 1.3, yM + 2.2, z0 + 1.4); wallSolid([sx - 1.4, z0 + 0.4], [sx - 1.4, z0 + 7.0], 0.2); wallSolid([sx - 1.4, z0 + 7.0], [x1, z0 + 7.0], 0.2);      // the staircase, its outer railing gone for wood; the landing stained where the roof lets water in
      const ex = 26.4, ez = z0 + 0.4, eh = yM + 3.0; box(1.6, 1.6, 0.12, mat(ashlarCanvas(), 1, 1, 0x8a8070), ex, eh, ez); { const et = new THREE.CanvasTexture(halwenMark(256, { bg: '#9c9280', relief: '#c4baa4', chipped: true })); et.colorSpace = THREE.SRGBColorSpace; et.anisotropy = 4; const em = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshLambertMaterial({ map: et })); em.position.set(ex, eh, ez + 0.065); G.add(em); }      // the household emblem, a hand holding a sheaf (the Halwen mark, O41), its fingers chipped away
      box(2.2, 0.45, 0.6, ashM, x0 + 2.4, yM + 0.22, z1 - 1.2); box(0.05, 0.46, 0.62, dark, x0 + 2.1, yM + 0.23, z1 - 1.2, 0.3);      // a cracked stone bench
      { const ch = box(1.2, 0.7, 0.7, woodM, x0 + 6, yM + 0.35, z0 + 2.2, 0.4); ch.rotation.z = Math.PI * 0.5; box(1.24, 0.08, 0.74, iron, x0 + 6, yM + 0.6, z0 + 2.2, 0.4); blockAt(x0 + 6, z0 + 2.2, 0.8); }      // the chest overturned, its lock broken out
      box(1.4, 2.2, 0.7, woodM, x0 + 1.0, yM + 1.1, z0 + 4.4); box(1.3, 2.0, 0.05, dark, x0 + 1.0, yM + 1.1, z0 + 4.78);      // a wardrobe carcass stripped of its doors
      box(1.6, 2.0, 0.08, woodM, x0 + 0.12, yM + 2.4, z0 + 9.5, Math.PI / 2); box(1.3, 1.7, 0.02, new THREE.MeshLambertMaterial({ color: 0x4a3c30 }), x0 + 0.18, yM + 2.4, z0 + 9.5, Math.PI / 2); box(0.45, 0.55, 0.03, dark, x0 + 0.2, yM + 2.7, z0 + 9.5, Math.PI / 2); } }      // the portrait with its painted face cut away
    { const tb = L.marks.find((m) => m.t === 'table' && m.rect); if (tb) { const [[x0, z0], [x1, z1]] = tb.rect, w = (x1 - x0) / 2, d = Math.max(1.0, z1 - z0), tx = x0 + w / 2, tz = (z0 + z1) / 2; const top = box(w, 0.08, d, mat(woodTile(), 3, 1, 0xc0a888), tx, yM + 0.45, tz); top.rotation.z = 0.12; laidHalf(top, w, d);      /* sitting 110: the half still laid for the last meal, the silver gone and the plates left (atlas; with halwen-house.md's halved table) */ for (const [px, pz] of [[x0 + 0.2, z0 + 0.2], [x0 + 0.2, z1 - 0.2]]) box(0.1, 0.4, 0.1, woodM, px, yM + 0.2, pz); box(0.05, 0.5, d, dark, x0 + w, yM + 0.5, tz);      // half the table, the other half gone; its legs driven into the boards
      const bm = box(0.4, 0.4, 7.4, woodM, tx + 0.6, yM + 1.1, tz - 0.6, 0.5); bm.rotation.x = -0.35; wallSolid([x0, z0 - 0.2], [x0 + w + 0.4, z0 - 0.2], 0.5); wallSolid([x0, z1 + 0.2], [x0 + w + 0.4, z1 + 0.2], 0.5);      // the fallen ceiling beam that wedges it
      for (let i = 0; i < 14; i++) box(0.3 + rnd() * 0.4, 0.2 + rnd() * 0.2, 0.3 + rnd() * 0.3, ashM, 1.6 + (rnd() - 0.3) * 1.6, yM + 0.12, -37.6 + (rnd() - 0.5) * 4, rnd() * 3);      // the wall open toward the garden, its stones fallen
      box(0.8, 1.8, 0.35, woodM, 16.8, yM + 0.9, -43.0); for (let i = 0; i < 4; i++) { const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 8), new THREE.MeshLambertMaterial({ color: 0xd8d0c0 })); cp.position.set(16.55 + i * 0.16, yM + 1.25, -42.95); G.add(cp); if (i === 2) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 8), new THREE.MeshLambertMaterial({ color: 0xe8dcb0 })); gr.position.set(16.55 + i * 0.16, yM + 1.285, -42.95); G.add(gr); } } { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.01, 0.025), new THREE.MeshLambertMaterial({ color: 0x8a8478 })); sp.position.set(17.08, yM + 1.21, -42.98); sp.rotation.y = 0.3; G.add(sp); } } }      /* sitting 110: one cup holds hardened candle grease; beside it a spoon worn thin at the edge (halwen-house.md) */      // the narrow cabinet of chipped cups
    for (let i = 0; i < 26; i++) { const dd = L.doors.find((d) => d.kind === 'gate' && Math.abs(d.at[1] - mainR[1][1]) < 0.2) || { at: [26, -16] }, x = dd.at[0] + (rnd() - 0.5) * 6, z = dd.at[1] + 0.6 + rnd() * 3.5, sharp = i % 2; box(0.3 + rnd() * 0.2, 0.02, 0.2 + rnd() * 0.15, new THREE.MeshLambertMaterial({ color: sharp ? 0x4a4e54 : 0x3e3a30 }), x, H(x, z) + 0.03, z, rnd() * 3); }      // slate on the front steps, some fragments furred with dirt and some with clean sharp edges
    // the service yard and its laundry; the water inspection point, a grate with the stair down under it
    { const ld = L.areas.find((a) => a.k === 'room' && !a.z && a.rect && a.rect[0][1] > -27 && a.rect[0][0] > 37); if (ld) house(ld, { h: 2.6, roof: 'slate', doorToward: [50, -18] }); const gr = L.marks.find((m) => m.t === 'grate'); if (gr) { const [gx, gz] = gr.at, y = H(gx, gz); box(1.8, 0.06, 1.8, iron, gx, y + 0.04, gz); for (let i = -3; i <= 3; i++) box(0.05, 0.07, 1.7, dark, gx + i * 0.24, y + 0.06, gz); for (const s of [-1, 1]) box(0.25, 0.6, 2.0, ashM, gx + s * 1.05, y + 0.3, gz); S.grate = [gx + 2, gz]; } }
    const kf = L.marks.find((m) => m.t === 'furnace'); if (kf) { const [kx, kz] = kf.at; box(1.8, 0.5, 1.0, ashM, kx, yW + 0.25, kz - 1.2); for (let i = 0; i < 5; i++) box(0.3 + rnd() * 0.3, 0.06, 0.2, iron, kx - 0.6 + rnd() * 1.2, yW + 0.53, kz - 1.2 + (rnd() - 0.5) * 0.6, rnd() * 3); box(2.4, 5.4, 1.0, ashM, kx, yW + 2.7, kz - 1.9); box(1.4, 1.2, 0.2, dark, kx, yW + 1.2, kz - 1.35); blockAt(kx, kz - 1.4, 1.0); }      // the range broken for iron and its copper gone; the chimney breast sound, its flue not to be trusted
    const go = L.marks.find((m) => /fused plans/.test(m.label || '')); if (go) { box(0.8, 0.5, 0.6, new THREE.MeshLambertMaterial({ color: 0x7a6e58 }), go.at[0], yW + 0.75, go.at[1]); box(1.2, 0.72, 0.6, woodM, go.at[0], yW + 0.36, go.at[1]); }      // the garden office's plans, a fused mass of paper
    // the walled garden (new: its wall) and the glasshouse range: low walls, leaning iron uprights, glass in the soil; the wired trench along the back wall
    const gh = L.areas.find((a) => a.z === 15); if (gh) { const [[x0, z0], [x1, z1]] = gh.rect, y = fy(gh.rect), cols = gh.cells || 2, rows = 6, rib = new THREE.MeshLambertMaterial({ color: 0x5a3a26 });
      for (const [p, q] of [[[x0 - 2, z0 - 2], [x1 + 1, z0 - 2]], [[x1 + 1, z0 - 2], [x1 + 1, z1 + 2]], [[x1 + 1, z1 + 2], [x0 - 2, z1 + 2]], [[x0 - 2, z1 + 2], [x0 - 2, z0 - 2]]]) stoneWall(p, q, y, 2.6, 0.5, [{ at: [x0 - 2, (z0 + z1) / 2], w: 2.4, kind: 'gate' }]);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const cx0 = x0 + i * (x1 - x0 - 1.6) / cols, cx1 = cx0 + (x1 - x0 - 1.6) / cols - 0.6, cz0 = z0 + j * (z1 - z0) / rows, cz1 = cz0 + (z1 - z0) / rows - 0.6; for (const [p, q] of [[[cx0, cz0], [cx1, cz0]], [[cx1, cz0], [cx1, cz1]], [[cx1, cz1], [cx0, cz1]], [[cx0, cz1], [cx0, cz0]]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); box(l, 0.6, 0.3, ashM, (p[0] + q[0]) / 2, y + 0.3, (p[1] + q[1]) / 2, -Math.atan2(q[1] - p[1], q[0] - p[0])); }
        for (let k = 0; k < 4; k++) { const px = cx0 + 0.3 + k * (cx1 - cx0 - 0.6) / 3, lean = Math.sin(i * 3 + j * 5 + k) * 0.35; for (const pz of [cz0 + 0.15, cz1 - 0.15]) { const u = box(0.07, 3.2, 0.07, rib, px, y + 1.6 + 0.6, pz); u.rotation.z = lean; } const top = box(0.06, 0.06, cz1 - cz0, rib, px + Math.sin(lean) * 1.6, y + 3.6, (cz0 + cz1) / 2); top.rotation.x = 0.05; }
        for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.18 + rnd() * 0.2, 0.12 + rnd() * 0.15), new THREE.MeshBasicMaterial({ color: 0xbfd0cc, transparent: true, opacity: 0.55 })); s.rotation.x = -Math.PI / 2; s.rotation.z = rnd() * 3; s.position.set(cx0 + rnd() * (cx1 - cx0), y + 0.62, cz0 + rnd() * (cz1 - cz0)); G.add(s); } }      // glass in the soil
      const tr = L.areas.find((a) => a.k === 'pit' && a.rect); if (tr) { const [[tx0, tz0], [tx1, tz1]] = tr.rect, tx = (tx0 + tx1) / 2; for (let z = tz0; z <= tz1; z += 3) for (const hh of [0.25, 1.5]) box(0.02, 0.02, 3, dark, tx, y + hh, z + 1.5); for (let z = tz0; z <= tz1; z += 3) box(0.06, 1.7, 0.06, woodM, tx, y + 0.85, z); }      // wired at ankle and throat height
      const nb = L.marks.find((m) => m.t === 'nest'); if (nb) { box(2.2, 0.4, 0.7, woodM, nb.at[0], y + 0.2, nb.at[1]); for (let i = 0; i < 12; i++) box(0.2 + rnd() * 0.3, 0.08, 0.2 + rnd() * 0.3, new THREE.MeshLambertMaterial({ color: [0x6b5d48, 0x5a4e3c, 0x8a8478, 0x4a4034][i % 4] }), nb.at[0] + 1.6 + rnd() * 1.4, y + 0.05, nb.at[1] + (rnd() - 0.5) * 1.6, rnd() * 3); } }      // the Gutter Kin's sleeping bench and sorting bed
    // the carriage drive: an avenue of pollarded trees, now a tunnel of split trunks and fallen branches
    const drv = L.routes.find((r) => r.k === 'road'); if (drv) { for (let i = 1; i < drv.pts.length; i++) { const a = drv.pts[i - 1], b = drv.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l; for (let m = 3; m < l; m += 5.5) for (const sd of [-1, 1]) { const px = a[0] + ux * m - uz * sd * 3.6, pz = a[1] + uz * m + ux * sd * 3.6, y = H(px, pz); const bk = new THREE.MeshLambertMaterial({ color: 0x5b5148, flatShading: true }), split = (m | 0) % 2 === 0; for (const h of split ? [-1, 1] : [0]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 3.2, 7), bk); t.position.set(px + h * 0.28, y + 1.6, pz); t.rotation.z = h * 0.16; G.add(t); } const kn = new THREE.Mesh(new THREE.SphereGeometry(0.55, 7, 5), bk); kn.position.set(px, y + 3.25, pz); kn.scale.y = 0.6; G.add(kn);      // the old cutting knuckle, split down the middle on every other tree
          for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + m, len = 1.6 + ((k * 7 + m) % 5) * 0.45, tilt = 0.35 + ((k * 3) % 4) * 0.12, br = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, len, 4), bk); br.position.set(px + Math.cos(a) * Math.sin(tilt) * len / 2, y + 3.3 + Math.cos(tilt) * len / 2, pz + Math.sin(a) * Math.sin(tilt) * len / 2); br.lookAt(px + Math.cos(a) * Math.sin(tilt) * len * 4, y + 3.3 + Math.cos(tilt) * len * 4, pz + Math.sin(a) * Math.sin(tilt) * len * 4); br.rotateX(Math.PI / 2); G.add(br); } if ((m | 0) % 3 === 0) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 3.4, 5), bk); sp.rotation.set(Math.PI / 2, 0, rnd() * 3); sp.position.set(px - uz * sd * 1.6, y + 0.15, pz + ux * sd * 1.6); G.add(sp); } blockAt(px, pz, 0.5); } } }
    // under the service yard: sheet 2, the service passage beside the feeder channel, the cistern vault, the lower culvert
    const B = L.below; if (B) { const gy = (L.flat.find((f) => f.rect && inR(B.at[0], B.at[1], f.rect)) || { y: H(B.at[0], B.at[1]) }).y, y = gy - B.depth, UG = new THREE.Group(); UG.position.set(ox + B.at[0], 0, oz + B.at[1]); UG.visible = false; root.add(UG);
      const brick = document.createElement('canvas'); brick.width = brick.height = 64; { const c = brick.getContext('2d'); c.fillStyle = '#2a1e18'; c.fillRect(0, 0, 64, 64); for (let r = 0; r < 16; r++) for (let x = -(r % 2) * 4; x < 64; x += 8) { const k = 70 + ((x * 7 + r * 13) % 40); c.fillStyle = `rgb(${k + 40},${k},${k - 20})`; c.fillRect(x + 0.5, r * 4 + 0.5, 7, 3); } }
      const brM = new THREE.MeshLambertMaterial({ map: tex(brick) }), ub = (w, h, d, m, x, yy, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, yy, z); UG.add(o); return o; }, walk = [];
      const pas = B.areas.find((a) => a.z === 12), vault = B.areas.find((a) => a.z === 13), culv = B.areas.find((a) => a.z === 14), st = B.stair;
      if (st) { const [[x0, z0], [x1, z1]] = st.rect; for (let i = 0; i < 9; i++) ub(x1 - x0, 0.25, (z1 - z0) / 9, ashM, (x0 + x1) / 2, y + B.depth * (9 - i) / 9 - 0.12, z0 + (i + 0.5) * (z1 - z0) / 9); for (const sx of [x0 - 0.3, x1 + 0.3]) ub(0.5, B.depth + 0.4, z1 - z0, brM, sx, y + B.depth / 2, (z0 + z1) / 2); walk.push(st.rect); }
      if (pas) { const [[x0, z0], [x1, z1]] = pas.rect; ub(x1 - x0, 0.1, z1 - z0, mat(tile('road', 256), (x1 - x0) / 2.6, 1, 0x6a645c), (x0 + x1) / 2, y - 0.05, (z0 + z1) / 2); ub(x1 - x0, 2.3, 0.5, brM, (x0 + x1) / 2, y + 1.15, z0 - 0.25); ub(x1 - x0, 0.5, 0.5, brM, (x0 + x1) / 2, y + 0.25, z1 + 0.25); const ch = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 0.45), new THREE.MeshLambertMaterial({ color: 0x1a2426 })); ch.rotation.x = -Math.PI / 2; ch.position.set((x0 + x1) / 2, y + 0.02, z1 - 0.3); UG.add(ch); walk.push([[x0, z0], [x1 + 0.6, z1 - 0.55]]); }      // the feeder channel along it
      if (vault) { const [[x0, z0], [x1, z1]] = vault.rect, gW = pas ? [pas.rect[0][1], pas.rect[1][1]] : null, gE = culv ? [culv.rect[0][1] - 0.2, culv.rect[1][1] + 0.2] : null;
        const seg = (x, za, zb) => { if (zb - za > 0.05) { const pv = new THREE.Group(); pv.position.set(x, y, (za + zb) / 2); UG.add(pv); const o = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.2, zb - za), brM); o.position.set(0, 2.1, 0); pv.add(o); cutaways.push({ g: pv, x: UG.position.x + x, z: UG.position.z + (za + zb) / 2, r: (zb - za) / 2 }); } };      // the vault's side walls cut down while they hide the party if (gW) { seg(x0, z0, gW[0]); seg(x0, gW[1], z1); } else seg(x0, z0, z1); if (gE) { seg(x1, z0, gE[0]); seg(x1, gE[1], z1); } else seg(x1, z0, z1); ub(x1 - x0 + 0.6, 4.2, 0.6, brM, (x0 + x1) / 2, y + 2.1, z0); ub(x1 - x0 + 0.6, 0.6, 0.6, brM, (x0 + x1) / 2, y + 0.3, z1);
        const ledge = 1.2, w = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - ledge * 2, z1 - z0 - ledge * 2), new THREE.MeshLambertMaterial({ color: 0x07090a })); w.rotation.x = -Math.PI / 2; w.position.set((x0 + x1) / 2, y - 0.2, (z0 + z1) / 2); UG.add(w);      // still black water
        for (const [a, b] of [[[x0, z0], [x1, z0 + ledge]], [[x0, z1 - ledge], [x1, z1]], [[x0, z0], [x0 + ledge, z1]], [[x1 - ledge, z0], [x1, z1]]]) { ub(b[0] - a[0], 0.2, b[1] - a[1], ashM, (a[0] + b[0]) / 2, y - 0.1, (a[1] + b[1]) / 2); walk.push([[a[0] + 0.15, a[1] + 0.15], [b[0] - 0.15, b[1] - 0.15]]); }
        const cn = B.marks.find((m) => /coins/.test(m.label || '')); if (cn) for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 8), new THREE.MeshBasicMaterial({ color: 0x6a5a2a })); c.position.set(cn.at[0] + (rnd() - 0.5) * 1.4, y - 0.12, cn.at[1] + (rnd() - 0.5) * 1.0); UG.add(c); }      // old coins on the floor, under the water
        const vl = new THREE.Mesh(new THREE.CylinderGeometry((z1 - z0) / 2, (z1 - z0) / 2, x1 - x0, 16, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ map: tex(brick, 3, 3), side: THREE.BackSide })); vl.rotation.z = Math.PI / 2; vl.position.set((x0 + x1) / 2, y + 4.2, (z0 + z1) / 2); vl.visible = false; UG.add(vl); }      // (the vault's brick arch is left open to the camera)
      if (culv) { const [[x0, z0], [x1, z1]] = culv.rect, xe = x1 + 6; ub(xe - x0, 0.1, z1 - z0, brM, (x0 + xe) / 2, y - 0.25, (z0 + z1) / 2); ub(xe - x0, 1.6, 0.4, brM, (x0 + xe) / 2, y + 0.55, z0 - 0.2); ub(xe - x0, 0.4, 0.4, brM, (x0 + xe) / 2, y - 0.05, z1 + 0.2); walk.push([[x0 - 1.0, z0 + 0.1], [xe, z1 - 0.1]]); walk[walk.length - 1].dy = -0.2;
        const ns = B.marks.find((m) => m.t === 'nest'); if (ns) for (let i = 0; i < 16; i++) ub(0.15 + rnd() * 0.25, 0.06, 0.12 + rnd() * 0.2, new THREE.MeshLambertMaterial({ color: [0x3f372c, 0x5a4b3a, 0xbfb7a6][i % 3] }), ns.at[0] + (rnd() - 0.5) * 1.6, y - 0.15, ns.at[1] + (rnd() - 0.5) * 0.5); }      // the goblin nest at its end
      for (const r of walk) r.dy = r.dy || 0; const rl = new THREE.PointLight(0x8a9aa0, 6, 16, 1.6); rl.position.set(st ? (st.rect[0][0] + st.rect[1][0]) / 2 : 0, y + 3, st ? st.rect[0][1] - 0.5 : 0); UG.add(rl);      // grey light down the stair from the grate
      under = { ox: ox + B.at[0], oz: oz + B.at[1], y, walk, areas: B.areas, rooms: {}, foot: st ? [(st.rect[0][0] + st.rect[1][0]) / 2, st.rect[1][1] + 1.0] : [0, 2], group: UG, cur: 0, built: true }; for (const a of B.areas) if (a.room && zoneData.sheets.get(a.room)) under.rooms[a.room] = zoneData.sheets.get(a.room); }
    S.court = [26.4, -12]; S.hall = [26.4, -24]; S.track = S.court; S.yard = [50, -18]; }
  if (P === 'rooks-stair' && L.pit) {      // the pit: benches of grey stone, the service cut, the scree ramp, the winch, the working floor and its pillars, the sump, the lower adit, the troll shelf, the lower shelter; the Hanging Shed over the drop
    const PT = L.pit, Y = (k) => PT.y0 + PT.h[k], A = (z) => L.areas.find((a) => a.z === z), chalk = new THREE.MeshBasicMaterial({ color: 0xe6e2d6 });
    { const a = A('A'), [[x0, z0], [x1, z1]] = a.rect, y = Y('A'); const sh = { rect: [[x0, z0 + 0.4], [x0 + 6, z1 - 0.6]] }; house(sh, { h: 2.3, roof: 'timber', doorToward: [x0 + 3, z1 + 3] }); for (const w of L.walls) { const [p, q] = w.pts; stoneWall(p, q, y, 2.6, 0.7, L.doors.map((d) => ({ ...d, w: 1.35 }))); } S.gate = [x1 - 2, z0 - 1.5]; }      // the upper gate, its work shelter and trade point; the gate as wide as the cut
    { const b = A('B'), [[x0, z0], [x1, z1]] = b.rect, mid = (x0 + x1) / 2; for (const s of [-1, 1]) { const x = mid + s * (0.675 + 0.5); solid.push({ ax: ox + x, az: oz + z0, bx: ox + x, bz: oz + z1, r: 0.48 }); for (let z = z0; z < z1; z += 1.6) box(1.0, 4.4, 1.62, mat(ashlarCanvas(), 1, 2, 0x9a968e), x, Y('A') - 4.0 + 2.2 + 0.4, z + 0.8); } const ld = L.marks.find((m) => m.t === 'ladder'); if (ld) { for (const s of [-1, 1]) { const r2 = box(0.07, 3.2, 0.07, woodM, ld.at[0] + s * 0.25, Y('C') + 1.4, ld.at[1]); r2.rotation.z = 0.2 * s; } for (let i = 0; i < 4; i++) box(0.5, 0.05, 0.05, woodM, ld.at[0], Y('C') + 0.4 + i * 0.6, ld.at[1]); } }      // the service cut, 1.35 m, too narrow for the troll's shoulders; a broken ladder
    { const c = A('C'), zC = c.poly[0][1], xs = [c.poly[0][0], c.poly[1][0]]; for (let x = xs[0] + 3; x < xs[1] - 8; x += 7.5) { const y = Y('C'), r = box(5.6, 0.12, 3.2, mat(woodTile(), 3, 1, 0xd6c2a4), x, y + 2.5, zC + 1.7); r.rotation.x = 0.28; for (const s of [-1, 1]) { box(0.14, 2.4, 0.14, woodM, x + s * 2.6, y + 1.2, zC + 3.1); box(0.4, 2.2, 2.8, dryM, x + s * 2.7, y + 1.1, zC + 1.5); } box(1.6, 0.9, 0.35, dryM, x - 1.8, y + 0.45, zC + 3.1); box(1.6, 0.9, 0.35, dryM, x + 1.8, y + 0.45, zC + 3.1); if ((x | 0) % 2) smokeAt(x, zC + 1.0, y + 2.8); }      // each roofed between two dry walls, a gap left for the door      // the repairable roofs against the face
      const bd = L.marks.find((m) => m.t === 'board'); if (bd) { box(1.6, 1.1, 0.08, mat(woodTile(), 1, 1, 0x34302b), bd.at[0], Y('C') + 1.5, bd.at[1]); for (let i = 0; i < 7; i++) box(0.3 + (i % 3) * 0.3, 0.02, 0.09, chalk, bd.at[0] - 0.4 + (i % 2) * 0.3, Y('C') + 1.2 + i * 0.1, bd.at[1] + 0.02); for (const s of [-0.7, 0.7]) box(0.1, 2.0, 0.1, woodM, bd.at[0] + s, Y('C') + 1.0, bd.at[1]); S.board = [bd.at[0], bd.at[1] + 1.4]; }      // the fresh inspection board
      const wl = L.marks.find((m) => m.t === 'well'); if (wl) { for (let i = 0; i < 9; i++) box(0.5, 0.4, 0.35, mat(ashlarCanvas()), wl.at[0] + Math.cos(i * 0.7) * 0.8, Y('C') + 0.2, wl.at[1] + Math.sin(i * 0.7) * 0.6, i * 0.7); const w = new THREE.Mesh(new THREE.CircleGeometry(0.6, 12), new THREE.MeshLambertMaterial({ color: 0x24323a })); w.rotation.x = -Math.PI / 2; w.position.set(wl.at[0], Y('C') + 0.1, wl.at[1]); G.add(w); blockAt(wl.at[0], wl.at[1], 0.8); S.spring = [wl.at[0] + 1.4, wl.at[1]]; S.fire = S.spring; }      // the spring
      const dg = L.marks.find((m) => m.t === 'danger'); if (dg) { const ze = c.poly[3][1]; for (let i = 0; i < 9; i++) { const x = dg.at[0] - 12 + i * 2.4, k = box(1.6 + rnd(), 0.03, 0.06, dark, x, Y('C') + 0.04, ze - 0.8 - rnd() * 1.2, rnd() - 0.5); } for (let x = c.poly[0][0] + 2; x < c.poly[1][0]; x += 3) box(0.4, 0.02, 0.06, chalk, x, Y('C') + 0.03, ze - 2.4); }      // the cracked outer edge; the safe inner lane marked in chalk
      box(0.3, 0.9, 0.3, iron, c.poly[0][0] + 20, Y('C') + 0.45, zC + 0.6); }      // a rope anchor
    { const e = A('E'), ls = L.marks.find((m) => m.t === 'lift'); if (e && ls) { const [mx, mz] = ls.at, y = Y('C'); for (const s of [-1, 1]) box(0.25, 3.2, 0.25, woodM, mx + s * 1.2, y + 1.6, mz); box(2.6, 0.25, 0.3, woodM, mx, y + 3.2, mz); const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.2, 10), woodM); dr.rotation.z = Math.PI / 2; dr.position.set(mx, y + 1.2, mz); G.add(dr); const rp = box(0.04, 5.0, 0.04, new THREE.MeshLambertMaterial({ color: 0x8a7a5a }), mx + 0.6, y + 0.7, mz + 2.4); rp.rotation.x = 0.5; box(0.9, 0.5, 0.7, woodM, mx + 0.6, Y('G') + 1.2, mz + 4.6); blockAt(mx, mz, 1.2); for (let z = mz + 3; z < mz + 10; z += 1.2) box(0.08, 0.02, 0.5, chalk, mx + 0.6, Y('G') + 0.03, z); } }      // the winch, its frayed carrier hanging over a marked lane
    { const g = A('G'); for (const m of L.marks.filter((q) => q.t === 'pillar')) { const [px, pz] = m.at, p = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 7.5, 7), mat(ashlarCanvas(), 2, 3, 0x8e8a82)); p.position.set(px, Y('G') + 3.75, pz); p.rotation.y = px; G.add(p); blockAt(px, pz, 1.9); }      // pillars of uncut stone
      for (let i = 0; i < 6; i++) { const x = g.poly[0][0] + 4 + rnd() * (g.poly[1][0] - g.poly[0][0] - 8), z = g.poly[0][1] + 2 + rnd() * (g.poly[2][1] - g.poly[0][1] - 4); for (let k = 0; k < 6; k++) { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + rnd() * 0.6, 0), mat(ashlarCanvas(), 1, 1, 0x8a867e)); o.position.set(x + (rnd() - 0.5) * 2.4, Y('G') + 0.3 + (k > 3 ? 0.6 : 0), z + (rnd() - 0.5) * 2); o.rotation.set(k, k * 2, 0); G.add(o); } blockAt(x, z, 1.6); }      // spoil heaps
      const ovx = g.poly[1][0] - 6, ovz = g.poly[0][1] - 0.4; box(10, 1.2, 3.2, mat(ashlarCanvas(), 3, 1, 0x7e7a72), ovx, Y('C') - 0.4, ovz + 1.2); for (let i = 0; i < 5; i++) box(0.4, 0.02, 0.1, chalk, ovx - 4 + i * 2, Y('G') + 0.03, ovz + 3.4); }      // the fractured overhang, marked
    { const f = A('F'); if (f && L.sump) { const pts = f.poly, sh = new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0], -q[1]))), wm = new THREE.Mesh(new THREE.ShapeGeometry(sh), OLDWATER ? new THREE.MeshLambertMaterial({ color: 0x0c1214, transparent: true, opacity: 0.88 }) : stillWater({ level: L.sump.level, deep: [0.008, 0.012, 0.014], shallow: [0.05, 0.055, 0.05], bank: [0.02, 0.022, 0.02] })); wm.rotation.x = -Math.PI / 2; wm.position.y = L.sump.level; G.add(wm); } }      // the flooded sump, cold black water
    { const hA = A('H'); if (hA) { const xs = hA.poly.map((q) => q[0]), zs = hA.poly.map((q) => q[1]), x0 = Math.min(...xs), zc = (Math.min(...zs) + Math.max(...zs)) / 2, y = Y('G'); box(2.4, 4.6, 4.8, new THREE.MeshLambertMaterial({ color: 0x0c0b0a }), x0 - 1.0, y + 2.3, zc); for (const s of [-1, 1]) box(1.0, 4.8, 0.8, mat(ashlarCanvas(), 1, 2, 0x8a867e), x0 + 0.3, y + 2.4, zc + s * 2.6); box(1.0, 0.8, 6.0, mat(ashlarCanvas(), 2, 1, 0x8a867e), x0 + 0.3, y + 5.0, zc); S.adit = [x0 + 3, zc]; }      // the lower adit, broad enough for the troll, bending out of sight
      const og = L.areas.find((a) => a.k === 'unknown' && a.rect); if (og) { const [[x0, z0], [x1, z1]] = og.rect; for (const zc of [z0 + 4, z1 - 4]) { const y = Y('G'); box(1.2, 2.2, 1.8, new THREE.MeshLambertMaterial({ color: 0x0c0b0a }), x1 + 0.6, y + 1.1, zc); const li = box(0.6, 0.5, 2.4, mat(ashlarCanvas(), 1, 1, 0xb0aaa0), x1 + 1.0, y + 2.45, zc); box(0.02, 0.2, 0.16, dark, x1 + 1.31, y + 2.45, zc); box(0.02, 0.06, 0.4, dark, x1 + 1.31, y + 2.5, zc); } } }      // the old galleries, Holding marks on their lintels
    { const i2 = A('I'); if (i2) { const [[x0, z0], [x1, z1]] = i2.rect; for (let k = 0; k < 8; k++) box(1.2 + rnd(), 0.3, 1.0 + rnd(), mat(ashlarCanvas(), 1, 1, 0x7e7a72), x0 + rnd() * (x1 - x0), Y('G') + 1.35 + rnd() * 0.2, z0 + rnd() * (z1 - z0), rnd() * 3); } }      // the troll shelf, worn smooth
    { const j = A('J'); if (j) house(j, { h: 2.4, roof: 'timber', doorToward: [(j.rect[0][0] + j.rect[1][0]) / 2, j.rect[0][1] - 4] }); }      // the lower shelter
    { const sl = L.labels.find((q) => q.z === 'S'); if (sl) { const x = PT.box[2] - 0.2, z = sl.at[1] + 1.5, yr = H(x + 3, z), len = 7; for (const s of [-1, 1]) box(len + 4, 0.35, 0.35, woodM, x - len / 2 + 2, yr + 0.2, z + s * 1.4); const sh = new THREE.Group(); sh.position.set(x - len + 1.5, yr + 0.4, z); G.add(sh); { const b2 = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); sh.add(o); return o; }; b2(4.2, 0.15, 3.4, woodM, 0, 0, 0); b2(4.2, 2.2, 0.12, mat(woodTile(), 2, 1, 0x5a4a3a), 0, 1.1, -1.65); b2(0.12, 2.2, 3.4, mat(woodTile(), 2, 1, 0x5a4a3a), 2.05, 1.1, 0); const rf = b2(4.8, 0.1, 4.0, mat(woodTile(), 3, 2, 0x4a3e32), 0, 2.4, 0); rf.rotation.z = 0.15; b2(0.4, 0.4, 3.2, woodM, -1.6, 2.0, 0); }      // the Hanging Shed, on beams over the drop like a heron's head
        for (let k = 0; k < 3; k++) { const rx = x - len + 0.4 + k * 0.5, top = yr + 0.4, bot = Y('A') + 0.2, rp = box(0.04, top - bot, 0.04, new THREE.MeshLambertMaterial({ color: 0x8a7a5a }), rx, (top + bot) / 2, z - 0.6 + k * 0.6); }      // its ropes going down into the fog
        S.shed = [x + 2, z]; } }
    // chalk marks everywhere on the faces; the mist that lies in the pit's bottom
    { const chf = new THREE.MeshBasicMaterial({ color: 0xbab6aa }); let n = 0; for (let i = 0; i < 400 && n < 40; i++) { const x = PT.box[0] + rnd() * (PT.box[2] - PT.box[0]), z = PT.box[1] + rnd() * (PT.box[3] - PT.box[1]), y = H(x, z), y2 = H(x, z + 1.2); if (Math.abs(y2 - y) < 1.5) continue; n++; const m = box(0.35 + rnd() * 0.3, 0.05, 0.05, chf, x, (y + y2) / 2 + 0.4, z + 0.6, 0); m.rotation.z = rnd() - 0.5; } }      // chalk marks on the cut faces, left by inspectors who no longer come
    for (let i = 0; i < 14; i++) { const x = PT.box[0] + 6 + rnd() * (PT.box[2] - PT.box[0] - 12), z = PT.box[1] + (PT.box[3] - PT.box[1]) * (0.55 + rnd() * 0.45), sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xdcdcd8, opacity: 0.45 })); sm.position.set(ox + x, Y('G') + 1.2 + rnd() * 1.4, oz + z); sm.scale.set(12, 4, 1); root.add(sm); }
    { const [bx0, bz0, bx1, bz1] = PT.box, lx0 = L.bounds[0][0] - 30, lz0 = L.bounds[0][1] - 30, X0 = lx0 + Math.ceil(bx0 - 4 - lx0), Z0 = lz0 + Math.ceil(bz0 - 18 - lz0), X1 = bx1 + 22, Z1 = bz1 + 2, st = 1.0, nx = Math.ceil((X1 - X0) / st), nz = Math.ceil((Z1 - Z0) / st), pos = [], col = [], uv = [], idx = [], hv = [], inP = [];      // the cut stone itself: grey faces banded where the beds were split, paler grit on the benches
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i * st, z = Z0 + j * st; hv.push(H(x, z)); inP.push(inPoly(x, z, PT.rock) ? 1 : 0); }
      const hA = (i, j) => hv[j * (nx + 1) + i], sl = (i, j) => { const a = hA(Math.max(0, i - 1), j), b = hA(Math.min(nx, i + 1), j), c = hA(i, Math.max(0, j - 1)), d = hA(i, Math.min(nz, j + 1)); return Math.hypot(b - a, d - c) / (2 * st); };
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i * st, z = Z0 + j * st, y = hA(i, j), k = sl(i, j), band = 0.5 + 0.5 * Math.sin(y * 3.1 + noise(x * 0.3, z * 0.3) * 2), g = k > 0.7 ? 0.36 + band * 0.12 : 0.5 + noise(x * 1.7, z * 1.7) * 0.05, gx = (hA(Math.min(nx, i + 1), j) - hA(Math.max(0, i - 1), j)) / (2 * st), gz = (hA(i, Math.min(nz, j + 1)) - hA(i, Math.max(0, j - 1))) / (2 * st), nl = Math.hypot(gx, 1, gz); pos.push(x - gx / nl * 0.07, y + 0.07 / nl, z - gz / nl * 0.07); col.push(g * g * 0.98, g * g * 0.97, g * g * 0.95); uv.push(x / 3, (k > 0.7 ? y : z) / 3); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1, keep = inP[a] + inP[b] + inP[c] + inP[d] > 0 || Math.max(sl(i, j), sl(i + 1, j + 1)) > 0.7; if (keep) idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const rc = document.createElement('canvas'); rc.width = rc.height = 128; { const c = rc.getContext('2d'); c.fillStyle = '#b8b4ac'; c.fillRect(0, 0, 128, 128); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { const v = 150 + (r() * 70 | 0); c.fillStyle = `rgb(${v},${v - 2},${v - 6})`; c.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2); } c.strokeStyle = 'rgba(60,58,54,0.5)'; for (let i = 0; i < 7; i++) { c.beginPath(); let x = r() * 128, y = r() * 128; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += r() * 20; c.lineTo(x, y); } c.stroke(); } }
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex(rc), vertexColors: true })); m.position.set(ox, 0, oz); root.add(m); }
    S.floor = [30, 47]; S.track = S.gate; }
  if (/^site-z1-|^coldbarrow$/.test(P)) buildZ1Site(L, { box, drywall, blockAt, wallSolid, gapsOn, smokeAt, H, mat, rnd, G, dryM, woodM, dark, iron, turfM, boneM, house, roofOver, stoneWall, ashM, slateM, zoneData });
  if (P === 'hollowmere-dam') buildDam(L, { box, house, drywall, blockAt, roofOver, ashM, woodM, slateM, dark, iron });
  if (P === 'spiral-fold') {      // one wall wound inward fourteen times over a hillside, a ring to a generation; the inner rings mossed and sunken, the outer sharp
    const w = L.walls[0], room = L.areas.find((a) => a.z === 4), c = mid(room), far = Math.max(...w.pts.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1])));
    const secret = L.doors.filter((d) => d.kind === 'secret').map((d) => ({ ...d, w: 1.4 }));
    for (let i = 1; i < w.pts.length; i++) { const a = w.pts[i - 1], b = w.pts[i], r = Math.hypot((a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]) / far; drywall(a, b, 0.85 + r * 0.7, 0.6, gapsOn(a, b, secret, 2.2).map(([p, q]) => [p, q]), 0.75 + r * 0.25); }
    const last = w.pts[w.pts.length - 1], prev = w.pts[w.pts.length - 2], ux = last[0] - prev[0], uz = last[1] - prev[1], ul = Math.hypot(ux, uz) || 1;      // the wall that simply stops, its last stones laid ready beside it
    const end = Math.hypot(w.pts[0][0] - c[0], w.pts[0][1] - c[1]) > Math.hypot(last[0] - c[0], last[1] - c[1]) ? w.pts[0] : last; for (let i = 0; i < 8; i++) box(0.5 + rnd() * 0.3, 0.3, 0.4, dryM, end[0] + 1.5 + (i % 4) * 0.6, H(...end) + 0.15 + Math.floor(i / 4) * 0.3, end[1] + 1.2, rnd() * 0.4);
    for (const m of L.marks.filter((x) => x.t === 'stone')) { const [mx, mz] = m.at, y = H(mx, mz), st = box(0.5, 1.4, 0.3, ashM, mx, y + 0.7, mz, 0); for (let k = 0; k < 3; k++) box(0.25, 0.04, 0.02, dark, mx, y + 0.9 + k * 0.12, mz + 0.16); blockAt(mx, mz, 0.3); }      // a ring-stone at each ring's gate, cut with the family's mark
    { const [[x0, z0], [x1, z1]] = room.rect, r = Math.min(x1 - x0, z1 - z0) / 2, y = L.flat.find((f) => f.rect === room.rect || (f.rect && f.rect[0][0] === x0)).y, n = 16;      // the round hut, heather-thatched, with smoke
      for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.25) continue; box(2 * Math.PI * r / n + 0.05, 1.8, 0.6, dryM, c[0] + Math.cos(a) * (r - 0.3), y + 0.9, c[1] + Math.sin(a) * (r - 0.3), -a + Math.PI / 2); solid.push({ ax: ox + c[0] + Math.cos(a - 0.2) * (r - 0.3), az: oz + c[1] + Math.sin(a - 0.2) * (r - 0.3), bx: ox + c[0] + Math.cos(a + 0.2) * (r - 0.3), bz: oz + c[1] + Math.sin(a + 0.2) * (r - 0.3), r: 0.3 }); }
      const rf = new THREE.Mesh(new THREE.ConeGeometry(r + 0.5, 2.4, 16), heatherM); rf.position.set(c[0], y + 1.8 + 1.2, c[1]); G.add(rf); L.roofs.push({ mesh: rf, rect: room.rect }); smokeAt(c[0], c[1], y + 3.4); S.hut = [c[0], c[1] + r + 1.4]; S.fire = S.hut; }
    for (const a of L.areas.filter((x) => x.k === 'water' && x.circle)) { const [px, pz, pr] = a.circle, y = H(px, pz), dp = new THREE.Mesh(new THREE.CircleGeometry(pr, 20), new THREE.MeshLambertMaterial({ color: 0x3a4a4a })); dp.rotation.x = -Math.PI / 2; dp.position.set(px, y + 0.04, pz); G.add(dp); const rim = new THREE.Mesh(new THREE.RingGeometry(pr, pr + 0.6, 20), new THREE.MeshLambertMaterial({ color: 0x6a5a44 })); rim.rotation.x = -Math.PI / 2; rim.position.set(px, y + 0.05, pz); G.add(rim); S.pond = [px, pz + pr + 1]; }      // the dew-pond, lined with puddled clay
    const pens = L.labels.find((q) => q.z === 3); if (pens) for (let i = 0; i < 3; i++) { const px = pens.at[0] + (i - 1) * 4.2, pz = pens.at[1], y = H(px, pz); for (const [ax, az, bx, bz] of [[-1.6, -1.2, 1.6, -1.2], [1.6, -1.2, 1.6, 1.2], [-1.6, -1.2, -1.6, 1.2]]) drywall([px + ax, pz + az], [px + bx, pz + bz], 1.0, 0.5); const tr = box(3.6, 0.3, 2.8, turfM, px, y + 1.15, pz); tr.rotation.x = 0.12; L.roofs.push({ mesh: tr, rect: [[px - 1.8, pz - 1.4], [px + 1.8, pz + 1.4]] }); }      // three low pens against the seventh ring, roofed with turf
    S.track = [end[0] + 2, end[1] + 3]; S.pens = pens ? pens.at : c; }
  if (pieces.length) { const g = new THREE.BoxGeometry(1, 1, 1), uvs = g.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setXY(i, uvs.getX(i) * 1.3, uvs.getY(i));
    const im = new THREE.InstancedMesh(g, dryM, pieces.length), cap = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(gritTile(), 1, 1, 0xe2dccf), pieces.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cl = new THREE.Color();
    pieces.forEach(([x, y, z, l, h, t, ry, tn], i) => { q.setFromEuler(e.set(0, ry, 0)); m4.compose(new THREE.Vector3(ox + x, y + h / 2 - 0.1, oz + z), q, new THREE.Vector3(l, h, t)); im.setMatrixAt(i, m4); const k = (0.85 + rnd() * 0.3) * tn; im.setColorAt(i, cl.setRGB(k * (tn < 0.9 ? 0.92 : 1), k, k * (tn < 0.9 ? 0.85 : 0.95)));
      m4.compose(new THREE.Vector3(ox + x, y + h - 0.12, oz + z), q, new THREE.Vector3(l, 0.2, t * 0.75)); cap.setMatrixAt(i, m4); cap.setColorAt(i, tn < 0.9 ? cl.setRGB(0.5, 0.62, 0.38) : cl.setRGB(k * 0.9, k * 0.9, k * 0.86)); });      // the inner rings' copes mossed green
    for (const o of [im, cap]) { o.frustumCulled = false; root.add(o); state.surfaceOnly.push(o); } }
  L.built = true; (state.lands = state.lands || []).push({ plan: L.plan, unit: L.unit, pieces: pieces.length, roofs: L.roofs.length, birch: L.birch || 0, ferns: L.ferns || 0, spots: Object.keys(S) });
}
function buildLand(L, zoneData) {
  const [ox, oz] = L.at, G = new THREE.Group(); G.position.set(ox, 0, oz); root.add(G); L.group = G; L.roofs = [];
  const rnd = makeRng(L.plan.length * 7907 + 11), H = (lx, lz) => height(ox + lx, oz + lz);
  const mat = (cv, rx, ry, color) => new THREE.MeshLambertMaterial({ map: tex(cv, rx, ry), color: color || 0xffffff });
  const stoneCv = gritTile(), stoneM = mat(stoneCv, 1, 1, 0x9c978c), woodM = mat(woodTile(), 1, 1, 0x6e5a48), dark = new THREE.MeshLambertMaterial({ color: 0x1c1a19 }), iron = ironMat(0x2e2c2b);
  const stoneS = stoneM.clone(), quoinL = new THREE.MeshLambertMaterial({ map: faceMap(), color: 0x9d998f }), driftL = new THREE.MeshLambertMaterial({ color: 0x615e58, vertexColors: true }), mrnd = makeRng(L.plan.length * 37 + 3); stoneS.vertexColors = quoinL.vertexColors = true;      // masonry (sitting 104), on its own dice
  const turfM = OLDSURF ? new THREE.MeshLambertMaterial({ color: 0x4d5434 }) : mat(surfTile('turf'), 4, 4, 0xd0d4c4), peatM = new THREE.MeshLambertMaterial({ color: 0x2c2520 }), withy = new THREE.MeshLambertMaterial({ color: 0x7a6a42 }), thatch = OLDSURF ? new THREE.MeshLambertMaterial({ color: 0x5f5236, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: tex(surfTile('thatch')), color: 0xc4b8a0, side: THREE.DoubleSide }), boneM = new THREE.MeshLambertMaterial({ color: 0xc9c1ad });
  const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
  const blockAt = (x, z, r) => solid.push({ ax: ox + x, az: oz + z, bx: ox + x, bz: oz + z, r });
  for (const a of L.areas) if (a.room && zoneData.sheets.get(a.room)) L.rooms[a.room] = zoneData.sheets.get(a.room);
  for (const q of L.labels) if (zoneData.sheets.get(q.room)) L.rooms[q.room] = zoneData.sheets.get(q.room);
  const mid = (a) => a.rect ? [(a.rect[0][0] + a.rect[1][0]) / 2, (a.rect[0][1] + a.rect[1][1]) / 2] : a.circle ? a.circle : [0, 0];
  for (const a of L.areas) if (!a.room && a.k === 'heap') { const h = L.areas.filter((b) => b.house && b.room).sort((p, q) => Math.hypot(...mid(p).map((v, i) => v - mid(a)[i])) - Math.hypot(...mid(q).map((v, i) => v - mid(a)[i])))[0]; if (h && Math.hypot(mid(h)[0] - mid(a)[0], mid(h)[1] - mid(a)[1]) < 40) a.of = h.room; }
  for (const a of L.areas) if (!a.room && !a.of && !a.band && a.k !== 'reed') { let d = 70, lb = null; for (const q of L.labels) { const e = Math.hypot(q.at[0] - mid(a)[0], q.at[1] - mid(a)[1]); if (e < d && L.rooms[q.room]) { d = e; lb = q; } } if (lb) a.of = lb.room; }      // the cut banks: the strips the plan draws under its label for them
  const S = L.spots = {};      // where each thing the plan draws stands, for the people its sheets put there
  const keyN = (a) => (a.name || '').toLowerCase(), routes = L.routes.map((r) => r.pts);
  const onRoute = (q) => routes.some((P) => P.some((p, i) => i && (() => { const a = P[i - 1], dx = p[0] - a[0], dz = p[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / l2)); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t) < 1.2; })()));
  // dry stone, chest-high and turf-capped, laid in pieces about as long as they are high: one instanced mesh for all
  const pieces = [];
  const zoneSegs = segs.filter((q) => !q.land).map((q) => [[q.ax - ox, q.az - oz], [q.bx - ox, q.bz - oz]]);
  const crossings = (a, b, Lw) => { const out = []; for (const [p, q] of zoneSegs) { const d1x = b[0] - a[0], d1z = b[1] - a[1], d2x = q[0] - p[0], d2z = q[1] - p[1], den = d1x * d2z - d1z * d2x; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - a[0]) * d2z - (p[1] - a[1]) * d2x) / den, u = ((p[0] - a[0]) * d1z - (p[1] - a[1]) * d1x) / den; if (t > 0 && t < 1 && u > 0 && u < 1) out.push([t * Lw - 1.6, t * Lw + 1.6]); } return out; };      // where a way of the zone sheet crosses a wall, the wall is broken for it (new)
  const drywall = (a, b, h = 1.3, t = 0.7, gaps = []) => { const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz); if (Lw < 0.1) return; const ux = dx / Lw, uz = dz / Lw; gaps = [...gaps, ...crossings(a, b, Lw)];
    const runs = []; let c = 0; for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 > c) runs.push([c, g0]); c = Math.max(c, g1); } if (c < Lw) runs.push([c, Lw]);
    for (const [f0, f1] of runs) { if (f1 - f0 < 0.3) continue; const n = Math.max(1, Math.round((f1 - f0) / 1.3)), l = (f1 - f0) / n;
      for (let i = 0; i < n; i++) { const m = f0 + (i + 0.5) * l, px = a[0] + ux * m, pz = a[1] + uz * m; pieces.push([px, H(px, pz), pz, l + 0.03, h * (0.9 + rnd() * 0.14), t, -Math.atan2(uz, ux)]); }
      solid.push({ ax: ox + a[0] + ux * f0, az: oz + a[1] + uz * f0, bx: ox + a[0] + ux * f1, bz: oz + a[1] + uz * f1, r: t / 2 }); } };
  const gapsOn = (a, b, list) => { const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz) || 1, out = []; for (const d of list) { const al = (d.at[0] - a[0]) * dx / Lw + (d.at[1] - a[1]) * dz / Lw, off = Math.abs((d.at[0] - a[0]) * dz / Lw - (d.at[1] - a[1]) * dx / Lw); if (off < 2.2 && al > -d.w / 2 && al < Lw + d.w / 2) out.push([al - d.w / 2, al + d.w / 2]); } return out; };
  const hurdle = (a, b, open) => { const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz), n = Math.max(2, Math.round(Lw / 1.2)), ry = -Math.atan2(dz, dx); for (let i = 0; i <= n; i++) { const px = a[0] + dx * i / n, pz = a[1] + dz * i / n; box(0.08, 1.15, 0.08, woodM, px, H(px, pz) + 0.55, pz); }
    for (let r = 0; r < 4; r++) { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; box(Lw, 0.05, 0.05, withy, mx, H(mx, mz) + 0.25 + r * 0.24, mz, ry); } if (!open) solid.push({ ax: ox + a[0], az: oz + a[1], bx: ox + b[0], bz: oz + b[1], r: 0.1 }); };
  const smokeAt = (x, z, y) => { for (let k = 0; k < 5; k++) { const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false })); sm.position.set(ox + x + (rnd() - 0.5) * 0.4, y + 0.6 + k * 1.0, oz + z); sm.scale.set(1.3 + k * 0.6, 1.3 + k * 0.6, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); } };
  const circleWall = (c, doors, extra = []) => { const [cx, cz, r] = c, n = Math.max(24, Math.round(Math.PI * 2 * r / 3.2)); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, A = [cx + Math.cos(a0) * r, cz + Math.sin(a0) * r], B = [cx + Math.cos(a1) * r, cz + Math.sin(a1) * r]; drywall(A, B, 1.3, 0.7, gapsOn(A, B, [...doors, ...extra])); } };
  const doors = L.doors.map((d) => ({ ...d, w: Math.max(2.2, d.w) }));
  // the rings: a circle walled round; the inner ring takes a hurdle gate for every pen of the outer, with its post cut with the pen's number
  const rings = L.areas.filter((a) => a.circle && (a.k === 'yard' || a.k === 'garden')).sort((p, q) => q.circle[2] - p.circle[2]);
  const radial = L.walls.filter((w) => !w.inner && rings.length > 1 && w.pts.length === 2 && w.pts.every((q) => rings.some((rg) => Math.abs(Math.hypot(q[0] - rg.circle[0], q[1] - rg.circle[1]) - rg.circle[2]) < 2)));
  let penGates = [];
  if (rings.length > 1) { const [cx, cz, ri] = rings[rings.length - 1].circle, angs = radial.map((w) => { const q = Math.hypot(w.pts[0][0] - cx, w.pts[0][1] - cz) < Math.hypot(w.pts[1][0] - cx, w.pts[1][1] - cz) ? w.pts[1] : w.pts[0]; return Math.atan2(q[1] - cz, q[0] - cx); }).sort((p, q) => p - q);
    penGates = angs.map((a, i) => { const b = angs[(i + 1) % angs.length] + (i === angs.length - 1 ? Math.PI * 2 : 0), m = (a + b) / 2; return { at: [cx + Math.cos(m) * ri, cz + Math.sin(m) * ri], w: 1.8, n: i + 1, ang: m }; }); }
  for (const rg of rings) circleWall(rg.circle, doors, rg === rings[rings.length - 1] ? penGates : []);
  for (const g of penGates) { const [cx, cz] = rings[rings.length - 1].circle, tx = -Math.sin(g.ang), tz = Math.cos(g.ang);
    for (const s of [-1, 1]) { const px = g.at[0] + tx * s * 1.05, pz = g.at[1] + tz * s * 1.05, h0 = H(px, pz); box(0.22, 1.6, 0.22, woodM, px, h0 + 0.8, pz); if (s < 0) for (let i = 0; i < g.n; i++) box(0.24, 0.012, 0.05, dark, px, h0 + 0.55 + i * 0.07, pz); }      // the gatepost, its number cut in strokes
    if (g.n % 4 === 1) { const px = g.at[0] + Math.cos(g.ang) * 1.6, pz = g.at[1] + Math.sin(g.ang) * 1.6, o = box(1.8, 1.0, 0.06, withy, px, H(px, pz) + 0.5, pz, -Math.atan2(tz, tx)); o.rotation.z = 0.25; } }      // most pens have lost their hurdles; a few lean by the gate
  // walls drawn on the plan: a wall along one of its ways is an alley between two walls; a wall inside a building is its partition
  for (const w of L.walls) { if (w.inner) continue; const [a, b] = [w.pts[0], w.pts[w.pts.length - 1]];
    if (w.pts.length === 2 && onRoute(a) && onRoute(b)) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * 1.5, nz = dx / l * 1.5; drywall([a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz]); drywall([a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz]); L.alley = (L.alley || 0) + 1; continue; }
    for (let i = 1; i < w.pts.length; i++) drywall(w.pts[i - 1], w.pts[i], 1.3, 0.7, gapsOn(w.pts[i - 1], w.pts[i], doors)); }
  // the areas the plan draws
  for (const a of L.areas) {
    if (a.k === 'street' && a.walled && a.rect) {      // the drove: a walled green track a flock wide, its trough by the wall
      const [[x0, z0], [x1, z1]] = a.rect, along = x1 - x0 >= z1 - z0, mid = along ? (z0 + z1) / 2 : (x0 + x1) / 2, half = 2.5;
      if (along) { drywall([x0, mid - half], [x1, mid - half]); drywall([x0, mid + half], [x1, mid + half]); } else { drywall([mid - half, z0], [mid - half, z1]); drywall([mid + half, z0], [mid + half, z1]); }
      const tx = along ? (x0 + x1) / 2 : mid - half + 0.75, tz = along ? mid - half + 0.75 : (z0 + z1) / 2, h0 = H(tx, tz); box(along ? 2.0 : 0.6, 0.5, along ? 0.6 : 2.0, stoneM, tx, h0 + 0.25, tz); box(along ? 1.7 : 0.4, 0.02, along ? 0.4 : 1.7, new THREE.MeshLambertMaterial({ color: 0x1c2526 }), tx, h0 + 0.49, tz); blockAt(tx, tz, 0.6);
      S.drove = [(x0 + x1) / 2 + (along ? 12 : 0), along ? mid : (z0 + z1) / 2]; S.trough = [tx, tz]; continue; }
    if (a.k === 'cinder' && a.rect) {      // a cut bank: its face at the back, striped brown and black, bog-oak in it, the old stacks grey on the lip
      const [[x0, z0], [x1, z1]] = a.rect, n = Math.ceil((x1 - x0) / 2.6), fc = document.createElement('canvas'); fc.width = 16; fc.height = 32; { const c = fc.getContext('2d'); for (let y = 0; y < 32; y += 2) { c.fillStyle = ['#2a221c', '#3d3127', '#1d1916', '#4a3a2b', '#2f2620'][(y / 2 + (y > 16 ? 1 : 0)) % 5]; c.fillRect(0, y, 16, 2); } for (let i = 0; i < 10; i++) { c.fillStyle = '#16120f'; c.fillRect((i * 7) % 16, (i * 11) % 32, 2, 1); } }
      const faceM = mat(fc, 1, 1);
      for (let i = 0; i < n; i++) { const px = x0 + (i + 0.5) * (x1 - x0) / n, d = 0.15 + rnd() * 0.2; box((x1 - x0) / n + 0.04, 1.25, 0.5, faceM, px, -0.4, z0 + d); }
      solid.push({ ax: ox + x0, az: oz + z0, bx: ox + x1, bz: oz + z0, r: 0.3 });
      for (let i = 0; i < 2; i++) { const px = x0 + (0.25 + i * 0.45) * (x1 - x0), lg = box(0.32, 0.32, 3.2 + rnd() * 2, new THREE.MeshLambertMaterial({ color: 0x141211 }), px, -0.75, z0 + 0.6, 0.4 + rnd()); lg.rotation.x = 0.1; }
      for (let i = 0; i < 3; i++) { const px = x0 + (0.15 + i * 0.33) * (x1 - x0), pz = z1 + 1.4, h0 = H(px, pz); for (let k = 0; k < 3; k++) box(1.6 - k * 0.35, 0.36, 1.0 - k * 0.2, new THREE.MeshLambertMaterial({ color: 0x5f5a52 }), px, h0 + 0.18 + k * 0.36, pz); blockAt(px, pz, 0.8); }
      if (!S.faces) S.faces = [(x0 + x1) / 2, z0 + 1.6]; continue; }
    if (a.k === 'water' && a.house && a.rect) {      // a stone tank, now a pond: steps down one side, the washing pole
      const [[x0, z0], [x1, z1]] = a.rect, h0 = H(x0 - 1, z0 - 1); for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]); box(l + 0.5, 0.45, 0.5, stoneM, mx, h0 + 0.05, mz, -Math.atan2(q[1] - p[1], q[0] - p[0])); }
      const wtr = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({ color: 0x2f3d2a })); wtr.rotation.x = -Math.PI / 2; wtr.position.set((x0 + x1) / 2, h0 - 0.25, (z0 + z1) / 2); G.add(wtr);
      for (let i = 0; i < 4; i++) box(0.9, 0.18, 1.6, stoneM, x0 + 0.5 + i * 0.7, h0 - 0.1 - i * 0.22, (z0 + z1) / 2);
      const pl = box(0.07, 0.07, (z1 - z0) + 1.2, woodM, (x0 + x1) / 2 + 1, h0 + 0.4, (z0 + z1) / 2, 0.3); pl.rotation.x = 0.12; S.wash = [x0 - 1.4, (z0 + z1) / 2];
      for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) solid.push({ ax: ox + p[0], az: oz + p[1], bx: ox + q[0], bz: oz + q[1], r: 0.3 }); continue; }
    if (a.k === 'water' && a.circle) {      // a sink: a skin of moss over water, green-gold and too green, that will not bear
      const mc = document.createElement('canvas'); mc.width = mc.height = 64; { const c = mc.getContext('2d'); c.fillStyle = '#7f8a35'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 500; i++) { c.fillStyle = ['#9aa040', '#6c7a2c', '#b3a74a', '#5b6626', '#8f9a3a'][i % 5]; c.fillRect(rnd() * 64, rnd() * 64, 1 + rnd() * 3, 1 + rnd() * 2); } for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(30,34,20,0.5)'; c.beginPath(); c.ellipse(rnd() * 64, rnd() * 64, 3 + rnd() * 5, 2 + rnd() * 3, rnd() * 3, 0, 7); c.fill(); } }
      const [cx, cz, r] = a.circle, sk = new THREE.Mesh(new THREE.CircleGeometry(r + 1.5, 32), mat(mc, r / 3, r / 3, 0x6e6e58)); sk.rotation.x = -Math.PI / 2; sk.position.set(cx, H(cx + r + 3, cz) + 0.03, cz); G.add(sk);
      for (let i = 0; i < 20; i++) { const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2; solid.push({ ax: ox + cx + Math.cos(a0) * r, az: oz + cz + Math.sin(a0) * r, bx: ox + cx + Math.cos(a1) * r, bz: oz + cz + Math.sin(a1) * r, r: 0.2 }); }
      for (let i = 0; i < 26; i++) { const an = rnd() * 6.283, rr = Math.sqrt(rnd()) * r * 0.95, t = box(0.5 + rnd() * 0.5, 0.06, 0.4 + rnd() * 0.4, new THREE.MeshLambertMaterial({ color: [0xa19a48, 0x6f7234, 0x8b8f45][i % 3] }), cx + Math.cos(an) * rr, 0.06, cz + Math.sin(an) * rr, rnd() * 3); }
      S.sink = [cx, cz - r - 1.5]; continue; }
    if (a.k === 'heap' && a.circle) {      // the last stack, the size of a cottage: turves laid in courses, the top weathered grey
      const [cx, cz] = a.circle, h0 = H(cx, cz), tf = [0x2c2520, 0x342a22, 0x251f1b, 0x3a2f25], grey = [0x57524b, 0x4c4842, 0x625c53];
      for (let k = 0; k < 9; k++) { const w = 5.6 - k * 0.42, d = 4.2 - k * 0.32, y = h0 + 0.17 + k * 0.33, nx = Math.max(1, Math.round(w / 0.62)), nz = Math.max(1, Math.round(d / 0.45)), top = k > 5;
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (i && j && i < nx - 1 && j < nz - 1 && k < 8) continue; const t = box(w / nx - 0.04, 0.3, d / nz - 0.04, new THREE.MeshLambertMaterial({ color: (top ? grey : tf)[(i * 3 + j + k) % (top ? 3 : 4)] }), cx - w / 2 + (i + 0.5) * w / nx + (rnd() - 0.5) * 0.06, y, cz - d / 2 + (j + 0.5) * d / nz + (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.08); }
        box(w - 0.1, 0.3, d - 0.1, peatM, cx, y, cz); }
      blockAt(cx - 1.4, cz, 2.1); blockAt(cx + 1.4, cz, 2.1); S.stack = [cx, cz + 3.0]; continue; }
    if (a.k === 'room' && a.house && a.rect) {      // a turf hut: walls of cut turf, a turf roof, a low door, smoke through the roof
      const tc = document.createElement('canvas'); tc.width = tc.height = 32; { const c = tc.getContext('2d'); for (let y = 0; y < 32; y += 4) for (let x = (y / 4) % 2 * 4; x < 40; x += 8) { c.fillStyle = ['#3a3125', '#43392b', '#33291f'][(x + y) % 3]; c.fillRect(x - 4, y, 7, 3); c.fillStyle = '#4f5634'; c.fillRect(x - 4, y, 7, 1); } }
      const rc = document.createElement('canvas'); rc.width = rc.height = 32; { const c = rc.getContext('2d'); c.fillStyle = '#4a4f30'; c.fillRect(0, 0, 32, 32); for (let i = 0; i < 160; i++) { c.fillStyle = ['#5d6238', '#3c4127', '#6b6a40', '#2f3320'][i % 4]; c.fillRect(rnd() * 32, rnd() * 32, 1, 2 + rnd() * 3); } }
      const [[x0, z0], [x1, z1]] = a.rect, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h0 = H(cx, cz); box(w, 1.5, d, mat(tc, w / 1.2, 1.2), cx, h0 + 0.75, cz); const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.3, 1.6, 4), mat(rc, 3, 1)); rf.rotation.y = Math.PI / 4; rf.scale.z = d / w; rf.position.set(cx, h0 + 2.3, cz); G.add(rf);
      box(0.8, 1.2, 0.06, dark, cx, h0 + 0.6, z1 + 0.02); smokeAt(cx, cz, h0 + 2.6); dress(G, { rect: a.rect, t: 0, H: 1.5, ground: H, gaps: [{ at: [cx, z1], w: 1.0 }], rnd: mrnd, ashM: driftL, quoinsOn: false }); solid.push({ ax: ox + x0 + 0.3, az: oz + cz, bx: ox + x1 - 0.3, bz: oz + cz, r: d / 2 }); S.hut = [cx, z1 + 1.4]; continue; }
    if (a.k === 'yard' && a.house && a.rect) {      // the strays' fold: hurdles at the turf's edge, the gate open
      const [[x0, z0], [x1, z1]] = a.rect, gx = (x0 + x1) / 2; hurdle([x0, z0], [gx - 1.2, z0]); hurdle([gx + 1.2, z0], [x1, z0]); hurdle([x1, z0], [x1, z1]); hurdle([x1, z1], [x0, z1]); hurdle([x0, z1], [x0, z0]); S.fold = [gx, z0 - 1.5]; continue; }
    if (a.k === 'hall' && a.house && a.rect) {      // the drovers' hall: long and low; the end with the hearth roofed and thatched, the other open to the sky, fallen rafters in it
      const [[x0, z0], [x1, z1]] = a.rect, fire = L.marks.find((m) => m.t === 'fire' && m.at && inR(m.at[0], m.at[1], a.rect)), part = L.walls.filter((w) => w.inner), full = part.find((w) => Math.abs(Math.abs(w.pts[1][1] - w.pts[0][1]) - (z1 - z0)) < 0.5) || part[0];
      const xd = full ? full.pts[0][0] : (x0 + x1) / 2, roofE = fire ? fire.at[0] > xd : true, [rx0, rx1] = roofE ? [xd, x1] : [x0, xd];
      const hw = (p, q, h, rag) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / 1.4)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, px = p[0] + dx * t, pz = p[1] + dz * t, hh = rag ? 0.5 + rnd() * 1.6 : h; shadeWall(box(l / n + 0.02, hh, 0.6, stoneS, px, H(px, pz) + hh / 2, pz, -Math.atan2(dz, dx)).geometry, { y0: hh / 2, tint: 0.9 + mrnd() * 0.12, head: rag ? 1 : 0, top: 2.3 }); } };
      const ragged = (p, q) => !roofE ? Math.max(p[0], q[0]) > xd + 0.1 : Math.min(p[0], q[0]) < xd - 0.1, gapW = 3;
      for (const [p, q] of [[[x0, z0], [xd, z0]], [[xd, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [xd, z1]], [[xd, z1], [x0, z1]]]) { hw(p, q, 2.3, ragged(p, q)); solid.push({ ax: ox + p[0], az: oz + p[1], bx: ox + q[0], bz: oz + q[1], r: 0.3 }); }
      const oe = roofE ? x0 : x1, zm = (z0 + z1) / 2; hw([oe, z0], [oe, zm - gapW / 2], 2.3, true); hw([oe, zm + gapW / 2], [oe, z1], 2.3, true); solid.push({ ax: ox + oe, az: oz + z0, bx: ox + oe, bz: oz + zm - gapW / 2, r: 0.3 }, { ax: ox + oe, az: oz + zm + gapW / 2, bx: ox + oe, bz: oz + z1, r: 0.3 });      // the open end's wall, broken through
      dress(G, { rect: a.rect, t: 0.6, H: 2.3, ground: H, gaps: [{ at: [oe, zm], w: gapW }, ...L.doors], rnd: mrnd, quoinM: quoinL, ashM: driftL, quoinAt: (sx) => (sx > 0) === roofE });      // quoins at the roofed end's corners, ash against the walls (sitting 104)
      if (full) { const za = Math.min(full.pts[0][1], full.pts[1][1]), zb = Math.max(full.pts[0][1], full.pts[1][1]); hw([xd, za], [xd, zm - 0.6], 2.3); hw([xd, zm + 0.6], [xd, zb], 2.3); solid.push({ ax: ox + xd, az: oz + za, bx: ox + xd, bz: oz + zm - 0.6, r: 0.3 }, { ax: ox + xd, az: oz + zm + 0.6, bx: ox + xd, bz: oz + zb, r: 0.3 }); }      // the door between the two ends (new)
      for (const w of part) if (w !== full) { const [p, q] = w.pts; box(0.12, 1.8, Math.abs(q[1] - p[1]), woodM, p[0], H(p[0], (p[1] + q[1]) / 2) + 0.9, (p[1] + q[1]) / 2); solid.push({ ax: ox + p[0], az: oz + p[1], bx: ox + q[0], bz: oz + q[1], r: 0.1 }); }      // a screen by the hearth
      { const roof = new THREE.Group(), ex = (rx1 - rx0) / 2 + 0.4, eb = (z1 - z0) / 2 + 0.5, rise = 1.8, sl = Math.hypot(eb, rise); for (const sg of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(ex * 2, sl), perMetre(thatch, ex * 2, sl, 2)); m.position.set(0, 2.3 + rise / 2, sg * eb / 2); m.rotation.x = -sg * Math.atan2(eb, rise); roof.add(m); } roof.position.set((rx0 + rx1) / 2, H((rx0 + rx1) / 2, zm), zm); G.add(roof); L.roofs.push({ rect: [[rx0, z0], [rx1, z1]], mesh: roof }); L.roofed = [[rx0, z0], [rx1, z1]]; }
      for (let i = 0; i < 6; i++) { const px = (roofE ? x0 : xd) + 1 + rnd() * (Math.abs(xd - (roofE ? x0 : x1)) - 2), pz = z0 + 1 + rnd() * (z1 - z0 - 2), bm = box(0.2, 0.2, 3 + rnd() * 3, woodM, px, H(px, pz) + 0.12, pz, rnd() * 3); bm.rotation.z = (rnd() - 0.5) * 0.4; }      // the open end: fallen rafters
      for (let i = 0; i < 3; i++) { const bx = rx0 + 1.2 + i * ((rx1 - rx0 - 2.4) / 2), bz = z0 + 0.8; box(1.6, 0.45, 0.4, woodM, bx, H(bx, bz) + 0.22, bz); const bt = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.36), new THREE.MeshLambertMaterial({ map: sharp(benchCuts(i)), transparent: true, depthWrite: false })); bt.rotation.x = -Math.PI / 2; bt.position.set(bx, H(bx, bz) + 0.452, bz); G.add(bt); }      // three benches, the dogs' names and the drovers' marks cut in them (sitting 111: words.js; the names and marks new)
      const kx = rx1 - 0.9, kz = z1 - 0.9; box(0.9, 0.55, 0.6, mat(woodTile(), 1, 1, 0x4d3c2e), kx, H(kx, kz) + 0.28, kz); blockAt(kx, kz, 0.5);      // the kist of salt
      S['roofed end'] = fire ? [fire.at[0] - 1.4, fire.at[1] + 0.8] : [(rx0 + rx1) / 2, zm]; S.hall = [oe + (roofE ? -1.6 : 1.6), zm]; continue; }
  }
  // what the plan marks
  for (const m of L.marks) { if (!m.at) continue; const [mx, mz] = m.at, h0 = H(mx, mz), inHall = L.roofed && inR(mx, mz, L.roofed, 0.5);
    if (m.t === 'bell') { box(0.34, 3.6, 0.34, mat(woodTile(), 1, 3, 0xd6d2c8), mx, h0 + 1.8, mz); const y = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 14, Math.PI), iron); y.position.set(mx, h0 + 3.45, mz); y.rotation.z = Math.PI; G.add(y); box(0.8, 0.08, 0.1, iron, mx, h0 + 3.5, mz); blockAt(mx, mz, 0.3);      // the bell post: oak twice a man's height, silver against the sky, its iron yoke empty
      S.post = [mx + 2.4, mz + 0.4]; S.pens = [mx - 9, mz + 6]; }
    else if (m.t === 'fire') { for (let i = 0; i < 9; i++) box(0.26, 0.18, 0.22, stoneM, mx + Math.cos(i * 0.7) * 0.55, h0 + 0.09, mz + Math.sin(i * 0.7) * 0.45, i * 0.7); blockAt(mx, mz, 0.5);
      const lit = !inHall && /smoke/i.test(L.fabric.outside || ''); if (lit) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0xffa23c, transparent: true, opacity: 0.85 })); f.position.set(mx, h0 + 0.33, mz); G.add(f); if (fireL) fireL.add(ox + mx, h0 + 1.1, oz + mz + 0.4, { gy: h0, power: 20, dist: 14 }); else { const l = new THREE.PointLight(0xff9a50, 20, 14, 1.6); l.position.set(mx, h0 + 1.1, mz + 0.4); G.add(l); } litFires.push([ox + mx, oz + mz]); }
      else for (let i = 0; i < 5; i++) box(0.3, 0.06, 0.12, new THREE.MeshLambertMaterial({ color: 0x141110 }), mx + (rnd() - 0.5) * 0.4, h0 + 0.05, mz + (rnd() - 0.5) * 0.4, rnd() * 3);      // the hearth cold: nobody winters here
      S.fire = [mx + 1.6, mz + 0.6]; }
    else if (m.t === 'stone') { for (let i = 0; i < 9; i++) box(0.5 - i * 0.03, 0.34, 0.45 - i * 0.03, stoneM, mx + Math.cos(i * 2.4) * (0.5 - i * 0.05), h0 + 0.17 + Math.floor(i / 3) * 0.34, mz + Math.sin(i * 2.4) * (0.5 - i * 0.05), i); box(0.42, 0.12, 0.3, turfM, mx, h0 + 1.12, mz, 0.4); blockAt(mx, mz, 0.7); S.stone = [mx + 1.5, mz + 0.5]; }      // the cutters' cairn, the newest turf on its top
    else if (m.t === 'danger') { const sl = box(0.06, 1.9, 0.06, woodM, mx, 0.9, mz); sl.rotation.z = 0.12; const bl = box(0.06, 0.32, 0.12, iron, mx + 0.14, 1.75, mz + 0.05); bl.rotation.z = 0.12; }      // the slane standing in the sink, Amis's
    else if (m.t === 'nest') { for (let i = 0; i < 26; i++) box(0.18 + rnd() * 0.35, 0.06 + rnd() * 0.1, 0.12 + rnd() * 0.3, new THREE.MeshLambertMaterial({ color: [0x3f372c, 0x5a4b3a, 0x2c2621, 0x6b6052, 0xbfb7a6][i % 5] }), mx + (rnd() - 0.5) * 1.6, H(mx, mz) + 0.05, mz + (rnd() - 0.5) * 1.2, rnd() * 3); for (let i = 0; i < 4; i++) box(0.05, 0.05, 0.4, boneM, mx + (rnd() - 0.5), H(mx, mz) + 0.08, mz + (rnd() - 0.5), rnd() * 3); }
  }
  for (const r of L.routes) if (r.pts.length) { const q = r.pts[Math.floor(r.pts.length / 2)]; S.track = S.track || [q[0] + 2.2, q[1]]; }
  // the dry stone: every piece, and the turf on its top
  if (pieces.length) { const g = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(g, mat(stoneCv, 1, 1, 0x8f8a80), pieces.length), cap = new THREE.InstancedMesh(g, turfM, pieces.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    pieces.forEach(([x, y, z, l, h, t, ry], i) => { q.setFromEuler(e.set(0, ry, 0)); m4.compose(new THREE.Vector3(ox + x, y + h / 2 - 0.08, oz + z), q, new THREE.Vector3(l, h, t)); im.setMatrixAt(i, m4); m4.compose(new THREE.Vector3(ox + x, y + h - 0.02, oz + z), q, new THREE.Vector3(l, 0.14, t + 0.12)); cap.setMatrixAt(i, m4); });
    im.frustumCulled = cap.frustumCulled = false; root.add(im, cap); state.surfaceOnly.push(im, cap); }
  if (L.plan === 'brackenreach' && TOWN) { const t1 = performance.now(); state.town = buildBrackenreach({ L, T: TOWN, G, H, rnd, smokeAt, solid, ox, oz, mats: { stoneM, woodM, dark, iron } }); state.town.ms = Math.round(performance.now() - t1); townTime = state.town.time; delete state.town.time;      // sitting 128
    const q2 = (TOWN.quarters.find((q) => q.room === 2) || {}).draw || {}, r2 = Object.keys(L.rooms).find((k) => /brackenreach-2$/.test(k)); L.spots.doorFolk = q2.door_folk || 0;      // sitting 130: the Row's people at their first-floor doors; the Factor and Hanna Teague where their entries put them (data/towns: new)
    if (r2 && q2.people) L.rooms[r2] = { ...L.rooms[r2], who: [...(L.rooms[r2].who || []), ...q2.people.map((p) => ({ who: p.who, where: p.where, when: p.when, perch: p.perch, note: 'new (sitting 130): ' + p.from }))] }; }
  L.built = true; (state.lands = state.lands || []).push({ plan: L.plan, unit: L.unit, pieces: pieces.length, alleys: L.alley || 0, pens: penGates.length, spots: Object.keys(S) });
}
const smokeAtH = (b, x, z, y) => { for (let k = 0; k < 5; k++) { const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xcfc8be })); sm.position.set(b.at[0] + x, b.pad + y + 0.6 + k * 1.0, b.at[1] + z); sm.scale.set(1.2 + k * 0.6, 1.2 + k * 0.6, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); } };
let smokeT = null; const smokeTex = () => smokeT || (smokeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(96,92,86,0.32)'); g.addColorStop(1, 'rgba(96,92,86,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })());
// which of a land's rooms a point is in: the smallest drawn area holding it, else the nearest named label
function landRoomAt(x, z) { const la = lands.length ? landAt(x, z, 6) : null; if (!la) return null; const { L, lx, lz } = la; let best = null;
  for (const a of L.areas) { const room = a.room || a.of; if (room && L.rooms[room] && !a.band && inA(a, lx, lz, a.house ? 8 : a.of ? 4 : 1) && (!best || sizeA(a) < sizeA(best))) best = { ...a, room }; }      // a building's room takes in the ground round it; a stack the plan draws by a building is that building's
  if (best) return { b: L, id: best.room, inside: !!(best.k === 'hall' && L.roofed && inR(lx, lz, L.roofed)) };
  let lb = null, d = 30; for (const q of L.labels) { const e = Math.hypot(q.at[0] - lx, q.at[1] - lz); if (e < d && L.rooms[q.room]) { d = e; lb = q; } }
  return lb ? { b: L, id: lb.room, inside: false } : { b: L, id: null, inside: false }; }
function landView() { const lead = party[0]; for (const L of lands) for (const r of L.roofs) r.mesh.visible = !inR(lead.pos.x - L.at[0], lead.pos.z - L.at[1], r.rect, 1.2); }
// the people a place's sheets put in the country, stood once every building is up: at the thing the sheet names
// (the fire, the stone, the stack, the faces, the boat, the lip of the fire-well, a way they are passing on), not in a
// ring round the place. A named person stands once: one the house or the inn already holds is not stood again. In the
// winter nobody stands who comes only in the summer. A crowd the sheet names stands three (new), one at a time one.
const WHERE_AT = [[/middle bench/, ['spring'], 3.2], [/^the shelter$/, ['gate'], 2.2], [/^the house$/, ['fire'], 2.0], [/stack/, ['stack', 'stack']], [/faces?\b/, ['faces', 'cut faces']], [/\bhuts?\b/, ['hut', 'turf hut']], [/hollows round/, ['fire', 'fire, lit', 'fire ring, cold'], 7], [/ring|fire|hearth/, ['fire', 'fire, lit', 'fire ring, cold'], 2.2],
  [/stone/, ['stone', 'the Roll Stone', 'the stone cross', 'cairn']], [/\blip\b/, ['the fire-well'], 3.2], [/spur|boat/, ["the band's boat"]], [/\bpost\b/, ['post', 'the oak post and its yoke']], [/board/, ['board']], [/pens/, ['pens']], [/roofed end/, ['roofed end']], [/drove/, ['drove']], [/track|passing|road/, ['track', 'way']]];
function standPeople() {
  const held = new Set([...houses.flatMap((b) => (b.people || []).map((q) => q.name)), ...(site ? site.people.map((q) => q.name) : [])]); let stood = 0, skipped = [];
  for (const P of pending) { const { p, s, x, z, anchors, people, land } = P;
    const list = [...(s.who || []).map((w) => ({ ...w, room: p.id })), ...(land ? Object.entries(land.rooms).flatMap(([room, sh]) => (sh.who || []).map((w) => ({ ...w, room }))) : [])];
    const pref = (w) => /always/.test(w.when) ? 0 : /\bday\b/.test(w.when) ? 1 : 2; list.sort((a, b) => pref(a) - pref(b));
    const nm0 = (w) => w.who.split(/,| who | with /)[0].trim(), inRoom = new Set(list.filter((w) => w.room !== p.id).flatMap((w) => [nm0(w), ...nm0(w).split(/ and /).map((q) => q.trim())])); for (let i = list.length - 1; i >= 0; i--) if (list[i].room === p.id && inRoom.has(nm0(list[i]))) list.splice(i, 1);      // one a plan's own room puts somewhere stands there, not where the zone sheet's line for the whole place would
    const seen = new Set(), seenParts = new Map();
    for (const w of list) { if (!w.when) continue;      // a sheet line naming a thing, not a person
      if (/^if\b/i.test(w.when)) { skipped.push(w.who + ' (' + w.when + ')'); continue; }
      if (/Gutter Kin/.test(w.who) && (/^after the move/i.test(w.when) ? !storyHas('W14') : storyHas('W14'))) { skipped.push(w.who + ' (' + w.when + (storyHas('W14') ? ': moved to the lodge' : ': before the move') + ')'); continue; }      // the Kin move to the Old Charcoal Lodge after W14 (O41: five of the six, Sere the one missing); before it they sleep at the glasshouse range, after it at the lodge (when the move falls, after W14, is new)      // one there only if something is so (Brida Coyle, if she is still working her rope) is not stood until the game plays it (new)
      if (PART === 'winter' && /summer/.test(w.when) && !/winter/.test(w.when)) { skipped.push(w.who + ' (summer)'); continue; }
      const name = w.who.split(/,| who | with /)[0].trim().replace(/^(her|his|their) (sons|daughters|children) /, ''), crowd = /^the\b|'s (people|cutters|band)|\b(folk|coughers|cutters|drovers|travellers|people|band)\b/i.test(name) && !/^the (Doleman|hut|stack)\b$/i.test(name);
      const parts = (w.when.match(/\b(dawn|day|dusk|night)\b/gi) || []).map((q) => q.toLowerCase()), had = seenParts.get(name) || [], again = !crowd && had.length && parts.length && !parts.some((q) => had.includes(q));      // sitting 130: one the sheets put in two places at two hours (Piers Ferrant: the square by day, the ladders' top at dusk) stands in both, each shown at its own hour
      if (/^Edda\b/.test(name) || (!again && (seen.has(name) || (!crowd && [...held].some((h) => name === h || name.startsWith(h + ' ')))))) continue; seen.add(name); if (!crowd) seenParts.set(name, [...had, ...parts]);      // one the house holds is not stood again, whatever the line goes on to say of him
      const where = (w.where || '').toLowerCase(); let at = null, r = 1.8;
      const perches = land && land.spots && land.spots.perches; if (perches && perches.length && /first floor|top of (the|her|his) ladders?/.test(where)) {      // sitting 130: Brackenreach's Upper Row, its people at their first-floor doors (brackenreach.js); about ninety live there, one in nine is shown (new)
        const tag = w.perch || (/^Piers Ferrant/.test(name) ? 'piers' : null), free = perches.filter((q) => !q.taken && !q.tag), cnt = crowd ? Math.min(land.spots.doorFolk || 3, free.length) : 1;
        const spots = tag ? perches.filter((q) => q.tag === tag).slice(0, 1) : Array.from({ length: cnt }, (_, i) => free[Math.floor((i + 0.5) * free.length / cnt)]);
        spots.forEach((pc, i) => { if (!pc) return; pc.taken = 1; let h = 0; for (const c of name + i) h = (h * 31 + c.charCodeAt(0)) >>> 0; const fx = land.at[0] + pc.x, fz = land.at[1] + pc.z;
          const f = new Fig(kindFor(name, tag ? 0 : 1, h), fx, fz, 1); f.speed = 0; f.lift = pc.y - height(fx, fz); f.yaw = 0; f.yawTo = 0; f.update(0); people.push({ fig: f, name, who: w.who, where: w.where, when: w.when }); stood++; (state.peopleAt = state.peopleAt || []).push([name, Math.round(fx), Math.round(fz)]); });
        if (!crowd) held.add(name); continue; }
      for (const [re, keys, rr] of WHERE_AT) if (re.test(where)) { for (const k of keys) { const q = land && land.spots[k] ? [land.at[0] + land.spots[k][0], land.at[1] + land.spots[k][1]] : anchors[k]; if (q) { at = q; r = rr || 1.8; break; } } if (at) break; }
      if (!at && land && land.spots[where.replace(/^the /, '')]) { const q = land.spots[where.replace(/^the /, '')]; at = [land.at[0] + q[0], land.at[1] + q[1]]; r = 2.2; }      // the plan's own spot by the sheet's own word ('the hall')
      if (!at && land && w.room !== p.id && !(land.areas || []).some((a) => a.room === w.room) && /upper floor/i.test((land.rooms[w.room] || {}).name || '')) { skipped.push(w.who + ' (' + (land.rooms[w.room] || {}).name + ': not drawn to walk in)'); continue; }      // a room the game does not build (Halwen's upper floor) stands nobody yet
      if (!at && land && w.room !== p.id) { const ar = (land.areas || []).find((a) => a.room === w.room && a.rect); if (ar) { const [[x0, z0], [x1, z1]] = ar.rect; at = [land.at[0] + (x0 + x1) / 2, land.at[1] + (z0 + z1) / 2]; r = Math.max(1.2, Math.min(3, Math.min(x1 - x0, z1 - z0) / 2 - 1)); } }      // a plan's own room with no named spot: its own floor (new)
      if (!at && /track|passing|road|way/.test(where)) { let bd = 1e9; for (const q of segs) { if (q.land) continue; const dx = q.bx - q.ax, dz = q.bz - q.az, t = Math.max(0, Math.min(1, ((x - q.ax) * dx + (z - q.az) * dz) / q.L2)), px = q.ax + dx * t, pz = q.az + dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; const l = Math.hypot(dx, dz) || 1; at = [px - dz / l * 3, pz + dx / l * 3]; } } r = 1.4; }      // on the verge of the way they pass on
      if (!at) { const first = Object.values(anchors)[0]; at = first || [x, z - 1.4]; r = 2.2; }
      const kin = /Gutter Kin/.test(name), nw = (name.match(/^(two|three|four|five|six|seven)\b/i) || [])[1], n = /one at a time/.test(w.who) ? 1 : nw && !/households/.test(name) ? Math.min(4, NUMS[nw.toLowerCase()]) : crowd ? 3 : / and /.test(name) ? 2 : 1, names = kin ? KIN.filter((k) => !(k === 'Sere' && storyHas('W14'))) : / and /.test(name) ? name.split(/ and /).flatMap((q) => { const m = q.match(/^(two|three|four|five|six|seven)\b/i); return m ? Array(Math.min(4, NUMS[m[1].toLowerCase()])).fill(q.trim()) : [q.trim()]; }) : Array(n).fill(name);      // 'Serjeant Oren Vale and four retainers': him, and the four      // the Gutter Kin are the six their members' file names, each as themselves (lore/gutter-kin-members.md); Sere is not stood once the story has played W14
      if (storyHas('W16') && names.filter((q) => /hired escorts/.test(q)).length > 1) names.splice(names.map((q) => /hired escorts/.test(q)).lastIndexOf(true), 1);      // after W16 Brother Coll has one escort left (Harne died in the Fold's rear range; Dack, his arm broken, stays)
      names.forEach((nm, i) => { let h = 0; for (const c of nm + i) h = (h * 31 + c.charCodeAt(0)) >>> 0; const band = /Doleman|band/i.test(w.who);
        for (let tr = 0; tr < 10; tr++) { const a = i * 2.2 + tr * 0.7 + p.n * 0.37, fx = at[0] + Math.cos(a) * r * (1 + tr * 0.12), fz = at[1] + Math.sin(a) * r * (r > 2.4 ? 1 : 0.75) * (1 + tr * 0.12); if (!dry(fx, fz) || blocked(fx, fz)) continue;
          const f = new Fig(band ? 'folk-e' : kin ? (!NO3D && personByName(nm) ? 'person-' + personByName(nm) : KIN_KIND[nm]) : kindFor(nm, names.indexOf(nm) === i ? 0 : 1, h), fx, fz, fx < at[0] ? 1 : -1); f.speed = 0; if (/child/i.test(nm)) f.small = 0.72; f.update(0); people.push({ fig: f, name: nm, who: w.who, where: w.where, when: w.when }); stood++; (state.peopleAt = state.peopleAt || []).push([nm, Math.round(fx), Math.round(fz)]); break; } });
      if (!crowd) held.add(name); } }
  state.people = { stood, skipped };
}
// ---- a deep (M1 part seven): a plan that lies under the ground, entered down a shaft from a place above
// (data/regions/<zone>.json deeps). The Burning Bank first, under the fire-well at z3-49: the cutters' ladder down
// the fire-well to the Ash Halls, soft grey ash that keeps every footprint under a crust of root-mat; the Warm Rows,
// rooms cut into a cooled peat wall at the fire's edge, reed in the doorways and a cooking hole glowing in each floor;
// the Black Wood, bog-oak trunks floor to roof; the Sleepers, brown faces and folded hands in the peat walls; the Red
// Seam, the live face glowing and the floor cracking into fire; the Steam Hollows, hot black pools under a hole of sky;
// and the Trackway, split oak laid on the old bog, running down and east into the Bell Pool, where the planks go on
// under the black water and nobody has followed them. Nothing is drawn past what the plan draws, and the Trackway is
// given no end. New and by rule: every height (the floor falls 4.5 m from the halls to the pool), the walls' heights,
// where the pools in the Hollows lie, which Sleeper holds the bell, the fires lit, where the Bank folk sit.
let bank = null, townTime = null, DRY = null, DW = null, net = null, journey = null, RIVON = [], rope = null, CS = null;      // sitting 131: Low Harrow's dry ways (dryways.js)
const BANK_KEEP = new Set();
function bankFloor(x, z) {
  const b = bank; if (!b || !b.built || b.cur !== 1) return null; const lx = x - b.at[0], lz = z - b.at[1];
  if (lx < b.bb[0] || lx > b.bb[2] || lz < b.bb[1] || lz > b.bb[3]) return null;
  if (!b.areas.some((a) => a.k !== 'water' && inA(a, lx, lz)) && !b.hollow(lx, lz)) return null;
  return b.y + b.fall(lx, lz);
}
const bankPool = (lx, lz) => bank.pools.some((p) => Math.hypot(lx - p[0], lz - p[1]) < p[2]);
function buildBank(B, zoneData) {
  const up = state.places.find((p) => p.id === B.under), fw = up && up.anchors && up.anchors['the fire-well'];
  const b = bank = { ...B, cur: 0, built: false, rooms: {}, people: [], cut: [], lights: [], pools: [], roof: true, floors: 2, at: fw ? [fw[0], fw[1]] : [up.x, up.z] }; b.y += fenLift(b.at[0], b.at[1]);      // the Burning Bank lies as deep under the risen ground as under the old
  const G = new THREE.Group(); G.position.set(b.at[0], 0, b.at[1]); G.visible = false; root.add(G); b.group = G; BANK_KEEP.add(G);
  const rnd = makeRng(4049), box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
  const mat = (cv, rx, ry, color) => new THREE.MeshLambertMaterial({ map: tex(cv, rx, ry), color: color || 0xffffff });
  for (const a of b.areas) if (a.room && zoneData.sheets.get(a.room)) b.rooms[a.room] = zoneData.sheets.get(a.room);
  const A = (z) => b.areas.find((a) => a.z === z), floorA = b.areas.filter((a) => a.k !== 'water');
  const xs = b.areas.flatMap((a) => a.poly ? a.poly.map((q) => q[0]) : a.circle ? [a.circle[0] - a.circle[2], a.circle[0] + a.circle[2]] : []), zs = b.areas.flatMap((a) => a.poly ? a.poly.map((q) => q[1]) : a.circle ? [a.circle[1] - a.circle[2], a.circle[1] + a.circle[2]] : []);
  b.bb = [Math.min(...xs) - 2, Math.min(...zs) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2];
  // the floor falls along the way from the ladder to the pool: level through the halls and the Rows, then down
  const main = b.routes.find((r) => r.k === 'main').pts, runs = [0]; for (let i = 1; i < main.length; i++) runs.push(runs[i - 1] + Math.hypot(main[i][0] - main[i - 1][0], main[i][1] - main[i - 1][1])); const total = runs[runs.length - 1];
  const along = (lx, lz) => { let best = 1e9, at = 0; for (let i = 1; i < main.length; i++) { const a = main[i - 1], c = main[i], dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((lx - a[0]) * dx + (lz - a[1]) * dz) / l2)), d = Math.hypot(lx - a[0] - dx * t, lz - a[1] - dz * t); if (d < best) { best = d; at = runs[i - 1] + t * Math.sqrt(l2); } } return at / total; };
  b.fall = (lx, lz) => { const t = along(lx, lz); return t < 0.36 ? 0 : -4.5 * Math.min(1, (t - 0.36) / 0.6); };
  // the Steam Hollows: their floor is the ground between the hot pools; the pools lie off the way
  const sh = A(7), bp = A(9); b.hollow = (lx, lz) => ((!!sh && inPoly(lx, lz, sh.poly)) || (!!bp && inA(bp, lx, lz))) && !bankPool(lx, lz);      // the Hollows and the Bell Pool's chamber: ground round the water
  const distRoute = (x, z) => Math.min(...b.routes.map((r) => { let d = 1e9; for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], c = r.pts[i], dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return d; }));
  if (sh) for (let tries = 0; tries < 400 && b.pools.length < 5; tries++) { const xs2 = sh.poly.map((q) => q[0]), zs2 = sh.poly.map((q) => q[1]), x = Math.min(...xs2) + rnd() * (Math.max(...xs2) - Math.min(...xs2)), z = Math.min(...zs2) + rnd() * (Math.max(...zs2) - Math.min(...zs2)), r = 2.6 + rnd() * 2.4;
    if (inPoly(x, z, sh.poly) && distRoute(x, z) > r + 2.2 && b.pools.every((p) => Math.hypot(p[0] - x, p[1] - z) > p[2] + r + 1.5)) b.pools.push([x, z, r]); }
  if (bp) b.pools.push([bp.circle[0] + 1.5, bp.circle[1], bp.circle[2] - 4.2]);      // the Bell Pool: black water in its round chamber, a walk of ground round it
  // the floor: one mesh over the plan's ground, tinted by what it is
  const tint = (lx, lz) => { const a = b.areas.filter((q) => inA(q, lx, lz)).sort((p, q) => sizeA(p) - sizeA(q))[0], k = a ? a.z : 0; return { 2: [0.74, 0.72, 0.69], 3: [0.22, 0.16, 0.11], 4: [0.09, 0.08, 0.07], 5: [0.17, 0.11, 0.07], 6: [0.26, 0.08, 0.05], 7: [0.1, 0.1, 0.1], 8: [0.07, 0.06, 0.05], 9: [0.08, 0.08, 0.09] }[k] || [0.5, 0.48, 0.46]; };      // grey ash in the halls; black and peat-brown beyond
  { const st = 1.5, nx = Math.ceil((b.bb[2] - b.bb[0]) / st), nz = Math.ceil((b.bb[3] - b.bb[1]) / st), P = [], C = [], I = [], ok = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = b.bb[0] + i * st, z = b.bb[1] + j * st, inside = floorA.some((a) => inA(a, x, z, 0.8)) || b.hollow(x, z), pool = b.pools.some((p) => Math.hypot(x - p[0], z - p[1]) < p[2] - 0.6), n = noise(x * 5, z * 5);
      P.push(x, b.y + b.fall(x, z) - (pool ? 1.2 : 0) + n * 0.06, z); const c = tint(x, z), v = 0.85 + n * 0.3; C.push(c[0] * v, c[1] * v, c[2] * v); ok.push(inside); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, q = [k, k + 1, k + nx + 1, k + nx + 2]; if (q.some((v) => !ok[v])) continue; I.push(q[0], q[2], q[1], q[1], q[2], q[3]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const uv = []; for (let i = 0; i < P.length; i += 3) uv.push(P[i] / 3, P[i + 2] / 3); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals();
    const ac = document.createElement('canvas'); ac.width = ac.height = 64; { const c = ac.getContext('2d'); c.fillStyle = '#b8b4ae'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 900; i++) { c.fillStyle = ['#c9c5bf', '#a7a39d', '#d6d2cc', '#9a958f', '#bdb8b1'][i % 5]; c.fillRect(rnd() * 64, rnd() * 64, 1, 1); } for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(60,56,52,0.35)'; c.beginPath(); c.ellipse(rnd() * 64, rnd() * 64, 1.4, 2.6, rnd() * 3, 0, 7); c.fill(); } }      // soft ash, a footprint here and there
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex(ac), vertexColors: true })); m.position.set(-b.at[0] * 0 , 0, 0); G.add(m); }
  // the walls: peat, black and brown, standing to the root-mat roof; the live face glowing red; every piece drops to the sill when it stands between the camera and the party
  const peatCv = document.createElement('canvas'); peatCv.width = 32; peatCv.height = 64; { const c = peatCv.getContext('2d'); for (let y = 0; y < 64; y += 3) { c.fillStyle = ['#241c17', '#2f241c', '#1b1512', '#3a2d22'][(y / 3) % 4]; c.fillRect(0, y, 32, 3); } for (let i = 0; i < 40; i++) { c.fillStyle = '#120e0c'; c.fillRect(rnd() * 32, rnd() * 64, 1 + rnd() * 4, 1); } for (let i = 0; i < 12; i++) { c.fillStyle = '#4a3a2a'; c.fillRect(rnd() * 32, rnd() * 64, 1, 3 + rnd() * 5); } }
  const peatM = mat(peatCv, 1, 1), peatMs = {}, peatOf = (l, h) => { const k = Math.round(l) + ':' + Math.round(h); return peatMs[k] || (peatMs[k] = mat(peatCv, Math.max(1, l / 1.6), Math.max(1, h / 3.2))); }, seam = A(6), glowM = new THREE.MeshLambertMaterial({ map: tex(peatCv, 1.4, 1.6), color: 0x6a3020, emissive: 0x7a2006, emissiveIntensity: 0.9 }); b.glowM = glowM;
  const nearSeam = (x, z) => seam && (inPoly(x, z, seam.poly) || seam.poly.some((q) => Math.hypot(q[0] - x, q[1] - z) < 14));
  const wall = (p, q, h, t, gaps = []) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); if (L < 0.2) return; const ux = dx / L, uz = dz / L, runs = []; let c = 0; for (const [g0, g1] of gaps.sort((m, n) => m[0] - n[0])) { if (g0 > c) runs.push([c, g0]); c = Math.max(c, g1); } if (c < L) runs.push([c, L]);
    for (const [f0, f1] of runs) { const n = Math.max(1, Math.round((f1 - f0) / 2.2)), l = (f1 - f0) / n; for (let i = 0; i < n; i++) { const m = f0 + (i + 0.5) * l, mx = p[0] + ux * m, mz = p[1] + uz * m, y0 = b.y + b.fall(mx, mz) - 0.3, hh = h + rnd() * 0.6; const o = box(l + 0.05, hh, t, nearSeam(mx, mz) ? glowM : peatOf(l, hh), mx, y0 + hh / 2, mz, -Math.atan2(uz, ux)); b.cut.push({ o, h: hh, y0, mx, mz }); }
      solid.push({ ax: b.at[0] + p[0] + ux * f0, az: b.at[1] + p[1] + uz * f0, bx: b.at[0] + p[0] + ux * f1, bz: b.at[1] + p[1] + uz * f1, r: t / 2, k: 1, b }); } };
  const gapsOn = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1, out = []; for (const d of b.doors) { const al = (d.at[0] - p[0]) * dx / L + (d.at[1] - p[1]) * dz / L, off = Math.abs((d.at[0] - p[0]) * dz / L - (d.at[1] - p[1]) * dx / L); if (off < 0.6 && al > 0 && al < L) out.push([al - d.w / 2 - 0.4, al + d.w / 2 + 0.4]); } return out; };
  for (const w of b.walls) for (let i = 1; i < w.pts.length; i++) wall(w.pts[i - 1], w.pts[i], w.w >= 3 ? 5.2 : 2.8, w.w >= 3 ? 1.4 : 0.6, gapsOn(w.pts[i - 1], w.pts[i]));
  { const ah = A(2); if (ah) wall(ah.poly[0], ah.poly[ah.poly.length - 1], 5.2, 1.4); }      // the Ash Halls' west end, where the plan draws no wall: the peat closes it (new)
  if (bp) { const [cx, cz, r] = bp.circle, deck = A(8), ends = deck ? [deck.poly[2], deck.poly[3]] : [], an = ends.map((q) => Math.atan2(q[1] - cz, q[0] - cx)), a0 = Math.max(...an), a1 = Math.min(...an) + Math.PI * 2, n = 20;
    for (let i = 0; i < n; i++) { const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n; wall([cx + Math.cos(t0) * r, cz + Math.sin(t0) * r], [cx + Math.cos(t1) * r, cz + Math.sin(t1) * r], 5.2, 1.4); } }      // the round chamber, open only where the Trackway comes in
  // the shaft: the fire-well's sides going up into the dark, the cutters' ladder, the light of the pit's mouth far above
  const pit = b.areas.find((a) => a.k === 'pit'); if (pit) { const [px, pz, pr] = pit.circle; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (Math.sin(a) > -0.2) continue; box(2.6, 26, 1.2, peatOf(2.6, 26), px + Math.cos(a) * (pr + 0.4), b.y + 13, pz + Math.sin(a) * (pr + 0.4), -a + Math.PI / 2); }
    const lx = px - 1.2, lz = pz - pr + 0.9; for (const o of [-0.3, 0.3]) box(0.08, 28, 0.08, mat(woodTile(), 1, 12, 0x6e5a48), lx + o, b.y + 14, lz); for (let i = 0; i < 70; i++) box(0.6, 0.05, 0.05, mat(woodTile(), 1, 1, 0x6e5a48), lx, b.y + 0.3 + i * 0.4, lz);
    const sky = new THREE.PointLight(0xc89070, 10, 22, 1.5); sky.position.set(px, b.y + 8, pz); G.add(sky); b.lights.push({ l: sky, base: 10 }); b.foot = [px + 0.8, pz + 2.4]; }
  // what the plan marks
  const bodyM = new THREE.MeshLambertMaterial({ color: 0x8a5a34, emissive: 0x140a04 }), handM = new THREE.MeshLambertMaterial({ color: 0x9a6a3e, emissive: 0x140a04 }), bronze = new THREE.MeshLambertMaterial({ color: 0x8a6a2c, emissive: 0x1a1006 }); let sleeper = 0;
  for (const m of b.marks) { const [mx, mz] = m.at, y0 = b.y + b.fall(mx, mz);
    if (m.t === 'col') { const h = 7 + rnd() * 1.5, t = new THREE.Mesh(new THREE.CylinderGeometry(0.45 + rnd() * 0.2, 0.7 + rnd() * 0.3, h, 9), new THREE.MeshLambertMaterial({ color: 0x141110 })); t.position.set(mx, y0 + h / 2 - 0.2, mz); t.rotation.z = (rnd() - 0.5) * 0.06; G.add(t); solid.push({ ax: b.at[0] + mx, az: b.at[1] + mz, bx: b.at[0] + mx, bz: b.at[1] + mz, r: 0.7, k: 1, b }); }      // a bog-oak trunk, black and hard as iron, floor to roof
    else if (m.t === 'grave') {      // a Sleeper: brown as leather, hands folded, laid in the peat wall; the first holds a small bronze bell
      const g = new THREE.Group(); g.position.set(mx, y0, mz); G.add(g); const ledge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.1), peatOf(2.4, 0.9)); ledge.position.y = 0.45; g.add(ledge);
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.3, 4, 8), bodyM); body.rotation.z = Math.PI / 2; body.position.set(0, 1.08, 0); g.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), bodyM); head.position.set(-0.92, 1.12, 0); g.add(head);
      const hands = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.22), handM); hands.position.set(-0.2, 1.32, 0); g.add(hands);
      if (sleeper++ === 0) { const bl = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 8), bronze); bl.position.set(-0.2, 1.42, 0); g.add(bl); }
      g.rotation.y = rnd() * 0.6 - 0.3; solid.push({ ax: b.at[0] + mx, az: b.at[1] + mz, bx: b.at[0] + mx, bz: b.at[1] + mz, r: 1.0, k: 1, b }); }
    else if (m.t === 'fire') { for (let i = 0; i < 7; i++) box(0.22, 0.08, 0.16, new THREE.MeshLambertMaterial({ color: 0x2a1c14, emissive: 0x9a3a0c, emissiveIntensity: 0.9 }), mx + Math.cos(i * 0.9) * 0.3, y0 + 0.04, mz + Math.sin(i * 0.9) * 0.25, i);      // a cooking hole dug down to the heat
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.38, 6), new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.8 })); f.position.set(mx, y0 + 0.2, mz); G.add(f); b.lights.push({ fire: f });
    }
    else if (m.t === 'vent') { const v = new THREE.Mesh(new THREE.CircleGeometry(1.1, 14), new THREE.MeshBasicMaterial({ color: 0xff5a14 })); v.rotation.x = -Math.PI / 2; v.position.set(mx, y0 + 0.04, mz); G.add(v); b.lights.push({ vent: v });
      for (let k = 0; k < 4; k++) { const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xd8c8b8 })); sm.position.set(b.at[0] + mx, y0 + 0.8 + k * 1.1, b.at[1] + mz); sm.scale.set(1.6 + k * 0.7, 1.6 + k * 0.7, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); BANK_KEEP.add(sm); b.steam = (b.steam || []).concat(sm); } }
    else if (m.t === 'danger') { for (let i = 0; i < 9; i++) { const c = box(0.12, 0.02, 1.4 + rnd() * 2.4, new THREE.MeshBasicMaterial({ color: 0xff6a18 }), mx + (rnd() - 0.5) * 6, y0 + 0.03, mz + (rnd() - 0.5) * 5, rnd() * 3); } }      // the floor cracking into fire
  }
  for (const d of b.doors) { const y0 = b.y + b.fall(d.at[0], d.at[1]); for (let i = 0; i < 9; i++) { const r = box(0.05, 1.7 + rnd() * 0.3, 0.05, new THREE.MeshLambertMaterial({ color: [0x8a7a4a, 0x6f6238, 0x9a8a58][i % 3] }), d.at[0] - d.w / 2 + (i + 0.5) * d.w / 9, y0 + 0.9 + 0.35, d.at[1] - 0.2); r.rotation.z = (rnd() - 0.5) * 0.12; } }      // reed hung in every doorway of the Rows
  warmRows(G, b);      /* sitting 112: the Warm Rows' matting, pots, peat-bricks and bowls */
  // the Red Seam's heat and light, the Rows' glow, the grey of the sky through the Hollows
  const lit = (c, i, d, x, z, y) => { const l = new THREE.PointLight(c, 0, d, 1.4); l.position.set(x, y, z); G.add(l); b.lights.push({ l, base: i }); };
  if (seam) { const cx = seam.poly.reduce((s, q) => s + q[0], 0) / seam.poly.length, cz = seam.poly.reduce((s, q) => s + q[1], 0) / seam.poly.length; lit(0xff4a14, 60, 46, cx, cz, b.y + b.fall(cx, cz) + 4); }
  { const wr = A(3); if (wr) { const cx = wr.poly.reduce((s, q) => s + q[0], 0) / wr.poly.length, cz = wr.poly.reduce((s, q) => s + q[1], 0) / wr.poly.length; lit(0xffa050, 26, 28, cx, cz - 2, b.y + 3); } }
  if (sh) { const cx = sh.poly.reduce((s, q) => s + q[0], 0) / sh.poly.length, cz = sh.poly.reduce((s, q) => s + q[1], 0) / sh.poly.length; lit(0x9aa8b4, 22, 34, cx, cz, b.y + b.fall(cx, cz) + 9); }
  { const ah = A(2); if (ah) { const cx = ah.poly.reduce((s, q) => s + q[0], 0) / ah.poly.length, cz = ah.poly.reduce((s, q) => s + q[1], 0) / ah.poly.length; lit(0x8e949a, 14, 34, cx, cz, b.y + 9);      // grey light let down through the root-mat roof
    } }
  // the hot black pools, steam over them; the Bell Pool black and still
  for (const [px, pz, pr] of b.pools) { const isBell = bp && Math.hypot(px - bp.circle[0], pz - bp.circle[1]) < 3, y0 = b.y + b.fall(px, pz) - 0.35, w = new THREE.Mesh(new THREE.CircleGeometry(pr, 24), new THREE.MeshLambertMaterial({ color: isBell ? 0x05070a : 0x0c0d0e, emissive: isBell ? 0x000000 : 0x090605 })); w.rotation.x = -Math.PI / 2; w.position.set(px, y0, pz); G.add(w);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; solid.push({ ax: b.at[0] + px + Math.cos(a) * pr, az: b.at[1] + pz + Math.sin(a) * pr, bx: b.at[0] + px + Math.cos(a + Math.PI / 8) * pr, bz: b.at[1] + pz + Math.sin(a + Math.PI / 8) * pr, r: 0.15, k: 1, b }); }
    if (!isBell) for (let k = 0; k < 6; k++) { const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0xe8e4de })); sm.position.set(b.at[0] + px + (rnd() - 0.5) * pr, y0 + 0.6 + k * 0.9, b.at[1] + pz + (rnd() - 0.5) * pr); sm.scale.set(2.2 + k * 0.6, 2.2 + k * 0.6, 1); sm.userData = { y0: sm.position.y, k }; root.add(sm); smoke.push(sm); BANK_KEEP.add(sm); b.steam = (b.steam || []).concat(sm); } }
  // the Trackway: split oak laid across the old bog, going down and east into the Bell Pool; under the water the planks go on, darker, and are lost
  { const deck = A(8), trk = main.filter((q) => deck && (inPoly(q[0], q[1], deck.poly) || (bp && Math.hypot(q[0] - bp.circle[0], q[1] - bp.circle[1]) < bp.circle[2]))); const pts = [];
    if (deck) { const start = deck.poly.reduce((m, q) => q[0] < m[0] ? q : m, deck.poly[0]); pts.push([(deck.poly[0][0] + deck.poly[4][0]) / 2, (deck.poly[0][1] + deck.poly[4][1]) / 2], ...trk.slice(0, -1)); }
    if (bp) { const [cx, cz] = bp.circle; pts.push([cx - 4, cz - 0.6], [cx + 5, cz + 0.6]); }
    const oak = mat(woodTile(), 1, 1, 0x3a2e24); let run = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / 0.42)), ang = -Math.atan2(c[1] - a[1], c[0] - a[0]);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t, under = bankPool(x, z), y = b.y + b.fall(x, z) + 0.06 - (under ? 0.6 + (run + t * L) * 0 + Math.min(1.4, Math.hypot(x - (bp ? bp.circle[0] - 4 : x), 0) * 0.2) : 0);
        const p = box(0.34, 0.08, 2.4 + (rnd() - 0.5) * 0.3, under ? new THREE.MeshLambertMaterial({ color: 0x1a1612, transparent: true, opacity: Math.max(0.05, 0.5 - Math.hypot(x - (bp ? bp.circle[0] - 4 : x), 0) * 0.06) }) : oak, x, y, z, ang); p.rotation.z = (rnd() - 0.5) * 0.04; }
      run += L; } b.track = pts; }
  // the Bank folk, about thirty, most of them coughing, in the Rows; Ada Wellock, who leads them, among them
  { const fires = b.marks.filter((m) => m.t === 'fire'), sheet = b.rooms[b.plan + '-3']; let i = 0;
    for (const w of (sheet && sheet.who) || []) { const name = w.who.split(/,| who /)[0].trim(), n = /about thirty/.test(w.who) ? fires.length * 2 : 1;
      for (let k = 0; k < n; k++) { const f0 = fires[i % fires.length].at, a = (i * 2.3) % 6.28, x = f0[0] + Math.cos(a) * 1.4, z = f0[1] + Math.sin(a) * 1.0 + 0.6; let h = 0; for (const c of name + i) h = (h * 31 + c.charCodeAt(0)) >>> 0;
        const fg = new Fig('folk-' + 'abcd'[h % 4], b.at[0] + x, b.at[1] + z, Math.cos(a) > 0 ? -1 : 1); fg.speed = 0; fg.pos.y = b.y; fg.mesh.visible = fg.shadow.visible = false; b.people.push({ fig: fg, name: /^the Bank folk/.test(name) ? 'the Bank folk' : name, room: b.plan + '-3' }); BANK_KEEP.add(fg.mesh); BANK_KEEP.add(fg.shadow); i++; } } }
  b.built = true; state.bank = { plan: b.plan, at: b.at, pools: b.pools.length, people: b.people.length, walls: b.cut.length };
}
function bankRoomAt(x, z) { const b = bank; if (!b || !b.built || b.cur !== 1) return null; const lx = x - b.at[0], lz = z - b.at[1]; const a = b.areas.filter((q) => q.room && b.rooms[q.room] && inA(q, lx, lz, 1)).sort((p, q) => sizeA(p) - sizeA(q))[0] || (b.hollow(lx, lz) ? b.areas.find((q) => q.z === 7) : null); return { b, id: a ? a.room : null, inside: true }; }
// down the fire-well's ladder (Q) and up it again (E)
function bankClimb(dir) { const b = bank; if (!b || !b.built) return false; const lead = party[0], lx = lead.pos.x - b.at[0], lz = lead.pos.z - b.at[1];
  const go = (cur, x, z, line) => { b.cur = cur; party.forEach((f, i) => { f.pos.set(x - i * 0.8, 0, z + (i % 2) * 0.5); f.to = null; f.update(0); }); trail.length = 0; route = null; camAt.set(x, 0, z); state.room = null; bankShow(); say(line); return true; };
  if (b.cur === 0 && Math.hypot(lx, lz) < 4.5) { if (dir > 0) return false; return go(1, b.at[0] + b.foot[0], b.at[1] + b.foot[1], 'Down the cutters\' ladder. The Ash Halls: soft grey ash that keeps every footprint, and the warm.'); }
  if (b.cur === 1 && Math.hypot(lx - b.foot[0], lz - b.foot[1]) < 5) { if (dir < 0) { say('The ladder goes up the fire-well.'); return true; } return go(0, b.at[0] + 0.4, b.at[1] + 3.6, 'Up the ladder, out at the fire-well\'s lip.'); }
  return false; }
// below, the country above is put away: only the deep, the party and their lamp are drawn
function bankShow() { const b = bank, down = b.cur === 1; for (const p of party) { BANK_KEEP.add(p.mesh); BANK_KEEP.add(p.shadow); } BANK_KEEP.add(lamp); BANK_KEEP.add(moths); BANK_KEEP.add(hemi);
  if (down) { b.hidden = root.children.filter((o) => o.visible && !BANK_KEEP.has(o) && !o.isDirectionalLight); for (const o of b.hidden) o.visible = false; }
  else if (b.hidden) { for (const o of b.hidden) o.visible = true; b.hidden = null; }
  b.group.visible = down; for (const p of b.people) p.fig.mesh.visible = p.fig.shadow.visible = down; for (const s of b.steam || []) s.visible = down; frame.noWater = down; frame.water.visible = !down; }
function bankView(dt) { const b = bank; if (!b || !b.built || b.cur !== 1) return; const lead = party[0], lx = lead.pos.x - b.at[0], lz = lead.pos.z - b.at[1];
  scene.fog.color.set(0x120d0b); scene.fog.density = 0.022; state.indoors = true;
  for (const c of b.cut) { const low = c.mz > lz - 0.6 && c.mz - lz < 14 && Math.abs(c.mx - lx) < 20; c.o.scale.y = low ? 0.5 / c.h : 1; c.o.position.y = low ? c.y0 + 0.25 : c.y0 + c.h / 2; }
  for (const q of b.lights) { if (q.l) q.l.intensity = q.base * (0.85 + 0.15 * Math.sin(tNow * 1.3 + q.base)); if (q.fire) q.fire.scale.set(1, 0.85 + Math.sin(tNow * 11 + q.fire.id) * 0.15, 1); if (q.vent) q.vent.material.color.setRGB(1, 0.3 + 0.12 * Math.sin(tNow * 2 + q.vent.id), 0.06); }
  b.glowM.emissiveIntensity = 0.75 + 0.3 * Math.sin(tNow * 0.9);      // the live face pulses slowly as air reaches it
  for (const p of b.people) if (Math.hypot(p.fig.pos.x - lead.pos.x, p.fig.pos.z - lead.pos.z) < 60) p.fig.update(dt); }
function buildYard(b, box, mat, stoneCv, wood, wool, dark) {
  const L = b.layers[0], [ox, oz] = b.at, Y = LEANTO, logM = new THREE.MeshLambertMaterial({ color: 0x6b5442 }), endM = new THREE.MeshLambertMaterial({ color: 0xb59a74 });
  // the woodpile: split logs, ends out
  { const [x, z] = Y.wood; for (let r = 0; r < 4; r++) for (let i = 0; i < 7 - r; i++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.85, 7), [logM, endM, endM]); lg.rotation.x = Math.PI / 2; lg.position.set(x - 0.72 + i * 0.22 + r * 0.11, 0.11 + r * 0.19, z + Math.sin(i * 3.1 + r) * 0.04); L.add(lg); }
    const blk = box(L, 0.5, 0.42, 0.5, wood, x + 1.15, 0.21, z + 0.5); blk.rotation.y = 0.4; solid.push({ ax: ox + x - 0.8, az: oz + z, bx: ox + x + 0.8, bz: oz + z, r: 0.45, k: 0, b }); }
  // Lew's lean-to: a thatcher's, two posts high at the back and two low at the front, reed thatch, his bedding inside and his bundle a pace off
  { const [x, z] = Y.lean, tc = document.createElement('canvas'); tc.width = tc.height = 64; { const c = tc.getContext('2d'); c.fillStyle = '#5e5236'; c.fillRect(0, 0, 64, 64); let q = 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 500; i++) { c.fillStyle = ['#7d6d46', '#4a4029', '#8f7f55', '#6a5c3b'][i % 4]; c.fillRect(r() * 64, r() * 64, 1, 4 + r() * 9); } }
    for (const [px, pz, h] of [[-1.05, -0.8, 1.85], [1.05, -0.8, 1.85], [-1.05, 0.75, 1.0], [1.05, 0.75, 1.0]]) box(L, 0.1, h, 0.1, wood, x + px, h / 2, z + pz);
    const th = box(L, 2.5, 0.14, Math.hypot(1.7, 0.95), new THREE.MeshLambertMaterial(OLDSURF ? { map: tex(tc, 2, 1) } : { map: tex(surfTile('thatch'), 1.25, 1), color: 0xc4b8a0 }), x, 1.48, z - 0.02); th.rotation.x = Math.atan2(0.85, 1.55);
    box(L, 2.3, 1.7, 0.08, mat(woodTile(), 2, 1, 0x4c3e31), x, 0.85, z - 0.85);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 8), wool); roll.rotation.z = Math.PI / 2; roll.position.set(x - 0.1, 0.2, z - 0.35); L.add(roll);
    const [bx, bz] = Y.bundle; box(L, 0.5, 0.32, 0.38, new THREE.MeshLambertMaterial({ color: 0x5a4e3c }), bx, 0.16, bz, 0.3);
    solid.push({ ax: ox + x - 1.1, az: oz + z - 0.85, bx: ox + x + 1.1, bz: oz + z - 0.85, r: 0.15, k: 0, b }); }
  // the fallen lean-to: a stub of its back wall and its stone where it came down, a rafter across it
  { const [x, z] = Y.fallen, stM = mat(stoneCv, 1, 1, 0x9a958c); box(L, 2.4, 0.5, 0.4, mat(rubbleTile(), 2, 1), x, 0.25, z - 0.85); b.heap = [];
    let q = 41; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 18; i++) { const o = box(L, 0.34 + r() * 0.12, 0.22 + r() * 0.08, 0.28 + r() * 0.1, stM, x - 1.0 + r() * 2.0, 0.12 + (i > 11 ? 0.22 : 0), z - 0.5 + r() * 1.1, r() * 3); o.rotation.z = (r() - 0.5) * 0.4; b.heap.push(o); }
    const raf = box(L, 2.7, 0.13, 0.13, wood, x + 0.2, 0.42, z - 0.1, 0.35); raf.rotation.z = 0.2;
    solid.push({ ax: ox + x, az: oz + z - 0.2, bx: ox + x, bz: oz + z - 0.2, r: 0.85, k: 0, b }); }
  // where the hearth drain comes out: a low dark arch at the head of the yard ditch, stone over it
  { const [x, z] = Y.mouth; box(L, 0.1, 0.42, 0.62, new THREE.MeshBasicMaterial({ color: 0x050506 }), x, 0.08, z); box(L, 0.3, 0.2, 0.9, mat(stoneCv, 1, 1, 0x7f7b74), x + 0.12, 0.38, z); for (const o of [-0.4, 0.4]) box(L, 0.3, 0.42, 0.18, mat(stoneCv, 1, 1, 0x7f7b74), x + 0.12, 0.1, z + o); }
  // the drain stones, laid from above as they are brought, and the salt line across the drain's mouth
  const gr = b.marks.find((m) => m.t === 'grate'); b.drainStones = [];
  if (gr) { for (let i = 0; i < 6; i++) { const o = box(L, 0.3, 0.2, 0.26, mat(stoneCv, 1, 1, 0x8f8a81), gr.at[0] - 0.18 + (i % 2) * 0.34, 0.1 + Math.floor(i / 4) * 0.2, gr.at[1] - 0.2 + (Math.floor(i / 2) % 2) * 0.32, i * 0.7); o.visible = false; b.drainStones.push(o); }
    b.salt = box(L, 0.07, 0.025, 0.95, new THREE.MeshLambertMaterial({ color: 0x7a756c }), gr.at[0] - 0.5, 0.05, gr.at[1]); b.salt.visible = false; }      /* sitting 139: lit like the floor it lies on; unlit, it glowed in the night as if the ward were a light, which the lore does not give it */
}
// the Watchhouse's yard (sitting 106; the atlas and act one give each thing, its shape and size are new)
// the gallows post: a squared oak post, its top rotted, the mortise where the arm went, an iron staple; unused since before the Smothering
function gallowsPost(px, pz, add, PM) { const h0 = height(px, pz), oak = new THREE.MeshLambertMaterial({ map: tex(woodTile(), 1, 3), color: 0x5e5040 });
  const post = add(new THREE.BoxGeometry(0.34, 2.1, 0.34), oak, px, h0 + 1.05, pz, 0.3); post.rotation.z = 0.04;
  for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.1 + (i % 2) * 0.06, 0.18 + i * 0.05, 0.1), oak, px + Math.cos(i * 1.7) * 0.09, h0 + 2.15 + i * 0.04, pz + Math.sin(i * 1.7) * 0.09, i);      // the rotten top, split
  add(new THREE.BoxGeometry(0.36, 0.22, 0.12), PM.dark, px, h0 + 1.75, pz, 0.3);      // the mortise
  const st = add(new THREE.TorusGeometry(0.07, 0.014, 5, 10, Math.PI), new THREE.MeshLambertMaterial({ color: 0x4a3326 }), px + Math.sin(0.3) * 0.19, h0 + 1.2, pz + Math.cos(0.3) * 0.19, 0.3); st.rotation.z = Math.PI / 2; }
// the Naming Stone: the flat stone the dead were laid on, its top worn smooth and paler than its sides; names scratched in many hands,
// three of them new this autumn (Hal, Mab, Wren: lore/held-the-gate.md)
function namesTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); let q = 41; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { g.save(); g.translate(20 + r() * 470, 20 + r() * 216); g.rotate((r() - 0.5) * 0.5); g.strokeStyle = `rgba(70,66,60,${0.18 + r() * 0.2})`; g.lineWidth = 1; g.beginPath(); let x = 0; for (let k = 0; k < 3 + r() * 5; k++) { g.moveTo(x, (r() - 0.5) * 10); g.lineTo(x + 3 + r() * 6, (r() - 0.5) * 12); x += 8 + r() * 4; } g.stroke(); g.restore(); }      // old names, worn past reading
  [['HAL', 'bold 64px Georgia, serif', 90, 100, -0.08], ['Mab', 'italic 70px Georgia, serif', 300, 86, 0.06], ['WREN', '56px monospace', 310, 196, -0.03]].forEach(([t, f, x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.font = f; g.lineWidth = 4; g.strokeStyle = 'rgba(38,34,30,0.85)'; g.strokeText(t, 1, 2); g.lineWidth = 2.5; g.strokeStyle = 'rgba(240,236,226,0.95)'; g.strokeText(t, 0, 0); g.restore(); });
  const t = tex(c, 1, 1); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; }
function namingStone(px, pz, add, PM) { const h0 = height(px, pz), ry = 0.2, top = h0 + 0.62;
  for (const [a, b] of [[-0.7, -0.25], [0.7, -0.25], [0, 0.3]]) add(new THREE.BoxGeometry(0.42, 0.5, 0.4), PM.stoneM, px + a * Math.cos(ry) + b * Math.sin(ry), h0 + 0.25, pz - a * Math.sin(ry) + b * Math.cos(ry), ry + a);      // its footing stones
  add(new THREE.BoxGeometry(2.0, 0.24, 0.95), new THREE.MeshLambertMaterial({ color: 0x77736b }), px, top - 0.12, pz, ry);      // one slab, not coursed
  for (const [mat, dy] of [[new THREE.MeshLambertMaterial({ color: 0xb2aea5 }), 0.002], [new THREE.MeshLambertMaterial({ map: namesTex(), transparent: true, depthWrite: false }), 0.004]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 0.9), mat); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, ry, 0); m.position.set(px, top + dy, pz); root.add(m); } }
// the Outside Fire: a ring of dark stone, sleeping hollows pressed into the grass round it, each lying out from the fire so none is across
// another's line to the dark
function outsideFire(px, pz, add, PM) { const h0 = height(px, pz), dk = new THREE.MeshLambertMaterial({ color: 0x2a2725 }), hol = new THREE.MeshLambertMaterial({ color: 0x8a7f58, transparent: true, opacity: 0.55, depthWrite: false /* grass pressed flat and pale */ }); let q = 17; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, st = add(new THREE.DodecahedronGeometry(0.2 + r() * 0.08), dk, px + Math.cos(a) * 1.25, h0 + 0.12, pz + Math.sin(a) * 1.25, r() * 3); st.scale.y = 0.7; }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3, d = 2.9 + r() * 0.5, hx = px + Math.cos(a) * d, hz = pz + Math.sin(a) * d, m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), hol); m.scale.set(1, 1.9, 1); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, -a + Math.PI / 2, 0); m.position.set(hx, height(hx, hz) + 0.025, hz); root.add(m); } }
// a leaning distance stone at the yard's south-east edge (lore/items-and-texts.md: OLD CAUSEWAY, TOLL HOUSE AHEAD - WATCHHOUSE BEHIND)
function causewayMarker(wx, wz) { const h0 = height(wx, wz), G = new THREE.Group(); G.position.set(wx, h0, wz); G.rotation.set(0, 0.5, 0.12); root.add(G);
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.25, 0.3), new THREE.MeshLambertMaterial({ map: tex(gritTile(), 1, 2), color: 0x8e8a82 })); st.position.y = 0.55; G.add(st);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshLambertMaterial({ map: carvedTex(['OLD CAUSEWAY', 'TOLL HOUSE AHEAD', 'WATCHHOUSE BEHIND'], 256, 216, 24), transparent: true, depthWrite: false })); d.position.set(0, 0.82, 0.152); G.add(d); }
// the Causeway's mile markers (sitting 147, shortfall 8's note): the atlas, "a leaning marker every mile (every 29 cells)"
// and "Leaning stone markers at every mile ... each cut with its number and a wayfarer's horn". Counted from the Watchhouse
// along the road east (the first road that leaves it), set on the bank's north shoulder, each leaning its own way where the
// bank has given under it. ?oldmile leaves them out. The count's start, the side and every lean are new.
const OLDMILE = /[?&]oldmile\b/.test(location.search);
function mileTex(n) { const c = document.createElement('canvas'); c.width = 128; c.height = 224; const g = c.getContext('2d');
  const cut = (dx, dy, col) => { g.save(); g.translate(dx, dy); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 70px Georgia, serif'; g.fillText(String(n), 64, 62);
    g.lineWidth = 7; g.beginPath(); g.moveTo(30, 150); g.quadraticCurveTo(52, 186, 92, 160); g.stroke();      // the horn's body, curving up to its bell
    g.lineWidth = 4; g.beginPath(); g.moveTo(84, 146); g.lineTo(100, 172); g.stroke(); g.beginPath(); g.arc(30, 150, 4, 0, Math.PI * 2); g.fill(); g.restore(); };      // its bell's rim and its mouthpiece
  cut(1, 2, 'rgba(235,230,218,0.35)'); cut(0, 0, 'rgba(24,21,18,0.9)');
  const t = tex(c, 1, 1); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; }
function mileStone() { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), r = makeRng(14719); g.fillStyle = '#8a857c'; g.fillRect(0, 0, 64, 128);      // one weathered stone: speckle, a few pits, lichen low down, darker where the wet runs
  for (let i = 0; i < 900; i++) { const v = 110 + r() * 60 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`; g.fillRect(r() * 64, r() * 128, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(40,36,30,0.35)'; g.beginPath(); g.arc(r() * 64, r() * 128, 0.8 + r() * 1.6, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.6 ? 'rgba(122,132,84,0.45)' : 'rgba(170,160,120,0.4)'; g.beginPath(); g.arc(r() * 64, 90 + r() * 38, 1 + r() * 3, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,18,14,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128); return tex(c, 1, 1); }
function mileMarkers() { const rd = R.routes.find((r) => r.kind === 'road' && r.pts && r.pts.length > 4 && r.pts[r.pts.length - 1][0] > r.pts[0][0] + 1000); if (!rd) return;
  const rnd = makeRng(14717), MILE = 29 * 16, stM = new THREE.MeshLambertMaterial({ map: mileStone(), color: 0xa49e92 }); let run = 0, k = 1; const out = [];
  for (let i = 0; i + 1 < rd.pts.length; i++) { const [ax, az] = rd.pts[i], [bx, bz] = rd.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue;
    while (run + L >= k * MILE) { const t = (k * MILE - run) / L, ux = (bx - ax) / L, uz = (bz - az) / L; let nx = uz, nz = -ux; if (nz > 0) { nx = -nx; nz = -nz; }      // the north shoulder
      let off = ROAD_W / 2 + 0.55, x = ax + ux * t * L + nx * off, z = az + uz * t * L + nz * off; if (height(x, z) < waterY(x, z) + 0.1) { off = ROAD_W / 2 - 0.2; x = ax + ux * t * L + nx * off; z = az + uz * t * L + nz * off; }
      const G = new THREE.Group(), h0 = height(x, z); G.position.set(x, h0 - 0.12, z); G.rotation.order = 'YXZ'; G.rotation.set((rnd() - 0.5) * 0.14, Math.atan2(ux, uz) - Math.PI / 2, (rnd() < 0.5 ? -1 : 1) * (0.12 + rnd() * 0.16));      // sunk a little, leaning 7 to 16 degrees
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.25, 0.26), stM); st.position.y = 0.62; st.castShadow = true; G.add(st);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.22), stM); cap.position.y = 1.29; G.add(cap);      // a dressed head, worn back
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.63), new THREE.MeshLambertMaterial({ map: mileTex(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); d.position.set(0, 0.78, 0.132); G.add(d);      // the face toward the road
      root.add(G); out.push([Math.round(x), Math.round(z), k]); k++; }
    run += L; }
  state.mileMarkers = out; }
// words cut into stone or wood: dark grooves with a lit lower edge, on a clear ground (for a decal laid on a face)
function carvedTex(lines, wpx, hpx, size, ink = 'rgba(24,21,18,0.9)', lit = 'rgba(235,230,218,0.4)') { const c = document.createElement('canvas'); c.width = wpx; c.height = hpx; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { const y = hpx * (i + 0.5) / lines.length; g.font = `bold ${size}px Georgia, serif`; g.fillStyle = lit; g.fillText(t, wpx / 2 + 1, y + 2, wpx - 8); g.fillStyle = ink; g.fillText(t, wpx / 2, y, wpx - 8); });
  const t = tex(c, 1, 1); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; }
function decal(L, map, w, h, x, y, z, ry) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set(x, y, z); m.rotation.y = ry; L.add(m); return m; }
// the barter board's words, chalked on dark planks (lore/items-and-texts.md 23, as written there)
function barterBoard() { const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d'); let q = 23; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#2f2b27', '#36312b', '#2a2724'][i]; g.fillRect(0, i * 96, 512, 94); for (let k = 0; k < 160; k++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(120,110,95,0.12)'; g.fillRect(r() * 512, i * 96 + r() * 94, 20 + r() * 90, 1); } g.fillStyle = '#141210'; g.fillRect(0, i * 96 + 94, 512, 2); }
  for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(200,196,186,0.08)'; g.fillRect(r() * 512, r() * 288, 30 + r() * 60, 3 + r() * 6); }      // old chalk wiped
  const lines = [['BARTER BOARD - struck level, witnessed', 22], ['Carter wants: oil 1, rags 2.   Brings: salt 4.      DONE', 15], ['Kiln wants: oil 2, spear back. Brings: lime 6.      AT THAW', 15], ['House wants: a pot. Brings: a bed all winter,', 15], ['and a name in the book.', 15]];
  lines.forEach(([t, sz], i) => { g.save(); g.translate(18, 46 + i * 54); g.rotate((r() - 0.5) * 0.02); g.font = `${sz + 6}px Georgia, serif`; g.fillStyle = 'rgba(222,218,206,0.88)'; g.fillText(t, 0, 0, 476); g.restore(); });
  for (let k = 0; k < 6; k++) { g.fillStyle = '#5a3a26'; g.beginPath(); g.arc(14 + (k % 2) * 484, 30 + Math.floor(k / 2) * 96, 3, 0, 7); g.fill(); }      // the nails that hold it
  return c; }
function buildHouse(b, zoneData) {
  const [ox, oz] = b.at; b.pad = COUNTRY === 'upland' ? [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].reduce((s, [a, c]) => s + ground(ox + a * b.half[0], oz + c * b.half[1]), 0) / 5 + 0.15 : (b.astride ? 0.22 : PAD) + fenLift(ox, oz); b.cur = 0; b.inside = false; b.layers = []; b.cut = []; b.lights = [];
  const g = new THREE.Group(); g.position.set(ox, b.pad, oz); root.add(g); b.group = g;
  const fh = b.floor_h, top = b.floors - 1;
  for (let k = 0; k < b.floors; k++) { const L = new THREE.Group(); L.position.y = k * fh; g.add(L); b.layers.push(L); b.cut.push([]); }
  const stoneCv = gritTile(), mat = (cv, rx, ry, color) => new THREE.MeshLambertMaterial({ map: tex(cv, rx, ry), color: color || 0xffffff });
  // the passage walls carry the scars at blade height: the same stone, cut across at a man's chest on both faces
  const scarCv = document.createElement('canvas'); scarCv.width = scarCv.height = stoneCv.width; if (stoneCv._stone) stoneLike(scarCv, stoneCv._stone); { const c = scarCv.getContext('2d'); c.drawImage(stoneCv, 0, 0); c.scale(stoneCv.width / 128, stoneCv.width / 128); let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const yy = 64 - 14 + r() * 22, xx = r() * 128, l = 6 + r() * 14, a = -0.35 + r() * 0.7; c.strokeStyle = r() < 0.5 ? '#c9c4b8' : '#3a3936'; c.lineWidth = 1; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + Math.cos(a) * l, yy + Math.sin(a) * l); c.stroke(); } }
  let rq = b.plan.length * 131 + 7; const rnd = () => (rq = (rq * 16807) % 2147483647) / 2147483647;
  const box = (L, w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; L.add(o); return o; };
  const wallPiece = (k, a, c, from, to, y1, y2, thick, cv, cut, block) => {      // from/to: metres along the wall a->c
    const dx = c[0] - a[0], dz = c[1] - a[1], Lw = Math.hypot(dx, dz), ux = dx / Lw, uz = dz / Lw, len = to - from; if (len <= 0.01) return;
    const ragged = !b.roof && k === top && y1 < 0.5, cuts = [0]; if (ragged) { let t = 0; while (t < len - 0.3) { t = Math.min(len, t + 0.35 + rnd() * 1.1); cuts.push(t); } if (cuts[cuts.length - 1] < len) cuts.push(len); } else cuts.push(len); const n = cuts.length - 1;
    let hPrev = 0.7; for (let i = 0; i < n; i++) { const f0 = from + cuts[i], f1 = from + cuts[i + 1], l = f1 - f0, mx = a[0] + ux * (f0 + f1) / 2, mz = a[1] + uz * (f0 + f1) / 2, yt = ragged ? y1 + (y2 - y1) * (hPrev = Math.max(0.3, Math.min(1, hPrev + (rnd() - 0.5) * 0.45))) : y2, h = yt - y1;
      const wm = mat(cv, l / 2, h / 2); wm.vertexColors = true; const o = new THREE.Mesh(shadeWall(new THREE.BoxGeometry(l + 0.002, h, thick), { y0: k * fh + y1 + h / 2, tint: 0.9 + rnd() * 0.14, head: b.roof ? 0 : 1, top: b.floors * fh }), wm); o.position.set(mx, y1 + h / 2, mz); o.rotation.y = -Math.atan2(uz, ux); b.layers[k].add(o);      // the damp foot, the weathered head (masonry.js)
      if (b.roof || k < top) markInside(o, 0, 0, !curWall.outer);      /* sitting 116: under a roof the inner faces stay clean */
      b.cut[k].push({ o, h, y1, near: !!cut, high: y1 >= 0.5 }); }
    if (block && y1 < 0.5 && k === 0) solid.push({ ax: ox + a[0] + ux * from, az: oz + a[1] + uz * from, bx: ox + a[0] + ux * to, bz: oz + a[1] + uz * to, r: thick / 2, k: 0, b });
    else if (block && y1 < 0.5) solid.push({ ax: ox + a[0] + ux * from, az: oz + a[1] + uz * from, bx: ox + a[0] + ux * to, bz: oz + a[1] + uz * to, r: thick / 2, k, b }); };
  let curWall = null; const fired = b.marks.some((m) => m.t === 'fire');
  for (const w of b.walls) { curWall = w;
    const k = w.floor || 0, dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], Lw = Math.hypot(dx, dz), horiz = Math.abs(dz) < 0.01;
    if (!w.stands) {               // a burned partition: char on the flags, and the stubs of its posts
      const n = Math.max(2, Math.round(Lw / 0.9)); for (let i = 0; i <= n; i++) { const t = i / n; box(b.layers[k], 0.12, 0.05 + (i % 3) * 0.06, 0.12, new THREE.MeshLambertMaterial({ color: 0x141110 }), w.a[0] + dx * t, 0.03, w.a[1] + dz * t); }
      const ch = new THREE.Mesh(new THREE.PlaneGeometry(Lw, 0.32), new THREE.MeshBasicMaterial({ color: 0x0f0d0c, transparent: true, opacity: 0.8, depthWrite: false })); ch.rotation.x = -Math.PI / 2; ch.rotation.z = -Math.atan2(dz, dx); ch.position.set(w.a[0] + dx / 2, 0.035, w.a[1] + dz / 2); b.layers[k].add(ch); continue; }
    const ext = w.outer ? w.thick / 2 : 0, gaps = [];
    for (const d of b.doors) { if ((d.floor || 0) !== k) continue; if (d.kind === 'sealed' && !w.outer) continue; const along = (d.at[0] - w.a[0]) * dx / Lw + (d.at[1] - w.a[1]) * dz / Lw, off = Math.abs((d.at[0] - w.a[0]) * dz / Lw - (d.at[1] - w.a[1]) * dx / Lw); if (off < 0.05 && along > 0 && along < Lw) gaps.push([along - d.w / 2, along + d.w / 2, d]); }
    gaps.sort((p, q) => p[0] - q[0]); let t = -ext; const cut = horiz && (w.a[1] + w.b[1]) / 2 > -0.5;        // the walls on the camera's side
    const cv = w.outer || w.added ? stoneCv : scarCv;
    for (const [g0, g1, d] of gaps) { wallPiece(k, w.a, w.b, t, g0, 0, w.h, w.thick, cv, cut, true);
      const dh = d.h || b.door_h, c0 = b.cut[k].length; wallPiece(k, w.a, w.b, g0, g1, dh, w.h, w.thick + 0.06, cv, cut, false);
      if (fired && w.outer && !k && d.kind !== 'sealed' && b.cut[k].length > c0) { const li = b.cut[k][b.cut[k].length - 1].o, hh = Math.min(1.5, w.h - dh - 0.05), ux = dx / Lw, uz = dz / Lw, mx = (w.a[0] + w.b[0]) / 2, mz = (w.a[1] + w.b[1]) / 2; let nx = -uz, nz = ux; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; }
        if (fireL && !d.sealed) fireL.add(ox + d.at[0] + nx * (w.thick / 2 + 0.7), b.pad + 1.3, oz + d.at[1] + nz * (w.thick / 2 + 0.7), { gy: b.pad, power: 6, dist: 7, glow: 0.7, color: 0xffa868, kind: 'door', halo: 0 });      /* the fire's light at the door (sitting 118) */
        if (hh > 0.25) { const sg = Math.sign(Math.sin(li.rotation.y) * nx + Math.cos(li.rotation.y) * nz) || 1, f = sootFilm(g1 - g0, hh); f.position.set(0, -(w.h - dh) / 2, sg * (w.thick / 2 + 0.04)); f.rotation.y = sg > 0 ? 0 : Math.PI; li.add(f); } }      /* soot up the wall over the door of a house that keeps a fire (sitting 116, new) */
      if (d.kind === 'sealed') { const c0 = b.cut[k].length, s0 = solid.length; wallPiece(k, w.a, w.b, g0, g1, 0, dh, w.thick * 0.8, rubbleTile(), cut, true); if (w.outer) b.seal = { meshes: b.cut[k].slice(c0).map((c) => c.o), solids: solid.slice(s0) }; for (let i = 0; i < 7; i++) { const tt = g0 + (g1 - g0) * (i + 0.5) / 7, px = w.a[0] + dx / Lw * tt, pz = w.a[1] + dz / Lw * tt; const st = box(b.layers[k], 0.34, 0.24, 0.3, mat(stoneCv, 1, 1, 0x8d8a84), px + (horiz ? 0 : 0.5 * Math.sign(px)), 0.12, pz + (horiz ? 0.5 * Math.sign(pz) : 0), i); if (w.outer && b.seal) b.seal.meshes.push(st); } }   // the door stopped with stone
      t = g1; }
    wallPiece(k, w.a, w.b, t, Lw + ext, 0, w.h, w.thick, cv, cut, true);
  }
  // masonry (sitting 103, new by rule): a plinth course along the outer walls' foot, dressed quoins at the corners, ash drifted against
  // the walls, deepest on the north-west (the atlas: "ash drifts against every wall")
  { const outer0 = b.walls.filter((w) => w.outer && w.stands && !(w.floor || 0)), plM = mat(stoneCv, 1, 1, 0x8f8a82), qM = new THREE.MeshLambertMaterial({ map: faceMap(), color: 0x9d998f }), ashM = new THREE.MeshLambertMaterial({ color: 0x615e58, vertexColors: true });
    plM.vertexColors = qM.vertexColors = true;
    for (const w of outer0) { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], Lw = Math.hypot(dx, dz), ux = dx / Lw, uz = dz / Lw, mx0 = (w.a[0] + w.b[0]) / 2, mz0 = (w.a[1] + w.b[1]) / 2;
      let nx = -uz, nz = ux; if (nx * mx0 + nz * mz0 < 0) { nx = -nx; nz = -nz; }      // outward, away from the house's middle
      const ext = w.thick / 2, near = Math.abs(dz) < 0.01 && mz0 > -0.5, gaps = b.doors.filter((d) => !(d.floor || 0) && d.kind !== 'sealed').map((d) => { const al = (d.at[0] - w.a[0]) * ux + (d.at[1] - w.a[1]) * uz, off = Math.abs((d.at[0] - w.a[0]) * uz - (d.at[1] - w.a[1]) * ux); return off < 0.05 && al > 0 && al < Lw ? [al - d.w / 2 - 0.05, al + d.w / 2 + 0.05] : null; }).filter(Boolean).sort((p, q) => p[0] - q[0]);
      const runs = []; let t0 = -ext; for (const [g0, g1] of gaps) { if (g0 > t0) runs.push([t0, g0]); t0 = Math.max(t0, g1); } if (Lw + ext > t0) runs.push([t0, Lw + ext]);
      const wind = 0.65 + 0.55 * Math.max(0, (-nx - nz) * 0.7071);      // the north-west face lies deepest in ash
      for (const [f0, f1] of runs) { const len = f1 - f0; if (len < 0.25) continue; const cx = w.a[0] + ux * (f0 + f1) / 2, cz = w.a[1] + uz * (f0 + f1) / 2;
        const pg = shadeWall(new THREE.BoxGeometry(len, 0.32, w.thick + 0.14), { y0: 0.16, tint: 0.88 + rnd() * 0.08 }), po = new THREE.Mesh(pg, plM); po.position.set(cx, 0.16, cz); po.rotation.y = -Math.atan2(uz, ux); b.layers[0].add(po); b.cut[0].push({ o: po, h: 0.32, y1: 0, near, high: false });
        if (!b.astride && len > 0.8) { const s = nx * -uz + nz * ux > 0 ? 1 : -1, dm = new THREE.Mesh(driftGeo(len, rnd, wind, s), ashM); dm.position.set(cx + nx * (ext + 0.07), 0, cz + nz * (ext + 0.07)); dm.rotation.y = -Math.atan2(uz, ux); b.layers[0].add(dm); } } }
    for (let k = 0; k < b.floors; k++) { const ow = b.walls.filter((w) => w.outer && w.stands && (w.floor || 0) === k); if (ow.length < 2) continue; const tt = Math.max(...ow.map((w) => w.thick)), H = Math.max(...ow.map((w) => w.h)) * (!b.roof && k === top ? 0.55 : 1);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const cx = sx * b.half[0], cz = sz * b.half[1]; if (!ow.some((w) => [w.a, w.b].some((q) => Math.abs(q[0] - cx) < 0.1 && Math.abs(q[1] - cz) < 0.1))) continue;
        const qo = new THREE.Mesh(shadeWall(quoins(H, -sx, -sz, rnd), { y0: k * fh + H / 2, tint: 0.95 + rnd() * 0.06, head: b.roof ? 0 : 1, top: b.floors * fh }), qM); qo.position.set(cx + sx * tt / 2, H / 2, cz + sz * tt / 2); b.layers[k].add(qo); b.cut[k].push({ o: qo, h: H, y1: 0, near: sz > 0, high: false }); } } }
  // the outer doors framed (sitting 104, new by rule): a lintel stone over the opening, dressed jambs laid long and short either side,
  // a threshold slab worn hollow; they go down with the near walls when the camera cuts them
  { let fq = b.plan.length * 71 + 3; const fr = () => (fq = (fq * 16807) % 2147483647) / 2147483647, jM = new THREE.MeshLambertMaterial({ map: faceMap(), color: 0x9d998f }), sM = mat(stoneCv, 1, 1, 0x86827a); jM.vertexColors = true;
    for (const d of b.doors.filter((x) => x.outer && !(x.floor || 0) && (x.kind === 'door' || x.kind === 'gate'))) { const w = b.walls.find((q) => q.outer && !(q.floor || 0) && Math.abs((d.at[0] - q.a[0]) * (q.b[1] - q.a[1]) - (d.at[1] - q.a[1]) * (q.b[0] - q.a[0])) < 0.05 * Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1])); if (!w) continue;
      const th = w.thick, dh = d.h || b.door_h, ry = d.along === 'x' ? 0 : Math.PI / 2, near = d.along === 'x' && d.at[1] > -0.5, G0 = new THREE.Group(); G0.position.set(d.at[0], 0, d.at[1]); G0.rotation.y = ry; b.layers[0].add(G0);
      const li = new THREE.Mesh(shadeWall(new THREE.BoxGeometry(d.w + 0.56, 0.3, th + 0.08), { y0: dh + 0.15 }), jM); li.position.y = dh + 0.15; G0.add(li); b.cut[0].push({ o: li, h: 0.3, y1: dh, near, high: true });
      for (const side of [-1, 1]) { const list = []; let y = 0, i = 0; while (y < dh - 0.05) { const hh = Math.min(0.3 * (0.9 + fr() * 0.2), dh - y), ln = i % 2 ? 0.5 : 0.32; list.push({ w: ln, h: hh - 0.012, d: th + 0.06, x: side * (d.w / 2 + ln / 2), y: y + hh / 2 - dh / 2, z: 0, k: 0.84 + fr() * 0.3 }); y += hh; i++; }
        const jm = new THREE.Mesh(shadeWall(mergeBoxes(list), { y0: dh / 2 }), jM); jm.position.y = dh / 2; G0.add(jm); b.cut[0].push({ o: jm, h: dh, y1: 0, near, high: false }); }
      const sl = new THREE.Mesh(new THREE.BoxGeometry(d.w + 0.2, 0.1, th + 0.36), sM); sl.position.y = 0.05; G0.add(sl); } }
  if (b.plan === 'watchhouse') { const d = b.doors.find((x) => x.outer && x.kind === 'door'); if (d) { const wx = d.at[0] - 0.47, z0 = d.at[1] + d.w / 2 + 0.42, rustM = new THREE.MeshLambertMaterial({ color: 0x5a3a26 }), nailM = new THREE.MeshLambertMaterial({ color: 0x2c2a28 }), ledge = mat(woodTile(), 1, 1, 0x4a3c30); let nq = 31; const nr = () => (nq = (nq * 16807) % 2147483647) / 2147483647;
      box(b.layers[0], 0.16, 0.05, 0.42, ledge, wx - 0.06, 1.05, z0 + 0.1); for (let i = 0; i < 6; i++) { const n = box(b.layers[0], 0.012, 0.012, 0.09, i % 2 ? rustM : nailM, wx - 0.05 + (nr() - 0.5) * 0.08, 1.085, z0 + (nr() - 0.3) * 0.32); n.rotation.y = nr() * 3; }      // loose nails on the ledge: take one and you owe one
      for (let i = 0; i < 26; i++) { const y = 1.15 + nr() * 0.75, z = z0 + (nr() - 0.5) * 0.5, sh = box(b.layers[0], 0.07, 0.012, 0.012, i % 3 ? nailM : rustM, wx - 0.035, y, z), hd = box(b.layers[0], 0.012, 0.05, 0.012, i % 3 ? nailM : rustM, wx - 0.07, y - 0.025 * (nr() < 0.5 ? 1 : -1), z); hd.rotation.x = (nr() - 0.5) * 0.6; } } }      // bent nails driven into the joints by the door (the faiths: a nail for an open door)
  // the Watchhouse's words and hall (sitting 105; the words are the atlas's, where each is laid on its face is new)
  if (b.plan === 'watchhouse') { const d = b.doors.find((x) => x.outer && x.kind === 'door'), w0 = d && b.walls.find((q) => q.outer && Math.abs(q.a[0] - d.at[0]) < 0.05 && Math.abs(q.b[0] - d.at[0]) < 0.05);
    if (d && w0) { const th = w0.thick, dh = d.h || b.door_h, fx = d.at[0] - (th + 0.08) / 2 - 0.006;
      { const pnl = box(b.layers[0], th + 0.14, 0.5, d.w + 0.5, mat(stoneCv, 1, 1, 0xa8a39a), d.at[0], dh + 0.56, d.at[1]); markInside(pnl, 0, 0, true); b.cut[0].push({ o: pnl, h: 0.5, y1: dh + 0.31, near: false, high: true });      /* the Crown's panel over the lintel (new: a panel of its own) */
        decal(b.layers[0], carvedTex(["WAYFARER'S WATCHHOUSE", 'CROWN OF ORLEN', 'KEEP THE DOOR. KEEP THE ROAD.'], 512, 192, 34), d.w + 0.4, 0.42, d.at[0] - (th + 0.14) / 2 - 0.006, dh + 0.56, d.at[1], -Math.PI / 2); }
      decal(b.layers[0], carvedTex(['THE CROWN DID NOT.'], 512, 64, 40, 'rgba(14,12,10,0.95)', 'rgba(250,246,236,0.55)'), d.w + 0.3, 0.19, fx, dh + 0.13, d.at[1], -Math.PI / 2);      // scratched underneath, later and deeper (S.3)
      decal(b.layers[0], carvedTex(['1.35.', 'DO NOT WIDEN.'], 256, 160, 46), th * 0.55, 0.3, d.at[0] + th * 0.22, 1.35, d.at[1] - d.w / 2 + 0.006, 0);      // the inside jamb
      const wx = d.at[0] - 0.47, z0 = d.at[1] + d.w / 2 + 0.42, bd = box(b.layers[0], 0.04, 0.24, 0.62, mat(woodTile(), 1, 1, 0x4a3c30), wx - 0.03, 2.08, z0 + 0.05);
      decal(b.layers[0], carvedTex(['A NAIL FOR AN OPEN DOOR.', 'TAKE ONE AND YOU OWE ONE'], 512, 160, 34, 'rgba(18,14,10,0.92)', 'rgba(200,180,150,0.35)'), 0.6, 0.2, wx - 0.052, 2.08, z0 + 0.05, -Math.PI / 2); }      // the shrine's words on a board over the nails
    const hf = b.marks.find((m) => m.t === 'furnace'); if (hf) { const [hx, hz] = hf.at, ex = b.half[0] - 0.44, sootM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false });
      box(b.layers[0], 0.12, 1.5, 1.4, new THREE.MeshLambertMaterial({ color: 0x1e1b19 }), ex - 0.06, 0.75, hz);      // the fireback, black with soot
      const sc = document.createElement('canvas'); sc.width = 64; sc.height = 128; { const g = sc.getContext('2d'), gr = g.createRadialGradient(32, 128, 4, 32, 110, 80); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128); }
      sootM.alphaMap = tex(sc); const so = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.7), sootM); so.position.set(ex - 0.005, 2.3, hz); so.rotation.y = -Math.PI / 2; b.layers[0].add(so);      // soot up the wall above it
      let kq = 19; const kr = () => (kq = (kq * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, st = box(b.layers[0], 0.2, 0.1, 0.16, mat(stoneCv, 1, 1, 0x7a756d), hx + Math.cos(a) * 0.48, 0.5, hz + Math.sin(a) * 0.6, a + (kr() - 0.5) * 0.3); st.rotation.z = (kr() - 0.5) * 0.15; } }      // a kerb of stones round the fire
    { const dz = 4.5, dm = mat(stoneCv, 1, 1, 0x7c776f); for (const sx of [-0.36, 0.36]) box(b.layers[0], 0.22, 0.55, 0.32, dm, d ? d.at[0] + sx : -4 + sx, -0.12, dz + 0.1); box(b.layers[0], 0.98, 0.16, 0.36, dm, d ? d.at[0] : -4, 0.22, dz + 0.1); const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshBasicMaterial({ color: 0x060505 })); hole.position.set(d ? d.at[0] : -4, -0.06, dz + 0.02); b.layers[0].add(hole); }      // the drain's mouth into the yard ditch (atlas: a crawl wide)
    causewayMarker(ox + 18, oz + 20);
    { const tc = document.createElement('canvas'); tc.width = 512; tc.height = 256; const g = tc.getContext('2d'); let q = 61; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; g.lineCap = 'round';
      const cut = (x0, y0, x1, y1, a = 0.92) => { g.strokeStyle = `rgba(20,17,14,${a})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(226,220,206,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 2, y0 + 1); g.lineTo(x1 + 2, y1 + 1); g.stroke(); };
      for (let i = 0; i < 30; i++) { const row = Math.floor(i / 15), j = i % 15, grp = Math.floor(j / 5), k = j % 5, x = 30 + grp * 160 + k * 22 + (r() - 0.5) * 4, y = 20 + row * 80; if (k === 4) cut(x - 92, y + 50, x + 6, y + 6); else cut(x, y, x + (r() - 0.5) * 6, y + 58); }      // thirty notches in rows of five
      cut(30 + 3 * 160 + 0, 20, 30 + 3 * 160 + 2, 44, 0.6);      // the thirty-first, scratched and not finished
      g.textAlign = 'center'; g.font = 'bold 26px Georgia, serif'; g.fillStyle = 'rgba(226,220,206,0.35)'; g.fillText('ONE FOR EACH WINTER. CUT IT WHEN THE THAW COMES.', 257, 228, 490); g.fillStyle = 'rgba(20,17,14,0.92)'; g.fillText('ONE FOR EACH WINTER. CUT IT WHEN THE THAW COMES.', 256, 226, 490);
      const t = tex(tc, 1, 1); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; decal(b.layers[0], t, 1.5, 0.75, 1.6, 1.35, -b.half[1] + 0.44 + 0.006, 0); box(b.layers[0], 0.62, 0.47, 0.03, mat(woodTile(), 1, 1, 0x6a5a44), -0.3, 1.62, -b.half[1] + 0.46); decal(b.layers[0], sharp(mileBoard()), 0.6, 0.45, -0.3, 1.62, -b.half[1] + 0.477, 0); }      /* the Roofed Mile board's copy, nailed up inside (items-and-texts 4.2; where on the wall new) */      // the inner wall tally, the north wall by the supply chest (items-and-texts 4.2)
    if (hf) { const hr = b.areas.find((a) => a.rect && a.k === 'room' && !a.name && Math.abs((a.rect[0][0] + a.rect[1][0]) / 2 - hf.at[0]) < 1.5), hx0 = hr ? hr.rect[0][0] : hf.at[0] - 0.6, hzc = hr ? (hr.rect[0][1] + hr.rect[1][1]) / 2 : hf.at[1]; decal(b.layers[0], carvedTex(['KEEP THE LAST COAL'], 512, 64, 40), 0.9, 0.12, hx0 - 0.006, 0.24, hzc, -Math.PI / 2); }      // the hearthstone (items-and-texts 4.2; on the plinth's face, new)
    const tr = b.areas.find((a) => a.name === 'tally room'); if (tr) { const [[ax, az], [cx, cz]] = tr.rect, wz = cz - 0.44 - 0.005, nc = document.createElement('canvas'); nc.width = 128; nc.height = 96; { const g = nc.getContext('2d'); g.fillStyle = 'rgba(190,182,166,0.22)'; g.fillRect(14, 10, 100, 76); g.fillStyle = 'rgba(14,12,10,0.95)'; for (const [x, y] of [[16, 12], [64, 12], [112, 12], [16, 48], [112, 48], [16, 84], [64, 84], [112, 84], [40, 12], [88, 84]]) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); } }
      const nh = decal(b.layers[0], tex(nc), 1.1, 0.82, (ax + cx) / 2, 1.05, wz, Math.PI); b.cut[0].push({ o: nh, h: 0.82, y1: 0.64, near: true, high: true }); } }      // nail holes, and the paler stone where the salt bin stood (atlas)
  // the clerk's hatch, bricked: small dark brick, low in an inner wall
  for (const d of b.doors.filter((x) => x.kind === 'sealed' && !x.outer)) { const bc = document.createElement('canvas'); bc.width = bc.height = 32; const c = bc.getContext('2d'); c.fillStyle = '#2b2522'; c.fillRect(0, 0, 32, 32); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { c.fillStyle = ['#5b4a40', '#4c3e36', '#66544a'][(i + j) % 3]; c.fillRect(i * 8 + (j % 2) * 4 + 1, j * 4 + 1, 6, 3); } box(b.layers[d.floor || 0], d.w, 0.62, 0.44, mat(bc, 1, 1), d.at[0], 0.42, d.at[1]); }
  // an iron door in a gate: the leaf stands open against the wall
  const iron = ironMat(0x2e2c2b), dark = new THREE.MeshLambertMaterial({ color: 0x1c1a19 });
  for (const d of b.doors.filter((x) => x.kind === 'gate' && !b.astride)) { const L = b.layers[d.floor || 0], leaf = box(L, d.w * 0.95, 1.85, 0.07, iron, d.at[0] + (d.along === 'x' ? d.w * 0.48 : 0.5), 0.95, d.at[1] + (d.along === 'x' ? -0.5 : d.w * 0.48), d.along === 'x' ? Math.PI / 2 : 0); for (let i = 0; i < 3; i++) box(L, 0.04, 0.05, d.w * 0.9, dark, leaf.position.x + (d.along === 'x' ? 0.04 : 0), 0.4 + i * 0.6, leaf.position.z, d.along === 'x' ? 0 : Math.PI / 2); }
  // the water gate: water standing in the arch and a step down into it
  for (const d of b.doors.filter((x) => x.kind === 'water')) { b.water = d; const L = b.layers[0]; for (let i = 0; i < 3; i++) box(L, d.w, 0.12, 0.35, mat(stoneCv, 1, 1, 0x6c6a66), d.at[0], -0.08 - i * 0.16, d.at[1] - 0.5 - i * 0.35); }
  // floors: flags on the ground floor, planks above, a hole where the stair comes up, the top floor broken
  const plank = (k, w, d, x, z) => box(b.layers[k], w, 0.16, d, mat(woodTile(), w / 1.4, d / 1.4, 0x6a5848), x, -0.06, z);
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(b.half[0] * 2, b.half[1] * 2), mat(tile('road', 256), b.half[0] * 2 / 2.6, b.half[1] * 2 / 2.6, b.astride ? 0x8a857e : 0x9a948a)); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.025; b.layers[0].add(fl); }
  for (let k = 1; k < b.floors; k++) { const hx = b.half[0] - 0.4, hz = b.half[1] - 0.4, st = b.stair, n = 10;
    for (let i = 0; i < n; i++) { const z0 = -hz + (2 * hz) * i / n, z1 = -hz + (2 * hz) * (i + 1) / n, zc = (z0 + z1) / 2; if (k === top && rnd() < 0.3) continue;      // the top floor's planks are half gone
      if (st && Math.abs(zc - st[1]) < 1.3) { const xl = st[0] + 1.25; plank(k, hx - xl, z1 - z0 - 0.04, (xl + hx) / 2, zc); continue; }        // the stair's well
      plank(k, 2 * hx, z1 - z0 - 0.04, 0, zc); } }
  // the spiral stair in its corner, turning so the one above has the sword arm (the plan's caption)
  if (b.stair) for (let k = 0; k < b.floors - 1; k++) { const L = b.layers[k], [sx, sz] = b.stair; box(L, 0.36, fh, 0.36, mat(stoneCv, 1, 3), sx, fh / 2, sz);
    for (let i = 0; i < 14; i++) { const a = -i * (Math.PI * 2 / 14) * 1.0 + Math.PI * 0.25, y = (i + 0.5) * fh / 14; box(L, 1.05, 0.12, 0.42, mat(stoneCv, 1, 0.4, 0x9a968f), sx + Math.cos(a) * 0.7, y, sz + Math.sin(a) * 0.7, -a); }
    solid.push({ ax: ox + sx, az: oz + sz, bx: ox + sx, bz: oz + sz, r: 0.6, k, b }); }
  // the roof: dark plank under a skin of ash, on a ridge along the longer side; gable ends in the walls' stone
  if (b.roof) { const roof = new THREE.Group(), along = b.half[0] >= b.half[1], ha = along ? b.half[0] : b.half[1], hb = along ? b.half[1] : b.half[0], ex = ha + 0.55, eb = hb + 0.55, rise = Math.max(1.4, hb * 0.55), slope = Math.hypot(eb, rise), wh = b.walls.find((w) => w.outer).h;
    const pc = document.createElement('canvas'); pc.width = pc.height = 64; { const c = pc.getContext('2d'); c.drawImage(woodTile(), 0, 0); c.globalAlpha = 0.55; let q = 9; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { c.fillStyle = ['#8b8781', '#77736d', '#9a958d'][i % 3]; c.fillRect(r() * 64, r() * 64, 2 + r() * 5, 1 + r() * 2); } }
    const pcF = OLDSURF ? pc : surfTile('roofboard'); let rq2 = b.plan.length * 53 + 11; const rr2 = () => (rq2 = (rq2 * 16807) % 2147483647) / 2147483647, patchM = mat(pcF, 1, 1, 0x8a7966), trimM = mat(woodTile(), 1, 1, 0x4a3c30); patchM.side = THREE.DoubleSide;
    for (const sgn of [-1, 1]) { const m = roofPanel(ex * 2, slope, sgn, mat(pcF, ex * 2 / 1.6, slope / 1.6, 0x77726b), rr2, { sag: 0.06 + 0.02 * ha, patches: 2 + Math.floor(rr2() * 3), patchM }); m.material.side = THREE.DoubleSide; m.position.set(0, wh + rise / 2, sgn * eb / 2); m.rotation.x = -sgn * Math.atan2(eb, rise); roof.add(m);      // a little sag, mended planks (sitting 104)
      const fa = new THREE.Mesh(new THREE.BoxGeometry(ex * 2 + 0.04, 0.2, 0.06), trimM); fa.position.set(0, wh - 0.06, sgn * (eb + 0.02)); roof.add(fa); }      // the eaves board
    { const rg = new THREE.Mesh(new THREE.BoxGeometry(ex * 2 + 0.12, 0.2, 0.26), trimM); rg.position.set(0, wh + rise + 0.03, 0); rg.rotation.x = Math.PI / 4; rg.scale.set(1, 0.75, 0.75); roof.add(rg); }      // the ridge
    for (const sx of [-1, 1]) { const tg = new THREE.BufferGeometry(), X = sx * (ha + 0.02); tg.setAttribute('position', new THREE.Float32BufferAttribute(sx > 0 ? [X, wh, hb + 0.44, X, wh, -hb - 0.44, X, wh + rise, 0] : [X, wh, -hb - 0.44, X, wh, hb + 0.44, X, wh + rise, 0], 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(sx > 0 ? [hb, 0, 0, 0, hb / 2, 0.8] : [0, 0, hb, 0, hb / 2, 0.8], 2));      /* sitting 116: both gables face out, so their inner side is a back face and stays clean */ tg.computeVertexNormals(); const m = new THREE.Mesh(tg, mat(stoneCv, 1, 1)); m.material.side = THREE.DoubleSide; roof.add(m); }
    if (!along) roof.rotation.y = Math.PI / 2; g.add(roof); b.roofMesh = roof; }
  // what the plan marks, by what each mark is and what it is labelled
  const wood = mat(woodTile(), 1, 1, 0x6e5a48), wool = new THREE.MeshLambertMaterial({ color: 0x6d6255 }), stoneM = mat(stoneCv, 1, 1), boneM = new THREE.MeshLambertMaterial({ color: 0xc9c1ad }), ragM = new THREE.MeshLambertMaterial({ color: 0x3d3a34 });
  const inner = (v, h) => Math.max(-h + 0.5, Math.min(h - 0.5, v)), wh = b.half[0] * 2, isWH = b.plan === 'watchhouse';
  for (const m of b.marks) { if (COUNTRY === 'upland' && (['well', 'pillar', 'anvil'].includes(m.t) || (m.t === 'bell' && /wrapped/i.test(m.label || '')) || (m.t === 'board' && /sign/i.test(m.label || '')))) continue; const L = b.layers[m.floor || 0], [mx, mz] = m.at || [0, 0], inside = Math.abs(mx) < b.half[0] && Math.abs(mz) < b.half[1], X = inside ? inner(mx, b.half[0] - 0.1) : mx, Z = inside ? inner(mz, b.half[1] - 0.1) : mz;
    if (m.t === 'furnace') { const r = b.areas.find((a) => a.rect && a.k === 'room' && !a.name && Math.abs((a.rect[0][0] + a.rect[1][0]) / 2 - mx) < 1.5); const [ax, az] = r ? r.rect[0] : [mx - 0.6, mz - 1], [cx, cz] = r ? r.rect[1] : [mx + 0.6, mz + 1]; const x2 = Math.min(cx, b.half[0] - 0.44), w = x2 - ax, d = cz - az;
      box(L, w, 0.45, d, stoneM, ax + w / 2, 0.225, az + d / 2); solid.push({ ax: ox + ax + w / 2, az: oz + az + 0.1, bx: ox + ax + w / 2, bz: oz + cz - 0.1, r: w / 2, k: 0, b });
      for (let i = 0; i < 7; i++) box(L, 0.28, 0.12, 0.16, new THREE.MeshLambertMaterial({ color: 0x2a1c14, emissive: 0x7a2a08, emissiveIntensity: 0.6 + (i % 3) * 0.25 }), ax + w / 2 + Math.cos(i * 2.4) * 0.22, 0.5, az + d / 2 + Math.sin(i * 2.4) * 0.3, i);
      const fire = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 6), new THREE.MeshBasicMaterial({ color: 0xffa23c, transparent: true, opacity: 0.85 })); fire.position.set(ax + w / 2, 0.82, az + d / 2); L.add(fire);
      const l = new THREE.PointLight(0xff8a40, 0, 9, 1.4); l.position.set(ax + w / 2 - 0.4, 1.3, az + d / 2); L.add(l); b.lights.push({ l, fire, base: 30 }); }
    else if (m.t === 'fire') {      // a hearth on the floor: a ring of stones, the fire kept in
      for (let i = 0; i < 9; i++) { const a = i * 0.7; box(L, 0.26, 0.18, 0.22, stoneM, X + Math.cos(a) * 0.55, 0.09, Z + Math.sin(a) * 0.45, a); }
      for (let i = 0; i < 5; i++) box(L, 0.24, 0.1, 0.14, new THREE.MeshLambertMaterial({ color: 0x2a1c14, emissive: 0x7a2a08, emissiveIntensity: 0.7 }), X + Math.cos(i * 2.4) * 0.16, 0.08, Z + Math.sin(i * 2.4) * 0.16, i);
      const fire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0xffa23c, transparent: true, opacity: 0.85 })); fire.position.set(X, 0.35, Z); L.add(fire);
      const l = new THREE.PointLight(0xff8a40, 0, 8, 1.4); l.position.set(X, 1.1, Z + 0.3); L.add(l); b.lights.push({ l, fire, base: 24 }); solid.push({ ax: ox + X, az: oz + Z, bx: ox + X, bz: oz + Z, r: 0.5, k: m.floor || 0, b }); }
    else if (m.t === 'grate') { box(L, 0.62, 0.03, 0.62, iron, mx, 0.04, mz); for (let i = -2; i <= 2; i++) box(L, 0.04, 0.035, 0.56, dark, mx + i * 0.11, 0.05, mz); }
    else if (m.t === 'loot' && /chest|salt/.test(m.label || '')) { box(L, 0.95, 0.55, 0.6, wood, X, 0.28, Z); for (const o of [-0.3, 0.3]) box(L, 0.06, 0.57, 0.62, iron, X + o, 0.29, Z); solid.push({ ax: ox + X - 0.4, az: oz + Z, bx: ox + X + 0.4, bz: oz + Z, r: 0.3, k: m.floor || 0, b }); }
    else if (m.t === 'loot' && /armoury/.test(m.label || '')) {      // the armoury racks: a frame on the wall, mostly empty, a few spears and a blade left
      const z = -b.half[1] + 0.75; box(L, 2.4, 0.08, 0.3, wood, X, 1.55, z); box(L, 2.4, 0.08, 0.3, wood, X, 0.35, z); for (const o of [-1.15, 1.15]) box(L, 0.08, 1.8, 0.3, wood, X + o, 0.9, z);
      for (let i = 0; i < 4; i++) { const s = box(L, 0.04, 2.1, 0.04, wood, X - 0.8 + i * 0.5, 1.05, z + 0.05); s.rotation.z = 0.08; box(L, 0.07, 0.22, 0.03, iron, X - 0.8 + i * 0.5 + 0.08, 2.15, z + 0.05); } box(L, 0.05, 0.9, 0.03, new THREE.MeshLambertMaterial({ color: 0x8e979c }), X + 0.95, 1.0, z + 0.08); }
    else if (m.t === 'loot' && /press/.test(m.label || '')) { box(L, 1.1, 1.9, 0.5, mat(woodTile(), 1, 2, 0x4d3c2e), X, 0.95, Z); box(L, 0.04, 1.6, 0.02, dark, X, 0.95, Z + 0.26); solid.push({ ax: ox + X - 0.45, az: oz + Z, bx: ox + X + 0.45, bz: oz + Z, r: 0.3, k: 0, b }); }
    else if (m.t === 'loot' && !/doorstep|plunder/.test(m.label || '')) { for (let i = 0; i < 4; i++) box(L, 0.4 + (i % 2) * 0.15, 0.3 + (i % 3) * 0.08, 0.35, new THREE.MeshLambertMaterial({ color: [0x6b5d48, 0x5a4e3c, 0x7a6a50, 0x4a4034][i] }), X + (i % 2) * 0.45 - 0.2, 0.17, Z + Math.floor(i / 2) * 0.4 - 0.2, i * 0.4); }       // sacks and bundles
    else if (m.t === 'ladder') { const x = inner(mx, b.half[0] - 0.1); for (let i = 0; i < 4; i++) box(L, 0.5, 0.06, 0.32, wood, x - 0.05, 0.2 + i * 0.38, mz - 0.6 + i * 0.3); box(L, 0.06, 1.7, 0.06, wood, x + 0.22, 0.85, mz); }
    else if (m.t === 'col' && isWH && mx > 0) { box(L, 0.24, 2.4, 0.24, new THREE.MeshLambertMaterial({ map: tex(woodTile(), 1, 3), color: 0xb08a68, emissive: 0x24170e }), X, 1.2, Z); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12), iron); ring.position.set(X - 0.14, 1.05, Z); ring.rotation.y = Math.PI / 2; L.add(ring); solid.push({ ax: ox + X, az: oz + Z, bx: ox + X, bz: oz + Z, r: 0.15, k: 0, b });
      { const pw = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.51), new THREE.MeshLambertMaterial({ map: sharp(hallPostWords()), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); const sw = b.walls.filter((w) => w.outer && !(w.floor || 0) && Math.abs(w.a[1] - w.b[1]) < 0.05 && w.a[1] > 0).sort((p, q) => q.a[1] - p.a[1])[0], wz = sw ? sw.a[1] - (sw.thick || 0.5) / 2 - 0.02 : b.half[1] - 0.3; pw.position.set(X - 0.85, 2.0, wz); pw.rotation.y = Math.PI; L.add(pw);      /* sitting 138: the corner as the lore leaves it: the words over her head (note 7), the band's tally trodden into the floor (note 8), the tin cup where her foot could drag it, the cut rope */
        const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshLambertMaterial({ map: sharp(bandTally()), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); tl.rotation.x = -Math.PI / 2; tl.position.set(X - 0.75, 0.012, Z + 0.1); L.add(tl);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 10, 1, true), new THREE.MeshLambertMaterial({ color: 0x8c8a84, side: THREE.DoubleSide })); cup.position.set(X - 1.15, 0.05, Z - 0.25); L.add(cup); const wtr = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), new THREE.MeshLambertMaterial({ color: 0x3a3a36 })); wtr.rotation.x = -Math.PI / 2; wtr.position.set(X - 1.15, 0.08, Z - 0.25); L.add(wtr);
        const rp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.14, 0.9, 0], [-0.2, 0.3, 0.05], [-0.35, 0.02, 0.12], [-0.6, 0.02, 0.05], [-0.8, 0.02, 0.2]].map(([a, y, c]) => new THREE.Vector3(X + a, y, Z + c))), 12, 0.014, 5), new THREE.MeshLambertMaterial({ color: 0x7a6a4e })); L.add(rp); } }
    else if (m.t === 'col' && isWH) { box(L, 0.2, 1.9, 0.2, mat(woodTile(), 1, 3, 0x6a5a4c), mx, 0.95, mz); for (let i = 0; i < 31; i++) { if (i === 19) continue; box(L, 0.21, 0.012, 0.03, dark, mx, 0.35 + i * 0.044, mz + 0.09); } }       // the ash-post: thirty notches, one year missing (atlas; which year is new)
    else if (m.t === 'board' && mx < -b.half[0]) { const bw = 1.1, bh = 0.62, bm = new THREE.MeshLambertMaterial({ map: (() => { const t = tex(barterBoard(), 1, 1); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; })() }), side = mat(woodTile(), 1, 1, 0x3b3631), bo = new THREE.Mesh(new THREE.BoxGeometry(0.06, bh, bw), [side, bm, side, side, side, side]); bo.position.set(mx, 1.32, mz); L.add(bo);
      for (const o of [-bw / 2 + 0.05, bw / 2 - 0.05]) box(L, 0.1, 1.45, 0.1, wood, mx + 0.06, 0.72, mz + o); }      // the barter board, its own words chalked on it (lore: items-and-texts 23)      // the chalked barter board
    else if (m.t === 'board') {      // a board on the nearest wall, chalked
      const toN = b.half[1] + mz, toE = b.half[0] - mx, toW = b.half[0] + mx, near = Math.min(toN, toE, toW), wz = near === toN ? -b.half[1] + 0.48 : mz, wx = near === toE ? b.half[0] - 0.48 : near === toW ? -b.half[0] + 0.48 : mx, ry = near === toN ? 0 : Math.PI / 2;
      box(L, 1.2, 0.85, 0.05, mat(woodTile(), 1, 1, 0x34302b), wx, 1.5, wz, ry); for (let i = 0; i < 6; i++) box(L, 0.3 + (i % 3) * 0.25, 0.02, 0.06, new THREE.MeshBasicMaterial({ color: 0xcfcac0 }), wx + (ry ? 0.02 : -0.3 + (i % 2) * 0.2), 1.25 + i * 0.1, wz + (ry ? -0.3 + (i % 2) * 0.2 : 0.02), ry); }
    else if (m.t === 'bed' && m.s > 2) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.85, 8), wool); r.rotation.x = Math.PI / 2; r.position.set(mx, 0.21, inner(mz, b.half[1] - 0.05)); L.add(r); }          // bedding rolled against the wall by day
    else if (m.t === 'bed') { for (const o of [[0, -0.85], [0, 0.85]]) box(L, 0.08, 0.28, 0.08, dark, X + o[0], 0.14, Z + o[1]); box(L, 0.7, 0.05, 1.8, new THREE.MeshLambertMaterial({ color: isWH ? 0x2b2420 : 0x4a3d30 }), X, 0.3, Z); if (!isWH) box(L, 0.66, 0.08, 1.1, wool, X, 0.36, Z + 0.25); }
    else if (m.t === 'nest') { let q = 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) box(L, 0.18 + r() * 0.35, 0.06 + r() * 0.1, 0.12 + r() * 0.3, new THREE.MeshLambertMaterial({ color: [0x3f372c, 0x5a4b3a, 0x2c2621, 0x6b6052, 0xbfb7a6][i % 5] }), X + (r() - 0.5) * 1.4, 0.05 + r() * 0.12, Z + (r() - 0.5) * 1.1, r() * 3); }      // a nest: rags, straw and gnawed bone
    else if (m.t === 'bones') {      // the Watch's dead, where they fell: bone and the rags of the grey coat
      const L = new THREE.Group(); b.layers[m.floor || 0].add(L); (b.bones || (b.bones = [])).push(L); let q = 11 + Math.round(mx * 7); const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const n = Math.round(14 * (m.s || 1));
      for (let i = 0; i < n; i++) { const o = box(L, 0.05 + r() * 0.04, 0.05, 0.3 + r() * 0.25, boneM, X + (r() - 0.5) * 1.3, 0.04, Z + (r() - 0.5) * 1.0, r() * 3); o.rotation.z = (r() - 0.5) * 0.3; }
      for (let i = 0; i < 4; i++) box(L, 0.4 + r() * 0.3, 0.04, 0.3 + r() * 0.3, ragM, X + (r() - 0.5) * 1.1, 0.03, Z + (r() - 0.5) * 0.8, r() * 3);
      const sk = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), boneM); sk.position.set(X + 0.4, 0.1, Z - 0.2); sk.scale.set(1, 0.85, 1.2); L.add(sk); }
    else if (m.t === 'table' && isWH) { const [[ax, az], [cx, cz]] = m.rect, x2 = Math.min(cx, -b.half[0] - 0.44); box(L, x2 - ax, 0.7, cz - az, wood, (ax + x2) / 2, 0.35, (az + cz) / 2); for (let i = 0; i < 9; i++) box(L, 0.015, 0.12, 0.015, iron, ax + 0.1 + (i % 3) * 0.12, 0.76, az + 0.2 + Math.floor(i / 3) * 0.35); solid.push({ ax: ox + (ax + x2) / 2, az: oz + az, bx: ox + (ax + x2) / 2, bz: oz + cz, r: (x2 - ax) / 2, k: 0, b }); }      // the nail shrine
    else if (m.t === 'table') { const [[ax, az], [cx, cz]] = m.rect, w = cx - ax, d = cz - az, x = (ax + cx) / 2, z = (az + cz) / 2;
      if (m.floor === top && !b.roof && w > wh * 0.9) { box(L, b.half[0] * 2 + 0.6, 0.38, 0.4, mat(woodTile(), 6, 1, 0x3f3227), 0, fh - 0.4, z); box(L, 0.5, 0.06, 0.5, iron, -1.2, fh - 0.18, z); }      // the bell-loft beam, spanning the walls
      else if (b.plan === 'corpseway') { box(L, w, 1.0, d, mat(stoneCv, 1, 1, 0xb5b0a6), x, 0.5, z); solid.push({ ax: ox + x, az: oz + az + 0.2, bx: ox + x, bz: oz + cz - 0.2, r: w / 2, k: 0, b }); }      // the altar, bare
      else if (b.astride && !(Math.abs(x) < b.half[0])) { const y = 1.05; const bar = box(L, w, 0.14, 0.14, mat(woodTile(), 4, 1, 0x5a4636), x, y, z); for (const o of [ax, cx]) box(L, 0.22, 1.3, 0.22, mat(woodTile(), 1, 2, 0x4a3b2e), o, 0.65, z); for (let i = 0; i < 3; i++) box(L, 0.06, 0.17, 0.17, iron, ax + w * (i + 0.5) / 3, y, z); }      // the toll bar, iron-shod timber: you go under it
      else { box(L, w, 0.08, d, wood, x, 0.76, z); for (const [px, pz] of [[ax + 0.1, az + 0.1], [cx - 0.1, az + 0.1], [ax + 0.1, cz - 0.1], [cx - 0.1, cz - 0.1]]) box(L, 0.08, 0.74, 0.08, wood, px, 0.37, pz); solid.push({ ax: ox + ax + 0.2, az: oz + z, bx: ox + cx - 0.2, bz: oz + z, r: d / 2, k: m.floor || 0, b }); } }
    else if (m.t === 'grave') { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3f3a2c })); o.scale.set(0.7, 0.25, 1.1); o.position.set(mx, -0.02, mz); L.add(o); if (/wilkin/i.test(m.label || '')) woodenHorse(L, mx, mz - 1.0); else box(L, 0.42, 0.75, 0.12, mat(stoneCv, 1, 1, 0x8a8780), mx, 0.37, mz - 1.05); }      /* Wilkin's: under a wooden horse (atlas; sitting 112) */
    else if (m.t === 'bell') { const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.55, 0.9, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0x5b4a2e, side: THREE.DoubleSide })); bell.position.set(mx, 0.05, mz); bell.rotation.z = Math.PI / 2; L.add(bell); }      // a bell on its side, or its rim in the turf where it was buried
  }
  // what the upland sheets draw outside a house's walls (M2): a fallen chapel as a heap with stubs of its walls, its
  // tower's stump, the stalls along a stable yard; and the marks of the Bell Road's own: a bell low in a timber frame in
  // its yard, its tongue bound in felt; a well with its winch; the split oak beam propped on a cart-shaft; the anvil on
  // its block under a lean-to; the sign on its post over the cross; a chimney smoking where the fabric says so.
  // New: every size and count here.
  if (COUNTRY === 'upland') { const L0 = b.layers[0], stoneU = mat(stoneCv, 1, 1, 0xa8a398), fell = makeRng(b.plan.length * 71 + 5), groundAt = (x, z) => height(ox + x, oz + z) - b.pad;
    for (const a of b.outside || []) { const [[ax, az], [cx, cz]] = a.rect, w = cx - ax, d = cz - az;
      if (a.k === 'ruin') { for (let i = 0; i < Math.round(w * d * 0.55); i++) { const x = ax + 0.6 + fell() * (w - 1.2), z = az + 0.6 + fell() * (d - 1.2), mid = 1 - Math.hypot((x - (ax + cx) / 2) / (w / 2), (z - (az + cz) / 2) / (d / 2)) * 0.7; const o = box(L0, 0.5 + fell() * 0.6, 0.3 + fell() * 0.3, 0.4 + fell() * 0.4, stoneU, x, groundAt(x, z) + Math.max(0, mid) * 1.3 * fell(), z, fell() * 3); o.rotation.z = (fell() - 0.5) * 0.6; }
        for (const [p, q] of [[[ax, az], [cx, az]], [[cx, az], [cx, cz]], [[cx, cz], [ax, cz]], [[ax, cz], [ax, az]]]) { const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.4); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, hh = Math.max(0.3, 0.4 + Math.sin(i * 1.7 + ax) * 0.9 + fell() * 1.4); box(L0, q[0] === p[0] ? 0.8 : 1.42, hh, q[0] === p[0] ? 1.42 : 0.8, stoneU, x, groundAt(x, z) + hh / 2 - 0.1, z); } }      // the stubs of the chapel's walls
        solid.push({ ax: ox + ax + 1.2, az: oz + (az + cz) / 2, bx: ox + cx - 1.2, bz: oz + (az + cz) / 2, r: Math.min(w, d) / 2 - 0.8, k: 0, b }); }
      if (a.k === 'rock') { const x = (ax + cx) / 2, z = (az + cz) / 2, g0 = Math.min(groundAt(ax, az), groundAt(cx, cz), groundAt(ax, cz), groundAt(cx, az)) - 0.2;      // the tower's stump: four walls broken off at different heights
        for (const [dx, dz, lw, ld] of [[0, -d / 2 + 0.4, w, 0.8], [0, d / 2 - 0.4, w, 0.8], [-w / 2 + 0.4, 0, 0.8, d], [w / 2 - 0.4, 0, 0.8, d]]) { const n = 4; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5, hh = 1.4 + ((i * 7 + Math.round(dx + dz)) % 5) * 0.55; box(L0, lw > 1 ? lw / n + 0.02 : lw, hh, ld > 1 ? ld / n + 0.02 : ld, stoneU, x + dx + (lw > 1 ? t * lw : 0), g0 + hh / 2, z + dz + (ld > 1 ? t * ld : 0)); } }
        solid.push({ ax: ox + x, az: oz + z, bx: ox + x, bz: oz + z, r: Math.min(w, d) / 2, k: 0, b }); }
      if (a.k === 'room' && a.cells) { const n = a.cells, dx = w / n, roofY = 2.2;      // the stalls: a lean-to on posts, a hurdle between each stall
        for (let i = 0; i <= n; i++) { const x = ax + i * dx, gz = groundAt(x, az); if (nearWay(ox + x, oz + cz).d < ROAD_W / 2 + 1) continue; box(L0, 0.16, roofY, 0.16, wood, x, gz + roofY / 2, cz - 0.1); box(L0, 0.16, roofY + 0.5, 0.16, wood, x, gz + (roofY + 0.5) / 2, az + 0.1); box(L0, 0.06, 1.1, d - 0.4, wood, x, gz + 0.65, (az + cz) / 2); }
        for (let i = 0; i < n; i++) { const x = ax + (i + 0.5) * dx; if (nearWay(ox + x, oz + cz).d < ROAD_W / 2 + 1) continue; const r = box(L0, dx + 0.1, 0.08, d + 0.5, mat(woodTile(), 2, 2, 0x4e4236), x, groundAt(x, (az + cz) / 2) + roofY + 0.25, (az + cz) / 2); r.rotation.x = -0.12; } } }
    for (const m of b.marks) { const L = b.layers[m.floor || 0], [mx, mz] = m.at || [0, 0], g = m.floor ? 0 : groundAt(mx, mz) * (Math.abs(mx) > b.half[0] || Math.abs(mz) > b.half[1] ? 1 : 0);
      if (m.t === 'bell' && /wrapped/i.test(m.label || '')) {      // low between timber supports, its tongue bound in felt
        for (const s of [-1, 1]) { box(L, 0.24, 2.1, 0.24, wood, mx + s * 1.0, g + 1.05, mz); const br = box(L, 0.12, 1.2, 0.12, wood, mx + s * 1.25, g + 0.55, mz); br.rotation.z = s * 0.45; }
        box(L, 2.4, 0.26, 0.3, wood, mx, g + 2.05, mz);
        const bell = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.98], [0.28, 0.96], [0.42, 0.8], [0.48, 0.45], [0.62, 0.12], [0.7, 0], [0.66, -0.04]].map(([x, y]) => new THREE.Vector2(x, y)), 18), new THREE.MeshLambertMaterial({ color: 0x6f5a36, emissive: 0x120c04 })); bell.position.set(mx, g + 0.95, mz); L.add(bell);
        const tg = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshLambertMaterial({ color: 0x5a5046 })); tg.scale.set(1, 1.25, 1); tg.position.set(mx, g + 1.02, mz); L.add(tg);
        solid.push({ ax: ox + mx - 1, az: oz + mz, bx: ox + mx + 1, bz: oz + mz, r: 0.6, k: 0, b }); m.done = true; }
      else if (m.t === 'well') { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(L, 0.5, 0.8, 0.3, stoneU, mx + Math.cos(a) * 0.85, g + 0.4, mz + Math.sin(a) * 0.85, -a + Math.PI / 2); }
        const dk = new THREE.Mesh(new THREE.CircleGeometry(0.72, 14), dark); dk.rotation.x = -Math.PI / 2; dk.position.set(mx, g + 0.5, mz); L.add(dk);
        for (const s of [-1, 1]) box(L, 0.14, 1.9, 0.14, wood, mx + s * 1.0, g + 0.95, mz); const ax2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.1, 8), wood); ax2.rotation.z = Math.PI / 2; ax2.position.set(mx, g + 1.6, mz); L.add(ax2);
        solid.push({ ax: ox + mx, az: oz + mz, bx: ox + mx, bz: oz + mz, r: 1.1, k: 0, b }); m.done = true; }
      else if (m.t === 'pillar') {      // the oak trunk split along its length, overhead, propped at one end with a cart-shaft
        const wh2 = (b.walls.find((w) => w.outer) || { h: 3 }).h, beam = box(L, b.half[0] * 2 - 0.4, 0.55, 0.6, mat(woodTile(), 8, 1, 0xb09a7e), 0, wh2 - 0.4, mz);      /* sitting 108: paler oak, so Ossa's charcoal reads on it */ box(L, b.half[0] * 2 - 0.4, 0.04, 0.06, dark, 0, wh2 - 0.42, mz + 0.05); decal(L, sharp(beamDates()), Math.min(6, b.half[0] * 2 - 1), 0.36, mx - 0.6, wh2 - 0.36, mz + 0.306, 0);      /* Ossa Denn's charcoal: a stroke across the crack for each year since S.24 (sitting 108) */
        const sh2 = box(L, 0.12, wh2 - 0.6, 0.12, mat(woodTile(), 1, 3, 0x5e4c3c), mx + 2.2, (wh2 - 0.6) / 2, mz); sh2.rotation.z = 0.12; for (let i = 0; i < 8; i++) box(L, 0.1, 0.012, 0.02, dark, mx + 2.0, 0.9 + i * 0.16, mz + 0.07);      // charcoal marks with their dates, climbing
        solid.push({ ax: ox + mx + 2.2, az: oz + mz, bx: ox + mx + 2.2, bz: oz + mz, r: 0.25, k: 0, b }); m.done = true; }
      else if (m.t === 'anvil') { box(L, 0.5, 0.55, 0.5, wood, mx, g + 0.27, mz); box(L, 0.7, 0.22, 0.26, iron, mx, g + 0.66, mz); box(L, 0.24, 0.14, 0.2, iron, mx + 0.42, g + 0.7, mz);
        box(L, 1.2, 0.8, 1.0, stoneU, mx - 1.8, g + 0.4, mz - 0.6); const coal = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.6), new THREE.MeshLambertMaterial({ color: 0x2a1c14, emissive: 0x6a2406 })); coal.position.set(mx - 1.8, g + 0.84, mz - 0.6); L.add(coal);      // the forge
        const sh3 = b.outside && b.outside.find((a) => a.k === 'room' && !a.cells) || null; solid.push({ ax: ox + mx - 1.8, az: oz + mz - 0.6, bx: ox + mx, bz: oz + mz, r: 0.6, k: 0, b }); m.done = true; }
      else if (m.t === 'board' && /sign/i.test(m.label || '')) { const w2 = nearWay(ox + mx, oz + mz); let ux2 = ox + mx - w2.qx, uz2 = oz + mz - w2.qz; const l2 = Math.hypot(ux2, uz2) || 1; ux2 /= l2; uz2 /= l2;      // on its post at the road's edge, the arm out over the cross
        const px = w2.qx - ox + ux2 * (ROAD_W / 2 + 0.8), pz = w2.qz - oz + uz2 * (ROAD_W / 2 + 0.8), gp = groundAt(px, pz), ry = Math.atan2(-uz2, ux2);
        box(L, 0.24, 4.6, 0.24, wood, px, gp + 2.3, pz); const arm = box(L, 2.4, 0.16, 0.16, wood, px - ux2 * 1.1, gp + 4.3, pz - uz2 * 1.1, ry); const sgw = mat(woodTile(), 1, 1, 0x3b3631), sgp = new THREE.MeshLambertMaterial({ map: sharp(darnelSign()) }), sg = box(L, 1.0, 0.75, 0.06, [sgw, sgw, sgw, sgw, sgp, sgp], px - ux2 * 1.6, gp + 3.6, pz - uz2 * 1.6, ry + Math.PI / 2); sg.rotation.z = 0.06;      /* the yellow sheaf and the white horse, its head lost to the weather (sitting 108) */
        solid.push({ ax: ox + px, az: oz + pz, bx: ox + px, bz: oz + pz, r: 0.3, k: 0, b }); m.done = true; } }
    if (/chimney/i.test((b.fabric && b.fabric.outside) || '')) { const f = b.marks.find((m) => m.t === 'fire') || { at: [0, 0] }, [fx, fz] = f.at, wallX = Math.abs(b.half[0] - Math.abs(fx)) < Math.abs(b.half[1] - Math.abs(fz)), cxm = wallX ? Math.sign(fx || 1) * b.half[0] : fx, czm = wallX ? fz : Math.sign(fz || 1) * b.half[1], wh2 = (b.walls.find((w) => w.outer) || { h: 3 }).h;
      box(L0, 1.0, wh2 + 2.6, 1.0, stoneU, cxm, (wh2 + 2.6) / 2, czm); smokeAtH(b, cxm, czm, wh2 + 2.7); { const cr = sootCrown(1.0, 1.0); cr.position.set(cxm, wh2 + 2.6, czm); L0.add(cr); } }      /* the stack's head black with soot (sitting 116) */
    if (/moss/i.test((b.fabric && b.fabric.outside) || '') && b.roofMesh) b.roofMesh.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') { o.material = o.material.clone(); o.material.color.set(0x6a7a4a); } }); }      // a moss-thick roof
  if (b.plan === 'darnel-cross' && b.layers[0]) darnelRoom(b.layers[0], b);
  if (b.roof) for (const L of b.layers) L.traverse((o) => { if (!o.isMesh || o.geometry.attributes.wIn || !o.material || !o.material.map || !o.material.map.image || !o.material.map.image._stone) return; o.updateWorldMatrix(true, false); g.updateWorldMatrix(true, false); const p = g.worldToLocal(new THREE.Vector3().setFromMatrixPosition(o.matrixWorld)); if (Math.abs(p.x) < b.half[0] - 0.4 && Math.abs(p.z) < b.half[1] - 0.4) markInside(o, 0, 0, true); });      /* sitting 116: stone things inside a roofed house stay clean */ if (b.plan === 'bell-tender' && b.layers[0]) bellTender(b.layers[0], b);      /* sitting 110 */
  if (b.layers[0] && (b.areas || []).some((a) => a.room === 'causeway-7')) tollHouse(b.layers[0], b); if (b.plan === 'corpseway' && b.layers[0]) ebbeChapel(b.layers[0], b);      /* sitting 112 */
  for (const p of YARD_PROPS[b.yard] || []) { const L = b.layers[0], bell = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.6, 0.95, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0x5b4a2e, side: THREE.DoubleSide })); bell.position.set(p.at[0], 0.35, p.at[1]); bell.rotation.z = Math.PI / 2 - 0.15; bell.rotation.y = 0.6; L.add(bell); solid.push({ ax: ox + p.at[0], az: oz + p.at[1], bx: ox + p.at[0], bz: oz + p.at[1], r: 0.5, k: 0, b }); }
  // the door itself (the Watchhouse's lies face-down by the step; a church door stands open)
  if (b.main_door && isWH) { const d = b.main_door, s = Math.sign(d.at[0]), door = box(b.layers[0], 1.0, 0.09, 1.95, mat(woodTile(), 1, 2, 0x4e3f33), d.at[0] + s * 1.35, 0.05, d.at[1] - 2.3, 0.08); door.rotation.z = 0.03; }
  else if (b.main_door) { const d = b.main_door; box(b.layers[0], 0.08, b.door_h - 0.05, d.w * 0.95, mat(woodTile(), 1, 2, 0x4e3f33), d.at[0] + 0.55, b.door_h / 2, d.at[1] - d.w * 0.52, Math.PI / 2 * 0.85); }
  // water drawn in the plan, and the ash against every wall
  for (const a of b.areas.filter((x) => x.k === 'water' && x.rect)) { const [[ax, az], [cx, cz]] = a.rect; const m = new THREE.Mesh(new THREE.PlaneGeometry(cx - ax, cz - az), new THREE.MeshLambertMaterial({ color: 0x141b1e })); m.rotation.x = -Math.PI / 2; m.position.set((ax + cx) / 2, -0.06, (az + cz) / 2); b.layers[0].add(m); box(b.layers[0], cx - ax, 0.1, 0.08, new THREE.MeshLambertMaterial({ color: 0x2a2622 }), (ax + cx) / 2, -0.02, az); }
  const ashM = new THREE.MeshLambertMaterial({ color: 0x4f4d49 });
  for (const w of b.walls.filter((x) => x.outer && (x.floor || 0) === 0)) { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], Lw = Math.hypot(dx, dz), nx = dz / Lw, nz = -dx / Lw, mx = (w.a[0] + w.b[0]) / 2, mz = (w.a[1] + w.b[1]) / 2, out = Math.sign(nx * mx + nz * mz) || 1;
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 - 0.5 + Math.sin(i * 7.3) * 0.03, px = mx + dx * t + nx * out * (w.thick / 2 + 0.15), pz = mz + dz * t + nz * out * (w.thick / 2 + 0.15); if (b.doors.some((d) => d.outer && Math.hypot(d.at[0] - px, d.at[1] - pz) < Math.max(1.6, d.w))) continue; if (b.astride && Math.abs(pz) < 3.2) continue; const o = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), ashM); const along = Lw / 7 * (0.8 + (i * 37 % 10) / 25), across = 0.45 + (i * 13 % 7) / 25; o.scale.set(Math.abs(dx) > 0.1 ? along : across, 0.1 + (i % 3) * 0.05, Math.abs(dz) > 0.1 ? along : across); o.position.set(px, -0.06, pz); b.layers[0].add(o); } }
  if (isWH) {
    { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(118,114,108,0.55)'); gr.addColorStop(0.6, 'rgba(110,106,100,0.3)'); gr.addColorStop(1, 'rgba(110,106,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(b.main_door.at[0] - 2.8, 0.02, b.main_door.at[1]); b.layers[0].add(m); }
    { const [cx, cz] = WHERE['watchhouse-3']['the copper in the yard']; const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.5, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0x5c3a24, side: THREE.DoubleSide })); pot.position.set(cx + 0.9, 0.45, cz - 0.2); b.layers[0].add(pot); for (let i = 0; i < 3; i++) box(b.layers[0], 0.22, 0.2, 0.22, stoneM, cx + 0.9 + Math.cos(i * 2.1) * 0.34, 0.1, cz - 0.2 + Math.sin(i * 2.1) * 0.34); }
    buildYard(b, box, mat, stoneCv, wood, wool, dark); }
  // the people each room's sheet puts here, where the sheet says, once each
  const seen = new Set(); b.people = []; b.rooms = {};
  const ids = [...new Set([b.yard, b.room, ...b.areas.map((a) => a.room), b.water && b.water.room].filter(Boolean))];
  for (const room of ids) { const sh = zoneData.sheets.get(room); if (!sh) continue; b.rooms[room] = sh;
    for (const who of sh.who || []) { const name = who.who.split(/,| who | with /)[0].trim(); if (/^Edda\b/.test(name) || seen.has(name)) continue; const spots = WHERE[room] || {}, key = Object.keys(spots).find((k) => (who.where || '').toLowerCase().startsWith(k));
      let list = null; if (key) list = Array.isArray(spots[key][0]) ? spots[key] : [spots[key]];
      else { const ar = b.areas.find((a) => a.room === room && a.rect && !(a.floor > 0)); if (ar) { const [[x0, z0], [x1, z1]] = ar.rect, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = Math.max(0.3, (x1 - x0) / 2 - 0.9), rz = Math.max(0.3, (z1 - z0) / 2 - 0.9); const nx = (x1 - x0) <= (z1 - z0) ? rx * 0.45 : 0, nz = nx ? 0 : rz * 0.45; list = [[cx + nx, cz + nz], [cx - rx * 0.6, cz + rz * 0.5], [cx + rx * 0.6, cz - rz * 0.4], [cx - rx * 0.3, cz - rz * 0.6]]; } }      // a room with no hand-placed spots: its own floor, spread from the middle, the first a little off the ridge line so the roof's beam does not hide them (new)
      if (!list) continue; seen.add(name);
      const crowd = /\b(households|people|carriers|travellers|folk)\b/i.test(name), many = /two\b/i.test(name) ? 2 : crowd ? 3 : 1, kindOf = (h, i) => kindFor(name, i, h);      // a crowd is stood as three, as in the country (new); a person drawn as themselves where the game has them
      for (let i = 0; i < many; i++) { const [px, pz] = list[i % list.length]; let h = 0; for (const c of name + i) h = (h * 31 + c.charCodeAt(0)) >>> 0; const f = new Fig(kindOf(h, i), ox + px, oz + pz, px > 1 ? 1 : -1); f.speed = 0; if (/child/i.test(name)) f.small = 0.72; f.update(0); b.people.push({ fig: f, name, room, when: who.when }); } } }
}
// which of a building's rooms a point is in: the plan's own areas on the floor the party stands on, else the
// building's own room; near the water gate, the culvert; just outside, the yard
function roomAt(x, z) { const hs = houseAt(x, z); if (!hs) return null; const { b, lx, lz } = hs, inX = Math.abs(lx) < b.half[0] - 0.3, inZ = Math.abs(lz) < b.half[1] - 0.3;
  if (inX && inZ) { if (b.water && b.cur === 0 && Math.hypot(lx - b.water.at[0], lz - b.water.at[1]) < 1.8 && b.rooms[b.water.room]) return { b, id: b.water.room, inside: true };
    const a = b.areas.find((q) => q.room && q.rect && (q.floor || 0) === b.cur && b.rooms[q.room] && lx >= q.rect[0][0] && lx <= q.rect[1][0] && lz >= q.rect[0][1] && lz <= q.rect[1][1]); return { b, id: a ? a.room : b.room, inside: true }; }
  return hs.d < 7 ? { b, id: b.yard || null, inside: false } : null; }
// the stair: up or down a floor, the party with you
function climb(dir) { if (underClimb(dir)) return true; if (bankClimb(dir)) return true; if (siteClimb(dir)) return true; const lead = party[0], hs = houseAt(lead.pos.x, lead.pos.z); if (!hs || !hs.b.stair || hs.d > 0) return false; const b = hs.b, [sx, sz] = b.stair;
  if (Math.hypot(hs.lx - sx, hs.lz - sz) > 2.6) { say('The stair is in the north-west corner.'); return false; }
  const to = b.cur + dir; if (to < 0 || to >= b.floors) { say(dir > 0 ? 'The stair ends here.' : 'This is the ground floor.'); return false; }
  b.cur = to; const px = b.at[0] + sx + 1.35, pz = b.at[1] + sz + 1.2; party.forEach((f, i) => { f.pos.set(px + (i % 2) * 0.7, 0, pz + i * 0.55); f.to = null; f.update(0); }); trail.length = 0; route = null; camAt.set(px, 0, pz);
  say((b.floor_names && b.floor_names[to]) || `Floor ${to}`); state.room = null; return true; }


// ---- what hunts. A kind stands in the country only once it is drawn (docs/PRODUCTION.md): so far the Greymaw.
// Where: every place whose sheet says Greymaw hunt there (not where it says they will not come). How many: a pack is
// four, the lore's least; otherwise two (new). When: only in the weathers the bestiary's table puts them out (Ashfall
// on the roads, Miasma fog closing in by smell, Hoarfrost hunting by moon); the table says nothing of them in sleet,
// the squall or the Calm, and there they are not drawn (new). How: testers, they circle and close on the slowest; a
// fire or a wall at the party's back holds them off; they will not cross deep water; most packs break off if one is
// badly hurt (all the lore's, bestiary.md).
const DRAWN = { greymaw: /greymaw/i, goblin: /goblin/i }, OUT = { greymaw: ['ashfall', 'miasma', 'hoarfrost'], goblin: ['ashfall'] };      // (the peat-boar is drawn only with the clock running: boarStep)      // the bestiary's weather table: Greymaw on the roads in ashfall, close in by smell in miasma, hunt by moon in hoarfrost; goblins hunt by ash-light and go to ground in sleet
const SEEN = { greymaw: 'Greymaw. They pace you, out past the light.', goblin: 'Goblins. They keep out of reach and wait for a turned back.', boar: 'Peat-boar, rooting in the wet ground. Shy, until they are cornered.' };
const cutaways = [];      // tall things cut down to a stump while they stand between the camera and the party (the kilns)
const packs = []; let rules = null, slice = null, levels = null, fight = null, mode = 'walk', litFires = [], coldFires = [];
const areaMid = (a) => a.rect ? [(a.rect[0][0] + a.rect[1][0]) / 2, (a.rect[0][1] + a.rect[1][1]) / 2] : a.circle ? [a.circle[0], a.circle[1]] : a.poly ? [a.poly.reduce((v, q) => v + q[0], 0) / a.poly.length, a.poly.reduce((v, q) => v + q[1], 0) / a.poly.length] : [0, 0];
// how many a sheet's hunts line names: its own words where it gives a number ("a dozen or so", "a pair", "five", "a goblin",
// "alone"); a swarm 5 and a pack 4 by the older rule; otherwise two (new)
const huntCount = (what) => { const w = (what || '').toLowerCase(), nums = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
  if (/\ba dozen\b/.test(w)) return 12; if (/\ba pair\b/.test(w)) return 2; for (const [k, v] of Object.entries(nums)) if (new RegExp('\\b' + k + '\\b').test(w)) return v;
  if (/\balone\b/.test(w) || /^(a|an|one)\s+[a-z-]+$/.test(w.trim())) return 1; return /\bswarm\b/.test(w) ? 5 : /\bpack\b/.test(w) ? 4 : 2; };
function setHunters(zoneData) {
  const kinds = { greymaw: rules && [...rules.kinds.values()].find((k) => k.name === 'Greymaw'), goblin: rules && [...rules.kinds.values()].find((k) => k.name === 'Goblin'), boar: rules && [...rules.kinds.values()].find((k) => k.name === 'Peat-boar') };
  let id = 0;
  // every sheet that says what hunts there: a zone place at its own position; a room at the place its plan stands for
  const landRoom = (sh) => { for (const L of lands) { if (L.below && L.below.areas.some((q) => q.room === sh.id)) return { below: true }; const ar = L.areas.find((q) => q.room === sh.id); if (ar) { const c = areaMid(ar); return { at: [L.at[0] + c[0], L.at[1] + c[1]], n: 7, id: L.place, land: L }; } } return null; };
  const where = (sh) => { if (sh.cell) return { at: sh.cell, n: sh.n || 1, id: sh.id }; const lr = landRoom(sh); if (lr) return lr.below ? null : lr; const b = houses.find((h) => h.rooms && h.rooms[sh.id]); if (b) return { at: b.at, n: 7, id: b.place, b }; let p = R.places.find((q) => q.into && q.into.to === sh.id); if (!p && sh.plan) { const one = R.places.filter((q) => q.into && q.into.plan === sh.plan); if (one.length === 1) p = one[0]; } return p ? { at: p.at, n: p.n, id: p.id } : null; };      // or the one place its plan stands for      // a room: its own building, else the place whose way leads into it
  for (const sh of zoneData.sheets.values()) for (const [kname, re] of Object.entries(clock.hour != null ? { ...DRAWN, boar: /peat-boar/i } : DRAWN)) {
    const h = (sh.hunts || []).find((x) => re.test(x.what || '') && !/^nothing/i.test(x.what || '') && !/salt is broken/i.test(x.note || '')); if (!h || !kinds[kname]) continue;
    const lb = kname === 'goblin' && under && under.nests && lands.some((L) => L.below && L.below.room === sh.id);
    if (lb) { if (packs.some((q) => q.below)) continue; const home = under.nests[0], n = huntCount(h.what), kind = kinds[kname], dogs = [];      // below the town, in the drains: at the nest the drains' sheet marks; seen only below
      for (let i = 0; i < n; i++) { const f = new Fig(kname, home[0] + (i - n / 2) * 1.2, home[1], i % 2 ? 1 : -1); f.speed = 3.4; f.mesh.visible = f.shadow.visible = false; BANK_KEEP.add(f.mesh); BANK_KEEP.add(f.shadow); dogs.push({ fig: f, data: { ...goblinData('h' + id++) }, gone: false }); }
      packs.push({ place: sh.id, kind: kname, kindName: kind.name, what: h.what, when: h.when || '', home, dogs, counter: kind.counter, state: 'rest', t: 0, spent: false, below: true }); continue; }
    const w = where(sh); if (!w || packs.some((q) => q.place === w.id && q.kind === kname)) continue;
    const kind = kinds[kname], m = /\+(\d+), (\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/.exec(kind.block.attacks), dmg = kname === 'goblin' ? [1, 4, 2] : [+m[2], +m[3], (m[4] === '-' ? -1 : 1) * (+m[5] || 0)];
    const n = huntCount(h.what), rnd = makeRng(w.n * 7919 + 3 + (kname === 'goblin' ? 17 : 0)), dogs = [];
    let home = null;
    if (w.b) home = [w.b.at[0], w.b.at[1] + w.b.half[1] + 2.5];      // a nest inside a building: they come out by its wall
    if (w.land) home = w.at;      // in a country plan, at the room its sheet is for (the spillway, the gallery's north mouth)
    for (let a = 0; a < 60 && !home; a++) { const ang = rnd() * 6.283, r = 10 + rnd() * 10, x = w.at[0] + Math.cos(ang) * r, z = w.at[1] + Math.sin(ang) * r; if (height(x, z) > WATER_Y + 0.25 && !blocked(x, z) && nearWay(x, z).d > 3) home = [x, z]; }
    if (!home) continue;
    for (let i = 0; i < n; i++) { const f = new Fig(kname, home[0] + Math.cos(i * 2.2) * 1.6, home[1] + Math.sin(i * 2.2) * 1.2, i % 2 ? 1 : -1); f.speed = kname === 'goblin' ? 3.4 : kname === 'boar' ? 3.2 : 3.0; f.update(0);
      const data = kname === 'goblin' ? { ...goblinData('h' + id++) } : { id: 'g' + id++, name: kind.name, kind: 'beast', kindName: kind.name, size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: +m[1], dmg, chop: dmg, blow: kname === 'boar' ? 'Tusk' : 'Bite', breaks: true, challenge: kind.block.challenge };
      dogs.push({ fig: f, data, gone: false }); }
    packs.push({ place: w.id, kind: kname, kindName: kind.name, what: h.what, when: h.when || '', home, dogs, counter: kind.counter, state: 'rest', t: 0, spent: false }); }
  state.packs = packs.length; state.dogs = packs.reduce((n, q) => n + q.dogs.length, 0); state.packKinds = packs.map((q) => q.kind + '@' + q.place);
  setTrolls(zoneData); setOgre(zoneData); setGraven(zoneData); setCrawler(); setOrks(zoneData); setRooks(zoneData, where); setCowls(); setSinks(); setClaps(zoneData); setSlabs(zoneData, where); setPike(zoneData);
  if (R.zone === 'z2' && storyHas('W16')) foldWall(lands.find((l) => l.plan === 'saint-veys-fold'), 1);      // W16: the court walled in front of the packed door
}
// ---- the Blind Quarry-Troll (lore/bestiary.md). One to a country plan whose sheets name it, on the ground its sheets
// give (at rest on its shelf). It hunts by sound alone: a walk carries 6 m, a run 14 m (the Godot build's reaches); the
// Dead Calm carries sound 1.6 times, hoarfrost 1.25; in a cinder-squall it hears nothing and rests. Heard, it lumbers
// to where the noise was (2.2 to 3.2 m/s) and brings both fists down on that spot. Stand still and it cannot find you,
// even at arm's length. It remembers a sound about six seconds, then forgets and goes home. All the lore's; how far
// it hears through the stone, and that only the lead's steps are counted, are new and by rule.
// It places a sound worse the farther it is: about a third of the way off, in some direction (new).
const trolls = [];
// ---- the Blackfen Ogre (lore/bestiary.md): one to its feeding ground, a trampled clearing ringed by its bone heap, with the iron it
// hoards (pots, kettle hats, buckles, chain). Z1's lower slope is its ground; the half-eaten kill nearby is its sign, so the two sheets
// are the one beast. Its sight is poor (it sees movement, not detail), its hearing fair, its smell acute: it finds a cooking fire or a
// wound from far downwind, though not in still fog. Noticed, it comes, and while you are in its line it charges head-down every few
// seconds, 8.5 m/s over 5 to 11 m, and cannot steer; sidestep and let it hit stone, and it crashes and reels about two seconds. It
// chases about twenty metres before giving up, never follows into a doorway, and is never killed here: the Z1 book's counter is "Do not
// kill it" (new: the distances it smells, sees and hears at, the four seconds between charges, the heap's size, and that a fight with it
// ends with it breaking off at its last strength)
const ogres = [];
// The gravenback (O41; the first figure baked in the Godot workshop, tools/bake): it ranges out of the quarry at z2-51, a kill-thief that
// takes what the troll leaves. For now it ranges and keeps its distance: it walks a slow round of six points 10 to 16 m about its place,
// stops at each, and when the company comes within 15 m it stands ready and faces them, and backs off to keep 9 m between (new: the round,
// the distances). Its fight, on the lore's numbers and its rules for giving ground (lore/rooks-stair-quarry-supplement.md), comes next.
let graven = null;
function setGraven(zoneData) { graven = null; const sh = [...zoneData.sheets.values()].find((q) => q.cell && (q.hunts || []).some((h) => /gravenback/i.test(h.what || ''))); if (!sh) return;
  const f0 = sheet('gravenback'); if (!f0 || !f0.baked) return;
  const rnd = makeRng((sh.n || 1) * 733 + 9), pts = []; for (let i = 0; i < 6; i++) { for (let a = 0; a < 20; a++) { const ang = (i + rnd() * 0.6) / 6 * 6.283, r = 10 + rnd() * 6, x = sh.cell[0] + Math.cos(ang) * r, z = sh.cell[1] + Math.sin(ang) * r; if (!blocked(x, z) && height(x, z) > WATER_Y + 0.25) { pts.push([x, z]); break; } } } if (pts.length < 3) return;
  const f = new Fig('gravenback', pts[0][0], pts[0][1], 1); f.speed = 1.3; f.update(0); f.shadow.scale.set(3.0, 1.2, 1);
  graven = { f, pts, k: 1, wait: 0, home: sh.cell, place: sh.id }; state.graven = { place: sh.id, round: pts.length }; }
function gravenStep(dt) { const G = graven; if (!G) return; const f = G.f, lead = party[0], d = Math.hypot(lead.pos.x - f.pos.x, lead.pos.z - f.pos.z);
  if (G.pk && !G.pk.spent) return;      // in its fight
  if (G.pk && G.pk.spent && !G.done) { G.done = true; const d0 = G.pk.dogs[0]; if (d0.down && !d0.fled) { G.dead = true; f.play('fall', 0.9, true); } else { G.gone = 40; } state.graven.state = G.dead ? 'dead' : 'gone'; }
  if (G.dead) { f.update(dt); return; } if (G.gone) { G.gone -= dt; f.update(dt, 2.4); if (G.gone <= 0 || !f.to) { G.gone = 0; G.wait = 30; } return; }      // withdrawn: it keeps away a while, then ranges again, wary as before
  if (mode === 'walk' && d < W_GRAVEN.close && !G.pk && !story.run) { gravenFight(G); return; }
  if (mode === 'walk' && d < 15) { f.ready = true; f.face = lead.pos.x > f.pos.x ? 1 : -1; if (d < 9) { const ux = (f.pos.x - lead.pos.x) / (d || 1), uz = (f.pos.z - lead.pos.z) / (d || 1), x = f.pos.x + ux * 2, z = f.pos.z + uz * 2; f.to = blocked(x, z) ? null : new THREE.Vector3(x, 0, z); } else f.to = null; f.update(dt, 1.0); if (f.to) f.face = lead.pos.x > f.pos.x ? 1 : -1; state.graven.state = 'wary'; return; }
  f.ready = false; if (G.wait > 0) { G.wait -= dt; f.update(dt); return; } const q = G.pts[G.k]; if (Math.hypot(q[0] - f.pos.x, q[1] - f.pos.z) < 0.6) { G.k = (G.k + 1) % G.pts.length; G.wait = 2 + (G.k % 3); f.to = null; f.update(dt); return; }
  f.to = new THREE.Vector3(q[0], 0, q[1]); f.update(dt); state.graven.state = 'ranging'; }
// the gravenback's fight (O41: the lore's numbers on an SRD 5.1 footing, kinds.json; lore/rooks-stair-quarry-supplement.md):
// pressed within 5 m (new) it stands and fights rather than give up its ground, and it withdraws by the lore's own rules. Once
// withdrawn it keeps away and comes back to its round later (new: 30 s); it is never pressed into a second fight the same visit.
const W_GRAVEN = { close: 5 };
function gravenFight(G) { const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Gravenback'); if (!kind) return;
  const m = /\+(\d+), (\d+)d(\d+)\s*\+\s*(\d+)/.exec(kind.block.attacks), dmg = m ? [+m[2], +m[3], +m[4]] : [2, 8, 4];
  const data = { id: 'gv0', name: 'Gravenback', kind: 'beast', kindName: kind.name, size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: m ? +m[1] : 8, dmg, chop: dmg, blow: 'Bite', breaks: false, challenge: kind.block.challenge, withdraw: kind.withdraws || { controlled_at: 55, escape_at: 27, gives_ground_after: 22 } };
  G.pk = { place: G.place, kind: 'gravenback', kindName: kind.name, what: 'a gravenback', when: 'always', home: G.home, dogs: [{ fig: G.f, data, gone: false }], counter: kind.counter, state: 'rest', t: 0, spent: false };
  say('It will not give up this ground. It turns side-on, the plates of its back lifting.'); G.f.to = null; startFight(G.pk); }
function setOgre(zoneData) { ogres.length = 0;
  const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Blackfen Ogre'); if (!kind) return;
  const sh = [...zoneData.sheets.values()].find((q) => q.cell && (q.hunts || []).some((h) => /\ban ogre, alone\b/i.test(h.what || ''))); if (!sh) return;
  const rnd = makeRng((sh.n || 1) * 4111 + 3); let home = null; for (let a = 0; a < 80 && !home; a++) { const ang = rnd() * 6.283, r = 10 + rnd() * 12, x = sh.cell[0] + Math.cos(ang) * r, z = sh.cell[1] + Math.sin(ang) * r; if (height(x, z) > WATER_Y + 0.25 && !blocked(x, z) && nearWay(x, z).d > 14) home = [x, z]; } if (!home) return;
  // the feeding ground: trampled earth, the heap of bones in a ring, and the hoard of iron in it
  { const G = new THREE.Group(); root.add(G); let q = 77; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, bone = new THREE.MeshLambertMaterial({ color: 0xcfc6b2 }), iron = new THREE.MeshLambertMaterial({ color: 0x3a3836 }), rust = new THREE.MeshLambertMaterial({ color: 0x5a3a26 });
    const tr = new THREE.Mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshLambertMaterial({ color: 0x4a4036, transparent: true, opacity: 0.55, depthWrite: false })); tr.rotation.x = -Math.PI / 2; tr.position.set(home[0], height(...home) + 0.03, home[1]); G.add(tr);
    for (let i = 0; i < 160; i++) { const a = r() * 6.283, d = 6.5 + r() * 2.6, x = home[0] + Math.cos(a) * d, z = home[1] + Math.sin(a) * d, l = 0.3 + r() * 0.8, b = new THREE.Mesh(new THREE.BoxGeometry(l, 0.07, 0.08), bone); b.position.set(x, height(x, z) + 0.04 + r() * 0.06, z); b.rotation.set(r() * 0.15, r() * 3, r() * 0.15); G.add(b); }
    for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = 6.8 + r() * 1.8, x = home[0] + Math.cos(a) * d, z = home[1] + Math.sin(a) * d, y = height(x, z); const k = i % 3;
      if (k === 0) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 10), iron); pot.position.set(x, y + 0.2, z); pot.rotation.z = r() * 1.4; G.add(pot); }      // a cooking pot
      else if (k === 1) { const hat = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), rust); hat.position.set(x, y + 0.12, z); hat.rotation.x = r() * 2; G.add(hat); const br = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 4, 14), rust); br.rotation.x = Math.PI / 2; br.position.set(x, y + 0.12, z); G.add(br); }      // a kettle hat
      else for (let j = 0; j < 7; j++) { const ln = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 3, 8), rust); ln.position.set(x + j * 0.1, y + 0.06, z + Math.sin(j) * 0.05); ln.rotation.set(Math.PI / 2 * (j % 2), 0, 0); G.add(ln); } } }      // chain
  const f = new Fig('ogre', home[0], home[1], -1); f.speed = 1.6; f.big = 1.5; f.shadow.scale.set(2.6, 1.3, 1); f.update(0);
  const m = /\+(\d+), (\d+)d(\d+)\s*\+\s*(\d+)/.exec(kind.block.attacks), dmg = m ? [+m[2], +m[3], +m[4]] : [2, 8, 4];
  const data = { id: 'og0', name: 'Blackfen Ogre', kind: 'beast', kindName: kind.name, size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: m ? +m[1] : 6, dmg, chop: dmg, blow: 'The limb', breaks: false, challenge: kind.block.challenge,
    noKill: true, rage: true, leaves: 'It breaks off, and goes back up the slope to its heap.' };
  ogres.push({ place: sh.id, kind: 'ogre', kindName: kind.name, home, dogs: [{ fig: f, data, gone: false }], counter: kind.counter, state: 'rest', t: 0, cd: 0, spent: false, told: false });
  state.ogres = ogres.map((o) => o.place); }
function ogreStep(dt) { const lead = party[0];
  for (const og of ogres) { const d = og.dogs[0], f = d.fig; f.mesh.visible = f.shadow.visible = !(story.run && !og.beat);
    if (mode !== 'walk' || story.run) { if (mode !== 'fight' || !fight || fight.pack !== og) f.update(dt); continue; }
    const dx = lead.pos.x - f.pos.x, dz = lead.pos.z - f.pos.z, dist = Math.hypot(dx, dz), moving = !!(lead.to || keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright);
    const fog = wx && wx.id === 'miasma', fire = !fog && litFires.some((q) => Math.hypot(q[0] - og.home[0], q[1] - og.home[1]) < 120), wound = !fog && (story.wounds || []).length > 0 && dist < 60;
    const notices = (moving && dist < 30) || (keys.shift && dist < 25) || fire || wound;
    if (og.spent || state.indoors) { if (og.state !== 'rest') { og.state = 'home'; } }
    if (og.state === 'rest' && !og.spent && notices) { og.state = 'come'; og.from = [f.pos.x, f.pos.z]; og.cd = 1.5; if (!og.told) { og.told = true; say('Snapped saplings at shoulder height. Something big turns its whole body toward you.'); } }
    if (og.state === 'come' || og.state === 'charge' || og.state === 'reel') { const far = Math.hypot(f.pos.x - og.from[0], f.pos.z - og.from[1]);
      if (og.state !== 'charge' && (far > 20 || state.indoors)) { og.state = 'home'; say('It gives up, and turns back to its ground.'); } }
    if (og.state === 'come') { og.cd -= dt; f.ready = true; f.face = Math.sign(dx) || f.face; f.to = new THREE.Vector3(lead.pos.x, 0, lead.pos.z); f.update(dt, 1.6);
      if (og.cd <= 0 && dist >= 5 && dist <= 11) { og.state = 'charge'; og.cd = 4; og.dir = [dx / dist, dz / dist]; og.run = 0; og.len = Math.min(11, dist + 3); say('It charges, head down.'); } }
    else if (og.state === 'charge') { const step = 8.5 * dt, nx = f.pos.x + og.dir[0] * step, nz = f.pos.z + og.dir[1] * step;
      if (blocked(nx, nz) || clearance(nx, nz) < 0.5) { og.state = 'reel'; og.t = 2; say('It hits the stone and reels.'); }
      else { f.pos.x = nx; f.pos.z = nz; f.to = null; og.run += step; f.update(dt, 0); if (party.some((p) => !p.away && Math.hypot(p.pos.x - f.pos.x, p.pos.z - f.pos.z) < 1.6)) { og.state = 'fight'; startFight(og); continue; } if (og.run >= og.len) og.state = 'come'; } }
    else if (og.state === 'reel') { og.t -= dt; f.ready = false; f.update(dt); if (og.t <= 0) og.state = 'come'; }
    else if (og.state === 'home') { f.ready = false; f.to = new THREE.Vector3(og.home[0], 0, og.home[1]); f.update(dt, 1.4); if (Math.hypot(f.pos.x - og.home[0], f.pos.z - og.home[1]) < 1) og.state = og.spent ? 'spent' : 'rest'; }
    else { f.ready = false; f.update(dt); } }
  state.ogreState = ogres.map((o) => o.state); }
function setTrolls(zoneData) {
  const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Blind Quarry-Troll'); if (!kind) return;
  for (const L of lands) { const shs = [...zoneData.sheets.values()].filter((q) => q.plan === L.plan && (q.hunts || []).some((h) => /quarry-troll/i.test(h.what || '')));
    if (!shs.length) continue; const tw = (q) => q.hunts.find((h) => /quarry-troll/i.test(h.what)).what, sh = shs.find((q) => /at rest|on its shelf/i.test(tw(q))) || shs[0], ar = L.areas.find((q) => q.room === sh.id); if (!ar) continue;
    const c = areaMid(ar), home = [L.at[0] + c[0], L.at[1] + c[1]], f = new Fig('troll', home[0], home[1], -1); f.speed = 2.7; f.big = 1.3; f.shadow.scale.set(2.2, 1.2, 1); f.update(0);      // drawn at 2 m hunched on its sheet, shown at the lore's 2.6
    const m = /two claws \+(\d+), (\d+)d(\d+)\s*\+\s*(\d+)/.exec(kind.block.attacks), dmg = m ? [+m[2], +m[3], +m[4]] : [2, 6, 4];
    const data = { id: 't' + trolls.length, name: 'Blind Quarry-Troll', kind: 'beast', kindName: 'Blind Quarry-Troll', size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: m ? +m[1] : 7, dmg, chop: dmg, blow: 'Both fists', breaks: false, challenge: kind.block.challenge };
    trolls.push({ place: L.place, plan: L.plan, kind: 'troll', kindName: kind.name, home, dogs: [{ fig: f, data, gone: false }], counter: kind.counter, state: 'rest', spot: null, heard: -99, t: 0, spent: false, told: false }); }
  // a zone place whose own sheet names a quarry-troll, with no country plan: one troll at rest near the place, off the way (Z1's
  // Quarry-troll ground and the high ground; new: where near the place it rests)
  for (const sh of zoneData.sheets.values()) { if (!sh.cell || !(sh.hunts || []).some((h) => /quarry-troll/i.test(h.what || ''))) continue; if (trolls.some((t) => t.place === sh.id)) continue;
    const rnd = makeRng((sh.n || 1) * 6151 + 7); let home = null; for (let a = 0; a < 80 && !home; a++) { const ang = rnd() * 6.283, r = 12 + rnd() * 14, x = sh.cell[0] + Math.cos(ang) * r, z = sh.cell[1] + Math.sin(ang) * r; if (height(x, z) > WATER_Y + 0.25 && !blocked(x, z) && nearWay(x, z).d > 6) home = [x, z]; } if (!home) continue;
    const f = new Fig('troll', home[0], home[1], -1); f.speed = 2.7; f.big = 1.3; f.shadow.scale.set(2.2, 1.2, 1); f.update(0);
    const m = /two claws \+(\d+), (\d+)d(\d+)\s*\+\s*(\d+)/.exec(kind.block.attacks), dmg = m ? [+m[2], +m[3], +m[4]] : [2, 6, 4];
    const data = { id: 't' + trolls.length, name: 'Blind Quarry-Troll', kind: 'beast', kindName: 'Blind Quarry-Troll', size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: m ? +m[1] : 7, dmg, chop: dmg, blow: 'Both fists', breaks: false, challenge: kind.block.challenge };
    trolls.push({ place: sh.id, plan: sh.id, kind: 'troll', kindName: kind.name, home, dogs: [{ fig: f, data, gone: false }], counter: kind.counter, state: 'rest', spot: null, heard: -99, t: 0, spent: false, told: false }); }
  state.trolls = trolls.map((q) => q.plan);
}
// ---- the Roofed Mile animal, the gallery-crawler (lore/bestiary.md): "a single authored encounter at the Roofed Mile
// anchor, not a spawn type: an ambush from above, lime and fire as the counters". It waits in the roof-space over a
// crack in the vault and drops on whoever passes beneath; it sidles rather than rush; thrown lime blinds it and it backs
// off home coughing and climbs back up; a lit light held toward it keeps it off (the fight's acts). Which crack it waits
// over (the gap above the man beyond the fifth pier, past the handcart), the dust that falls first, and how far it drops beside the
// lead are new and by rule.
let crawler = null;
const FEARS = { 'The Roofed Mile animal': ['lime', 'light'] };      // the bestiary's "What we know": lime drove it back coughing; fire made it cry out and withdraw
function setCrawler() {
  crawler = null; if (!gal || !gal.atFn || !gal.cracks.length) return; const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'The Roofed Mile animal'); if (!kind) return;
  const sD = gal.L - GALLERY.bay * 4.4, [x, z] = gal.atFn(sD, 3.6);      // it waits where the gallery's roof meets the hillside (its habitat in the bestiary), over the man beyond the fifth pier, past the handcart (new)
  const f = new Fig('crawler', x, z, -1); f.speed = 2.0; f.lift = 5.8; f.update(0); f.mesh.visible = f.shadow.visible = false;
  const m = /claws \+(\d+), (\d+)d(\d+)\s*\+\s*(\d+)/.exec(kind.block.attacks), dmg = m ? [+m[2], +m[3], +m[4]] : [2, 6, 4];
  const data = { id: 'cr', name: 'The gallery-crawler', kind: 'beast', kindName: kind.name, size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: m ? +m[1] : 5, dmg, chop: dmg, blow: 'Forelegs and bite', breaks: false, challenge: kind.block.challenge, fears: FEARS[kind.name] };
  crawler = { place: 'roofed-mile', kind: 'crawler', kindName: 'The gallery-crawler', sD, home: [x, z], dogs: [{ fig: f, data, gone: false }], counter: kind.counter + ' Or a light held at it.', state: 'wait', t: 0, spent: false, told: false };
  state.crawler = { s: Math.round(sD), state: 'wait' };
}
// ---- what the hour brings (new, sitting 69). The area sheets' "when" lines say who is about at which part of the
// day; with the clock running (?hour) the game keeps to them. People whose line names a part of the day stand only
// then. Hunters with such a line hunt only then, as well as in their weathers. Three new kinds, by their sheets:
// lych-rooks by day at the Carriers' Pit (a sign: the flock on the ground, all facing one way), peat-boar at dawn
// and dusk at the Low Barrow and Moss Hythe (a fight, if the party corners them at their wallow), and the fluecowl
// at a hearth that is left after dark (a sign, with its counters). Fires are a state the game knows: lit or cold,
// kept or left.
const hourFor = (pk) => clock.hour == null || whenHolds(pk.when, clock.part || dayPart(clock.hour));
const PERSON_KIND = [[/Edrin/, 'folk-edrin'], [/Ossa Denn/, 'folk-ossa'], [/Sabeth Rill/, 'folk-sabeth'], [/Coll Hathe/, 'folk-coll'], [/^Reuben\b/, 'folk-reuben'], [/^Luke\b/, 'folk-luke'], [/Sella Morn/, 'folk-sella'], [/Bren Tal/, 'folk-bren'], [/Oren Vale/, 'folk-oren']];      // people the lore gives a look to, drawn as themselves (art.js FOLKS)
const kindFor = (nm, i, h) => { if (!NO3D && i === 0) { const pk = personByName(nm); if (pk) return 'person-' + pk; } for (const [re, k] of PERSON_KIND) if (re.test(nm)) return k; if (/hired escorts/.test(nm) && i === 0) return 'folk-desk'; return 'folk-' + 'abcd'[h % 4]; };      // the first of Brother Coll's escorts carries his travelling desk
const NUMS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
const KIN = ['Hesh Split-Lip', 'Sere', 'Kett', 'Brik', 'Iss', 'Moth'], KIN_KIND = { 'Hesh Split-Lip': 'folk-hesh', Sere: 'folk-sere', Kett: 'folk-kett', Brik: 'folk-brik', Iss: 'folk-iss', Moth: 'folk-moth' };
const storyHas = (id) => { try { const s = JSON.parse(localStorage.getItem('long-account-story-1') || 'null'); return !!(s && (s.done || []).includes(id)); } catch (e) { return false; } };
const allPeople = () => [...state.places.flatMap((p) => p.people || []), ...houses.flatMap((b) => b.people || [])];
function onPart(part) {
  for (const q of allPeople()) if (q.when && /\b(dawn|day|dusk|night)\b/i.test(q.when)) { const on = whenHolds(q.when, part); q.fig.mesh.visible = q.fig.shadow.visible = on; q.off = !on; }
  if (part !== 'night') for (const c of cowls) { c.chained = false; c.salted = false; }      // a new day: the chain comes down with the morning's fire, the salt is spent
  state.peopleOff = allPeople().filter((q) => q.off).map((q) => q.name);
}
// the lych-rooks: a flock on the ground near the dead, walking more than flying, all facing one way. Close on them and
// they get up, beat off a little way and settle again. Where rooks walk behind, Greymaw are behind the rooks (the lore).
const flocks = [];
function setRooks(zoneData, where) {
  if (clock.hour == null) return;
  for (const sh of zoneData.sheets.values()) { const h = (sh.hunts || []).find((x) => /lych-rook/i.test(x.what || '')); if (!h) continue; const w = where(sh); if (!w || flocks.some((q) => q.place === w.id)) continue;
    const rnd = makeRng(w.n * 131 + 7), birds = [], face = rnd() < 0.5 ? 1 : -1;
    for (let a = 0; a < 200 && birds.length < 24; a++) { const ang = rnd() * 6.283, r = 4 + rnd() * 11, x = w.at[0] + Math.cos(ang) * r, z = w.at[1] + Math.sin(ang) * r * 0.7; if (!dry(x, z) || blocked(x, z) || nearWay(x, z).d < ROAD_W / 2 + 0.8) continue;
      const f = new Fig('rook', x, z, face); f.speed = 6; f.t = rnd() * 5; f.shadow.scale.set(0.26, 0.15, 1); f.update(0); birds.push({ f, home: [x, z], lift: 0 }); }
    flocks.push({ place: w.id, when: h.when, birds, state: 'ground', t: 0, said: false }); }
  state.flocks = flocks.map((q) => q.place + ':' + q.birds.length);
}
function rookStep(dt) {
  const lead = party[0];
  for (const fl of flocks) { const on = hourFor(fl); for (const b of fl.birds) b.f.mesh.visible = b.f.shadow.visible = on; if (!on) continue;
    const near = Math.min(...fl.birds.map((b) => Math.hypot(b.f.pos.x - lead.pos.x, b.f.pos.z - lead.pos.z)));
    if (near < 26 && !fl.said) { fl.said = true; say('Lych-rooks on the ground, all facing one way. Where rooks walk behind, Greymaw are behind the rooks.'); }
    if (fl.state === 'ground' && near < 5.5 && mode === 'walk') { fl.state = 'up'; fl.t = 0; for (const b of fl.birds) { const ax = b.f.pos.x - lead.pos.x, az = b.f.pos.z - lead.pos.z, L = Math.hypot(ax, az) || 1; let tx = b.f.pos.x + ax / L * 14, tz = b.f.pos.z + az / L * 10; if (!dry(tx, tz)) { tx = b.home[0]; tz = b.home[1]; } b.to = [tx, tz]; b.from = [b.f.pos.x, b.f.pos.z]; } }
    fl.t += dt;
    for (const [i, b] of fl.birds.entries()) { const f = b.f;
      if (fl.state === 'up') { const k = Math.min(1, Math.max(0, (fl.t - i * 0.04) / 2.6)); f.pos.x = b.from[0] + (b.to[0] - b.from[0]) * k; f.pos.z = b.from[1] + (b.to[1] - b.from[1]) * k; f.lift = Math.sin(k * Math.PI) * (2.2 + (i % 5) * 0.4); f.face = Math.sign(b.to[0] - b.from[0]) || f.face; if (!f.anim && k < 1) f.play('attack', 0.42); f.shadow.material.opacity = 0.4 - f.lift * 0.1; }
      f.update(dt); }
    if (fl.state === 'up' && fl.t > 3.8) { fl.state = 'ground'; const face = fl.birds[0].f.face; for (const b of fl.birds) { b.f.lift = 0; b.f.anim = null; b.f.face = face; b.home = [b.f.pos.x, b.f.pos.z]; b.f.shadow.material.opacity = 0.4; } }      // down again, and again all one way
  }
}
// the fluecowl: where a room's sheet has one "when the fire is left", it comes down that house's flue after dark if
// nobody sits up with the fire (the party, within a few paces of it). The fire burns low and blue under it and gives
// no heat. Its counters, from the sheet: a pot-hook chain hung in the flue keeps it out for the night; salt on the
// fire drives it off, fast. It does not know the room has people in it. Who sits up at a house that has no keeper
// named is not written: the game takes it that nobody does (new, for ruling).
const cowls = [];
function setCowls() {
  if (clock.hour == null) return; root.updateMatrixWorld(true);
  for (const b of houses) { const hunted = Object.values(b.rooms || {}).some((sh) => (sh.hunts || []).some((h) => /fluecowl/i.test(h.what || '') && /fire is left/i.test(h.when || ''))); if (!hunted) continue;
    const q = (b.lights || []).find((x) => x.fire); if (!q) continue; const at = new THREE.Vector3(); q.fire.getWorldPosition(at);
    const f = new Fig('fluecowl', at.x, at.z - 0.2, 1); f.speed = 0; f.shadow.visible = false; if (f.mesh.material) f.mesh.material.color.set(0xb4b4b4);      // soot black, whatever light falls on it
    f.mesh.visible = false; f.update(0); f.pos.y = at.y - 0.4; f.mesh.position.y = f.pos.y;
    cowls.push({ b, q, f, at: [at.x, at.z], state: 'away', t: 0, chained: false, salted: false, said: false }); }
}
function hearth(c, blue) { c.q.fire.material.color.set(blue ? 0x4a6cff : 0xffa23c); c.q.l.color.set(blue ? 0x3a58ff : 0xff8a40); c.q.cold = blue ? 0.3 : 1; }
function cowlStep(dt) {
  if (!cowls.length) return; const lead = party[0];
  for (const c of cowls) { if (c.pk && c.pk.spent && c.state !== 'dead' && c.state !== 'going') { const d0 = c.pk.dogs[0]; if (d0.fled) { c.state = 'going'; c.t = 0; c.salted = true; c.f.anim = null; c.f.play('hurt', 1.3, true); } else if (d0.down) { c.state = 'dead'; hearth(c, false); } else c.state = 'down'; c.pk = c.pk.spent ? null : c.pk; }      // after the fight: gone up the flue, or pulled down and lying on the hearth
    if (c.pk || c.state === 'dead') { const hs0 = houseAt(lead.pos.x, lead.pos.z); c.f.mesh.visible = !!(hs0 && hs0.b === c.b && hs0.d === 0); if (c.f.mesh.visible) c.f.update(dt); continue; }
    const d = Math.hypot(lead.pos.x - c.at[0], lead.pos.z - c.at[1]), kept = d < 3.5 && !rest.asleep, night = clock.part === 'night', hs = houseAt(lead.pos.x, lead.pos.z), inside = !!(hs && hs.b === c.b && hs.d === 0); c.t += dt;
    if (!night && c.state !== 'away') { c.state = 'away'; hearth(c, false); }      // by day it is packed into a cold flue like a rag
    if (night && c.state === 'away' && !kept && !c.chained && !c.salted) { c.state = inside ? 'coming' : 'down'; c.t = 0; if (inside) c.f.play('walk', 3.5, true); else hearth(c, true); }
    if (c.state === 'coming' && c.t > 3.5) { c.state = 'down'; c.f.anim = null; hearth(c, true); }
    if (c.state === 'going' && c.t > 1.3) { c.state = 'away'; c.f.anim = null; hearth(c, false); }
    c.f.mesh.visible = inside && c.state !== 'away';
    if (c.state === 'down' && inside && d < 5 && !c.said) { c.said = true; say(`The fire has gone blue and gives no heat. Something hangs in the flue over it, and none of the smoke goes up. ${(state.salt || 0) > 0 ? 'F: salt on the fire.' : 'No salt carried.'}`); }
    if (c.f.mesh.visible) { c.f.update(dt); c.f.pos.y = c.f.mesh.position.y = height(c.at[0], c.at[1] + 0.2) + 0.05; } }
  state.hearths = cowls.map((c) => ({ house: c.b.plan, cowl: c.state, fire: c.state === 'down' || c.state === 'coming' ? 'blue' : Math.hypot(lead.pos.x - c.at[0], lead.pos.z - c.at[1]) < 3.5 ? 'kept' : 'left', chained: c.chained, salted: c.salted }));
}
function cowlAct() { const lead = party[0], c = cowls.find((q) => Math.hypot(lead.pos.x - q.at[0], lead.pos.z - q.at[1]) < 4); if (!c) return false;
  if (c.state === 'down' && (state.salt || 0) > 0) { state.salt--; c.state = 'going'; c.t = 0; c.salted = true; c.f.play('hurt', 1.3, true); say('Salt on the fire. It snaps shut and goes up the flue, fast.'); return true; }
  if (c.state === 'down') { say('It is in the flue: a chain cannot go up past it now. Salt would drive it off, and there is none.'); return true; }
  if (c.state === 'away' && !c.chained) { c.chained = true; say('The pot-hook chain hung in the flue. Nothing comes down it tonight.'); return true; }
  return false; }
// fires: every fire the country has lit, and the cold rings a sheet says can be laid. The party can light one (F):
// a fire is seen at ten times its light and smelled downwind for a mile (data/rules/the-cold-and-the-dark.json), and it
// holds a hunting pack off as the lit ones do. A fire is kept while someone is at it, and left when nobody is.
const partyFires = [];
// ---- C (O58, sitting 137): the story's great moments as rendered cutscenes (cutscene.js, data/cutscenes/). A beat's own plays
// once when it is staged; the book's Seen tab plays any seen one again. While one plays the party and the beat's own figures
// stand aside (the cutscene brings its own), the story's clock waits, and the weather is the cutscene's. ?noscenes skips them.
const NOSCENES = /[?&]noscenes\b/.test(location.search), BEAT_SCENES = { W0: 'tower-fell', W3: 'the-ward' };      /* sitting 139: the ward is spoken as W3 opens, so its moment is the beat's start */
function stageBeat(b) { STAGED[b.id](b); if (BEAT_SCENES[b.id] && !wasSeen(BEAT_SCENES[b.id]) && !NOSCENES) playCutscene(BEAT_SCENES[b.id]); }      // a beat staged, and its cutscene if it has one not yet seen
const ANCHORS = {
  'causeway-tower': () => { const b = houses.find((h) => h.plan === 'causeway' && h.floors > 1); if (!b) return null; const hid = [];
    return { at: [b.at[0], height(b.at[0], b.at[1]), b.at[1]], setup() { for (const o of [...(b.seal ? b.seal.meshes : []), ...(b.bones || [])]) if (o.visible) { o.visible = false; hid.push(o); } }, teardown() { for (const o of hid) o.visible = true; } }; }      /* the tower as it was: the door open, the dead not yet dead */
  ,'outside-fire': () => { const of = state.places.find((p) => p.id === 'z3-10'); if (!of) return null; let fx = of.x, fz = of.z, bd = 1e9; for (const [x, z] of litFires) { const d = Math.hypot(x - of.x, z - of.z); if (d < bd) { bd = d; fx = x; fz = z; } } const hid = [];      /* the fire itself, lit; whoever sits at it now stands aside for the cutscene's own */
    return { at: [fx, height(fx, fz), fz], setup() { for (const f of [lew, ...allPeople().map((q) => q.fig)]) if (f && f.mesh.visible && Math.hypot(f.pos.x - fx, f.pos.z - fz) < 30) { f.mesh.visible = f.shadow.visible = false; hid.push(f); } }, teardown() { for (const f of hid) f.mesh.visible = f.shadow.visible = true; } }; }
  ,'watchhouse-hall': () => { const b = houses.find((h) => h.plan === 'watchhouse'); if (!b) return null; const hid = [];      /* the house as the beat holds it: its people are out at the fire */
    return { at: [b.at[0], height(b.at[0], b.at[1]), b.at[1]], setup() { for (const q of b.people) if (q.fig.mesh.visible) { q.fig.mesh.visible = q.fig.shadow.visible = false; hid.push(q.fig); } }, teardown() { for (const f of hid) f.mesh.visible = f.shadow.visible = true; } }; }
  ,'halwen-range': () => { const L = lands.find((l) => l.plan === 'halwen-house'); if (!L) return null; const hid = [], run = story.run;      /* sitting 141: the glasshouse range's back wall and the Kin's trench (W13), in the land's own metres */
    return { at: [L.at[0], height(L.at[0] + 80, L.at[1] - 27), L.at[1]], setup() { if (run && run.id === 'W13') for (const f of [...run.kin.map((k) => k.f), run.jude]) if (f.mesh.visible) { f.mesh.visible = f.shadow.visible = false; hid.push(f); } }, teardown() { for (const f of hid) f.mesh.visible = f.shadow.visible = true; } }; }
  ,'halwen-passage': () => { const U = under; if (!U || !U.built || !U.ox) return null; let c0 = null;      /* sitting 140: Halwen's service passage, below the service yard (W11); its origin is the stair's own */
    return { at: [U.ox, U.y || 0, U.oz], setup() { c0 = U.cur; if (U.cur !== 1) { U.cur = 1; underShow(); } }, teardown() { if (c0 !== null && U.cur !== c0) { U.cur = c0; underShow(); } } }; }
  ,'lower-track': () => { const P = w14Path(); if (!P) return null; const a = P.at(W14.sereAt * P.len), run = story.run, hid = []; let fr = null;      /* sitting 142: the lower track where Sere steps off (W14), seven tenths of the way down; the file, its frame and the dogs stand aside for the cutscene's own */
    return { at: [a.x, height(a.x, a.z), a.z], setup() { if (run && run.id === 'W14') for (const f of [...run.file.map((m) => m.f), run.sere.f, ...run.dogs.map((d) => d.f), run.fr.g]) if (f.visible !== undefined && !f.mesh) { if (f.visible) { f.visible = false; hid.push({ g: f }); } } else if (f.mesh.visible) { f.mesh.visible = f.shadow.visible = false; hid.push({ f }); }
        fr = w14Frame(); fr.g.position.set(a.x, height(a.x, a.z) + 0.78, a.z); fr.g.rotation.y = -Math.atan2(-a.nx, a.nz); },      /* the frame as the file carries it, poles along the track */
      tick(t) { if (fr) fr.load.visible = t < 5.9; },
      teardown() { for (const h of hid) { if (h.g) h.g.visible = true; else h.f.mesh.visible = h.f.shadow.visible = true; } if (fr) root.remove(fr.g); }, frame: () => fr }; }
  ,'third-arch': () => { if (!gal || !gal.atFn) return null; const sA = gal.L - GALLERY.bay * 2.5, [ax, az] = gal.atFn(sA, 0), ay = height(ax, az), hid = [], fx = [];      /* sitting 143: the Roofed Mile's third arch, counted from the south mouth (W15); the thing in the roof stands aside for the cutscene's own */
    const G = new THREE.Group(), lime = new THREE.MeshBasicMaterial({ color: 0xe8e4da, transparent: true, opacity: 0.26, depthWrite: false }), flame = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85, depthWrite: false }), rnd = makeRng(14317);
    const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(236,232,222,0.9)'); r.addColorStop(0.5, 'rgba(236,232,222,0.35)'); r.addColorStop(1, 'rgba(236,232,222,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const cloud = []; for (let i = 0; i < 14; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, opacity: 0.5, depthWrite: false })); const sc = 0.7 + rnd() * 0.9; m.scale.set(sc, sc, 1); m.position.set(0.8 + (rnd() - 0.5) * 1.8, ay + 0.3 + rnd() * 1.3, -1.2 + (rnd() - 0.5) * 1.8); m.position.x += ax; m.position.z += az; cloud.push(m); G.add(m); }      /* the lime in the air, about its head (new: the cloud's look) */
    const fire = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.16 + rnd() * 0.12, 0.5 + rnd() * 0.4, 6), flame); m.position.set((rnd() - 0.5) * 0.7, 0.5 + rnd() * 0.3, (rnd() - 0.5) * 0.9); fire.add(m); } fire.visible = false; G.add(fire);      /* the oil burning on it */
    const lamp = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.2), new THREE.MeshLambertMaterial({ color: 0x2a2622 })); b.rotation.z = 1.35; b.position.y = 0.1; lamp.add(b); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 5, 10), new THREE.MeshLambertMaterial({ color: 0x3a3430 })); hd.position.set(-0.22, 0.04, 0); hd.rotation.x = Math.PI / 2; lamp.add(hd); for (let i = 0; i < 5; i++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.05), new THREE.MeshBasicMaterial({ color: 0xbcc4c0, transparent: true, opacity: 0.6 })); sh.position.set(0.15 + rnd() * 0.3, 0.01, (rnd() - 0.5) * 0.4); sh.rotation.y = rnd() * 3; lamp.add(sh); } const fl = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), flame); fl.position.set(0.2, 0.08, 0.06); lamp.add(fl); lamp.userData.fl = fl; } lamp.position.set(ax - 0.1, ay + 0.05, az + 0.4); lamp.visible = false; G.add(lamp);      /* the lamp, broken on the road, its oil burning out */
    let glow = null, lampL = null, dy = null;
    return { at: [ax, ay, az], setup() { const run = story.run, C = crawler; if (C) for (const d of C.dogs) if (d.fig.mesh.visible) { d.fig.mesh.visible = d.fig.shadow.visible = false; hid.push(d.fig); } root.add(G); glow = new THREE.PointLight(0xffa050, 0, 9, 2); root.add(glow); lampL = new THREE.PointLight(0xffb060, 0, 4, 2); lampL.position.set(ax, ay + 0.4, az + 0.4); root.add(lampL); },
      tick(t) { const it = CS && CS.actors.find((A) => A.a.id === 'it'), rf = CS && CS.actors.find((A) => A.a.id === 'rafe'); if (rf && dy === null) { dy = rf.f.mesh.position.y - ay; for (const m of cloud) m.position.y += dy; lamp.position.y += dy; if (lampL) lampL.position.y += dy; }      /* the road's own floor, as the people stand on it */ for (const [i, m] of cloud.entries()) { m.visible = t < 9.5; m.material.opacity = 0.5 * Math.max(0, 1 - t / 9.5); m.position.y += 0.0015 * (i % 3); }
        fire.visible = t > 5.6 && t < 15.5; if (it && fire.visible) { fire.position.copy(it.f.mesh.position); const k = 0.85 + 0.15 * Math.sin(t * 23); fire.scale.set(k, 0.8 + 0.3 * Math.sin(t * 17), k); }
        if (glow) { glow.intensity = t > 5.6 ? 9 * Math.max(0, Math.min(1, (15.5 - t) / 2.5)) * (0.85 + 0.15 * Math.sin(t * 19)) : 0; glow.position.copy(fire.position).y += 0.6; }
        lamp.visible = t > 6.2; const lk = Math.max(0, Math.min(1, (21 - t) / 4)); lamp.userData.fl.visible = lk > 0.05; lamp.userData.fl.scale.setScalar(0.4 + 0.6 * lk * (0.85 + 0.15 * Math.sin(t * 29))); if (lampL) lampL.intensity = lamp.visible ? 3 * lk : 0; },
      teardown() { for (const f of hid) f.mesh.visible = f.shadow.visible = true; root.remove(G); if (glow) root.remove(glow); if (lampL) root.remove(lampL); } }; }
  ,'fold-court': () => { const L = w16Land(); if (!L) return null; const run = story.run, hid = [], ay = height(L.at[0] - 60, L.at[1]); let stone = null, had = !!L.w16wall;      /* sitting 144: Saint Vey's Fold's court, in the land's own metres (W16); the beat's own people stand aside for the cutscene's own */
    return { at: [L.at[0], ay, L.at[1]], setup() { if (run && run.id === 'W16') for (const f of [...Object.values(run.folk).map((q) => q.f), ...(run.orks || []).map((q) => q.fig)]) if (f.mesh.visible) { f.mesh.visible = f.shadow.visible = false; hid.push(f); }
        foldWall(L, had && storyHas('W16') ? 1 : 0.02); stone = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.32), new THREE.MeshLambertMaterial({ color: 0x8c877c })); root.add(stone); },
      tick(t) { if (!(had && storyHas('W16'))) foldWall(L, Math.max(0.02, Math.min(0.92, (t - 9) / 14)) + (t > 22.6 ? 0.08 : 0));      /* the wall rising as the masons lay it; Coll's stone the last of the cope */
        const C = CS && CS.actors.find((A) => A.a.id === 'coll'); if (C && stone) { if (t < 22.6) stone.position.set(C.f.mesh.position.x + 0.28 * (C.f.face || 1), C.f.mesh.position.y + 1.0, C.f.mesh.position.z + 0.1); else stone.position.set(L.at[0] + W16.wall.x, ay + W16.wall.h + 0.2, L.at[1] + 3); } },
      teardown() { for (const f of hid) f.mesh.visible = f.shadow.visible = true; if (stone) root.remove(stone); if (!(run && run.id === 'W16') && !storyHas('W16') && L.w16wall) { root.remove(L.w16wall); L.w16wall = null; } } }; }
  ,'bell-road': () => { const b = houses.find((h) => h.plan === 'bell-tender'); if (!b) return null; const { P, ki } = w22Road(b), [ax, az] = P[ki], run = story.run, hid = []; let wx0 = null;      /* sitting 145: the Bell Road where it passes the Bell-Tender's House (W22), at the step of road nearest the house; Edrin, his runner and any pack on the road stand aside for the cutscene's own */
    return { at: [ax, height(ax, az), az], setup() { const near = (f, r) => f && f.mesh.visible && Math.hypot(f.pos.x - ax, f.pos.z - az) < r; for (const f of [...(run && run.id === 'W22' ? [run.rn, run.ed && run.ed.fig] : []), ...allPeople().map((q) => q.fig)]) if (near(f, 40)) { f.mesh.visible = f.shadow.visible = false; hid.push(f); }
        for (const q of orkPacks) if (q.road) for (const d of q.dogs) if (near(d.fig, 110)) { d.fig.mesh.visible = d.fig.shadow.visible = false; hid.push(d.fig); }
        if (wx && wx.id === 'calm') { wx0 = 'calm'; wx.set('ashfall'); } },      /* in the Dead Calm orks halt (the bestiary), so the road is never calm for this */
      tick(t) { for (const f of hid) f.mesh.visible = f.shadow.visible = false; const E = CS && CS.actors.find((A) => A.a.id === 'edrin'); if (E && t > 19.6) E.f.mesh.visible = E.f.shadow.visible = false; },      /* the road's own walkers kept aside (their own step shows them); he has gone in to his fire */
      teardown() { for (const f of hid) f.mesh.visible = f.shadow.visible = true; if (wx0 && wx && !(story.run && story.run.id === 'W22')) wx.set(wx0); } }; }
  ,'span-bank': () => { const L = lands.find((l) => l.plan === 'bent-span'); if (!L || !L.gorge || !L.spanTree) return null; const B = w23Bank(L), [hx, hy, hz] = B.hold, run = story.run;      /* sitting 145: the bank above the Bent Span's fallen tree (W23), in the land's own metres, from the ground at the stake the rope is hauled from */
    const fall = (k) => { const e = k * k; B.strip.children.forEach((c, i) => { c.position.y = B.sHome[i].y - e * 6.6; c.position.z = B.sHome[i].z - e * 9.5; c.rotation.x = -e * (0.9 + 0.5 * Math.sin(i * 1.7)); c.rotation.z = e * 0.35 * Math.sin(i * 2.9); }); return e; };      /* down the face of the gorge and onto its floor, each piece its own way */
    const scar = new THREE.Group(), earth = new THREE.MeshLambertMaterial({ color: 0x33281d, transparent: true, opacity: 0, depthWrite: false }); B.sHome.forEach((h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.7), earth); m.rotation.x = -Math.PI / 2; m.position.set(h.x, h.y + 0.42, h.z - 0.05); scar.add(m); });      /* the raw earth the lip leaves behind (new) */
    return { at: [L.at[0], hy - 0.9, L.at[1]], setup() { B.reset(); B.cracks.visible = true; B.rope.visible = true; B.setRope(B.top, B.hold); L.group.add(scar); },      /* the moment as the tell leaves it: the split, the seep, the rope still tied */
      tick(t) { const e = fall(Math.max(0, Math.min(1, (t - 4.3) / 2.8))); B.strip.visible = !(e >= 1 && t > 9); B.cracks.visible = e < 0.9; B.stake.visible = e < 0.3; earth.opacity = Math.min(1, e * 3);      /* the lip of the bank slumps into the gorge */
        const k2 = Math.max(0, Math.min(1, (t - 5.2) / 8)), e2 = k2 * k2 * (3 - 2 * k2); B.home.forEach((h) => { h.m.position.x = h.p.x - e2 * 22; h.m.position.y = h.p.y - e2 * 0.8; h.m.rotation.y = h.r.y + e2 * 0.9; h.m.visible = t < 14; });      /* the tree turns off the pier and goes downstream */
        B.rope.visible = t < 14; B.setRope([B.top[0] - e2 * 22, B.top[1] - e2 * 0.8, B.top[2]], [B.hold[0], B.hold[1] - e * 6.6, B.hold[2] - e * 9.5]); B.rope.scale.x = B.rope.scale.z = 2.4; },      /* drawn thicker for the camera */      /* the rope with it, still tied to the crown */
      teardown() { const gone = (story.run && story.run.id === 'W23' && story.run === run) || storyHas('W23'); if (gone) { B.strip.visible = false; B.rope.visible = false; B.stake.visible = false; B.cracks.visible = false; B.home.forEach((h) => { h.m.visible = false; }); } else { B.reset(); L.group.remove(scar); } B.rope.scale.x = B.rope.scale.z = 1; } }; }      /* once W23 is done the bank stays gone */
  ,'watchhouse-yard': () => { const A = ANCHORS['watchhouse-hall'](); if (!A || !lew) return A; const s0 = A.setup, t0 = A.teardown; let v = false;      /* sitting 139: the hall's, and Lew stands aside for the cutscene's own Lew */
    return { ...A, setup() { s0(); v = lew.mesh.visible; lew.mesh.visible = lew.shadow.visible = false; }, teardown() { t0(); lew.mesh.visible = lew.shadow.visible = v; } }; } };
// a moment in the middle of a beat (sitting 138): played where the beat reaches it, once, unless ?noscenes
function beatScene(id, after) { if (NOSCENES || CS || wasSeen(id)) return false; playCutscene(id, after || null, 'mid'); return true; }      /* after: called when it has played, or if it could not */      /* called where the beat reaches the moment, so it needs no check of the beat staged */
async function playCutscene(id, after, again) { if (CS) return false; const run = story.run, def = await loadCutscene(id), A = def && ANCHORS[def.anchor] && ANCHORS[def.anchor](); if (!def || !A || CS || (!again && def.beat && !(story.run && story.run.id === def.beat)) || (again === 'mid' && story.run && story.run.id !== def.beat)      /* a moment of a beat is not played over the next beat once that is staged */) { if (after) after(); return false; }      /* a beat's own plays only while its beat is still the one staged */
  const lead = party[0], keep = party.map((f) => ({ f, x: f.pos.x, z: f.pos.z, v: f.mesh.visible })), figs = run ? [...(run.watch || []), ...(run.orks || []), ...(run.more || []), ...(run.gobs || []), ...(run.hall || []), ...(run.stand ? run.stand.gobs : []), ...(run.pk ? run.pk.dogs : []), ...(run.boy ? [{ fig: run.boy }] : [])].map((q) => q.fig).filter(Boolean) : [], vis = figs.map((f) => f.mesh.visible);
  A.setup(); for (const f of [...party, ...figs]) f.mesh.visible = f.shadow.visible = false; const place = (inn) => { const p = inn ? def.inside : def.outside; if (p) { lead.pos.set(A.at[0] + p[0], 0, A.at[2] + p[1]); lead.update(0); } };      /* the lead stands in for the eye, so a room opens as it does to the party, and shuts again for a shot from outside */
  const dim0 = w11Dark, prevMode = mode, prevView = window.__region.view, prevWx = wx ? wx.id : null, t0 = tNow; mode = 'scene'; if (def.weather && wx) wx.set(def.weather);
  CS = new Cutscene(def, { at: A.at, place, tick: A.tick, vec: (x, z) => new THREE.Vector3(x, 0, z), makeFig: (k, x, z, face, o) => { const f = new Fig(k, x, z, face); f.speed = 1.2; f.ready = o && o.ready != null ? !!o.ready : /ork/.test(k); if (o && o.kit && f.body && !f.beast) arm3d(f.body, o.kit); if (o && o.yaw != null) { f.yawTo = o.yaw; f.yaw = o.yaw; } if (o && o.small) f.small = o.small; if (o && o.lift) f.lift = o.lift; f.update(0); return f; }, dim: (v) => { if (v == null) w11Dark = dim0; else w11Dark = v; }, dropFig: (f) => { root.remove(f.mesh); root.remove(f.shadow); }, arm: (f, kit) => { if (f.body && !f.beast) arm3d(f.body, kit); }, makeLight: (x, y, z, c, p, r) => { const l = new THREE.PointLight(c, p, r, 2); l.position.set(x, y, z); root.add(l); return l; }, dropLight: (l) => { root.remove(l); l.dispose && l.dispose(); },
    setView: (v) => { window.__region.view = v || prevView; },
    onEnd: () => { CS = null; A.teardown(); for (const k of keep) { k.f.pos.x = k.x; k.f.pos.z = k.z; k.f.mesh.visible = k.f.shadow.visible = k.v; k.f.update(0); } figs.forEach((f, i) => { f.mesh.visible = f.shadow.visible = vis[i]; });
      mode = prevMode === 'scene' ? 'walk' : prevMode; const el = tNow - t0; for (const c of story.cues || []) c.at += el; if (story.nextAt) story.nextAt += el;      /* the story's clock waited while it played */ if (def.weather && wx && prevWx && !(story.run && story.run.id === def.beat)) wx.set(prevWx); markSeen(def.id, def.title); state.lastScene = def.id; if (after) after(); } });
  return true; }

// ---- the bridge rope at Brackenreach (sitting 135; shortfall 3). The sheet: "the one rope joining the piers: a crossing, pier to
// pier (Athletics 13)"; the atlas: "Crossing it means hand over hand above fast water", danger V. F at either post takes it. Each of the
// company makes one Strength (Athletics) check against 13 (SRD 5.1) and they go one behind another along the rope. New, by rule: one
// check each for the whole rope; a failure loses the grip part way, further along the better the die; the fall is into fast water,
// which carries the one who fell downstream (west, toward the fen) and puts them out on the town bank below the bridge, soaked: a
// level of exhaustion, for cold is exhaustion (the rest rules); the company does not split, so those who crossed come back to them.
// Any key while they are on the rope hurries it to its end. ?oldfar shows the old (the rope not taken).
function ropeOf() { const L = lands.find((l) => l.plan === 'brackenreach'); if (!L || !L.ropeLine || OLDFAR) return null; if (L.ropeAt) return L.ropeAt;
  const C = L.ropeLine.map(([x, y, z]) => [L.at[0] + x, y, L.at[1] + z]), P = [];
  for (let i = 1; i < C.length; i++) { const [ax, ay, az] = C[i - 1], [bx, by, bz] = C[i], n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5)); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n; P.push([ax + (bx - ax) * t, ay + (by - ay) * t - 1.1 * 4 * t * (1 - t), az + (bz - az) * t]); } }      /* the sag the rope is drawn with */
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]));
  const standBy = (p) => { let best = null, bd = 1e9; for (let r = 0.5; r < 14 && !best; r += 0.5) for (let a = 0; a < 6.283; a += 0.3) { const x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r; if (canGo(x, z)) { const d = Math.hypot(x - p[0], z - p[2]); if (d < bd) { bd = d; best = [x, z]; } } } return best; };
  const near = standBy(C[0]), far = standBy(C[C.length - 1]); let land = null; for (let dx = 60; dx < 160 && !land; dx += 8) { const sp = standBy([C[0][0] - dx, 0, C[0][2] - 6]); if (sp && Math.hypot(sp[0] - C[0][0] + dx, sp[1] - C[0][2] + 6) < 10) land = sp; }      /* where the water puts them out: the town bank below the bridge */
  L.ropeAt = near && far ? { L, P, cum, len: cum[cum.length - 1], near, far, land: land || near } : null; return L.ropeAt; }
function ropeHint() { const R0 = ropeOf(); if (!R0 || mode !== 'walk') return; const lead = party[0], d = Math.min(Math.hypot(lead.pos.x - R0.near[0], lead.pos.z - R0.near[1]), Math.hypot(lead.pos.x - R0.far[0], lead.pos.z - R0.far[1]));
  if (d < 4 && !state.ropeHint) { state.ropeHint = true; say('The bridge rope: hand over hand above fast water. F takes it (Athletics 13).'); } else if (d > 10) state.ropeHint = false; }
function ropeTake(force) { const R0 = ropeOf(); if (!R0 || mode !== 'walk' || story.run || journey) return false; const lead = party[0], dn = Math.hypot(lead.pos.x - R0.near[0], lead.pos.z - R0.near[1]), df = Math.hypot(lead.pos.x - R0.far[0], lead.pos.z - R0.far[1]);
  if (Math.min(dn, df) > 4) return false; const DC = (TOWN && (TOWN.quarters.find((q) => q.room === 7) || {}).draw.crossing || {}).dc || 13, fwd = dn <= df, ids = ['rafe', 'merrick', 'edda'].filter((id) => present(id) && !party[IX[id]].away), rng = makeRng(13911 + Math.floor(tNow * 1000)), go = [];
  for (const id of ids) { const u = partyUnit(id), r = force === 'made' ? 20 : force === 'fall' ? 2 : 1 + Math.floor(rng() * 20), tot = r + (u.athletics || 0), ok = tot >= DC;
    const line = `${NAMES[id]}: Athletics d20 ${r} ${u.athletics >= 0 ? '+' : '−'} ${Math.abs(u.athletics || 0)} = ${tot} against ${DC}: ${ok ? 'hand over hand, all the way' : 'the grip will go'}.`; (state.log = state.log || []).push(line); go.push({ id, line, f: party[IX[id]], ok, at: ok ? 1 : 0.12 + 0.75 * (r - 1) / 19, s: 0, state: 'wait' }); }
  rope = { R0, fwd, go, t: 0, v: (TOWN && (TOWN.quarters.find((q) => q.room === 7) || {}).draw.crossing || {}).pace_m_s || 9, said: [] }; mode = 'rope'; route = null; lead.to = null; for (const g of go) { g.f.busy = true; g.f.to = null; g.f.anim = null; }
  say(`${go.map((g) => NAMES[g.id]).join(', ')} take the rope, one behind another.`); go.forEach((g, i) => cue(0.8 + i * 1.2, () => say(g.line))); return true; }
function ropeAtS(R0, s, fwd) { const S = fwd ? s : R0.len - s, c = R0.cum; let i = 1; while (i < c.length - 1 && c[i] < S) i++; const k = (S - c[i - 1]) / ((c[i] - c[i - 1]) || 1), a = R0.P[i - 1], b = R0.P[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function ropeStep(dt) { const RP = rope; if (!RP) return; RP.t += dt; const R0 = RP.R0;
  if (RP.hurry) dt = 30;
  RP.go.forEach((g, i) => { const f = g.f; if (g.state === 'wait' && RP.t > 0.6 + i * 2.2) g.state = 'on';
    if (g.state === 'on') { g.s = Math.min(R0.len * g.at, g.s + RP.v * dt); const [x, y, z] = ropeAtS(R0, g.s, RP.fwd), [x2, , z2] = ropeAtS(R0, Math.min(R0.len, g.s + 1), RP.fwd); f.pos.set(x, 0, z); f.face = Math.sign(x2 - x) || f.face; f.lift = (y - 1.95) - height(x, z); f.update(0);
      if (g.s >= R0.len * g.at - 1e-6) { if (g.ok) { g.state = 'over'; const e = RP.fwd ? R0.far : R0.near; f.pos.set(e[0] + i * 0.8, 0, e[1] + (i % 2) * 0.6); f.lift = 0; f.update(0); }
        else { g.state = 'fall'; g.ft = 0; g.y0 = f.lift; say(`${NAMES[g.id]}'s grip goes. Into the river.`); if (snd && snd.on) snd.play(sBody, x, z, 14); } } }
    else if (g.state === 'fall') { g.ft += dt; const wl = WATER_Y - 1.15 - height(f.pos.x, f.pos.z); f.lift = g.ft < 0.6 ? g.y0 + (wl - g.y0) * (g.ft / 0.6) ** 2 : wl + Math.sin(g.ft * 5) * 0.08; if (g.ft >= 0.6) { const nx = f.pos.x - 3.2 * dt; if (height(nx, f.pos.z) < WATER_Y) f.pos.x = nx; } f.update(0);      /* carried down, west */
      if (g.ft > 4.5) { g.state = 'out'; f.pos.set(R0.land[0] + i * 0.8, 0, R0.land[1] + (i % 2) * 0.6); f.lift = 0; f.update(0); } } });
  if (RP.go.every((g) => g.state === 'over' || g.state === 'out')) ropeEnd(RP); }
function ropeEnd(RP) { const R0 = RP.R0, fell = RP.go.filter((g) => !g.ok); rope = null; mode = 'walk'; trail.length = 0;
  if (fell.length) { const h = hdState(); for (const g of fell) { const o = h[g.id] || {}; h[g.id] = { ...o, ex: (o.ex || 0) + 1 }; } hdSave(h);
    RP.go.forEach((g, i) => { if (g.ok) g.f.pos.set(R0.land[0] + 0.9 * (i + 1), 0, R0.land[1] + (i % 2) * 0.7); });
    say(`The current puts ${fell.map((g) => NAMES[g.id]).join(' and ')} out on the town bank below the bridge, soaked: a level of exhaustion. ${RP.go.some((g) => g.ok) ? 'The others come back to them.' : ''}`.trim()); state.ropeLast = 'fell'; }
  else { say(RP.fwd ? 'Across, onto the Far Bank. Tar, hemp and wet dog.' : 'Back across, to the town bank.'); state.ropeLast = RP.fwd ? 'far' : 'near'; }
  for (const g of RP.go) { g.f.busy = false; g.f.lift = 0; g.f.to = null; g.f.update(0); } state.ropeHint = true; }

function lightFire() { const lead = party[0]; let bi = -1, bd = 2.6; coldFires.forEach(([x, z], i) => { const d = Math.hypot(lead.pos.x - x, lead.pos.z - z); if (d < bd) { bd = d; bi = i; } }); if (bi < 0) return false;
  const [x, z, h0, place, use] = coldFires.splice(bi, 1)[0], m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa24a })); m.position.set(x, h0 + 0.36, z); m.scale.y = 0.45; root.add(m);
  const l = new THREE.PointLight(0xff9a50, 22, 16, 1.6); l.position.set(x, h0 + 1.1, z + 0.4); root.add(l); litFires.push([x, z]); partyFires.push({ at: [x, z], place, m, l });
  const sm = /seen at ([^;.]+)/i.exec(use), seen = sm ? ` It will be seen at ${sm[1]}.` : '';      // a beacon: the sheet says where it is seen; who answers is not written
  say(`The fire is lit. It is seen at ten times its light, and smelled downwind for a mile.${seen}`); state.lit = (state.lit || []).concat(place); return true; }
let fireT = 0;
function fireStep(dt) { fireT += dt; if (fireT < 0.5) return; fireT = 0; const lead = party[0], folk = allPeople().filter((q) => !q.off && q.fig.mesh.visible);
  state.fires = litFires.map(([x, z]) => { const by = partyFires.some((q) => q.at[0] === x && q.at[1] === z) ? 'party' : 'sheet', kept = Math.hypot(lead.pos.x - x, lead.pos.z - z) < 4 || folk.some((q) => Math.hypot(q.fig.pos.x - x, q.fig.pos.z - z) < 4); return { at: [Math.round(x), Math.round(z)], by, state: kept ? 'kept' : 'left' }; });
  state.coldFires = coldFires.length; }
// the peat-boar: shy, rooting about their wallow at dawn and dusk (and driven out of burning reed in a cinder-squall,
// at any hour: the bestiary's weather table). Come close and they lift their heads; corner them at the wallow and a
// boar charges, and keeps charging up the spear.
function boarStep(pk, dt) {
  const live = pk.dogs.filter((d) => !d.gone), out = !!(wx && wx.id === 'squall') || (clock.hour != null && hourFor(pk));
  for (const d of pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = (out || d.down) && !d.gone;
  if (pk.spent || !out || mode !== 'walk') { for (const d of live) if (!d.down) d.fig.update(dt); return; }
  const lead = party[0], dist = Math.hypot(pk.home[0] - lead.pos.x, pk.home[1] - lead.pos.z); pk.t += dt;
  if (dist < 26 && !pk.said) { pk.said = true; say(SEEN.boar); }
  live.forEach((d, i) => { const f = d.fig; f.ready = dist < 14; if (f.ready) { f.to = null; f.face = Math.sign(lead.pos.x - f.pos.x) || f.face; } else if (!f.to && Math.sin(pk.t * 0.7 + i * 2) > 0.96) { const a = pk.t * 0.3 + i * 2.6; f.to = new THREE.Vector3(pk.home[0] + Math.cos(a) * 2.4, 0, pk.home[1] + Math.sin(a) * 1.7); } f.update(dt, 1.1); });
  if (dist < 7 && live.length) startFight(pk);      // cornered at the wallow: it charges
}
// ---- rest, and the hearth event (new, sitting 70). R by a lit fire, with the clock running (?hour). The rules are
// data/rules/the-cold-and-the-dark.json's: a short rest needs a fire; a long rest needs a threshold that is kept, a
// place whose sheet says so (no sheet in Z2 or Z3 says so yet); "a night anywhere else is a short rest if there is a
// fire". So by a fire the party can rest an hour, or, after dusk, sleep till dawn with one of them sitting up with the
// fire or with all of them asleep. The country does not yet carry hit points from one fight to the next, so what a rest
// gives is the time it takes and what comes in it.
// At a hearth with a fluecowl's line, sleeping with nobody up is the bestiary's hearth event: it comes down the flue in
// the small hours (2:00, new), the fire burns blue, the warmth stops, and the air goes bad on a timer. Each sleeper may
// wake as it worsens (the timer and the waking test are new: ten turns; d20 + Perception against 20 less the turn, so
// worse air wakes more surely; Rafe and Merrick have Perception, Edda does not). Woken, the counters are the sheet's
// and the bestiary's: salt on the fire (it goes up the flue, fast), pull it down (the fight under kinds.json; one pulled
// down at Darnel Cross took four people to drag), or get out of the room. Nobody wakes in time: the lore's sleepers do
// not wake, and whole households die so; here the party wakes at the last, choking, each a level of exhaustion the
// worse (the open rules' exhaustion; new, for ruling).
// salt the party may carry: only what the sheets give as the Watch's own, or the Watch's salt in the orks' plunder
// pile; a kist that is another house's is found but not taken. How much each find holds is not written: three measures
// (new). A throw on a fire is one measure (new).
const SALT_FIND = /watch's salt|plunder pile|years of salt/i, SALT_MEASURES = 3;
const PERC = { rafe: 2, merrick: 2, edda: 0 };      // levels.json: Perception is Rafe's and Merrick's skill; proficiency +2 at level 3; Wisdom unwritten, taken as +0 (new)
const rest = { asleep: false, ev: null };
function hearthNear() { const lead = party[0];
  for (const c of cowls) if (Math.hypot(lead.pos.x - c.at[0], lead.pos.z - c.at[1]) < 4) return { at: c.at, cowl: c };
  for (const [x, z] of litFires) if (Math.hypot(lead.pos.x - x, lead.pos.z - z) < 4) return { at: [x, z], cowl: null };
  const v = new THREE.Vector3(); for (const b of houses) for (const q of b.lights || []) if (q.fire) { q.fire.getWorldPosition(v); if (Math.hypot(lead.pos.x - v.x, lead.pos.z - v.z) < 4) return { at: [v.x, v.z], cowl: null }; }
  return null; }
function restButtons(list) { const box = $('orders'); box.replaceChildren(); for (const [name, fn] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => { box.replaceChildren(); fn(); }; box.append(b); } }
function restMenu() {
  if (clock.hour == null) { say('The hour is not kept here (no ?hour): a rest would pass no time.'); return false; }
  if (inHollow(party[0].pos.x, party[0].pos.z)) { say('Never sit down in a dip you did not test. Not in this hollow.'); return false; }
  const h = hearthNear(); if (!h) { say('A rest needs a fire: a short rest by one, a long rest behind a kept threshold.'); return false; }
  const dark = clock.part === 'night' || clock.part === 'dusk', who = party.filter((f, i) => !f.away && present(['rafe', 'merrick', 'edda'][i]));
  const list = [['Rest an hour by the fire', () => { clock.hour = (clock.hour + 1) % 24; say('An hour by the fire, awake: a short rest.'); state.rests = (state.rests || 0) + 1; }]];
  if (dark) { list.push(['Sleep till dawn, one sitting up', () => sleep(h, true)]); list.push(['Sleep till dawn, all of you', () => sleep(h, false)]); }
  list.push(['Not now', () => {}]); restButtons(list); state.restOffered = list.map((q) => q[0]); return who.length > 0; }
function sleep(h, watch) { const c = h.cowl, dawn = 6;
  if (c && !watch && !c.chained && !c.salted && c.state !== 'dead') { rest.asleep = true; mode = 'rest'; clock.hour = 2; c.state = 'coming'; c.t = 0; c.f.play('walk', 3.5, true); rest.ev = { c, t: 0, turn: 0, woke: null, rng: makeRng(Math.floor(tNow * 977) + 70) }; for (const f of party) if (!f.away) f.play('fall', 0.01, true); say('All three asleep by the fire. The house is quiet.'); return; }      // lying down by the hearth
  clock.hour = dawn; state.rests = (state.rests || 0) + 1;
  say(`The night passes${watch ? ', one of them up with the fire, so it is kept' : ''}. A night by a fire: a short rest.${c && watch ? ' Nothing comes down the flue.' : ''}`); }
function restStep(dt) { const ev = rest.ev; if (!ev || ev.woke !== null && ev.woke !== false) return; ev.t += dt;
  if (ev.t < 4) return;      // it comes down, the fire goes blue (cowlStep does both)
  if (ev.t - 4 < ev.turn * 1.1) return; ev.turn++;
  const dc = 20 - ev.turn, ids = ['rafe', 'merrick', 'edda'].filter((id, i) => !party[i].away && present(id));
  for (const id of ids) { const r = 1 + Math.floor(ev.rng() * 20), tot = r + PERC[id]; if (tot >= dc) { ev.woke = id; break; } }
  state.restLog = (state.restLog || []).concat(`turn ${ev.turn}: DC ${dc}${ev.woke ? ', ' + NAMES[ev.woke] + ' wakes' : ''}`);
  if (ev.woke) { say(`${NAMES[ev.woke]} wakes with the air thick in the throat. The fire is blue and gives no heat, and something hangs over it in the flue.`); mode = 'walk'; rest.asleep = false; for (const f of party) { f.anim = null; f.ready = true; } woken(ev.c); return; }
  if (ev.turn === 3) say('The fire burns low and blue. None of its smoke goes up.');
  if (ev.turn === 7) say('The room is close. Somebody turns over in their sleep and does not wake.');
  if (ev.turn >= 10) { ev.woke = false; mode = 'walk'; rest.asleep = false; for (const f of party) f.anim = null; state.exhaustion = (state.exhaustion || 0) + 1; say('They wake at the last, choking, and get to the door. Each is a level of exhaustion the worse, and the night is gone.'); clock.hour = dawn6(); rest.ev = null; } }
const dawn6 = () => 6;
function woken(c) { const list = [];
  if ((state.salt || 0) > 0) list.push([`Salt on the fire (${state.salt} carried)`, () => { cowlAct(); afterHearth('The air clears slowly. The rest of the night one of them sits up with the fire.'); }]);
  list.push(['Pull it down', () => cowlFight(c)]);
  list.push(['Get everyone out of the room', () => { const x = party[0].pos.x, z = party[0].pos.z + 9; party.forEach((f, i) => { f.pos.set(x - i * 1.2, 0, z + (i % 2) * 0.6); f.to = null; f.update(0); }); afterHearth('Out into the cold. It stays on the hearth, drinking. The night is lost.'); }]);
  restButtons(list); state.restOffered = list.map((q) => q[0]); }
function afterHearth(line) { say(line); rest.ev = null; clock.hour = dawn6(); state.rests = (state.rests || 0) + 1; }
function cowlFight(c) { const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Fluecowl'); if (!kind) return;
  const m = /\+(\d+), (\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/.exec(kind.block.attacks), dmg = [+m[2], +m[3], (m[4] === '-' ? -1 : 1) * (+m[5] || 0)];
  const data = { id: 'cowl', name: 'Fluecowl', kind: 'beast', kindName: 'Fluecowl', size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: +m[1], dmg, chop: dmg, blow: 'Crush', breaks: true, challenge: kind.block.challenge };
  c.pk = { place: c.b.place, kind: 'fluecowl', kindName: 'Fluecowl', what: 'a fluecowl in the flue', when: 'when the fire is left', home: c.at, dogs: [{ fig: c.f, data, gone: false }], counter: 'Pull it down. It took four to drag the last one.', state: 'rest', t: 0, spent: false };
  rest.ev = null; startFight(c.pk); }
// the sinkbreath (new, sitting 70): where a sheet names one, the hollow it lies in is cut into the hill (12 m to the rim
// and 2 m deep, new), and it lies at the bottom: a hummock of dead turf with gill-slits along its
// downhill side. It has no temperament; it breathes more when it feels weight on the ground nearby, and the grass
// below its slits lies flat. Its signs (the bestiary): a hollow with no birdsong, bones lying whole, a taper held at
// knee height that gutters while one at head height burns clean. F in the hollow is that test, with Edda's lamp. Its
// air is too heavy for anyone sitting or lying (kinds.json), so nobody rests in its hollow. Not fought here: the
// bestiary's way with it is to find it and burn it off from the rim, and there is no fire to light on its rim yet.
let HOLLOWS = null;
const hollows = () => HOLLOWS || (HOLLOWS = (R && R.places ? R.places.filter((p) => /sinkbreath/i.test(p.name)) : []).map((p) => ({ x: p.at[0], z: p.at[1], r: 12, d: 2.0, id: p.id, name: p.name })));
function hollowDip(x, z) { let d = 0; for (const h of hollows()) { const dd = Math.hypot(x - h.x, z - h.z); if (dd < h.r) d = Math.max(d, h.d * (Math.cos(Math.PI * dd / h.r) + 1) / 2); } return d; }
const inHollow = (x, z) => hollows().find((h) => Math.hypot(x - h.x, z - h.z) < h.r * 0.8) || null;
const sinks = [];
function setSinks() { const boneM = new THREE.MeshLambertMaterial({ color: 0xd8d2c2 });
  for (const h of hollows()) {      // seen from above it is a low mound in the turf, so it is built as one (its 116 frames are in art.js for when it is fought): a flattened dome of dead turf, six slits on its downhill side
    // a hummock of dead turf, 2 m across and half a metre high, lumpy, mottled grey-green, dead grass growing on it (the bestiary: "a low
    // hummock two strides across, the grey-green of dead turf, with a skin so like the ground that sheep graze up to it")
    const y0 = height(h.x, h.z); let dn = 0, lo = Infinity; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, y = height(h.x + Math.sin(a) * 4, h.z + Math.cos(a) * 4); if (y < lo) { lo = y; dn = a; } }      // its downhill side
    const R0 = 1.12, H0 = 0.45, NR = 14, NA = 40, P = [], C = [], I = [], q0 = { v: h.x * 13 + h.z * 7 }, rr = () => ((q0.v = (q0.v * 16807 + 11) % 2147483647) / 2147483647);
    const lumps = Array.from({ length: 9 }, () => [rr() * Math.PI * 2, rr() * 0.8, 0.05 + rr() * 0.07, 0.2 + rr() * 0.2]);
    const hgt = (r, a) => { const u = r / R0; let y = H0 * Math.pow(Math.max(0, 1 - u * u), 1.15); for (const [la, lr, lh, lw] of lumps) { const dx = Math.sin(a) * r - Math.sin(la) * lr * R0, dz = Math.cos(a) * r - Math.cos(la) * lr * R0; y += lh * Math.exp(-(dx * dx + dz * dz) / (lw * lw)) * (1 - u * u); } return y; };
    for (let i2 = 0; i2 <= NR; i2++) for (let j = 0; j < NA; j++) { const r = (i2 / NR) * R0 * 1.12, a = j / NA * Math.PI * 2, sq = 0.82 + 0.18 * Math.abs(Math.cos(a - dn)); P.push(Math.sin(a) * r * sq, Math.max(-0.05, hgt(r, a)) - 0.03, Math.cos(a) * r);
      const m = 0.8 + rr() * 0.35, wet = Math.max(0, 1 - i2 / NR); C.push(0.56 * m + wet * 0.02, 0.58 * m + wet * 0.03, 0.47 * m); }
    for (let i2 = 0; i2 < NR; i2++) for (let j = 0; j < NA; j++) { const a = i2 * NA + j, b = i2 * NA + (j + 1) % NA, c = a + NA, d = b + NA; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const dome = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex(gritTile(), 2, 2), vertexColors: true })); dome.position.set(h.x, y0, h.z); dome.receiveShadow = true; root.add(dome);
    for (let k = 0; k < 9; k++) { const a = rr() * Math.PI * 2, r = rr() * 0.8, cl = new THREE.Mesh(bladeClump(10, 0.28 + rr() * 0.18, 0.02, ['#5c5a44', '#77704e', '#8a8058', '#4a4a38'], 0.6, 20 + k), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
      cl.position.set(Math.sin(a) * r, hgt(r, a) - 0.03, Math.cos(a) * r); cl.rotation.y = rr() * 6; dome.add(cl); }      // dead grass growing on it, as on any turf
    // six to eight slits along the downhill side, like a mushroom's gills: they open as it breathes, and the folded lung shows pink-grey in them
    const slitM = new THREE.MeshBasicMaterial({ color: 0x140e0e }), lungM = new THREE.MeshLambertMaterial({ color: 0xa48682 }), slits = [], flat = [];
    for (let i2 = 0; i2 < 7; i2++) { const a = dn - 0.75 + i2 * 0.25, r = R0 * 0.78, y = hgt(r, a) - 0.02, x = Math.sin(a) * r, z = Math.cos(a) * r;
      const sl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 6), slitM); sl.scale.set(1, 0.12, 0.25); sl.position.set(x, y, z); sl.rotation.y = a + Math.PI / 2; sl.rotation.x = 0.5; dome.add(sl);
      const lu = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6), lungM); lu.scale.set(1, 0.1, 0.18); lu.position.set(x * 0.98, y + 0.005, z * 0.98); lu.rotation.copy(sl.rotation); dome.add(lu); slits.push([sl, lu]);
      const gr = new THREE.Mesh(bladeClump(8, 0.22, 0.018, ['#5c5a44', '#6e6a4a', '#4e4c3a'], 0.3, 40 + i2), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); gr.position.set(Math.sin(a) * R0 * 1.25, hgt(R0 * 1.0, a) - 0.04, Math.cos(a) * R0 * 1.25); gr.rotation.y = a; dome.add(gr); flat.push(gr); }      // the grass below them lies flat as if under a hand when it breathes
    const f = { dome, slits, flat }; sinks.push({ h, f, said: false, tested: false, t: 0 });
    for (const [bx, bz, a] of [[-3.2, 2.1, 0.4], [2.6, -2.4, 2.2]]) { const g = new THREE.Group(); g.position.set(h.x + bx, height(h.x + bx, h.z + bz) + 0.06, h.z + bz); g.rotation.y = a; root.add(g);      // a sheep that lay down here, its bones whole, not scattered (new: two)
      const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 5), boneM); spine.rotation.z = Math.PI / 2; g.add(spine);
      for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 4, 8, Math.PI), boneM); rib.position.set(-0.3 + i * 0.11, 0.02, 0); rib.rotation.y = Math.PI / 2; rib.rotation.z = Math.PI; g.add(rib); }
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.12), boneM); skull.position.set(0.56, 0, 0); g.add(skull);
      for (const [lx, lz] of [[-0.35, 0.18], [-0.35, -0.18], [0.3, 0.2], [0.3, -0.2]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4), boneM); leg.rotation.z = Math.PI / 2; leg.position.set(lx, -0.02, lz * 2); g.add(leg); } } }
  state.sinks = sinks.map((s) => s.h.id);
}
function sinkStep(dt) { const lead = party[0];
  for (const s of sinks) { const d = Math.hypot(lead.pos.x - s.h.x, lead.pos.z - s.h.z); s.t += dt; if (d > 70) continue;
    if (d < 24 && !s.said) { s.said = true; say('A hollow with no birdsong. Bones lie in it whole, not scattered.'); }
    const hard = d < s.h.r + 4, ph = Math.sin(tNow * (hard ? 1.4 : 0.7)), open = Math.max(0, ph) * (hard ? 1 : 0.45);      // weight on the ground near it: it breathes harder
    s.f.dome.scale.y = 1 + ph * (hard ? 0.08 : 0.04); s.f.dome.scale.x = s.f.dome.scale.z = 1 + ph * (hard ? 0.025 : 0.012); for (const [sl, lu] of s.f.slits) { sl.scale.y = 0.12 + open * 0.5; sl.scale.z = 0.25 + open * 0.25; lu.visible = open > 0.25; } for (const gr of s.f.flat || []) gr.rotation.x = -open * 1.2; } }
function taper() { const lead = party[0], h = inHollow(lead.pos.x, lead.pos.z); if (!h) return false; const s = sinks.find((q) => q.h === h); if (s) s.tested = true; state.taper = h.id;
  say('Edda holds the lamp at knee height: it gutters and shrinks. At head height it burns clean. The air in the hollow is bad: keep to the high side.'); return true; }
// ---- three more of Z2's kinds (new, sitting 71), each by its bestiary entry and its kinds.json block.
// The clapperhang hangs in the seventh tower's bell (its sheets: "ring only from the foot, with a long rope"). Its
// signs: a bell rope that swings with no wind; bat wings on the belfry floor (the book's find). Rung from the foot (F at
// the rope), the bell gives a wool note, a thud like a struck sack, and it comes down the rope, where it is slow and can
// be killed (the bestiary): the fight under kinds.json, the SRD Mimic footing at half the hit points; "slow on the rope"
// is a Dexterity of 4 in the fight (new). Badly hurt it goes back up to its bell (new). It does not leave the bell while
// the bell is sounding, so it comes when the ringing stops. The top landing, where it drops on whoever steps, is not
// built: the towers are not climbed.
const towerRopes = [], claps = [];
function setClaps(zoneData) { root.updateMatrixWorld(true);
  for (const t of towerRopes) { const sh = zoneData.sheets.get(t.place); if (!sh || !(sh.hunts || []).some((h) => /clapperhang/i.test(h.what || ''))) continue;
    const at = new THREE.Vector3(); t.rp.getWorldPosition(at); const belY = t.G.position.y + t.bel + 1.0, f = new Fig('clapperhang', at.x, at.z - 0.05, 1); f.speed = 0; f.shadow.visible = false; f.mesh.visible = false; f.update(0);
    claps.push({ t, f, at: [at.x, at.z], belY, state: 'bell', said: false, k: 0 }); }
  state.claps = claps.map((c) => c.t.place);
}
function clapStep(dt) { const lead = party[0];
  for (const c of claps) { const d = Math.hypot(lead.pos.x - c.at[0], lead.pos.z - c.at[1]), up = c.belY - height(c.at[0], c.at[1]);
    { const G = c.t.G, inside = Math.hypot(lead.pos.x - G.position.x, lead.pos.z - G.position.z) < 3.2, v = new THREE.Vector3();      // inside the tower, the walls between the camera and the party drop away, as a house's do
      if (!c.walls) c.walls = G.children.filter((o) => o.isMesh && o.position.y < c.t.bel && o.geometry.type === 'BoxGeometry');
      for (const o of c.walls) { o.getWorldPosition(v); o.visible = !(inside && v.z > G.position.z + 0.4); } }
    if (c.state === 'bell') c.t.rp.rotation.z = Math.sin(tNow * 0.9) * 0.025;      // the rope swings with no wind
    if (d < 26 && !c.said && c.state === 'bell') { c.said = true; say('In the seventh tower the bell rope swings, and there is no wind.'); }
    if (c.state === 'coming') { c.k = Math.min(1, c.k + dt / 6); c.f.lift = up * (1 - c.k) + 0.6 * c.k; if (!c.f.anim) c.f.play('walk', 1.2); if (c.k >= 1) { c.state = 'rope'; c.f.anim = null; c.f.ready = true; clapFight(c); } }
    if (c.state === 'climbing') { c.k = Math.min(1, c.k + dt / 4); c.f.lift = 0.6 + (up - 0.6) * c.k; if (!c.f.anim) c.f.play('walk', 1.0); if (c.k >= 1) { c.state = 'bell'; c.f.mesh.visible = false; c.f.anim = null; } }
    if (c.pk && c.pk.spent) { const d0 = c.pk.dogs[0]; c.pk = null; if (d0.fled) { c.state = 'climbing'; c.k = 0; } else if (d0.down) { c.state = 'dead'; c.f.lift = 0; } }
    if (c.f.mesh.visible) c.f.update(dt); }
  state.clapState = claps.map((c) => c.state);
}
function clapRing() { const lead = party[0], c = claps.find((q) => Math.hypot(lead.pos.x - q.at[0], lead.pos.z - q.at[1]) < 2.4); if (!c) return false;
  if (c.state !== 'bell') { say(c.state === 'dead' ? 'It lies at the rope\'s foot. The bell above is only a bell.' : 'It is on the rope.'); return true; }
  c.state = 'coming'; c.k = 0; c.f.mesh.visible = true; say('Rung from the foot. The bell gives a wool note, a thud like a struck sack. Then something pale comes down the rope.'); return true; }
function clapFight(c) { const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Clapperhang'); if (!kind) return;
  const m = /\+(\d+), (\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/.exec(kind.block.attacks), dmg = [+m[2], +m[3], (m[4] === '-' ? -1 : 1) * (+m[5] || 0)];
  const data = { id: 'clap', name: 'Clapperhang', kind: 'beast', kindName: 'Clapperhang', size: kind.size, hp: Math.floor(kind.block.hit_points / 2), ac: kind.block.armour_class, dex: 4, atk: +m[1], dmg, chop: dmg, blow: 'Pseudopod', breaks: true, challenge: kind.block.challenge };
  c.pk = { place: c.t.place, kind: 'clapperhang', kindName: 'Clapperhang', what: 'a clapperhang in the bell', when: 'always', home: c.at, dogs: [{ fig: c.f, data, gone: false }], counter: 'On the rope it is slow, and it can be killed.', state: 'rest', t: 0, spent: false };
  startFight(c.pk); }
// Slabfleece on the drove road (z2-79), "thirty or so" (its sheet): the flock grazes on the road and gives way before
// the company (the flock is wary); the old ram does not. Come within five paces of him and he charges (the bestiary: the
// rams are not wary): the fight under kinds.json, the SRD Giant goat with the felt's Armour Class of 14. "Give them the
// road" is the sheet's counsel; going round costs nothing. Not played: the blind-horn side, and a wall or a drop at
// your side, because the fight does not yet know sides. Twenty-nine ewes and the one ram are new.
const slabFlocks = [];
const NUMW = { ten: 10, twenty: 20, thirty: 30, forty: 40 };
function setSlabs(zoneData, where) {
  for (const sh of zoneData.sheets.values()) { const h = (sh.hunts || []).find((x) => /slabfleece/i.test(x.what || '')); if (!h) continue; const w = where(sh); if (!w || slabFlocks.some((q) => q.place === w.id)) continue;
    const nm = /\b(ten|twenty|thirty|forty)\b/i.exec(h.what), n = nm ? NUMW[nm[1].toLowerCase()] : 12, rnd = makeRng(w.n * 313 + 9), sheep = [];
    for (let a = 0; a < 400 && sheep.length < n; a++) { const ang = rnd() * 6.283, r = 2 + rnd() * 16, x = w.at[0] + Math.cos(ang) * r, z = w.at[1] + Math.sin(ang) * r * 0.7; if (!dry(x, z) || blocked(x, z)) continue;
      const f = new Fig('slabfleece', x, z, rnd() < 0.5 ? 1 : -1); f.speed = 1.6; f.t = rnd() * 5; const ram = sheep.length === 0; if (!ram) f.small = 0.84; f.update(0); sheep.push({ f, ram, home: [x, z] }); }
    slabFlocks.push({ place: w.id, sheep, said: false, spent: false, pk: null }); }
  state.slabs = slabFlocks.map((q) => q.place + ':' + q.sheep.length);
}
function slabStep(dt) { const lead = party[0];
  for (const fl of slabFlocks) { const ram = fl.sheep.find((s) => s.ram), dr = ram ? Math.hypot(lead.pos.x - ram.f.pos.x, lead.pos.z - ram.f.pos.z) : 1e9; if (dr > 90) continue;
    if (dr < 34 && !fl.said) { fl.said = true; say('Slabfleece on the drove road, thirty or so, and a clacking like boards when they move. Give them the road.'); }
    for (const s of fl.sheep) { const f = s.f; if (s.down) { f.update(dt); continue; } const d = Math.hypot(lead.pos.x - f.pos.x, lead.pos.z - f.pos.z);
      if (!s.ram && d < 9 && mode === 'walk') { const ax = f.pos.x - lead.pos.x, az = f.pos.z - lead.pos.z, L = Math.hypot(ax, az) || 1, tx = f.pos.x + ax / L * 7, tz = f.pos.z + az / L * 7; if (dry(tx, tz) && !blocked(tx, tz)) f.to = new THREE.Vector3(tx, 0, tz); f.ready = true; }      // the flock gives way
      else if (s.ram) { f.ready = d < 14; if (f.ready) f.face = Math.sign(lead.pos.x - f.pos.x) || f.face; }
      else f.ready = false;
      f.update(dt, 2.2); }
    if (ram && !fl.spent && !fl.pk && dr < 5 && mode === 'walk') slabFight(fl, ram);
    if (fl.pk && fl.pk.spent) { const d0 = fl.pk.dogs[0]; if (d0.down) ram.down = true; fl.spent = true; fl.pk = null; } }
}
// a wall or a drop at the company's side (new): something solid within a pace and a half of the lead (a drystone wall,
// a building), or ground falling away more than a metre and a half within three paces
function wallOrDrop(x, z) { if (clearance(x, z) < 1.5) return 'a wall'; const h0 = height(x, z); for (let a = 0; a < 8; a++) { const hx = x + Math.cos(a * 0.785) * 2.8, hz = z + Math.sin(a * 0.785) * 2.8; if (h0 - height(hx, hz) > 1.5) return 'a drop'; } return null; }
function slabFight(fl, ram) { const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Slabfleece'); if (!kind) return;
  const m = /\+(\d+), (\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/.exec(kind.block.attacks), dmg = [+m[2], +m[3], (m[4] === '-' ? -1 : 1) * (+m[5] || 0)];
  const data = { id: 'ram', name: 'The old ram', kind: 'beast', kindName: 'Slabfleece', size: kind.size, hp: kind.block.hit_points, ac: 14, dex: kind.block.abilities.dex, atk: +m[1], dmg, chop: dmg, blow: 'Ram', breaks: true, challenge: kind.block.challenge, charge: true, blind: 'right' };      // one horn over its right eye (which side is new)
  ram.f.play('attack', 0.7); const side = wallOrDrop(party[0].pos.x, party[0].pos.z); fl.pk = { place: fl.place, kind: 'slabfleece', kindName: 'Slabfleece', what: 'slabfleece', when: 'always', home: ram.home, dogs: [{ fig: ram.f, data, gone: false }], counter: `${kind.counter} One horn has closed over its right eye: come at it from that side.${side ? ' There is ' + side + ' at your side.' : ''}`, state: 'rest', t: 0, spent: false, sides: { wall: !!side } };
  startFight(fl.pk); }
// Glass-pike in Hollowmere's lake (hollowmere-dam-5): slim fish a hand long with flesh so clear the spine shows; a
// shoal is a drift of small shadows with nothing casting them (the bestiary). They do not attack people (kinds.json).
// Shown as the Forge brief's shoal of faint shadows by the drowned tower's top, drifting; not by night (new: three
// shoals of fourteen).
const shoals = [];
function setPike(zoneData) { if (!dam || !dam.towerTop) return; if (![...zoneData.sheets.values()].some((sh) => (sh.hunts || []).some((h) => /glass-pike/i.test(h.what || '')))) return;
  root.updateMatrixWorld(true); const c = new THREE.Vector3(); dam.towerTop.getWorldPosition(c); const y = c.y + (dam.lakeY + 0.03 - (dam.towerTop.position.y)) , geo = new THREE.PlaneGeometry(0.16, 0.035), mat = new THREE.MeshBasicMaterial({ color: 0x0c1012, transparent: true, opacity: 0.4, depthWrite: false });
  for (let s = 0; s < 3; s++) { const fish = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; root.add(m); fish.push({ m, o: [Math.sin(i * 2.4) * 0.6, Math.cos(i * 1.7) * 0.45], ph: i * 0.4 }); } shoals.push({ fish, cx: c.x, cz: c.z, y, r: 6 + s * 3, sp: 0.06 + s * 0.02, a0: s * 2.1 }); }
  state.shoals = shoals.length; }
let pikeSaid = false;
function pikeStep(dt) { if (!shoals.length) return; const lead = party[0], on = clock.part !== 'night';
  for (const s of shoals) { const a = s.a0 + tNow * s.sp, x = s.cx + Math.cos(a) * s.r, z = s.cz + Math.sin(a) * s.r * 0.7, dir = a + Math.PI / 2;
    for (const f of s.fish) { f.m.visible = on; f.m.position.set(x + f.o[0] + Math.sin(tNow * 1.3 + f.ph) * 0.12, s.y, z + f.o[1] + Math.cos(tNow * 1.1 + f.ph) * 0.1); f.m.rotation.z = -dir; } }
  if (!pikeSaid && on && Math.hypot(lead.pos.x - shoals[0].cx, lead.pos.z - shoals[0].cz) < 30) { pikeSaid = true; say('Under the still water, a drift of small shadows with nothing casting them: glass-pike.'); } }
function takeLime() { const c = gal && gal.cart; if (!c || state.limeTaken) return false; const lead = party[0]; if (Math.hypot(lead.pos.x - c.x, lead.pos.z - c.z) > 3) return false;
  state.limeTaken = true; state.lime = (state.lime || 0) + 2; c.sacks.visible = false; say('Two sacks of lime in the overturned handcart. They whiten everything they touch. Taken.'); return true; }
function crawlerStep(dt) {
  const C = crawler; if (!C) return; const f = C.dogs[0].fig, lead = party[0];
  if (C.state === 'wait') { f.mesh.visible = f.shadow.visible = false; if (mode !== 'walk' || story.run) return; const g = galAt(lead.pos.x, lead.pos.z); if (!g || !g.in || Math.abs(g.d) > 4.7) return;
    if (!C.told && Math.abs(g.s - C.sD) < 14) { C.told = true; say('Dust falls from a crack in the vault. A weight shifts overhead.'); }
    if (Math.abs(g.s - C.sD) < 2.6) { C.state = 'drop'; C.t = 0; const [x, z] = gal.atFn(Math.max(0, Math.min(gal.L, g.s + (g.s < C.sD ? 2.4 : -2.4))), 0.8); f.pos.set(x, 0, z); f.lift = 5.8; f.face = Math.sign(lead.pos.x - x) || 1; f.mesh.visible = f.shadow.visible = true; say('It drops out of the roof.'); } return; }
  if (C.state === 'drop') { C.t += dt; f.lift = Math.max(0, 5.8 * (1 - (C.t / 0.45) ** 2)); f.update(dt); if (C.t >= 0.45) { f.lift = 0; C.state = 'fight'; startFight(C); } return; }
  if (C.state === 'home') { f.mesh.visible = f.shadow.visible = true; const [hx, hz] = C.home; if (Math.hypot(f.pos.x - hx, f.pos.z - hz) > 0.5) { f.to = new THREE.Vector3(hx, 0, hz); f.update(dt, 1.4); } else { C.t += dt; f.to = null; f.lift = Math.min(5.8, C.t * 4); f.update(dt); if (f.lift >= 5.8) { C.state = 'gone'; f.mesh.visible = f.shadow.visible = false; } } return; }      // it goes back to its crack, coughing, and climbs up into the roof-space
  if (C.state === 'fight' && C.spent && !C.dogs[0].down && !C.dogs[0].fled) { C.state = 'home'; C.t = 0; }      // it won: it goes home with what it has
  if (C.state === 'gone') f.mesh.visible = f.shadow.visible = false;
}
// ---- orks in the Bell Road's country (lore/bestiary.md, Orks). A road-pack comes south on the Bell Road in silence
// "this winter" (the zone sheet's hunting ground): prints all one way, nothing heard before it. Its sheet's counsel is
// the counter: get off the road and above it. On the road, or off it but not above it, the pack finds the company by
// smell (keen) and fights. It moves under the cinder-squall and in every weather but the Dead Calm, when orks go
// utterly silent: then it halts where it is. Another pack dens in Saint Vey's Fold's rear range, behind its packed
// doors, and lets nothing in. Their numbers are the Causeway's orks (the SRD Orc footing in kinds.json). New and by
// rule: a road-pack of four (three cleavers and a shield), a walking pace of 1.3 m/s, the stretch of road it walks (from
// the hunting ground's mark to the road's south end, then again), 12 m of smell, "above" as 8 m off the way and half a metre up.
const orkPacks = [];
function setOrks(zoneData) {
  if (!slice || !R || !/^z[12]$/.test(R.zone)) return; const base = slice.enemies, ork = rules && [...rules.kinds.values()].find((k) => k.name === 'Ork'), mk = (i, j) => ({ ...base[j], id: 'ok' + orkPacks.length + '-' + i, challenge: ork ? ork.block.challenge : '1/2' });
  for (const sh of zoneData.sheets.values()) { const h = (sh.hunts || []).find((x) => /\bork pack/i.test(x.what || '')); if (!h) continue;
    if (/this thaw/i.test(h.when || '')) continue;      // a thaw line waits for the thaw
    const road = /coming south|on the greystair road/i.test(h.what) || (R.zone === 'z1' && /greystair road/i.test(sh.name || '')), dogs = [];
    if (road && R.zone === 'z1' && sh.cell) { const gp = R.places.find((q) => /greystair road/i.test(q.name)) || { at: sh.cell }, rt = R.routes.filter((r) => r.kind === 'road').map((r) => ({ r, b: Math.min(...r.pts.map((q) => Math.hypot(q[0] - gp.at[0], q[1] - gp.at[1]))) })).sort((a, b) => a.b - b.b)[0]; if (!rt || orkPacks.some((q) => q.route === rt.r)) continue;      // the Greystair road: the road nearest the place named for it
      // the Greystair road: one pack walking it each way between the fork and its far end, in silence (new: the count, four to a pack as on the Bell Road, and the ways they walk)
      for (const back of [false, true]) { const path = back ? rt.r.pts.slice().reverse() : rt.r.pts.slice(), ds = [];
        for (let i = 0; i < 4; i++) { const f = new Fig(i === 3 ? 'ork-shield' : 'ork-cleaver', path[0][0] + (i % 2) * 1.2 - 0.6, path[0][1] - Math.floor(i / 2) * 1.6, 1); f.speed = 1.3; f.update(0); ds.push({ fig: f, data: mk(i, i === 3 ? 2 : 0), gone: false }); }
        orkPacks.push({ place: sh.id, route: rt.r, kind: 'ork', kindName: 'Orks', road: true, path, k: 0, u: back ? 0 : 0, dogs: ds, counter: 'Get off the road and above it.', state: 'walk', spent: false, told: false, tell: h.what.charAt(0).toUpperCase() + h.what.slice(1) + '.' }); }
      continue; }
    if (road && sh.cell) { const rt = R.routes.filter((r) => r.kind === 'road').map((r) => { let b = 1e9, bi = 0; r.pts.forEach((q, i) => { const d = Math.hypot(q[0] - sh.cell[0], q[1] - sh.cell[1]); if (d < b) { b = d; bi = i; } }); return { r, b, bi }; }).sort((a, b) => a.b - b.b)[0]; if (!rt) continue;
      const path = rt.r.pts.slice(rt.bi); if (path[path.length - 1][1] < path[0][1]) path.reverse(); if (path.length < 2) continue;
      for (let i = 0; i < 4; i++) { const f = new Fig(i === 3 ? 'ork-shield' : 'ork-cleaver', path[0][0] + (i % 2) * 1.2 - 0.6, path[0][1] - Math.floor(i / 2) * 1.6, 1); f.speed = 1.3; f.update(0); dogs.push({ fig: f, data: mk(i, i === 3 ? 2 : 0), gone: false }); }
      orkPacks.push({ place: sh.id, kind: 'ork', kindName: 'Orks', road: true, path, k: 0, u: 0, dogs, counter: 'Get off the road and above it.', state: 'walk', spent: false, told: false }); }
    else { const w = (() => { for (const L of lands) { const ar = L.areas.find((q) => q.room === sh.id); if (ar) { const c = areaMid(ar); return [L.at[0] + c[0], L.at[1] + c[1]]; } } return sh.cell || null; })(); if (!w) continue;
      for (let i = 0; i < 3; i++) { const f = new Fig(i === 2 ? 'ork-shield' : 'ork-cleaver', w[0] + (i - 1) * 1.6, w[1] + (i % 2) * 1.4, i % 2 ? 1 : -1); f.speed = 1.3; f.update(0); dogs.push({ fig: f, data: mk(i, i === 2 ? 2 : 0), gone: false }); }
      orkPacks.push({ place: sh.id, kind: 'ork', kindName: 'Orks', den: true, home: w, dogs, counter: 'They hold their den in silence.', state: 'den', spent: false }); } }
  state.orkPacks = orkPacks.map((q) => (q.road ? 'road@' : 'den@') + q.place);
}
function orkStep(dt) {
  const lead = party[0];
  for (const pk of orkPacks) { const live = pk.dogs.filter((d) => !d.gone); for (const d of pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = !d.gone && !(story.run && !pk.beat);
    if (pk.spent || mode !== 'walk' || story.run) { for (const d of live) if (!d.down) d.fig.update(dt); continue; }
    if (pk.den) { for (const d of live) { d.fig.ready = false; d.fig.update(dt); } if (Math.hypot(pk.home[0] - lead.pos.x, pk.home[1] - lead.pos.z) < 4) { pk.state = 'fight'; startFight(pk); } continue; }
    const calm = wx && wx.id === 'calm', P = pk.path;
    if (!calm) { pk.u += 1.3 * dt; while (pk.k < P.length - 1) { const L = Math.hypot(P[pk.k + 1][0] - P[pk.k][0], P[pk.k + 1][1] - P[pk.k][1]); if (pk.u < L) break; pk.u -= L; pk.k++; } if (pk.k >= P.length - 1) { pk.k = 0; pk.u = 0; for (const d of live) d.fig.pos.set(P[0][0], 0, P[0][1]); } }
    const a = P[pk.k], b = P[Math.min(P.length - 1, pk.k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.min(1, pk.u / L), hx = a[0] + (b[0] - a[0]) * t, hz = a[1] + (b[1] - a[1]) * t, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    live.forEach((d, i) => { const back = Math.floor(i / 2) * 1.6, side = (i % 2) * 1.2 - 0.6, tx = hx - ux * back - uz * side, tz = hz - uz * back + ux * side; d.fig.to = new THREE.Vector3(tx, 0, tz); d.fig.ready = !calm; d.fig.update(dt, calm ? 0 : 1.6); });
    const near = Math.hypot(hx - lead.pos.x, hz - lead.pos.z), nw = nearWay(lead.pos.x, lead.pos.z), above = nw.d > 8 && height(lead.pos.x, lead.pos.z) > height(hx, hz) + 0.5;
    state.orkHead = [Math.round(hx), Math.round(hz), Math.round(near)];
    if (!pk.told && near < 60) { pk.told = true; say(pk.tell || 'Silence where there should be birds. Prints in the road, all one way.'); }
    if (near < 12 && !above) { pk.state = 'fight'; startFight(pk); } }
  state.orkState = orkPacks.map((q) => q.state);
}
const HEAR = { calm: 1.6, hoarfrost: 1.25, squall: 0 };
function trollStep(dt) {
  const lead = party[0], moving = !!(party[0].to || keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright), running = moving && (keys.shift || state.run), k = wx ? (HEAR[wx.id] === undefined ? 1 : HEAR[wx.id]) : 1;
  for (const T of trolls) { const d = T.dogs[0], f = d.fig; f.mesh.visible = f.shadow.visible = !d.gone && !(story.run && !T.beat);
    if (T.spent || mode !== 'walk') { if (!d.down) f.update(dt); continue; }
    T.t += dt; const bare = T.beat && story.run && story.run.id === 'W10' ? (story.run.calm ? 0 : story.run.bare ? 0.5 : 1) : 1, reach = (running ? 14 : moving ? 6 : 0) * k * bare, near = Math.hypot(f.pos.x - lead.pos.x, f.pos.z - lead.pos.z);
    if (reach > 0 && near < reach) { const er = near * 0.35, ea = Math.sin(tNow * 12.9898 + T.home[0]) * 43758.5453 % 6.283; T.spot = [lead.pos.x + Math.cos(ea) * er, lead.pos.z + Math.sin(ea) * er]; T.heard = tNow; T.stone = false; if (T.beat) w10Heard(T); if (T.state === 'rest' || T.state === 'back') { T.state = 'go'; if (!T.told) { T.told = true; say('The stone on the shelf turns its head. Stand still and be stone.'); } } }
    if (T.beat && w10Sump(T, dt)) { f.update(dt, 2.9); continue; }
    if (T.state === 'go') { f.ready = true; const dd = Math.hypot(f.pos.x - T.spot[0], f.pos.z - T.spot[1]); if (dd > 1.3) f.to = new THREE.Vector3(T.spot[0], 0, T.spot[1]); else { f.to = null; T.state = 'pound'; T.pt = 0; f.play('attack', 1.1); } }
    else if (T.state === 'pound') { T.pt += dt; if (T.pt > 0.62 && !T.struck) { T.struck = true; if (party.some((q) => !q.away && Math.hypot(q.pos.x - T.spot[0], q.pos.z - T.spot[1]) < 2.1)) { if (T.beat) { w10Caught(T); } else { T.state = 'fight'; startFight(T); continue; } } }
      if (T.pt > 1.2) { T.struck = false; T.state = tNow - T.heard < 6 ? 'listen' : 'back'; } }
    else if (T.state === 'listen') { f.ready = true; f.to = null; if (tNow - T.heard >= 6) T.state = 'back'; else if (Math.hypot(f.pos.x - T.spot[0], f.pos.z - T.spot[1]) > 1.3) T.state = 'go'; }
    if (T.state === 'go' && tNow - T.heard > 6) T.state = 'back';
    if (T.state === 'back') { f.ready = false; if (Math.hypot(f.pos.x - T.home[0], f.pos.z - T.home[1]) > 0.8) f.to = new THREE.Vector3(T.home[0], 0, T.home[1]); else { f.to = null; T.state = 'rest'; } }
    f.update(dt, T.state === 'back' ? 2.2 : 2.9); }
  state.trollState = trolls.map((q) => q.state);
}
// below ground (Coldbarrow's drains): the goblins keep to their nest until the party comes within 30 m along the vaults,
// then come at it down the drain one behind another; there is no circling in a vault a stoop wide (new: the distance, the file)
function underHunt(dt) { const lead = party[0];
  for (const pk of packs) { if (!pk.below) continue; const live = pk.dogs.filter((d) => !d.gone); for (const d of pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = !d.gone;
    if (pk.spent || mode !== 'walk') { for (const d of live) if (!d.down) d.fig.update(dt); continue; }
    const dist = Math.hypot(pk.home[0] - lead.pos.x, pk.home[1] - lead.pos.z); pk.t += dt;
    if (dist > 30) { if (pk.state !== 'rest') pk.state = 'rest'; } else if (pk.state === 'rest') { pk.state = 'close'; pk.t = 0; say(SEEN.goblin || 'Scratching, everywhere.'); }
    live.forEach((d, i) => { const f = d.fig, tx = pk.state === 'rest' ? pk.home[0] + (i - live.length / 2) * 1.2 : lead.pos.x, tz = pk.state === 'rest' ? pk.home[1] : lead.pos.z;
      if (underFloor(tx, tz) !== null) f.to = new THREE.Vector3(tx, 0, tz); f.ready = pk.state !== 'rest'; f.update(dt, pk.state === 'rest' ? 1.2 : 3.4); });
    if (pk.state === 'close' && live.some((d) => d.fig.pos.distanceTo(lead.pos) < 3.0)) {      // the fight is the file in the vault, everyone on its middle line, as in Halwen's pipe
      const wr = under.walk.find((r) => inR(lead.pos.x - under.ox, lead.pos.z - under.oz, r)), axis = wr && wr[1][0] - wr[0][0] < wr[1][1] - wr[0][1] ? 'z' : 'x', g0 = live[0].fig, dir = (axis === 'x' ? Math.sign(g0.pos.x - lead.pos.x) : Math.sign(g0.pos.z - lead.pos.z)) || 1;
      pk.state = 'fight'; swarmFight(live, true, 'drains', [lead.pos.x, lead.pos.z], dir, axis, `Goblins, ${live.length}. Scratching, everywhere.`, { pipe: true }).drains = pk; } } }
function hunt(dt) {
  if (under && under.cur === 1) { underHunt(dt); return; }      // below the ground nothing of the country hunts the party; what lives below does
  if (bank && bank.cur === 1) return;
  const lead = party[0], outFor = (k) => !wx || OUT[k || 'greymaw'].includes(wx.id), held = state.indoors || litFires.some((f) => Math.hypot(f[0] - lead.pos.x, f[1] - lead.pos.z) < 5);
  for (const pk of packs) { if (pk.below) { for (const d of pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = false; continue; } if (pk.kind === 'boar') { boarStep(pk, dt); continue; } const live = pk.dogs.filter((d) => !d.gone), out = outFor(pk.kind) && hourFor(pk);
    if (story.run && pk !== story.run.pk && !pk.spent) { for (const d of pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = false; continue; }      // while a beat runs, its pack is the pack
    for (const d of pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = (out || d.down || pk.beat) && !d.gone;
    if (pk.spent || (!out && !pk.beat) || mode !== 'walk') { for (const d of live) if (!d.down) d.fig.update(dt); continue; }
    const dist = pk.beat ? 0 : Math.hypot(pk.home[0] - lead.pos.x, pk.home[1] - lead.pos.z); pk.t += dt;
    if (dist > 34 && pk.state !== 'rest' && !pk.beat) pk.state = 'rest';
    else if (dist <= 34 && pk.state === 'rest' && !pk.beat) { pk.state = 'circle'; pk.t = 0; say(SEEN[pk.kind || 'greymaw']); }
    live.forEach((d, i) => { const f = d.fig; let tx, tz;
      if (pk.state === 'rest') { tx = pk.home[0] + Math.cos(i * 2.2) * 1.6; tz = pk.home[1] + Math.sin(i * 2.2) * 1.2; f.ready = false; }
      else { const ang = pk.t * 0.35 + i * (6.283 / live.length), close = pk.state === 'close' && !held, rad = close ? 2.4 : held ? 10 : 11 - Math.min(5, pk.t * 0.4); tx = lead.pos.x + Math.cos(ang) * rad; tz = lead.pos.z + Math.sin(ang) * rad * 0.8; f.ready = true; }
      if (height(tx, tz) > WATER_Y + 0.05 && !blocked(tx, tz)) f.to = new THREE.Vector3(tx, 0, tz);        // they will not cross deep water
      f.update(dt, pk.state === 'rest' ? 1.2 : 3.4); });
    if (pk.beat) { const moving = party[0].to || keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright; pk.stand = moving ? 0 : pk.stand + dt; if (pk.state === 'circle' && pk.stand > 3 && !held) { pk.state = 'close'; say('You stood. They come in.'); } }
    else if (pk.state === 'circle' && pk.t > 7 && !held) pk.state = 'close';
    if (pk.state === 'close' && !held && live.some((d) => d.fig.pos.distanceTo(lead.pos) < 3.0)) { if (pk.beat === 'W1') w1Turns(pk); else startFight(pk); } }
  trollStep(dt); ogreStep(dt); gravenStep(dt); crawlerStep(dt); orkStep(dt); if (crawler) state.crawler.state = crawler.state; rookStep(dt); cowlStep(dt); fireStep(dt); sinkStep(dt); clapStep(dt); slabStep(dt); pikeStep(dt);
}

// ---- the pack's wall at the East Choke Point (the causeway plan's room 1, z3-22): tower rubble heaped across the
// road, one narrow gap on its north-east side, the plunder pile behind it, salt uppermost. The pack holds the gap in
// silence, always (its sheet). Folded in from the Causeway scene (main.js): its slots, its layout and the same Fight,
// with the passage rule, the Hang and the formations. Where each stone lies is by rule (new), as it was there.
const SLOTS = { file: [[0, 0], [-1.55, -0.35], [-3.1, 0.3]], wall: [[0, 0], [-0.15, -1.7], [-0.15, 1.7]], wedge: [[0.5, 0], [-0.95, -1.15], [-0.95, 1.15]], ring: [[0, 0], [-2.3, -0.1], [-1.15, 0.45]] };
const FKEYS = { z: 'file', x: 'wall', c: 'wedge', v: 'ring' };
let form = 'file';
const den = { place: 'z3-22', at: null, orks: {}, spent: false };
// words on stone and wood round the Watchhouse's ground, as lore/items-and-texts.md 4.2 gives them (where each stands, and its make, new)
// Halwen's Chapel of the Kept Hand, inside (sitting 109; lore/halwen-house-private-chapel.md, which calls itself proposed lore):
// five carved figures in shallow niches, their eyes, noses and mouths covered by strips of cloth tied behind the carving (Saint
// Edras at the centre, holding a flame; a woman carrying a water vessel; a watcher with a shuttered lamp; a kneeling soldier; a
// child holding an adult's empty glove); the waist-high rail sawn away for timber but for two uprights and the pale scar where
// a hand rested on the gate; the family's padded kneelers; the altar's worn corners, its lamp hollow and its base broken open and
// crudely replaced; and what lies between the altar and the wall (two pins, a bead, a folded cloth, a child's cup handle, bent
// nails, one cleaner and wrapped in pale thread). New: where each niche is, every shape, size and colour, the cloths' colours.
// the dining table's surviving half, still laid (sitting 110): the atlas's "the dining table still laid for a last meal, the silver gone
// and the plates left", on halwen-house.md's table cut in half and wedged under the beam. Plates set for the places along it, each
// with the cleaner wood where its knife and fork lay and were taken (new: how many places, their order, the marks).
function laidHalf(top, w, d) { const r = makeRng(1104), plate = new THREE.MeshLambertMaterial({ color: 0xd9d2c2 }), rim = new THREE.MeshLambertMaterial({ color: 0x5a6a7a }), clean = new THREE.MeshLambertMaterial({ color: 0xd4bc98 });
  const n = Math.max(2, Math.floor(w / 0.8)); for (let i = 0; i < n; i++) for (const side of [-1, 1]) { const x = -w / 2 + 0.45 + i * (w - 0.9) / Math.max(1, n - 1), z = side * (d / 2 - 0.3); if (r() < 0.12) continue;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.018, 16), plate); p.position.set(x + (r() - 0.5) * 0.04, 0.05, z); top.add(p); const rm = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.006, 4, 18), rim); rm.rotation.x = Math.PI / 2; rm.position.set(p.position.x, 0.06, z); top.add(rm);
    for (const o of [-0.2, 0.2]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.003, 0.2), clean); m.position.set(p.position.x + o, 0.0415, z); top.add(m); } } }
// Darnel Cross's common room (sitting 110; atlas and its fabric: "a maze of grey blankets on lines, each household's space marked by a pot and a
// bed-roll"; "seven households ... one hearth, shared by turns"; the nailed stair): seven spaces either side of an aisle under the beam,
// blankets hung on cords between them and half drawn across their fronts, a pot and a bed-roll in each, the one hearth at the aisle's
// east end, and the stair to the upper floor with boards nailed across it. New: the spaces' plan, the hearth's place, the stair's.
function darnelRoom(L, b) { const r = makeRng(1978 + 7), hx = b.half[0], hz = b.half[1], blanket = [0x2e2c2a, 0x363230, 0x2a2826, 0x3c3834].map((c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })), cord = new THREE.MeshLambertMaterial({ color: 0x3a342c }), M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; L.add(o); return o; };
  const hang = (ax, az, bx, bz, drop = 1.7) => { const l = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax); add(new THREE.BoxGeometry(l, 0.015, 0.015), cord, (ax + bx) / 2, 1.95, (az + bz) / 2, ry); const n = Math.max(1, Math.round(l / 1.3)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, cw = l / n - 0.05, hh = drop - r() * 0.25; const pg = new THREE.PlaneGeometry(cw, hh, 8, 4), pp = pg.attributes.position, ph = r() * 6; for (let k = 0; k < pp.count; k++) { const u = pp.getX(k) / cw, v = (hh / 2 - pp.getY(k)) / hh; pp.setZ(k, Math.sin(u * 9 + ph) * 0.05 * (0.4 + v)); if (v > 0.99) pp.setY(k, pp.getY(k) + Math.sin(u * 13 + ph) * 0.04); } pg.computeVertexNormals(); const o = add(pg, blanket[Math.floor(r() * 4)], ax + (bx - ax) * t, 1.95 - hh / 2, az + (bz - az) * t, ry); o.rotation.z = (r() - 0.5) * 0.03; } };      /* each blanket hangs in folds, its hem uneven */
  const xs = [-hx + 0.5, -5.6, -0.4, 4.6, hx - 3.2];      // north: four spaces between the west wall and the hearth's clear end
  const xsS = [-hx + 0.5, -7.0, -1.4, 4.0, hx - 3.2];     // south: three, the door's bay at -7..-1.4 left open as the way in
  for (const [list, zIn, zOut] of [[xs, hz - 0.45, 1.0], [xsS, -hz + 0.45, -1.0]]) { for (const x of list.slice(1, -1)) hang(x, zOut, x, zIn); for (let i = 0; i < list.length - 1; i++) { const a = list[i], c = list[i + 1]; if (zOut < 0 && a === -7.0) continue; hang(a + (i === 0 && zOut > 0 ? 1.8 : 0.2), zOut, a + (c - a) * 0.55 + (i === 0 && zOut > 0 ? 0.8 : 0), zOut, 1.6);      // the front, half drawn
      const mx = (a + c) / 2, mz = (zOut + zIn) / 2; add(new THREE.CylinderGeometry(0.24, 0.24, 1.7, 10), M([0x7a6a52, 0x5a5048, 0x8a7a62][i % 3]), mx - 0.3, 0.24, mz + (zIn > 0 ? 0.6 : -0.6), Math.PI / 2).rotation.z = Math.PI / 2;      // a bed-roll
      add(new THREE.LatheGeometry([[0, 0], [0.13, 0.01], [0.16, 0.1], [0.15, 0.2], [0.13, 0.24]].map(([p, q]) => new THREE.Vector2(p, q)), 12), M(i % 2 ? 0x3a3a38 : 0x6a4a30), mx + 0.8, 0, mz); } }      // and its household's pot
  { const fx = hx - 0.9, fz = 0; add(new THREE.BoxGeometry(1.4, 0.2, 2.0), M(0x8a8478), fx, 0.1, fz); add(new THREE.BoxGeometry(0.5, 2.6, 2.2), M(0x6a665e), hx - 0.25, 1.3, fz); const em = add(new THREE.BoxGeometry(0.7, 0.12, 0.9), new THREE.MeshLambertMaterial({ color: 0x3a2418, emissive: 0x7a2c08 }), fx, 0.26, fz); em.userData.fire = 1; for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 6), M(0x4a3a2c), fx - 0.1, 0.38, fz - 0.3 + i * 0.2, 0.3 * i).rotation.z = Math.PI / 2; }      // the one hearth, shared by turns
  { const sx = -hx + 0.9, z0 = 3.0; for (let i = 0; i < 12; i++) add(new THREE.BoxGeometry(1.0, 0.06, 0.32), M(0x6a5644), sx, 0.2 + i * 0.22, z0 + i * 0.25); for (const [yy, zz, ry] of [[0.55, 3.35, 0.2], [0.9, 3.7, -0.25], [1.3, 4.1, 0.12]]) add(new THREE.BoxGeometry(1.3, 0.12, 0.04), M(0x8a7458), sx, yy, zz, ry); }      // the stair, boards nailed across it
}
// the Last Gardens' storage shed (sitting 110; atlas: "where travellers' stores are inspected since a dead dog was found inside a grain
// sack"): a trestle where each sack is slit, probed and tied again, an iron probe, a sieve, the inspected sacks along the wall with a chalk
// stroke on each (new: the trestle, the tools, the stroke).
function gardenShed(G, cx, cz, y) { const r = makeRng(2290), M = (c) => new THREE.MeshLambertMaterial({ color: c }), add = (geo, m, x, yy, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(cx + x, y + yy, cz + z); o.rotation.y = ry; G.add(o); return o; };
  add(new THREE.BoxGeometry(2.4, 0.07, 0.9), M(0x7a6650), 0, 0.82, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(0.07, 0.8, 0.07), M(0x5a4a3a), sx * 1.05, 0.4, sz * 0.35);      // the trestle
  { const sk = add(new THREE.SphereGeometry(0.34, 12, 8), M(0xb8a888), -0.4, 1.05, 0); sk.scale.set(1.25, 0.55, 0.85); add(new THREE.BoxGeometry(0.5, 0.01, 0.04), M(0x2a2420), -0.4, 1.24, 0, 0.2); for (let i = 0; i < 40; i++) add(new THREE.BoxGeometry(0.03, 0.02, 0.02), M(0xc8b47a), 0.1 + r() * 0.6, 0.865, (r() - 0.5) * 0.6, r() * 3); }      // a sack slit along its top, grain spilled out on the boards
  add(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), M(0x4a4846), 0.7, 0.87, 0.25, 0).rotation.z = Math.PI / 2;      // the iron probe
  { const sv = add(new THREE.TorusGeometry(0.2, 0.025, 6, 16), M(0x6a5a46), 0.75, 0.88, -0.18); sv.rotation.x = Math.PI / 2; }      // a sieve
  for (let i = 0; i < 5; i++) { const sk = add(new THREE.SphereGeometry(0.3, 10, 8), M(0xa89878), -1.6 + i * 0.75, 0.3, 1.6); sk.scale.set(0.9, 1.1, 0.8); add(new THREE.BoxGeometry(0.03, 0.22, 0.01), M(0xece8de), -1.6 + i * 0.75, 0.36, 1.36, 0); } }      // the inspected sacks, each with its chalk stroke
// the Bell-Tender's House (sitting 110; atlas: "the roof drain, blocked: Edrin has the tools and cannot climb"; his father's stroke-book,
// which Edrin will lend): the drain's spout under the eave choked with ash and moss, the rods and hook he cannot use leaning under it;
// the stroke-book on a stool by the fire in the warm room (new: where each is).
function bellTender(L, b) { const M = (c) => new THREE.MeshLambertMaterial({ color: c }), add = (geo, m, x, y, z, rz = 0, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(0, ry, rz); L.add(o); return o; }, wh = (b.walls.find((w) => w.outer) || { h: 3 }).h, ex = b.half[0] + 0.45;      /* the east wall's outer face */
  add(new THREE.BoxGeometry(0.5, 0.16, 0.22), M(0x8a8478), ex + 0.25, wh - 0.1, -1.0); add(new THREE.BoxGeometry(0.2, 0.08, 0.16), M(0x3a3a2a), ex + 0.42, wh - 0.06, -1.0);      // the spout, choked
  for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.018, 0.018, 2.4, 6), M([0x6a5a46, 0x5a5048, 0x4a4846][i]), ex + 0.55 + i * 0.07, 1.15, -1.3 + i * 0.12, 0.42 - i * 0.04);      // the rods and the hook, leaning
  add(new THREE.BoxGeometry(0.06, 0.06, 0.22), M(0x4a4846), ex + 0.92, 2.28, -1.16, 0.42);
  { const f = b.marks.find((m) => m.t === 'fire') || { at: [0, 6] }, [fx, fz] = f.at; add(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 10), M(0x5a4a3a), fx + 1.3, 0.225, fz - 0.6); add(new THREE.BoxGeometry(0.2, 0.05, 0.26), M(0x4a3020), fx + 1.3, 0.475, fz - 0.6, 0, 0.3); add(new THREE.BoxGeometry(0.18, 0.012, 0.24), M(0x9a8c6c), fx + 1.3, 0.502, fz - 0.6, 0, 0.3); } }
// ---- sitting 112: the fen's rooms and props, only what was missing. The toll house (causeway-7): the bar's lifting
// chain, the toll table with the Watch's salt measure and tally-stick, the stool where somebody sits up with the hearth,
// the smoke hood and the flue the sheet says to look up, gnawed holes where the scratching is. Saint Ebbe's (atlas):
// the targe over the door, the pitch and tallow torches by it, the cleaner's broom, the vestry press locked, three jars
// in the oil store, the empty bell-cote, Wilkin's wooden horse. New: every shape, size, count and place but the atlas's.
function fenKit(G, seed) { const r = makeRng(seed), M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o }), add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); G.add(o); return o; }, bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const chain = (A, B, n, m) => { const D = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), D); for (let i = 0; i <= n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * 0.06; const l = add(new THREE.TorusGeometry(0.035, 0.011, 5, 8), m, A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag, A[2] + (B[2] - A[2]) * t); l.quaternion.copy(q); l.scale.x = 1.5; if (i % 2) l.rotateX(Math.PI / 2); } };      // a link's ring holds the chain's line; each next link turned a quarter
  const lean = (x, y, z, rx, rz, parts) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, 0, rz); G.add(g); for (const [geo, m, px, py, pz] of parts) { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); g.add(o); } return g; };
  const jar = (x, y, z, s, m) => { const pts = [[0, 0], [0.1, 0], [0.16, 0.06], [0.2, 0.22], [0.18, 0.38], [0.09, 0.46], [0.07, 0.52], [0.09, 0.55], [0, 0.55]].map(([a, b]) => new THREE.Vector2(a * s, b * s)); return add(new THREE.LatheGeometry(pts, 12), m, x, y, z); };
  return { r, M, add, bx, cyl, chain, jar, lean }; }
function tollHouse(L, b) { const { r, M, add, bx, cyl, chain } = fenKit(L, 1236), th = ((b.walls || []).find((w) => w.outer) || { thick: 0.6 }).thick / 2, hz = b.half[1], hx = b.half[0], iron = ironMat(0x2e2c2b), wood = M(0x4d3c2e), soot = M(0x1a1817), wh = (b.walls.find((w) => w.outer) || { h: 3 }).h;
  { const bar = b.marks.find((m) => m.t === 'table' && m.rect && Math.abs((m.rect[0][0] + m.rect[1][0]) / 2) > hx), cx = bar ? Math.max(bar.rect[0][0], bar.rect[1][0]) : -hx - 0.5, sx = Math.sign(cx) || -1;      // the bar's chain: from the bar's end by the house up to a ring on the wall beside the gate
    const ring = add(new THREE.TorusGeometry(0.07, 0.018, 6, 10), iron, sx * (hx + th + 0.06), 2.05, 1.9, 0, Math.PI / 2); add(bx(0.06, 0.1, 0.05), iron, sx * (hx + th + 0.03), 2.13, 1.9);
    chain([cx - sx * 0.35, 1.16, 0.05], [ring.position.x, 2.0, 1.9], 22, iron); add(bx(0.2, 0.05, 0.2), iron, cx - sx * 0.35, 1.13, 0.05); }
  { const tx = -hx + th + 0.85, tz = -hz + th + 0.38;      // the toll table against the north wall: a heavy plank top, the salt measure, the tally-stick, a dish worn black
    add(bx(1.6, 0.1, 0.72), M(0x5a4636), tx, 0.78, tz); for (const [a, c] of [[-0.7, -0.28], [0.7, -0.28], [-0.7, 0.28], [0.7, 0.28]]) add(bx(0.1, 0.73, 0.1), wood, tx + a, 0.37, tz + c);
    add(bx(0.3, 0.2, 0.3), M(0x6e5a44), tx - 0.4, 0.93, tz - 0.05); add(bx(0.26, 0.02, 0.26), M(0xd8d2c4), tx - 0.4, 1.02, tz - 0.05);      // the measure, a crust of salt in it
    const st = add(bx(0.7, 0.035, 0.035), M(0x8a7458), tx + 0.25, 0.85, tz + 0.12, 0, 0.12); for (let i = 0; i < 11; i++) add(bx(0.008, 0.04, 0.04), M(0x2a2018), tx - 0.05 + i * 0.05, 0.855, tz + 0.12 + i * 0.006);
    add(cyl(0.12, 0.09, 0.03, 12), M(0x2a2622), tx + 0.45, 0.85, tz - 0.12); }
  { const f = b.marks.find((m) => m.t === 'fire') || { at: [1, 2] }, [fx, fz] = f.at, wz = Math.sign(fz || 1) * hz, dz = Math.sign(wz);      // the hearth: a stone breast on the wall behind it, the hood over the fire, the flue going up dark
    const bf = wz - dz * (th + 0.42); add(bx(1.5, wh, 0.42), M(0x4e4a45), fx, wh / 2, wz - dz * (th + 0.21)); const hz2 = (fz + bf) / 2, hood = add(cyl(0.22, 0.72, 0.8, 4), soot, fx, 2.05, hz2, 0, Math.PI / 4); hood.scale.z = 0.8; add(bx(0.44, wh - 2.4, 0.44), soot, fx, 2.45 + (wh - 2.4) / 2, hz2);
    add(new THREE.PlaneGeometry(0.34, 0.34), M(0x050505), fx, 1.66, hz2, Math.PI / 2);      // the flue's mouth from below: nothing to see but black
    const sl = add(new THREE.PlaneGeometry(1.3, 1.5), M(0x0c0a09, { transparent: true, opacity: 0.7 }), fx, 1.0, bf - dz * 0.01, 0, dz > 0 ? Math.PI : 0); sl.renderOrder = 1;      // soot up the breast
    const sx = fx + 0.95, sz = fz - dz * 0.7; add(cyl(0.2, 0.22, 0.05, 10), wood, sx, 0.46, sz); for (let i = 0; i < 3; i++) { const a = i * 2.1; add(cyl(0.025, 0.03, 0.46, 6), wood, sx + Math.cos(a) * 0.14, 0.23, sz + Math.sin(a) * 0.14, Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); }      // the stool where somebody sits up with it
    add(bx(0.36, 0.08, 0.3), M(0x2e2a26), sx, 0.52, sz, 0, 0.3); add(cyl(0.05, 0.05, 1.3, 6), M(0x3a2e24), sx + 0.4, 0.6, sz + 0.2, 0, 0, 0.35); }      // a blanket folded on it, a poker leaned by
  { const n = b.marks.find((m) => m.t === 'nest') || { at: [-1, 2] }, [nx, nz] = n.at, wz = Math.sign(nz || 1) * (hz - th - 0.005);      // the scratching: gnawed holes at the foot of the wall by the nest
    for (const [o, s] of [[-0.5, 1], [0.15, 0.7], [0.6, 0.85]]) { const g = add(new THREE.CircleGeometry(0.09 * s, 10, 0, Math.PI), M(0x060505), nx + o, 0.005, wz, 0, nz > 0 ? Math.PI : 0); g.scale.x = 1.2; for (let i = 0; i < 4; i++) add(bx(0.03, 0.005, 0.07), M(0x8a7a64), nx + o + (r() - 0.5) * 0.3, 0.006, wz - Math.sign(nz) * (0.12 + r() * 0.15), 0, r() * 3); } } }
function ebbeChapel(L, b) { const { r, M, add, bx, cyl, jar, lean } = fenKit(L, 1033), th = ((b.walls || []).find((w) => w.outer) || { thick: 0.6 }).thick / 2, hx = b.half[0], hz = b.half[1], wood = M(0x5a4636), iron = ironMat(0x2e2c2b), d = b.main_door || { at: [-hx, 0], along: 'z' }, sx = Math.sign(d.at[0]) || -1, dh = b.door_h || 1.9, wh = (b.walls.find((w) => w.outer) || { h: 3 }).h;
  { const x = d.at[0] + sx * (th + 0.05), y = dh + (wh - dh) / 2 + 0.05; const t = add(cyl(0.34, 0.34, 0.06, 18), M(0x4e3d2c), x, y, d.at[1], 0, 0, Math.PI / 2);      // the targe over the door, for the soldier-saints who held gateways
    add(new THREE.TorusGeometry(0.33, 0.025, 6, 20), iron, x + sx * 0.03, y, d.at[1], 0, Math.PI / 2); const boss = add(new THREE.SphereGeometry(0.09, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4a4440), x + sx * 0.04, y, d.at[1], 0, 0, -sx * Math.PI / 2); boss.scale.y = 0.7;
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; add(bx(0.012, 0.012, 0.012), iron, x + sx * 0.04, y + Math.cos(a) * 0.24, d.at[1] + Math.sin(a) * 0.24); } add(bx(0.03, 0.18, 0.04), M(0x3a2c22), x - sx * 0.01, y + 0.4, d.at[1]); t.userData.targe = true; }
  { const ix = d.at[0] - sx * (th + 0.3), cz = d.at[1] + 1.55 + 0.6;      // inside by the door: the pitch pot and the tallow torches, there to be taken and replaced
    add(cyl(0.16, 0.14, 0.3, 12), M(0x2a2420), ix, 0.15, cz); add(cyl(0.145, 0.145, 0.01, 12), M(0x0c0a09), ix, 0.295, cz); add(cyl(0.012, 0.012, 0.42, 5), wood, ix + 0.05, 0.42, cz, 0.3, 0, 0.2);
    for (let i = 0; i < 7; i++) lean(d.at[0] - sx * (th + 0.1), 0, cz + 0.32 + i * 0.07, (r() - 0.5) * 0.08, -sx * (0.13 + r() * 0.05), [[cyl(0.02, 0.022, 0.62, 6), M(0x6a5a46), 0, 0.31, 0], [cyl(0.036, 0.03, 0.15, 6), M(0x2a2218), 0, 0.64, 0]]); }      // tallow torches dipped like lamp-wicks, heads up
  lean(d.at[0] - sx * (th + 0.22), 0, d.at[1] - 2.0, 0.05, -sx * 0.2, [[cyl(0.017, 0.017, 1.3, 6), M(0x7a6a52), 0, 0.95, 0], [bx(0.08, 0.32, 0.26), M(0x8a7a52), 0, 0.16, 0]]);      // the cleaner's broom, by the door
  for (let i = 0; i < 9; i++) { const along = i < 5, x = along ? -hx + 2 + r() * (hx * 2 - 12) : -hx + th + 0.1, z = along ? (r() < 0.5 ? -hz + th + 0.1 : hz - th - 0.1) : -hz + 1 + r() * (hz * 2 - 2); const dd = add(bx(along ? 0.9 + r() : 0.18, 0.012, along ? 0.18 : 0.9 + r()), M(0xa29a8c, { transparent: true, opacity: 0.6 }), x, 0.008, z); }      // a season's dust drifted at the walls' foot of a swept floor
  { const pr = b.marks.find((m) => m.t === 'loot' && /press/.test(m.label || '')); if (pr) { const [px, pz] = pr.at, X = Math.max(-hx + 0.1, Math.min(hx - 0.1, px)), Z = Math.max(-hz + 0.1, Math.min(hz - 0.1, pz)); add(bx(0.05, 0.16, 0.02), iron, X + 0.08, 1.02, Z + 0.27); add(new THREE.TorusGeometry(0.035, 0.012, 5, 10, Math.PI), iron, X + 0.08, 0.96, Z + 0.285, 0, 0, Math.PI); add(bx(0.08, 0.07, 0.03), iron, X + 0.08, 0.92, Z + 0.29); } }      // the press locked: hasp and padlock
  { const os = (b.areas || []).find((a) => a.name === 'oil store' && a.rect); if (os) { const [[x0, z0], [x1, z1]] = os.rect, cx = (x0 + x1) / 2, z = z1 - th - 0.28; add(bx(2.8, 0.06, 0.5), wood, cx, 0.45, z); for (const o of [-1.3, 1.3]) add(bx(0.06, 0.45, 0.45), wood, cx + o, 0.22, z);
    const clay = [M(0x8a6a4a), M(0x7e5e42), M(0x92704e)]; for (let i = 0; i < 3; i++) jar(cx - 0.9 + i * 0.6, 0.48, z, 1.0 + (i === 1 ? 0.1 : 0), clay[i]);      // three jars left
    for (let i = 0; i < 2; i++) { const g = add(new THREE.RingGeometry(0.13, 0.2, 14), M(0x3a3430), cx + 0.9 + i * 0.5 - 0.25, 0.49, z, -Math.PI / 2); } } }      // and the rings where others stood
  if (b.roofMesh) { const g = new THREE.Group(), st = M(0x8c877e), y = wh + Math.max(1.4, Math.min(hx, hz) * 0.55); g.position.set(-hx, y - 0.05, 0); b.roofMesh.add(g);      // the bell-cote on the west gable, empty: the bell was taken down and buried in S.1
    const p = (geo, x, yy, z) => { const o = new THREE.Mesh(geo, st); o.position.set(x, yy, z); g.add(o); return o; }; p(bx(0.55, 0.24, 1.25), 0, 0.12, 0); for (const o of [-0.46, 0.46]) p(bx(0.45, 1.0, 0.3), 0, 0.74, o); p(bx(0.6, 0.2, 1.35), 0, 1.34, 0); const cap = p(new THREE.ConeGeometry(0.62, 0.5, 4), 0, 1.69, 0); cap.rotation.y = Math.PI / 4; cap.scale.x = 0.55;
    p(bx(0.05, 0.05, 0.62), 0, 1.15, 0).material = iron; }      // the iron bar the bell hung from, and nothing on it
}
// Wilkin's grave (atlas: "buried under a wooden horse"): a carved horse on the mound's head, the wood gone silver, one foreleg
// broken short so it stands crooked (new: its size, its look and the leg; the hook is to replace it).
function woodenHorse(L, x, z) { const { M, add, bx } = fenKit(L, 1041), w = M(0x5e5a54), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(0, 0.4, 0.07); L.add(g);
  const a = (geo, px, py, pz, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, w); o.position.set(px, py, pz); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  a(bx(0.62, 0.22, 0.2), 0, 0.5, 0); a(bx(0.14, 0.34, 0.13), 0.31, 0.68, 0, 0, -0.5); a(bx(0.24, 0.12, 0.12), 0.43, 0.83, 0, 0, 0.35); a(bx(0.04, 0.08, 0.04), 0.38, 0.92, 0.04); a(bx(0.04, 0.08, 0.04), 0.38, 0.92, -0.04);      // body, neck, head, ears
  for (const [lx, lz, ln] of [[0.24, 0.07, 0.4], [0.24, -0.07, 0.22], [-0.24, 0.07, 0.4], [-0.24, -0.07, 0.4]]) a(bx(0.07, ln, 0.07), lx, 0.4 - ln / 2, lz);      // one foreleg broken short
  a(bx(0.05, 0.22, 0.04), -0.33, 0.44, 0, 0, 0.6); a(bx(0.12, 0.03, 0.1), 0.0, 0.62, 0); }
// the Drowned Lantern, what was missing (atlas and its sheets): the front steps going down into the water, the brew-cellar's
// eels and the old brewing tuns standing in the black water, the healer's needles with the Watchhouse's rope. New: the
// steps' side and size, the tuns, how many eels show.
function lanternMore(s) { const { r, M, add, bx, cyl } = fenKit(s.top, 1912), st = M(0x5f5b54), wet = M(0x3a3f36), [[tx0, tz0], [tx1]] = s.tap, cx = (tx0 + tx1) / 2;
  { const z0 = Math.min(tz0, ...s.ground.map((p) => p[1])) + 1.2, n = 7; for (let i = 0; i < n; i++) { const y = ISLAND_Y - 0.11 - i * 0.24, z = z0 - i * 0.9; add(bx(4.6 - i * 0.05, 0.24, 0.92), i > 2 ? wet : st, cx, y, z).rotation.z = (r() - 0.5) * 0.02; }      /* green-black where the water reaches */      // the front steps from the water
    for (const o of [-2.55, 2.55]) for (let i = 0; i < n; i++) add(bx(0.5, 0.7 - i * 0.07, 0.92), i > 2 ? wet : M(0x55514b), cx + o, ISLAND_Y - 0.1 - i * 0.24, z0 - i * 0.9);
    for (let i = 0; i < 3; i++) { const sc = add(new THREE.PlaneGeometry(4.2, 0.18), M(0xb8bcb4, { transparent: true, opacity: 0.14, depthWrite: false }), cx, WATER_Y + 0.02, z0 - 4.2 - i * 0.9 + r() * 0.2, -Math.PI / 2); sc.scale.y = 0.5; } }      // the water lapping them
  { const G = s.low, k = fenKit(G, 1913), [[bx0, bz0], [bx1, bz1]] = s.brew, wy = s.brewY + 0.9;
    for (const [x, z, tilt] of [[bx0 + 3, bz1 - 2.2, 0], [bx0 + 6, bz1 - 2.4, 0.08], [bx1 - 4, bz1 - 2.2, 0.32]]) { const t = k.add(k.cyl(1.05, 1.15, 2.2, 16), k.M(0x5a4a38, { emissive: 0x0b0806 }), x, wy - 0.45, z, tilt, 0, tilt * 0.4); for (const hy of [-0.75, 0.0, 0.75]) { const h = k.add(new THREE.TorusGeometry(1.12, 0.035, 5, 20), k.M(0x24201c), 0, hy, 0, Math.PI / 2); t.remove(h); h.position.set(0, hy, 0); t.add(h); } }      // the tuns, standing in the water
    for (let i = 0; i < 3; i++) { const st2 = k.add(k.bx(0.12, 0.04, 1.4), k.M(0x4a3c2e), bx0 + 9 + i * 3.5, wy + 0.01, bz0 + 4 + r() * 4, 0, r() * 3); }      // staves afloat
    const eel = k.M(0x2a2c20, { emissive: 0x060705 }); for (let i = 0; i < 4; i++) { const x0 = bx0 + 4 + r() * (bx1 - bx0 - 12), z0 = bz0 + 3 + r() * (bz1 - bz0 - 7), a = r() * 6.28, pts = []; for (let j = 0; j < 7; j++) { const t = j / 6; pts.push(new THREE.Vector3(x0 + Math.cos(a) * t * 1.6 - Math.sin(a) * Math.sin(t * 5) * 0.12, wy - 0.02 + Math.sin(t * Math.PI) * 0.04, z0 + Math.sin(a) * t * 1.6 + Math.cos(a) * Math.sin(t * 5) * 0.12)); }
      k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.045, 6, false), eel, 0, 0, 0); k.add(new THREE.RingGeometry(0.25, 0.29, 18), k.M(0x3a4448, { transparent: true, opacity: 0.6, depthWrite: false }), pts[3].x, wy + 0.005, pts[3].z, -Math.PI / 2); } }      // eels' backs breaking the black water, a ring round each
  { const G = s.low, k = fenKit(G, 1914), nd = (s.levels[1].marks || []).find((m) => m.t === 'loot' && /needle/.test(m.label || '')); if (nd) { const [mx, mz] = nd.at, y = s.levels[1].y; k.add(k.bx(0.42, 0.02, 0.26), k.M(0x8a7a62), mx + 0.9, y + 0.02, mz + 0.7, 0, 0.3); for (let i = 0; i < 6; i++) k.add(k.cyl(0.004, 0.004, 0.16, 4), k.M(0xb8bcc0), mx + 0.82 + i * 0.03, y + 0.04, mz + 0.7, Math.PI / 2, 0.3); } } }      // the healer's needles, in a cloth roll by the rope
// the Warm Rows (atlas: "hangings of reed matting, cooking holes dug down to the glow"): in each room a reed mat hung on the
// back wall, sleeping mats on the floor, a pot at the cooking hole's lip, peat-bricks stacked and bog-oak bowls on a plank,
// and a mat rolled half up over each doorway (new: every count, place and size).
function warmRows(G, b) { const { r, M, add, bx, cyl } = fenKit(G, 1857), ra = b.areas.find((a) => /Warm Rows/.test(a.name || '')); if (!ra || !ra.poly) return;
  const xs = ra.poly.map((p) => p[0]), X0 = Math.min(...xs), X1 = Math.max(...xs), walls = (b.walls || []).filter((w) => w.w < 3 && w.pts.length === 2 && Math.abs(w.pts[0][0] - w.pts[1][0]) < 0.1 && w.pts[0][0] > X0 && w.pts[0][0] < X1).map((w) => w.pts[0][0]).sort((p, q) => p - q);
  const front = (b.walls || []).find((w) => w.w < 3 && w.pts.length === 2 && Math.abs(w.pts[0][1] - w.pts[1][1]) < 0.1), fz = front ? front.pts[0][1] : 9, backZ = (x) => { const P = ra.poly; return P[0][1] + (P[1][1] - P[0][1]) * (x - P[0][0]) / (P[1][0] - P[0][0]); }, Y = (x, z) => b.y + b.fall(x, z);
  const mats = [0, 1, 2, 3].map((i) => { const m = new THREE.MeshLambertMaterial({ map: sharp(reedMat(i)), color: 0xc4b490, side: THREE.DoubleSide }); return m; }), bog = M(0x1c1814), peatB = [M(0x2e241c), M(0x382c22), M(0x261e18)];
  const cuts = [X0, ...walls, X1]; for (let i = 0; i < cuts.length - 1; i++) { const x0 = cuts[i] + 0.4, x1 = cuts[i + 1] - 0.4, xc = (x0 + x1) / 2, bz = backZ(xc) + 0.74, y = Y(xc, bz + 1), w = Math.min(3.4, x1 - x0 - 1.4); if (w < 1.2) continue;
    const hm = add(new THREE.PlaneGeometry(w, 2.1), mats[i % 4], xc, y + 1.35, bz + 0.02, 0, -Math.atan2(backZ(x1) - backZ(x0), x1 - x0)); add(cyl(0.035, 0.035, w + 0.3, 6), M(0x4a3c2c), xc, y + 2.42, bz + 0.05, 0, 0, Math.PI / 2);      // the hanging, on its pole
    for (let k = 0; k < 2; k++) { const mx = x0 + 1.1 + k * 1.15; if (mx > x1 - 0.6) break; add(new THREE.PlaneGeometry(0.85, 1.9), mats[(i + k + 1) % 4], mx, Y(mx, bz + 1.6) + 0.08, bz + 1.6, -Math.PI / 2); const roll = add(cyl(0.13, 0.13, 0.8, 8), M(0x4a4238), mx, Y(mx, bz + 0.85) + 0.17, bz + 0.85, 0, 0, Math.PI / 2); }      // sleeping mats, a blanket rolled at the head
    const fire = (b.marks || []).find((m) => m.t === 'fire' && m.at[0] > x0 && m.at[0] < x1); if (fire) { const [hx, hz] = fire.at, py = Y(hx, hz);      // a pot at the cooking hole's lip, on three stones
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.3; add(bx(0.16, 0.12, 0.14), M(0x4a443c), hx + 0.55 + Math.cos(a) * 0.17, py + 0.06, hz + Math.sin(a) * 0.17, 0, a); } const pot = add(new THREE.SphereGeometry(0.2, 12, 8), M(0x2a2622), hx + 0.55, py + 0.27, hz); pot.scale.y = 0.85; add(cyl(0.15, 0.17, 0.05, 12), M(0x1e1b18), hx + 0.55, py + 0.42, hz);
      add(cyl(0.012, 0.012, 0.5, 5), M(0x5a4a38), hx + 0.62, py + 0.55, hz + 0.05, 0.2, 0, -0.4); }
    { const px = x1 - 0.55, pz = fz - 1.4, py = Y(px, pz); for (let k = 0; k < 9; k++) add(bx(0.32, 0.12, 0.2), peatB[k % 3], px + ((k % 3) - 1) * 0.02, py + 0.06 + Math.floor(k / 3) * 0.12, pz + ((k % 3) - 1) * 0.22, 0, (r() - 0.5) * 0.1); }      // peat-bricks stacked by the wall
    if (i % 2 === 0) { const px = x0 + 0.35, pz = bz + 2.3, py = Y(px, pz); add(bx(0.32, 0.05, 1.2), M(0x5a4a38), px, py + 0.62, pz); for (const o of [-0.45, 0.45]) add(bx(0.3, 0.6, 0.06), M(0x4a3c2c), px, py + 0.3, pz + o);      // bog-oak bowls on a plank
      for (let k = 0; k < 3; k++) { const pts = [[0, 0], [0.08, 0], [0.12, 0.03], [0.13, 0.08], [0.115, 0.08], [0.1, 0.035], [0, 0.03]].map(([a, c]) => new THREE.Vector2(a * (1 + k * 0.15), c)); add(new THREE.LatheGeometry(pts, 14), bog, px, py + 0.645, pz - 0.38 + k * 0.38); } } }
  for (const d of b.doors || []) { if (Math.abs(d.at[1] - fz) > 0.5) continue; const y = Y(d.at[0], d.at[1]); add(cyl(0.12, 0.12, d.w + 0.2, 8), mats[1], d.at[0], y + 2.12, d.at[1] - 0.35, 0, 0, Math.PI / 2); add(new THREE.PlaneGeometry(d.w, 0.9), mats[2], d.at[0], y + 1.66, d.at[1] - 0.35); add(bx(0.03, 0.4, 0.02), M(0x3a2e22), d.at[0] - d.w / 2 + 0.2, y + 2.0, d.at[1] - 0.3); add(bx(0.03, 0.4, 0.02), M(0x3a2e22), d.at[0] + d.w / 2 - 0.2, y + 2.0, d.at[1] - 0.3); } }      // the mat over each doorway, rolled half up and tied
function keptHandChapel(G, rect, y, altarAt) { const [[x0, z0], [x1, z1]] = rect, r = makeRng(1090), M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const stoneF = M(0xb7ae9c), stoneD = M(0x3a3530), wood = M(0x5e4c3c), pale = M(0xc9b89a), iron = ironMat(0x3c3a38), cloths = [0xa89a80, 0x7a4038, 0x6e7068, 0x8a7a5a, 0x5a5e6a];
  const add = (grp, geo, m, x, yy, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, yy, z); o.rotation.set(rx, ry, rz); grp.add(o); return o; };
  const cyl = (rt, rb, h, n = 10) => new THREE.CylinderGeometry(rt, rb, h, n), bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), sph = (rr) => new THREE.SphereGeometry(rr, 12, 9);
  const figure = (kind, k) => { const g = new THREE.Group(), s = kind === 'child' ? 0.7 : kind === 'edras' ? 1.12 : 1, kneel = kind === 'soldier';
    const body = kneel ? 0.62 : 1.18, hy = (kneel ? 0.42 : 0) + body;      // the robe, or a kneeling soldier's body on his knee
    add(g, cyl(0.12 * s, 0.21 * s, body * s), stoneF, 0, (kneel ? 0.42 : 0) * s + body * s / 2, 0);
    if (kneel) { add(g, bx(0.24 * s, 0.42 * s, 0.5 * s), stoneF, 0, 0.21 * s, 0.08 * s); add(g, cyl(0.26 * s, 0.26 * s, 0.05 * s, 16), stoneF, -0.22 * s, 0.55 * s, 0.1 * s, 0, 0, Math.PI / 2); }      // the knee and his shield at his side
    const head = add(g, sph(0.11 * s), stoneF, 0, hy * s + 0.12 * s, 0);
    const cl = cloths[k % cloths.length], cm = new THREE.MeshLambertMaterial({ color: cl, side: THREE.DoubleSide });      // the strip over eyes, nose and mouth, tied behind
    add(g, new THREE.CylinderGeometry(0.117 * s, 0.112 * s, 0.11 * s, 16, 1, true, -1.5, 3.0), cm, 0, hy * s + 0.1 * s, 0); add(g, new THREE.CylinderGeometry(0.114 * s, 0.114 * s, 0.03 * s, 16, 1, true, 1.5, 3.3), cm, 0, hy * s + 0.12 * s, 0);
    for (const t of [-1, 1]) add(g, new THREE.PlaneGeometry(0.035 * s, 0.2 * s), cm, t * 0.025 * s, hy * s + 0.02 * s, -0.12 * s, 0.12, 0, t * 0.18);      // the tails of the knot
    const arm = (side, ex, ey, ez) => { const sx = side * 0.13 * s, sy = (hy - 0.08) * s, dx = ex * s - sx, dy = ey * s - sy, dz = ez * s, L2 = Math.hypot(dx, dy, dz), o = add(g, cyl(0.04 * s, 0.035 * s, L2, 6), stoneF, sx + dx / 2, sy + dy / 2, dz / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); add(g, sph(0.045 * s), stoneF, ex * s, ey * s, ez * s); };
    if (kind === 'edras') { arm(1, 0.1, hy + 0.12, 0.22); arm(-1, -0.16, hy - 0.45, 0.06); add(g, new THREE.ConeGeometry(0.045 * s, 0.17 * s, 8), stoneF, 0.1 * s, (hy + 0.25) * s, 0.22 * s); }      // the closed hand raised, the flame above it
    else if (kind === 'vessel') { arm(1, 0.16, hy - 0.42, 0.08); arm(-1, -0.2, hy - 0.3, 0.1); add(g, new THREE.LatheGeometry([[0, 0], [0.09, 0.02], [0.12, 0.14], [0.08, 0.26], [0.05, 0.3], [0.06, 0.33]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 10), stoneF, -0.24 * s, (hy - 0.5) * s, 0.1 * s); }
    else if (kind === 'watcher') { arm(1, 0.05, hy - 0.45, 0.24); arm(-1, -0.12, hy - 0.5, 0.18); add(g, bx(0.13 * s, 0.18 * s, 0.13 * s), stoneF, -0.02 * s, (hy - 0.4) * s, 0.24 * s); add(g, bx(0.02 * s, 0.12 * s, 0.135 * s), stoneD, -0.02 * s, (hy - 0.4) * s, 0.24 * s); }      // the shuttered lamp, its shutter's line
    else if (kind === 'soldier') { arm(1, 0.14, hy - 0.42, 0.14); arm(-1, -0.2, hy - 0.4, 0.08); add(g, bx(0.04 * s, 0.7 * s, 0.03 * s), stoneF, 0.14 * s, (hy - 0.62) * s, 0.16 * s); }      // a sword held point down
    else if (kind === 'child') { arm(1, 0.06, hy - 0.3, 0.22); arm(-1, -0.06, hy - 0.3, 0.22); const gl = new THREE.Group(); gl.position.set(0, (hy - 0.36) * s, 0.27 * s); g.add(gl); add(gl, bx(0.12, 0.1, 0.03), stoneF, 0, 0, 0); for (let f = 0; f < 4; f++) add(gl, bx(0.022, 0.12, 0.022), stoneF, -0.045 + f * 0.03, -0.1, 0.01, 0.35, 0, 0); add(gl, bx(0.022, 0.08, 0.022), stoneF, 0.075, -0.02, 0.01, 0, 0, -0.8); }      // an adult's glove, empty, its fingers hanging
    return g; };
  const niche = (kind, k, x, z, ry, w = 0.9, h = 2.0) => { const N = new THREE.Group(); N.position.set(x, y, z); N.rotation.y = ry; G.add(N);
    add(N, bx(w, h, 0.04), stoneD, 0, 0.35 + h / 2, -0.02); for (const t of [-1, 1]) add(N, bx(0.14, h + 0.1, 0.16), stoneF, t * (w / 2 + 0.07), 0.35 + h / 2, 0.06); add(N, bx(w + 0.42, 0.16, 0.22), stoneF, 0, 0.35 + h + 0.08, 0.06); add(N, bx(w + 0.3, 0.12, 0.3), stoneF, 0, 0.3, 0.1);      // the niche: its dark back, jambs, head and sill
    const f = figure(kind, k); f.position.set(0, 0.36, 0.06); N.add(f); };
  const zW = z0 + 0.36, xE = x1 - 0.36;
  niche('edras', 0, altarAt[0], zW, 0, 1.0, 2.25); niche('vessel', 1, x0 + 1.6, zW, 0); niche('watcher', 2, x0 + 3.1, zW, 0); niche('soldier', 3, xE, z0 + 1.6, -Math.PI / 2); niche('child', 4, xE, z0 + 3.1, -Math.PI / 2);
  // the rail: sawn away but for the gate's two uprights and the stubs of its posts
  const zr = altarAt[1] + 1.05, xm = altarAt[0];
  for (const t of [-1, 1]) { const u = add(G, bx(0.1, 0.95, 0.1), wood, xm + t * 0.48, y + 0.475, zr); u.userData.k = 1; } add(G, bx(0.06, 0.08, 0.104), pale, xm + 0.48, y + 0.86, zr);      // the pale scar where a hand rested opening the gate
  for (let x = x0 + 0.9; x < x1 - 0.6; x += 1.2) { if (Math.abs(x - xm) < 0.9) continue; add(G, bx(0.09, 0.16 + r() * 0.12, 0.09), wood, x, y + 0.1, zr); add(G, bx(0.091, 0.012, 0.091), pale, x, y + 0.2 + r() * 0.0, zr); }      // sawn stubs, their cut tops pale
  for (const t of [-1, 1]) { add(G, bx(0.9, 0.18, 0.34), wood, xm + t * 0.75, y + 0.09, zr - 0.42); add(G, bx(0.86, 0.06, 0.3), M(0x6a3a30), xm + t * 0.75, y + 0.21, zr - 0.42); }      // the family's padded kneelers, the cloth faded
  // the altar's worn corners and its lamp hollow, the base broken open and put back
  const [ax, az] = altarAt; for (const [cx, cz] of [[-0.68, 0.33], [0.68, 0.33], [-0.68, -0.33], [0.68, -0.33]]) add(G, bx(0.1, 0.03, 0.08), M(0xd8d0c0), ax + cx, y + 1.0, az + cz);
  add(G, new THREE.CylinderGeometry(0.1, 0.08, 0.02, 12), stoneD, ax, y + 1.0, az + 0.18);
  for (let i = 0; i < 5; i++) add(G, bx(0.22 + r() * 0.12, 0.16 + r() * 0.08, 0.06), M([0x8a8478, 0x9a9282, 0x7a746a][i % 3]), ax - 0.36 + (i % 3) * 0.26, y + 0.2 + Math.floor(i / 3) * 0.2, az + 0.36, 0, 0, (r() - 0.5) * 0.2);
  // behind the altar, against the wall
  const zb = az - 0.5, fl = y + 0.015;
  for (const dx of [-0.3, -0.18]) add(G, cyl(0.004, 0.004, 0.06, 4), iron, ax + dx, fl, zb - r() * 0.2, Math.PI / 2, r() * 3, 0);      // two pins
  add(G, sph(0.012), M(0x6a4a2a), ax - 0.05, fl + 0.01, zb - 0.15); add(G, bx(0.14, 0.02, 0.1), M(0x2e2824), ax + 0.12, fl + 0.01, zb - 0.1, 0, 0.3, 0);      // a bead; the darkened cloth, folded
  { const h2 = add(G, new THREE.TorusGeometry(0.03, 0.007, 5, 10, Math.PI), M(0xb4a88a), ax + 0.3, fl + 0.01, zb - 0.2); h2.rotation.x = -Math.PI / 2; }      // a child's cup handle
  for (let i = 0; i < 4; i++) { const nx = ax + 0.4 + i * 0.07, nz = zb - 0.1 - r() * 0.25; add(G, bx(0.004, 0.004, 0.05), iron, nx, fl, nz, 0, r() * 3, 0); add(G, bx(0.004, 0.004, 0.03), iron, nx + 0.02, fl, nz + 0.02, 0, r() * 3, 0); }      // bent nails
  { const nx = ax - 0.45, nz = zb - 0.12; add(G, bx(0.005, 0.005, 0.06), M(0x6a6660), nx, fl, nz, 0, 0.4, 0); add(G, cyl(0.007, 0.007, 0.025, 6), M(0xe8e2d0), nx, fl, nz, Math.PI / 2, 0.4, 0); }      // one cleaner, wrapped in pale thread
}
function fenWords() { const P = (id) => R.places.find((q) => q.id === id), word = (lines, w, h, size, x, y, z, ry, ink, lit) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: carvedTex(lines, 512, Math.round(512 * h / w), size, ink, lit), transparent: true, depthWrite: false })); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };
  const stoneM = new THREE.MeshLambertMaterial({ map: tex(gritTile(), 1, 1), color: 0x948f86 }), woodM = new THREE.MeshLambertMaterial({ map: tex(woodTile(), 1, 2), color: 0x6a5a4a }), boneM = new THREE.MeshLambertMaterial({ color: 0xa89d86 }), add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; root.add(o); return o; };
  { const p = P('z3-22'); if (p) { const [wx, wz] = p.at, z0 = wz - (ROAD_W / 2 + 1.2) - 1.1, x0 = wx - 5.2, h0 = height(x0, z0);      // the choke-point wall: the Watch's own road wall, its words cut on the road side
    add(new THREE.BoxGeometry(2.6, 1.1, 0.45), stoneM, x0, h0 + 0.5, z0); add(new THREE.BoxGeometry(2.7, 0.14, 0.55), stoneM, x0, h0 + 1.1, z0);
    word(['CAUSEWAY WATCH', 'HELD S.3 - S.29', 'NO RELIEF CAME. WE HELD IT ANYWAY.'], 2.3, 0.62, 30, x0, h0 + 0.58, z0 + 0.232, 0); } }
  { const p = P('z3-13'); if (p) { const x = p.at[0] + 9, z = p.at[1] - 1, h0 = height(x, z);      // the Spore Hollow board: a cart-board stuck upright at the Hollow's east edge
    const bd = add(new THREE.BoxGeometry(1.5, 0.62, 0.06), woodM, x, h0 + 0.8, z, -Math.PI / 2 + 0.15); bd.rotation.z = 0.06; for (const o of [-0.6, 0.6]) add(new THREE.BoxGeometry(0.09, 0.95, 0.09), woodM, x + Math.sin(0.15) * o, h0 + 0.42, z + Math.cos(0.15) * o * -1, 0);
    word(['SPORE HOLLOW', 'BURN. DO NOT BREATHE.', 'THREE DIED AT THE CART. WE KNOW TWO NAMES.'], 1.42, 0.52, 26, x + 0.035, h0 + 0.8, z, Math.PI / 2 + 0.15, 'rgba(232,228,218,0.92)', 'rgba(10,8,6,0.5)'); } }
  { const p = P('z3-8'); if (p) { const x = p.at[0] + 10, z = p.at[1] + 9, h0 = height(x, z);      // the feeding-ground stake, a cow skull on it: LEAVE
    add(new THREE.BoxGeometry(0.12, 1.9, 0.12), woodM, x, h0 + 0.95, z, 0.4); const sk = add(new THREE.SphereGeometry(0.17, 8, 6), boneM, x, h0 + 1.92, z, 0.4); sk.scale.set(0.8, 0.75, 1.5); for (const s2 of [-1, 1]) add(new THREE.SphereGeometry(0.045, 6, 4), new THREE.MeshLambertMaterial({ color: 0x141210 }), x + Math.cos(0.4) * s2 * 0.08 + Math.sin(0.4) * 0.16, h0 + 1.96, z - Math.sin(0.4) * s2 * 0.08 + Math.cos(0.4) * 0.16, 0);      /* the eye sockets */ add(new THREE.BoxGeometry(0.08, 0.1, 0.22), boneM, x, h0 + 1.86, z + 0.2, 0.4);
    for (const s2 of [-1, 1]) { const hn = add(new THREE.ConeGeometry(0.035, 0.3, 5), boneM, x + s2 * 0.19, h0 + 2.0, z - 0.05, 0.4); hn.rotation.z = -s2 * 1.1; }
    word(['LEAVE'], 0.42, 0.12, 60, x + Math.sin(0.4) * 0.065, h0 + 1.45, z + Math.cos(0.4) * 0.065, 0.4, 'rgba(232,228,218,0.92)', 'rgba(10,8,6,0.5)'); } } }
function buildDen() {
  const p = R.places.find((q) => q.id === den.place); if (!p) return; const [wx, wz] = p.at; den.at = [wx, wz];
  const r = makeRng(22), half = ROAD_W / 2 + 1.2, gap = [-3.3, -1.9];
  const rub = [new THREE.MeshLambertMaterial({ map: tex(gritTile(), 0.6, 0.6), color: 0xbfbab2 }), new THREE.MeshLambertMaterial({ map: tex(gritTile(), 0.5, 0.5), color: 0x9c978f }), new THREE.MeshLambertMaterial({ map: tex(rubbleTile(), 0.6, 0.6), color: 0xc8c2b8 })];
  for (let i = 0; i < 170; i++) { const z = -half - 0.6 + r() * (half * 2 + 1.2); if (z > gap[0] - 0.05 && z < gap[1] + 0.05) continue; const lvl = Math.floor(r() * r() * 4), sz = 0.55 + r() * 0.75, m = new THREE.Mesh(new THREE.BoxGeometry(sz * (0.9 + r() * 0.8), sz * 0.7, sz), rub[i % 3]); m.position.set(wx + (r() - 0.5) * 1.9, height(wx, wz + z) + 0.2 + lvl * 0.52, wz + z); m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); root.add(m); }
  const wood = new THREE.MeshLambertMaterial({ map: tex(woodTile()), color: 0x8a7460 }), salt = new THREE.MeshLambertMaterial({ color: 0xd9d4c6 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 4.2), wood); beam.position.set(wx - 0.2, 1.9, wz + 1.2); beam.rotation.set(0.1, 0.2, 0.25); root.add(beam);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.42, 0.5), i < 4 ? salt : wood); m.position.set(wx + 3 + r() * 1.6, 0.4 + (i % 3) * 0.4, wz + 0.5 + r() * 2); m.rotation.y = r() * 3; root.add(m); }
  for (const [a, b] of [[-half - 0.6, gap[0]], [gap[1], half + 0.6]]) solid.push({ ax: wx, az: wz + a, bx: wx, bz: wz + b, r: 0.95 });
  for (const [id, dx, dz, kind] of [['ork1', -0.9, -2.6, 'ork-cleaver'], ['ork2', 2.2, -1.4, 'ork-cleaver'], ['ork3', 3.4, -2.9, 'ork-shield']]) { const f = new Fig(kind, wx + dx + (id === 'ork1' ? 1.9 : 0), wz + dz, -1); f.speed = 2.1; f.home0 = [f.pos.x, f.pos.z]; f.update(0); den.orks[id] = f; }
}
function denLayout() {
  if (!fight || !fight.den) return; const fx = fight.fx, z0 = den.at[1], alive = fight.party.filter((u) => !u.down), S = SLOTS[fight.form], two = FORMS[fight.form].front === 2;
  alive.forEach((u, i) => { party[IX[u.id]].to = new THREE.Vector3(fx + S[i][0], 0, z0 + S[i][1]); });
  let q = 0; for (const e of fight.enemies) { if (e.down) continue; const f = den.orks[e.id];
    if (e.flank === 1) f.to = new THREE.Vector3(fx - 0.6, 0, z0 - 2.7); else if (e.flank >= 2) { const back = Math.min(...alive.map((u, i) => S[i][0])); f.to = new THREE.Vector3(fx + back - 2.1, 0, z0 - 0.4); }
    else { const dead = fight.enemies.filter((x) => x.down && !(x.flank > 0)).length, lone = fight.enemies.filter((x) => !x.down && !(x.flank > 0)).length < 2, ahead = fight.form === 'wedge' ? 0.5 : 0;
      if (two && q < 2 && !lone) f.to = new THREE.Vector3(fx + ahead + 2.2 - dead * 0.5, 0, z0 + (q === 0 ? -1.0 : 1.0)); else if (two && q >= 2) f.to = new THREE.Vector3(fx + ahead + 4.2 + (q - 2) * 1.9, 0, z0 + 0.2);
      else f.to = new THREE.Vector3(fx + ahead + 2.15 + q * 1.9 - dead * 0.25, 0, z0 + (q ? (q % 2 ? -0.5 : 0.4) : 0) + [0, 1.35, -1.35][Math.min(2, dead)]); q++; } }
}
function startDen() {      // T3 (sitting 94): the Causeway gap on the open rules' turns; the Hang as a joint act of three
  const lead = party[0], fx = Math.min(lead.pos.x + 1, den.at[0] - 7.5), orks = slice.enemies.map((d) => ({ fig: den.orks[d.id], data: { ...d, kindName: 'Ork' } })).filter((q) => q.fig);
  state.fightAt = den.place; return tacBeat(orks, { why: 'den', at: [fx, den.at[1]], dir: 1, form, place: true, line: 'The den has gone quiet. Then they come out of the gap.', tag: 'passage', hang: true,
    end: (e) => { const won = e.result === 'won'; if (won) e.finds = slice.finds || ''; for (const q of orks) { if (q.fig) q.fig.ready = false; } denEnd({ ...e, costs: e.costs || [] }); } });
}
function startDenOld() {
  mode = 'fight'; const lead = party[0]; for (const f of party) { f.to = null; f.ready = true; } for (const f of Object.values(den.orks)) f.ready = true;
  const P = slice.party.filter((u) => present(u.id)).map((u) => { const g = levels ? levels.grown(u.id) : { hp: 0, atk: 0 }; return { ...u, hp: u.hp + g.hp, atk: u.atk + g.atk, gains: levels ? levels.gains(u.id) : [] }; });
  fight = new Fight({ ...slice, party: P, joint: P.length === 3 ? slice.joint : null, form, deaf: !!(wx && wx.deaf), blind: !!(wx && wx.blind) }, makeRng(Math.floor(tNow * 1000) + 7)); fight.den = true; fight.fx = Math.min(lead.pos.x + 1, den.at[0] - 7.5);
  state.log = []; state.fightAt = den.place; say('The den has gone quiet. Then they come out of the gap.'); if (talk) talk.call('start', { who: 'rafe', tag: 'passage', every: 0 }); drawOrders();
}
function card(html, button, then) { const c = $('card'); c.innerHTML = html + `<button type="button" id="cardgo">${button}</button>`; c.hidden = false; $('cardgo').onclick = () => { c.hidden = true; then && then(); }; $('cardgo').focus(); }
function denEnd(e) {
  for (const f of party) f.ready = false; den.spent = e.result === 'won'; if (fight && fight.form) form = fight.form;
  if (e.result === 'won') { const got = levels ? levels.award(levels.worth(fight.enemies.map(() => '1/2')), fight.party.map((u) => u.id)) : null; state.lastTally = got;
    card(`<h1>The gap is open</h1><p class="k">What it cost</p>${e.costs.map((x) => `<p>${x}</p>`).join('')}<p class="k">What was found</p><p>${e.finds}</p>` + (got ? `<p class="k">What it was worth</p><p>${got.total} in all, ${got.each} each. ${Object.keys(NAMES).map((id) => `${NAMES[id]}: level ${levels.who[id].level}, ${levels.toNext(id)} to the next`).join('. ')}.</p>` + got.ups.map((u) => `<p class="k">${NAMES[u.id]} is level ${u.level}</p><p>${u.hp} more hit points.${u.own ? ` <b>${u.own.name}.</b> ${u.own.does}` : ''}</p>`).join('') : ''), 'Go on', null); }
  else card('<h1>The road keeps them</h1><p>Nobody is left standing at the pack\'s wall.</p>', 'Back to the Watchhouse yard', () => { const b = houses.find((h) => h.plan === 'watchhouse'); party.forEach((f, i) => { f.pos.set(b.at[0] - 8 - i, 0, b.at[1] + 1.6); f.anim = null; f.to = null; }); for (const [id, f] of Object.entries(den.orks)) { f.pos.set(f.home0[0], 0, f.home0[1]); f.anim = null; f.to = null; f.ready = false; if (id === 'ork3') f.setKind('ork-shield'); } trail.length = 0; });
}

const NAMES = { rafe: 'Rafe', merrick: 'Merrick', edda: 'Edda' }, IX = { rafe: 0, merrick: 1, edda: 2 };
// ---- the road: the winter's beats from the zone's book (data/books/<zone>.json road), staged where the book puts
// them. A beat is staged only when everything it needs is drawn. Story state (which beats are done, who walks) is
// kept in the browser where it can be. region.html?story starts or carries on the winter; without it the country is
// open to walk with all three (the test country).
const STORY_KEY = 'long-account-story-1', STAGED = { W0: stageW0, W1: stageW1, W2: stageW2, W3: stageW3, W10: stageW10, W11: stageW11, W12: stageW12, W13: stageW13, W14: stageW14, W15: stageW15, W16: stageW16, W22: stageW22, W23: stageW23 };
const story = { on: false, done: [], wounds: [], beat: null, run: null };
// the winter's staged beats in story order and the country each is played in (S, sitting 117): a beat two books share is played where it is staged
const STORY_ZONE = { W0: 'z3', W1: 'z3', W2: 'z3', W3: 'z3', W10: 'z2', W11: 'z2', W12: 'z2', W13: 'z2', W14: 'z2', W15: 'z2', W16: 'z2', W22: 'z2', W23: 'z2' }, ZONE_NAME = { z3: 'the Watchhouse and the Causeway', z2: 'the Bell Road', z1: 'the highland edge' };
const stagedHere = (id) => STAGED[id] && (!STORY_ZONE[id] || !R || STORY_ZONE[id] === R.zone);
// when this country's staged beats are done: a way on to the country where the winter goes on, never in the way of play
function roadOn() { if (!R) return; const next = Object.keys(STORY_ZONE).find((id) => !story.done.includes(id)); let a = document.getElementById('roadon'); if (!a) { a = document.createElement('a'); a.id = 'roadon'; a.style.cssText = 'position:fixed;right:16px;top:16px;z-index:5;font:17px var(--serif);background:var(--paper);color:var(--ink);border-left:4px solid var(--ember);padding:9px 14px;text-decoration:none;box-shadow:0 6px 24px #000a'; document.body.appendChild(a); }
  if (next && STORY_ZONE[next] !== R.zone) { a.href = 'region.html?story#' + STORY_ZONE[next]; a.textContent = 'The winter goes on: on to ' + ZONE_NAME[STORY_ZONE[next]] + '  \u2192'; say('The winter goes on in ' + ZONE_NAME[STORY_ZONE[next]] + '.'); }
  else if (!next) { a.href = 'index.html'; a.textContent = 'As far as the winter is built. Back to the title'; say('This is as far as the winter is built. Walk on as you like.'); }
  else a.remove(); }
function present(id) { if (!story.on) return true; return storyParty().includes(id); }
function storyParty() { const next = story.beat || (zoneBook && zoneBook.road || []).find((r) => r.part === 'winter' && !story.done.includes(r.id)); const p = next && next.party ? next.party.toLowerCase() : 'rafe, merrick, edda'; return ['rafe', 'merrick', 'edda'].filter((id) => p.includes(id)); }
function saveStory() { try { localStorage.setItem(STORY_KEY, JSON.stringify({ done: story.done, wounds: story.wounds, spent: story.spent || [], finds: story.finds || [], chill: story.chill || null, learned: story.learned || [], cough: story.cough || null, warning: story.warning || [], weight: story.weight || [] })); } catch (e) { /* no store: this visit only */ } }
let zoneBook = null;
function startStory() {
  try { const s = JSON.parse(localStorage.getItem(STORY_KEY) || 'null'); if (s) { story.done = s.done || []; story.wounds = s.wounds || []; story.spent = s.spent || []; story.finds = s.finds || []; story.chill = s.chill || null; story.learned = s.learned || []; story.cough = s.cough || null; story.warning = s.warning || []; story.weight = s.weight || []; } } catch (e) { /* none */ }
  if (story.done.includes('W3')) { const b = houses.find((h) => h.plan === 'watchhouse'); if (b && lew) w3After(b, false); }      // Lew is dead, and stays dead
  story.on = true; const beats = (zoneBook.road || []).filter((r) => r.part === 'winter');
  // a beat that cannot be staged yet is passed over, and said so: the winter starts at the first one that can
  story.skipped = []; for (const b of beats) { if (story.done.includes(b.id)) continue; if (stagedHere(b.id)) { story.beat = b; break; } if (!STAGED[b.id]) story.skipped.push(b.id); }      // a beat not staged yet (one waiting on a ruling) is passed over, not done
  arrangeParty(); if (story.skipped.length && story.beat) say(`Passed over, not staged yet: ${story.skipped.map((id) => beats.find((b) => b.id === id).title).join(', ')}.`);
  if (story.beat) { const b = story.beat; if (wx && wx.story) wx.story(b.id);      /* the story's weather at its beat (O56) */
    if (story.skipped.length) story.cues = (story.cues || []).concat([{ at: tNow + 3.2, fn: () => stageBeat(b) }]); else stageBeat(b); } else { say('The winter goes on from here. Its next beat is not staged yet.'); roadOn(); }
}
// who walks: the beat's party; one who is not yet with them is where their sheet puts them (Edda at the hall post)
function arrangeParty() { const ids = storyParty(); party.forEach((f, i) => { const id = ['rafe', 'merrick', 'edda'][i], on = ids.includes(id); f.away = !on; f.mesh.visible = f.shadow.visible = on;
  if (on) f.tied = false;
  if (!on && id === 'edda' && story.beat && story.beat.id === 'W0') { f.mesh.visible = f.shadow.visible = false; f.tied = false; }
  else if (!on && id === 'edda') { const b = houses.find((h) => h.plan === 'watchhouse'), post = b && b.marks.find((m) => m.t === 'col' && m.at[0] > 0); if (post) { f.pos.set(b.at[0] + post.at[0] - 0.45, 0, b.at[1] + post.at[1] + 0.1); f.face = 1; f.mesh.visible = f.shadow.visible = true; f.tied = true; f.update(0); } } }); }
// W1, the Outside Fire (the book; novel chapter 1; the warning book's first entry): a Greymaw pack paces Rafe and
// Merrick across the south wet to the fire. The pack is six (the warning book: "Nine, or six counted twice"). They
// pace while the two keep moving and close if they stand; one comes in low and takes Merrick's left forearm (the
// beat's cost); at the fire's light they hold off. Where on the south wet the two start, how far, when the one comes
// in and how long a stand they allow are by rule (new).
function stageW1(beat) {
  const fire = state.places.find((p) => p.id === 'z3-10'); if (!fire) return; const fx = fire.x, fz = fire.z;
  let start = null; for (let r = 95; r < 140 && !start; r += 5) for (let a = -0.6; a <= 0.6 && !start; a += 0.15) { const x = fx + Math.sin(a) * r, z = fz + Math.cos(a) * r; if (height(x, z) > WATER_Y + 0.25 && !blocked(x, z)) start = [x, z]; }
  if (!start) { say('No dry ground on the south wet to begin from.'); return; }
  const ids = storyParty(); ids.forEach((id, i) => { const f = party[IX[id]]; f.pos.set(start[0] - i * 1.1, 0, start[1] + i * 0.4); f.to = null; f.update(0); }); trail.length = 0; route = null;
  camAt.set(start[0], 0, start[1]);
  if (wx) wx.set('ashfall');
  const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Greymaw');
  const dogs = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, f = new Fig('greymaw', start[0] + Math.cos(a) * 26, start[1] + Math.sin(a) * 20, i % 2 ? 1 : -1); f.speed = 3.2; f.update(0); dogs.push({ fig: f, data: greymawData('w1g' + i), gone: false }); }
  const pk = { place: 'z3-10', what: 'Greymaw, a pack', when: 'dusk', home: start, dogs, counter: kind.counter, state: 'circle', t: 0, spent: false, beat: 'W1', stand: 0 }; packs.push(pk);
  story.run = { id: 'W1', pk, fire: [fx, fz], d0: Math.hypot(start[0] - fx, start[1] - fz), bitten: false, t: 0 };
  say(`${beat.title}. The south wet, at dusk; the Watchhouse fire somewhere north.`);
}

// a Greymaw's numbers for a beat's fight, from its block (lore/bestiary.md; kinds.json)
function greymawData(id) { const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Greymaw'), m = /\+(\d+), (\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/.exec(kind.block.attacks), dmg = [+m[2], +m[3], (m[4] === '-' ? -1 : 1) * (+m[5] || 0)];
  return { id, name: 'Greymaw', kind: 'beast', kindName: 'Greymaw', size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: +m[1], dmg, chop: dmg, blow: 'Bite', breaks: true, challenge: kind.block.challenge }; }
// W1 on the open rules' turns (sitting 134; new by rule): if the two stand, the pack closes and the fight is played as any
// other on the turns, begun where they stand. The fire is the way out: a turn of theirs that ends with both inside its light
// (6 m) ends it, for the pack will not come in (the book's counter). Won either way, the book's cost stands: if no bite has
// taken Merrick's left forearm on the walk, one did in the press. Lost, the try begins again.
function w1Turns(pk) { const run = story.run; if (!run || run.id !== 'W1') { startFight(pk); return; } pk.state = 'fight';
  const live = pk.dogs.filter((d) => !d.gone && !d.down);
  tacBeat(live, { why: 'w1', form: 'file', stay: true, keep: true, line: 'You stood. They come in from every side.', safe: { x: run.fire[0], z: run.fire[1], r: 6, text: 'They will not come into the firelight.' }, end: (e) => w1TurnsEnd(e, pk, run) }); }
function w1TurnsEnd(e, pk, run) { if (story.run !== run) return; const T = lastBeatF; pk.spent = true; pk.state = 'rest';
  for (const d of pk.dogs) { const u = T && T.unit(d.data.id); if (u && u.down && !u.fled) d.down = true; if (u && u.fled) cue(3, () => { d.gone = true; }); }
  if (e.result !== 'won') { cue(1.6, () => { if (story.run === run) card('<h1>They take the ones who stand</h1><p>Greymaw pace a walker and close on one who stands still.</p><p>Do not whistle. Keep moving to the fire.</p>', 'Begin again', () => w1Clear(run, true)); }); return; }
  if (!run.bitten) { run.bitten = true; story.wounds.push({ who: 'merrick', where: 'left forearm', beat: 'W1' }); saveStory(); cue(2.2, () => say('In the press one had Merrick by the left forearm, and let go.')); }      // the book's cost stands, however the dice fell
}
function w1Clear(run, again) { for (const d of run.pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = false; const i = packs.indexOf(run.pk); if (i >= 0) packs.splice(i, 1);
  story.wounds = (story.wounds || []).filter((w) => w.beat !== 'W1'); party.forEach((q) => { q.anim = null; q.busy = false; }); story.run = null; saveStory(); if (again) stageW1(story.beat); }

// W10, Lime (the book; novel chapter 10): the blind quarry-troll over the chalk cut at the Split Kiln. Rafe and Edda
// go; Merrick is kept back from the lime, in the yard. The book's tell ("Ears turn before it moves. It goes to the last
// sound.") and counter ("Walk barefoot; throw a stone to move it; lead it to the lime sump.") are played through the
// troll's own hearing (lore/bestiary.md); the cost (four of Rafe's left ribs; the Watch shield) and the find (half a
// cart of lime, enough for one ground) go into the story's save. Two notes call a dog off Merrick's hand at the kiln,
// and a yellow Greymaw dog with one white foot comes to it: a clue only, and it stays a dog.
// By rule (new): where the two start; that bare feet halve what a step carries; that a chalk lump goes 9 m the way
// they last walked and is heard within 16 m (the bestiary's blade-on-stone reach); that the troll comes to a stone in
// the sump only to the edge, but goes over the edge after a person's sound there; that a catch is the troll's two
// claws under its own block (no stand-up fight: it is tier IV, leave), and a hero brought to nothing ends the try;
// that the book's blow lands at the first catch near Rafe or, failing that, as it goes into the sump; that the lime
// water sends it back up to its shelf, burned and quiet for the rest of the beat (the atlas keeps it in the cut); and
// when the dog comes and goes.
function stageW10(beat) {
  const L = lands.find((q) => q.plan === 'split-kiln'), T = trolls.find((t) => t.plan === 'split-kiln'), wa = L && L.areas.find((a) => a.k === 'water' && a.rect);
  if (!L || !T || !wa) { say('The Split Kiln, its troll or its sump is not drawn here.'); return; }
  const free = (x, z) => { for (let r = 0; r < 6; r += 0.5) for (let a = 0; a < 6.28; a += 0.6) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (!blocked(px, pz)) return [px, pz]; } return [x, z]; };
  const [[x0, z0], [x1, z1]] = wa.rect, sump = [L.at[0] + x0, L.at[1] + z0, L.at[0] + x1, L.at[1] + z1];
  const st = free(L.at[0] + 31.5, L.at[1] + 15.5), mh = free(L.at[0] + 24.2, L.at[1] + 21);
  storyParty().forEach((id, i) => { const f = party[IX[id]]; f.pos.set(st[0] - i * 0.9, 0, st[1] + i * 0.6); f.to = null; f.anim = null; f.update(0); }); trail.length = 0; route = null;
  const m = party[IX.merrick]; m.away = true; m.tied = true; m.mesh.visible = m.shadow.visible = true; m.pos.set(mh[0], 0, mh[1]); m.face = 1; m.to = null; m.update(0);
  T.beat = true; T.state = 'rest'; T.spent = false; T.told = false; T.stone = false; const tf = T.dogs[0].fig; tf.pos.set(T.home[0], 0, T.home[1]); tf.to = null; tf.anim = null; tf.update(0);
  const dog = new Fig('greymaw-yellow', mh[0] - 10, mh[1] + 2.5, 1); dog.speed = 2.2; dog.mesh.visible = dog.shadow.visible = false; dog.update(0);
  const S = slice.party, hp = {}; for (const id of storyParty()) { const u = S.find((q) => q.id === id), g = levels ? levels.grown(id) : { hp: 0 }; hp[id] = u.hp + g.hp; }
  story.run = { id: 'W10', T, L, sump, hp, ac: Object.fromEntries(S.map((u) => [u.id, u.ac])), bare: false, calm: false, dir: [1, -0.6], last: [st[0], st[1]], cost: false, step: 'cut', dog, mh, t: 0, stones: 0, rng: makeRng(1010 + Math.floor(tNow * 1000)) };
  camAt.set(st[0], 0, st[1]); w10Buttons();
  say(`${beat.title}. The Split Kiln. Merrick stays in the yard, back from the lime; Rafe and Edda go up the chalk cut.`);
  story.cues = (story.cues || []).concat([{ at: tNow + 3.6, fn: () => say('G: boots off or on. T: throw a lump of chalk the way you last walked. Lead it to the lime sump.') }]);
}
const inSump = (x, z, m = 0) => { const s = story.run && story.run.sump; return !!s && x >= s[0] - m && x <= s[2] + m && z >= s[1] - m && z <= s[3] + m; };
function w10Buttons() { const run = story.run, box = $('orders'); box.replaceChildren(); if (!run || run.id !== 'W10' || run.step !== 'cut' || mode !== 'walk') return;
  for (const [name, fn] of [[run.bare ? 'Boots on' : 'Boots off', w10Boots], ['Throw a stone', w10Stone]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => { fn(); }; box.append(b); } }
function w10Boots() { const run = story.run; if (!run || run.id !== 'W10' || run.step !== 'cut') return false; run.bare = !run.bare;
  say(run.bare ? 'Boots off. Bare feet on the chalk: a step carries half as far.' : 'Boots on.'); w10Buttons(); return true; }
function w10Heard(T) { const run = story.run; if (!run || run.id !== 'W10' || run.tell) return; run.tell = true; say('Its ears turn before it moves. It goes to the last sound.'); }
function w10Stone() { const run = story.run; if (!run || run.id !== 'W10' || run.step !== 'cut' || run.fly) return false; const T = run.T, lead = party[0];
  if (Math.hypot(lead.pos.x - T.home[0], lead.pos.z - T.home[1]) > 34) return false;
  const [dx, dz] = run.dir, L = Math.hypot(dx, dz) || 1, b = [lead.pos.x + dx / L * 9, lead.pos.z + dz / L * 9];
  const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12), new THREE.MeshLambertMaterial({ color: 0xe6e2d6 })); mesh.position.set(lead.pos.x, height(lead.pos.x, lead.pos.z) + 1.5, lead.pos.z); root.add(mesh);
  run.fly = { a: [lead.pos.x, lead.pos.z], b, t: 0, mesh }; run.stones++; return true; }
function w10Land(run) { const T = run.T, f = T.dogs[0].fig, [x, z] = run.fly.b; run.fly.mesh.position.set(x, height(x, z) + 0.08, z); run.lumps = (run.lumps || []).concat(run.fly.mesh); run.fly = null;
  if (Math.hypot(f.pos.x - x, f.pos.z - z) > 16) { say('The chalk clacks down. Too far off for it to hear.'); return; }
  let spot = [x, z]; if (inSump(x, z)) { const s = run.sump, d = [x - s[0], s[2] - x, z - s[1], s[3] - z], k = d.indexOf(Math.min(...d)); spot = [k === 0 ? s[0] - 0.6 : k === 1 ? s[2] + 0.6 : x, k === 2 ? s[1] - 0.6 : k === 3 ? s[3] + 0.6 : z];
    say('A plop in the lime water. It comes to the edge and stands: water is not ground it pounds.'); } else say('A lump of chalk clacks down nine paces on.');
  T.spot = spot; T.heard = tNow; T.stone = true; w10Heard(T); if (T.state === 'rest' || T.state === 'back' || T.state === 'listen') T.state = 'go'; }
// a catch: both fists, under the troll's own block
function w10Caught(T) { const run = story.run; if (!run || run.id !== 'W10') return; const d = T.dogs[0].data;
  for (const id of storyParty()) { const q = party[IX[id]]; if (q.away || Math.hypot(q.pos.x - T.spot[0], q.pos.z - T.spot[1]) >= 2.1) continue;
    if (id === 'rafe' && !run.cost) { w10Blow(run); continue; }
    let dmg = 0; for (let k = 0; k < 2; k++) { const r = 1 + Math.floor(run.rng() * 20); if (r === 1 || (r < 20 && r + d.atk < run.ac[id])) continue; let x = d.dmg[2]; for (let j = 0; j < d.dmg[0] * (r === 20 ? 2 : 1); j++) x += 1 + Math.floor(run.rng() * d.dmg[1]); dmg += x; }
    run.hp[id] = Math.max(0, run.hp[id] - dmg); q.play(run.hp[id] ? 'hurt' : 'fall', 0.8, !run.hp[id]);
    say(dmg ? `Both fists, on ${NAMES[id]}: ${dmg}. ${run.hp[id]} left.` : `Both fists, into the chalk beside ${NAMES[id]}.`); if (dmg && talk) talk.call('hit_taken', { who: id, every: 0 }); }
  if (storyParty().some((id) => run.hp[id] <= 0)) { run.step = 'lost'; story.cues = (story.cues || []).concat([{ at: tNow + 1.6, fn: () => w10Lost(run) }]); } }
function w10Blow(run) { const r = party[IX.rafe], d = run.T.dogs[0].data; run.cost = true; let x = d.dmg[2]; for (let j = 0; j < d.dmg[0]; j++) x += 1 + Math.floor(run.rng() * d.dmg[1]);
  run.hp.rafe = Math.max(1, run.hp.rafe - x); r.play('hurt', 0.8); if (talk) talk.call('hit_taken', { who: 'rafe', every: 0 });
  say(`Both fists, on Rafe. Four of his left ribs; the Watch shield. ${x}; ${run.hp.rafe} left.`); story.wounds.push({ who: 'rafe', where: 'four left ribs', beat: 'W10' }); saveStory(); }
function w10Lost(run) { card('<h1>The cut keeps them</h1><p>One of the two is down in the troll\'s ring. Nobody goes back up for lime today.</p>', 'Back to the yard', () => {
  for (const l of run.lumps || []) root.remove(l); if (run.fly) root.remove(run.fly.mesh); run.dog.mesh.visible = run.dog.shadow.visible = false; party.forEach((f) => { f.anim = null; });
  if (run.cost) story.wounds = story.wounds.filter((w) => w.beat !== 'W10'); saveStory(); story.run = null; stageW10(story.beat); }); }
// the sump: after a person's sound at its edge it goes over, and the lime water sends it back to its shelf
function w10Sump(T, dt) { const run = story.run; if (!run || run.id !== 'W10') return false; const f = T.dogs[0].fig;
  if (run.step === 'cut' && T.state === 'go' && !T.stone && T.spot && inSump(T.spot[0], T.spot[1], 1.8)) { run.step = 'sump'; T.state = 'sump'; run.st = 0; const s = run.sump;
    run.into = [Math.max(s[0] + 1.2, Math.min(s[2] - 1.2, T.spot[0])), Math.max(s[1] + 1.0, Math.min(s[3] - 1.0, T.spot[1]))]; f.to = new THREE.Vector3(run.into[0], 0, run.into[1]); w10Buttons(); }
  if (T.state !== 'sump') return false; run.st += dt; f.ready = true;
  if (run.st > 1.4 && !run.burned) { run.burned = true; f.to = null; f.play('hurt', 1.0); say('It comes to the last sound and goes over the edge, into the lime water. The lime takes its hide. It thrashes.');
    if (!run.cost) { const r = party[IX.rafe]; if (Math.hypot(r.pos.x - f.pos.x, r.pos.z - f.pos.z) < 10) w10Blow(run); } }
  if (run.burned && run.st < 7 && !f.anim) f.play('hurt', 0.9);
  if (run.burned && run.st < 7 && (run.rip || 0) < run.st) { run.rip = run.st + 0.8; const g = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 28), new THREE.MeshBasicMaterial({ color: 0xf2f0e6, transparent: true, opacity: 0.5, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.set(f.pos.x, height(f.pos.x, f.pos.z) + 0.12, f.pos.z); g.userData.t0 = run.st; root.add(g); (run.rings = run.rings || []).push(g); }
  for (const g of run.rings || []) { const a = run.st - g.userData.t0, k = 1 + a * 2.6; g.scale.set(k, k, k); g.material.opacity = Math.max(0, 0.5 - a * 0.25); if (a > 2.2 && g.parent) root.remove(g); }
  if (run.st >= 7) { run.calm = true; run.step = 'down'; T.state = 'back'; T.stone = false; say('It drags itself out and back up to its shelf, white to the shoulders, and sits. Back down to the yard.'); }
  return true; }
function w10Step(dt) { const run = story.run; if (!run || run.id !== 'W10') return; const lead = party[0]; run.t += dt;
  const dx = lead.pos.x - run.last[0], dz = lead.pos.z - run.last[1]; if (dx * dx + dz * dz > 0.04) { run.dir = [dx, dz]; run.last = [lead.pos.x, lead.pos.z]; }
  if (run.fly) { const F = run.fly; F.t += dt; const u = Math.min(1, F.t / 0.55), x = F.a[0] + (F.b[0] - F.a[0]) * u, z = F.a[1] + (F.b[1] - F.a[1]) * u; F.mesh.position.set(x, height(x, z) + 1.5 * (1 - u) + 2.4 * Math.sin(Math.PI * u), z); F.mesh.rotation.x += dt * 9; if (u >= 1) w10Land(run); }
  if (mode !== 'walk') return; const g = run.dog;
  if (run.step === 'down' && Math.hypot(lead.pos.x - run.mh[0], lead.pos.z - run.mh[1]) < 10) { run.step = 'dog'; run.dt = 0; g.mesh.visible = g.shadow.visible = true; say('A dog comes in off the road\'s edge: yellow, one white foot. It comes to Merrick\'s hand.'); }
  if (run.step !== 'dog') return; run.dt += dt; const tx = run.mh[0] - 0.95, tz = run.mh[1] + 0.25;
  if (run.dt < 6.5) { if (Math.hypot(g.pos.x - tx, g.pos.z - tz) > 0.3) g.to = new THREE.Vector3(tx, 0, tz); else { g.to = null; g.face = 1; } }
  if (run.dt > 6.5 && !run.notes) { run.notes = true; say('Two notes, from somewhere past the kiln. Nobody to be seen.'); }
  if (run.dt > 8) g.to = new THREE.Vector3(run.mh[0] - 34, 0, run.mh[1] + 20);
  g.update(dt, run.dt > 8 ? 2.8 : 2.0);
  if (run.dt > 15 && !run.ended) { run.ended = true; g.mesh.visible = g.shadow.visible = false; say('It goes to the notes. Merrick looks at his hand.'); w10Finish(run); } }
function w10Finish(run) {
  card('<h1>Lime</h1><p>The troll sits on its shelf over the chalk cut, white to the shoulders. Madge Furlow\'s households load the lime.</p><p><b>Cost.</b> Four of Rafe\'s left ribs; the Watch shield.</p><p><b>Found.</b> Half a cart of lime. Enough for one ground.</p><p><b>At the kiln.</b> Two notes called a dog off Merrick\'s hand: yellow, one white foot. Nobody was seen.</p>', 'Go on', () => {
    if (!run.cost) { story.wounds.push({ who: 'rafe', where: 'four left ribs', beat: 'W10' }); }      // the book's cost stands, however the blow fell
    story.spent = (story.spent || []).concat(['the Watch shield (the book gives it as this beat\'s cost; it is split in the hall in chapter 27, so the game keeps it in hand)']);
    story.finds = (story.finds || []).concat(['half a cart of lime: enough for one ground']); state.limeCart = (state.limeCart || 0) + 0.5;
    const T = run.T; T.beat = false; T.state = 'back'; party[IX.merrick].tied = false; story.done.push('W10'); story.run = null; saveStory(); state.beatDone = 'W10'; $('orders').replaceChildren(); story.nextAt = tNow + 8; }); }

// W11, The Last Gardens (the book; novel chapter 11; O43, O47). Rafe alone in the dark of Halwen's service passage. A
// starving boy in an old Halwen livery coat that was never his comes for Rafe's boots with a table knife; he is not one of
// the Remnant. The book's tell ("None. He wants the boots.") and counter ("There is no good counter. This one is a choice.")
// are the choice the novel-plan sheet asks for: Thrust at the shape, or Wait for the light. The owner's ruling (O47): the
// boy is stabbed and dies whichever way the player meets it. Thrust, and Rafe kills a shape; wait, and he learns the knife
// was for the laces, and his hand does it anyway. The cost (Rafe kills a child nobody will name) and finds (clean linen;
// the Gardens' gate) go into the save, and which way it was met is kept. Then the Gardens' gate, where Bren Tal looks at
// boots first. By rule (new): that Rafe starts in the service yard and goes down by the grate; that Merrick and Edda are
// not with him; the dark past the stair's foot and the grate's grey as his eyes take it; where the boy comes from and how
// far; every line of the scene that is not the book's own; the boy's look (the coat's colour, bare feet, how small); the
// gate's words. data/rules/the-last-gardens.md.
const W11 = { meet: 8.5, close: 1.7, beat: 2.6 };
function stageW11(beat) {
  const U = under, pas = U && U.areas.find((a) => a.z === 12);
  if (!U || !U.built || !pas || !U.ox || lands.find((q) => q.plan === 'halwen-house') === undefined) { say('Halwen House and its service passage are not drawn here.'); return; }
  if (U.cur !== 0) { U.cur = 0; underShow(); } $('orders').replaceChildren(); w11Dark = 1;
  const st = [U.ox + 0.6, U.oz + 2.2], R0 = party[IX.rafe];
  R0.pos.set(st[0], 0, st[1]); R0.to = null; R0.anim = null; R0.ready = false; R0.update(0); trail.length = 0; route = null; camAt.set(st[0], 0, st[1]);
  const [[x0, z0], [x1, z1]] = pas.rect, mz = (z0 + z1) / 2 - 0.4, boy = new Fig('folk-boy', U.ox + x1 - 0.8, U.oz + mz, -1); boy.speed = 3.4; boy.small = 0.74; boy.mesh.visible = boy.shadow.visible = false; boy.update(0);
  story.run = { id: 'W11', U, pas, mz, boy, step: 'yard', t: 0, side: null, said: {} };
  say(`${beat.title}. Halwen's service yard. Rafe goes down alone.`);
  story.cues = (story.cues || []).concat([{ at: tNow + 3.4, fn: () => { if (story.run && story.run.id === 'W11' && story.run.step === 'yard') say('The grate is open. The stair goes down under it, into the service passage.'); } }]);
}
function w11Line(run, key, at, text) { if (run.said[key] || run.k < at) return; run.said[key] = true; say(text); }
function w11Step(dt) { const run = story.run; if (!run || run.id !== 'W11') return; run.t += dt; const U = run.U, R0 = party[IX.rafe], B = run.boy;
  const lx = R0.pos.x - U.ox, lz = R0.pos.z - U.oz, far = U.cur === 1 ? Math.min(1, Math.max(0, (Math.hypot(lx - U.foot[0], lz - U.foot[1]) - 1.5) / 5)) : 0;
  const want = run.light ? 0.8 : U.cur === 1 ? 1 - 0.88 * far : 1; w11Dark += (want - w11Dark) * Math.min(1, dt * (run.light ? 0.45 : 2.2));      // past the stair's foot the dark is nearly whole; the grate's grey comes back slowly
  if (B.mesh.visible) B.update(dt);
  if (run.step === 'yard') { if (U.cur === 1) { run.step = 'down'; say('No light past the foot of the stair. The feeder channel runs somewhere on his right. He can hear it, not see it.'); } return; }
  if (run.step === 'down') { if (U.cur !== 1) return; if (Math.hypot(lx - U.foot[0], lz - U.foot[1]) > W11.meet && lx > U.foot[0] + 2) { run.step = 'comes'; run.hold = R0.pos.clone(); run.ct = 0; R0.to = null; $('orders').replaceChildren();
      B.pos.set(R0.pos.x + 7.5, 0, U.oz + run.mz); B.face = -1; B.mesh.visible = B.shadow.visible = true; B.to = new THREE.Vector3(R0.pos.x + W11.close, 0, R0.pos.z); B.update(0);
      say('Bare feet on the stone, coming fast. Breathing.'); } return; }
  if (run.hold && run.step !== 'up') { R0.pos.x = run.hold.x; R0.pos.z = run.hold.z; R0.to = null; R0.face = 1; }      // he stands: the dark has him
  if (run.step === 'comes') { run.ct += dt; if (!B.to || run.ct > 3) { run.step = 'choose'; R0.ready = true; say('A shape, low, an arm\'s length off. Something at hand height catches what light there is.'); restButtons([['Thrust at the shape', () => w11Choose('thrust')], ['Wait for the light', () => w11Choose('wait')]]); } return; }
  if (run.step === 'thrust' || run.step === 'wait') { run.k += dt; const T = run.step === 'thrust';
    if (T) { if (!run.struck && run.k > 0.25) { run.struck = true; R0.play('attack', 0.55); } if (!run.fell && run.k > 0.6) { run.fell = true; B.play('fall', 1.1, true); } w11Line(run, 't1', 0.3, 'Rafe thrusts. The point goes in to the guard, and the shape folds onto it.'); if (run.k > 2.2) run.light = true; w11Line(run, 't2', 2.4, 'Grey comes back to the passage as his eyes take the grate\'s light.'); }
    else { w11Line(run, 'w1', 0, 'Rafe holds the point low and waits for his eyes.');
      if (run.k > 1.6 && !run.closed) { run.closed = true; B.to = new THREE.Vector3(R0.pos.x + 0.55, 0, R0.pos.z); } w11Line(run, 'w2', 1.8, 'The shape is down at his feet. Hands on his boot, pulling at the laces.');
      w11Line(run, 'w3', 4.0, 'A knife comes up between them. His hand finds a wrist, thin as a candle, and the knife turns toward his thigh.');
      if (!run.struck && run.k > 5.8) { run.struck = true; R0.play('attack', 0.5); } if (!run.fell && run.k > 6.2) { run.fell = true; B.play('fall', 1.1, true); } w11Line(run, 'w4', 5.9, 'The point is in before he has decided anything.');
      if (run.k > 7.6) run.light = true; w11Line(run, 'w5', 7.8, 'Grey comes back to the passage as his eyes take the grate\'s light.'); }
    const o = T ? 4.4 : 10.0; if (!run.near && run.k > o - 0.2) { run.near = true; if (beatScene(T ? 'the-boy' : 'the-boy-wait', () => { run.sceneDone = true; })) run.scened = true;      // C6 (sitting 140): the moment rendered, once; after it the card
      else { const y = B.pos.y; run.vw0 = window.__region.view || null; window.__region.view = { eye: [B.pos.x + 1.9, y + 3.1, B.pos.z + 3.9], at: [B.pos.x - 0.4, y + 0.4, B.pos.z] }; } }      // close on him, now that there is light to see by
    if (run.scened) { if (!run.sceneDone) return; if (run.k > o + 0.6 && !run.carded) { run.carded = true; R0.ready = false; w11Card(run); } return; }      /* the cutscene said what the lines below say */
    w11Line(run, 'r1', o, 'A boy.'); w11Line(run, 'r2', o + 2.6, 'An old Halwen livery coat, cut for a grown man. It was never his.'); w11Line(run, 'r3', o + 5.6, 'Bare feet. A table knife from somebody\'s kitchen.');
    w11Line(run, 'r4', o + 8.4, T ? 'He wanted the boots.' : 'The knife was for the laces. He wanted the boots.'); w11Line(run, 'r5', o + 11.2, 'Rafe stays down by him until there is no reason to.');
    if (run.k > o + 14.2 && !run.carded) { run.carded = true; R0.ready = false; w11Card(run); } }
}
function w11Choose(side) { const run = story.run; if (!run || run.id !== 'W11' || run.step !== 'choose') return false; $('orders').replaceChildren(); run.step = side === 'wait' ? 'wait' : 'thrust'; run.side = run.step; run.k = 0; return true; }
function w11Card(run) {
  card(`<h1>The Last Gardens</h1><p>A boy in the dark of Halwen's service passage, in an old livery coat that was never his. He is not one of the Remnant.</p><p>${run.side === 'wait' ? 'Rafe waited for the light. It changed nothing but what he knew.' : 'Rafe thrust at the shape.'}</p><p><b>Cost.</b> Rafe kills a child nobody will name.</p><p><b>Found.</b> Clean linen. The Gardens' gate.</p>`, 'Go on', () => w11Gate(run)); }
function w11Gate(run) { const U = run.U, R0 = party[IX.rafe], B = run.boy; B.mesh.visible = B.shadow.visible = false; run.hold = null; run.light = false; if (run.near) window.__region.view = run.vw0 || null;
  if (U.cur !== 0) { U.cur = 0; underShow(); } w11Dark = 1; run.step = 'up';
  const G = gateAt(), fin = () => { story.finds = (story.finds || []).concat(['clean linen', "the Gardens' gate"]); story.weight = (story.weight || []).concat([{ beat: 'W11', who: 'rafe', what: 'a child nobody will name', side: run.side }]);
    if (run.bren) { const b = run.bren; if (b.home) { b.f.pos.copy(b.home); b.f.to = null; b.f.update(0); } } story.done.push('W11'); story.run = null; saveStory(); state.beatDone = 'W11'; story.nextAt = tNow + 8; };
  if (!G) { fin(); return; }
  const at = [G[0] + 1.2, G[1] + 6.4]; R0.pos.set(at[0], 0, at[1]); R0.face = -1; R0.to = null; R0.anim = null; R0.update(0); trail.length = 0; route = null; camAt.set(at[0], 0, at[1]);
  const br = allPeople().find((p) => p.name === 'Bren Tal'); if (br) { run.bren = { f: br.fig, home: br.fig.pos.clone() }; br.fig.pos.set(G[0] + 0.9, 0, G[1] + 4.9); br.fig.face = 1; br.fig.to = null; br.fig.mesh.visible = br.fig.shadow.visible = true; br.fig.update(0); }
  const C = (dt, fn) => { story.cues = (story.cues || []).concat([{ at: tNow + dt, fn }]); };
  say('The Gardens\' gate, at first light. Bren Tal looks at Rafe\'s boots first.');
  C(3.2, () => say('Rafe: "There\'s a boy in your service passage. In Halwen\'s coat."')); C(6.4, () => say('Bren Tal: "Not one of ours."')); C(9.2, () => say('Nobody at the gate knows him. Nobody asks to.'));
  C(12.4, () => say('Bren opens the gate for the Watch. Somebody brings him clean linen, and does not ask what it is for.')); C(15.6, fin); }

// W12, The culvert (the book; novel chapter 12): goblins digging at the cistern seam under Halwen's service yard. The
// lower cistern is the Last Gardens' water (lore/halwen-house.md: "the larger lower cistern now used by the
// settlement"; a failed seam in its lining is one of the lore's two causes of the loss), and Sella Morn, its keeper,
// stops selling water when the level falls (lore/the-last-gardens.md). Merrick cannot fit; Rafe and Edda go in. The
// book's tell ("Eyes shine back the lamp; they come along the pipe one at a time.") and counter (Floor and Roof:
// Rafe prone with the point, Edda ramming the cudgel over his back) are the fight's: a pipe a metre wide, the file,
// and the joint act Floor and Roof (joint-acts.json, chapter 12) first offered here. Its cost (Rafe's cheek opened
// eye to ear; Edda's calf bitten) and finds (shared water points; white linen for Merrick's arm) go into the save.
// By rule (new): two goblins (the nest rule, as W2), where they dig and stand, where Merrick waits, that the maul
// cannot be swung nor a stake set in the pipe, the cudgel as the open rules' club, that the book's wounds are said at
// the first hit on each and written at the end however the fight fell, and that a lost fight starts the beat again.
function stageW12(beat) {
  const U = under, A = (z) => U && U.areas.find((a) => a.z === z), culv = A(14), vault = A(13);
  if (!U || !U.built || !culv || !vault) { say('Halwen House and the water under it are not drawn here.'); return; }
  if (U.cur !== 1) { U.cur = 1; underShow(); } $('orders').replaceChildren();
  const W = (x, z) => [U.ox + x, U.oz + z], st = W(U.foot[0], U.foot[1]), cz = (culv.rect[0][1] + culv.rect[1][1]) / 2;
  storyParty().forEach((id, i) => { const f = party[IX[id]]; f.pos.set(st[0] - i * 0.6, 0, st[1] + (i % 2) * 0.4); f.to = null; f.anim = null; f.update(0); }); trail.length = 0; route = null; camAt.set(st[0], 0, st[1]);
  const mh = W(vault.rect[1][0] - 0.6, cz + 1.4), m = party[IX.merrick]; m.away = true; m.tied = true; m.mesh.visible = m.shadow.visible = true; m.pos.set(mh[0], 0, mh[1]); m.face = 1; m.to = null; m.anim = null; m.update(0);
  const gobs = [0, 1].map((i) => { const [x, z] = W(culv.rect[0][0] + 1.4 + i * 1.3, cz), f = new Fig('goblin', x, z, -1); f.speed = 3.0; f.update(0); return { fig: f, data: goblinData('w12g' + i), where: 'culvert' }; });
  const joint = { id: 'floor', name: 'Floor and Roof', needs: ['rafe', 'edda'], says: 'In the pipe: Rafe flat with the point takes the floor, Edda over his back with the cudgel takes the roof.', cudgel: [1, 4, 3] };
  story.run = { id: 'W12', U, culv, cz, gobs, joint, mh, step: 'down', t: 0, hit: {} };
  say(`${beat.title}. Under Halwen's service yard: the Last Gardens' cistern. Sella Morn has stopped selling water; the level is falling.`);
  story.cues = (story.cues || []).concat([{ at: tNow + 3.8, fn: () => say('Scraping, east, past the black water: something digging at the seam.') }]);
}
function w12Step(dt) { const run = story.run; if (!run || run.id !== 'W12') return; run.t += dt; for (const q of run.gobs) if (!inFight(q)) { if (!q.done) { q.fig.ready = run.step !== 'down'; q.fig.face = -1; } q.fig.update(dt); }
  if (mode !== 'walk') return; const lead = party[0], lx = lead.pos.x - run.U.ox, lz = lead.pos.z - run.U.oz, x0 = run.culv.rect[0][0];
  if (run.step === 'down' && Math.hypot(lx - (x0 - 0.6), lz - run.cz) < 3.2) { run.step = 'mouth'; say('The culvert: a crawl a metre wide. Merrick cannot fit. Rafe and Edda go in.'); }
  if ((run.step === 'down' || run.step === 'mouth') && lx > x0 - 0.2 && Math.abs(lz - run.cz) < 0.8) { run.step = 'fight'; const g0 = run.gobs[0].fig;
    swarmFight(run.gobs, true, 'w12', [lead.pos.x, run.U.oz + run.cz], 1, 'x', 'Eyes shine back the lamp. They come along the pipe one at a time.', { pipe: true, joint: run.joint }); g0.face = -1;
    story.cues = (story.cues || []).concat([{ at: tNow + 2.5, fn: () => { if (tac && tac.beat && tac.beat.why === 'w12' && !tac.over) say('Floor and Roof: hold Rafe until Edda is ready, then call it.'); } }]); } }
function w12Hit(id) { const run = story.run; if (!run || run.id !== 'W12' || run.hit[id]) return; if (id === 'rafe') { run.hit.rafe = true; say('A blade along Rafe\'s face: his cheek opened, eye to ear.'); } else if (id === 'edda') { run.hit.edda = true; say('Teeth in Edda\'s calf.'); } }
function w12End(run, e) {
  for (const f of party) f.ready = false; for (const q of run.gobs) q.fig.ready = false;
  if (e.result !== 'won') { card('<h1>The culvert keeps them</h1><p>The two are down in the pipe. Begin the beat again.</p>', 'Begin again', () => { for (const q of run.gobs) q.fig.mesh.visible = q.fig.shadow.visible = false; party.forEach((f) => { f.anim = null; }); story.run = null; stageW12(story.beat); }); return; }
  for (const q of run.gobs) q.done = true; run.step = 'end';
  const got = levels ? levels.award(levels.worth(run.gobs.map((q) => q.data.challenge)), ['rafe', 'edda']) : null;
  story.cues = (story.cues || []).concat([{ at: tNow + 1.6, fn: () => card(`<h1>The culvert</h1><p>The seam is quiet. Sella Morn's water stops falling.</p><p><b>Cost.</b> Rafe's cheek opened eye to ear; Edda's calf bitten.</p><p><b>Found.</b> Shared water points. White linen for Merrick's arm.</p><p><b>Floor and Roof.</b> ${run.floorUsed ? 'Used here for the first time.' : 'Learned here, in the pipe.'}</p>${got ? `<p>Worth ${got.total}, ${got.each} each.${got.ups.length ? ' ' + got.ups.map((u) => `${NAMES[u.id]} is level ${u.level}.`).join(' ') : ''}</p>` : ''}`, 'Go on', () => {
    story.wounds.push({ who: 'rafe', where: 'cheek, eye to ear', beat: 'W12' }, { who: 'edda', where: 'calf, bitten', beat: 'W12' });      // the book's cost stands, however the blows fell
    story.finds = (story.finds || []).concat(['shared water points (the Last Gardens)', "white linen for Merrick's arm"]); story.learned = (story.learned || []).concat(['Floor and Roof']);
    party[IX.merrick].tied = false; for (const q of run.gobs) q.fig.mesh.visible = q.fig.shadow.visible = false; story.done.push('W12'); story.run = null; saveStory(); state.beatDone = 'W12'; story.nextAt = tNow + 8; }) }]);
}

// W15, The third arch (the book; novel chapter 15; lore/roofed-mile-third-arch.md): the thing in the roof of the
// Roofed Mile, the gallery-crawler of sitting 67, met at the third arch. The book's tell ("Grit sifts down; a
// dragging sound overhead. It comes to a cough.") and counter ("Quicklime in the face, then lamp oil and fire. It is
// driven off, not killed, and never named."), cost (Merrick's back raked in four furrows; the lamp) and finds (the
// road north open; the first of the crust) are played and written into the save. Nobody names it: the beat calls it
// only "it". By rule (new): the third arch is the atlas's, counted from the south mouth (the zone sheet puts it
// further in; the owner has that question); the company comes in at the south mouth; one sack of the Split Kiln's
// half cart is carried as fight lime if the save has it, beside the handcart's two; it drops at Merrick's cough under
// the arch; in this beat lime blinds it for two turns without ending the fight, the lamp's oil and fire (after the lime)
// drive it up into the roof, and nothing brings it below 1 hit point; the furrows are said at its first hit on
// Merrick and written at the end however the fight fell; the lamp is gone from the story until a lamp is found
// again (W16's hewer's lamp). Not played: the Old Charcoal Lodge's five bowls for six and the bell code in Edrin's
// gutter lead, which the chapter has but the beat does not.
const lampGone = () => story.on && (story.spent || []).includes('the lamp') && !(story.finds || []).some((f) => /hewer's lamp/i.test(f));
function stageW15(beat) {
  const C = crawler; if (!gal || !gal.atFn || !C) { say('The Roofed Mile or the thing in its roof is not drawn here.'); return; }
  const sA = gal.L - GALLERY.bay * 2.5, sIn = gal.L - 1.5, [x0, z0] = gal.atFn(sIn, 0);      // the third arch, counted from the south mouth (the atlas)
  storyParty().forEach((id, i) => { const f = party[IX[id]]; const [x, z] = gal.atFn(sIn + i * 1.1, 0); f.pos.set(x, 0, z); f.to = null; f.anim = null; f.update(0); }); trail.length = 0; route = null; camAt.set(x0, 0, z0);
  const f = C.dogs[0].fig, [hx, hz] = gal.atFn(sA, 3.6); C.home = [hx, hz]; C.sD = sA; C.state = 'beat'; C.spent = false; C.told = true; C.dogs[0].down = false; C.dogs[0].fled = false; f.pos.set(hx, 0, hz); f.lift = 5.8; f.anim = null; f.mesh.visible = f.shadow.visible = false; f.update(0);
  const d = C.dogs[0].data; d.noKill = true; d.limeHolds = true; C.extra = { oil: true, noLamp: false };
  const half = (story.finds || []).some((q) => /half a cart of lime/.test(q)); if (half && (state.lime || 0) < 1) { state.lime = 1; state.limeFromKiln = true; }
  story.run = { id: 'W15', C, sA, step: 'walk', t: 0, hurt: false, lampGone: false };
  say(`${beat.title}. The Roofed Mile, from the south mouth.${half ? ' A sack of the Split Kiln\'s lime rides with them.' : ''}`);
}
function w15Hit() { const run = story.run; if (!run || run.id !== 'W15' || run.hurt) return; run.hurt = true; say('It rakes Merrick across the back: four furrows.'); }
function w15Step(dt) { const run = story.run; if (!run || run.id !== 'W15') return; run.t += dt; const C = run.C, f = C.dogs[0].fig, lead = party[0];
  if (run.step === 'walk' && mode === 'walk') { const g = galAt(lead.pos.x, lead.pos.z); if (!g || !g.in) return;
    if (!run.grit && Math.abs(g.s - run.sA) < 14) { run.grit = true; say('Grit sifts down. A dragging sound overhead.'); }
    if (Math.abs(g.s - run.sA) < 2.4) { run.step = 'cough'; run.ct = 0; const m = party[IX.merrick]; m.play('hurt', 0.5); say('Merrick coughs.'); } return; }
  if (run.step === 'cough') { run.ct += dt; if (run.ct > 0.9) { run.step = 'drop'; run.dt = 0; const m = party[IX.merrick], g = galAt(m.pos.x, m.pos.z), [x, z] = gal.atFn(Math.max(0, Math.min(gal.L, (g ? g.s : run.sA) - 1.6)), 0.8); f.pos.set(x, 0, z); f.lift = 5.8; f.face = Math.sign(m.pos.x - x) || 1; f.mesh.visible = f.shadow.visible = true; say('It comes to the cough. It drops out of the roof.'); } return; }
  if (run.step === 'drop') { run.dt += dt; f.lift = Math.max(0, 5.8 * (1 - (run.dt / 0.45) ** 2)); f.update(dt); if (run.dt >= 0.45) { f.lift = 0; run.step = 'fight'; C.state = 'fight'; startFight(C); } return; }
  if (run.step === 'fight' && mode === 'walk' && (!fight || fight.over)) { const d = C.dogs[0];
    if (state.lastResult !== 'won') { run.step = 'lost'; card('<h1>The Mile keeps them</h1><p>The company is down under the third arch.</p>', 'Begin again', () => { party.forEach((q) => { q.anim = null; }); f.mesh.visible = f.shadow.visible = false; C.state = 'wait'; story.run = null; stageW15(story.beat); }); return; }
    run.step = 'up'; run.ut = 0; C.state = 'beat'; d.fled = true; f.to = null;
    if (beatScene('third-arch', () => { if (story.run !== run) return; f.mesh.visible = f.shadow.visible = false; C.state = 'gone'; run.step = 'end'; w15Finish(run); })) { run.step = 'scene'; f.mesh.visible = f.shadow.visible = false; return; } }      /* C9 (sitting 143): the lime, the fire, it going up into the roof; the lamp lost; Merrick's back. The card follows it */
  if (run.step === 'up') { run.ut += dt; f.lift = Math.min(5.8, run.ut * 5); f.update(dt); if (f.lift >= 5.8) { f.mesh.visible = f.shadow.visible = false; C.state = 'gone'; run.step = 'end'; w15Finish(run); } }
}
function w15Finish(run) {
  card(`<h1>The third arch</h1><p>It is driven off into the roof, burning. Nobody names it.</p><p><b>Cost.</b> Merrick's back raked in four furrows; the lamp.</p><p><b>Found.</b> The road north open. The first of the crust.</p>${state.lastTally ? `<p>Worth ${state.lastTally.total}, ${state.lastTally.each} each.</p>` : ''}`, 'Go on', () => {
    story.wounds.push({ who: 'merrick', where: 'back, four furrows', beat: 'W15' });      // the book's cost stands, however the blows fell
    story.spent = (story.spent || []).concat(['the lamp']); story.finds = (story.finds || []).concat(['the road north open']); story.cough = { who: 'merrick', stage: 'crust', beat: 'W15' };      // N15: the cough's crust begins here
    story.done.push('W15'); story.run = null; saveStory(); state.beatDone = 'W15'; story.nextAt = tNow + 8; }); }

// W13, The Kin (the Z2 book, road W13; novel chapter 13; O42): the Gutter Kin's maintenance trench along the back of Halwen's
// glasshouse range, at night, wired at ankle and throat height (its room sheet). The tell is the book's: wires at ankle height, and
// they do not shout. Edda reads the wires (held-the-gate.md: she reads the Kin's wires, 13); the counter is the book's: read the
// terms aloud twice and keep to them. Jude Marle, the hired road hand, runs at the trench in the dark and meets the throat-height
// wire (O42). A hand charges Rafe and he takes it with Let it come (the readied point, joint-acts.json). The Kin agree to go if all
// six go. New: where the six stand in the trench, Jude walking with the company, the terms' words, which hand charges (Kett), the
// numbers of Rafe's readied thrust and of Kett's guard, where the trench's edge is taken to be, the order of it all.
const W13 = { edge: 80.6, near: 74.8, tz: [-34, -20], kx: 82.4, rafe: { atk: 5, die: 8, plus: 3 }, kettAC: 11 };
function w13Land() { return lands.find((l) => l.plan === 'halwen-house'); }
function stageW13(beat) {
  const L = w13Land(); if (!L) { say('Halwen House is not drawn here.'); return; }
  const W = (x, z) => [L.at[0] + x, L.at[1] + z], [gx, gz] = W(58, -30);      // outside the range's gate, on the garden side
  storyParty().forEach((id, i) => { const f = party[IX[id]]; f.pos.set(gx - i * 1.2, 0, gz + (i % 2) * 1.1); f.to = null; f.anim = null; f.update(0); }); trail.length = 0; route = null; camAt.set(gx, 0, gz);
  const kin = []; KIN.forEach((nm, i) => { const q = pending.flatMap((P) => P.people || []).find((p) => p.name === nm); const [x, z] = W(W13.kx, W13.tz[0] + i * (W13.tz[1] - W13.tz[0]) / (KIN.length - 1)); let f = q && q.fig; if (!f) { f = new Fig(KIN_KIND[nm], x, z, -1); f.speed = 0; } kin.push({ nm, f, home: f.pos.clone(), mine: !q }); f.pos.set(x, 0, z); f.face = -1; f.ready = true; f.mesh.visible = f.shadow.visible = true; f.update(0); });
  const jude = new Fig('folk-b', gx - 3.6, gz - 1.2, 1); jude.speed = 2.6; jude.update(0);
  story.run = { id: 'W13', L, W, kin, jude, step: 'walk', t: 0, read: false };
  say(`${beat.title}. Halwen's glasshouse range, at night. The Gutter Kin are in the maintenance trench along the back wall. Jude Marle, a hired road hand, walks with the company.`); }
function w13Read() { const run = story.run; if (!run || run.id !== 'W13' || run.read || run.step !== 'walk') return false; const lx = party[0].pos.x - run.L.at[0]; if (lx < W13.near) return false;
  run.read = true; run.step = 'terms'; run.tt = 0; say('Edda reads the wires: ankle here, throat there, and the covers on the left are sound. Nobody crosses.'); return true; }
function w13Step(dt) { const run = story.run; if (!run || run.id !== 'W13') return; run.t += dt; const lead = party[0], lx = lead.pos.x - run.L.at[0];
  if (run.jude && run.step !== 'run' && run.step !== 'down' && run.step !== 'end') { const tg = new THREE.Vector3(lead.pos.x - 2.4, 0, lead.pos.z - 1.4); if (Math.hypot(run.jude.pos.x - tg.x, run.jude.pos.z - tg.z) > 1.2) { run.jude.to = tg; run.jude.update(dt, 2.2); } else { run.jude.to = null; run.jude.update(dt); } }
  if (run.step === 'walk') { if (!run.told && lx > 70) { run.told = true; say('Wires at ankle height. Nobody in the trench shouts.'); }
    if (lx > W13.edge) { run.step = 'end'; w13Lost(run); } return; }
  if (run.step === 'terms') { run.tt += dt; if (run.tt > 1.5 && !run.card) { run.card = true;
      card('<h1>The Kin\'s terms</h1><p>Hesh Split-Lip, from the trench: "Goods down where we can see them. The way out stays clear. Nobody comes over the trench. Say it back. Twice."</p>', 'Read the terms back, twice', () => { say('Rafe reads the terms back. Then again, word for word.'); run.step = 'run'; run.rt = 0; if (beatScene('jude', () => { run.sceneDone = true; })) run.scened = true; }); } return; }      // C7 (sitting 141): the moment rendered, from the terms said twice to the wire
  if (run.step === 'run') { run.rt += dt; const J = run.jude, [wx, wz] = run.W(W13.edge + 0.8, (W13.tz[0] + W13.tz[1]) / 2 - 1);
    if (run.scened) { if (!run.sceneDone) return; J.pos.set(wx, 0, wz); J.to = null; J.play('fall', 0.05, true); J.update(0); run.step = 'down'; run.dt = 0; say('The wire at throat height took him at a run.'); return; }      /* the cutscene ran it; he lies where it left him */
    if (run.rt < 0.6) { if (!run.said) { run.said = true; say('Jude Marle will not wait for it. He runs at the trench in the dark.'); } return; }
    const tgt = new THREE.Vector3(wx, 0, wz); J.to = tgt; J.update(dt, 4.2); if (Math.hypot(J.pos.x - tgt.x, J.pos.z - tgt.z) < 0.4) { run.step = 'down'; run.dt = 0; J.play('fall', 1.2, true); say('The wire at throat height takes him at a run.'); } return; }
  if (run.step === 'down') { run.dt += dt; run.jude.update(dt);
    if (run.dt > 1.4 && !run.charged) { run.charged = true; const K = run.kin.find((k) => k.nm === 'Kett'); if (K) { run.kTo = new THREE.Vector3(lead.pos.x + 1.4, 0, lead.pos.z); K.f.to = run.kTo.clone(); } say('A hand comes up out of the trench at Rafe: Kett. Rafe sets his feet, point out. Let it come.'); }
    if (run.charged) { const K = run.kin.find((k) => k.nm === 'Kett'); if (K && run.kTo) { K.f.to = K.f.to || null; K.f.update(dt, 5); if (Math.hypot(K.f.pos.x - run.kTo.x, K.f.pos.z - run.kTo.z) < 0.6 || run.dt > 3.4) { K.f.to = null; run.step = 'end'; w13LetItCome(run, K); } } else if (run.dt > 3) { run.step = 'end'; w13LetItCome(run, null); } } } }
function w13LetItCome(run, K) { const R = W13.rafe, d = () => 1 + Math.floor(Math.random() * 20), r1 = d(), r2 = d(), roll = Math.max(r1, r2), hit = roll === 20 || (roll !== 1 && roll + R.atk >= W13.kettAC), dmg = hit ? 2 + Math.floor(Math.random() * R.die) + Math.floor(Math.random() * R.die) + R.plus : 0;
  if (K) { K.f.play(hit ? 'hurt' : 'ready', 0.8); const back = run.W(W13.kx, K.home ? (K.f.pos.z - run.L.at[1]) : -27); K.f.to = new THREE.Vector3(back[0], 0, back[1]); }
  const how = hit ? `The point takes Kett as he comes (${r1} and ${r2}, the better ${roll}, +${R.atk}: ${dmg} hurt). He goes back over the lip.` : `Kett comes onto the point and twists off it (${r1} and ${r2}: missed). He goes back over the lip.`;
  say(how); setTimeout(() => say('Hesh: "Kett. Back. They said it twice."'), 900);
  card(`<h1>The Kin</h1><p>${how}</p><p>Jude Marle ran at the trench in the dark, and the wire at throat height took him.</p><p><b>Cost.</b> Jude Marle. Rafe's welcome above the yard.</p><p><b>Found.</b> The Kin agree to go if all six go.</p>`, 'Go on', () => {
    for (const k of run.kin) { if (k.mine) { k.f.mesh.visible = k.f.shadow.visible = false; } else { k.f.pos.copy(k.home); k.f.to = null; k.f.ready = false; k.f.update(0); } }
    run.jude.mesh.visible = run.jude.shadow.visible = false;
    story.spent = (story.spent || []).concat(['Jude Marle', "Rafe's welcome above the yard"]); story.finds = (story.finds || []).concat(['the Kin agree to go if all six go']);
    story.done.push('W13'); story.run = null; saveStory(); state.beatDone = 'W13'; story.nextAt = tNow + 8; }); }
function w13Lost(run) { card('<h1>The trench keeps its wires</h1><p>The ankle wire takes Rafe\'s feet in the dark, and the Kin are gone along the trench before he is up.</p><p>Wires at ankle height: let Edda read them (F) before anyone goes near the edge.</p>', 'Begin again', () => { for (const k of run.kin) if (k.mine) k.f.mesh.visible = k.f.shadow.visible = false; else { k.f.pos.copy(k.home); k.f.update(0); } run.jude.mesh.visible = run.jude.shadow.visible = false; party.forEach((q) => { q.anim = null; }); story.run = null; stageW13(story.beat); }); }

// W14, The approved load (the Z2 book, road W14; novel chapter 14; O41, O42): the Gutter Kin's move from Halwen's
// glasshouse range down the lower track to the Old Charcoal Lodge, with Sere carried on the Grey Lash's frame (her hip:
// lore/gutter-kin-members.md; the frame: lore/grey-lash.md). The lower track is Greymaw country (the zone sheet's 39: a
// pack of four to nine). Rauth Kell lifts the child's bundle; Edda's Set is first used; Sere drops the load and steps off
// the frame, running wide of the file, and the dogs take her before anyone reaches her (O42); only then a whistle, and
// Hesh charges Rafe: "Find him, Watch." The book's tell: they take the one who drops the load and runs wide. Its
// counter: keep the frame together; nobody runs. Cost: Sere. Found: the second Bright Hour; five reach the lodge.
// New, by rule: the file's order (Hesh ahead, Tern Roke and Brik at the poles, Kett, Iss and Moth beside, Rauth Kell
// behind), its pace (1.2 m/s, waiting when the company falls 12 m behind), six dogs pacing 14 to 18 m off, the warning at
// 11 m and the loss at 16 m from the frame, the dog that comes at the frame a third of the way down and the four seconds
// for the Set, where Sere steps off (by the hunting ground's mark), the frame's look, and the way to the lodge's door.
const W14 = { pace: 1.2, wait: 12, warn: 11, wide: 16, setAt: 0.3, setFor: 4, sereAt: 0.7, dogs: 6 };
function w14Path() {
  const rt = R && R.routes.find((r) => { const a = r.pts[0], b = r.pts[r.pts.length - 1]; return Math.hypot(a[0] - 740, a[1] - 2190) < 25 && Math.hypot(b[0] - 450, b[1] - 2212) < 25; });
  const L = lands.find((l) => l.plan === 'charcoal-lodge'), lodge = L && L.areas.find((a) => a.room === 'charcoal-lodge-3'); if (!rt || !L || !lodge) return null;
  const dx = L.at[0] + (lodge.rect[0][0] + lodge.rect[1][0]) / 2, dz = L.at[1] + lodge.rect[1][1] + 3;      // the lodge's open front, on the track side
  const pts = []; for (let i = 0; i < rt.pts.length - 1; i++) { const [ax, az] = rt.pts[i], [bx, bz] = rt.pts[i + 1]; pts.push([ax, az]); if ((ax - dx) * (bx - dx) <= 0) { const k = (dx - ax) / (bx - ax), y = az + (bz - az) * k; pts.push([dx, y], [dx, dz]); break; } }
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (s) => { s = Math.max(0, Math.min(cum[cum.length - 1], s)); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const k = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az) || 1; return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, nx: -(bz - az) / l, nz: (bx - ax) / l }; };
  return { pts, len: cum[cum.length - 1], at, L }; }
function w14Frame() { const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x6b5a44 }), grey = new THREE.MeshLambertMaterial({ color: 0x8b8a86 });
  for (const s of [-0.38, 0.38]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.4, 6), wood); p.rotation.z = Math.PI / 2; p.position.set(0, 0, s); g.add(p); }      // two poles, the length of the frame
  for (let i = -3; i <= 3; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.86), wood); sl.position.set(i * 0.26, 0.02, 0); g.add(sl); }      // slats lashed across
  for (const x of [-0.95, 0.95]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.9), grey); r.position.set(x, 0.04, 0); g.add(r); }      // the grey cloth the Grey Lash mark their gear with, at the lashings
  const load = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.6), new THREE.MeshLambertMaterial({ color: 0x5a5148 })); load.position.set(-0.75, 0.17, 0); g.add(load);      // the load, bundled at the foot
  root.add(g); return { g, load }; }
function stageW14(beat) {
  const P = w14Path(); if (!P) { say('The lower track or the Old Charcoal Lodge is not drawn here.'); return; }
  for (const p of [...allPeople(), ...pending.flatMap((q) => q.people || [])]) if (KIN.includes(p.name) && p.fig) p.fig.mesh.visible = p.fig.shadow.visible = false;      // the Kin walk with the file now
  const s0 = 14, a0 = P.at(s0 - 9); storyParty().forEach((id, i) => { const f = party[IX[id]], q = P.at(s0 - 9 - i * 1.1); f.pos.set(q.x + q.nx * (i % 2) * 0.7, 0, q.z + q.nz * (i % 2) * 0.7); f.to = null; f.anim = null; f.busy = false; f.update(0); }); trail.length = 0; route = null; camAt.set(a0.x, 0, a0.z);
  const mk = (kind, nm, off, side) => { const p = P.at(s0 + off), f = new Fig(kind, p.x + p.nx * side, p.z + p.nz * side, -1); f.speed = 0; f.update(0); return { nm, f, off, side }; };
  const file = [mk(KIN_KIND['Hesh Split-Lip'], 'Hesh Split-Lip', 6, 0), mk('folk-c', 'Tern Roke', 1.6, 0), mk(KIN_KIND.Brik, 'Brik', -1.6, 0), mk(KIN_KIND.Kett, 'Kett', 3.4, 1.3), mk(KIN_KIND.Iss, 'Iss', -3.2, -1.3), mk(KIN_KIND.Moth, 'Moth', -4.6, 1.1), mk('folk-d', 'Rauth Kell', -7, 0)];
  const sere = mk(KIN_KIND.Sere, 'Sere', 0, 0); sere.f.lift = 0.72; const fr = w14Frame();
  const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Greymaw'), dogs = []; for (let i = 0; i < W14.dogs; i++) { const side = i % 2 ? 1 : -1, off = -12 + i * 5, p = P.at(s0 + off), f = new Fig('greymaw', p.x + p.nx * side * 30, p.z + p.nz * side * 30, -1); f.speed = 3.4; f.mesh.visible = f.shadow.visible = false; f.update(0); dogs.push({ f, side, off, r: 14 + (i * 7) % 5 }); }
  story.run = { id: 'W14', P, s: s0, file, sere, fr, dogs, kind, step: 'walk', t: 0, warned: false };
  say(`${beat.title}. The lower track's turning into the birch, by day. The Gutter Kin move to the Old Charcoal Lodge, Sere on the Grey Lash's frame. A carrier's mark on the first tree says not to take this track.`);
  story.cues = (story.cues || []).concat([{ at: tNow + 3.5, fn: () => { if (story.run && story.run.id === 'W14') say('Rauth Kell lifts the child\'s bundle, weighs it, and sets it back on the frame. The load is approved.'); } }]); }
function w14Place(run, dt) { const { P, s } = run, sp = W14.pace * 1.7;
  for (const m of run.file) { if (m.gone || m.free) continue; const p = P.at(s + m.off); m.f.to = new THREE.Vector3(p.x + p.nx * m.side, 0, p.z + p.nz * m.side); m.f.update(dt, m.run || sp); }
  const tp = run.file.find((m) => m.nm === 'Tern Roke').f, bk = run.file.find((m) => m.nm === 'Brik').f, mx = (tp.pos.x + bk.pos.x) / 2, mz = (tp.pos.z + bk.pos.z) / 2;
  run.fr.g.position.set(mx, height(mx, mz) + 0.78, mz); run.fr.g.rotation.y = -Math.atan2(tp.pos.z - bk.pos.z, tp.pos.x - bk.pos.x); run.fx = mx; run.fz = mz;
  if (!run.sere.off) { run.sere.f.pos.set(mx, 0, mz); run.sere.f.update(dt); } }
function w14AfterScene(run) { if (story.run !== run) return; const S = run.sere; S.off = true; S.down = true; S.f.mesh.visible = S.f.shadow.visible = false; run.fr.load.visible = false;      /* as the scene left it: Sere gone, the dogs gone, Hesh back in the file */
  for (const d of run.dogs) { d.gone = true; d.f.mesh.visible = d.f.shadow.visible = false; } run.file = run.file.filter((m) => m.nm !== 'Sere'); const H = run.file.find((m) => m.nm === 'Hesh Split-Lip'); if (H) { H.free = false; H.f.to = null; }
  say('Hesh took Rafe by the coat. "Find him, Watch." Then he went back to the front of the file.'); run.step = 'after'; run.qt = 0; }
function w14Dogs(run, dt) { const { P, s } = run;
  for (const d of run.dogs) { if (d.gone) continue; if (d.to) { d.f.to = d.to.clone(); d.f.update(dt, d.v || 6); continue; } const p = P.at(s + d.off + Math.sin(run.t * 0.35 + d.off) * 3), r = d.r + Math.sin(run.t * 0.5 + d.off) * 2; d.f.to = new THREE.Vector3(p.x + p.nx * d.side * r, 0, p.z + p.nz * d.side * r); d.f.update(dt, 3.4); } }
function w14Step(dt) { const run = story.run; if (!run || run.id !== 'W14' || mode !== 'walk') return; run.t += dt; const lead = party[0], far = Math.hypot(lead.pos.x - (run.fx || lead.pos.x), lead.pos.z - (run.fz || lead.pos.z)), frac = run.s / run.P.len;
  const moving = run.step === 'walk' || run.step === 'after'; if (moving && far < W14.wait) run.s = Math.min(run.P.len, run.s + W14.pace * dt);
  w14Place(run, dt); w14Dogs(run, dt);
  if (run.lost && run.t > run.lostAt) { if (!run.lostCard) { run.lostCard = true; w14Lost(run, run.lost); } return; }
  if (run.t > 6 && !run.seen) { run.seen = true; for (const d of run.dogs) d.f.mesh.visible = d.f.shadow.visible = true; say('Grey shapes in the birch, keeping pace with the frame.'); }
  if (run.step !== 'end' && run.step !== 'sere' && run.step !== 'whistle' && !run.lost) { if (far > W14.warn && !run.warned) { run.warned = true; say('The dogs turn with you. Keep to the frame.'); } if (far < W14.warn - 2) run.warned = false;
    if (far > W14.wide) { run.lost = 'wide'; const pick = run.dogs.filter((d) => !d.gone).slice(0, 3); for (const d of pick) { d.to = lead.pos.clone(); d.v = 7; } run.lostAt = run.t + 1.6; return; } }
  if (run.step === 'walk' && frac > W14.setAt && !run.setDone) { run.step = 'set'; w14Turns(run); return; }      /* the dog at the frame, on the open rules' turns (sitting 134) */
  if (run.step === 'walk' && frac > W14.sereAt && !run.scened && beatScene('sere', () => w14AfterScene(run))) { run.scened = true; run.step = 'scene'; return; }      /* C8 (sitting 142): the moment rendered, from her stepping off to Hesh's words; the beat goes on after it */
  if (run.step === 'scene') return;
  if (run.step === 'walk' && frac > W14.sereAt) { run.step = 'sere'; run.qt = 0; const S = run.sere; S.off = true; S.f.lift = 0; run.fr.load.visible = false; const p = run.P.at(run.s + 4), sd = lead.pos.x * run.P.at(run.s).nx + lead.pos.z * run.P.at(run.s).nz > run.fx * run.P.at(run.s).nx + run.fz * run.P.at(run.s).nz ? -1 : 1;
    S.to = new THREE.Vector3(p.x + p.nx * sd * 13, 0, p.z + p.nz * sd * 13); say('Sere drops the load and steps off the frame. She goes wide of the file, into the birch.'); return; }
  if (run.step === 'sere') { run.qt += dt; const S = run.sere; if (!S.down) { S.f.to = S.to.clone(); S.f.update(dt, 1.7); }
    if (run.qt > 1.2 && !run.closing) { run.closing = true; for (const d of run.dogs.filter((q) => !q.gone)) { d.to = new THREE.Vector3(S.to.x + (Math.random() - 0.5) * 2, 0, S.to.z + (Math.random() - 0.5) * 2); d.v = 8; } }
    if (run.qt > 3 && !S.down) { S.down = true; S.f.to = null; S.f.play('fall', 1.0, true); say('The dogs have her before anyone reaches her.'); }
    if (run.qt > 4.6) { run.step = 'whistle'; run.qt = 0; say('A whistle, from somewhere in the birch.'); for (const d of run.dogs.filter((q) => !q.gone)) { const a = Math.random() * 6.28; d.to = new THREE.Vector3(S.to.x + Math.cos(a) * 60, 0, S.to.z + Math.sin(a) * 60); d.v = 7; } } return; }
  if (run.step === 'whistle') { run.qt += dt;
    if (run.qt > 1.8 && !run.hesh) { run.hesh = true; for (const d of run.dogs) { d.gone = true; d.f.mesh.visible = d.f.shadow.visible = false; } const H = run.file.find((m) => m.nm === 'Hesh Split-Lip'); H.free = true; run.hTo = true; }
    if (run.hesh && run.hTo) { const H = run.file.find((m) => m.nm === 'Hesh Split-Lip'); H.f.to = new THREE.Vector3(lead.pos.x + 0.9 * (lead.pos.x > H.f.pos.x ? -1 : 1), 0, lead.pos.z); H.f.update(dt, 5.5); H.f.face = Math.sign(lead.pos.x - H.f.pos.x) || 1;
      if (Math.hypot(H.f.pos.x - lead.pos.x, H.f.pos.z - lead.pos.z) < 1.3 || run.qt > 6) { run.hTo = false; H.f.play('attack', 0.6); lead.play('hurt', 0.4); say('Hesh comes at Rafe and takes him by the coat. "Find him, Watch."'); run.step = 'after'; run.qt = 0; run.file = run.file.filter((m) => m.nm !== 'Sere'); setTimeout(() => { H.free = false; H.f.to = null; }, 1500); } } return; }
  if (run.step === 'after' && run.s >= run.P.len - 0.5) { run.step = 'end'; w14Finish(run); } }
// W14 on the open rules' turns (sitting 134; new by rule). A third of the way down a dog comes in low at the frame. The file stops
// and the turns begin where the company stands. The frame (Tern Roke and Brik at the poles, Sere on it) is in the fight as a thing to
// keep: it has no turn, Armour Class 11 and 9 hit points, and if it is brought to nothing it goes over with Sere on it and the try
// begins again. The dog goes for the frame, not the company, from 16 m off in the birch. Edda's Set (a Readied attack) is the book's
// answer: a dog that comes onto the stake and is hit runs off yelping into the birch. Killing it serves as well; Set is learned either way.
function w14Turns(run) { const d = run.dogs.find((q) => !q.gone); if (!d) { run.setDone = true; run.step = 'walk'; return; } run.charger = d;
  const p = run.P.at(run.s), sd = d.side; let x = run.fx + p.nx * sd * 16, z = run.fz + p.nz * sd * 16; for (let r = 16; r > 6 && !canGo(x, z); r -= 1) { x = run.fx + p.nx * sd * r; z = run.fz + p.nz * sd * r; }
  d.f.pos.set(x, 0, z); d.f.to = null; d.f.mesh.visible = d.f.shadow.visible = true; d.f.update(0);
  const fr = run.fr, shim = { pos: new THREE.Vector3(run.fx, 0, run.fz), face: 1, anim: null, play(n) { if (n === 'fall') { fr.g.rotation.z = 1.25; fr.g.position.y -= 0.45; this.anim = { name: 'fall' }; } else if (n === 'hurt') { fr.g.rotation.x = 0.16; setTimeout(() => { fr.g.rotation.x = 0; }, 260); } }, update() {} };
  const frame = { id: 'frame', side: 'party', name: 'The frame', x: run.fx, z: run.fz, hp: 9, max: 9, ac: 11, speed: 0, dexScore: 10, strScore: 10, wisScore: 10, attacks: [], thing: true, noDying: true, losesAll: true, downText: 'The frame goes over, with Sere on it.', fig: shim };
  const gob = { fig: d.f, data: greymawData('w14c') }; run.gob = gob;
  tacBeat([gob], { why: 'w14', form: 'file', stay: true, keep: true, things: [frame], line: 'A dog comes in low at the frame. The file stops.', foe: (u) => { u.goesFor = 'frame'; u.stakeFlees = 'It runs onto the point and does the rest itself. It goes off yelping into the birch.'; }, end: (e) => w14TurnsEnd(run, e) }); }
function w14TurnsEnd(run, e) { if (story.run !== run) return; const T = lastBeatF, u = T && T.unit('w14c'), d = run.charger;
  if (e.result !== 'won') { run.step = 'end'; run.lost = 'frame'; run.lostAt = run.t + 1.4; return; }
  run.setDone = true; run.step = 'walk'; d.f.anim = null;
  if (u && u.fled) { const p = run.P.at(run.s + 30), sd = d.side; d.to = new THREE.Vector3(p.x + p.nx * sd * 40, 0, p.z + p.nz * sd * 40); d.v = 6; setTimeout(() => { d.gone = true; d.f.mesh.visible = d.f.shadow.visible = false; }, 3500); }
  else { d.gone = true; d.f.play('fall', 0.9, true); }      // killed: it lies where it fell
  const e2 = party[IX.edda]; e2.busy = false; e2.ready = false; say('The file goes on.'); }
function w14Finish(run) {
  card(`<h1>The approved load</h1><p>The file comes to the Old Charcoal Lodge with the frame empty and the load carried. Five of the six go in under the standing rear wall.</p><p>Sere dropped the load and stepped off the frame, wide of the file, and the dogs had her before anyone reached her. Then the whistle; and Hesh, at Rafe: "Find him, Watch."</p><p><b>Cost.</b> Sere.</p><p><b>Found.</b> The second Bright Hour. Five reach the lodge.</p><p><b>Set.</b> Edda's, used here for the first time.</p>`, 'Go on', () => {
    for (const m of run.file) m.f.to = null; run.fr.g.visible = false; run.sere.f.mesh.visible = run.sere.f.shadow.visible = false;
    story.spent = (story.spent || []).concat(['Sere']); story.finds = (story.finds || []).concat(['the second Bright Hour', 'five reach the lodge']); story.learned = (story.learned || []).concat(['Set']);
    story.done.push('W14'); story.run = null; saveStory(); state.beatDone = 'W14'; story.nextAt = tNow + 8; }); }
function w14Lost(run, why) { if (story.run !== run) return;
  card(why === 'frame' ? '<h1>The frame goes over</h1><p>The dog comes in under the frame, and the frame goes over with Sere on it.</p><p>When one comes in low at the frame, Edda sets her stake (F).</p>' : '<h1>They take the one who runs wide</h1><p>The dogs were waiting for one of you to leave the file.</p><p>Keep the frame together; nobody runs.</p>', 'Begin again', () => w14Clear(run, true)); }
function w14Clear(run, again) { for (const m of run.file) m.f.mesh.visible = m.f.shadow.visible = false; run.sere.f.mesh.visible = run.sere.f.shadow.visible = false; for (const d of run.dogs) d.f.mesh.visible = d.f.shadow.visible = false; root.remove(run.fr.g);
  const e = party[IX.edda]; e.busy = false; e.ready = false; party.forEach((q) => { q.anim = null; }); story.run = null; if (again) stageW14(story.beat); }

// W16, The Fold (the Z2 book, road W16; novel chapter 16; O42): the ork den in Saint Vey's Fold's rear range, behind its
// packed doors. The book's tell: the den goes quiet before you see it. Its counter: refuse the raid; fight back to back in
// the corridor only to bring men out; wall the court instead. Harne, Brother Coll's escort, goes first into the den against
// Rafe's word and is killed in its corridor; Dack's arm is broken bringing him out (O42). The Crab, the joint act of
// Rafe and Merrick (joint-acts.json, chapter 16), is first used here. Coll Hathe carries one stone. Cost: Harne; Dack's
// arm. Found: a hewer's lamp with its wick cut (held-the-gate.md: three strokes and a ring cut in it, as on Rafe's sword);
// the court walled. New, by rule: where the company and Brother Coll's people stand, who asks for the raid (Harne), the 22 m
// at which the den goes quiet, the gap in the packing, the corridor fight against the den's three (two at the front, the
// shield going round by the chapel door), caught between them as giving advantage unless the two are back to back, two
// Crabs bringing them out, the new wall's place, length (24 m) and height (2.2 m), and where the lamp lies.
const W16 = { quiet: 22, door: [-71, 0], gap: [-69.6, 0], wall: { x: -65.5, z: [-12, 12], h: 2.2 }, out: 2 };
function w16Land() { return lands.find((l) => l.plan === 'saint-veys-fold'); }
function foldWall(L, k) { if (!L) return null; if (L.w16wall) { L.w16wall.scale.y = Math.max(0.02, k); return L.w16wall; }
  const tones = [0x8c877c, 0x77726a, 0x9a958a, 0x6a665f].map((c) => new THREE.Color(c)), x = L.at[0] + W16.wall.x, y0 = height(x, L.at[1]), rr = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1, st = [];
  let i = 0; for (let y = 0; y < W16.wall.h - 0.1;) { const ch = 0.2 + rr(++i) * 0.14; for (let z = W16.wall.z[0] + (rr(++i) * 0.3); z < W16.wall.z[1];) { const w = 0.35 + rr(++i) * 0.45; st.push([(rr(++i) - 0.5) * 0.1, y + ch / 2, z + w / 2, 0.8 + rr(++i) * 0.2, ch * (0.85 + rr(++i) * 0.2), w, (rr(++i) - 0.5) * 0.08, (rr(++i) - 0.5) * 0.12, (rr(++i) - 0.5) * 0.1, Math.floor(rr(++i) * 4)]); z += w + 0.03; } y += ch; }      // drystone, rough courses of uneven stone with no mortar, built by the Fold's masons in front of the packed door
  for (let z = W16.wall.z[0]; z < W16.wall.z[1]; z += 0.2 + rr(++i) * 0.08) { const h = 0.32 + rr(++i) * 0.12; st.push([0, W16.wall.h + h / 2 - 0.04, z, 0.75, h, 0.12, (rr(++i) - 0.5) * 0.3, 0, 0, 1 + Math.floor(rr(++i) * 3)]); }      // the cope, stones set on edge
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), st.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  st.forEach(([sx, sy, sz, w, h, d, rx, ry, rz, t], n) => { q.setFromEuler(e.set(rx, ry, rz)); m4.compose(new THREE.Vector3(sx, sy, sz), q, new THREE.Vector3(w, h, d)); im.setMatrixAt(n, m4); im.setColorAt(n, tones[t]); });      // one draw for the whole wall
  const g = new THREE.Group(); g.add(im); g.position.set(x, y0, L.at[1]); g.scale.y = Math.max(0.02, k); root.add(g); L.w16wall = g; state.foldWall = st.length; return g; }
function stageW16(beat) {
  const L = w16Land(); if (!L) { say('Saint Vey\'s Fold is not drawn here.'); return; }
  const W = (x, z) => [L.at[0] + x, L.at[1] + z], [sx, sz] = W(-40, 16);
  storyParty().forEach((id, i) => { const f = party[IX[id]]; f.pos.set(sx + i * 1.1, 0, sz + (i % 2) * 0.9); f.to = null; f.anim = null; f.busy = false; f.update(0); }); trail.length = 0; route = null; camAt.set(sx, 0, sz);
  const mk = (kind, nm, x, z, face) => { const [px, pz] = W(x, z), f = new Fig(kind, px, pz, face); f.speed = 0; f.update(0); return { nm, f }; };
  const folk = { coll: mk('folk-coll', 'Brother Coll Hathe', -46, 10, -1), harne: mk('folk-a', 'Harne', -50, 4, -1), dack: mk('folk-b', 'Dack', -49, 7, -1), aldith: mk('folk-d', 'Aldith', -44, -6, -1) };
  const pk = orkPacks.find((q) => q.den && q.place === 'saint-veys-fold-5'); if (pk) { pk.beat = true; pk.dogs.forEach((d, i) => { const [x, z] = W(-77 - i * 1.4, (i % 2) * 0.6 - 0.3); d.fig.pos.set(x, 0, z); d.fig.to = null; d.fig.face = 1; d.fig.mesh.visible = d.fig.shadow.visible = true; d.fig.update(0); }); }
  story.run = { id: 'W16', L, W, folk, pk, step: 'court', t: 0 };
  say(`${beat.title}. Saint Vey's Fold, the court, by day. Brother Coll Hathe and his two escorts, Harne and Dack; Aldith, the mason who speaks for the Fold. The rear range's doors are packed with rubble.`); }
function w16Refuse() { const run = story.run; if (!run || run.id !== 'W16' || run.step !== 'ask') return false; $('orders').replaceChildren();
  run.step = 'harne'; run.qt = 0; say('Rafe will not take them in. Harne goes anyway, first, through the gap in the packing.'); return true; }
function w16Raid() { const run = story.run; if (!run || run.id !== 'W16' || run.step !== 'ask') return false; $('orders').replaceChildren(); run.step = 'end';
  card('<h1>The den keeps them</h1><p>The company goes in first, after Harne, and the den closes on the corridor behind them.</p><p>Refuse the raid. Fight back to back in the corridor only to bring men out. Wall the court instead.</p>', 'Begin again', () => w16Clear(run, true)); return true; }
function w16Step(dt) { const run = story.run; if (!run || run.id !== 'W16') return; run.t += dt; for (const k in run.folk) { const q = run.folk[k]; if (!q.gone) q.f.update(dt, q.v || 2.2); }
  if (mode !== 'walk') return; const lead = party[0], [dx, dz] = run.W(...W16.door), d = Math.hypot(lead.pos.x - dx, lead.pos.z - dz);
  if (run.step === 'court' && d < W16.quiet) { run.step = 'ask'; say('The den goes quiet.'); setTimeout(() => { if (story.run !== run) return; say('Harne wants the den cleared before dark, the Watch in front.'); restButtons([['Refuse the raid', w16Refuse], ['Go in first', w16Raid]]); }, 1400); return; }
  if (run.step === 'harne') { run.qt += dt; const H = run.folk.harne, [gx, gz] = run.W(...W16.gap);
    if (!H.gone) { H.f.to = new THREE.Vector3(gx, 0, gz); H.v = 2.6; if (Math.hypot(H.f.pos.x - gx, H.f.pos.z - gz) < 0.4) { H.gone = true; H.f.mesh.visible = H.f.shadow.visible = false; run.in = run.qt; } }
    if (run.in != null && run.qt > run.in + 2.2 && !run.cry) { run.cry = true; say('A cry in the corridor. Then nothing.'); }
    if (run.cry && run.qt > run.in + 3.6 && !run.dackGo) { run.dackGo = true; say('Dack goes in after him.'); }
    if (run.dackGo) { const D = run.folk.dack; if (!D.gone) { D.f.to = new THREE.Vector3(gx, 0, gz); D.v = 3.2; if (Math.hypot(D.f.pos.x - gx, D.f.pos.z - gz) < 0.4) { D.gone = true; D.f.mesh.visible = D.f.shadow.visible = false; run.step = 'gap'; say('Into the corridor only to bring them out: back to back. Go to the gap.'); } } }
    return; }
  if (run.step === 'gap') { const [gx, gz] = run.W(...W16.gap); if (Math.hypot(lead.pos.x - gx, lead.pos.z - gz) < 2.6) { run.step = 'fight'; w16Fight(run); } } }
function w16Fight(run) { const [hx, hz] = run.W(W16.gap[0] - 0.6, W16.gap[1]);
  let orks = run.pk ? run.pk.dogs.filter((d) => !d.down && !d.gone).map((d) => ({ fig: d.fig, data: { ...d.data } })) : [];
  if (!orks.length) { const base = slice.enemies; orks = [0, 1, 2].map((i) => { const [x, z] = run.W(-77 - i * 1.4, 0), f = new Fig(i === 2 ? 'ork-shield' : 'ork-cleaver', x, z, 1); f.speed = 1.3; f.update(0); return { fig: f, data: { ...base[i === 2 ? 2 : 0], id: 'w16o' + i } }; }); run.mine = orks; }
  const joint = { id: 'crab', name: 'The Crab', needs: ['rafe', 'merrick'], says: 'Back to back, turning together: neither is taken from behind, and the two give ground together.', out: W16.out };
  swarmFight(orks, true, 'w16', [hx, hz], -1, 'x', 'In the corridor: the den\'s three. The one with the shield goes round by the chapel door to come at their backs. Bring the two out; do not clear it.', { joint });
  tac.extra.between = true; tac.extra.crabOut = W16.out; run.orks = orks;
  story.cues = (story.cues || []).concat([{ at: tNow + 2.5, fn: () => { if (tac && tac.beat && tac.beat.why === 'w16' && !tac.over) say('The Crab: Rafe and Merrick back to back. Twice, and they are out.'); } }]); }
function w16End(run, e) { for (const f of party) f.ready = false; for (const q of run.orks || []) q.fig.ready = false;
  if (e.result !== 'won') { card('<h1>The den keeps them</h1><p>The company is down in the corridor. Begin the beat again.</p>', 'Begin again', () => w16Clear(run, true)); return; }
  run.step = 'wall'; run.qt = 0; for (const q of run.orks || []) { if (run.pk) { const d = run.pk.dogs.find((x) => x.fig === q.fig); if (d && beatDown(q.data.id)) d.down = true; } }
  const [gx, gz] = run.W(-61.5, 2.2), D = run.folk.dack; storyParty().forEach((id, i) => { const f = party[IX[id]], [px, pz] = run.W(-60 + i * 1.2, -2.4 + (i % 2) * 0.9); f.pos.set(px, 0, pz); f.to = null; f.anim = null; f.update(0); }); trail.length = 0;      // out in the court, clear of where the wall goes D.gone = false; D.f.pos.set(gx, 0, gz); D.f.to = null; D.f.mesh.visible = D.f.shadow.visible = true; D.f.update(0);
  const H = run.folk.harne; H.f.pos.set(gx + 0.4, 0, gz - 1.6); H.f.mesh.visible = H.f.shadow.visible = true; H.f.to = null; H.f.play('fall', 0.01, true); H.f.update(0);
  say('They come out back to back with Dack between them, and Harne. Dack\'s arm is broken; Harne is dead.');
  if (beatScene('harne', () => { if (story.run !== run) return; foldWall(run.L, 1); run.rise = 1; run.carded = true; w16Finish(run); })) return;      /* C10 (sitting 144): the coming out, Harne, the wall and Coll's one stone, rendered; the card follows it */
  story.cues = (story.cues || []).concat([{ at: tNow + 2.6, fn: () => { say('Aldith: wall the court. The Fold\'s masons start in front of the packed door.'); const C = run.folk.coll, [wx, wz] = run.W(W16.wall.x + 1.1, 3); C.f.to = new THREE.Vector3(wx, 0, wz); C.v = 1.6; const st = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.32), new THREE.MeshLambertMaterial({ color: 0x8c877c })); root.add(st); run.stone = st; run.rise = 0; } },
    { at: tNow + 4.5, fn: () => say('Brother Coll Hathe carries one stone.') }]); }
function w16Wall(run, dt) { if (run.step !== 'wall' || run.rise == null) return; run.rise = Math.min(1, run.rise + dt / 6); foldWall(run.L, run.rise); const C = run.folk.coll.f; if (run.stone) { run.stone.position.set(C.pos.x + 0.25 * C.face, C.pos.y + 1.0, C.pos.z + 0.1); if (!C.to) { root.remove(run.stone); run.stone = null; } }
  if (run.rise >= 1 && !run.stone && !run.carded) { run.carded = true; w16Finish(run); } }
function w16Finish(run) { const got = levels ? levels.award(levels.worth((run.orks || []).filter((q) => beatDown(q.data.id)).map((q) => q.data.challenge || '1/2')), storyParty()) : null;
  card(`<h1>The Fold</h1><p>Harne went first into the den against Rafe's word, and was killed in its corridor. Dack's arm was broken bringing him out.</p><p>The court is walled in front of the packed door, and Brother Coll carried one stone of it.</p><p><b>Cost.</b> Harne. Dack's arm.</p><p><b>Found.</b> In the corridor, by the plunder pile: a hewer's lamp with its wick cut. Cut into it by hand, three strokes and a ring, the same mark as on Rafe's sword. The court walled.</p><p><b>The Crab.</b> Used here for the first time.</p>${got && got.total ? `<p>Worth ${got.total}, ${got.each} each.</p>` : ''}`, 'Go on', () => {
    for (const k in run.folk) { const q = run.folk[k]; q.f.mesh.visible = q.f.shadow.visible = false; } if (run.mine) for (const q of run.mine) q.fig.mesh.visible = q.fig.shadow.visible = false; if (run.pk) run.pk.beat = false;
    story.spent = (story.spent || []).concat(['Harne', "Dack's arm"]); story.finds = (story.finds || []).concat(["a hewer's lamp with its wick cut (three strokes and a ring)", 'the court walled']); story.learned = (story.learned || []).concat(['The Crab']);
    story.done.push('W16'); story.run = null; saveStory(); state.beatDone = 'W16'; story.nextAt = tNow + 8; }); }
function w16Clear(run, again) { for (const k in run.folk) { const q = run.folk[k]; q.f.mesh.visible = q.f.shadow.visible = false; } if (run.mine) for (const q of run.mine) q.fig.mesh.visible = q.fig.shadow.visible = false;
  if (run.pk) { run.pk.beat = false; run.pk.dogs.forEach((d) => { d.fig.pos.set(run.pk.home[0], 0, run.pk.home[1]); d.fig.anim = null; d.fig.ready = false; d.fig.update(0); }); } if (run.stone) root.remove(run.stone); if (run.L.w16wall && !storyHas('W16')) { root.remove(run.L.w16wall); run.L.w16wall = null; }
  $('orders').replaceChildren(); party.forEach((q) => { q.anim = null; q.ready = false; }); story.run = null; if (again) stageW16(story.beat); }

// W23, Take nothing you cannot carry (the Z2 book, road W23; novel chapter 23; O41): the falling bank at the Bent Span, on the way
// north. The Askes take the toll in work: free the fallen tree before the pier goes (the atlas's hook; that this is the toll is new).
// The company ties its rope to the tree's crown and hauls from the south bank above it. The tell (O41): the turf splits in a line
// along the gorge and water seeps through the cracks before it moves. Edda calls the ground (the book's counter). Then the debris lets
// go against the pier and the bank slumps into the gorge, and the tree goes with it, the rope still tied to it: the rope is lost here
// (O41). The handcart, Lew's axe and the remnant's oil are not lost here: they fall at Coldbarrow (Z1's winter beat). New: where the
// haul is made, the 4 s of hauling before the tell, the 7 s to get off the bank, the bank's reach (9 m back from the rim), Edda's words.
const W23 = { haulAt: [16, 5], haul: 4, grace: 7, reach: 9, x0: 6, x1: 42 };
function w23Bank(L) { if (L.w23) return L.w23; const G = L.group, g = L.gorge, rim = (x) => (polySpanZ(g.band, x) || [-60, -26])[1], H = (lx, lz) => height(L.at[0] + lx, L.at[1] + lz);
  const turf = new THREE.MeshLambertMaterial({ color: 0x56603e }), dark = new THREE.MeshLambertMaterial({ color: 0x1a1612 }), seep = new THREE.MeshLambertMaterial({ color: 0x2e4a52, transparent: true, opacity: 0.7, depthWrite: false });
  const strip = new THREE.Group(); G.add(strip); const cracks = new THREE.Group(); G.add(cracks); cracks.visible = false;
  for (let x = W23.x0 + 2; x < W23.x1 - 2; x += 2) { const z = rim(x), y = H(x, z + 1.6); const c = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.7, 3.2), turf); c.position.set(x + 1, y - 0.3, z + 1.6); strip.add(c);      // the lip of the bank that will go: its own turf, so it can fall
    const k = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.12), dark); k.position.set(x + 1, y + 0.07, z + 3.3); k.rotation.y = Math.sin(x) * 0.12; cracks.add(k);      // the split along the gorge
    const w = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), seep); w.rotation.x = -Math.PI / 2; w.position.set(x + 1, y + 0.08, z + 3.55); cracks.add(w); }      // water seeping up through it
  const [hx, hzO] = W23.haulAt, hz = rim(hx) + hzO, hy = H(hx, hz), stake = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.2, 6), new THREE.MeshLambertMaterial({ color: 0x6a5640 })); stake.position.set(hx, hy + 0.5, hz); stake.rotation.x = -0.25; G.add(stake);      // the stake the rope is taken round
  const T = L.spanTree, top = [T.at[0] + 1.5, T.y + 1.2, T.at[1] + 4.4], rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), new THREE.MeshLambertMaterial({ color: 0x9a8a62 })); G.add(rope); rope.visible = false;
  const setRope = (a, b) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length(); rope.scale.set(1, l, 1); rope.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); };
  const home = T.parts.map((m) => ({ m, p: m.position.clone(), r: m.rotation.clone() })), sHome = strip.children.map((c) => c.position.clone());
  L.w23 = { strip, cracks, rope, stake, setRope, top, hold: [hx, hy + 0.9, hz], rim, home, sHome, reset() { this.home.forEach((h) => { h.m.position.copy(h.p); h.m.rotation.copy(h.r); h.m.visible = true; }); this.strip.visible = true; this.strip.children.forEach((c, i) => { c.position.copy(this.sHome[i]); c.rotation.set(0, 0, 0); }); this.strip.rotation.set(0, 0, 0); this.cracks.visible = false; this.rope.visible = false; this.stake.visible = true; } };
  return L.w23; }
function w23OnBank(L, f) { const lx = f.pos.x - L.at[0], lz = f.pos.z - L.at[1]; if (lx < W23.x0 || lx > W23.x1) return false; const r = L.w23.rim(lx); return lz > r - 1 && lz < r + W23.reach; }
function stageW23(beat) {
  const L = lands.find((l) => l.plan === 'bent-span'); if (!L || !L.gorge || !L.spanTree) { say('The Bent Span is not drawn here.'); return; }
  const B = w23Bank(L); B.reset(); const [ax, az] = [L.at[0] - 2, L.at[1] + 14];      // the south approach, on the road
  storyParty().forEach((id, i) => { const f = party[IX[id]]; f.pos.set(ax - i * 1.1, 0, az + i * 1.2); f.to = null; f.anim = null; f.update(0); }); trail.length = 0; route = null; camAt.set(ax, 0, az);
  story.run = { id: 'W23', L, B, step: 'walk', t: 0 };
  say(`${beat.title}. The Bent Span, on the way north to Coldbarrow. The Askes take the toll in work: free the fallen tree before the pier goes. Haul from the stake on the bank.`); }
function w23Step(dt) { const run = story.run; if (!run || run.id !== 'W23') return; run.t += dt; const { L, B } = run, lead = party[0], ids = storyParty(), who = ids.map((id) => party[IX[id]]);
  const wp = (q) => [L.at[0] + q[0], q[1], L.at[1] + q[2]];
  if (run.step === 'walk') { const hx = L.at[0] + B.hold[0], hz = L.at[1] + B.hold[2]; if (Math.hypot(lead.pos.x - hx, lead.pos.z - hz) < 3) { run.step = 'haul'; run.ht = 0; B.rope.visible = true; B.setRope(B.top, B.hold); say('They tie the company\'s rope to the tree\'s crown and haul from the bank. The tree shifts against the pier.'); } return; }
  if (run.step === 'haul') { run.ht += dt; if (Math.floor(run.ht / 1.2) !== Math.floor((run.ht - dt) / 1.2)) who.forEach((f) => f.play && f.play('ready', 0.6));
    if (run.ht > W23.haul) { run.step = 'tell'; run.tt = 0; B.cracks.visible = true; say('The turf splits in a line along the gorge. Water seeps up through the cracks.'); run.said = false; } return; }
  if (run.step === 'tell') { run.tt += dt; if (!run.said && run.tt > 0.8) { run.said = true; say('Edda: "The ground! Off the bank, now. Leave the rope."'); }
    if (run.tt > W23.grace) { run.step = 'slump'; run.st = 0; run.caught = who.filter((f) => w23OnBank(L, f)).map((f) => NAMES[['rafe', 'merrick', 'edda'][party.indexOf(f)]]);
      if (!run.caught.length && beatScene('bent-span', () => { if (story.run !== run || run.step === 'end') return; B.strip.visible = false; B.rope.visible = false; B.stake.visible = false; B.cracks.visible = false; B.home.forEach((h) => { h.m.visible = false; }); run.step = 'end'; w23Finish(run); })) { run.step = 'scene'; return; }      /* C12 (sitting 145): with nobody on the bank the cutscene plays the fall; when it keeps someone, or with ?noscenes, the game's own */
      say('The debris lets go against the pier. The bank goes.'); } return; }
  if (run.step === 'slump') { run.st += dt; const k = Math.min(1, run.st / 2.6), e = k * k;
    B.strip.children.forEach((c, i) => { c.position.y = B.sHome[i].y - e * 7.5; c.position.z = B.sHome[i].z - e * 3.5; c.rotation.x = -e * 0.9; });      // the lip of the bank slumps into the gorge
    B.home.forEach((h) => { h.m.position.x = h.p.x - e * 14; h.m.position.y = h.p.y - e * 0.8; h.m.rotation.y = h.r.y + e * 0.7; });      // the tree goes off downstream with the bank, the rope with it
    B.setRope([B.top[0] - e * 14, B.top[1] - e * 0.8, B.top[2]], [B.hold[0], B.hold[1] - e * 7.5, B.hold[2] - e * 3.5]); B.stake.visible = e < 0.3;
    for (const f of who) if (run.caught.includes(NAMES[['rafe', 'merrick', 'edda'][party.indexOf(f)]])) { f.lift = -e * 6; f.update(0); }
    if (k >= 1) { B.strip.visible = false; B.rope.visible = false; B.home.forEach((h) => { h.m.visible = false; }); run.step = 'end'; if (run.caught.length) w23Lost(run); else w23Finish(run); } } }
function w23Lost(run) { card(`<h1>The bank keeps them</h1><p>${run.caught.length > 1 ? run.caught.slice(0, -1).join(', ') + ' and ' + run.caught[run.caught.length - 1] : run.caught[0]} went into the gorge with the bank.</p><p>Edda called the ground. Get off it when she does.</p>`, 'Begin again', () => { party.forEach((q) => { q.anim = null; q.lift = 0; }); story.run = null; stageW23(story.beat); }); }
function w23Finish(run) {
  card(`<h1>Take nothing you cannot carry</h1><p>The bank goes into the gorge, and the fallen tree with it, the company's rope still tied to its crown. The pier stands.</p><p><b>Cost.</b> The rope.</p><p><b>Found.</b> The way north.</p><p>The handcart, Lew's axe and the oil go at Coldbarrow.</p>`, 'Go on', () => {
    story.spent = (story.spent || []).concat(['the rope']); story.finds = (story.finds || []).concat(['the way north']);
    story.done.push('W23'); story.run = null; saveStory(); state.beatDone = 'W23'; story.nextAt = tNow + 8; }); }

// W22, The north road goes quiet (the book; novel chapter 22 and the novel plan): a scene with no party. Ork packs come
// south down the Bell Road in silence (the zone sheet's road-pack, sitting 68), and Old Edrin's runner, a girl
// (held-the-gate.md, 21), sets off south from the Bell-Tender's House to carry the sentence to the Watchhouse: "The
// north road is going quiet." She carries the runner's staff with a hollow head for messages (Edrin's entry; the
// book's cutscene "The felt": "a staff with a hollow head over her shoulder"). The company is not here: the camera
// holds on the house and the road. By rule (new): her look, where Edrin hands it over (outside, by the road), when the
// pack comes into sight (45 m north along the road), the weather held to ashfall if it is calm (in the Dead Calm orks
// halt: the bestiary), and the scene's length. Nothing is fought.
// the stretch of road the Bell-Tender's House stands on, run southward in 2 m steps, and the step nearest the house (sitting 145: shared with the cutscene's anchor)
function w22Road(b) {
  const rd = R.routes.filter((r) => r.kind === 'road').map((r) => ({ r, d: Math.min(...r.pts.map((q) => Math.hypot(q[0] - b.at[0], q[1] - b.at[1]))) })).sort((x, y) => x.d - y.d)[0].r.pts.slice(); if (rd[rd.length - 1][1] < rd[0][1]) rd.reverse();      // the stretch of road the house stands on, run southward
  const P = []; rd.forEach((q, i) => { if (!i) { P.push(q); return; } const a = rd[i - 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 2)); for (let j = 1; j <= n; j++) P.push([a[0] + (q[0] - a[0]) * j / n, a[1] + (q[1] - a[1]) * j / n]); });      // in 2 m steps
  let ki = 0, bd = 1e9; P.forEach((q, i) => { const d = Math.hypot(q[0] - b.at[0], q[1] - b.at[1]); if (d < bd) { bd = d; ki = i; } });
  return { P, ki }; }
function stageW22(beat) {
  const b = houses.find((h) => h.plan === 'bell-tender'), pk = orkPacks.find((q) => q.road && q.path);
  if (!b || !pk) { say('The Bell-Tender\'s House or the road-pack is not drawn here.'); return; }
  const { P, ki } = w22Road(b); pk.path0 = { path: pk.path, k: pk.k, u: pk.u };      // the pack's own stretch is given back after the scene
  const rp = P[ki], dx = b.at[0] - rp[0], dz = b.at[1] - rp[1], L = Math.hypot(dx, dz) || 1, st = [rp[0] + dx / L * 2.4, rp[1] + dz / L * 2.4];      // by the road, on the house's side
  party.forEach((f) => { f.away = true; f.tied = false; f.mesh.visible = f.shadow.visible = false; f.to = null; f.anim = null; });
  const lead = party[0]; lead.pos.set(st[0] - 2, 0, st[1] - 3); lead.face = -1; trail.length = 0; route = null; camAt.set(lead.pos.x, 0, lead.pos.z);
  const vw0 = window.__region.view; window.__region.view = { h: 13, d: 21 };      // the scene's camera stands further back and higher, to hold the house, the road and what comes down it (new)
  let ed = allPeople().find((q) => /Edrin/.test(q.name)); if (ed) { ed.home22 = ed.fig.pos.clone(); ed.fig.setKind('folk-edrin'); } else ed = { fig: new Fig('folk-edrin', 0, 0, -1), name: 'Old Edrin', scene: true };      // he is not stood in the country yet; for the scene he comes out to the road (new)
  ed.fig.pos.set(st[0] + 0.9, 0, st[1] + 0.3); ed.fig.face = -1; ed.fig.speed = 0; ed.fig.mesh.visible = ed.fig.shadow.visible = true; ed.fig.update(0);
  const rn = new Fig('folk-r', st[0] - 0.4, st[1] + 0.2, 1); rn.speed = 3.2; rn.small = 0.86; rn.update(0);      // a girl: a little shorter than the grown (new)
  // the pack: 45 m north of the house along the road, coming south
  let k = ki, back = 0; while (k > 0 && back < 24) { back += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); k--; } pk.k = k; pk.u = 0; pk.beat = true; pk.told = true;
  for (const d of pk.dogs) { d.fig.pos.set(P[k][0], 0, P[k][1]); d.fig.to = null; d.fig.update(0); }
  if (wx && wx.id === 'calm') wx.set('ashfall');
  story.run = { id: 'W22', b, pk, P, ki, rn, ed, rk: ki, ru: 0, step: 'hand', t: 0, vw0 };
  say(`${beat.title}. The Bell-Tender's House, at the quarry junction.`);
}
function w22Step(dt) { const run = story.run; if (!run || run.id !== 'W22') return; run.t += dt; const { P, pk, rn } = run;
  if (run.step === 'hand' && !run.cs) { run.cs = true; if (beatScene('north-quiet', () => { if (story.run !== run || run.step === 'end') return; run.step = 'end'; rn.mesh.visible = rn.shadow.visible = false; if (run.ed) { run.ed.fig.mesh.visible = run.ed.fig.shadow.visible = false; run.edIn = true; } w22Finish(run); })) return; }      /* C11 (sitting 145): the cutscene plays the scene; with ?noscenes, or once seen, the game's own plays it */
  // the pack walks south, silent, in its file
  pk.u += 1.3 * dt; while (pk.k < P.length - 1) { const L = Math.hypot(P[pk.k + 1][0] - P[pk.k][0], P[pk.k + 1][1] - P[pk.k][1]); if (pk.u < L) break; pk.u -= L; pk.k++; }
  const a = P[pk.k], b2 = P[Math.min(P.length - 1, pk.k + 1)], L = Math.hypot(b2[0] - a[0], b2[1] - a[1]) || 1, t = Math.min(1, pk.u / L), hx = a[0] + (b2[0] - a[0]) * t, hz = a[1] + (b2[1] - a[1]) * t, ux = (b2[0] - a[0]) / L, uz = (b2[1] - a[1]) / L;
  pk.dogs.forEach((d, i) => { const bk = Math.floor(i / 2) * 1.6, sd = (i % 2) * 1.2 - 0.6; d.fig.to = new THREE.Vector3(hx - ux * bk - uz * sd, 0, hz - uz * bk + ux * sd); d.fig.ready = false; d.fig.mesh.visible = d.fig.shadow.visible = true; d.fig.update(dt, 1.6); });
  if (run.ed) { const f = run.ed.fig; if (run.t > 5.5 && !run.edIn) { f.speed = 1.1; f.to = new THREE.Vector3(run.b.at[0], 0, run.b.at[1]); if (Math.hypot(f.pos.x - run.b.at[0], f.pos.z - run.b.at[1]) < 7 || run.t > 14) { run.edIn = true; f.to = null; f.mesh.visible = f.shadow.visible = false; } } f.update(dt, 1.1); }      // he goes back in to his fire before the road fills (new)
  if (run.step === 'hand') { if (run.t > 2.2) { run.step = 'run'; say('Old Edrin, to his runner: "The north road is going quiet."'); } rn.update(dt); return; }
  if (run.step === 'run') { if (run.t > 4.2) { run.ru += 3.2 * dt; while (run.rk < P.length - 1) { const L2 = Math.hypot(P[run.rk + 1][0] - P[run.rk][0], P[run.rk + 1][1] - P[run.rk][1]); if (run.ru < L2) break; run.ru -= L2; run.rk++; } rn.to = new THREE.Vector3(P[Math.min(P.length - 1, run.rk + 1)][0], 0, P[Math.min(P.length - 1, run.rk + 1)][1]); }
    rn.update(dt, 3.2);
    if (run.t > 9 && !run.said) { run.said = true; say('Silence where there should be birds. Prints in the road, all one way.'); }
    if (run.t > 22) { run.step = 'end'; rn.mesh.visible = rn.shadow.visible = false; w22Finish(run); } }
}
function w22Finish(run) {
  card('<h1>The north road goes quiet</h1><p>Orks come south down the Bell Road in silence. Old Edrin\'s runner goes ahead of them with the staff over her shoulder, to the Watchhouse.</p><p><b>The sentence.</b> "The north road is going quiet."</p>', 'Go on', () => {
    const { pk, ed } = run; window.__region.view = run.vw0 || null; pk.beat = false; if (pk.path0) { pk.path = pk.path0.path; pk.k = 0; pk.u = 0; for (const d of pk.dogs) { d.fig.pos.set(pk.path[0][0], 0, pk.path[0][1]); d.fig.to = null; } } if (ed && ed.home22) { ed.fig.pos.copy(ed.home22); ed.fig.update(0); } else if (ed && ed.scene) ed.fig.mesh.visible = ed.fig.shadow.visible = false; if (ed && ed.home22) { ed.fig.mesh.visible = ed.fig.shadow.visible = true; ed.fig.to = null; }
    story.warning = (story.warning || []).concat(['The north road is going quiet. (Old Edrin\'s runner)']);      // the warning book's line (the novel plan, chapter 22)
    story.done.push('W22'); story.run = null; saveStory(); state.beatDone = 'W22'; story.nextAt = tNow + 6; }); }

// the next beat, when one is done
function nextBeat() { if (CS) CS.skip(); if (story.run && !story.done.includes(story.run.id)) return; story.beat = null; story.run = null; const beats = (zoneBook.road || []).filter((r) => r.part === 'winter');
  const passed = []; for (const b of beats) { if (story.done.includes(b.id)) continue; if (stagedHere(b.id)) { if (story.run && story.run.id === b.id) return; story.beat = b; story.cues = []; $('orders').replaceChildren(); arrangeParty(); if (passed.length) say(`Passed over, not staged yet: ${passed.join(', ')}.`); stageBeat(b); return; } if (!STAGED[b.id]) passed.push(b.title); }
  arrangeParty(); if (passed.length) say(`The winter goes on. ${passed[0]} is not staged yet.`); roadOn(); }
// W2, In the passage, thrust (the book; novel chapter 2; the warning book's second entry): goblins hold the house.
// "Two goblins left in the house, we think. One in the yard by the door, one at the hall end of the passage. They
// wait for a turned back." While the house is held, its people are at the Outside Fire (the Watchhouse people file).
// Rafe and Merrick take the yard one, then the passage one, in the passage (the passage rule); the cost is a shiv
// through Rafe's left forearm; Edda is cut free from the hall post and says the lore's own words; the drain is found,
// not shut; the house is retaken and its people come back in. Where each goblin stands is the warning book's; the
// fights' own numbers are the rules'. How the people stand round the fire is by rule (new).
function goblinData(id) { const k = rules && [...rules.kinds.values()].find((q) => q.name === 'Goblin'); return { id, name: 'Goblin', kind: 'beast', kindName: 'Goblin', size: k.size, hp: k.block.hit_points, ac: k.block.armour_class, dex: k.block.abilities.dex, atk: 4, dmg: [1, 4, 2], chop: [1, 4, 2], blow: 'Jab', challenge: k.block.challenge, counter: k.counter }; }      // "it bites and jabs with stolen scrap for 1d4+2" (the kind's block, what differs)
function stageW2(beat) {
  const b = houses.find((h) => h.plan === 'watchhouse'), fire = state.places.find((p) => p.id === 'z3-10'); if (!b || !fire) return;
  // the house is held: its people wait at the fire
  b.people.forEach((q, i) => { q.home = q.fig.pos.clone(); const a = i * 0.9 + 3.6; q.fig.pos.set(fire.x + Math.cos(a) * 3.4, 0, fire.z - 1.4 + Math.sin(a) * 2.2); q.fig.face = Math.cos(a) > 0 ? -1 : 1; q.fig.update(0); });
  const d = b.main_door, yardG = new Fig('goblin', b.at[0] + d.at[0] - 1.6, b.at[1] + d.at[1] + 1.2, -1), passG = new Fig('goblin', b.at[0] - 0.9, b.at[1] + d.at[1], -1);
  for (const f of [yardG, passG]) { f.speed = 3.0; f.update(0); }
  story.run = { id: 'W2', b, step: 'yard', gobs: [{ fig: yardG, data: goblinData('gy'), where: 'yard' }, { fig: passG, data: goblinData('gp'), where: 'passage' }] };
  say(`${beat.title}. The house is held. Its people are at the Outside Fire.`);
}
function beatFight(g, passage) {      // T3 (sitting 94): on the open rules' turns
  return tacBeat([g], { why: 'beat', form: 'file', line: 'They wait for a turned back and go for a hand or an ankle.', tag: passage ? 'passage' : undefined, shim: (F) => { F.beatFight = g; }, end: (e, F) => beatEnd(e, F) });
}
function beatFightOld(g, passage) {
  mode = 'fight'; for (const f of party) { f.to = null; f.ready = true; } g.fig.ready = true;
  const P = slice.party.filter((u) => present(u.id)).map((u) => { const gr = levels ? levels.grown(u.id) : { hp: 0, atk: 0 }; return { ...u, hp: u.hp + gr.hp, atk: u.atk + gr.atk, gains: levels ? levels.gains(u.id) : [] }; });
  fight = new Fight({ ...slice, party: P, joint: P.length === 3 ? slice.joint : null, enemies: [g.data], tell: `Goblin. ${g.data.counter}`, finds: '', form: 'file', passage: !!passage, deaf: !!(wx && wx.deaf), blind: !!(wx && wx.blind) }, makeRng(Math.floor(tNow * 1000) + 3));
  fight.beatFight = g; const lead = party[0]; fight.hold = [lead.pos.x, lead.pos.z]; fight.dir = Math.sign(g.fig.pos.x - lead.pos.x) || 1;
  state.log = []; say('They wait for a turned back and go for a hand or an ankle.'); if (talk) talk.call('start', { who: 'rafe', tag: passage ? 'passage' : undefined, every: 0 }); drawOrders();
}
function beatLayout(dt) {
  if (!fight || !fight.beatFight) return; const g = fight.beatFight, [fx, fz] = fight.hold, dir = fight.dir, alive = fight.party.filter((u) => !u.down);
  alive.forEach((u, i) => { party[IX[u.id]].to = new THREE.Vector3(fx - dir * i * 1.3, 0, fz + (i % 2 ? 0.15 : -0.1)); });
  if (!fight.unit(g.data.id).down) g.fig.to = new THREE.Vector3(fx + dir * 1.25, 0, fz); g.fig.update(dt, 3.0);
}
function beatEnd(e, F = fight) {
  const run = story.run, g = F.beatFight; for (const f of party) f.ready = false; g.fig.ready = false;
  if (e.result !== 'won') { card('<h1>The house keeps them</h1><p>The goblins hold the Watchhouse.</p>', 'Back to the Outside Fire', () => { const fire = state.places.find((p) => p.id === 'z3-10'); party.forEach((f) => { if (!f.away) { f.pos.set(fire.x + 3, 0, fire.z + 3); f.anim = null; } }); trail.length = 0; for (const q of run.gobs) { if (!q.done) { q.fig.anim = null; } } camAt.set(fire.x, 0, fire.z); }); return; }
  g.done = true; g.fig.play('fall', 0.9, true);
  if (g.where === 'yard') { run.step = 'passage'; say('The one in the yard is down. One more, at the hall end of the passage.'); }
  else { run.step = 'post'; story.wounds.push({ who: 'rafe', where: 'left forearm', beat: 'W2' }); saveStory(); say('A shiv through Rafe\'s left forearm.'); if (talk) talk.call('hit_taken', { who: 'rafe', every: 0 }); }
}
function w2Step(dt) {
  const run = story.run; if (!run || run.id !== 'W2') return; for (const q of run.gobs) if (!inFight(q)) q.fig.update(dt);
  if (mode !== 'walk') return; const lead = party[0], b = run.b;
  if (run.step === 'yard') { const g = run.gobs[0]; g.fig.ready = true; g.fig.face = Math.sign(lead.pos.x - g.fig.pos.x) || 1; if (lead.pos.distanceTo(g.fig.pos) < 4.5) beatFight(g, false); }
  else if (run.step === 'passage') { const g = run.gobs[1]; if (state.room === b.plan + '-4' && lead.pos.distanceTo(g.fig.pos) < 3.2) beatFight(g, true); }
  else if (run.step === 'post') { const e = party[IX.edda]; if (lead.pos.distanceTo(e.pos) < 2.2) {
      run.step = 'done'; e.tied = false; beatScene('hall-post');      // C3 (sitting 138): Edda cut free from the hall post, as the book has it
      cue(0.3, () => { if (talk) talk.bubble('edda', 'I owe you. Lead on; I\'ll keep your back.', 4); else say('"I owe you. Lead on; I\'ll keep your back."'); });
      cue(3.5, () => say('The drain under the hearth: found, not shut.'));
      for (const q of b.people) if (q.home) { q.fig.pos.copy(q.home); q.fig.update(0); }      // the house is retaken: its people come back in
      for (const q of run.gobs) { q.fig.mesh.visible = q.fig.shadow.visible = false; }
      story.done.push('W2'); saveStory(); state.beatDone = 'W2'; story.nextAt = tNow + 6; } }
}

// W3, the drain (the book; novel chapter 3; the warning book's third entry; the party sheet's chapter 3): a goblin
// swarm comes up the hearth drain and out of the yard ditch at once. Margery speaks the ward over a line of salt
// across the drain's mouth: the first working, and it costs her the chill. The tell: the salt line darkens before
// the ward fails. The counter: stone the drain from above, with the stone of the fallen lean-to; Edda drives the
// last stones. The cost: Lew Ashby, sixty pinches of salt, a cord of wood for his pyre. The finds: the fence-maul
// (Edda), Lew's axe (Merrick). New and by rule: how many come out at each end (three past Lew, four at him at the
// last; three up the drain if the ward fails), how long the ward holds (150 s of the game's time), how many stones
// stop the drain (six, a stone each a trip), and that Lew holds the ditch mouth while the others carry. Lew's last
// stand is played under the rules with his own numbers (data/rules/guests.json), from a roll in which he goes down.
const W3 = { WARD: 150, NEED: 6, PAST: 3, LAST: 4, BURST: 3 };
let lew = null, guests = null;
const cue = (sec, fn) => { (story.cues || (story.cues = [])).push({ at: tNow + sec, fn }); };
function lewUnit() { const g = guests && guests.guests.lew; return g ? { id: 'lew', name: 'Lew', hp: g.hp, ac: g.ac, dex: g.dex, atk: g.atk, dmg: g.dmg, chop: g.dmg, blow: g.blow, weapon: g.weapon, cough: g.cough, auto: true, acts: [] } : null; }
function goblinsAt(x, z, n, tag) { const out = []; for (let i = 0; i < n; i++) { const f = new Fig('goblin', x + Math.cos(i * 2.3) * 0.5, z + Math.sin(i * 2.3) * 0.4, -1); f.speed = 3.2; f.update(0); out.push({ fig: f, data: goblinData(tag + i), where: tag }); } return out; }
function stageW3(beat) {
  const b = houses.find((h) => h.plan === 'watchhouse'), gr = b && b.marks.find((m) => m.t === 'grate'); if (!b || !gr || !lew || !guests) { say('The drain cannot be staged here.'); return; }
  const [ox, oz] = b.at, W = (p) => [ox + p[0], oz + p[1]], drain = W(gr.at);
  if (wx) wx.set('ashfall');
  // that night, in the hall: the party by the hearth, the house round it, Margery kneeling at the drain
  party.forEach((f, i) => { if (f.away) return; f.pos.set(drain[0] - 2.4 - i * 0.9, 0, drain[1] + 1.6 + (i % 2) * 0.5); f.to = null; f.busy = false; f.update(0); }); trail.length = 0; route = null; camAt.set(drain[0] - 2, 0, drain[1] + 1.5);
  const mg = b.people.find((q) => /^Margery/.test(q.name)); if (mg) { mg.home = mg.home || mg.fig.pos.clone(); mg.fig.pos.set(drain[0] - 1.0, 0, drain[1] + 0.7); mg.fig.face = 1; mg.fig.update(0); }
  b.salt.visible = true; b.salt.material.color.set(0x7a756c); for (const o of b.drainStones) o.visible = false; b.heap.forEach((o) => { o.visible = true; });
  lew.mesh.visible = lew.shadow.visible = true; lew.lift = 0; lew.anim = null; { const [hx, hz] = W(LEANTO.hold); lew.pos.set(hx, 0, hz); lew.face = 1; lew.ready = true; lew.update(0); }
  story.run = { id: 'W3', b, step: 'ward', t: 0, ward: 0, drain, pick: W([LEANTO.fallen[0] + 0.4, LEANTO.fallen[1] + 1.35]), mouth: W(LEANTO.mouth), hold: W(LEANTO.hold), door: W([-5.7, 1.6]), carry: 0, laid: 0, taken: 0, gobs: [], killed: [], carried: [] };
  say(`${beat.title}. Night. Margery Reeve speaks the ward over a line of salt across the drain: sixty pinches.`);
  cue(4.5, () => say('The first working. It costs her the chill: she cannot act or get warm for a day.'));
  cue(8, () => { const run = story.run; if (!run || run.id !== 'W3') return; run.step = 'yard'; run.gobs = goblinsAt(run.mouth[0] - 0.6, run.mouth[1], W3.PAST, 'w3y');
    run.gobs.forEach((q, i) => { q.fig.to = new THREE.Vector3(run.door[0] - 0.6 * i, 0, run.door[1] + (i - 1) * 0.9); });
    say('Out of the yard ditch, at once: goblins, three of them past Lew and his axe, for the door. Lew holds the ditch mouth.'); });
}
// the house's ward line darkens as the swarm leans on it; at the last it fails and the drain is open from below
function w3Ward(dt, run) { if (run.step === 'end' || run.stopped) return; run.ward += dt; const k = Math.min(1, run.ward / W3.WARD), c = new THREE.Color(0x7a756c).lerp(new THREE.Color(0x2b2926), k); run.b.salt.material.color.copy(c);
  if (k > 0.5 && !run.dark1) { run.dark1 = true; say('The salt line darkens.'); }
  if (k > 0.82 && !run.dark2) { run.dark2 = true; say('The salt line is going black. The ward will not hold much longer.'); }
  if (k >= 1 && !run.failed) { run.failed = true; run.b.salt.visible = false; const hall = goblinsAt(run.drain[0] - 0.3, run.drain[1] + 0.2, W3.BURST, 'w3h'); run.hall = hall; say('The ward fails. They come up the drain into the hall: three. Nothing holds the drain now but stone.'); } }
// stones from the fallen lean-to, a stone each, carried round to the hall and laid on the drain from above
function w3Stones(run) {
  const lead = party[0], walkers = party.filter((f) => !f.away);
  if (!run.carry && lead.pos.distanceTo(new THREE.Vector3(run.pick[0], lead.pos.y, run.pick[1])) < 2.1 && run.taken < run.b.heap.length) {
    run.carry = Math.min(walkers.length, W3.NEED - run.laid); for (let i = 0; i < run.carry; i++) { const o = run.b.heap[run.taken++]; o.visible = false; const st = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.26), o.material); root.add(st); run.carried.push({ st, f: walkers[i] }); }
    say(run.laid ? 'Another stone each.' : 'A stone each from the fallen lean-to.'); }
  if (run.carry && !run.hall && Math.hypot(lead.pos.x - run.drain[0], lead.pos.z - run.drain[1]) < 1.7) {
    for (let i = 0; i < run.carry; i++) run.b.drainStones[run.laid + i].visible = true; run.laid += run.carry; run.carry = 0; for (const c of run.carried) root.remove(c.st); run.carried = [];
    if (run.laid < W3.NEED) say(`Stone on the drain, from above: ${run.laid} of ${W3.NEED}. More from the lean-to.`);
    else { run.step = 'drive'; const e = party[IX.edda]; e.busy = true; e.to = new THREE.Vector3(run.drain[0] - 0.75, 0, run.drain[1] + 0.35); say('Edda drives the last stones.');
      [1.0, 1.9, 2.8].forEach((t) => cue(t, () => { e.face = 1; e.play('attack', 0.7); })); cue(3.8, () => { e.busy = false; run.stopped = true; run.step = 'stand'; say('Under the floor the scratching turns, and goes away along the culvert: to the yard ditch, where Lew is.'); w3LastStand(run); }); } }
  for (const c of run.carried) { const f = c.f; c.st.position.set(f.pos.x + f.face * 0.28, f.pos.y + 0.95, f.pos.z + 0.08); c.st.visible = f.mesh.visible; }
}
// Lew's last stand: the swarm comes out of the ditch at him, four at once. Played on the open rules' turns (sitting 134; before
// it, the old fight) with his numbers, each of them and he by the turns' own minds; seen if the camera is there and heard if not.
// The dice are ones in which he goes down having put at least one of them down, as the novel has it: the turns are tried with
// seed after seed (13401 on) and the first such is played. He is a guest: he does not lie dying, he is down. His cough loses
// him a turn now and then (guests.json). One of the company's turns every 0.8 s, played at the ditch while they are elsewhere.
function standUnits(lu, burst) { const L = { id: 'lew', side: 'party', name: 'Lew', x: lew.pos.x, z: lew.pos.z, hp: lu.hp, max: lu.hp, ac: lu.ac, speed: 9, dexScore: lu.dex, strScore: 10, wisScore: 10, conScore: 10, cough: lu.cough || 0, noDying: true,
    attacks: [{ id: 'main', name: lu.blow || 'The woodaxe', kind: 'melee', atk: lu.atk, dmg: lu.dmg, reach: 1.5, type: 'slashing' }] };
  return [L, ...burst.map((q, k) => enemyUnit(q, k, 'Goblin', null))]; }
function standTurn(T) { const u = T.current(); if (!u || T.over) return; if (u.id === 'lew' && u.cough && T.rng() < u.cough) T.emit({ t: 'say', id: 'lew', text: 'Lew coughs, and loses his breath.' }); else T.ai(u); if (!T.over) T.endTurn(u.id); }
function standSeed(lu, burst) { let any = 13402; for (let s = 1; s < 500; s++) { const T = new Tactics({ units: standUnits(lu, burst), field: tacField, extra: {}, packBreaks: false }, makeRng(13401 + s)); let n = 0; while (!T.over && n++ < 400) standTurn(T);
    if (T.over && T.over.result === 'lost') { any = any || 13401 + s; if (T.units.some((e) => e.side === 'enemy' && e.down)) return 13401 + s; } } return any; }
function w3LastStand(run) {
  const burst = goblinsAt(run.mouth[0] - 0.7, run.mouth[1] - 0.3, W3.LAST, 'w3l'), lu = lewUnit(); burst.forEach((q, i) => { q.fig.pos.set(run.hold[0] + 1.1 + (i % 2) * 0.7, 0, run.hold[1] + 0.2 - Math.floor(i / 2) * 0.8); q.fig.face = -1; q.fig.ready = true; q.fig.update(0); });
  const seed = standSeed(lu, burst); run.stand = { f: new Tactics({ units: standUnits(lu, burst), field: tacField, extra: {}, packBreaks: false }, makeRng(seed)), gobs: burst, acc: -0.4, seed };
  run.stand.f.events.length = 0; lew.ready = true; lew.face = 1; cue(0.6, () => say('From the yard: the axe.'));
}
function w3StandStep(dt, run) { const S = run.stand; if (!S) return; if (S.done) { for (const q of S.gobs) if (!inFight(q)) q.fig.update(dt); lew.update(dt); return; }
  const fig = (id) => id === 'lew' ? lew : (S.gobs.find((q) => q.data.id === id) || {}).fig, T = S.f;
  for (const u of T.units) { const f = fig(u.id); if (!f || u.down) continue; f.to = Math.hypot(f.pos.x - u.x, f.pos.z - u.z) > 0.08 ? new THREE.Vector3(u.x, 0, u.z) : null; }
  const moving = T.units.some((u) => { const f = fig(u.id); return f && !u.down && Math.hypot(f.pos.x - u.x, f.pos.z - u.z) > 0.3; });
  S.acc += dt; if (S.acc >= 0.8 && !moving && !T.over) { S.acc = 0; standTurn(T); }
  for (const e of T.events.splice(0)) {
    if (e.t === 'attack') { const a = fig(e.from), t = fig(e.to); if (a && t) { a.face = Math.sign(t.pos.x - a.pos.x) || a.face; a.play('attack', 0.55); if (e.hit) setTimeout(() => { if (!(t.anim && t.anim.name === 'fall')) t.play('hurt', 0.5); }, 220); } }
    else if (e.t === 'down') { const f = fig(e.id); if (f) f.play('fall', 0.9, true); if (e.id === 'lew') say('Then not the axe.'); else run.killed.push('lew'); } }
  for (const q of S.gobs) q.fig.update(dt, 3.2); lew.update(dt, 3.2);
  if (T.over) { S.done = true; S.left = S.gobs.filter((q) => !T.unit(q.data.id).down); S.left.forEach((q) => { q.data.hp = T.unit(q.data.id).hp; q.fig.to = null; }); lew.to = null; run.step = 'ditch'; story.lewDead = true;
    say(S.left.length ? `Lew Ashby is down at the ditch mouth. ${S.left.length} of them over him.` : 'Lew Ashby is down at the ditch mouth, and so are they.'); run.sceneDue = 'lew-falls'; }      // C5 (sitting 139): played as soon as the company is not in a fight
}
// a fight with more than one in it, in the country: the party's numbers, the formation chosen (the File in a passage)
function swarmFight(gobs, passage, why, at, dir, axis, line, opt = {}) {      // T3 (sitting 94): on the open rules' turns
  const swarm = { gobs, why, axis: axis || 'x' };
  return tacBeat(gobs, { why, at, dir, axis, pipe: !!opt.pipe, joint: opt.joint || null, form: passage ? 'file' : form, line: line || `Goblins, ${gobs.length}. They wait for a turned back and go for a hand or an ankle.`, tag: passage ? 'passage' : undefined,
    shim: (F) => { F.swarm = swarm; }, end: (e, F) => { if (why === 'w0' && at && e.result === 'won') party.forEach((f, i) => { if (!f.away) { f.pos.set(at[0] + i * 0.12, 0, at[1] - i * 1.1); f.to = null; f.update(0); } }); swarmEnd(e, F); } /* W0: they fall back to where they held the passage */, onHit: (e) => { if (why === 'w12' && e.hit) w12Hit(e.to); }, onJoint: () => { if (why === 'w12' && story.run) story.run.floorUsed = true; } });
}
function swarmFightOld(gobs, passage, why, at, dir, axis, line, opt = {}) {
  mode = 'fight'; const lead = party[0]; for (const f of party) { f.to = null; f.busy = false; f.ready = true; } for (const q of gobs) { q.fig.ready = true; q.fig.to = null; }
  const P = slice.party.filter((u) => present(u.id)).map((u) => { const gr = levels ? levels.grown(u.id) : { hp: 0, atk: 0 }; return { ...u, hp: u.hp + gr.hp, atk: u.atk + gr.atk, gains: levels ? levels.gains(u.id) : [] }; });
  fight = new Fight({ ...slice, party: P, joint: opt.joint || (P.length === 3 ? slice.joint : null), pipe: !!opt.pipe, enemies: gobs.map((q) => q.data), tell: line || `Goblins. ${gobs[0].data.counter}`, finds: '', form: passage ? 'file' : form, passage: !!passage, deaf: !!(wx && wx.deaf), blind: !!(wx && wx.blind) }, makeRng(Math.floor(tNow * 1000) + 7));
  fight.swarm = { gobs, why, axis: axis || 'x' }; fight.hold = at || [lead.pos.x, lead.pos.z]; fight.dir = dir || Math.sign(gobs[0].fig.pos.x - fight.hold[0]) || 1;      // a fight by a wall is stood out from it
  state.log = []; say(line || `Goblins, ${gobs.length}. They wait for a turned back and go for a hand or an ankle.`); if (talk) talk.call('start', { who: 'rafe', tag: passage ? 'passage' : undefined, every: 0 }); drawOrders();
}
function swarmLayout(dt) {
  const S = fight.swarm, [fx, fz] = fight.hold, dir = fight.dir, alive = fight.party.filter((u) => !u.down), slots = SLOTS[fight.form] || SLOTS.file;
  const Z = S.axis === 'z', pt = (a, c) => Z ? new THREE.Vector3(fx + c, 0, fz + dir * a) : new THREE.Vector3(fx + dir * a, 0, fz + c);      // a file across the view, or one running into it (a door in a near wall)
  const pipe = !!fight.data.pipe;      // in a pipe a metre wide everyone keeps to its middle line
  alive.forEach((u, i) => { const s = slots[i] || [-i * 1.4, 0]; party[IX[u.id]].to = pt(Z ? s[0] * 0.85 : pipe ? -i * 1.1 : s[0], Z ? -0.12 * i : pipe ? 0 : s[1]); });
  let k = 0; for (const q of S.gobs) { if (fight.unit(q.data.id).down) { q.fig.update(dt); continue; } const off = 1.3 + k * (pipe ? 1.2 : 0.95); q.fig.to = pt(off, Z ? 0.35 + (k % 2 ? 0.2 : 0) : pipe ? 0 : (k % 2 ? 0.45 : -0.2)); q.fig.update(dt, 3.0); k++; }
  if (Z) { for (const u of alive) party[IX[u.id]].face = 1; for (const q of S.gobs) if (!fight.unit(q.data.id).down) q.fig.face = -1; }
}
function swarmEnd(e, F = fight) {
  const run = story.run, S = F.swarm; for (const f of party) f.ready = false; for (const q of S.gobs) q.fig.ready = false;
  if (S.why === 'drains') { const pk = F.drains; pk.spent = true; for (const q of S.gobs) if (F.unit(q.data.id).down) q.down = true;      // a fight in the drains, outside the story
    if (e.result === 'won') { const got = levels ? levels.award(levels.worth(S.gobs.map((q) => q.data.challenge || '1/4')), F.party.map((u) => u.id)) : null; state.lastTally = got; say(`It is over.${got ? ` Worth ${got.total}, ${got.each} each.` : ''}`); }
    else say('The company is down. They come to where they fell, in the dark of the drain.'); return; }
  if (S.why === 'w12') { w12End(run, e); return; }
  if (S.why === 'w16') { w16End(run, e); return; }
  if (e.result !== 'won' && S.why === 'w0') { card('<h1>The tower takes them</h1><p>The passage is lost. Begin the night again.</p>', 'Begin again', () => { w0Clear(run); stageW0(story.beat); }); return; }
  if (S.why === 'w0') { for (const q of S.gobs) q.done = true; w0Next(run); return; }
  if (e.result !== 'won') { card('<h1>The drain keeps them</h1><p>The swarm has the house. Begin the night again.</p>', 'Begin again', () => { w3Clear(run); stageW3(story.beat); }); return; }
  for (const q of S.gobs) { q.done = true; run.killed.push(q.data.challenge); }
  if (S.why === 'yard') { run.step = 'stone'; say('The warning book: "Whoever stops it stops it from above, with stone. There is stone in the fallen lean-to."'); }
  else if (S.why === 'hall') { run.gobs = run.gobs.concat(run.hall); run.hall = null; say('The hall is clear. The drain is open: stone it.'); }
  else if (S.why === 'ditch') w3Finish(run);
}
function w3Clear(run) { if (!run) return; for (const q of [...(run.gobs || []), ...(run.hall || []), ...(run.stand ? run.stand.gobs : [])]) { q.fig.mesh.visible = q.fig.shadow.visible = false; } for (const c of run.carried || []) root.remove(c.st); story.run = null; story.lewDead = false; }
// after: the pyre in the yard (a cord of wood), Lew on it; what was spent and what was found, written down
function w3Finish(run) {
  run.step = 'end'; const b = run.b, [px, pz] = [b.at[0] + LEANTO.pyre[0], b.at[1] + LEANTO.pyre[1]];
  const got = levels ? levels.award(levels.worth(run.killed.filter((c) => c !== 'lew')), ['rafe', 'merrick', 'edda']) : null;
  card(`<h1>The drain</h1><p>Stopped from above, with stone. Edda drove the last of it.</p><p><b>Cost.</b> Lew Ashby. Sixty pinches of salt. A cord of wood for his pyre.</p><p><b>Found.</b> The fence-maul (Edda). Lew's axe (Merrick).</p><p><b>The first working.</b> The ward, spoken by Margery Reeve. It costs her the chill: she cannot act or get warm for a day.</p>${got ? `<p>Worth ${got.total}, ${got.each} each.${got.ups.length ? ' ' + got.ups.map((u) => `${NAMES[u.id]} is level ${u.level}.`).join(' ') : ''}</p>` : ''}`, 'Go on', () => {
    w3After(b, true); for (const q of [...run.gobs, ...(run.stand ? run.stand.gobs : [])]) q.fig.mesh.visible = q.fig.shadow.visible = false;
    story.spent = (story.spent || []).concat(['Lew Ashby', 'sixty pinches of salt', 'a cord of wood']); story.finds = (story.finds || []).concat(['the fence-maul (Edda)', "Lew's axe (Merrick)"]); story.chill = { who: 'Margery Reeve', beat: 'W3' };
    beatScene('lew-pyre');      /* C5's end (sitting 139): the pyre, lit */
    story.done.push('W3'); story.run = null; saveStory(); state.beatDone = 'W3'; say(`Lew Ashby's pyre, in the yard. A cord of wood.`); story.nextAt = tNow + 8; });
}
// the drain as it stands after W3, now or on any later visit: stoned, the salt spent, Lew gone (the game does not
// bring him back); his pyre burning on the night itself, a black ring after
function w3After(b, burning) {
  const [px, pz] = LEANTO.pyre, L = b.layers[0]; b.salt.visible = false; b.drainStones.forEach((o) => { o.visible = true; }); b.heap.slice(0, W3.NEED).forEach((o) => { o.visible = false; });
  const logM = new THREE.MeshLambertMaterial({ color: burning ? 0x5c4636 : 0x1a1614 });
  for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 6), logM); lg.rotation.set(r % 2 ? 0 : Math.PI / 2, 0, r % 2 ? Math.PI / 2 : 0); lg.position.set(px + (r % 2 ? 0 : (i - 2) * 0.28), 0.1 + r * 0.19, pz + (r % 2 ? (i - 2) * 0.28 : 0)); if (burning || r < 1) L.add(lg); }
  if (burning) { const l = new THREE.PointLight(0xff8a40, 30, 14, 1.4); l.position.set(px, 1.6, pz + 0.5); L.add(l); const fl = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12 + (i % 3) * 0.07, 0.5 + ((i * 7) % 5) * 0.16, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffa23c : 0xff7a2a, transparent: true, opacity: 0.85 })); f.position.set(px + Math.cos(i * 2.4) * (0.2 + (i % 3) * 0.2), 1.05 + (i % 2) * 0.12, pz + Math.sin(i * 2.4) * 0.3); f.rotation.z = Math.sin(i * 1.7) * 0.25; L.add(f); fl.push(f); } b.lights.push({ l, fire: fl[0], base: 30 }); b.pyre = fl;
    lew.setKind('lew-bare'); lew.pos.set(b.at[0] + px, 0, b.at[1] + pz); lew.lift = 0.95; lew.face = 1; lew.ready = false; lew.anim = { name: 'fall', t0: lew.t - 10, dur: 0.9, hold: true }; lew.update(0); }
  else { lew.mesh.visible = lew.shadow.visible = false; const ring = new THREE.Mesh(new THREE.CircleGeometry(1.1, 14), new THREE.MeshBasicMaterial({ color: 0x0e0c0b })); ring.rotation.x = -Math.PI / 2; ring.position.set(px, 0.03, pz); L.add(ring); }
  story.lewDead = true;
}
function w3Step(dt) {
  const run = story.run; if (!run || run.id !== 'W3') return; run.t += dt;
  for (const q of [...run.gobs, ...(run.hall || [])]) if (!inFight(q)) q.fig.update(dt);
  if (run.step !== 'end' && !run.stand) { lew.update(dt); if (run.step === 'yard' || run.step === 'stone') { run.swing = (run.swing || 0) + dt; if (run.swing > 2.6) { run.swing = 0; lew.face = 1; lew.play('attack', 0.6); } } }      // Lew holds the ditch mouth
  if (run.stand) w3StandStep(dt, run);
  if (mode !== 'walk') return; if (run.sceneDue) { const id = run.sceneDue; run.sceneDue = null; if (beatScene(id)) return; } w3Ward(dt, run); const lead = party[0];
  if (run.step === 'yard') { const g = run.gobs.find((q) => !q.done); if (g && (lead.pos.distanceTo(g.fig.pos) < 5.5 || roomAt(lead.pos.x, lead.pos.z) && roomAt(lead.pos.x, lead.pos.z).id === run.b.plan + '-4' && lead.pos.distanceTo(g.fig.pos) < 7)) { const live = run.gobs.filter((q) => !q.done), inPassage = state.room === run.b.plan + '-4'; swarmFight(live, inPassage, 'yard'); return; } }
  if (run.hall && run.hall.length && run.hall.some((q) => lead.pos.distanceTo(q.fig.pos) < 4.6)) { swarmFight(run.hall, false, 'hall'); return; }
  if (run.step === 'stone') w3Stones(run);
  else for (const c of run.carried) c.st.visible = false;
  if (run.step === 'ditch') { const left = run.stand.left; if (!left.length) { w3Finish(run); return; } const rm = roomAt(lead.pos.x, lead.pos.z), wallX = run.b.at[0] - run.b.half[0] - 0.9; if (!(rm && rm.inside) && lead.pos.x < wallX && Math.hypot(lead.pos.x - run.hold[0], lead.pos.z - run.hold[1]) < 5) { swarmFight(left, false, 'ditch', [run.hold[0] - 2.6, run.hold[1] - 0.2], 1); return; } }
}

// W0, the Squall (the book; the novel's second-draft prologue; held-the-gate.md "The prologue and the tower"): the
// night the tower fell, in a cinder-squall, from Rafe's side. The tower stands as it was: its door open, the Watch in
// it, Stott holding the stair door. Rafe and Merrick hold the guardroom passage, Front and Second (the passage rule,
// the two-rank drill); then more come over the wall than two can hold, and they go by the culvert stair to the arch on
// the fen side (a retreat). Rafe hears a sound in the squall and does not know what it was. It ends on the question
// the game never settles: was the order given. New and by rule: where each of the Watch stands, two orks in the
// passage and three after, how fast the three come, and how far into the fen is far enough.
function stageW0(beat) {
  const b = houses.find((h) => h.plan === 'causeway' && h.floors > 1); if (!b || !slice) { say('The tower cannot be staged here.'); return; }
  const [ox, oz] = b.at, W = (p) => [ox + p[0], oz + p[1]];
  if (wx) wx.set('squall');
  // the tower as it was: the door open, the dead not yet dead
  if (b.seal) { b.seal.meshes.forEach((o) => { o.visible = false; }); for (const q of b.seal.solids) { const i = solid.indexOf(q); if (i >= 0) solid.splice(i, 1); } }
  (b.bones || []).forEach((g) => { g.visible = false; });
  const watch = [['Stott', [-2.5, -2.3], 1], ['Wace', [-1.7, 3.1], 1], ['Pinder', [1.8, 3.1], -1], ['Lamb', [2.9, -1.2], -1]].map(([name, at, face]) => { const [x, z] = W(at), f = new Fig('folk-c', x, z, face); f.speed = 0; f.ready = true; f.update(0); return { name, fig: f }; });
  b.cur = 0; party.forEach((f, i) => { if (f.away) return; const [x, z] = W([0.1 + i * 0.15, 3.2 - i * 1.35]); f.pos.set(x, 0, z); f.to = null; f.face = 1; f.update(0); }); trail.length = 0; route = null; camAt.set(ox, 0, oz + 2);
  const orks = [0, 1].map((i) => { const [x, z] = W([0.35 + i * 0.2, 6.2 + i * 1.3]), f = new Fig('ork-cleaver', x, z, -1); f.speed = 2.0; f.update(0); const e = slice.enemies.find((q) => q.kind === 'cleaver'); return { fig: f, data: { ...e, id: 'w0o' + i } }; });
  story.run = { id: 'W0', b, step: 'hold', watch, orks, more: [], door: W([0, 4.8]), grate: W([2.4, -3.2]), arch: W([2.4, -4.8]), t: 0 };
  say(`${beat.title}. The tower, the night it fell. A cinder-squall; the orks over the wall. Front and Second: hold the guardroom passage.`);
  cue(4, () => say('Stott holds the stair door behind them.'));
}
function w0Step(dt) {
  const run = story.run; if (!run || run.id !== 'W0') return; run.t += dt;
  for (const q of run.watch) q.fig.update(dt); for (const q of [...run.orks, ...run.more]) if (!inFight(q)) q.fig.update(dt);
  if (mode !== 'walk') return; const lead = party[0];
  if (run.step === 'hold') { const [dx, dz] = run.door; run.orks.forEach((q, i) => { q.fig.to = new THREE.Vector3(dx + 0.3, 0, dz + 0.4 + i * 1.2); });
    if (run.t > 3 && run.orks[0].fig.pos.distanceTo(lead.pos) < 3.2) { const at = [lead.pos.x, lead.pos.z]; swarmFight(run.orks, true, 'w0', at, 1, 'z', 'Orks in the door. In the passage, thrust: one at a time, and Merrick over Rafe\'s shoulder.'); } }
  else if (run.step === 'go') { const [dx, dz] = run.door;
    run.more.forEach((q, i) => { const tgt = lead.pos.clone(); tgt.x += (i - 1) * 0.9; q.fig.to = run.t > 4 + i * 0.8 ? tgt : new THREE.Vector3(dx + (i - 1) * 0.8, 0, dz + 0.8); });
    if (run.more.some((q) => q.fig.pos.distanceTo(lead.pos) < 1.4)) { run.step = 'lost'; card('<h1>The tower takes them</h1><p>Two cannot hold it. Go by the culvert.</p>', 'Begin again', () => { w0Clear(run); stageW0(story.beat); }); return; }
    if (!run.culvert && Math.hypot(lead.pos.x - run.grate[0], lead.pos.z - run.grate[1]) < 1.4) { run.culvert = true; say('The culvert stair, in the wall\'s thickness, down to the arch on the fen side.'); }
    if (lead.pos.z < run.arch[1] - 3.5) w0Finish(run); }
}
function w0Next(run) {      // after the passage: the sound in the squall, and more than two can hold
  run.step = 'go'; run.t = 0; const [dx, dz] = run.door;
  say('Something, in the squall: a sound. Rafe does not know what it was.');
  cue(4, () => { run.more = [0, 1, 2].map((i) => { const f = new Fig(i === 1 ? 'ork-shield' : 'ork-cleaver', dx + (i - 1) * 0.8, dz + 2.4 + i * 0.4, -1); f.speed = 0.9; f.update(0); return { fig: f }; }); say('More over the wall. Too many for two. By the culvert: the grate in the guardroom floor.'); });
}
function w0Clear(run) { if (!run) return; for (const q of [...run.watch, ...run.orks, ...run.more]) q.fig.mesh.visible = q.fig.shadow.visible = false; w0After(run.b); story.run = null; }
function w0After(b) { if (b.seal) { b.seal.meshes.forEach((o) => { o.visible = true; }); for (const q of b.seal.solids) if (!solid.includes(q)) solid.push(q); } (b.bones || []).forEach((g) => { g.visible = true; }); }      // the tower as it stands now
function w0Finish(run) {
  run.step = 'end';
  card('<h1>The Squall</h1><p>The tower fell that night, in a cinder-squall. Front and Second held the guardroom passage, and went by the culvert.</p><p>Stott held the stair door.</p><p>Was the order given?</p>', 'Go on', () => {
    for (const q of [...run.watch, ...run.orks, ...run.more]) q.fig.mesh.visible = q.fig.shadow.visible = false; w0After(run.b);
    story.done.push('W0'); story.run = null; saveStory(); state.beatDone = 'W0'; if (wx) wx.set('ashfall'); story.nextAt = tNow + 3; });
}

// The Bell Road book's four cutscenes (data/books/z2.json "cutscenes"), each told in the book's own lines, said in turn and
// gathered on the card. Each plays once per save, the first time the company comes near its place (or with
// ?scene=<name>), and gives the country back as it was (`long-account-scenes-1`). By rule (new): how near, that each
// plays once, the camera, where each figure starts and walks, and each scene's length.
const SCENE_KEY = 'long-account-scenes-1';
let scenes = (() => { try { return JSON.parse(localStorage.getItem(SCENE_KEY) || '[]'); } catch (e) { return []; } })(), cutscene = null;
const saveScenes = () => { try { localStorage.setItem(SCENE_KEY, JSON.stringify(scenes)); } catch (e) { /* a viewer with no storage sees it again */ } };
const denseWay = (pts, st = 2) => { const P = []; pts.forEach((q, i) => { if (!i) { P.push(q); return; } const a = pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / st)); for (let j = 1; j <= n; j++) P.push([a[0] + (q[0] - a[0]) * j / n, a[1] + (q[1] - a[1]) * j / n]); }); return P; };
const nearestIx = (P, x, z) => { let k = 0, d = 1e9; P.forEach((q, i) => { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; k = i; } }); return k; };
function sceneLook(x, z) { party[0].pos.set(x, height(x, z), z); }      // the hidden lead is where the camera looks, at the ground's own height
function sceneHold(look, view, show) {      // put the company out of the shot (or, with show, stand them at a spot), and point the camera
  const keep = party.map((f) => ({ f, p: f.pos.clone(), away: f.away, vis: f.mesh.visible }));
  party.forEach((f, i) => { f.to = null; f.anim = null; if (show) { f.pos.set(show[0] + i * 0.9, 0, show[1] + (i % 2) * 0.5); f.face = -1; f.update(0); } else { f.away = true; f.mesh.visible = f.shadow.visible = false; } });
  const lead = party[0]; if (!show) sceneLook(look[0], look[1]); lead.face = 1; trail.length = 0; route = null; camAt.set(look[0] + 2.5, 0, look[1]);
  const vw0 = window.__region.view; window.__region.view = view; return { keep, vw0 }; }
function sceneGive(S) { for (const q of S.keep) { q.f.pos.copy(q.p); q.f.away = q.away; q.f.mesh.visible = q.f.shadow.visible = q.vis; q.f.to = null; q.f.update(0); } trail.length = 0; camAt.set(party[0].pos.x, 0, party[0].pos.z); window.__region.view = S.vw0 || null; }
function sceneCard(S, title, lines) { card(`<h1>${title}</h1>` + lines.map((l) => `<p>${l}</p>`).join(''), 'Go on', () => { if (S.done) S.done(); sceneGive(S); scenes.push(S.id); saveScenes(); cutscene = null; state.sceneDone = S.id; }); }
function sceneSay(S, at, line) { if (S.t > at && !S.said.includes(line)) { S.said.push(line); say(line); } }
function sceneWalk(f, S, key, P, sp, dt) { S[key] = (S[key] || 0) + sp * dt; while (S[key + 'k'] < P.length - 1) { const L = Math.hypot(P[S[key + 'k'] + 1][0] - P[S[key + 'k']][0], P[S[key + 'k'] + 1][1] - P[S[key + 'k']][1]); if (S[key] < L) break; S[key] -= L; S[key + 'k']++; } const q = P[Math.min(P.length - 1, S[key + 'k'] + 1)]; f.to = new THREE.Vector3(q[0], 0, q[1]); f.update(dt, sp); }
function sceneRoad(near) { const rd = R.routes.filter((r) => r.kind === 'road').map((r) => ({ r, d: Math.min(...r.pts.map((q) => Math.hypot(q[0] - near[0], q[1] - near[1]))) })).sort((x, y) => x.d - y.d)[0]; return rd ? rd.r.pts.slice() : null; }

// "The felt" (part both; at bell-tender-2, Old Edrin): the bronze bell in its timber frame in the yard, its tongue bound in
// felt; the old man in the leather bib checks the binding with his fingers; on the road north a runner is already going,
// the staff with the hollow head over her shoulder; the bell does not ring. New: 30 m, Edrin coming from the door's side
// 6 m off, the runner on the road beside the yard.
function feltAt() { const b = houses.find((h) => h.plan === 'bell-tender'); if (!b) return null; const m = b.marks.find((q) => q.t === 'bell' && /wrapped/i.test(q.label || '')); return m ? { b, bell: [b.at[0] + m.at[0], b.at[1] + m.at[1]] } : null; }
function sceneFelt() {
  const F = feltAt(); if (!F) { say('The Bell-Tender\'s House is not drawn here.'); return; }
  const { b, bell } = F, rd = sceneRoad(b.at); if (rd[rd.length - 1][1] > rd[0][1]) rd.reverse();      // the road the house stands on, run northward
  const P = denseWay(rd), k = nearestIx(P, bell[0], bell[1]);      // the runner: on the road beside the yard, going north
  const H = sceneHold([bell[0] + 1, bell[1] - 2], { h: 11, d: 18 });
  let ed = allPeople().find((q) => /Edrin/.test(q.name)); const home = ed ? ed.fig.pos.clone() : null; if (!ed) ed = { fig: new Fig('folk-edrin', 0, 0, -1), cutscene: true };
  const dr = (b.doors || []).filter((d) => d.outer).map((d) => [b.at[0] + d.at[0], b.at[1] + d.at[1]]).sort((x, y) => Math.hypot(x[0] - bell[0], x[1] - bell[1]) - Math.hypot(y[0] - bell[0], y[1] - bell[1]))[0] || [bell[0] + 4, bell[1]];
  const ex = bell[0] - dr[0], ez = bell[1] - dr[1], eL = Math.hypot(ex, ez) || 1, src = [bell[0] - ex / eL * Math.min(eL, 6), bell[1] - ez / eL * Math.min(eL, 6)], at = [bell[0] + 0.45, bell[1] + 0.8];      // he stands at the frame's near side, his hands at the bound tongue (new)
  const e = ed.fig; e.pos.set(src[0], 0, src[1]); e.to = null; e.speed = 1.0; e.mesh.visible = e.shadow.visible = true; e.update(0);
  const rn = new Fig('folk-r', P[k][0], P[k][1], 1); rn.speed = 2.6; rn.small = 0.86; rn.update(0);
  const lines = ['A bronze bell in a timber frame in the yard, its tongue bound in felt.', 'An old man in a leather bib checks the binding with his fingers, the way another man checks a horse\'s leg.', 'On the road north a runner is already going, a staff with a hollow head over her shoulder.', 'The bell does not ring.'];
  cutscene = { id: 'felt', t: 0, said: [], ...H, rnk: k,
    step(S, dt) { if (Math.hypot(e.pos.x - at[0], e.pos.z - at[1]) > 0.25 && S.t < 9) e.to = new THREE.Vector3(at[0], 0, at[1]); else { e.to = null; e.face = bell[0] < e.pos.x ? -1 : 1; } e.update(dt, 1.0);
      sceneWalk(rn, S, 'rn', P, 2.6, dt); sceneSay(S, 0, lines[0]); sceneSay(S, 4.5, lines[1]); sceneSay(S, 9.5, lines[2]); sceneSay(S, 15, lines[3]);
      if (S.t > 18.5 && !S.end) { S.end = true; sceneCard(S, 'The felt', [lines[0] + ' ' + lines[1], lines[2], lines[3]]); } },
    done() { rn.mesh.visible = rn.shadow.visible = false; if (home) { e.pos.copy(home); e.to = null; e.update(0); } else e.mesh.visible = e.shadow.visible = false; } };
}

// "The detour" (part both; at roofed-mile-9 and z2-18): a carrier pays at the mouth and turns off the road onto the
// sheep-track; below, the arches run down the hill in a row, open like the windows of a cloister; under the third arch,
// something; the carrier does not look a second time. What is under the arch is not drawn: the book says only
// "something", and the scene keeps it so. New: the carrier's look (the common carrier, with a pack), that nobody is drawn
// taking the payment (the book does not say who is paid), the pause at the south mouth, the camera on the valley side.
function detourAt() { if (!gal) return null; const q = R.places.find((p) => p.id === 'z2-18'); return q ? q.at : null; }
function sceneDetour() {
  if (!gal) { say('The Roofed Mile is not drawn here.'); return; }
  const tr = R.routes.find((r) => r.kind === 'track' && r.pts.some((q) => Math.hypot(q[0] - 900, q[1] - 1200) < 3) && Math.hypot(r.pts[0][0] - gal.sg[0].ax, r.pts[0][1] - gal.sg[0].az) < 3);      // the sheep-track over the hill, mouth to mouth
  if (!tr) { say('The sheep-track detour is not drawn here.'); return; }
  const T = denseWay(tr.pts.slice().reverse()), mouth = T[0], q3 = galAt(mouth[0], mouth[1]);      // run from the south mouth
  const galPt = (s) => { let g = gal.sg[0]; for (const g2 of gal.sg) if (s >= g2.s0) g = g2; const t = s - g.s0; return [g.ax + g.tx * t, g.az + g.tz * t, g]; }, arch3 = galPt(gal.L - 12.5), row = galPt(gal.L - 32);      // the third arch from the south mouth; the row of arches north of it
  const vd = (() => { const g = galAt(arch3[0] + 1, arch3[1]); return g && g.d > 0 ? -1 : 1; })(), valley = [row[0] + row[2].tz * 7 * vd, row[1] - row[2].tx * 7 * vd];      // 7 m off the arches on the valley side (the side galAt gives as d < 0), looking along the row; the camera low, so the open arches show in their row
  const H = sceneHold([mouth[0] - 6, mouth[1] + 4], { h: 12, d: 20 });
  const cr = new Fig('folk-carrier', mouth[0] + 0.5, mouth[1] + 3, -1); cr.speed = 1.3; cr.update(0);
  const lines = ['A carrier pays at the mouth and turns off the road onto the sheep-track.', 'Below, the arches run down the hill in a row, open like the windows of a cloister.', 'Under the third arch, something.', 'The carrier does not look a second time.'];
  cutscene = { id: 'detour', t: 0, said: [], ...H, crk: 0,
    step(S, dt) { const lead = party[0];
      if (S.t < 3.5) { const b = gal.bread ? gal.bread.at : mouth; cr.to = new THREE.Vector3(b[0], 0, b[1]); cr.update(dt, 1.3); if (S.t > 3 && gal.bread) gal.bread.fresh.visible = true; }      // to the mouth, a heel of bread left in the recess there (O41: he pays the Mile), and a pause
      else if (S.t > 5) sceneWalk(cr, S, 'cr', T, 1.3, dt); else { cr.to = null; cr.update(dt); }
      if (S.t > 9 && !S.moved) { S.moved = true; sceneLook(valley[0] - 2.5, valley[1]); window.__region.view = { h: 5, d: 17 }; }      // the camera crosses to the valley side and looks along the arches
      sceneSay(S, 0.5, lines[0]); sceneSay(S, 10, lines[1]); sceneSay(S, 16, lines[2]); sceneSay(S, 21, lines[3]);
      if (S.t > 24 && !S.end) { S.end = true; sceneCard(S, 'The detour', lines); } },
    done() { cr.mesh.visible = cr.shadow.visible = false; } };
}

// "The Gardens' gate" (part both; at last-gardens-1, Bren Tal): six stone cottages behind walls raised with roof tiles and
// broken quernstones; green above the nearest beds; a queue at the gate with empty containers; Bren comes out with a strap
// over his shoulder and looks at their boots first. The company stands at the end of the queue (new: four in the queue,
// where they stand, their containers' look).
function gateAt() { const L = lands.find((q) => q.plan === 'last-gardens'); if (!L || !L.spots.gate) return null; return [L.at[0] + L.spots.gate[0], L.at[1] + L.spots.gate[1]]; }
function sceneGate() {
  const G = gateAt(); if (!G) { say('The Last Gardens are not drawn here.'); return; }
  const H = sceneHold([G[0], G[1] + 7], { h: 9, d: 15 }, [G[0] + 1.6, G[1] + 8.2]);
  const q = [0, 1, 2, 3].map((i) => { const f = new Fig('folk-q' + 'abc'[i % 3], G[0] + (i % 2 ? 0.5 : -0.3), G[1] + 1.8 + i * 1.5, -1); f.speed = 0; f.update(0); return f; });
  let br = allPeople().find((p) => p.name === 'Bren Tal'); const home = br ? br.fig.pos.clone() : null, vis = br ? br.fig.mesh.visible : false; if (!br) br = { fig: new Fig('folk-bren', 0, 0, 1) };
  const b = br.fig; b.pos.set(G[0] - 0.4, 0, G[1] - 6); b.to = null; b.mesh.visible = b.shadow.visible = true; b.update(0);
  const stop = [G[0] + 1.2, G[1] + 6.4];
  const lines = ['Six stone cottages behind walls raised with roof tiles and broken quernstones.', 'Green above the nearest beds: the first green in miles.', 'A queue at the gate with empty containers.', 'Bren comes out with a strap over his shoulder and looks at their boots first.'];
  cutscene = { id: 'gate', t: 0, said: [], ...H,
    step(S, dt) { if (S.t > 9.5) { b.to = Math.hypot(b.pos.x - stop[0], b.pos.z - stop[1]) > 0.3 ? new THREE.Vector3(stop[0], 0, stop[1]) : null; if (!b.to) b.face = 1; } b.update(dt, 1.1); for (const f of q) f.update(dt);
      sceneSay(S, 0, lines[0]); sceneSay(S, 4, lines[1]); sceneSay(S, 8, lines[2]); sceneSay(S, 13, lines[3]);
      if (S.t > 19 && !S.end) { S.end = true; sceneCard(S, 'The Gardens\' gate', lines); } },
    done() { for (const f of q) f.mesh.visible = f.shadow.visible = false; if (home) { b.pos.copy(home); b.to = null; b.update(0); b.mesh.visible = b.shadow.visible = vis; } else b.mesh.visible = b.shadow.visible = false; } };
}

// "Possession" (part both; at site-z2-37-1): a line of pale new stones along the road, each cut with the Halwen mark; on
// every one, in one hand, in chalk: Possession has been resumed; one lies on its face in the verge; nobody has set it up
// again. The stones are built with the country (buildHalwenStones). The camera walks the line.
function sceneStones() {
  if (!halwenStones) { say('The Halwen Stones are not drawn here.'); return; }
  const S0 = halwenStones.pts, a = S0[0], z = S0[S0.length - 1];
  const H = sceneHold([a[0] - 2, a[1] + 2], { h: 5.5, d: 9 });
  const lines = ['A line of pale new stones along the road, each cut with the Halwen mark.', 'On every one, in one hand, in chalk: Possession has been resumed.', 'One lies on its face in the verge.', 'Nobody has set it up again.'];
  cutscene = { id: 'stones', t: 0, said: [], ...H,
    step(S, dt) { const k = Math.min(1, S.t / 14), lead = party[0], f = halwenStones.fallen; const tx = S.t < 14 ? a[0] + (z[0] - a[0]) * k : f[0], tz = S.t < 14 ? a[1] + (z[1] - a[1]) * k : f[1]; sceneLook(tx - 2, tz + 2);
      sceneSay(S, 0, lines[0]); sceneSay(S, 5, lines[1]); sceneSay(S, 14.5, lines[2]); sceneSay(S, 19, lines[3]);
      if (S.t > 22 && !S.end) { S.end = true; sceneCard(S, 'Possession', lines); } } };
}
const SCENES = { felt: { at: () => { const F = feltAt(); return F && F.b.at; }, r: 30, play: sceneFelt }, detour: { at: detourAt, r: 25, play: sceneDetour }, gate: { at: gateAt, r: 22, play: sceneGate, ok: () => !clock.part || clock.part === 'day' }, stones: { at: () => halwenStones && halwenStones.mid, r: 24, play: sceneStones } };
function sceneStep(dt) {
  if (!cutscene) { if (mode !== 'walk' || story.run || story.nextAt || route || party[0].away || fight || (bank && bank.cur === 1) || (under && under.cur === 1)) return;
    for (const [id, sc] of Object.entries(SCENES)) { if (scenes.includes(id)) continue; const at = sc.at(); if (at && Math.hypot(party[0].pos.x - at[0], party[0].pos.z - at[1]) < sc.r && (!sc.ok || sc.ok())) { sc.play(); return; } } return; }
  const S = cutscene; S.t += dt; S.step(S, dt);
}
function storyStep(dt) {
  if (CS) { CS.step(dt); return; }      // C (O58): a cutscene holds the story while it plays
  if (story.nextAt && tNow >= story.nextAt) { story.nextAt = 0; nextBeat(); }      // the next beat, in the game's own time
  if (story.cues && story.cues.length) { const due = story.cues.filter((c) => tNow >= c.at); story.cues = story.cues.filter((c) => tNow < c.at); for (const c of due) c.fn(); }
  w0Step(dt); w2Step(dt); w3Step(dt); w10Step(dt); w11Step(dt); w12Step(dt); w13Step(dt); w14Step(dt); w15Step(dt); w16Step(dt); if (story.run && story.run.id === 'W16') w16Wall(story.run, dt); w22Step(dt); w23Step(dt);
  const run = story.run; if (!run || run.id !== 'W1' || mode !== 'walk') return; const lead = party[0], pk = run.pk; run.t += dt;
  const d = Math.hypot(lead.pos.x - run.fire[0], lead.pos.z - run.fire[1]);
  if (run.t > 5 && !run.seen) { run.seen = true; say('Greymaw. One comes in low with its tail down. It is not tame.'); setTimeout(() => say('Do not whistle. Keep moving to the fire.'), 3800); }
  if (!run.bitten && d < run.d0 * 0.55) { run.bitten = true; const dog = pk.dogs[0].fig, m = party[IX.merrick]; dog.to = m.pos.clone(); dog.play('attack', 0.55); setTimeout(() => { m.play('hurt', 0.5); say('It takes Merrick by the left forearm, and lets go, and is gone.'); if (talk) talk.call('hit_taken', { who: 'merrick', every: 0 }); }, 400); story.wounds.push({ who: 'merrick', where: 'left forearm', beat: 'W1' }); saveStory(); }
  if (d < 6 && !run.arrived) { run.arrived = true; pk.spent = true; pk.state = 'rest'; for (const g of pk.dogs) { if (g.down) continue; const f = g.fig, ax = f.pos.x - run.fire[0], az = f.pos.z - run.fire[1], L = Math.hypot(ax, az) || 1; f.to = new THREE.Vector3(run.fire[0] + ax / L * 30, 0, run.fire[1] + az / L * 30); }
    beatScene('outside-fire');      // C2 (sitting 138): the moment as the book has it, before the story goes on
    say('They will not come into the firelight.'); cue(3.5, () => say('The Outside Fire. Lew Ashby keeps three paces from it: the coughers\' rule.')); story.done.push('W1'); story.run = null; saveStory(); state.beatDone = 'W1'; story.nextAt = tNow + 7; }
}

function figOf(id) { if (IX[id] !== undefined) return party[IX[id]]; if (fight && fight.swarm) { const q = fight.swarm.gobs.find((g) => g.data.id === id); if (q) return q.fig; } if (den.orks[id]) return den.orks[id]; if (fight && fight.beatFight && fight.beatFight.data.id === id) return fight.beatFight.fig; if (fight && fight.pack) for (const d of fight.pack.dogs) if (d.data.id === id) return d.fig; for (const pk of packs) for (const d of pk.dogs) if (d.data.id === id) return d.fig; return null; }
// ---- fights as the open rules' turns on an open field (O44; game/js/tactics.js). A fight with what hunts in the
// country is now played this way: each fighter in initiative order, the party's turns given by the player (press the
// ground to move within the ring, then an action, a bonus action, End turn), the others' by their own minds. Every
// roll is written out in the rolls panel. P opens the three's sheets at any time. The beats' fights, the crawler's,
// the fluecowl's, the clapperhang's and the slabfleece's still play the old way until they are moved over (new).
let tac = null, SHEETS = null, tacUI = null; setTimeout(() => loadSheets(), 0);
const TAC_KINDS = new Set(['greymaw', 'goblin', 'ork', 'troll', 'ogre', 'gravenback', 'boar', 'sinkbreath', 'crawler', 'fluecowl', 'clapperhang', 'slabfleece']);      // T3: the special fights too (sitting 93)
const FLEE_TEXT = { clapperhang: 'It goes back up the rope to its bell.', slabfleece: 'The old ram breaks off and goes back to the flock.', fluecowl: 'It lets go and goes up the flue, fast.' };
const tacOk = (pk) => !pk.beat && TAC_KINDS.has(pk.kind || 'greymaw');      // a story run's own fights (W15's crawler) go on the turns too
let WORKS = null, TREE = null, GEAR = null, THINGS = null, GEAR_S = null;
const TREE_KEY = 'long-account-tree-1';
async function loadSheets() { if (SHEETS) return SHEETS; for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'rules/sheets.json'); if (r.ok) { SHEETS = await r.json(); const w = await fetch(b + 'rules/workings.json'); if (w.ok) WORKS = await w.json(); try { const t = await fetch(b + 'rules/tree.json'); if (t.ok) TREE = await t.json(); } catch (e) { /* no tree */ } try { const g = await fetch(b + 'rules/gear.json'), c2 = await fetch(b + 'things/catalogue.json'); if (g.ok && c2.ok) { GEAR = await g.json(); THINGS = thingsWithKit(indexThings(await c2.json()), GEAR); } } catch (e) { /* no gear */ } const c = await fetch(b + 'things/crafts.json'); if (c.ok && WORKS) WORKS.crafts = (await c.json()).workings; break; } } catch (e) { /* the next */ } } return SHEETS; }      // from the repository one folder up; published, beside the page
// the three's workings (O45: learned by levelling, at 1 and 3, two at most) and their hit dice, kept between fights
const HD_KEY = 'long-account-hd-1';
function workingsOf(id, lv) { const t = WORKS && WORKS.the_three[id]; if (!t) return []; return (WORKS.levels || [1, 3]).filter((l) => lv >= l && t[l]).map((l) => t[l]); }
function hdState() { try { return JSON.parse(localStorage.getItem(HD_KEY) || '{}'); } catch (e) { return {}; } }
function hdSave(o) { try { localStorage.setItem(HD_KEY, JSON.stringify(o)); } catch (e) { /* this visit only */ } }
function workingText(name) { const a = WORKS && [...(WORKS.new_workings || []), ...(WORKS.crafts || [])].find((w) => w.name === name); return a ? `${a.name}${a.new ? ' (new)' : ''}: ${a.does} ${a.cost ? 'Cost: ' + a.cost : ''}` : name; }      // from the repository one folder up; published, beside the page
const amod = (s) => Math.floor(((s || 10) - 10) / 2), sgn = (n) => (n >= 0 ? '+' : '−') + Math.abs(n);
// ---- G1, gear worn and wielded (O45, O46, O47; data/rules/gear.json, game/js/gear.js). What each of the three has, by the story's own
// finds and spends up to the chapter reached; what they have moved about themselves (I) is kept in the browser; the sheets and the turns
// read it: Armour Class, the attacks and their properties, ammunition, carrying, and the weight of each blow.
const GEAR_KEY = 'long-account-gear-1';
function gearChapter() { const n = (x) => +String(x || '').replace(/^W/, ''); if (story.beat && !isNaN(n(story.beat.id))) return n(story.beat.id); const d = (story.done || []).map(n).filter((v) => !isNaN(v)); return d.length ? Math.max(3, Math.max(...d) + 1) : 3; }
const kitKeys = (K) => [K.main, K.off, K.armour, K.head, K.cloak, K.belt, ...(K.pack || [])].filter(Boolean);
function gearSave() { try { localStorage.setItem(GEAR_KEY, JSON.stringify(GEAR_S)); } catch (e) { /* this visit only */ } dress3d(); }
// O48: what the 3D figures hold follows the gear: the right hand, the left (a shield or a weapon), and the weapon carried at the back
function dress3d() { if (!GEAR_S || !THINGS) return; for (const id of ['rafe', 'merrick', 'edda']) { const f = party[IX[id]], K = GEAR_S.kits[id]; if (!f || !f.body || !K) continue;
  const kd = (key) => { const t = key && THINGS.get(key); if (!t) return null; if (t.class === 'shield') return 'shield'; const r = t.rule || {}; const k = weaponKind(r.srd); return key === 'edda-stake' ? 'stake' : k; };
  arm3d(f.body, { right: kd(K.main), left: kd(K.off), back: kd(K.belt) || (K.off ? null : (K.pack || []).map(kd).find((k) => k === 'shield') || null) });
  const ch = GEAR_S.ch || 0, w = id === 'merrick' && ch >= 6 ? 'calf' : id === 'edda' && ch >= 27 ? 'thigh' : null; if ((f.body.wound && f.body.wound.userData.w) !== w) { wound3d(f.body, w); if (f.body.wound) f.body.wound.userData.w = w; } } }      // the novel's wounds, bound, from their chapters (sitting 101)
function gearNow() { if (!GEAR) return null; const ch = gearChapter(); if (GEAR_S && GEAR_S.ch === ch) return GEAR_S; let s = GEAR_S; if (!s) try { s = JSON.parse(localStorage.getItem(GEAR_KEY) || 'null'); } catch (e) { s = null; }
  const out = { ch, kits: {} };
  for (const id of ['rafe', 'merrick', 'edda']) { const want = kitAt(GEAR, id, ch), line = new Set(GEAR.the_three[id].kit.map((e) => e.key || e.thing)), have = new Set(kitKeys(want));
    let K = s && s.kits && s.kits[id] && s.ch <= ch ? s.kits[id] : null;
    if (!K) K = want; else { K = { ...K, pack: (K.pack || []).filter((k) => !line.has(k) || have.has(k)), names: { ...(K.names || {}), ...want.names }, as: want.as, ammo: { ...(K.ammo || {}) } };      // the story's things come and go; anything else they picked up stays
      for (const sl of GEAR_SLOTS) if (K[sl] && line.has(K[sl]) && !have.has(K[sl])) K[sl] = null;
      const now = new Set(kitKeys(K)); for (const sl of GEAR_SLOTS) if (want[sl] && !now.has(want[sl])) { if (K[sl]) K.pack.push(K[sl]); K[sl] = want[sl]; } for (const k of want.pack) if (!now.has(k)) K.pack.push(k); }
    out.kits[id] = K; }
  GEAR_S = out; gearSave(); return out; }
function gearKit(id) { const g = gearNow(); return g ? g.kits[id] : null; }
const ammoKindOf = (key) => (/-(bolts|arrows|bullets|needles)$/.exec(key) || [])[1] || null;
function gearApply(u, fx) { const K = gearKit(u.id); if (!K || !THINGS) return u;
  const g = readGear({ id: u.id, way: u.rage ? 'strong' : 'drilled', str: u.strScore, dex: u.dexScore, con: u.conScore, prof: u.prof, ammo: K.ammo }, K, THINGS, GEAR);
  const unarmed = { id: 'fists', name: 'Bare hands (an unarmed strike)', kind: 'melee', atk: u.prof + amod(u.strScore), dmg: [1, 1, amod(u.strScore)], type: 'bludgeoning', reach: 1.5, reach_m: 1.5, kg: 0.3, blow: blowOf(null, 0.3, GEAR), str: true, why: 'Strength, proficiency' };
  u.attacks = (g.attacks.length ? g.attacks : [unarmed]).map((a) => ({ ...a, atk: a.atk + (fx.archery && a.kind === 'ranged' ? 2 : 0), dmg: [a.dmg[0], a.dmg[1], a.dmg[2] + (fx.dueling && a.duelOk ? 2 : 0) + (fx.twf && a.offhand ? a.offMod - Math.min(0, a.offMod) : 0)], archery: !!(fx.archery && a.kind === 'ranged'), dueling: !!(fx.dueling && a.duelOk), gwfOk: !!(fx.gwf && a.twoHanded) }));
  u.ac = g.ac + (fx.acArmoured && g.armoured ? fx.acArmoured : 0); u.acText = g.acText + (fx.acArmoured && g.armoured ? '; kept close in his mail +1' : ''); u.shield = g.shield; u.armoured = g.armoured;
  u.speed = g.over ? 1.5 : Math.max(1.5, u.speed - g.speedLoss); u.gear = g; u.kit = K;
  u.ammo = {}; for (const [k, n] of Object.entries(K.ammo || {})) { const kind = ammoKindOf(k); if (kind) u.ammo[kind] = (u.ammo[kind] || 0) + n; }
  return u; }
// after a fight: half the spent ammunition is found again (SRD 5.1), and what was thrown is picked up
function gearAfterFight(T) { if (!GEAR_S) return; let any = false; for (const u of T.units) if (u.side === 'party' && u.spent) { const K = GEAR_S.kits[u.id]; if (!K) continue;
    for (const [kind, n] of Object.entries(u.spent)) { let lose = n - Math.floor(n / 2); for (const k of Object.keys(K.ammo || {})) { if (ammoKindOf(k) !== kind || lose <= 0) continue; const d = Math.min(lose, K.ammo[k]); K.ammo[k] -= d; lose -= d; if (K.ammo[k] <= 0) delete K.ammo[k]; }
      say(`${NAMES[u.id]} finds ${Math.floor(n / 2)} of the ${n} ${kind} spent.`); any = true; } }
  if (any) gearSave(); }
function gearGive(id, key, n = 1) { const g = gearNow(); if (!g || !THINGS || !THINGS.get(key)) return false; const K = g.kits[id]; if (THINGS.get(key).class === 'ammunition') { K.ammo = K.ammo || {}; K.ammo[key] = (K.ammo[key] || 0) + 20 * n; } else for (let i = 0; i < n; i++) K.pack.push(key); gearSave(); return true; }
function gearWear(id, slot, key) { const g = gearNow(); if (!g || !THINGS) return { ok: false, why: 'No gear loaded.' }; if (mode === 'tactic' || mode === 'fight') return { ok: false, why: 'Not in the middle of a fight.' }; const r = wear(g.kits[id], slot, key, THINGS); if (r.ok) { g.kits[id] = { ...r.kit, names: g.kits[id].names, as: g.kits[id].as, ammo: g.kits[id].ammo }; gearSave(); } return r; }
function gearTakeOff(id, slot) { const g = gearNow(); if (!g || mode === 'tactic' || mode === 'fight') return false; g.kits[id] = { ...takeOff(g.kits[id], slot), names: g.kits[id].names, as: g.kits[id].as, ammo: g.kits[id].ammo }; gearSave(); return true; }
function gearHand(from, to, key) { const g = gearNow(); if (!g || mode === 'tactic' || mode === 'fight') return false; const A = g.kits[from], i = A.pack.indexOf(key); if (i < 0) return false; A.pack.splice(i, 1); g.kits[to].pack.push(key); if (A.names[key]) g.kits[to].names[key] = A.names[key]; gearSave(); return true; }
// the gear (I): each of the three, what is in each slot, what is carried, the weight against what they can carry, and what it makes of them
const SLOT_NAME = { main: 'Right hand', off: 'Left hand', armour: 'Armour', head: 'Head', cloak: 'Cloak', belt: 'Belt or back' };
function thingLine(key, K) { const t = THINGS.get(key); if (!t) return key; const w = weaponOf(t), a = armourOf(t), r = t.rule || {};
  const rule = w ? `${w.die[0]}d${w.die[1]} ${w.type}${w.props ? `; ${w.props}` : ''}` : a ? (a.shield ? `+${a.bonus} Armour Class` : `Armour Class ${r.armour_class}${a.str ? `; Strength ${a.str}` : ''}${a.stealthDis ? '; Stealth at disadvantage' : ''}`) : r.armour_class ? 'no Armour Class of its own' : '';
  return { name: (K && K.names[key]) || t.name, rule, kg: kgOf(t), look: t.look || '', lore: t.lore || '', isNew: t.new, srd: (r.srd || (t.ruleFrom && THINGS.get(t.ruleFrom) && THINGS.get(t.ruleFrom).rule.srd) || '') }; }
async function gearPanel(keep) { await loadSheets(); let el = $('gear'); if (el && !keep) { el.remove(); return; } if (!GEAR || !THINGS) { say('The gear could not be read.'); return; }
  if (!el) { el = document.createElement('section'); el.id = 'gear'; el.setAttribute('aria-label', 'The gear'); el.style.cssText = 'position:fixed;inset:4vh 4vw;overflow:auto;background:linear-gradient(#d9d2bf,#cfc7b2);color:#1d1a16;font:14px/1.4 Georgia,serif;padding:18px 22px;border-left:4px solid #6b5a2e;z-index:21;display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:18px'; document.body.append(el); }
  el.replaceChildren(); const busy = mode === 'tactic' || mode === 'fight', bs = 'margin:2px 4px 0 0;font:12px Georgia,serif;padding:1px 6px';
  for (const id of ['rafe', 'merrick', 'edda']) { const K = gearKit(id), u = partyUnit(id), g = u.gear, col = document.createElement('div');
    col.innerHTML = `<h2 style="margin:0;font-weight:normal;font-size:24px">${NAMES[id]}</h2><p style="margin:2px 0 6px">Armour Class <b>${u.ac}</b> <span style="font-size:12px">(${u.acText})</span>. Speed ${u.speed} m.</p>
      <p style="margin:0 0 6px">Carrying <b>${g.carried.toFixed(1)}</b> of ${g.capacity.toFixed(1)} kg (Strength ${u.strScore} x 15 lb)${g.over ? ': <b>over it, speed 1.5 m</b>' : ''}${g.strShort ? `; the armour wants Strength ${g.strShort}: speed −3 m` : ''}${g.stealthDis ? '; Stealth at disadvantage in this armour' : ''}.</p>`;
    const tbl = document.createElement('div'); col.append(tbl);
    for (const sl of GEAR_SLOTS) { const key = K[sl], row = document.createElement('div'); row.style.cssText = 'padding:4px 0;border-top:1px solid rgba(0,0,0,.15)'; const L = key ? thingLine(key, K) : null;
      row.innerHTML = `<span style="display:inline-block;width:7.5em;font-size:12px;font-style:italic">${SLOT_NAME[sl]}</span>${L ? `<b title="${(L.look + (L.lore ? ' ' + L.lore : '')).replace(/"/g, '&quot;')}">${L.name}</b> <span style="font-size:12px">${L.srd ? L.srd + ', ' : ''}${L.rule}; ${L.kg.toFixed(2)} kg${L.isNew ? ' (new)' : ''}</span>` : '<span style="color:#6a6255">nothing</span>'}`;
      if (key && !busy) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Take off'; b.style.cssText = bs; b.onclick = () => { gearTakeOff(id, sl); gearPanel(true); }; row.append(' ', b); } tbl.append(row); }
    const ammo = Object.entries(K.ammo || {}); if (ammo.length) { const p = document.createElement('p'); p.style.cssText = 'margin:6px 0 0;font-size:13px'; p.textContent = 'Shot: ' + ammo.map(([k, n]) => `${n} ${ammoKindOf(k)} (${THINGS.get(k).name.replace(/ (sheaf of )?twenty .*/i, '')})`).join(', ') + '.'; col.append(p); }
    const h = document.createElement('p'); h.style.cssText = 'margin:8px 0 2px;font-style:italic'; h.textContent = K.pack.length ? 'Carried, not worn:' : 'Nothing else carried.'; col.append(h);
    for (const key of K.pack) { const L = thingLine(key, K), row = document.createElement('div'); row.style.cssText = 'padding:3px 0'; row.innerHTML = `<b title="${(L.look + (L.lore ? ' ' + L.lore : '')).replace(/"/g, '&quot;')}">${L.name}</b> <span style="font-size:12px">${L.srd ? L.srd + ', ' : ''}${L.rule}; ${L.kg.toFixed(2)} kg</span><br>`;
      if (!busy) { for (const sl of slotsFor(THINGS.get(key), GEAR).filter((sl) => canWear(K, sl, THINGS.get(key), THINGS).ok)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = `Wear: ${SLOT_NAME[sl].toLowerCase()}`; b.style.cssText = bs; b.onclick = () => { const r = gearWear(id, sl, key); if (!r.ok) say(r.why); gearPanel(true); }; row.append(b); }
        for (const o of ['rafe', 'merrick', 'edda'].filter((o) => o !== id)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = `Give to ${NAMES[o]}`; b.style.cssText = bs; b.onclick = () => { gearHand(id, o, key); gearPanel(true); }; row.append(b); } }
      col.append(row); }
    const at = document.createElement('p'); at.style.cssText = 'margin:8px 0 0;font-size:13px'; at.innerHTML = '<b>Its blows</b>: ' + u.attacks.map((a) => `${a.name}: ${sgn(a.atk)} to hit, ${a.dmg[0]}d${a.dmg[1]}${a.dmg[2] ? sgn(a.dmg[2]) : ''} ${a.type}${a.kind === 'melee' ? `, reach ${a.reach} m` : `, ${a.range[0].toFixed(0)}/${a.range[1].toFixed(0)} m`}${a.ammo ? `, ${(u.ammo || {})[a.ammo.kind] || 0} ${a.ammo.kind}` : ''}${a.loading ? ', loading' : ''}${a.offhand ? ', a bonus action after a light blow' : ''}${a.swung ? ', heavy: a hit can throw the struck back 1.5 m' : ''}${a.blow ? ` (wind-up ${a.blow.wind.toFixed(2)} s)` : ''}`).join('; ') + '.';
    col.append(at); el.append(col); }
  const note = document.createElement('p'); note.style.cssText = 'grid-column:1/-1;margin:0;font-size:12px'; note.textContent = `${busy ? 'Gear cannot be changed in the middle of a fight. ' : ''}What each carries follows the story to chapter ${gearNow().ch}. Numbers on the open rules (SRD 5.1, CC BY 4.0). Hover a name for its look. I closes this.`; el.append(note); }
function partyUnit(id) { const u = treeApply(partyUnit0(id)); return gearApply(u, u.fx || {}); }
function partyUnit0(id) { const sh = SHEETS && SHEETS[id], base = slice.party.find((u) => u.id === id), gr = levels ? levels.grown(id) : { hp: 0, atk: 0 }, lv = levels ? levels.who[id].level : 3, prof = lv >= 5 ? 3 : 2, f = party[IX[id]];
  const ab = sh ? sh.abilities : { str: 16, dex: base.dex, con: 14, int: 10, wis: 10, cha: 10 }, atkB = base.atk + gr.atk;
  const attacks = (sh ? sh.attacks : [{ id: 'main', name: 'Strike', kind: 'melee', dmg: base.dmg }]).map((a) => ({ ...a, atk: atkB, reach: a.reach_m || 1.5, heavy: a.id === 'maul' }));
  const drilled = /Fighter/.test(sh ? sh.way : ''), strong = /Barbarian/.test(sh ? sh.way : '');
  return { id, side: 'party', name: NAMES[id], x: f.pos.x, z: f.pos.z, hp: base.hp + gr.hp, max: base.hp + gr.hp, ac: base.ac, speed: (SHEETS && SHEETS.speed_m) || 9, dexScore: ab.dex, strScore: ab.str, wisScore: ab.wis, level: lv, prof,
    attacks, athletics: amod(ab.str) + prof, acrobatics: amod(ab.dex), critOn: drilled && lv >= 3 ? 19 : 20, secondWind: drilled, surge: drilled && lv >= 2, extraAttacks: lv >= 5 ? 1 : 0,
    rage: strong ? { left: 2, on: false } : null, recklessOk: strong && lv >= 2, own: base.acts.map((a) => a.id), chaScore: ab.cha, workings: workingsOf(id, lv), hdMax: lv, hd: (hdState()[id] && hdState()[id].hd != null) ? Math.min(lv, hdState()[id].hd) : lv, exhaustion: (hdState()[id] && hdState()[id].ex) || 0, shield: id === 'rafe' ? 2 : 0, conScore: ab.con, strScore0: ab.str }; }
function enemyUnit(d, i, kindName, pk) { const kind = rules && [...rules.kinds.values()].find((k) => k.name === (d.data.kindName || kindName)), sp = kind && /(\d+) ft/.exec(kind.block.speed), D = d.data;
  const multi = null;      // each kind keeps the one blow its old fight gave it (the troll's three attacks as one blow of both fists, sitting 66)
  return { id: D.id, side: 'enemy', name: D.name, x: d.fig.pos.x, z: d.fig.pos.z, hp: D.hp, max: D.hp, ac: D.ac + (D.shield || 0), speed: sp ? +sp[1] * 0.3 : 9, dexScore: D.dex || 10, strScore: kind ? kind.block.abilities.str : 12, size: D.size || (kind && kind.block.size) || '', pack: 'p',
    attacks: [{ id: 'main', name: D.blow || 'Strike', kind: 'melee', atk: D.atk, dmg: D.dmg, reach: /Large/.test(D.size || '') ? 1.5 : 1.5, type: /Bite|bite/.test(D.blow || '') ? 'piercing' : 'slashing' }], multi,
    beast: true, wisScore: kind ? kind.block.abilities.wis : 10, fears: D.fears, limeHolds: D.limeHolds, blind: D.blind, charge: D.charge, runUp: !!D.charge, fleeText: pk && FLEE_TEXT[pk.kind], noKill: D.noKill, leaves: D.leaves, rageAt: D.rage, withdraw: D.withdraw, breaksAt: D.breaks, fig: d.fig, dog: d }; }
// ---- K, the tree of skills (O46; data/rules/tree.json): what each walk is given at each level, what each has chosen, and
// what that does to the numbers and the turns. Choices are kept in the browser; levels 1 to 3 are the tree's START.
function treeSaved() { try { return JSON.parse(localStorage.getItem(TREE_KEY) || '{}'); } catch (e) { return {}; } }
function treeSave(o) { try { localStorage.setItem(TREE_KEY, JSON.stringify(o)); } catch (e) { /* this visit only */ } }
function treeWalk(id) { return TREE && TREE.walks[(levels && levels.who[id] && levels.who[id].way) || (id === 'edda' ? 'strong' : 'drilled')]; }
function treeNode(id, nid) { const W = treeWalk(id); if (!W) return null; for (const L of W) for (const c of L.choose) if (c.id === nid) return c; const o = TREE.own_at_4[id]; return o && o.id === nid ? o : null; }
function treeChosen(id) { return { ...((TREE && TREE.start[id]) || {}), ...(treeSaved()[id] || {}) }; }
function treeOptions(id, lv) { const W = treeWalk(id); if (!W) return []; const L = W.find((q) => q.level === lv); if (!L) return []; const ch = Object.entries(treeChosen(id)).filter(([l]) => +l !== lv).map(([, n]) => treeNode(id, n)).filter(Boolean), keys = new Set(ch.map((n) => n.key || n.once || n.id)), chainKeys = ch.filter((n) => n.chain).map((n) => n.key);
  let o = L.choose.filter((c) => !(c.once && keys.has(c.once)) && !(c.chain && keys.has(c.key)) && !(c.id.startsWith('grappler') && ch.some((n) => n.id.startsWith('grappler'))) && !(c.needs && !(c.needsAny ? c.needs.some((k) => chainKeys.includes(k)) : c.needs.every((k) => chainKeys.includes(k)))));
  if (lv === 4 && TREE.own_at_4[id]) o = o.concat([TREE.own_at_4[id]]); return o; }
function treePending(id) { const lv = levels ? levels.who[id].level : 3, ch = treeChosen(id), out = []; for (let l = 1; l <= lv; l++) if (!ch[l] && treeOptions(id, l).length) out.push(l); return out; }
function treeChoose(id, lv, nid) { if ((levels ? levels.who[id].level : 3) < lv || !treeOptions(id, lv).some((o) => o.id === nid)) return false; const s = treeSaved(); (s[id] = s[id] || {})[lv] = nid; treeSave(s); return true; }
function treeApply(u) { if (!TREE) return u; const W = treeWalk(u.id), lv = u.level, fx = { chain: new Set() }, add = (e) => { for (const [k, v] of Object.entries(e || {})) {
    if (['str', 'con', 'dex', 'ac', 'speed', 'initPlus', 'hpPerLevel', 'holdAc'].includes(k)) fx[k] = (fx[k] || 0) + v; else if (['extraAttacks', 'brutal', 'indomitable', 'surges'].includes(k)) fx[k] = Math.max(fx[k] || 0, v); else if (k === 'critOn') fx.critOn = Math.min(fx.critOn || 20, v);
    else if (k === 'chain') fx.chain.add(v); else if (k === 'stone') { const st = fx.stone || { atk: 0, dmg: 0 }; fx.stone = { atk: st.atk + v.atk, dmg: st.dmg + v.dmg, range: v.range }; } else fx[k] = v; } };
  for (const L of W || []) if (L.level <= lv) for (const g of L.given) add(g.effect);
  const chosen = Object.entries(treeChosen(u.id)).filter(([l]) => +l <= lv).map(([, n]) => treeNode(u.id, n)).filter(Boolean); for (const n of chosen) add(n.effect);
  const dStr = amod(u.strScore + (fx.str || 0)) - amod(u.strScore), dCon = amod(u.conScore + (fx.con || 0)) - amod(u.conScore);
  if (!GEAR || !THINGS) u.attacks = u.attacks.map((a) => ({ ...a, atk: a.atk + dStr, dmg: [a.dmg[0], a.dmg[1], a.dmg[2] + dStr + (fx.dueling && a.id === 'point' ? 2 : 0)], twoHanded: a.id === 'bill' || a.id === 'maul' }));
  u.strScore += fx.str || 0; u.conScore += fx.con || 0; u.dexScore += fx.dex || 0; u.athletics += dStr; u.ac += fx.ac || 0; u.speed += fx.speed || 0;
  const hp = dCon * lv + (fx.hpPerLevel || 0) * lv; u.hp += hp; u.max += hp;
  u.initPlus = (fx.initPlus || 0) + (fx.athlete ? Math.ceil(u.prof / 2) : 0); u.initAdv = !!fx.initAdv; u.critOn = Math.min(u.critOn, fx.critOn || 20); u.extraAttacks = Math.max(u.extraAttacks, fx.extraAttacks || 0);
  for (const k of ['gwf', 'brutal', 'relentless', 'survivor', 'indomitable', 'frenzy', 'grappler', 'retaliate', 'persistent', 'mindless', 'guardWide', 'hookAdv', 'drivenHome', 'lastWord', 'holdAc', 'stone']) if (fx[k]) u[k] = fx[k];
  u.chain = [...fx.chain]; u.tree = chosen.map((n) => n.name); u.fx = fx; return u; }
function treePanel() { if (!TREE) { loadSheets().then(() => TREE && treePanel()); return; } let el = $('tree'); if (el) el.remove();
  el = document.createElement('section'); el.id = 'tree'; el.setAttribute('aria-label', 'The tree of skills'); el.style.cssText = 'position:fixed;inset:4vh 4vw;overflow:auto;background:linear-gradient(#d9d2bf,#cfc7b2);color:#1d1a16;font:14px/1.4 Georgia,serif;padding:18px 22px;border-left:4px solid #8a2b20;z-index:21;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px';
  for (const id of ['rafe', 'merrick', 'edda']) { const lv = levels ? levels.who[id].level : 3, W = treeWalk(id), ch = treeChosen(id), col = document.createElement('div'); col.innerHTML = `<h2 style="margin:0;font-weight:normal;font-size:24px">${NAMES[id]}</h2><p style="margin:2px 0 8px;font-style:italic">Level ${lv}${levels && lv < 20 ? `, ${levels.toNext(id)} to the next` : ''}.</p>`;
    for (let l = 1; l <= Math.min(20, lv + 1); l++) { const L = W.find((q) => q.level === l), row = document.createElement('div'); row.style.cssText = `margin:0 0 8px;${l > lv ? 'opacity:.5' : ''}`;
      row.innerHTML = `<b>Level ${l}.</b> ${L.given.map((g) => `<span title="${g.from}: ${g.does}">${g.name}</span>`).join('; ')}${L.given.length ? '. ' : ''}`;
      const pick = ch[l] && treeNode(id, ch[l]); if (pick) row.innerHTML += `Chose <span title="${pick.from}">${pick.name}</span>: ${pick.does}`;
      else if (l <= lv) for (const o of treeOptions(id, l)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.name + (o.new ? ' (new)' : ''); b.title = `${o.from}. ${o.does}`; b.style.cssText = 'margin:2px 4px 2px 0;font:13px Georgia,serif'; b.onclick = () => { treeChoose(id, l, o.id); treePanel(); }; row.append(b); }
      else row.innerHTML += `Next: ${treeOptions(id, l).map((o) => o.name).join(', ')}.`;
      col.append(row); }
    el.append(col); }
  const note = document.createElement('p'); note.style.cssText = 'grid-column:1/-1;margin:0;font-size:12px'; note.textContent = 'The tree of skills (K): what each walk is given at each level, and one choice at each level, kept in this browser. On the open rules (SRD 5.1, CC BY 4.0); this world\'s own talents and chains are new. K closes this.'; el.append(note); document.body.append(el); state.treeDue = false; }
// the field: its ground, where a body can stand, and what stands in a line between two (cover)
const tacField = { height: (x, z) => height(x, z), canStand: (x, z) => canGo(x, z), salt: () => state.salt || 0, useSalt: () => { state.salt = Math.max(0, (state.salt || 0) - 1); }, lime: () => state.lime || 0, useLime: () => { state.lime = Math.max(0, (state.lime || 0) - 1); },
  doorAt(x, z) { for (const b of houses) for (const d of b.doors || []) { if (!d.at) continue; const dx = b.at[0] + d.at[0], dz = b.at[1] + d.at[1]; if (Math.hypot(dx - x, dz - z) > 2.2 || (d.w || 1.4) > 3) continue; const w = (d.w || 1.4) / 2, along = d.along || (Math.abs(d.at[0]) > Math.abs(d.at[1]) ? 'z' : 'x'); return along === 'z' ? { a: [dx, dz - w], b: [dx, dz + w] } : { a: [dx - w, dz], b: [dx + w, dz] }; } return null; },
  cover(ax, az, ay, bx, bz, by) { let n = 0, wall = 0, ground = 0; for (let i = 1; i < 12; i++) { const t = i / 12, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t; n++; if (clearance(x, z) < 0.15) wall++; else if (height(x, z) > y - 0.2) ground++; }
    const k = (wall + ground) / n; return k >= 0.4 ? 5 : k > 0 ? 2 : 0; } };
function tacStart(pk) {
  if (!SHEETS) loadSheets(); mode = 'tactic'; state.fightAt = pk.place; const ids = ['rafe', 'merrick', 'edda'].filter((id) => present(id));
  const units = [...ids.map(partyUnit), ...pk.dogs.filter((d) => !d.down && !d.gone).map((d, i) => enemyUnit(d, i, pk.kindName, pk))]; { const ed = units.find((q) => q.id === 'edda'); if (ed) ed.lamp = true; }      // Edda carries the lamp
  { const en = units.filter((q) => q.side === 'enemy'), cnt = {}; for (const q of en) cnt[q.name] = (cnt[q.name] || 0) + 1; const k = {}; for (const q of en) if (cnt[q.name] > 1) { k[q.name] = (k[q.name] || 0) + 1; q.name = `${q.name} ${k[q.name]}`; } }      // two of a kind are told apart by number
  for (const id of ids) { const f = party[IX[id]]; f.busy = true; f.to = null; f.ready = true; }
  tac = new Tactics({ units, field: tacField, extra: { oil: !!(pk.extra && pk.extra.oil), walled: !!(pk.sides && pk.sides.wall), lampGone: lampGone() || !!(pk.extra && pk.extra.noLamp) }, packBreaks: pk.dogs.some((d) => d.data.breaks) ? makeRng(Math.floor(tNow * 1000) + 3)() < 0.75 : false }, makeRng(pk.dogs.length * 104729 + Math.floor(tNow * 1000)));
  tac.pack = pk; tac.wait = 0.4; fight = null; tacUI = tacUI || tacPanels(); tacUI.log.replaceChildren(); tacUI.wrap.hidden = false;
  say(`${pk.kindName || 'Greymaw'}. ${pk.counter} Roll for initiative.`); if (talk) talk.call('start', { who: 'rafe', every: 0 }); tacTake(); tacOrders(); }
// T3 (sitting 94): a beat's fight on the open rules' turns. The three stand in the formation's places (in a pipe, one behind
// another), the foes where they stand, or in front if they are far; each beat keeps its own end, its joint act and its hooks.
let lastBeatF = null;
function inFight(q) { return (mode === 'fight' && fight && ((fight.swarm && fight.swarm.gobs.includes(q)) || fight.beatFight === q)) || (mode === 'tactic' && tac && tac.units.some((u) => u.dog === q)); }
function beatDown(id) { const F = (fight && fight.unit) ? fight : lastBeatF; const u = F && F.unit(id); return !!(u && u.down); }
function tacBeat(gobs, o) {
  if (!SHEETS) loadSheets(); mode = 'tactic'; const lead = party[0], ids = ['rafe', 'merrick', 'edda'].filter((id) => present(id));
  const [fx, fz] = o.at || [lead.pos.x, lead.pos.z], dir = o.dir || Math.sign(gobs[0].fig.pos.x - fx) || 1, Z = o.axis === 'z', pt = (a, c) => Z ? [fx + c, fz + dir * a] : [fx + dir * a, fz + c], slots = SLOTS[o.form] || SLOTS.file;
  const units = ids.map((id, i) => { const u = partyUnit(id), sl = o.pipe ? [-i * 1.1, 0] : (slots[i] || [-i * 1.4, 0]), [x, z] = pt(Z ? sl[0] * 0.85 : sl[0], Z ? -0.12 * i : sl[1]); if (o.stay) { const f = party[IX[id]]; u.x = f.pos.x; u.z = f.pos.z; } else if (canGo(x, z)) { u.x = x; u.z = z; } return u; });      /* stay: the turns begin where the company stands (W1, W14) */
  gobs.forEach((q, k) => { const u = enemyUnit(q, k, q.data.kindName || 'Goblin', null); u.shieldVal = q.data.shield || 0; if (o.foe) o.foe(u, k); const far = !o.keep && (Math.hypot(q.fig.pos.x - fx, q.fig.pos.z - fz) > 9 || o.place); if (far) { const [x, z] = pt(1.6 + k * (o.pipe ? 1.2 : 0.95), o.pipe ? 0 : (k % 2 ? 0.55 : -0.35)); if (canGo(x, z)) { u.x = x; u.z = z; } } units.push(u); }); for (const u of o.things || []) units.push(u);      /* a thing to keep: W14's frame (new) */
  { const en = units.filter((q) => q.side === 'enemy'), cnt = {}; for (const q of en) cnt[q.name] = (cnt[q.name] || 0) + 1; const k = {}; for (const q of en) if (cnt[q.name] > 1) { k[q.name] = (k[q.name] || 0) + 1; q.name = `${q.name} ${k[q.name]}`; } }
  { const ed = units.find((q) => q.id === 'edda'); if (ed) ed.lamp = !lampGone(); }
  for (const id of ids) { const f = party[IX[id]]; f.busy = true; f.to = null; f.ready = true; } for (const q of gobs) { q.fig.ready = true; q.fig.to = null; }
  const joints = new Set([...(o.joint ? [o.joint.id] : []), ...(o.hang && ids.length === 3 ? ['hang'] : []), ...((story.learned || []).includes('Floor and Roof') ? ['floor'] : []), ...((story.learned || []).includes('The Crab') ? ['crab'] : [])]);
  tac = new Tactics({ units, field: tacField, extra: { pipe: !!o.pipe, between: !!o.between, crabOut: o.joint && o.joint.out, joints: [...joints], oil: false, lampGone: lampGone(), safe: o.safe || null }, packBreaks: gobs.some((q) => q.data.breaks) }, makeRng(Math.floor(tNow * 1000) + 7));
  tac.beat = o; tac.pack = { kind: 'beat', dogs: gobs, spent: false }; tac.wait = 0.4; fight = null; tacUI = tacUI || tacPanels(); tacUI.log.replaceChildren(); tacUI.wrap.hidden = false;
  state.log = []; say(`${o.line} Roll for initiative.`); if (talk) talk.call('start', { who: 'rafe', tag: o.tag, every: 0 }); tacTake(); tacOrders(); return o; }
function tacBeatEnd(e) { const o = tac.beat, T = tac;
  { const h = hdState(); for (const q of T.units) if (q.side === 'party' && IX[q.id] !== undefined) h[q.id] = { hd: q.hd, ex: q.exhaustion || 0 }; hdSave(h); }
  for (const id of ['rafe', 'merrick', 'edda']) { const f = party[IX[id]]; f.busy = false; f.to = null; if (!(f.anim && f.anim.name === 'fall') || e.result === 'won') f.anim = null; }
  for (const u of T.units) if (u.side === 'enemy' && u.dog && u.down && !u.fled && u.fig) u.fig.play('fall', 0.9, true);
  const F = { unit: (id) => T.unit(id) || { down: false }, party: T.units.filter((u) => u.side === 'party'), enemies: T.units.filter((u) => u.side === 'enemy'), form: o.form || form, data: {}, over: e }; F.drains = o.drains; if (o.shim) o.shim(F); lastBeatF = F;
  tacUI.ring.visible = tacUI.reach.visible = false; $('orders').replaceChildren(); mode = 'walk'; state.fights = (state.fights || 0) + 1; state.lastResult = e.result;
  const line = e.result === 'won' ? 'It is over.' : 'The company is down.'; say(line); const li = document.createElement('li'); li.textContent = line; tacUI.log.append(li);
  const t0 = tac; setTimeout(() => { if (tac === t0) { tac = null; if (mode === 'walk') tacUI.wrap.hidden = true; } }, 6000);
  fight = F; o.end(e, F); setTimeout(() => { if (fight === F) fight = null; }, 0); }
function tacPanels() { const wrap = document.createElement('section'); wrap.id = 'tacwrap'; wrap.setAttribute('aria-label', 'The fight'); wrap.style.cssText = 'position:fixed;left:14px;top:14px;width:min(40vw,430px);max-height:62vh;overflow:auto;background:rgba(14,13,12,.78);color:#e8e1cf;font:13px/1.35 Georgia,serif;padding:10px 12px;border-left:3px solid #8a2b20';
  const order = document.createElement('p'); order.style.cssText = 'margin:0 0 6px;font-size:14px'; const log = document.createElement('ol'); log.style.cssText = 'margin:0;padding-left:18px'; wrap.append(order, log); document.body.append(wrap);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64), new THREE.MeshBasicMaterial({ color: 0xd8c99a, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.visible = false; root.add(ring);
  const reach = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 48), new THREE.MeshBasicMaterial({ color: 0xa33a2c, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })); reach.rotation.x = -Math.PI / 2; reach.visible = false; root.add(reach);
  return { wrap, order, log, ring, reach }; }
function tacFig(u) { return u.side === 'party' && IX[u.id] !== undefined ? party[IX[u.id]] : u.fig; }      /* W14's frame carries its own stand-in */
// the weight of a blow (O46): the wind-up, the strike, the stop and the recoil timed to the weapon; the struck thrown back by its weight
let shake = 0;
function blowPlay(a, b, e) { a.face = Math.sign(b.pos.x - a.pos.x) || a.face; a.yawTo = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); b.yawTo = Math.atan2(a.pos.x - b.pos.x, a.pos.z - b.pos.z); const B = e.blow;
  if (!B) { a.play('attack', 0.55); if (e.hit) setTimeout(() => hurtOf(b, e, null, a), 220); if (tac) tac.lastLand = 0.22; return 0.9; }
  const T = B.wind + B.strike + B.stop + B.recoil; a.play('attack', T, false, [B.wind, B.strike, B.stop, B.recoil]); if (tac) tac.lastLand = B.wind + B.strike;
  if (e.hit) setTimeout(() => hurtOf(b, e, B, a), (B.wind + B.strike) * 1000); return Math.max(0.9, T + 0.3); }
function hurtOf(b, e, B, a) { if (b.anim && b.anim.name === 'fall') return; const amt = (B ? B.stagger : 0.22) * (e.crit ? 1.5 : 1), dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, L = Math.hypot(dx, dz) || 1;
  b.play('hurt', 0.38 + (B ? Math.min(0.4, B.kg * 0.07) : 0.12)); b.knock = { x: dx / L * amt, z: dz / L * amt, t: 0, dur: 0.2 + amt * 0.6 }; if (B && B.shake) shake = Math.max(shake, 0.1 + Math.min(0.18, B.kg * 0.025)); }
// the fight's sounds: the swing's air by the weapon's weight, the hit (on a shield, iron and wood), the beasts by their entries, a body
// falling, and in the fen the herons' scream when anything is dying (bestiary). The workings: a breath drawn and given up, no words.
function sndTac(e) { if (!snd.on || !tac) return; const u = (id) => tac.unit(id), kind = tac.pack && tac.pack.kind;
  if (e.t === 'attack') { const A = u(e.from), T = u(e.to), a = A && tacFig(A), b = T && tacFig(T); if (!a || !b) return; const B = e.blow, nm = String(e.name || '').toLowerCase(), ranged = !!(B && B.strike === 0.06), wind = B ? B.wind : 0.1, land = B ? B.wind + B.strike : 0.22, beastSide = A.side === 'enemy' && kind && !/ork|goblin/.test(kind);
    setTimeout(() => { if (!snd.on) return; if (ranged) snd.play(/sling/.test(nm) ? sSling : sBow, a.pos.x, a.pos.z, 12); else if (beastSide) snd.play(sBeast, a.pos.x, a.pos.z, 12, kind, 'attack'); else { snd.play(sSwing, a.pos.x, a.pos.z, 10, B); if (A.side === 'enemy' && kind) snd.play(sBeast, a.pos.x, a.pos.z, 12, kind, 'attack'); } }, Math.max(0, (ranged && /sling/.test(nm) ? wind - 0.5 : wind - 0.05)) * 1000);
    setTimeout(() => { if (!snd.on) return; snd.play(sImpact, b.pos.x, b.pos.z, 11, { kg: B ? B.kg : 1, shield: !!(T.shield && !T.shieldBroken), crit: !!e.crit, miss: !e.hit }); if (e.hit && T.side === 'enemy' && kind) snd.play(sBeast, b.pos.x, b.pos.z, 12, kind, 'hurt'); }, land * 1000); }
  else if (e.t === 'down') { const T = u(e.id), b = T && tacFig(T); if (!b) return; setTimeout(() => { if (snd.on) snd.play(sBody, b.pos.x, b.pos.z, 10); }, 450);
    if (COUNTRY === 'fen' && herons.some((h) => h.visible)) { const h = herons.find((q) => q.visible); setTimeout(() => { if (snd.on) snd.play(sBeast, h.position ? h.position.x : b.pos.x + 30, h.position ? h.position.z : b.pos.z, 40, 'heron'); }, 900); } }
  else if (e.t === 'work') { const U = u(e.id || e.from), f = U && tacFig(U); if (f) snd.play(sWorking, f.pos.x, f.pos.z, 10); }
  else if (e.t === 'flee' && kind === 'crawler' && (e.oiled || /cries out/.test(e.text || ''))) { const T = u(e.id), b = T && tacFig(T); if (b) snd.play(sBeast, b.pos.x, b.pos.z, 25, 'crawler', 'cry'); } }
function tacTake() { if (!tac) return; for (const e of tac.events.splice(0)) { sndTac(e);
    if (e.t === 'roll' || e.t === 'attack' || e.t === 'say' || e.t === 'down' || e.t === 'flee' || e.t === 'shared') { const li = document.createElement('li'); li.textContent = e.text; if (e.t === 'attack' && e.hit) li.style.color = '#f0d9a8'; tacUI.log.append(li); while (tacUI.log.children.length > 14) tacUI.log.firstChild.remove(); tacUI.wrap.scrollTop = 1e6; }
    if (e.t === 'attack' && tac.beat && tac.beat.onHit) tac.beat.onHit(e);
    if (e.t === 'attack' && e.hit && e.to === 'merrick' && story.run && story.run.id === 'W15') w15Hit();
    if (e.t === 'joint') { const li = document.createElement('li'); li.textContent = e.text; li.style.color = '#cfe0a8'; tacUI.log.append(li); say(e.text); if (tac.beat && tac.beat.onJoint) tac.beat.onJoint(e); }
    if (e.t === 'attack') { const a = tacFig(tac.unit(e.from)), b = tacFig(tac.unit(e.to)); let w = 0.9; if (a && b) w = blowPlay(a, b, e); say(e.text); tac.wait = Math.max(tac.wait, w); }
    else if (e.t === 'push') { const f = tacFig(tac.unit(e.id)); if (f) { f.pushWait = tNow + 2; setTimeout(() => { f.pos.x = e.to[0]; f.pos.z = e.to[1]; f.to = null; f.knock = { x: e.at[0] - e.to[0], z: e.at[1] - e.to[1], t: 0, dur: 0.28, slide: true }; f.pushWait = 0; }, (tac.lastLand || 0.25) * 1000 + 20); } }
    else if (e.t === 'down') { const f = tacFig(tac.unit(e.id)); if (f) f.play('fall', 0.9, true); }
    if (e.t === 'roll' && e.kind === 'death' && /back, with 1/.test(e.text)) { const f = tacFig(tac.unit(e.from)); if (f) f.anim = null; }
    else if (e.t === 'lime') { if (tac.pack.kind === 'crawler' && gal && gal.cart && !state.lime) gal.cart.sacks.visible = false; say(e.text); const li = document.createElement('li'); li.textContent = e.text; tacUI.log.append(li); }
    else if (e.t === 'lamp_gone') { say(e.text); if (story.run && story.run.id === 'W15') story.run.lampGone = true; }
    else if (e.t === 'flee' && ['crawler', 'clapperhang', 'fluecowl', 'slabfleece'].includes(tac.pack.kind)) { const u = tac.unit(e.id), f = tacFig(u); if (u.dog) u.dog.fled = true; if (f) { f.ready = false; f.anim = null; } if (tac.pack.kind === 'crawler') { tac.pack.state = 'home'; tac.pack.t = 0; } if (tac.pack.kind === 'slabfleece' && f && tac.pack.home) f.to = new THREE.Vector3(tac.pack.home[0], 0, tac.pack.home[1]); say(e.text); }
    else if (e.t === 'flee') { const u = tac.unit(e.id), f = tacFig(u); if (u.dog) u.dog.fled = true; if (f) { const ax = f.pos.x - party[0].pos.x || 1, az = f.pos.z - party[0].pos.z, L = Math.hypot(ax, az) || 1; u.runTo = [f.pos.x + ax / L * 40, f.pos.z + az / L * 40]; f.ready = false; } say(e.text); }
    else if (e.t === 'turn') { const u = tac.unit(e.id); tac.wait = Math.max(tac.wait, u.side === 'enemy' ? 0.5 : 0); }
    else if (e.t === 'end') tacEnd(e);
    else if (e.t === 'say') say(e.text); }
  tacOrders(); }
function tacOrders() { if (!tac || !tacUI) return; const box = $('orders'); box.replaceChildren(); const u = tac.current();
  tacUI.order.innerHTML = `Round ${tac.round + 1}. ` + tac.order.map((id) => { const v = tac.unit(id); return `<span style="${v === u ? 'color:#f0d9a8;text-decoration:underline' : v.down ? 'opacity:.4;text-decoration:line-through' : ''}">${v.name}${v.thing ? '' : ' ' + v.init} (${v.hp}/${v.max})</span>`; }).join(' · ');
  if (tac.over || !u || u.side !== 'party') return;
  const h = document.createElement('p'); h.textContent = `${u.name}: ${u.moveLeft.toFixed(1)} m to move · action ${u.actionUsed && !u.attacksLeft ? 'spent' : 'ready'} · bonus ${u.bonusUsed ? 'spent' : 'ready'} · reaction ${u.reactionUsed ? 'spent' : 'ready'}`; box.append(h);
  const btn = (label, fn, title) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (title) b.title = title; b.onclick = () => { fn(); tacTake(); }; box.append(b); };
  const canAct = !u.actionUsed || u.attacksLeft > 0, foes = tac.foes(u);
  h.textContent += ` · hit dice ${u.hd}/${u.hdMax}${u.exhaustion ? ` · exhaustion ${u.exhaustion}` : ''}`;
  for (const w of u.workings || []) {
    if (w === 'The hush' && !u.actionUsed) for (const t of foes) if (t.beast && tac.dist(u, t) <= 6.05) btn(`The hush → ${t.name}`, () => tac.work(u.id, w, t.id), workingText(w));
    if (w === 'Staunch' && !u.actionUsed) for (const q of tac.units) if (q.side === 'party' && q.dying && tac.dist(u, q) <= 1.55) btn(`Staunch → ${q.name}`, () => tac.work(u.id, w, q.id), workingText(w));
    if (w === 'The steady hand' && !u.bonusUsed) for (const q of tac.units) if (q.side === 'party' && !q.thing && q !== u && !q.down && !q.dying && tac.dist(u, q) <= 1.55) btn(`The steady hand → ${q.name} (bonus)`, () => tac.work(u.id, w, q.id), workingText(w));
    if (w === 'The footing' && !u.bonusUsed) btn('The footing (bonus)', () => tac.work(u.id, w), workingText(w));
    if (w === 'The ward' && !u.actionUsed && tacField.doorAt(u.x, u.z) && (state.salt || 0) > 0) btn('The ward (salt across the doorway)', () => tac.work(u.id, w), workingText(w));
    if (w === 'Cold light' && !u.actionUsed && !u.holding) btn('Cold light', () => tac.work(u.id, w), workingText(w)); }
  if (u.holding) btn(`Let the ${u.holding.toLowerCase()} go`, () => tac.letGo(u.id));
  if (!u.bonusUsed && !u.uses.mark && (u.chain || []).includes('start')) for (const t of foes) if (tac.dist(u, t) <= 18) btn(`Call the mark → ${t.name} (bonus, once a fight)`, () => tac.act(u.id, 'mark', t.id), 'The foe lies open to the company until his next turn: those with a follow-up skill strike it with their edge, once a turn each (O49).');
  { const off = u.attacks.find((a) => a.offhand); if (off && !u.bonusUsed && u.attackedLight) for (const t of foes) if (tac.canHit(u, t, off)) btn(`${off.name.split(' (')[0]} → ${t.name} (bonus)`, () => tac.act(u.id, 'offhand', t.id), 'Two-weapon fighting: a blow with the light weapon in the left hand.'); }
  for (const id of tac.sharing()) if (id !== u.id) btn(`Act with ${tac.unit(id).name}`, () => tac.select(id), 'They share this turn: act with either, in any order, and come back.');
  if (!u.bonusUsed && u.frenzy && u.rage && u.rage.on) for (const t of foes) if (tac.canHit(u, t, u.attacks[0])) btn(`Past caring → ${t.name} (bonus)`, () => tac.act(u.id, 'frenzy', t.id), 'Frenzy: one more blow as a bonus action; when the anger goes, a level of exhaustion.');
  if (!u.actionUsed && u.grappler) for (const t of foes) if (tac.dist(u, t) <= 1.55 && t.grappledBy !== u.id) btn(`The close hold → ${t.name}`, () => tac.act(u.id, 'grapple', t.id), 'A Grapple: Athletics against its Athletics or Acrobatics. Held, it cannot move; his blows at it have advantage.');
  if (!u.actionUsed) { const J = tac.extra.joints || [];      // the joint acts this fight allows (the beat's own, and those the story has taught)
    if (J.includes('floor') && u.id === 'rafe') for (const t of foes) if (tac.canHit(u, t, u.attacks[0])) btn(`Floor and Roof → ${t.name}`, () => tac.act(u.id, 'floor', t.id), 'Rafe flat with the point, Edda over his back with the cudgel (her reaction): both with advantage. She must be at his back.');
    if (J.includes('crab') && (u.id === 'rafe' || u.id === 'merrick')) btn('The Crab', () => tac.act(u.id, 'crab'), 'Back to back with the other (his reaction): each strikes what is on his own side, and neither is caught between until this one acts again.');
    if (J.includes('hang') && u.id === 'rafe') for (const t of foes) if (t.shieldVal && !t.shieldLow && tac.canHit(u, t, u.attacks[0])) btn(`The Hang → ${t.name}`, () => tac.act(u.id, 'hang', t.id), 'Rafe on the shield rim; the bill and the maul come in with advantage (their reactions) while the shield is down.'); }
  if (!u.actionUsed) for (const t of foes) {      // the bestiary's counters, where a kind fears them
    if ((t.fears || []).includes('lime') && (state.lime || 0) > 0 && tac.dist(u, t) <= 4.55) btn(`Throw lime → ${t.name}`, () => tac.act(u.id, 'lime', t.id), `Split a sack across it (${state.lime} carried). It burns the thrower too: the next blow is at disadvantage.`);
    if (u.lamp && !tac.extra.lampGone && (t.fears || []).includes('light') && tac.dist(u, t) <= 6.05) btn(`The lamp at it → ${t.name}`, () => tac.act(u.id, 'light', t.id), 'Hold the light toward it. It will not come at a flame: two of its turns lost.');
    if (u.lamp && tac.extra.oil && !tac.extra.lampGone && t.limed && tac.dist(u, t) <= 3.05) btn(`Lamp oil and fire → ${t.name}`, () => tac.act(u.id, 'oil', t.id), 'Break the lamp over it and strike fire. The lamp is gone after.'); }
  if (canAct) for (const a of u.attacks) for (const t of foes) if (tac.canHit(u, t, a) && (a.id !== 'stake' || tac.extra.pipe)) btn(`${a.name.split(' (')[0]} → ${t.name} (${tac.dist(u, t).toFixed(1)} m)`, () => tac.act(u.id, 'attack', t.id, { attack: a.id }), `d20 ${sgn(a.atk)} against AC ${t.ac}; ${a.dmg[0]}d${a.dmg[1]}${a.dmg[2] ? sgn(a.dmg[2]) : ''}`);
  if (canAct && u.recklessOk) for (const t of foes) if (tac.canHit(u, t, u.attacks[0])) btn(`The heavy blow → ${t.name}`, () => tac.act(u.id, 'attack', t.id, { attack: u.attacks[0].id, reckless: true }), 'Reckless Attack: advantage on her blows this turn; blows at her have advantage until her next turn.');
  if (!u.actionUsed) { for (const t of foes) { const s = STONE(u); if (tac.canHit(u, t, s) && tac.dist(u, t) > 1.6) btn(`Throw a stone → ${t.name} (${tac.dist(u, t).toFixed(1)} m)`, () => tac.act(u.id, 'throw', t.id), `An improvised weapon: d20 ${sgn(s.atk)}, 1d4${sgn(s.dmg[2])}; 6/18 m. From higher ground: advantage.`); }
    if (u.own.includes('count')) for (const t of foes) if (tac.dist(u, t) <= 1.55) btn(`Count → ${t.name}`, () => tac.act(u.id, 'help', t.id), 'The Help action: the next blow at it has advantage.');
    if (u.own.includes('guard')) btn('Guard', () => tac.act(u.id, 'guard'), 'The Protection style: one blow at someone beside him is made at disadvantage, his reaction.');
    if (u.own.includes('hook')) for (const t of foes) if (tac.dist(u, t) <= 3.05) btn(`Hook → ${t.name}`, () => tac.act(u.id, 'shove', t.id), 'A Shove with the bill: Athletics against its Athletics or Acrobatics; it goes down prone.');
    if (u.own.includes('set') && !tac.extra.pipe) btn('Set the stake', () => tac.act(u.id, 'set'), 'A Readied attack: the first thing to come into her reach runs onto the stake.');
    btn('Dash', () => tac.act(u.id, 'dash')); btn('Disengage', () => tac.act(u.id, 'disengage')); btn('Dodge', () => tac.act(u.id, 'dodge')); }
  if (!u.actionUsed) for (const q of tac.units) if (q.side === 'party' && q.dying && tac.dist(u, q) <= 1.55) btn(`Stabilise ${q.name}`, () => tac.act(u.id, 'stabilize', q.id), 'Wisdom (Medicine) against 10: stops the dying.');
  if (!u.bonusUsed && u.secondWind && !u.uses.secondWind && u.hp < u.max) btn('Get your breath (bonus)', () => tac.act(u.id, 'second-wind'));
  if (!u.bonusUsed && u.rage && !u.rage.on && u.rage.left > 0) btn('Put your back into it (bonus)', () => tac.act(u.id, 'rage'));
  if (u.surge && !u.uses.surge && u.actionUsed && !u.attacksLeft) btn('The second effort', () => tac.act(u.id, 'surge'));
  btn('End turn', () => tac.endTurn(u.id)); }
function treeDueCheck() { if (state.treeDue && mode === 'walk' && $('card') && $('card').hidden && TREE) { if (['rafe', 'merrick', 'edda'].some((id) => treePending(id).length)) treePanel(); else state.treeDue = false; } }
function tacStep(dt) { treeDueCheck(); if (mode !== 'tactic' || !tac) return; tac.wait = Math.max(0, (tac.wait || 0) - dt);
  for (const u of tac.units) { const f = tacFig(u); if (!f) continue; if (u.runTo) { f.to = new THREE.Vector3(u.runTo[0], 0, u.runTo[1]); f.update(dt, 5); continue; } if (u.down) { f.update(dt); continue; }
    if (f.pushWait > tNow) { f.to = null; if (u.side === 'enemy') f.update(dt, 4.5); continue; }      // a push waits for its blow to land
    if (Math.hypot(f.pos.x - u.x, f.pos.z - u.z) > 0.08) { f.to = new THREE.Vector3(u.x, 0, u.z); f.busy = u.side === 'party'; } else f.to = null; if (u.side === 'enemy') f.update(dt, 4.5); f.ready = true; }
  const u = tac.current(), f = u && tacFig(u);
  if (u && f && !tac.over) { tacUI.ring.visible = u.side === 'party'; tacUI.ring.scale.set(Math.max(0.1, u.moveLeft), Math.max(0.1, u.moveLeft), 1); tacUI.ring.position.set(u.x, height(u.x, u.z) + 0.08, u.z);
    const r = tac.reachOf(u); tacUI.reach.visible = true; tacUI.reach.scale.set(r, r, 1); tacUI.reach.position.set(u.x, height(u.x, u.z) + 0.1, u.z); }
  const moving = tac.units.some((q) => { const g = tacFig(q); return g && !q.down && !q.runTo && Math.hypot(g.pos.x - q.x, g.pos.z - q.z) > 0.3; });
  if (u && u.side === 'enemy' && !tac.over && !moving && tac.wait <= 0) { tac.ai(u); if (!tac.over) tac.endTurn(u.id); tacTake(); } }
function tacMoveTo(x, z) { if (!tac || tac.over) return false; const u = tac.current(); if (!u || u.side !== 'party') return false; const ok = tac.move(u.id, x, z); tacTake(); return ok; }
function tacEnd(e) { gearAfterFight(tac); if (tac.beat) { tacBeatEnd(e); return; } const pk = tac.pack; { const o = hdState(); for (const q of tac.units) if (q.side === 'party') o[q.id] = { hd: q.hd, ex: q.exhaustion || 0 }; hdSave(o); } pk.spent = true; for (const u of tac.units) { if (u.side === 'enemy' && u.dog) { if (u.down && !u.fled) u.dog.down = true; } }
  for (const id of ['rafe', 'merrick', 'edda']) { const f = party[IX[id]]; f.busy = false; f.ready = false; f.to = null; if (!(f.anim && f.anim.name === 'fall')) f.anim = null; }
  let line; if (e.result === 'won') { const got = levels ? levels.award(levels.worth(pk.dogs.map((d) => d.data.challenge)), tac.units.filter((q) => q.side === 'party').map((q) => q.id)) : null; state.lastTally = got;
    line = `It is over. ${e.costs.join(' ')}${got ? ` Worth ${got.total}, ${got.each} each.` : ''}${got && got.ups.length ? ' ' + got.ups.map((q) => `${NAMES[q.id]} is level ${q.level}.`).join(' ') : ''}`; if (talk) talk.call('won', { every: 0 }); }
  else { line = 'The company is down. They come to where they fell.'; for (const f of party) f.anim = null; }
  say(line); const li = document.createElement('li'); li.textContent = line; tacUI.log.append(li); state.fights = (state.fights || 0) + 1; state.lastResult = e.result;
  tacUI.ring.visible = tacUI.reach.visible = false; $('orders').replaceChildren(); mode = 'walk'; const t0 = tac; setTimeout(() => { if (tac === t0) { tac = null; if (mode === 'walk') tacUI.wrap.hidden = true; } }, 6000); }
// the three's sheets (P): abilities, saves, skills, Armour Class, hit points, speed, attacks and what each walk gives
async function sheetsPanel() { await loadSheets(); let el = $('sheets'); if (el) { el.hidden = !el.hidden; return; }
  el = document.createElement('section'); el.id = 'sheets'; el.setAttribute('aria-label', 'Character sheets'); el.style.cssText = 'position:fixed;inset:4vh 4vw;overflow:auto;background:linear-gradient(#d9d2bf,#cfc7b2);color:#1d1a16;font:14px/1.4 Georgia,serif;padding:18px 22px;border-left:4px solid #8a2b20;z-index:20;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px';
  const AB = ['str', 'dex', 'con', 'int', 'wis', 'cha'], NAMESA = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
  for (const id of ['rafe', 'merrick', 'edda']) { const s = SHEETS[id], u = partyUnit(id), lv = u.level, prof = u.prof, col = document.createElement('div');
    col.innerHTML = `<h2 style="margin:0;font-weight:normal;font-size:24px">${s.name}</h2><p style="margin:2px 0 8px;font-style:italic">${s.way}, level ${lv}. Proficiency ${sgn(prof)}.</p>
      <table style="border-collapse:collapse;width:100%;margin-bottom:8px">${AB.map((k) => `<tr><td>${NAMESA[k]}</td><td style="text-align:right">${s.abilities[k]}</td><td style="text-align:right;width:3em">${sgn(amod(s.abilities[k]))}</td><td style="text-align:right;width:6em;font-size:12px">save ${sgn(amod(s.abilities[k]) + (s.saves.includes(k) ? prof : 0))}${s.saves.includes(k) ? ' •' : ''}</td></tr>`).join('')}</table>
      <p style="margin:0">Armour Class ${u.ac} (${u.acText || s.armour}). Hit points ${u.max}. Hit dice ${lv}${s.hit_die}. Speed ${u.speed} m${u.speed === 9 ? ' (30 feet)' : ''}. Initiative ${sgn(amod(s.abilities.dex))}.${u.gear ? ` Carrying ${u.gear.carried.toFixed(1)} of ${u.gear.capacity.toFixed(1)} kg${u.gear.stealthDis ? '; Stealth at disadvantage in this armour' : ''}. I opens the gear.` : ''}</p>
      <p style="margin:6px 0 0"><b>Skills</b>: ${Object.entries(s.skills).map(([k, a]) => `${k} ${sgn(amod(s.abilities[a]) + prof)}`).join(', ')}.</p>
      <p style="margin:6px 0 0"><b>Attacks</b>: ${u.attacks.map((a) => `${a.name}, ${sgn(a.atk)} to hit${a.why ? ` (${a.why}${a.archery ? ', a steady draw +2' : ''})` : ''}, ${a.dmg[0]}d${a.dmg[1]}${a.dmg[2] ? sgn(a.dmg[2]) : ''} ${a.type}${a.dueling ? ' (one hand on the hilt +2)' : ''}, ${a.kind === 'melee' ? `reach ${a.reach} m` : `range ${a.range[0].toFixed(0)}/${a.range[1].toFixed(0)} m`}${a.props ? `; ${a.props}` : ''}`).join('; ')}; a thrown stone, ${sgn(amod(s.abilities.str))} to hit, 1d4${sgn(amod(s.abilities.str))}, 6/18 m.</p>
      <ul style="margin:6px 0 0;padding-left:18px">${s.features.map((x) => `<li>${x}</li>`).join('')}</ul>
      <p style="margin:6px 0 0"><b>Workings</b> (O45: learned at levels 1 and 3, two at most; each costs warmth, paid in hit dice). Hit dice ${u.hd} of ${u.hdMax}${u.exhaustion ? `, exhaustion ${u.exhaustion}` : ''}.</p><ul style="margin:4px 0 0;padding-left:18px">${(u.workings || []).map((w) => `<li>${workingText(w)}</li>`).join('') || '<li>None yet.</li>'}</ul>
      ${s.differs !== 'none' ? `<p style="margin:6px 0 0;font-size:12px;font-style:italic">Waiting on the owner: ${s.differs}</p>` : ''}`; el.append(col); }
  const note = document.createElement('p'); note.style.cssText = 'grid-column:1/-1;margin:0;font-size:12px'; note.textContent = 'On the open rules (SRD 5.1, CC BY 4.0). High ground (new, O44): a ranged attack from 2 m or more above has advantage; one made 2 m or more up has disadvantage. K opens the tree of skills. P closes this.'; el.append(note); document.body.append(el); }
function startFight(pk) {
  if (tacOk(pk)) { tacStart(pk); return; }      // O44: the open rules' turns on the open field
  mode = 'fight'; state.fightAt = pk.place; const lead = party[0];
  for (const f of party) { f.to = null; f.ready = true; }
  pk.dogs.forEach((d, i) => { const f = d.fig, side = f.pos.x >= lead.pos.x ? 1 : -1; f.to = new THREE.Vector3(lead.pos.x + side * ((pk.kind === 'troll' || pk.kind === 'ogre' || pk.kind === 'gravenback' ? 3.2 : 2.2) + (i % 2) * 0.9), 0, lead.pos.z + (i - 1.5) * 0.7); f.ready = true; });
  const P = slice.party.filter((u) => present(u.id)).map((u) => { const g = levels ? levels.grown(u.id) : { hp: 0, atk: 0 }; return { ...u, hp: u.hp + g.hp, atk: u.atk + g.atk, gains: levels ? levels.gains(u.id) : [] }; });
  fight = new Fight({ ...slice, party: P, joint: P.length === 3 ? slice.joint : null, enemies: pk.dogs.map((d) => d.data), lime: state.lime || 0, sides: pk.sides || null, tell: `${pk.kindName || 'Greymaw'}. ${pk.counter}`, finds: '', form: 'file', passage: false, deaf: !!(wx && wx.deaf), blind: !!(wx && wx.blind), ...(pk.extra || {}) }, makeRng(pk.dogs.length * 104729 + Math.floor(tNow * 1000)));
  fight.pack = pk; state.log = []; say(`${pk.kindName || 'Greymaw'}. ${pk.counter}`); if (talk) talk.call('start', { who: 'rafe', every: 0 }); drawOrders();
}
function drawOrders() {
  const box = $('orders'); box.replaceChildren(); if (!fight || fight.over || !fight.waiting) return;
  const u = fight.unit(fight.waiting), h = document.createElement('p'); h.textContent = `${u.name}: ${u.hp} of ${u.max}`; box.append(h);
  for (const o of fight.options(fight.waiting)) { if (o.why || !o.targets.length || (o.form && !fight.den)) continue; const b = document.createElement('button'); b.type = 'button'; b.textContent = o.name; b.title = o.says || ''; b.onclick = () => order(o.id, o.targets[0]); box.append(b); }
}
function order(act, target) { if (!fight || !fight.waiting) return; fight.act(fight.waiting, act, target); take(); drawOrders(); }
function take() {
  for (const e of fight.events.splice(0)) { let line = null; if ((fight.den || fight.beatFight || fight.swarm) && talk) voiceFor(talk, fight, e);
    if (e.t === 'say' && /splits/.test(e.text || '') && den.orks[e.id]) den.orks[e.id].setKind('ork-bare');
    if (e.t === 'attack' && e.act === 'charge') { const a = figOf(e.from), b = figOf(e.to); if (a && b && b !== party[0]) { const away = Math.sign(b.pos.x - party[0].pos.x) || -1; a.pos.x = b.pos.x + away * 1.5; a.pos.z = b.pos.z + 0.2; a.to = null; a.update(0); } }      // a charge from behind comes round to the rear rank
    if (e.t === 'attack' && e.hit && fight.swarm && fight.swarm.why === 'w12') w12Hit(e.to);
    if (e.t === 'joint' && fight.swarm && fight.swarm.why === 'w12' && story.run) story.run.floorUsed = true;
    if (e.t === 'attack' && e.hit && e.to === 'merrick' && story.run && story.run.id === 'W15') w15Hit();
    if (e.t === 'lamp_gone' && story.run && story.run.id === 'W15') story.run.lampGone = true;
    if (e.t === 'attack') { const a = figOf(e.from), b = figOf(e.to); if (a && b) { a.face = Math.sign(b.pos.x - a.pos.x) || a.face; a.play('attack', 0.55); if (e.hit) setTimeout(() => { if (!(b.anim && b.anim.name === 'fall')) b.play('hurt', 0.5); }, 220); }
      line = `${fight.unit(e.from).name}, ${e.name}, at ${fight.unit(e.to).name}: ${e.total} against ${e.ac}, ${e.hit ? 'a hit for ' + e.dmg : 'a miss'}.`;
      if (talk && !fight.den && !fight.beatFight && !fight.swarm && fight.unit(e.to).side === 'party' && e.hit) talk.call(fight.unit(e.to).hp < fight.unit(e.to).max / 2 ? 'badly_hurt' : 'hit_taken', { who: e.to, every: 6 }); }
    else if (e.t === 'down') { const f = figOf(e.id); if (f) f.play('fall', 0.9, true); line = `${fight.unit(e.id).name} is down.`; if (talk && !fight.den && !fight.beatFight && !fight.swarm) talk.call(fight.unit(e.id).side === 'party' ? 'ally_down' : 'enemy_down', { every: 2, ...(fight.unit(e.id).side === 'party' ? { not: e.id } : {}) }); }
    else if (e.t === 'lime') { state.lime = e.left; line = e.text; if (fight.pack.kind === 'crawler' && gal.cart && !state.lime) gal.cart.sacks.visible = false; }
    else if (e.t === 'flee' && (fight.pack.kind === 'clapperhang' || fight.pack.kind === 'slabfleece')) { line = fight.pack.kind === 'clapperhang' ? 'It goes back up the rope to its bell.' : 'The old ram breaks off and goes back to the flock.'; fight.pack.dogs[0].fled = true; }
    else if (e.t === 'flee' && fight.pack.kind === 'fluecowl') { line = 'It lets go and goes up the flue, fast.'; fight.pack.dogs[0].fled = true; }
    else if (e.t === 'flee' && fight.pack.kind === 'ogre') { line = e.text; const d = fight.pack.dogs[0]; d.fled = true; fight.pack.state = 'home'; d.fig.ready = false; d.fig.anim = null; }
    else if (e.t === 'flee' && fight.pack.kind === 'crawler') { line = e.text; const d = fight.pack.dogs[0]; d.fled = true; fight.pack.state = 'home'; fight.pack.t = 0; d.fig.ready = false; d.fig.anim = null; }
    else if (e.t === 'flee') { line = e.text; for (const d of fight.pack.dogs) if (d.data.id === e.id) { d.fled = true; const f = d.fig, ax = f.pos.x - party[0].pos.x || 1, az = f.pos.z - party[0].pos.z; const L = Math.hypot(ax, az) || 1; f.to = new THREE.Vector3(f.pos.x + ax / L * 40, 0, f.pos.z + az / L * 40); f.ready = false; } }
    else if (e.t === 'end' && fight.swarm) { mode = 'walk'; $('orders').replaceChildren(); line = e.result === 'won' ? 'It is over.' : 'The company is down.'; swarmEnd(e); state.fights = (state.fights || 0) + 1; state.lastResult = e.result; setTimeout(() => { fight = null; }, 0); }
    else if (e.t === 'end' && fight.beatFight) { mode = 'walk'; $('orders').replaceChildren(); line = e.result === 'won' ? 'It is over.' : 'The company is down.'; beatEnd(e); state.fights = (state.fights || 0) + 1; state.lastResult = e.result; setTimeout(() => { fight = null; }, 0); }
    else if (e.t === 'end' && fight.den) { mode = 'walk'; $('orders').replaceChildren(); line = e.result === 'won' ? 'The gap is open.' : 'The company is down.'; denEnd(e); state.fights = (state.fights || 0) + 1; state.lastResult = e.result; setTimeout(() => { fight = null; }, 0); }
    else if (e.t === 'end') { mode = 'walk'; $('orders').replaceChildren(); for (const f of party) f.ready = false; const pk = fight.pack; pk.spent = true;
      for (const d of pk.dogs) if (fight.unit(d.data.id).down && !d.fled) d.down = true;
      if (e.result === 'won') { const got = levels ? levels.award(levels.worth(pk.dogs.map((d) => d.data.challenge)), fight.party.map((u) => u.id)) : null;
        line = `It is over. ${e.costs.join(' ')}${got ? ` Worth ${got.total}, ${got.each} each.` : ''}${got && got.ups.length ? ' ' + got.ups.map((u) => `${NAMES[u.id]} is level ${u.level}${u.own ? ': ' + u.own.name : ''}.`).join(' ') : ''}`; state.lastTally = got; if (talk) talk.call('won', { every: 0 }); }
      else { line = 'The company is down. They come to where they fell, at the cold end of the night.'; for (const f of party) { f.anim = null; } }
      state.fights = (state.fights || 0) + 1; state.lastResult = e.result; setTimeout(() => { fight = null; }, 0); }
    else if (e.text && !e.quiet && e.t !== 'tell') line = e.text;
    if (line) { state.log.push(line); say(line); } }
}
function fightStep(dt) {
  if (mode !== 'fight' || !fight) return; const was = fight.waiting; fight.tick(dt); take(); if (fight && fight.waiting !== was) drawOrders();
  if (fight && fight.beatFight) beatLayout(dt);
  else if (fight && fight.swarm) swarmLayout(dt);
  else if (fight && fight.den) { denLayout(); for (const f of Object.values(den.orks)) f.update(dt, 2.6); }
  else for (const d of fight ? fight.pack.dogs : []) { d.fig.update(dt, 3.4); if (!d.fig.to && !d.down && !d.fled) d.fig.face = Math.sign(party[0].pos.x - d.fig.pos.x) || d.fig.face; }      // standing, it faces the company
}

function step(dt) {
  if (!state.ready) return; tNow += dt;
  const lead = party[0]; let dx = 0, dz = 0;
  if (keys.arrowleft || keys.a) dx -= 1; if (keys.arrowright || keys.d) dx += 1; if (keys.arrowup || keys.w) dz -= 1; if (keys.arrowdown || keys.s) dz += 1;
  if (mode === 'fight') { dx = dz = 0; lead.to = null; }
  if (mode === 'tactic') { dx = dz = 0; }
  if (mode === 'rope' || mode === 'scene') { dx = dz = 0; lead.to = null; }
  if (dx || dz) { route = null; const L = Math.hypot(dx, dz), nx = lead.pos.x + dx / L * 0.8, nz = lead.pos.z + dz / L * 0.8; if (canGo(nx, nz)) lead.to = new THREE.Vector3(nx, 0, nz); else if (canGo(nx, lead.pos.z)) lead.to = new THREE.Vector3(nx, 0, lead.pos.z); else if (canGo(lead.pos.x, nz)) lead.to = new THREE.Vector3(lead.pos.x, 0, nz); else lead.to = null; }
  if (route && !lead.to && mode === 'walk') { while (route.pts[route.i] && route.i < route.pts.length - 1 && clearance(route.pts[route.i][0], route.pts[route.i][1]) < 0.3) route.i++;      // a route point under a wall is passed over
    const p = route.pts[route.i++]; if (p) lead.to = new THREE.Vector3(p[0], 0, p[1]); else { state.routeDone = route.id; route = null; } }
  const w = nearWay(lead.pos.x, lead.pos.z), on = w.d <= (w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2) + 0.4;
  const foot = weatherLook(dt); soundStep(dt); const deep = siteFloor(lead.pos.x, lead.pos.z) === null && !(bank && bank.cur === 1) && !(under && under.cur === 1) && height(lead.pos.x, lead.pos.z) < waterY0(lead.pos.x, lead.pos.z) - 0.05; state.wading = deep;
  const sp = 2.3 * (deep ? WADE_PACE : on ? 1 : OFF_ROAD) * ((keys.shift || state.run) && !journey ? (deep ? 1 : RUN) : 1) * foot;      /* a journey goes at a walk (sitting 132) */ state.onWay = on ? w.kind : null;
  const before = lead.dist; lead.update(dt, sp); state.walked += lead.dist - before;
  if (lead.to && !(site && site.cur > 0) && !(bank && bank.cur === 1) && !(under && under.cur === 1) && height(lead.pos.x + Math.sign(lead.to.x - lead.pos.x) * 0.4, lead.pos.z + Math.sign(lead.to.z - lead.pos.z) * 0.4) <= waterY(lead.pos.x, lead.pos.z) - WADE && !route) { lead.to = null; if (tNow - (state.deepSaid || -99) > 12) { state.deepSaid = tNow; say('Too deep. The mere takes a walker here: go round, or find where it shallows.'); } }
  // the others walk where the lead walked, so they come through a door the way the lead did
  if (!trail.length || Math.hypot(trail[trail.length - 1][0] - lead.pos.x, trail[trail.length - 1][1] - lead.pos.z) > 0.25) { trail.push([lead.pos.x, lead.pos.z]); if (trail.length > 60) trail.shift(); }
  for (let i = 1; i < party.length; i++) { const b = party[i]; if (b.away) { if (b.tied) b.update(dt, 0); continue; } if (b.busy) { b.update(dt, 2.2); continue; } const k = trail.length - 1 - 5 * i; if (k >= 0) { const [tx, tz] = trail[k]; if (Math.hypot(tx - b.pos.x, tz - b.pos.z) > 0.3) b.to = new THREE.Vector3(tx, 0, tz); } else if (party[i - 1].pos.distanceTo(b.pos) > 1.35) b.to = party[i - 1].pos.clone().add(new THREE.Vector3(-party[i - 1].face * 1.1, 0, 0)); b.update(dt, sp * 1.08); }
  // rooms: inside a building the book follows the room; the roof lifts away, the floors above are hidden and the
  // near walls drop to the sill
  { const rm = underRoomAt(lead.pos.x, lead.pos.z) || bankRoomAt(lead.pos.x, lead.pos.z) || roomAt(lead.pos.x, lead.pos.z) || siteRoomAt(lead.pos.x, lead.pos.z) || landRoomAt(lead.pos.x, lead.pos.z), id = rm ? rm.id : null; if (id !== state.room) { state.room = id; const sh = rm && rm.b.rooms[id]; if (sh) say(`${sh.name}. ${sh.smell ? sh.smell[0].toUpperCase() + sh.smell.slice(1) + '.' : sh.light || ''}`); }
    for (const b of houses) { const inside = !!(rm && rm.b === b && rm.inside), key = inside + ':' + b.cur;
      const hidesParty = !inside && Math.abs(lead.pos.x - b.at[0]) < b.half[0] + 2.5 && lead.pos.z < b.at[1] + b.half[1] && lead.pos.z > b.at[1] - b.half[1] - 5 && (b.floors * b.floor_h > 4.5 || lead.pos.z < b.at[1] - b.half[1] + 1.2);
      const view = inside ? 'in' : hidesParty ? 'cut' : 'out', key2 = view + ':' + b.cur;
      if (key2 !== b.shown) { b.shown = key2; if (b.roofMesh) b.roofMesh.visible = view === 'out'; b.layers.forEach((L, k) => { L.visible = view === 'out' || (view === 'in' ? k <= b.cur : k === 0);
        for (const c of b.cut[k]) { const low = (view === 'in' && k === b.cur && c.near) || (view === 'cut' && k === 0); if (c.high) { c.o.visible = !low; continue; } c.o.scale.y = low ? 0.5 / c.h : 1; c.o.position.y = low ? c.y1 + 0.25 : c.y1 + c.h / 2; } }); }
      for (const q of b.lights) { q.l.intensity = inside || Math.hypot(lead.pos.x - b.at[0], lead.pos.z - b.at[1]) < 14 ? (q.base + Math.sin(tNow * 7 + q.base) * 2.5 + Math.sin(tNow * 17) * 1.5) * (q.cold || 1) : 0; q.fire.scale.set(1, 0.85 + Math.sin(tNow * 11 + q.base) * 0.15, 1); }
      for (const q of b.people || []) q.fig.update(dt); }
    state.indoors = !!(rm && rm.inside && (rm.b.roof || rm.b.cur < rm.b.floors - 1)); state.floor = rm && rm.inside ? rm.b.cur : 0;
    if (rm && rm.b === site) state.indoors = site.cur === 1 || site.cur === 2 || (site.cur === 0 && inR(lead.pos.x - site.at[0], lead.pos.z - site.at[1], site.tap)); }
  if (!(bank && bank.cur === 1)) siteView(dt); landView(); galView(); underView(); bankView(dt);
  // the nearest place: its name comes up on approach, and the book follows it
  let best = null, bd = 1e9; for (const p of state.places) { const d = Math.hypot(p.x - lead.pos.x, p.z - lead.pos.z); p.d = d; if (d < bd) { bd = d; best = p; } }
  if (best && bd < 45 && state.near !== best) { state.near = best; if (!journey) say(best.name); know(best.id); }      // sitting 132: a place whose name has come up is known
  for (const p of state.places) if (p.d < 70) for (const q of p.people) q.fig.update(dt);
  if (lew && !(story.run && story.run.id === 'W3') && lew.pos.distanceTo(lead.pos) < 70) lew.update(dt);
  for (const m of smoke) { const u = m.userData, t = (tNow * 0.25 + u.k * 0.25) % 1; m.position.y = u.y0 - u.k * 0.9 + t * 3.6; m.material.rotation += dt * 0.1; }
  hunt(dt); restStep(dt); fightStep(dt); tacStep(dt); storyStep(dt); sceneStep(dt); travelStep(); ropeStep(dt); ropeHint();
  if (den.at) { if (mode === 'walk') for (const f of Object.values(den.orks)) f.update(dt);
    if (mode === 'walk' && !den.spent && slice && Math.abs(lead.pos.z - den.at[1]) < 9 && lead.pos.x > den.at[0] - 13.5 && lead.pos.x < den.at[0] + 8) startDen(); }
  coverStep();
  for (const pk of packs) if (pk.spent) for (const d of pk.dogs) { if (d.fled && !d.gone) { d.fig.update(dt, 5); if (d.fig.pos.distanceTo(party[0].pos) > 35) d.gone = true; } else if (d.down) d.fig.update(dt); }
  { const cu = mode === 'tactic' && tac && tac.current(), cf = (cu && tacFig(cu)) || lead; camAt.lerp(new THREE.Vector3(cf.pos.x + 2.5 * (cf === lead ? lead.face : 0), 0, cf.pos.z * 1), Math.min(1, dt * 2.2)); }
  for (const c of cutaways) { const occ = c.z > lead.pos.z - 1 && c.z - lead.pos.z < 13 && Math.abs(camAt.x - c.x) < c.r + 3.5, t = occ ? 0.2 : 1; c.g.scale.y += (t - c.g.scale.y) * Math.min(1, dt * 6); }
  camY += ((Math.abs(lead.pos.y) > 1 ? lead.pos.y : 0) - camY) * Math.min(1, dt * 4);
  { const vw = window.__region.view; if (vw && vw.eye) { camera.position.set(...vw.eye); camera.lookAt(...vw.at); } else { camera.position.set(camAt.x, (vw ? vw.h : CAM_H) + camY, camAt.z + (vw ? vw.d : CAM_D)); camera.lookAt(camAt.x, 1.0 + camY, camAt.z - 0.6); if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake * 0.6; shake = Math.max(0, shake - dt * 1.5); } } }      // view: a higher look, or a fixed eye and target, for the stills only
  { const e = party[2]; lamp.position.set(e.pos.x + 0.6, e.pos.y + 2.1, e.pos.z + 1.6); lamp.intensity = e.away || lampGone() ? 0 : (13 + Math.sin(tNow * 9) * 0.8 + Math.sin(tNow * 23) * 0.5) * lampK; moths.visible = moths.visible && !e.away; }
  if (fireL) fireL.update(tNow, camAt.x, camAt.z, state.indoors ? 1 : fireDark);      // the fires' lights, the nearest few (sitting 118)
  { const a = moths.geometry.attributes.position, e = party[2]; for (let i = 0; i < 14; i++) { const ph = tNow * (1.3 + i * 0.17) + i * 2.4, rr = 0.35 + 0.3 * Math.sin(tNow * 0.7 + i); a.setXYZ(i, e.pos.x + 0.5 + Math.cos(ph) * rr, e.pos.y + 1.5 + Math.sin(ph * 1.7 + i) * 0.35, e.pos.z + 0.4 + Math.sin(ph) * rr); } a.needsUpdate = true; }
  if (talk) { talk.walk(dt, lead.dist !== talk.seen && !(wx && (wx.quiet || wx.deaf)), state.onWay ? (state.near && state.near.d < 45 ? 'near' : 'road') : 'off'); talk.seen = lead.dist; talk.frame(dt); }
  ash.uniforms.t.value = tNow; ash.uniforms.c.value.set(camAt.x, OLDSLEET ? 0 : camY, camAt.z);      // sitting 146: about the party's height (it fell at sea level, under the hills)
  if (shadowsFollow.k = ((shadowsFollow.k || 0) + 1) % 30, SHADOWS) { if (shadowsFollow.k === 1) shadowsFollow(); else { sunL.target.position.set(camAt.x, camY, camAt.z); sunL.position.copy(sunL.target.position).addScaledVector(sunDir.clone().normalize(), 110); } }
  if (window.__region.draw !== false) frame.render(tNow, camera.position.distanceTo(new THREE.Vector3(camAt.x, camY + 1, camAt.z)), 0);      // held on the party at its own ground (the highland stands ~95 m up)
  const r = canvas.getBoundingClientRect(), v = new THREE.Vector3();
  for (const p of state.places) { const show = p.d < Math.min(45, (state.sight || 24) * 1.9); p.tag.hidden = !show; if (show) { v.set(p.x, 3.2, p.z - 2.5); v.project(camera); p.tag.style.left = Math.max(90, Math.min(r.width - 90, (v.x + 1) / 2 * r.width)) + 'px'; p.tag.style.top = ((1 - v.y) / 2 * r.height) + 'px'; } }
  $('where').textContent = `${Math.round(state.walked)} m walked · ${state.onWay ? 'on the ' + state.onWay : 'off the ways'}${state.near ? ' · nearest: ' + state.near.name : ''}`;
}
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(1, 1280 / w); const W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); frame.size(W, H); }
addEventListener('resize', resize);
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (CS && (k === 'escape' || k === ' ' || k === 'enter')) { CS.skip(); return; }      /* C: skip the cutscene */ if (rope && !e.repeat && k !== 'f' && !/^(shift|control|alt|meta)$/.test(k)) rope.hurry = true;      /* sitting 135: any key hurries the rope to its end */ if (journey && k !== 'j' && !/^(shift|control|alt|meta)$/.test(k)) travelStop('You stop.'); if (k === 'j' && state.ready && !e.repeat) travelMenu(); if (k === 'p' && state.ready && !e.repeat) sheetsPanel(); if (k === 'i' && state.ready && !e.repeat) gearPanel(); if (k === 'k' && state.ready && !e.repeat) { const el = $('tree'); if (el) el.remove(); else treePanel(); } if (FKEYS[k] && mode === 'walk' && state.ready) { form = FKEYS[k]; say(`${FORMS[form].name}. ${FORMS[form].says}`); } if (!keys[k] && (k === 'e' || k === 'q') && state.ready && mode === 'walk') climb(k === 'e' ? 1 : -1); if (!keys[k] && k === 'r' && state.ready && mode === 'walk') restMenu(); if (!keys[k] && k === 'g' && state.ready && mode === 'walk') w10Boots(); if (!keys[k] && k === 't' && state.ready && mode === 'walk') w10Stone(); if (!keys[k] && k === 'f' && state.ready && mode === 'walk') { if (!w13Read() && !ropeTake() && !takeLime() && !cowlAct() && !taper() && !clapRing()) lightFire(); } keys[k] = true; });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointerdown', (e) => { if (!state.ready) return; const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); const p = new THREE.Vector3(); if (mode === 'tactic') { const y0 = tac && tac.current() ? height(tac.current().x, tac.current().z) : 0; if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y0), p)) tacMoveTo(p.x, p.z); return; } if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) && dry(p.x, p.z)) { route = null; party[0].to = p; } });
let lastT = 0; function loop(ms) { const dt = Math.min(0.05, (ms - lastT) / 1000 || 0.016); lastT = ms; step(dt); requestAnimationFrame(loop); }

window.__region = { get props() { return props; }, get wx() { return wx; }, playCutscene, w3After, get cs() { return CS; }, seenList, ropeTake, ropeOf, get rope() { return rope; }, travelTo, travelMenu, travelStop, get journey() { return journey; }, get net() { return net; }, know, get struct() { return struct; }, get life() { return life; }, get tac() { return tac; }, get renderer() { return renderer; }, get plants() { return plants; }, ground(x, z) { return height(x, z); }, get cover() { return cover; }, gearPanel, gearKit, gearGive, gearWear, gearTakeOff, gearHand, gearNow, get GEAR() { return GEAR; }, treePanel, treeChoose, treeOptions, treePending, treeChosen, partyUnit, get under() { return under; }, underFloor, startFight, tacMoveTo, tacTake, sheetsPanel, loadSheets, w10Stone, w10Boots, w11Choose, w13Read, w16Refuse, w16Raid, foldWall, clock, flocks, cowls, sinks, taper, claps, slabFlocks, shoals, clapRing, slabFight, wallOrDrop, get dam() { return dam; }, partyFires, rest, restMenu, sleep, hearthNear, get salt() { return state.salt || 0; }, set salt(v) { state.salt = v; }, get coldFires() { return coldFires; }, get gal() { return gal; }, get crawler() { return crawler; }, orkPacks, trolls, get site() { return site; }, siteClimb, step, party, state, get lew() { return lew; }, W3, get guests() { return guests; }, standSeed, lewUnit, height, dry, nearWay, houses: () => houses, roomAt, canGo, climb, den, story, startStory, nextBeat, get form() { return form; }, set form(v) { form = v; }, packs, order, get fight() { return fight; }, get mode() { return mode; },
  follow(id, back) { const r = R.routes.find((x) => x.id === id); if (!r) return false; const pts = back ? [...r.pts].reverse() : r.pts; party.forEach((f, i) => { f.pos.set(pts[0][0] - i * 1.2, 0, pts[0][1]); f.to = null; }); route = { id, pts, i: 1 }; state.routeDone = null; state.walked = 0; return r.length; },
  goto(id) { const p = state.places.find((x) => x.id === id); if (!p) return false; party.forEach((f, i) => { f.pos.set(p.x - i * 1.2, 0, p.z + 3); f.to = null; }); camAt.set(p.x, 0, p.z + 3); return true; },
  get book() { return book; }, get region() { return R; }, get root() { return root; }, get cam() { return [camera.position.x, camera.position.y, camera.position.z, camAt.x, camAt.z, camY]; }, get ogres() { return ogres; }, get graven() { return graven; }, get lands() { return lands; }, get rivers() { return riv ? Object.assign({ prep: riv }, rivers || {}) : null; }, get bank() { return bank; }, bankClimb, landRoomAt, get cutscene() { return cutscene; }, SCENES, get halwenStones() { return halwenStones; }, halwenMark, tp(x, z) { party.forEach((f, i) => { f.pos.set(x - i * 1.2, 0, z + (i % 2) * 0.6); f.to = null; f.update(0); }); trail.length = 0; route = null; camAt.set(x, 0, z); return height(x, z); } };
(async () => {
  const zone = /^z\d+[a-z]?$/.test(hash) ? hash : await zoneFor(hash) || 'z3';
  state.baked = await loadBaked(); R = await loadRegion(zone); const z = await loadZone(zone);
  if (R) { RLF = await loadRelief(zone); if (RLF) { const t1 = performance.now(); RLF.grid = reliefGrid(RLF); state.reliefMs = Math.round(performance.now() - t1); } }
  if (!R || !z) { say(`No region is built for ${zone}.`); $('title').textContent = 'No such country'; return; }
  PLANTS = OLDPLANTS ? null : await loadPlants(); LIFE = OLDLIFE ? null : await loadLife(); STRUCT = OLDSTRUCT ? null : await loadStruct(); PROPS = OLDPROPS ? null : await loadProps(); RIVERS = OLDRIVERS ? null : await loadRivers(); TOWN = OLDTOWN ? null : await loadTown(); DRY = OLDDRY ? null : await loadDryWays();
  state.zone = zone; const t0 = performance.now(); build(z); state.buildMs = Math.round(performance.now() - t0); resize();
  const still = location.search.includes('still'); for (let i = 0; i < 3; i++) step(0.016);
  if (!still) requestAnimationFrame(loop);
  [rules, slice, levels, guests] = await Promise.all([loadRules(), loadSlice(), loadLevels(), (async () => { for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'rules/guests.json'); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; })()]); setHunters(z); window.__region.levels = levels;
  if (levels) { const aw = levels.award.bind(levels); levels.award = (t, ids) => { const r = aw(t, ids); if (r && r.ups && r.ups.length) { state.treeDue = true; if (snd.on) snd.play(sLevel); } return r; }; }      // K: a new level asks for its choice
  const wd = await loadWeather();
  if (wd) { const q = new URLSearchParams(location.search), wsys = WX_OFF ? null : await loadWeatherSystem();
    if (!wsys) { wx = new WeatherOld(wd, makeRng(1203), q.get('wx')); wx.on.change = (w) => say(w.banner); wx.on.cue = (w) => say(w.cue); }
    else { let saved = null; try { saved = JSON.parse(localStorage.getItem(WX_KEY) || 'null'); } catch (e) { /* none */ }      // O56 (sitting 129): the weather by the lore (weather.js, data/weather/system.json)
      wx = new Weather(wd, wsys, makeRng(1203), q.get('wx'), { country: COUNTRY === 'fen' ? 'fen' : R.zone, season: /[?&]thaw\b/.test(location.search) ? 'thaw' : 'winter', rate: clock.rate, saved: q.get('wx') ? null : saved });
      wxSys = wsys; wxs.dryS = wsys.dry; for (const k in wsys.abroad) if (OUT[k]) OUT[k] = wsys.abroad[k].slice();      /* the bestiary's table, as data */
      wx.on.change = (w, id) => { say(w.banner); wxSave(); const ab = wsys.abroad_lore[id]; if (ab && !wx.pinned) wxLater.push({ at: tNow + 7, fn: () => say(`Out in it: ${ab.out}. Gone to ground: ${ab.gone}.`) }); };
      wx.on.cue = (c, id) => { say(c.say || c.cue); if (id === 'squall' || id === 'calm') wxNotice(id); };      /* nothing is heard once a squall is on, and nobody speaks in the Calm: they say it, or sign it, as it comes */
      wx.on.settled = (w, id) => { if (id !== 'squall' && id !== 'calm') wxNotice(id); }; }
    window.__region.weather = wx; say(wd.weathers[wx.id].banner); }
  zoneBook = z.book;
  const lines = await loadTalk();
  if (lines) { const st = document.createElement('style'); st.textContent = TALK_CSS; document.head.append(st); const v3 = new THREE.Vector3(), ix = { rafe: 0, merrick: 1, edda: 2 };
    talk = new Talk({ lines, layer: document.body, rng: makeRng(91), present, names: { rafe: 'Rafe', merrick: 'Merrick', edda: ['Edda', 'lamp'] }, project: (id) => { if (id && id[0] === '@') { const [x, z, y] = id.slice(1).split(',').map(Number); v3.set(x, y, z); } else { const f = party[ix[id]]; if (!f) return null; v3.copy(f.pos); v3.y += 2.45; } const r = canvas.getBoundingClientRect(); v3.project(camera); if (v3.z > 1) return null; return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height }; } }); window.__region.talk = talk; }
  if (location.search.includes('story')) startStory();
  { const sn = QS.get('scene'); if (sn && SCENES[sn]) { scenes = scenes.filter((q) => q !== sn); SCENES[sn].play(); } }      // a test: play a cutscene now
  book = await openBook({ seen: () => seenList(), replay: (id) => { if (mode === 'walk' && !story.run) playCutscene(id, null, true); else say('Not now: the company is in the middle of something.'); }, zone, part: 'winter', rng: makeRng(4242), mod: 2, say, where: () => state.room || (state.near ? state.near.id : R.places[0].id), canSearch: () => !!state.room || (!!state.near && state.near.d < 12), found: (f) => { if (SALT_FIND.test(f.what)) { state.salt = (state.salt || 0) + SALT_MEASURES; say(`${SALT_MEASURES} measures of salt taken up and carried.`); } } });
})();
