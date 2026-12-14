// The Old Causeway: a party of three that walks, and one fight on the field. A test of the look and the rules.
import * as THREE from '../vendor/three.module.js';
import { sheet, ANIM, SHEET_COLS, SHEET_ROWS } from './art.js';
import { buildWorld, buildAsh, walkable, WALL_X, ROAD_HALF } from './world.js';
import { Frame } from './post.js';
import { Fight, makeRng, FORMS } from './fight.js';
import { openBook } from './book.js';
import { Talk, loadTalk, TALK_CSS } from './talk.js';
import { loadLevels } from './levels.js';

const PX = 0.015, $ = (id) => document.getElementById(id);
const canvas = $('view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1);
const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
scene.fog = new THREE.FogExp2(0x24282b, 0.0125);
const camera = new THREE.PerspectiveCamera(31, 16 / 9, 2, 700);
buildWorld(root); const ash = buildAsh(root); const frame = new Frame(renderer, scene, root, camera);

// ---- figures: a sheet of pixels on an upright card
const sheets = {}; const getSheet = (k) => sheets[k] || (sheets[k] = sheet(k));
class Fig {
  constructor(kind, x, z) {
    this.kind = kind; this.setSheet(kind); this.pos = new THREE.Vector3(x, 0, z); this.to = null; this.face = 1; this.t = Math.random() * 3; this.act = null; this.actT = 0; this.down = false; this.downT = 0; this.flash = 0; this.speed = 2.3; this.off = new THREE.Vector3(); this.dist = 0; this.ready = false; this.aim = null; this.home = 0; this.charge = false;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.55; this.shadow = sh; root.add(sh);
  }
  setSheet(kind) {
    const s = getSheet(kind); this.s = s; const t = new THREE.CanvasTexture(s.canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / SHEET_COLS, 1 / SHEET_ROWS); this.tex = t;
    const g = new THREE.PlaneGeometry(s.fw * PX, s.fh * PX); g.translate(4 * PX, s.fh * PX / 2 - 10 * PX, 0);
    const old = this.mesh; this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); this.mesh.rotation.x = -0.2; root.add(this.mesh); if (old) root.remove(old);
  }
  play(act, dur = 0.5) { this.act = act; this.actT = dur; this.actD = dur; }
  update(dt) {
    this.t += dt; let moving = false, mf = 0;
    if (this.to && !this.down) { const d = this.to.clone().sub(this.pos); d.y = 0; const L = d.length(); if (L > 0.04) { const st = Math.min(L, this.speed * dt); this.pos.addScaledVector(d.normalize(), st); this.dist += st; moving = true; if (Math.abs(d.x) > 0.3 && (!this.ready || L > 0.5)) mf = d.x > 0 ? 1 : -1; } else this.to = null; }
    // facing: toward whoever is being struck at, else the way it walks, else the way its place in the line looks
    if (!this.down) { if (this.aim) { this.aimT -= dt; const dx = this.aim.pos.x + this.aim.off.x - this.pos.x; if (Math.abs(dx) > 0.05) this.face = dx > 0 ? 1 : -1; if (this.aimT <= 0) this.aim = null; } else if (mf) this.face = mf; else if (this.ready && this.home) this.face = this.home; }
    const fr = (name, k) => ANIM[name][0] + Math.min(ANIM[name][1] - 1, Math.floor(k * ANIM[name][1]));
    let col = fr(this.ready ? 'ready' : 'idle', (this.t * 0.45) % 1);
    if (moving) col = fr('walk', (this.dist / (this.kind.startsWith('ork') ? 1.75 : 1.55)) % 1);
    if (this.act) { this.actT -= dt; const k = Math.min(0.999, 1 - this.actT / this.actD); if (this.act === 'attack') col = fr('attack', k); if (this.act === 'wind') col = ANIM.attack[0] + Math.round(ANIM.attack[1] * 0.22); if (this.act === 'hurt') col = fr('hurt', k); if (this.actT <= 0 && this.act !== 'wind') { this.act = this.winding ? 'wind' : null; this.actT = this.actD = 99; } }
    if (this.down) { this.downT += dt; col = fr('fall', Math.min(0.999, this.downT / (this.kind.startsWith('ork') ? 1.15 : 1.5))); } else this.downT = 0;
    this.tex.offset.set((col % SHEET_COLS) / SHEET_COLS, 1 - (Math.floor(col / SHEET_COLS) + 1) / SHEET_ROWS);
    this.mesh.position.copy(this.pos).add(this.off); this.mesh.scale.x = this.face; this.shadow.position.set(this.pos.x + this.off.x, 0.03, this.pos.z + 0.08); this.shadow.scale.x = this.down ? 1 + 0.9 * Math.min(1, this.downT / 1.1) : 1;
    this.flash = Math.max(0, this.flash - dt * 4); this.mesh.material.emissive.setRGB(this.flash, this.flash * 0.25, this.flash * 0.15);
  }
}

