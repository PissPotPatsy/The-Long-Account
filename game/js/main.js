// The Old Causeway: a party of three that walks, and one fight on the field. A test of the look and the rules.
import * as THREE from '../vendor/three.module.js';
import { sheet, ANIM, SHEET_COLS, SHEET_ROWS } from './art.js';
import { buildWorld, buildAsh, walkable, WALL_X, ROAD_HALF } from './world.js';
import { Frame } from './post.js';
import { Fight, makeRng } from './fight.js';

const PX = 0.03, $ = (id) => document.getElementById(id);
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
    this.kind = kind; this.setSheet(kind); this.pos = new THREE.Vector3(x, 0, z); this.to = null; this.face = 1; this.t = Math.random() * 3; this.act = null; this.actT = 0; this.down = false; this.downT = 0; this.flash = 0; this.speed = 2.3; this.off = new THREE.Vector3(); this.dist = 0; this.ready = false;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.55; this.shadow = sh; root.add(sh);
  }
  setSheet(kind) {
    const s = getSheet(kind); this.s = s; const t = new THREE.CanvasTexture(s.canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / SHEET_COLS, 1 / SHEET_ROWS); this.tex = t;
    const g = new THREE.PlaneGeometry(s.fw * PX, s.fh * PX); g.translate(2 * PX, s.fh * PX / 2 - 5 * PX, 0);
    const old = this.mesh; this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); this.mesh.rotation.x = -0.2; root.add(this.mesh); if (old) root.remove(old);
  }
  play(act, dur = 0.5) { this.act = act; this.actT = dur; this.actD = dur; }
  update(dt) {
    this.t += dt; let moving = false;
    if (this.to && !this.down) { const d = this.to.clone().sub(this.pos); d.y = 0; const L = d.length(); if (L > 0.04) { const st = Math.min(L, this.speed * dt); this.pos.addScaledVector(d.normalize(), st); this.dist += st; moving = true; if (Math.abs(d.x) > 0.3 && !this.ready) this.face = d.x > 0 ? 1 : -1; } else this.to = null; }
    const fr = (name, k) => ANIM[name][0] + Math.min(ANIM[name][1] - 1, Math.floor(k * ANIM[name][1]));
    let col = fr(this.ready ? 'ready' : 'idle', (this.t * 0.45) % 1);
    if (moving) col = fr('walk', (this.dist / (this.kind.startsWith('ork') ? 1.75 : 1.55)) % 1);
    if (this.act) { this.actT -= dt; const k = Math.min(0.999, 1 - this.actT / this.actD); if (this.act === 'attack') col = fr('attack', k); if (this.act === 'wind') col = ANIM.attack[0] + 2; if (this.act === 'hurt') col = fr('hurt', k); if (this.actT <= 0 && this.act !== 'wind') this.act = null; }
    if (this.down) { this.downT += dt; col = fr('fall', Math.min(0.999, this.downT / 0.7)); } else this.downT = 0;
    this.tex.offset.set((col % SHEET_COLS) / SHEET_COLS, 1 - (Math.floor(col / SHEET_COLS) + 1) / SHEET_ROWS);
    this.mesh.position.copy(this.pos).add(this.off); this.mesh.scale.x = this.face; this.shadow.position.set(this.pos.x + this.off.x, 0.03, this.pos.z + 0.08); this.shadow.scale.x = this.down ? 1.9 : 1;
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

// ---- the ledger (HUD)
const ledger = $('ledger'), orders = $('orders'), tell = $('tell'), note = $('note'), marks = $('marks');
function say(text, kind) { const p = document.createElement('p'); p.textContent = text; if (kind) p.className = kind; note.prepend(p); while (note.children.length > 4) note.lastChild.remove(); }
function drawLedger() {
  if (!fight) { ledger.innerHTML = ''; return; }
  ledger.innerHTML = fight.party.map((u) => `<div class="row${u.down ? ' down' : ''}${fight.waiting === u.id ? ' ready' : ''}"><span class="nm">${u.name}</span><span class="hp">${u.down ? 'down' : u.hp + ' of ' + u.max}</span><span class="g"><i style="width:${Math.round(u.gauge)}%"></i></span><span class="st">${u.wind ? 'winding up' : u.guard ? 'guarding' : u.braced ? 'braced' : u.held ? 'holding' : ''}</span></div>`).join('');
}
const where = (e) => fight.flanker() === e ? 'behind you' : fight.engaged() === e ? 'in front' : e.flank === 1 ? 'going wide' : 'in the file';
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
  const fx = fight.fx, alive = fight.party.filter((u) => !u.down); alive.forEach((u, i) => { figs[u.id].to = new THREE.Vector3(fx - i * 1.55, 0, i === 1 ? -0.35 : i === 2 ? 0.3 : 0); figs[u.id].face = 1; });
  let q = 0; for (const e of fight.enemies) { if (e.down) continue; const f = figs[e.id]; if (e.flank === 1) f.to = new THREE.Vector3(fx - 0.6, 0, -2.7); else if (e.flank >= 2) { f.to = new THREE.Vector3(fx - (alive.length - 1) * 1.55 - 2.1, 0, -0.4); f.face = 1; } else { f.to = new THREE.Vector3(fx + 2.15 + q * 1.9, 0, q ? (q % 2 ? -0.5 : 0.4) : 0); q++; } }
}
function floater(id, text, cls) { const d = document.createElement('div'); d.className = 'fl ' + (cls || ''); d.textContent = text; d.dataset.id = id; d.dataset.t0 = tNow; marks.append(d); }
function playEvent(e) {
  busy = 0.25;
  if (e.t === 'tell') { tell.textContent = e.text; tell.classList.add('on'); busy = 0.1; }
  else if (e.t === 'ready') busy = 0;
  else if (e.t === 'attack') { const a = figs[e.from], b = figs[e.to]; a.face = b.pos.x >= a.pos.x ? 1 : -1; a.play('attack', 0.8); a.lunge = { t: 0, dir: b.pos.clone().sub(a.pos).setY(0).normalize() }; busy = 0.95;
    setTimeout(() => { if (e.hit) { b.flash = 1; b.play('hurt', 0.35); floater(e.to, String(e.dmg), e.crit ? 'crit' : ''); if (fight.unit(e.to).side === 'party') hurtFx = 1; } else floater(e.to, 'miss', 'miss'); }, 380);
    say(`${fight.unit(e.from).name}: ${e.name}. ${e.roll}${e.adv ? ' (the better of two)' : ''} and ${e.total - e.roll} is ${e.total} against ${e.ac}: ${e.crit ? 'a killing stroke, ' : ''}${e.hit ? e.dmg + ' blood.' : 'turned.'}`, fight.unit(e.from).side); }
  else if (e.t === 'down') { figs[e.id].down = true; figs[e.id].act = null; say(fight.unit(e.id).name + ' is down.', 'down'); busy = 0.5; }
  else if (e.t === 'stake') { const b = figs[e.to]; b.flash = 1; floater(e.to, String(e.dmg)); say(`It runs onto Edda's stake: ${e.dmg} blood.`, 'party'); busy = 0.6; }
  else if (e.t === 'wind') { figs[e.id].play('wind', 99); say(e.text, 'party'); }
  else if (e.t === 'intent') { floater(e.id, e.text, 'intent'); busy = 0.05; }
  else if (e.t === 'joint') { say('The Hang: Rafe drops his point and takes the shield rim in both hands.', 'joint'); busy = 0.6; }
  else if (e.t === 'flank') { tell.textContent = e.text; say(e.text, 'enemy'); if (e.step === 2 && fight.unit(e.id).shield === undefined) 0; busy = 0.9; }
  else if (e.t === 'end') { endFight(e); busy = 0; }
  else if (e.text) { if (!e.quiet) say(e.text, e.t === 'cough' ? 'cough' : ''); if (/splits/.test(e.text)) figs[e.id].setSheet('ork-bare'); busy = e.quiet ? 0.05 : 0.3; }
  for (const u of fight.party) if (!u.wind && figs[u.id].act === 'wind') figs[u.id].act = null;
  layout();
}
function startFight() {
  mode = 'fight'; dest = null; for (const f of Object.values(figs)) f.ready = true; fight = new Fight(data, makeRng(seed++)); fight.fx = Math.min(party.rafe.pos.x + 1, WALL_X - 7.5); take(); layout();
  $('hint').hidden = true; say('The den has gone quiet. Then they come out of the gap.', 'enemy'); document.body.classList.add('fighting');
}
function endFight(e) {
  for (const f of Object.values(figs)) f.ready = false; mode = e.result; tell.classList.remove('on'); document.body.classList.remove('fighting');
  const c = $('card'); c.hidden = false;
  c.innerHTML = e.result === 'won' ? `<h1>The gap is open</h1><p class="k">What it cost</p>${e.costs.map((x) => `<p>${x}</p>`).join('')}<p class="k">What was found</p><p>${e.finds}</p><button id="again">Fight it again</button>` : `<h1>The road keeps them</h1><p>Nobody is left standing on the Causeway.</p><button id="again">Go back to the last marker</button>`;
  $('again').onclick = reset;
}
function reset() {
  $('card').hidden = true; mode = 'walk'; for (const f of Object.values(figs)) f.ready = false; fight = null; queue = []; busy = 0; note.innerHTML = ''; marks.innerHTML = ''; tell.textContent = ''; pick = null; trail.length = 0; $('hint').hidden = false;
  const P = { rafe: [-2, 0.2], merrick: [-3.6, -0.3], edda: [-5.2, 0.4] }, O = { ork1: [WALL_X - 0.9, -2.6, 'ork-cleaver'], ork2: [WALL_X + 2.2, -1.4, 'ork-cleaver'], ork3: [WALL_X + 3.4, -2.9, 'ork-shield'] };
  for (const k in P) { const f = figs[k]; f.pos.set(P[k][0], 0, P[k][1]); f.to = null; f.down = false; f.act = null; f.face = 1; }
  for (const k in O) { const f = figs[k]; f.pos.set(O[k][0], 0, O[k][1]); f.to = null; f.down = false; f.act = null; f.face = -1; if (k === 'ork3') f.setSheet('ork-shield'); }
  drawLedger(); drawOrders();
}

