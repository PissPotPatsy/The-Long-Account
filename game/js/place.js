// F4. A place built from its sheet. The address is place.html#<zone>/<place id>, for example #z3/watchhouse-5.
// The sheet gives the light, the people and the finds; the book gives who they are. What the sheet does not give
// is new and plain: the ground is guessed from the sheet's own words, and the ways out are the plan's rooms in
// the order of their numbers, because the data does not yet say which room opens on which.
import * as THREE from '../vendor/three.module.js';
import { sheet, tile, reedTuft, ANIM, SHEET_COLS, SHEET_ROWS } from './art.js';
import { Frame } from './post.js';
import { loadZone, at, loadWays, zoneFor, loadRules, loadSlice } from './data.js';
import { openBook } from './book.js';
import { makeRng, Fight } from './fight.js';

const PX = 0.015, $ = (id) => document.getElementById(id);
const hashParts = (location.hash.replace(/^#/, '') || 'watchhouse-5').split('/');
let zoneId = hashParts.length > 1 ? hashParts[0] : null; const placeId = hashParts[hashParts.length - 1];
const canvas = $('view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1);
const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
const camera = new THREE.PerspectiveCamera(31, 16 / 9, 2, 300);
const frame = new Frame(renderer, scene, root, camera);
const W = 15, D = 8;                                   // the plate, in metres
const say = (t) => { const e = $('tell'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 5200); };

const texOf = (kind, size, rx, rz) => { const t = new THREE.CanvasTexture(tile(kind, size)); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); return t; };
const sheets = {}; const getSheet = (k) => sheets[k] || (sheets[k] = sheet(k));
class Fig {
  constructor(kind, x, z, face = 1) {
    const s = getSheet(kind); this.kind = kind; this.pos = new THREE.Vector3(x, 0, z); this.to = null; this.face = face; this.t = Math.random() * 3; this.dist = 0; this.speed = 2.3;
    const t = new THREE.CanvasTexture(s.canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / SHEET_COLS, 1 / SHEET_ROWS); this.tex = t;
    const g = new THREE.PlaneGeometry(s.fw * PX, s.fh * PX); g.translate(4 * PX, s.fh * PX / 2 - 10 * PX, 0);
    this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); this.mesh.rotation.x = -0.2; root.add(this.mesh);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.55; this.shadow = sh; root.add(sh);
  }
  update(dt) {
    this.t += dt; let moving = false;
    if (this.to) { const d = this.to.clone().sub(this.pos); d.y = 0; const L = d.length(); if (L > 0.05) { const st = Math.min(L, this.speed * dt); this.pos.addScaledVector(d.normalize(), st); this.dist += st; moving = true; if (Math.abs(d.x) > 0.2) this.face = d.x > 0 ? 1 : -1; } else this.to = null; }
    const fr = (name, k) => ANIM[name][0] + Math.min(ANIM[name][1] - 1, Math.floor(k * ANIM[name][1]));
    const col = moving ? fr('walk', (this.dist / 1.55) % 1) : fr('idle', (this.t * 0.45) % 1);
    this.tex.offset.set((col % SHEET_COLS) / SHEET_COLS, 1 - (Math.floor(col / SHEET_COLS) + 1) / SHEET_ROWS);
    this.mesh.position.copy(this.pos); this.mesh.scale.x = this.face * (this.small || 1); this.shadow.position.set(this.pos.x, 0.02, this.pos.z);
  }
}

const state = { ready: false, sheet: null, people: [], exits: [], indoor: false, ground: '', fire: false };
const party = []; const keys = {}; let tNow = 0, book = null, leaving = false;
const camAt = new THREE.Vector3(0, 0, 0);

const COUNTRY = { z3: 'fen', z4: 'fen', z4b: 'fen', z2: 'upland', z1: 'high', z7: 'high', z12: 'high', z10: 'high', z11: 'high', z14: 'ice', z5: 'down', z13: 'wood', z6: 'shore', z9: 'shore' };
function groundOf(s, way) {
  if (s.cell && !s.plan) {      // a place on the zone sheet: open country, by the zone's own ground
    const c = COUNTRY[s.zone] || 'shore', words = [s.name, ...(s.use || [])].join(' ').toLowerCase();
    const kind = /\broad\b|causeway|trace|street|quay|bridge|span/.test(words) ? 'road' : c === 'fen' || c === 'shore' || c === 'down' || c === 'wood' ? 'mud' : 'grit';
    return { indoor: false, kind, fire: /hearth|\bfire\b|kiln|forge/.test(words) && !/\bcold\b|can be laid|dead fire|burned out/.test(words), from: 'the zone\'s country (new)', country: c };
  }
  if (way && way.kind) {      // the floor plan's own word for what the room is drawn as, and what its sheet stands on
    const indoor = ['room', 'hall', 'cell', 'vault', 'shaft'].includes(way.kind), wet = way.kind === 'water' || way.ground === 'water' && !indoor;
    const kind = indoor ? (way.kind === 'vault' || way.kind === 'shaft' ? 'grit' : 'wood') : wet ? 'mud' : way.kind === 'street' ? 'road' : way.kind === 'deck' ? 'wood' : ['reed', 'grass', 'snow'].includes(way.ground) ? 'mud' : 'grit';
    return { indoor, kind, fire: /hearth|\bfire\b|stove|forge|kiln/.test([s.name, s.light, ...(s.use || [])].join(' ').toLowerCase()), from: 'the floor plan' };
  }
  const words = [s.name, s.light, ...(s.use || [])].join(' ').toLowerCase();
  const indoor = /\bhall\b|passage|\broom\b|cellar|loft|vault|chapel|taproom|inside the wall|kitchen|store\b/.test(words) && !/yard|open/.test(s.light.toLowerCase());
  const kind = indoor ? 'wood' : /water|mere|pool|graves|delph|bottom|hollow/.test(words) ? 'mud' : /road|causeway|standing|yard|stable|gallery|choke/.test(words) ? 'road' : 'grit';
  return { indoor, kind, fire: /hearth|\bfire\b|stove|forge|kiln/.test(words), from: 'the sheet\'s words (guessed)' };
}

// ---- what hunts here (F6). The sheet names it; data/rules/kinds.json gives its block; the bestiary gives its counter.
// Until each kind is drawn, a plain dark shape of the right size stands for it: four legs or two. New, and said so.
function shape(two, size) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 96; const g = c.getContext('2d');
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (two) { px(38, 14, 20, 20, '#4a4743'); px(32, 34, 32, 34, '#3e3b38'); px(24, 38, 8, 30, '#35322f'); px(64, 38, 8, 30, '#35322f'); px(34, 68, 11, 24, '#2e2c2a'); px(51, 68, 11, 24, '#2e2c2a'); px(40, 20, 4, 3, '#c9c2a4'); px(52, 20, 4, 3, '#c9c2a4'); }
  else { px(18, 44, 56, 24, '#3e3b38'); px(8, 36, 22, 20, '#4a4743'); px(70, 40, 10, 6, '#35322f'); for (const x of [22, 34, 56, 66]) px(x, 68, 7, 22, '#2e2c2a'); px(12, 42, 4, 3, '#c9c2a4'); px(24, 40, 46, 4, '#55514c'); }
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  const h = { Tiny: 0.5, Small: 1.1, Medium: two ? 1.8 : 1.3, Large: two ? 3.0 : 2.0, Huge: 3.6 }[size] || 1.5;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h, h), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); m.rotation.x = -0.2; return { mesh: m, h };
}
const TWO = /goblin|ogre|troll|bloom|ashbound|unnamed/i;
function hunters(s, rules) {
  const out = { foes: [], signs: [] };
  for (const h of s.hunts || []) {
    const text = (h.what || String(h)).toLowerCase();
    const kind = [...rules.kinds.values()].find((k) => text.includes(k.name.toLowerCase().replace(/^the /, '').replace(/s$/, '')));
    if (!kind) { out.signs.push({ what: h.what, note: 'No block is written for this.' }); continue; }
    if (/cannot leave water|does not leave the water|strikes only what breaks the surface/.test(kind.differs)) { out.signs.push({ what: h.what, note: 'In the water, not on the ground. ' + kind.differs, counter: kind.counter }); continue; }
    if (!kind.fights || !kind.block) { out.signs.push({ what: h.what, note: kind.differs, counter: kind.counter }); continue; }
    const m = /\+(\d+), (\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/.exec(kind.block.attacks) || /\+(\d+), (\d+)()()()/.exec(kind.block.attacks);
    if (!m) { out.signs.push({ what: h.what, note: kind.differs, counter: kind.counter }); continue; }
    const dmg = m[3] ? [+m[2], +m[3], (m[4] === '-' ? -1 : 1) * (+m[5] || 0)] : [0, 1, +m[2]];
    const n = /pack|\bthree\b/.test(text) ? 3 : /s\b/.test(text.split(/,| which | and /)[0]) ? 2 : 1;
    for (let i = 0; i < n; i++) out.foes.push({ id: 'foe' + out.foes.length, name: kind.name, kind: 'beast', kindName: kind.name, size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: +m[1], dmg, chop: dmg, blow: kind.name === 'Ork' ? 'Cleaver' : kind.block.attacks.split(/[:;]/).pop().trim().split(' +')[0].replace(/^(two|three) attacks with a /i, '') || 'Strike', when: h.when, counter: kind.counter, footing: kind.footing });
  }
  return out;
}
let fight = null, mode = 'walk';
function startFight() {
  mode = 'fight'; const foes = state.foes.map((f) => f.data);
  fight = new Fight({ ...state.slice, enemies: foes, tell: `${foes[0].kindName}. ${foes[0].counter}`, finds: '', form: 'file', passage: state.indoor }, makeRng(placeId.length * 104729 + 7));
  state.log = []; say(`${foes[0].kindName}. ${foes[0].counter}`); drawOrders();
}
function drawOrders() {
  const box = $('orders'); box.replaceChildren(); if (!fight || fight.over || !fight.waiting) return;
  const u = fight.unit(fight.waiting); const h = document.createElement('p'); h.textContent = u.name + ': ' + u.hp + ' of ' + u.max; box.append(h);
  for (const o of fight.options(fight.waiting)) { if (o.why || !o.targets.length) continue; const b = document.createElement('button'); b.type = 'button'; b.textContent = o.name; b.title = o.says || ''; b.onclick = () => order(o.id, o.targets[0]); box.append(b); }
}
function order(act, target) { if (!fight || !fight.waiting) return; fight.act(fight.waiting, act, target); take(); drawOrders(); }
// a blow is shown: the one who strikes turns to the one struck and steps in, then back
const lunges = [];
function bodyOf(id) { const i = ['rafe', 'merrick', 'edda'].indexOf(id); if (i >= 0) return { fig: party[i], mesh: party[i].mesh, pos: party[i].pos }; const f = state.foes.find((x) => x.data.id === id); return f ? { mesh: f.mesh, pos: f.pos } : null; }
function lunge(from, to) { const a = bodyOf(from), b = bodyOf(to); if (!a || !b) return; const dir = Math.sign(b.pos.x - a.pos.x) || 1; if (a.fig) a.fig.face = dir; lunges.push({ mesh: a.mesh, dir, t: 0, base: a.fig ? null : a.pos.x }); state.lunged = (state.lunged || 0) + 1; }
function take() {
  for (const e of fight.events.splice(0)) {
    let line = null;
    if (e.t === 'attack') { lunge(e.from, e.to); }
    if (e.t === 'attack') line = `${fight.unit(e.from).name}, ${e.name}, at ${fight.unit(e.to).name}: ${e.total} against ${e.ac}, ${e.hit ? 'a hit for ' + e.dmg : 'a miss'}.`;
    else if (e.t === 'down') { const f = state.foes.find((x) => x.data.id === e.id); if (f) { f.mesh.rotation.z = Math.PI / 2; f.mesh.position.y = 0.25; } line = `${fight.unit(e.id).name} is down.`; }
    else if (e.t === 'end') { line = e.result === 'won' ? 'It is over. ' + e.costs.join(' ') : 'The company is down.'; mode = 'after'; $('orders').replaceChildren(); }
    else if (e.text && !e.quiet && e.t !== 'tell') line = e.text;
    if (line) { state.log.push(line); say(line); }
  }
}
function build(z, ways) {
  const a = at(z, placeId), s = a.sheet; state.sheet = s;
  const way = ways && ways.rooms[placeId]; const g = groundOf(s, way); Object.assign(state, { indoor: g.indoor, ground: g.kind, fire: g.fire, groundFrom: g.from, way, country: g.country || null });
  const zp = ways && ways.places && ways.places[placeId];
  scene.fog = new THREE.FogExp2(g.indoor ? 0x0b0a09 : 0x24282b, g.indoor ? 0.03 : 0.018);
  renderer.setClearColor(g.indoor ? 0x070606 : 0x2a2f33);
  const size = g.kind === 'road' ? 256 : g.kind === 'wood' ? 64 : 128, m = g.kind === 'road' ? 4 : g.kind === 'wood' ? 1 : 2.4;
  const tint = g.country === 'ice' ? 0xdfe6ea : g.country === 'high' ? 0xb8b4ac : 0xffffff;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ map: texOf(g.kind, size, W / m, D / m), color: tint })); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: g.indoor ? 0x060505 : 0x23262a })); apron.rotation.x = -Math.PI / 2; apron.position.y = -0.03; root.add(apron);
  root.add(new THREE.HemisphereLight(g.indoor ? 0x4a4c52 : 0x8a96a3, 0x3a3530, g.indoor ? (g.fire ? 0.55 : 1.0) : 1.2));
  if (g.indoor) {       // three walls and the posts of a hall; the fourth wall is the one we look through
    const wm = new THREE.MeshLambertMaterial({ map: texOf('grit', 128, 6, 1.4) }), tm = new THREE.MeshLambertMaterial({ map: texOf('wood', 64, 1, 6), color: 0x6a5a4c });
    const wall = (w, x, z, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.4), wm); q.position.set(x, 1.7, z); q.rotation.y = ry; root.add(q); };
    wall(W, 0, -D / 2, 0); wall(D, -W / 2, 0, Math.PI / 2); wall(D, W / 2, 0, -Math.PI / 2);
    for (const x of [-W / 4, W / 4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.4, 0.28), tm); p.position.set(x, 1.7, -1.2); root.add(p); }
  } else { const sun = new THREE.DirectionalLight(0xff9a6a, 0.7); sun.position.set(-30, 18, -40); root.add(sun); }
  if (g.fire) {         // a hearth on its plinth, or a fire on the ground: stones, embers and a light that moves
    const fx = g.indoor ? -W / 2 + 2.2 : 0, fz = g.indoor ? -D / 2 + 1.4 : -1.5;
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.3, 10), new THREE.MeshLambertMaterial({ color: 0x4a4744 })); pl.position.set(fx, 0.15, fz); root.add(pl);
    const em = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa24a })); em.scale.y = 0.45; em.position.set(fx, 0.36, fz); root.add(em);
    state.lamp = new THREE.PointLight(0xff9a50, 26, 16, 1.6); state.lamp.position.set(fx, 1.1, fz + 0.4); root.add(state.lamp); state.firePos = [fx, fz];
  }
  if (g.country === 'fen' || g.country === 'shore') {     // reed at the edges, as on the Causeway
    const mats = [1, 2, 3].map((i) => { const t = new THREE.CanvasTexture(reedTuft(i)); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }); });
    let sd = placeId.length * 131 + 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05), mats[i % 3]); const back = rnd() < 0.7; q.position.set((rnd() - 0.5) * (W + 3), 0.5, back ? -D / 2 - rnd() * 1.6 + 0.3 : D / 2 + rnd() * 0.8); q.rotation.x = -0.15; root.add(q); }
  }
  // props, from the sheet's own 'use' lines: plain shapes in the game's hand, one for each thing the sheet names
  const use = (s.use || []).join(' ; ').toLowerCase(), dark = new THREE.MeshLambertMaterial({ color: 0x2a2623 }), stoneM = new THREE.MeshLambertMaterial({ color: 0x66645f }), woodM = new THREE.MeshLambertMaterial({ map: texOf('wood', 64, 1, 1), color: 0x8a7460 });
  const box = (w, h, d, x, y, zz, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, zz); root.add(q); return q; };
  const back = -D / 2 + (g.indoor ? 0.5 : 1.2); state.props = []; state.spots = { hearth: state.firePos ? [state.firePos[0] + 1.5, state.firePos[1] + 0.9] : null };
  const prop = (word, fn) => { if (new RegExp('\\b' + word).test(use)) { fn(); state.props.push(word); } };
  prop('door', () => { box(1.35, 2.2, 0.12, -W / 2 + 0.07, 1.1, 0.6, dark).rotation.y = Math.PI / 2; state.spots.door = [-W / 2 + 1.4, 0.6]; });
  prop('board', () => { box(1.6, 1.1, 0.08, 2.2, 1.5, back, woodM); box(0.1, 1.0, 0.1, 1.5, 0.5, back, woodM); box(0.1, 1.0, 0.1, 2.9, 0.5, back, woodM); state.spots.board = [2.2, back + 1.1]; });
  prop('book', () => { box(1.0, 0.9, 0.6, 4.6, 0.45, back + 0.5, woodM); box(0.5, 0.06, 0.36, 4.6, 0.93, back + 0.5, new THREE.MeshLambertMaterial({ color: 0xcfc7b2 })); state.spots.book = [4.6, back + 1.5]; });
  prop('post', () => { if (!g.indoor) box(0.24, 2.6, 0.24, W / 4, 1.3, -1.2, woodM); state.spots.post = [W / 4 + 0.8, -0.7]; });
  prop('stone', () => { const q = box(0.9, 1.5, 0.45, -3.4, 0.75, back + 0.9, stoneM); q.rotation.z = 0.06; state.spots.stone = [-3.4, back + 2.0]; });
  prop('table', () => { box(1.9, 0.08, 0.9, 0.2, 0.78, back + 1.0, woodM); for (const [ax, az] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) box(0.08, 0.78, 0.08, 0.2 + ax, 0.39, back + 1.0 + az, woodM); });
  prop('bench', () => { box(1.8, 0.07, 0.34, -0.9, 0.46, back + 1.9, woodM); box(0.07, 0.46, 0.3, -1.7, 0.23, back + 1.9, woodM); box(0.07, 0.46, 0.3, -0.1, 0.23, back + 1.9, woodM); });
  prop('bell', () => { box(0.14, 2.5, 0.14, 5.6, 1.25, back + 0.6, woodM); box(0.9, 0.12, 0.12, 5.95, 2.45, back + 0.6, woodM); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 0.42, 10), new THREE.MeshLambertMaterial({ color: 0x8a6a2c })); b.position.set(6.3, 2.15, back + 0.6); root.add(b); });
  prop('well|pool', () => { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 14, 1, true), stoneM); q.position.set(3.6, 0.25, 0.2); q.material.side = THREE.DoubleSide; root.add(q); const wt = new THREE.Mesh(new THREE.CircleGeometry(0.86, 14), new THREE.MeshBasicMaterial({ color: 0x0b1113 })); wt.rotation.x = -Math.PI / 2; wt.position.set(3.6, 0.3, 0.2); root.add(wt); });
  prop('stump', () => { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.7, 9), woodM); q.position.set(-1.6, 0.35, back + 1.4); root.add(q); });
  // the people the sheet puts here, standing where there is room; each is one figure, named as the sheet names them
  const marks = $('marks'); let n = 0;
  for (const w of s.who || []) {
    const name = w.who.split(/,| who | with /)[0].trim(), isEdda = /^Edda\b/.test(name);
    if (isEdda) continue;                       // she walks with the party from chapter 3 on, so she is not drawn twice
    let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    let x = -W / 2 + 3 + ((n * 2.9) % (W - 5)), zz = -D / 2 + 2.0 + (n % 2) * 1.1; const wh = (w.where || '').toLowerCase();
    const spot = Object.keys(state.spots).find((k) => state.spots[k] && wh.includes(k)) || (/tally|stores/.test(wh) && state.spots.book ? 'book' : null);   // stand where the sheet says, when the room has that thing
    if (spot) { x = state.spots[spot][0] + (n % 2 ? 0.5 : -0.3); zz = state.spots[spot][1] + (n % 3) * 0.25; }
    const f = new Fig(isEdda ? 'edda' : 'folk-' + 'abcd'[h % 4], x, zz, x > 0 ? -1 : 1); f.speed = 0; if (/child/i.test(name)) { f.mesh.scale.y = 0.72; f.small = 0.72; }
    const tag = document.createElement('div'); tag.className = 'tag'; tag.textContent = name; marks.append(tag);
    const known = z.book.people.find((p) => name.startsWith(p.name) || p.name.startsWith(name));
    state.people.push({ fig: f, name, where: w.where, when: w.when, who: known ? known.who : w.who, line: known ? (z.book.lines.find((l) => l.who.includes(known.name)) || {}).say : null, tag }); n++;
  }
  // the ways out: the floor plan's own connections, each on the side the other room is drawn; a room the plan
  // does not connect falls back to its neighbours by number (new, and said so)
  const plan = s.plan, rooms = plan ? [...z.sheets.values()].filter((r) => r.plan === plan) : [];
  const i = rooms.findIndex((r) => r.id === placeId);
  let outs = zp ? [...zp.ways.map((x) => ({ id: x.to, name: x.name, side: x.side })), ...(zp.into ? [{ id: zp.into.to, name: 'In: ' + zp.into.name, side: null }] : [])] : way && way.ways.length ? [...way.ways.map((x) => ({ id: x.to, name: x.name, side: x.side })), ...(way.out ? [{ id: way.out.to, name: 'Out: ' + way.out.name, side: null }] : [])] : [rooms[i - 1], rooms[i + 1]].filter(Boolean).map((r, k) => ({ id: r.id, name: r.name, side: k ? 'east' : 'west' }));
  state.waysFrom = zp ? 'nearest on the zone sheet (inferred)' : way && way.ways.length ? (way.inferred ? 'nearest on the plan (inferred)' : 'the floor plan') : 'room numbers (new)';
  const used = {}; outs = outs.slice(0, 6);
  outs.forEach((o, k) => {
    const side = o.side || 'south', nth = used[side] = (used[side] || 0) + 1, sp = (nth - 1) * 2.6;
    const pos = side === 'west' ? [-W / 2 + 0.3, 1.2 + sp * 0.6] : side === 'east' ? [W / 2 - 0.3, 1.2 + sp * 0.6] : side === 'north' ? [5.2 - sp, -D / 2 + (g.indoor ? 2.0 : 0.6)] : [-5.5 + sp + k * 0.4, D / 2 - 0.35];
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.16), new THREE.MeshLambertMaterial({ color: 0x1d1b1a })); post.position.set(pos[0], 1.15, pos[1]); root.add(post);
    const tag = document.createElement('div'); tag.className = 'tag way'; tag.textContent = (side === 'west' ? '← ' : side === 'north' ? '↑ ' : side === 'south' ? '↓ ' : '') + o.name + (side === 'east' ? ' →' : ''); marks.append(tag);
    state.exits.push({ id: o.id, name: o.name, side, tag, pos: new THREE.Vector3(pos[0], 2.5, pos[1]) });
  });
  // what hunts here stands at the far end, seen before it is met
  const hs = state.rules ? hunters(s, state.rules) : { foes: [], signs: [] }; state.signs = hs.signs; state.foes = [];
  hs.foes.forEach((d, k) => { const sh = d.kindName === 'Ork' ? null : shape(TWO.test(d.kindName), d.size); let mesh;
    if (sh) { mesh = sh.mesh; mesh.position.set(W / 2 - 2.2 - k * 1.5, sh.h / 2, -0.6 + (k % 2) * 1.3); root.add(mesh); } else { const f = new Fig('ork-bare', W / 2 - 2.2 - k * 1.5, -0.6 + (k % 2) * 1.3, -1); f.speed = 0; state.people.push({ fig: f, name: '', who: '', tag: document.createElement('i') }); mesh = f.mesh; }
    const tag = document.createElement('div'); tag.className = 'tag foe'; marks.append(tag); state.foes.push({ data: d, mesh, tag, pos: new THREE.Vector3(W / 2 - 2.2 - k * 1.5, 0, -0.6 + (k % 2) * 1.3), h: sh ? sh.h : 2.2 }); });
  if (hs.signs.length || hs.foes.length) { const p = document.createElement('p'); p.id = 'hunts'; p.textContent = 'Hunts here: ' + [...new Set(hs.foes.map((f) => `${f.kindName} (${f.when || 'always'}). Counter: ${f.counter}`)), ...hs.signs.map((x) => `${x.what}${x.counter ? '. Counter: ' + x.counter : ''}`)].join(' · '); document.body.append(p); }
  party.push(new Fig('rafe', -0.4, 1.9), new Fig('merrick', -1.7, 2.1), new Fig('edda', -3.0, 1.9));
  $('title').textContent = s.name; $('sub').textContent = z.name.replace(/^Z\w+, /, '');
  state.ready = true;
}