// ---- the party and the pack
const party = { rafe: new Fig('rafe', -24, 0.2), merrick: new Fig('merrick', -25.6, -0.3), edda: new Fig('edda', -27.2, 0.4) };
const orks = { ork1: new Fig('ork-cleaver', WALL_X - 0.9, -2.6), ork2: new Fig('ork-cleaver', WALL_X + 2.2, -1.4), ork3: new Fig('ork-shield', WALL_X + 3.4, -2.9) };
for (const o of Object.values(orks)) { o.face = -1; o.speed = 2.1; }
const figs = { ...party, ...orks };
const lamp = new THREE.PointLight(0xffa860, 13, 22, 1.5); root.add(lamp);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); root.add(glow);
const trail = []; const keys = {}; let dest = null, mode = 'walk', fight = null, data = null, tNow = 0, queue = [], busy = 0, hurtFx = 0, seed = (Date.now() & 0xffff) + 1, pick = null;
const camAt = new THREE.Vector3(-22, 0, 0);

// ---- blood. A blow throws drops away from the striker; they fall, and where they land the road keeps the stain.
// Shown only: it changes nothing in the rules. (Ork blood is drawn a darker red: new, the lore does not give its colour.)
const later = []; const after = (s, fn) => later.push({ at: tNow + s, fn });
const N_DROPS = 360, dropPos = new Float32Array(N_DROPS * 3).fill(-99), dropCol = new Float32Array(N_DROPS * 3), drops = []; let dropI = 0;
const dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3)); dropGeo.setAttribute('color', new THREE.BufferAttribute(dropCol, 3));
const dropPts = new THREE.Points(dropGeo, new THREE.PointsMaterial({ size: 0.11, sizeAttenuation: true, vertexColors: true })); dropPts.frustumCulled = false; root.add(dropPts);
function stainTex(seedN) { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'), r = makeRng(seedN); const blob = (cx, cy, rad) => { for (let yy = -rad; yy <= rad; yy++) for (let xx = -rad; xx <= rad; xx++) if (xx * xx + yy * yy <= rad * rad + r() * rad) x.fillRect(Math.round(cx + xx), Math.round(cy + yy), 1, 1); };
  x.fillStyle = '#fff'; blob(24, 24, 5 + r() * 4); for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = 6 + r() * 14; blob(24 + Math.cos(a) * d, 24 + Math.sin(a) * d, 0.6 + r() * 2.6 * (1 - d / 24)); } const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }
const stainTexes = [1, 2, 3, 4, 5, 6].map(stainTex), stains = [], stainGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); let stainN = 0;
function stain(x, z, size, ork, grow, ang, stretch) { if (Math.abs(z) > ROAD_HALF + 0.2 && x < WALL_X - 1) return null; let m;
  if (stains.length < 170) { m = new THREE.Mesh(stainGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); root.add(m); stains.push(m); } else { for (let i = 0; i < stains.length; i++) { m = stains[stainN++ % stains.length]; if (!m.userData.keep) break; } }
  m.material.map = stainTexes[Math.floor(Math.random() * stainTexes.length)]; m.material.opacity = 0.9; m.material.needsUpdate = true; m.userData = { size, grow: grow ? 0.12 : 1, age: 0, ork: !!ork, st: stretch || 1, rate: grow || 0.22, keep: size > 0.8 };
  m.position.set(x, 0.025 + stains.indexOf(m) * 0.0003, z); m.rotation.y = ang === undefined ? Math.random() * 6.283 : ang; m.scale.set(size * m.userData.grow * m.userData.st, 1, size * m.userData.grow); m.visible = true; return m; }
// fresh blood is bright and wet; it darkens as it dries. Fast drops leave a streak along the way they flew.
const FRESH = [new THREE.Color(0x6a0c09), new THREE.Color(0x520a0a)], DRY = [new THREE.Color(0x400908), new THREE.Color(0x340808)];
function spray(at, dir, n, ork, force = 1, cone = 1) { for (let i = 0; i < n; i++) { const k = dropI++ % N_DROPS, s = (1.0 + Math.random() * Math.random() * 5.2) * force, up = 0.5 + Math.random() * 3.4, side = (Math.random() - 0.5) * 2.2 * cone;
    drops[k] = { v: new THREE.Vector3(dir.x * s - dir.z * side, up, dir.z * s + dir.x * side + (Math.random() - 0.3) * 0.8 * cone), ork, live: true }; dropPos[k * 3] = at.x + (Math.random() - 0.5) * 0.16; dropPos[k * 3 + 1] = at.y + (Math.random() - 0.5) * 0.3; dropPos[k * 3 + 2] = at.z + 0.1;
    const b = 0.75 + Math.random() * 0.5; dropCol[k * 3] = (ork ? 0.22 : 0.32) * b; dropCol[k * 3 + 1] = 0.015 * b; dropCol[k * 3 + 2] = 0.01 * b; } }