// ---- walking
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; if (mode === 'fight' && fight && fight.waiting && /^[1-9]$/.test(e.key)) { const b = orders.querySelectorAll('button')[+e.key - 1]; if (b) b.click(); } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
canvas.addEventListener('pointerdown', (e) => { if (mode !== 'walk') return; const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(ground, p)) { p.x = Math.max(-57, Math.min(WALL_X - 2, p.x)); if (!walkable(p.x, p.z)) p.z = Math.max(-ROAD_HALF + 0.4, Math.min(ROAD_HALF - 0.4, p.z)); dest = p; } });
function walk(dt) {
  const L = party.rafe; let vx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), vz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (vx || vz) { dest = null; const n = Math.hypot(vx, vz), nx = L.pos.x + vx / n * 0.9, nz = L.pos.z + vz / n * 0.9; L.to = walkable(nx, nz) ? new THREE.Vector3(nx, 0, nz) : walkable(nx, L.pos.z) ? new THREE.Vector3(nx, 0, L.pos.z) : walkable(L.pos.x, nz) ? new THREE.Vector3(L.pos.x, 0, nz) : null; }
  else if (dest) L.to = dest.clone(); else L.to = null;
  const last = trail[0]; if (!last || last.distanceTo(L.pos) > 0.2) { trail.unshift(L.pos.clone()); if (trail.length > 60) trail.pop(); }
  const follow = (f, dist) => { let acc = 0; for (let i = 1; i < trail.length; i++) { acc += trail[i].distanceTo(trail[i - 1]); if (acc >= dist) { f.to = trail[i].clone(); return; } } };
  follow(party.merrick, 1.7); follow(party.edda, 3.3);
  if (L.pos.x > WALL_X - 13.5 && data) startFight();
}