const walkable = (x, z) => Math.abs(x) <= W / 2 - 0.2 && z >= -D / 2 + (state.indoor ? 1.9 : 0.4) && z <= D / 2 - 0.2;
function talk() {
  const lead = party[0]; let best = null, bd = 2.2;
  for (const p of state.people) { const d = p.fig.pos.distanceTo(lead.pos); if (d < bd) { bd = d; best = p; } }
  if (!best) { say('Nobody is near enough to speak to.'); return null; }
  say(best.line ? `${best.name}: "${best.line}"` : `${best.name}. ${best.who}`); return best.name;
}
function step(dt) {
  if (!state.ready) return; tNow += dt;
  if (mode === 'walk' && state.foes.length && state.slice && tNow > 0.5 && state.foes.some((f) => f.pos.distanceTo(party[0].pos) < 2.6)) startFight();
  if (mode === 'fight' && fight) { const was = fight.waiting; fight.tick(dt); take(); if (fight && fight.waiting !== was) drawOrders(); }
  const lead = party[0]; let dx = 0, dz = 0;
  if (keys.arrowleft || keys.a) dx -= 1; if (keys.arrowright || keys.d) dx += 1; if (keys.arrowup || keys.w) dz -= 1; if (keys.arrowdown || keys.s) dz += 1;
  if (mode === 'fight') dx = dz = 0;
  if (dx || dz) { const L = Math.hypot(dx, dz), nx = lead.pos.x + dx / L * 0.6, nz = lead.pos.z + dz / L * 0.6; if (walkable(nx, nz)) lead.to = new THREE.Vector3(nx, 0, nz); else if (walkable(nx, lead.pos.z)) lead.to = new THREE.Vector3(nx, 0, lead.pos.z); }
  for (let i = 1; i < party.length; i++) { const a = party[i - 1], b = party[i]; if (a.pos.distanceTo(b.pos) > 1.35) b.to = a.pos.clone().add(new THREE.Vector3(-a.face * 1.1, 0, i % 2 ? 0.25 : -0.2)); }
  for (const f of party) f.update(dt); for (const p of state.people) p.fig.update(dt);
  for (const e of state.exits) if (!leaving && tNow > 1 && Math.hypot(lead.pos.x - e.pos.x, lead.pos.z - e.pos.z) < 0.75) { leaving = true; say('To ' + e.name + '.'); if (!step.still) setTimeout(() => { location.hash = `#${e.id}`; location.reload(); }, 500); state.leftTo = e.id; }
  for (let i = lunges.length - 1; i >= 0; i--) { const l = lunges[i]; l.t += dt; const off = l.dir * Math.sin(Math.min(1, l.t / 0.5) * Math.PI) * 0.55; if (l.base == null) l.mesh.position.x += off; else l.mesh.position.x = l.base + off; if (l.t >= 0.5) lunges.splice(i, 1); }
  if (state.lamp) state.lamp.intensity = 24 + Math.sin(tNow * 9) * 1.6 + Math.sin(tNow * 23) * 1.1;
  camAt.lerp(new THREE.Vector3(lead.pos.x * 0.55, 0, 0.3), Math.min(1, dt * 2.2));
  camera.position.set(camAt.x, 9.4, camAt.z + 13.2); camera.lookAt(camAt.x, 1.0, camAt.z - 0.8);
  if (window.__place.draw !== false) frame.render(tNow, camera.position.distanceTo(new THREE.Vector3(camAt.x, 1, lead.pos.z)), 0);
  const r = canvas.getBoundingClientRect(), v = new THREE.Vector3();
  const put = (el, pos, dy) => { v.copy(pos); v.y += dy; v.project(camera); el.style.left = Math.max(70, Math.min(r.width - 70, (v.x + 1) / 2 * r.width)) + 'px'; el.style.top = ((1 - v.y) / 2 * r.height) + 'px'; };
  for (const p of state.people) put(p.tag, p.fig.pos, 2.35 * (p.fig.small || 1));
  for (const f of state.foes) { put(f.tag, f.pos, f.h + 0.2); const u = fight && fight.unit(f.data.id); f.tag.textContent = u ? (u.down ? '' : `${f.data.kindName} ${u.hp}/${u.max}`) : f.data.kindName; } for (const e of state.exits) put(e.tag, e.pos, 0);
}
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(1, 1280 / w); const Wp = Math.max(2, Math.round(w * k)), Hp = Math.max(2, Math.round(h * k)); renderer.setSize(Wp, Hp, false); camera.aspect = Wp / Hp; camera.updateProjectionMatrix(); frame.size(Wp, Hp); }
addEventListener('resize', resize);
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'e') talk(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointerdown', (e) => { if (!state.ready) return; const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) && walkable(p.x, p.z)) party[0].to = p; });
let lastT = 0; function loop(ms) { const dt = Math.min(0.05, (ms - lastT) / 1000 || 0.016); lastT = ms; step(dt); requestAnimationFrame(loop); }

window.__place = { step, party, state, talk, order, get book() { return book; }, get fight() { return fight; }, get mode() { return mode; },
  auto() { let n = 0; while (fight && !fight.over && n++ < 4000) { const id = fight.tick(0.1); take(); if (id) { const o = fight.options(id).filter((x) => !x.why && x.targets.length); const pick = o.find((x) => ['thrust', 'over', 'swing'].includes(x.id)) || o[0]; fight.act(id, pick.id, pick.targets[0]); take(); } } return fight && fight.over ? fight.over.result : null; } };
(async () => {
  if (!zoneId) zoneId = await zoneFor(placeId);
  const z = zoneId && await loadZone(zoneId), ways = zoneId && await loadWays(zoneId);
  state.rules = await loadRules(); state.slice = await loadSlice();
  if (!z || !z.sheets.get(placeId)) { say(`No sheet for ${placeId}.`); $('title').textContent = 'No such place'; return; }
  build(z, ways); resize(); step.still = location.search.includes('still'); for (let i = 0; i < 3; i++) step(0.016);
  if (!step.still) requestAnimationFrame(loop);
  book = await openBook({ zone: zoneId, part: 'winter', rng: makeRng(placeId.length * 7919 + 13), mod: 2, say, where: () => placeId, canSearch: () => true });
})();