// the red haze where a blow lands: a few soft motes that hang for a third of a second
const N_MIST = 48, mistPos = new Float32Array(N_MIST * 3).fill(-99), mist = []; let mistI = 0; const mistGeo = new THREE.BufferGeometry(); mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
const mistPts = new THREE.Points(mistGeo, new THREE.PointsMaterial({ size: 0.2, sizeAttenuation: true, color: 0x5a0b09, transparent: true, opacity: 0.38, depthWrite: false })); mistPts.frustumCulled = false; root.add(mistPts);
function haze(at, dir, n) { for (let i = 0; i < n; i++) { const k = mistI++ % N_MIST; mist[k] = { v: new THREE.Vector3(dir.x * (0.4 + Math.random()) + (Math.random() - 0.5) * 0.8, 0.2 + Math.random() * 0.8, dir.z * 0.5 + (Math.random() - 0.5) * 0.6), life: 0.25 + Math.random() * 0.2 }; mistPos[k * 3] = at.x + (Math.random() - 0.5) * 0.25; mistPos[k * 3 + 1] = at.y + (Math.random() - 0.5) * 0.3; mistPos[k * 3 + 2] = at.z + 0.12; } }
let dripT = 0;
function bleed(dt) { for (let k = 0; k < N_DROPS; k++) { const d = drops[k]; if (!d || !d.live) continue; d.v.y -= 9.8 * dt; dropPos[k * 3] += d.v.x * dt; dropPos[k * 3 + 1] += d.v.y * dt; dropPos[k * 3 + 2] += d.v.z * dt;
    if (dropPos[k * 3 + 1] <= 0.03) { d.live = false; const sp = Math.hypot(d.v.x, d.v.z); if (Math.random() < 0.7) stain(dropPos[k * 3], dropPos[k * 3 + 2], 0.1 + Math.random() * 0.26, d.ork, 0, -Math.atan2(d.v.z, d.v.x), 1 + Math.min(2.6, sp * 0.55)); dropPos[k * 3 + 1] = -99; } }
  for (let k = 0; k < N_MIST; k++) { const m = mist[k]; if (!m) continue; m.life -= dt; if (m.life <= 0) { mistPos[k * 3 + 1] = -99; mist[k] = null; continue; } m.v.multiplyScalar(1 - dt * 3); mistPos[k * 3] += m.v.x * dt; mistPos[k * 3 + 1] += m.v.y * dt; mistPos[k * 3 + 2] += m.v.z * dt; }
  dropGeo.attributes.position.needsUpdate = true; dropGeo.attributes.color.needsUpdate = true; mistGeo.attributes.position.needsUpdate = true;
  for (const m of stains) { if (!m.visible) continue; const u = m.userData; u.age += dt; if (u.grow < 1) { u.grow = Math.min(1, u.grow + dt * u.rate); const g = u.size * (0.12 + 0.88 * Math.sqrt(u.grow)); m.scale.set(g * u.st, 1, g); } const k = Math.min(1, u.age / 26), i = u.ork ? 1 : 0; m.material.color.copy(FRESH[i]).lerp(DRY[i], k); m.material.opacity = 0.92 - 0.1 * k; }
  // the badly hurt drip where they stand and where they walk
  dripT -= dt; if (dripT <= 0 && fight) { dripT = 0.5; for (const u of [...fight.party, ...fight.enemies]) { const f = figs[u.id]; if (!f || u.down || u.hp > u.max * 0.5 || Math.random() > (u.hp <= u.max * 0.25 ? 0.6 : 0.3)) continue; const ork = f.kind.startsWith('ork'); stain(f.pos.x + f.off.x + (Math.random() - 0.5) * 0.35, f.pos.z + 0.1 + (Math.random() - 0.5) * 0.25, 0.07 + Math.random() * 0.1, ork); if (Math.random() < 0.5) spray(new THREE.Vector3(f.pos.x + f.off.x, 0.9, f.pos.z), new THREE.Vector3(0, 0, 0), 1, ork, 0, 0.2); } } }
// under the fallen: two pools that spread slowly and run together, never a clean round
function pool(f) { const ork = f.kind.startsWith('ork'), x = f.pos.x + f.off.x - f.face * 0.55, z = f.pos.z + 0.12; stain(x, z, 1.3 + Math.random() * 0.4, ork, 0.1, Math.random() * 6.283, 1.25); stain(x + (Math.random() - 0.5) * 0.7, z + 0.15 + Math.random() * 0.2, 0.9 + Math.random() * 0.5, ork, 0.07, Math.random() * 6.283, 1.5); }
function clearBlood() { for (const m of stains) { m.visible = false; m.userData.keep = false; } for (let k = 0; k < N_MIST; k++) { mistPos[k * 3 + 1] = -99; mist[k] = null; } for (let k = 0; k < N_DROPS; k++) { dropPos[k * 3 + 1] = -99; if (drops[k]) drops[k].live = false; } later.length = 0; }
// a blow that lands: the struck one staggers back and gives ground for a moment, then comes back to the line. Shown only.
let stop = 0, shake = 0;
function struck(a, b, dmg, crit) { const dir = b.pos.clone().sub(a.pos).setY(0); if (dir.lengthSq() < 0.01) dir.set(a.face, 0, 0); dir.normalize(); const ork = b.kind.startsWith('ork'), at = new THREE.Vector3(b.pos.x - dir.x * 0.15, ork ? 1.25 : 1.15, b.pos.z);
  b.flash = 0.14; b.play('hurt', 0.72); b.knock = { t: 0, dir, amt: Math.min(0.75, 0.3 + dmg * 0.035) * (crit ? 1.4 : 1) };
  haze(at, dir, crit ? 14 : 8); spray(at, dir, Math.round(Math.min(90, 14 + dmg * 4) * (crit ? 1.5 : 1)), ork, crit ? 1.35 : 1);
  spray(at, new THREE.Vector3(-dir.x, 0, -dir.z), Math.round(3 + dmg * 0.5), ork, 0.45);                               // a little comes back along the blade
  if (dmg >= 9 || crit) after(0.13, () => spray(at, dir, Math.round(8 + dmg), ork, 0.7, 0.5));                           // a second, weaker pulse from a deep wound
  stain(b.pos.x + dir.x * 0.3, b.pos.z + 0.1, 0.22 + dmg * 0.025, ork, 0.5);
  stop = crit ? 0.11 : 0.06; shake = Math.min(1, 0.35 + dmg * 0.04); }