// ---- the frame
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(1, 1280 / w); const W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); frame.size(W, H); ash.uniforms.px.value = H / 360; }
addEventListener('resize', resize);
function step(dt) {
  tNow += dt;
  if (mode === 'walk') walk(dt);
  if (mode === 'fight') {
    if (busy > 0) busy -= dt; else if (queue.length) { playEvent(queue.shift()); drawOrders(); }
    else { const settled = Object.values(figs).every((f) => !f.to || f.down); if (settled || true) { const was = fight.waiting; fight.tick(dt); take(); if (fight.waiting !== was) drawOrders(); } }
    drawLedger();
  }
  for (const f of Object.values(figs)) { if (f.lunge) { f.lunge.t += dt; const k = Math.sin(Math.min(1, f.lunge.t / 0.8) * Math.PI) * 0.35; f.off.copy(f.lunge.dir).multiplyScalar(k); if (f.lunge.t >= 0.8) { f.lunge = null; f.off.set(0, 0, 0); } } f.update(dt); }
  // the lamp is Edda's, at her belt
  const e = party.edda; glow.visible = false; glow.position.set(e.pos.x, 0.95, e.pos.z + 0.12); lamp.position.set(e.pos.x + 0.6, 2.1, e.pos.z + 1.6); lamp.intensity = 13 + Math.sin(tNow * 9) * 0.8 + Math.sin(tNow * 23) * 0.5;
  const mid = party.rafe.pos.clone(); if (mode === 'fight' && fight) mid.x = fight.fx - 0.3; else mid.x += 2.5;
  camAt.lerp(new THREE.Vector3(mid.x, 0, mid.z * 0.35), Math.min(1, dt * 2.2));
  camera.position.set(camAt.x, 10.2, camAt.z + 14.5); camera.lookAt(camAt.x, 1.0, camAt.z - 0.6);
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
  resize(); for (let i = 0; i < 3; i++) step(0.016);
  if (location.hash !== '#still') requestAnimationFrame(loop);
}
window.__game = { step, figs, party, get fight() { return fight; }, get mode() { return mode; }, choose, order, reset, set seed(v) { seed = v; } };
boot();