// ---- the formation: chosen on the road at any time (keys Z X C V, or the list); in a fight it is called as an order
let form = 'file'; const formsEl = $('forms'), FKEYS = { z: 'file', x: 'wall', c: 'wedge', v: 'ring' };
function drawForms() { if (!formsEl) return; const cur = fight ? fight.form : form; formsEl.innerHTML = '<h2>Formation</h2>' + Object.entries(FORMS).map(([k, f]) => `<button data-f="${k}" class="${k === cur ? 'on' : ''}" ${mode === 'fight' ? 'disabled' : ''}><b>${Object.keys(FKEYS).find((x) => FKEYS[x] === k).toUpperCase()}</b> ${f.name}<small>${f.says}</small><small class="suits">Suits: ${f.suits}</small></button>`).join('') + (mode === 'fight' ? '<p>In a fight, a formation is called as an order.</p>' : ''); }
function setForm(k) { if (!FORMS[k] || mode === 'fight') return; form = k; trail.length = 0; drawForms(); }
if (formsEl) formsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.f) setForm(b.dataset.f); });
// where each of the standing party stands, for a leader at the origin facing +x: [back, side]
const SLOTS = { file: [[0, 0], [-1.55, -0.35], [-3.1, 0.3]], wall: [[0, 0], [-0.15, -1.7], [-0.15, 1.7]], wedge: [[0.5, 0], [-0.95, -1.15], [-0.95, 1.15]], ring: [[0, 0], [-2.3, -0.1], [-1.15, 0.45]] };

// ---- the ledger (HUD)
const ledger = $('ledger'), orders = $('orders'), tell = $('tell'), note = $('note'), marks = $('marks');
function say(text, kind) { const p = document.createElement('p'); p.textContent = text; if (kind) p.className = kind; note.prepend(p); while (note.children.length > 4) note.lastChild.remove(); }
function drawLedger() {
  if (!fight) { ledger.innerHTML = ''; return; }
  ledger.innerHTML = fight.party.map((u) => `<div class="row${u.down ? ' down' : ''}${fight.waiting === u.id ? ' ready' : ''}"><span class="nm">${u.name}</span><span class="hp">${u.down ? 'down' : u.hp + ' of ' + u.max}</span><span class="g"><i style="width:${Math.round(u.gauge)}%"></i></span><span class="st">${u.wind ? 'winding up' : u.guard ? 'guarding' : u.braced ? 'braced' : u.held ? 'holding' : ''}</span></div>`).join('');
}
const where = (e) => fight.flanker() === e ? 'behind you' : fight.engagedAll().includes(e) ? 'in front' : e.flank === 1 ? 'going wide' : 'in the file';
function drawOrders() {
  if (!fight || !fight.waiting || busy > 0 || queue.length) { orders.hidden = true; return; }
  const u = fight.unit(fight.waiting), ops = fight.options(u.id); orders.hidden = false;
  if (pick) { const o = ops.find((x) => x.id === pick); orders.innerHTML = `<h2>${o.name}: at which?</h2>` + o.targets.map((id, i) => { const e = fight.unit(id); return `<button data-t="${id}"><b>${i + 1}</b> ${e.name}, ${where(e)} <small>${e.hp} of ${e.max}</small></button>`; }).join('') + '<button data-t="">back</button>'; return; }
  orders.innerHTML = `<h2>${u.name}</h2><p class="role">${u.role}</p>` + ops.map((o, i) => `<button data-a="${o.id}" ${o.why ? 'disabled' : ''} class="${o.joint ? 'joint' : ''}"><b>${i + 1}</b> ${o.name}<small>${o.why || o.says}</small></button>`).join('');
}
function choose(actId) { const u = fight.unit(fight.waiting), o = fight.options(u.id).find((x) => x.id === actId); if (!o || o.why) return; if (o.targets.length > 1) { pick = actId; drawOrders(); return; } order(actId, o.targets[0]); }
function order(actId, target) { pick = null; const id = fight.waiting; fight.act(id, actId, target); take(); drawOrders(); }
orders.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) choose(b.dataset.a); else if (b.dataset.t !== undefined) { if (b.dataset.t) order(pick, b.dataset.t); else { pick = null; drawOrders(); } } });

// ---- the fight, shown: the rules hand back events, and each is played on the field in turn
function take() { while (fight.events.length) queue.push(fight.events.shift()); }
function layout() {
  const fx = fight.fx, alive = fight.party.filter((u) => !u.down), S = SLOTS[fight.form], two = FORMS[fight.form].front === 2; alive.forEach((u, i) => { figs[u.id].home = fight.form === 'ring' && i === 1 && alive.length > 1 ? -1 : 1; if (figs[u.id].charge) return; figs[u.id].to = new THREE.Vector3(fx + S[i][0], 0, S[i][1]); });
  let q = 0; for (const e of fight.enemies) { if (e.down) continue; const f = figs[e.id]; if (f.charge) { if (!(e.flank > 0)) q++; continue; } if (e.flank === 1) f.to = new THREE.Vector3(fx - 0.6, 0, -2.7); else if (e.flank >= 2) { const back = Math.min(...alive.map((u, i) => S[i][0])); f.to = new THREE.Vector3(fx + back - 2.1, 0, -0.4); f.home = 1; } else { const dead = fight.enemies.filter((x) => x.down && !(x.flank > 0)).length; const lone = fight.enemies.filter((x) => !x.down && !(x.flank > 0)).length < 2, ahead = fight.form === 'wedge' ? 0.5 : 0; f.home = -1;
      if (two && q < 2 && !lone) f.to = new THREE.Vector3(fx + ahead + 2.2 - dead * 0.5, 0, q === 0 ? -1.0 : 1.0); else if (two && q >= 2) f.to = new THREE.Vector3(fx + ahead + 4.2 + (q - 2) * 1.9, 0, 0.2);
      else f.to = new THREE.Vector3(fx + ahead + 2.15 + q * 1.9 - dead * 0.25, 0, (q ? (q % 2 ? -0.5 : 0.4) : 0) + [0, 1.35, -1.35][Math.min(2, dead)]); q++; } }
}
function floater(id, text, cls) { const d = document.createElement('div'); d.className = 'fl ' + (cls || ''); d.textContent = text; d.dataset.id = id; d.dataset.t0 = tNow; marks.append(d); }
let talk = null, levels = null;
const NAMES = { rafe: 'Rafe', merrick: 'Merrick', edda: 'Edda' };
// what the fight was worth and who has grown, as lines for the card that ends it
function tally() { if (!levels || !fight) return ''; const got = levels.award(levels.worth(fight.enemies.map((u) => u.challenge || '1/2')), fight.party.map((u) => u.id));
  let h = `<p class="k">What it was worth</p><p>${got.total} in all, ${got.each} each. ${Object.keys(NAMES).map((id) => `${NAMES[id]}: level ${levels.who[id].level}, ${levels.toNext(id)} to the next`).join('. ')}.</p>`;
  for (const u of got.ups) h += `<p class="k">${NAMES[u.id]} is level ${u.level}</p><p>${u.hp} more hit points. ${u.own ? `<b>${u.own.name}.</b> ${u.own.does} ` : ''}${u.learns.filter((x) => !(u.own && /Ability Score|Extra Attack/.test(x))).join('. ')}</p>`; return h; }
// what the party shouts in a fight: each call-out is hung on something that has just happened in the rules
function voice(e) {
  if (!talk || !fight) return; const u = (id) => fight.unit(id), hero = (id) => u(id) && u(id).side === 'party';
  if (e.t === 'callout') talk.call(e.seen ? 'flank_seen' : 'flank_unseen', e.seen ? { who: e.id, every: 0 } : { every: 0 });
  else if (e.t === 'flank' && e.step === 2) talk.call('flank_arrives', { every: 0 });
  else if (e.t === 'wind') talk.call('wind', { who: e.id });
  else if (e.t === 'joint') talk.call('joint', { every: 0 });
  else if (e.t === 'form') talk.call('form', { every: 0 });
  else if (e.t === 'cough') talk.call('cough', { every: 12 });
  else if (e.t === 'stake') talk.call('stake', { who: 'edda', every: 0 });
  else if (e.t === 'say' && /shield|board/i.test(e.text || '') && hero(e.id)) talk.call('guard', { who: 'rafe' });
  else if (e.t === 'say' && /reads|counts|will do next/i.test(e.text || '')) talk.call('count', { who: 'rafe' });
  else if (e.t === 'down') { if (hero(e.id)) talk.call('ally_down', { not: e.id, every: 0 }); else talk.call('enemy_down', { every: 3 }); }
  else if (e.t === 'attack') { const a = u(e.from), b = u(e.to);
    if (a && a.side === 'party') { if (e.act === 'count' || /count/i.test(e.name || '')) talk.call('count', { who: 'rafe' }); else if (/hook/i.test(e.name || '') && e.hit) talk.call('hook', { who: 'merrick' }); else if (/swing/i.test(e.name || '') && e.hit) talk.call('swing_hit', { every: 4 }); else if (!e.hit) talk.call('miss', { who: e.from, every: 9 }); }
    else if (b && b.side === 'party' && e.hit && !b.down) talk.call(b.hp < b.max / 2 ? 'badly_hurt' : 'hit_taken', { who: e.to, every: 6 }); }
  else if (e.t === 'end' && e.result === 'won') talk.call('won', { every: 0 });
}
function playEvent(e) {
  voice(e);
  busy = 0.25;
  if (e.t === 'tell') { tell.textContent = e.text; tell.classList.add('on'); busy = 0.1; }
  else if (e.t === 'ready') busy = 0;
  else if (e.t === 'attack') { const a = figs[e.from], b = figs[e.to]; const gap = b.pos.clone().sub(a.pos).setY(0), far = gap.length() > 2.5, sp = a.speed; let wait = 0;
    if (far) { const d = gap.clone().normalize(), spot = b.pos.clone().addScaledVector(d, -1.5); spot.z = Math.min(ROAD_HALF - 0.5, b.pos.z + 1.0); wait = Math.min(1.1, a.pos.distanceTo(spot) / 6) + 0.05; a.charge = true; a.speed = 6; a.to = spot; }
    a.aim = b; a.aimT = wait + 1.2; busy = wait + 0.95;
    after(wait, () => { a.play('attack', 0.8); a.lunge = { t: 0, dir: b.pos.clone().sub(a.pos).setY(0).normalize() }; });
    if (far) after(wait + 0.9, () => { a.charge = false; a.speed = sp; if (fight) layout(); });
    after(wait + 0.38, () => { if (e.hit) { struck(a, b, e.dmg, e.crit); floater(e.to, String(e.dmg), e.crit ? 'crit' : ''); if (fight.unit(e.to).side === 'party') hurtFx = 1; } else floater(e.to, 'miss', 'miss'); });
    say(`${fight.unit(e.from).name}: ${e.name}. ${e.roll}${e.adv ? ' (the better of two)' : ''} and ${e.total - e.roll} is ${e.total} against ${e.ac}: ${e.crit ? 'a killing stroke, ' : ''}${e.hit ? e.dmg + ' blood.' : 'turned.'}`, fight.unit(e.from).side); }
  else if (e.t === 'down') { figs[e.id].down = true; figs[e.id].act = null; { const f = figs[e.id], ork = f.kind.startsWith('ork'); spray(new THREE.Vector3(f.pos.x, 1.2, f.pos.z), new THREE.Vector3(-f.face, 0, 0), 26, ork, 0.8); after(ork ? 0.62 : 1.2, () => { shake = Math.max(shake, ork ? 0.6 : 0.25); spray(new THREE.Vector3(f.pos.x - f.face * 0.7, 0.25, f.pos.z), new THREE.Vector3(-f.face, 0, 0), 14, ork, 0.5); }); after(ork ? 0.9 : 1.5, () => pool(f)); } say(fight.unit(e.id).name + ' is down.', 'down'); busy = 0.9; }
  else if (e.t === 'stake') { const b = figs[e.to]; struck(party.edda, b, e.dmg, false); floater(e.to, String(e.dmg)); say(`It runs onto Edda's stake: ${e.dmg} blood.`, 'party'); busy = 0.6; }
  else if (e.t === 'wind') { figs[e.id].play('wind', 99); say(e.text, 'party'); }
  else if (e.t === 'intent') { floater(e.id, e.text, 'intent'); busy = 0.05; }
  else if (e.t === 'joint') { say('The Hang: Rafe drops his point and takes the shield rim in both hands.', 'joint'); busy = 0.6; }
  else if (e.t === 'flank') { tell.textContent = e.text; say(e.text, 'enemy'); if (e.step === 2 && fight.unit(e.id).shield === undefined) 0; busy = 0.9; }
  else if (e.t === 'form') { say(e.text, 'joint'); tell.textContent = FORMS[e.form].name + ': ' + FORMS[e.form].says; drawForms(); busy = 0.7; }
  else if (e.t === 'end') { endFight(e); busy = 0; }
  else if (e.text) { if (!e.quiet) say(e.text, e.t === 'cough' ? 'cough' : ''); if (/splits/.test(e.text)) figs[e.id].setSheet('ork-bare'); busy = e.quiet ? 0.05 : 0.3; }
  for (const u of fight.party) { figs[u.id].winding = !!u.wind; if (!u.wind && figs[u.id].act === 'wind') figs[u.id].act = null; }
  layout();
}
function startFight() {
  mode = 'fight'; dest = null; if (talk) talk.call('start', { who: 'rafe', tag: 'passage', every: 0 }); for (const f of Object.values(figs)) f.ready = true; for (const f of Object.values(party)) f.speed = 2.3; for (const o of Object.values(orks)) o.home = -1; fight = new Fight({ ...data, form, party: data.party.map((u) => { const g = levels ? levels.grown(u.id) : { hp: 0, atk: 0 }; return { ...u, hp: u.hp + g.hp, atk: u.atk + g.atk, gains: levels ? levels.gains(u.id) : [] }; }) }, makeRng(seed++)); fight.fx = Math.min(party.rafe.pos.x + 1, WALL_X - 7.5); take(); layout();
  drawForms(); $('hint').hidden = true; say('The den has gone quiet. Then they come out of the gap.', 'enemy'); document.body.classList.add('fighting');
}
function endFight(e) {
  for (const f of Object.values(figs)) f.ready = false; mode = e.result; tell.classList.remove('on'); document.body.classList.remove('fighting');
  const c = $('card'); c.hidden = false;
  c.innerHTML = e.result === 'won' ? `<h1>The gap is open</h1><p class="k">What it cost</p>${e.costs.map((x) => `<p>${x}</p>`).join('')}<p class="k">What was found</p><p>${e.finds}</p>${tally()}<button id="again">Fight it again</button>` : `<h1>The road keeps them</h1><p>Nobody is left standing on the Causeway.</p><button id="again">Go back to the last marker</button>`;
  $('again').onclick = reset; form = fight.form; drawForms();
}
function reset() {
  $('card').hidden = true; mode = 'walk'; for (const f of Object.values(figs)) f.ready = false; fight = null; queue = []; busy = 0; note.innerHTML = ''; marks.innerHTML = ''; tell.textContent = ''; pick = null; trail.length = 0; $('hint').hidden = false; clearBlood();
  const P = { rafe: [-2, 0.2], merrick: [-3.6, -0.3], edda: [-5.2, 0.4] }, O = { ork1: [WALL_X - 0.9, -2.6, 'ork-cleaver'], ork2: [WALL_X + 2.2, -1.4, 'ork-cleaver'], ork3: [WALL_X + 3.4, -2.9, 'ork-shield'] };
  for (const k in P) { const f = figs[k]; f.pos.set(P[k][0], 0, P[k][1]); f.to = null; f.down = false; f.act = null; f.face = 1; f.knock = null; f.aim = null; f.home = 0; f.charge = false; f.speed = f.kind.startsWith('ork') ? 2.1 : 2.3; }
  for (const k in O) { const f = figs[k]; f.pos.set(O[k][0], 0, O[k][1]); f.to = null; f.down = false; f.act = null; f.face = -1; f.knock = null; f.aim = null; f.home = 0; f.charge = false; f.speed = f.kind.startsWith('ork') ? 2.1 : 2.3; if (k === 'ork3') f.setSheet('ork-shield'); }
  drawLedger(); drawOrders(); drawForms();
}

// ---- walking
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; if (FKEYS[e.key.toLowerCase()]) setForm(FKEYS[e.key.toLowerCase()]); if (mode === 'fight' && fight && fight.waiting && /^[1-9]$/.test(e.key)) { const b = orders.querySelectorAll('button')[+e.key - 1]; if (b) b.click(); } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
canvas.addEventListener('pointerdown', (e) => { if (mode !== 'walk') return; const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(ground, p)) { p.x = Math.max(-57, Math.min(WALL_X - 2, p.x)); if (!walkable(p.x, p.z)) p.z = Math.max(-ROAD_HALF + 0.4, Math.min(ROAD_HALF - 0.4, p.z)); dest = p; } });
function walk(dt) {
  const L = party.rafe; let vx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), vz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (vx || vz) { dest = null; const n = Math.hypot(vx, vz), nx = L.pos.x + vx / n * 0.9, nz = L.pos.z + vz / n * 0.9; L.to = walkable(nx, nz) ? new THREE.Vector3(nx, 0, nz) : walkable(nx, L.pos.z) ? new THREE.Vector3(nx, 0, L.pos.z) : walkable(L.pos.x, nz) ? new THREE.Vector3(L.pos.x, 0, nz) : null; }
  else if (dest) L.to = dest.clone(); else L.to = null;
  const last = trail[0]; if (!last || last.distanceTo(L.pos) > 0.2) { trail.unshift(L.pos.clone()); if (trail.length > 60) trail.pop(); }
  const follow = (f, dist) => { let acc = 0; for (let i = 1; i < trail.length; i++) { acc += trail[i].distanceTo(trail[i - 1]); if (acc >= dist) { f.to = trail[i].clone(); return; } } };
  if (form === 'file') { party.merrick.speed = party.edda.speed = 2.3; follow(party.merrick, 1.7); follow(party.edda, 3.3); }
  else { const prev = trail[Math.min(trail.length - 1, 4)], hx = prev ? L.pos.x - prev.x : 1, hz = prev ? L.pos.z - prev.z : 0, n = Math.hypot(hx, hz) || 1, dx = Math.abs(hx) < 0.02 && Math.abs(hz) < 0.02 ? L.face : hx / n, dz = Math.abs(hx) < 0.02 && Math.abs(hz) < 0.02 ? 0 : hz / n;   // the others keep their places about the leader, turned the way he walks
    [party.merrick, party.edda].forEach((f, i) => { const [b, sd] = SLOTS[form][i + 1], o = SLOTS[form][0][0], x = L.pos.x + (b - o) * dx - sd * dz, z = L.pos.z + (b - o) * dz + sd * dx; f.to = new THREE.Vector3(x, 0, walkable(x, z) ? z : Math.max(-ROAD_HALF + 0.5, Math.min(ROAD_HALF - 0.5, z))); f.speed = 2.9; }); }
  if (L.pos.x > WALL_X - 13.5 && data) startFight();
}

// ---- the frame
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(1, 1280 / w); const W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); frame.size(W, H); ash.uniforms.px.value = H / 360; }
addEventListener('resize', resize);
function step(dt) {
  if (stop > 0) { stop -= dt; dt *= 0.05; }
  tNow += dt; for (let i = later.length - 1; i >= 0; i--) if (later[i].at <= tNow) later.splice(i, 1)[0].fn(); bleed(dt);
  if (mode === 'walk') walk(dt);
  if (talk) { if (mode === 'walk') { talk.walk(dt, party.rafe.dist !== talk.seen, 'road'); talk.seen = party.rafe.dist; } talk.frame(dt); }
  if (mode === 'fight') {
    if (busy > 0) busy -= dt; else if (queue.length) { playEvent(queue.shift()); drawOrders(); }
    else { const settled = Object.values(figs).every((f) => !f.to || f.down); if (settled || true) { const was = fight.waiting; fight.tick(dt); take(); if (fight.waiting !== was) drawOrders(); } }
    drawLedger();
  }
  for (const f of Object.values(figs)) { f.off.set(0, 0, 0); if (f.lunge) { f.lunge.t += dt; f.off.addScaledVector(f.lunge.dir, Math.sin(Math.min(1, f.lunge.t / 0.8) * Math.PI) * 0.35); if (f.lunge.t >= 0.8) f.lunge = null; }
    if (f.knock) { f.knock.t += dt; const u = f.knock.t / 0.72, k = u < 0.22 ? 1 - Math.pow(1 - u / 0.22, 2) : Math.pow(Math.max(0, 1 - (u - 0.22) / 0.78), 1.6); f.off.addScaledVector(f.knock.dir, f.knock.amt * k); if (u >= 1 || f.down) f.knock = f.down ? f.knock : null; if (f.down) f.knock.t = Math.min(f.knock.t, 0.145); }
    f.update(dt); }
  // the lamp is Edda's, at her belt
  const e = party.edda; glow.visible = false; glow.position.set(e.pos.x, 0.95, e.pos.z + 0.12); lamp.position.set(e.pos.x + 0.6, 2.1, e.pos.z + 1.6); lamp.intensity = 13 + Math.sin(tNow * 9) * 0.8 + Math.sin(tNow * 23) * 0.5;
  const mid = party.rafe.pos.clone(); if (mode === 'fight' && fight) mid.x = fight.fx - 0.3; else mid.x += 2.5;
  camAt.lerp(new THREE.Vector3(mid.x, 0, mid.z * 0.35), Math.min(1, dt * 2.2));
  shake = Math.max(0, shake - dt * 4.5); const jx = Math.sin(tNow * 71) * shake * 0.09, jy = Math.sin(tNow * 93 + 1) * shake * 0.06;
  camera.position.set(camAt.x + jx, 10.2 + jy, camAt.z + 14.5); camera.lookAt(camAt.x + jx, 1.0 + jy, camAt.z - 0.6);
  ash.uniforms.t.value = tNow; ash.uniforms.c.value.copy(camAt);
  hurtFx = Math.max(0, hurtFx - dt * 2.5);
  if (window.__game.draw !== false) frame.render(tNow, camera.position.distanceTo(new THREE.Vector3(camAt.x, 1, camAt.z)), hurtFx);
  // marks over heads: numbers, and each ork's blood
  const r = canvas.getBoundingClientRect(), v = new THREE.Vector3();
  const put = (el, pos, dy) => { v.copy(pos); v.y += dy; v.project(camera); el.style.left = ((v.x + 1) / 2 * r.width) + 'px'; el.style.top = ((1 - v.y) / 2 * r.height) + 'px'; };
  for (const d of [...marks.querySelectorAll('.fl')]) { const age = tNow - +d.dataset.t0, life = d.classList.contains('intent') ? 3.2 : 1.1; if (age > life) { d.remove(); continue; } put(d, figs[d.dataset.id].pos, 2.3 + age * 0.9); d.style.opacity = String(Math.min(1, (life - age) * 3)); }
  if (fight) for (const en of fight.enemies) { let b = marks.querySelector(`.bar[data-id="${en.id}"]`); if (!b) { b = document.createElement('div'); b.className = 'bar'; b.dataset.id = en.id; b.innerHTML = '<i></i>'; marks.append(b); } b.hidden = en.down; put(b, figs[en.id].pos, 2.5); b.firstChild.style.width = (en.hp / en.max * 100) + '%'; b.classList.toggle('counted', en.counted); }
}
let lastT = 0; function loop(ms) { const dt = Math.min(0.05, (ms - lastT) / 1000 || 0.016); lastT = ms; step(dt); requestAnimationFrame(loop); }

async function boot() {
  for (const p of ['../data/slice/causeway-fight.json', 'data/slice/causeway-fight.json']) { try { const r = await fetch(p); if (r.ok) { data = await r.json(); break; } } catch (e) { /* try the next */ } }
  if (!data) say('The fight could not be loaded: data/slice/causeway-fight.json is missing.', 'down');
  resize(); drawForms(); for (let i = 0; i < 3; i++) step(0.016);
  if (location.hash !== '#still') requestAnimationFrame(loop);
  // the book: the area sheets, the area book and the catalogue for where the party stands (F3)
  levels = await loadLevels(); window.__game.levels = levels;
  const lines = await loadTalk();
  if (lines) { const st = document.createElement('style'); st.textContent = TALK_CSS; document.head.append(st); const v3 = new THREE.Vector3();
    talk = new Talk({ lines, layer: document.body, rng: makeRng(77), project: (id) => { const f = figs[id]; if (!f) return null; const r = canvas.getBoundingClientRect(); v3.copy(f.pos); v3.y += 2.45; v3.project(camera); return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height }; } });
    window.__game.talk = talk; }
  const bookRng = makeRng(20261214);
  window.__game.book = await openBook({ zone: 'z3', part: 'winter', rng: bookRng, mod: 2, say: (t) => say(t, 'joint'),
    where: () => (party.rafe.pos.x > WALL_X - 16 ? 'causeway-1' : 'causeway-5'), canSearch: () => mode === 'walk' });
}
window.__game = { step, figs, party, get fight() { return fight; }, get mode() { return mode; }, choose, order, reset, setForm, get form() { return fight ? fight.form : form; }, set seed(v) { seed = v; } };
boot();
