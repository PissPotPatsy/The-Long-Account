// M1. A whole zone as one country, walked without a cut. Every road, track and place stands where the zone sheet
// draws it, at true scale (data/regions/<zone>.json, built by tools/gen_region.js). What the sheet does not draw
// is laid by rule and is new: the lie of the ground, standing water away from the ways, reed, and the slowing of
// a walker off the road. Address: region.html#<zone> or region.html#<place id> to start at a place.
import * as THREE from '../vendor/three.module.js';
import { sheet, tile, reedTuft, heronPic, ANIM, SHEET_COLS, SHEET_ROWS } from './art.js';
import { Talk, loadTalk, TALK_CSS } from './talk.js';
import { Weather, loadWeather } from './weather.js';
import { Frame } from './post.js';
import { WATER_Y, buildAsh } from './world.js';
import { loadZone, loadRegion, zoneFor } from './data.js';
import { openBook } from './book.js';
import { makeRng, Fight } from './fight.js';
import { loadSlice, loadRules } from './data.js';
import { loadLevels } from './levels.js';

const PX = 0.015, $ = (id) => document.getElementById(id);
const OFF_ROAD = 0.55, RUN = 2.6, ROAD_W = 5.0, TRACK_W = 1.8;      // new: a walker off the ways in the fen goes at 55 parts in 100; running is 2.6 times a walk
const hash = location.hash.replace(/^#/, '') || 'z3';
const canvas = $('view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1);
const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
scene.fog = new THREE.FogExp2(0x24282b, 0.0125);
const camera = new THREE.PerspectiveCamera(31, 16 / 9, 2, 700);
const frame = new Frame(renderer, scene, root, camera), ash = buildAsh(root);
const hemi = new THREE.HemisphereLight(0x9aa6b3, 0x5d564f, 1.7); root.add(hemi); { const sun = new THREE.DirectionalLight(0xff9a6a, 0.9); sun.position.set(-21, 25, -50); root.add(sun); }
const say = (t) => { const e = $('tell'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 5200); };
const tex = (cv, rx = 1, rz = 1) => { const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); return t; };

// ---- figures: one drawing per kind, shared by everyone of that kind
const base = {}; const texOfKind = (k) => { if (!base[k]) { const s = sheet(k), t = new THREE.CanvasTexture(s.canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; base[k] = { s, t }; } const b = base[k], t = b.t.clone(); t.repeat.set(1 / SHEET_COLS, 1 / SHEET_ROWS); t.needsUpdate = true; return { s: b.s, t }; };
class Fig {
  constructor(kind, x, z, face = 1) {
    const { s, t } = texOfKind(kind); this.kind = kind; this.pos = new THREE.Vector3(x, 0, z); this.to = null; this.face = face; this.t = Math.random() * 3; this.dist = 0; this.speed = 2.3; this.tex = t;
    const g = new THREE.PlaneGeometry(s.fw * PX, s.fh * PX); g.translate(4 * PX, s.fh * PX / 2 - 10 * PX, 0);
    this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); this.mesh.rotation.x = -0.2; root.add(this.mesh);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.55; this.shadow = sh; root.add(sh);
  }
  play(name, dur, hold) { this.anim = { name, t0: this.t, dur, hold: !!hold }; }
  update(dt, speed) {
    this.t += dt; let moving = false;
    if (this.to) { const d = this.to.clone().sub(this.pos); d.y = 0; const L = d.length(); if (L > 0.05) { const st = Math.min(L, (speed || this.speed) * dt); this.pos.addScaledVector(d.normalize(), st); this.dist += st; moving = true; if (Math.abs(d.x) > 0.2) this.face = d.x > 0 ? 1 : -1; } else this.to = null; }
    this.pos.y = height(this.pos.x, this.pos.z);
    const fr = (name, k) => ANIM[name][0] + Math.min(ANIM[name][1] - 1, Math.floor(k * ANIM[name][1]));
    let col = moving ? fr('walk', (this.dist / (this.kind === 'greymaw' ? 1.25 : 1.55)) % 1) : fr(this.ready ? 'ready' : 'idle', (this.t * 0.45) % 1);
    if (this.anim) { const k = (this.t - this.anim.t0) / this.anim.dur; if (k >= 1 && !this.anim.hold) this.anim = null; else col = fr(this.anim.name, Math.min(0.999, k)); }
    this.tex.offset.set((col % SHEET_COLS) / SHEET_COLS, 1 - (Math.floor(col / SHEET_COLS) + 1) / SHEET_ROWS);
    this.mesh.position.copy(this.pos); this.mesh.scale.x = this.face * (this.small || 1); this.shadow.position.set(this.pos.x, this.pos.y + 0.02, this.pos.z);
  }
}

// ---- the ground: where the ways run, where the places stand, and the rule for everything between
let R = null, segs = [];
const noise = (x, z) => { const s = Math.sin(x * 0.021 + Math.sin(z * 0.017) * 1.7) + Math.sin(z * 0.027 + Math.sin(x * 0.013) * 2.1) + Math.sin((x + z) * 0.061) * 0.5; return s / 2.5; };
function nearWay(x, z) {       // distance to the nearest road or track, and which kind
  let best = 1e9, kind = null;
  for (const s of segs) { const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / s.L2)), d = Math.hypot(x - s.ax - t * dx, z - s.az - t * dz); if (d < best) { best = d; kind = s.kind; } }
  return { d: best, kind };
}
function nearPlace(x, z) { let best = 1e9, p = null; for (const q of R.places) { const d = Math.hypot(x - q.at[0], z - q.at[1]); if (d < best) { best = d; p = q; } } return { d: best, p }; }
let houses = [];
// a building and where a point stands against it: local metres, and how far outside its walls (0 inside)
function houseAt(x, z) { for (const b of houses) { const lx = x - b.at[0], lz = z - b.at[1], ex = Math.max(0, Math.abs(lx) - b.half[0]), ez = Math.max(0, Math.abs(lz) - b.half[1]), d = Math.hypot(ex, ez); if (d < 10) return { b, lx, lz, d }; } return null; }
const PAD = 0.1;
function height(x, z) { const h = ground(x, z), hs = houses.length ? houseAt(x, z) : null; if (!hs) return h; const k = Math.min(1, Math.max(0, (10 - hs.d) / 4.5)); return h + (PAD - h) * k; }
function ground(x, z) {
  const w = nearWay(x, z); const half = w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2;
  if (w.d <= half + 0.3) return w.kind === 'road' ? 0.22 : 0.06;
  const n = noise(x, z), pl = nearPlace(x, z).d;
  const firm = Math.min(1, Math.max(0, (w.d - half - (w.kind === 'road' ? 1.4 : 2)) / (w.kind === 'road' ? 3.5 : 9))), keep = Math.min(1, Math.max(0, (pl - 14) / 16));        // the ground falls away from a way over nine metres, and holds up round a place
  const wet = n > -0.05 ? Math.min(1, (n + 0.05) / 0.3) : 0;
  return 0.05 - firm * 0.12 + n * 0.1 - wet * firm * keep * 3.6;
}
const dry = (x, z) => height(x, z) > WATER_Y + 0.15;

const state = { ready: false, places: [], labels: [], near: null, walked: 0, zone: null };
const party = [], keys = {}; let tNow = 0, book = null, route = null;
const camAt = new THREE.Vector3();
const lamp = new THREE.PointLight(0xffa860, 13, 22, 1.5); root.add(lamp);
// ash-moths: the bestiary has them anywhere a flame burns, so a few turn round Edda's lamp
const moths = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3)), new THREE.PointsMaterial({ color: 0xd8d2c4, size: 0.07, transparent: true, opacity: 0.85 })); moths.frustumCulled = false; root.add(moths);
let talk = null, wx = null;
const herons = [], trail = [];
const WADE = 0.75, WADE_PACE = 0.4;          // new: water to the thigh can be waded at 40 parts in 100; deeper, the mere takes a walker
const canGo = (x, z) => height(x, z) > WATER_Y - WADE && !blocked(x, z);
const solid = [];       // wall pieces and blocking props, as segments in metres with a half-thickness
function blocked(x, z) { for (const q of solid) { const dx = q.bx - q.ax, dz = q.bz - q.az, L = Math.hypot(dx, dz); if (L < 0.01) { if (Math.hypot(x - q.ax, z - q.az) < q.r + 0.28) return true; continue; } const ux = dx / L, uz = dz / L, sx = (x - q.ax) * ux + (z - q.az) * uz, px = Math.abs((x - q.ax) * uz - (z - q.az) * ux); if (sx > -0.28 && sx < L + 0.28 && px < q.r + 0.28) return true; } return false; }      // square-ended: a door's full width is clear
// what falls: sleet in long slanted streaks, cinders on the red wind, frost-glitter in the hard cold. Ash is the ordinary night's.
const fallN = 1400, fallG = new THREE.BufferGeometry(); { const p = new Float32Array(fallN * 3), sd = new Float32Array(fallN); for (let i = 0; i < fallN; i++) { p[i * 3] = Math.random() * 60 - 30; p[i * 3 + 1] = Math.random() * 20; p[i * 3 + 2] = Math.random() * 44 - 22; sd[i] = Math.random(); } fallG.setAttribute('position', new THREE.BufferAttribute(p, 3)); fallG.setAttribute('seed', new THREE.BufferAttribute(sd, 1)); }
const fallM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, sleet: { value: 0 }, cinder: { value: 0 }, frost: { value: 0 } },
  vertexShader: `attribute float seed; uniform float t, sleet, cinder, frost; uniform vec3 c; varying vec4 col;
    void main(){ vec3 p = position; float kind = seed < .5 ? 0. : (seed < .8 ? 1. : 2.); float on = kind < .5 ? sleet : (kind < 1.5 ? cinder : frost);
      float vy = kind < .5 ? 15. : (kind < 1.5 ? 1.2 : .15), vx = kind < .5 ? 4. : (kind < 1.5 ? 11. + seed*6. : .2);
      p.y = mod(p.y - t*vy*(.7+seed), 20.) - 2.; p.x = mod(p.x + t*vx + sin(t*2.+seed*40.)*(kind > .5 && kind < 1.5 ? .8 : .05) + 30. - c.x, 60.) - 30. + c.x; p.z = mod(p.z + 22. - c.z, 44.) - 22. + c.z;
      vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv; gl_PointSize = on < .02 ? 0. : (kind < .5 ? 52. : (kind < 1.5 ? 60. : 30.)) / -mv.z * (.6 + seed);
      col = kind < .5 ? vec4(.62,.68,.74,.55*on) : (kind < 1.5 ? vec4(1.,.42+.3*fract(seed*7.),.08,.9*on*(.6+.4*sin(t*9.+seed*50.))) : vec4(.8,.9,1.,.7*on*step(.6, sin(t*3.+seed*90.)))); }`,
  fragmentShader: 'varying vec4 col; void main(){ gl_FragColor = col; }' });
{ const pts = new THREE.Points(fallG, fallM); pts.frustumCulled = false; root.add(pts); }
// sleet and cinders fall as streaks: each is a short line from where it is back along the way it is going
const streakN = 2600, streakG = new THREE.BufferGeometry(); { const p = new Float32Array(streakN * 6), sd = new Float32Array(streakN * 2), tl = new Float32Array(streakN * 2); for (let i = 0; i < streakN; i++) { const x = Math.random() * 60 - 30, y = Math.random() * 20, z = Math.random() * 44 - 22, r = Math.random(); for (let k = 0; k < 2; k++) { p.set([x, y, z], (i * 2 + k) * 3); sd[i * 2 + k] = r; tl[i * 2 + k] = k; } } streakG.setAttribute('position', new THREE.BufferAttribute(p, 3)); streakG.setAttribute('seed', new THREE.BufferAttribute(sd, 1)); streakG.setAttribute('tail', new THREE.BufferAttribute(tl, 1)); }
const streakM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, sleet: { value: 0 }, cinder: { value: 0 } },
  vertexShader: `attribute float seed, tail; uniform float t, sleet, cinder; uniform vec3 c; varying vec4 col;
    void main(){ vec3 p = position; float cin = step(.62, seed), on = cin > .5 ? cinder : sleet;
      vec3 v = cin > .5 ? vec3(10. + seed*7., 1.0 + sin(t*1.7 + seed*60.)*1.6, 1.5*sin(seed*30.)) : vec3(4.2, -15.*(.75+seed*.5), .6);
      float age = t*(.8+seed*.4); vec3 q = p + v*age; q.y = mod(q.y, 20.) - 2.; q.x = mod(q.x + 30. - c.x, 60.) - 30. + c.x; q.z = mod(q.z + 22. - c.z, 44.) - 22. + c.z;
      q -= v * tail * (cin > .5 ? .05 : .05);
      vec4 mv = modelViewMatrix * vec4(q,1.); gl_Position = projectionMatrix * mv;
      col = cin > .5 ? vec4(1., .45 + .35*fract(seed*7.), .1, on * (1. - tail*.6) * (.75 + .25*sin(t*9. + seed*50.))) : vec4(.6, .66, .72, on * .5 * (1. - tail*.7)); }`,
  fragmentShader: 'varying vec4 col; void main(){ gl_FragColor = col; }' });
{ const ls = new THREE.LineSegments(streakG, streakM); ls.frustumCulled = false; root.add(ls); }
function weatherLook(dt) {
  if (!wx) return 1; wx.tick(dt); const n = wx.now(), sh = (id) => wx.share(id);
  scene.fog.density = 0.0125 * Math.pow(24 / n.sight, 0.62);
  const fc = new THREE.Color(0x24282b).lerp(new THREE.Color(0x2c3a2a), sh('miasma')).lerp(new THREE.Color(0x3a1f14), sh('squall') * 0.8).lerp(new THREE.Color(0x1d2733), sh('hoarfrost') * 0.8).lerp(new THREE.Color(0x1c2024), sh('sleet') * 0.6); scene.fog.color.copy(fc);
  hemi.intensity = (state.indoors ? 0.42 : 1) * (1.7 + 0.9 * sh('hoarfrost') + 0.35 * sh('calm') - 0.35 * sh('sleet') - 0.2 * sh('miasma')); hemi.color.set(0x9aa6b3).lerp(new THREE.Color(0xbfd6ff), sh('hoarfrost')).lerp(new THREE.Color(0xff9a6a), sh('squall') * 0.6).lerp(new THREE.Color(0xa9c49a), sh('miasma') * 0.5);
  fallM.uniforms.t.value = tNow; fallM.uniforms.c.value.copy(camAt); fallM.uniforms.sleet.value = 0; fallM.uniforms.cinder.value = sh('squall') * 0.5; streakM.uniforms.t.value = tNow; streakM.uniforms.c.value.copy(camAt); streakM.uniforms.sleet.value = sh('sleet'); streakM.uniforms.cinder.value = sh('squall'); fallM.uniforms.frost.value = sh('hoarfrost');
  ash.uniforms.px.value = 2 * (sh('ashfall') + 0.5 * sh('miasma') + 0.6 * sh('sleet') + 0.8 * sh('squall'));        // nothing falls in the Calm or the frost
  { const out = sh('ashfall') + sh('squall') < 0.5; for (const h of herons) h.visible = out; }      // the lore: herons go to ground in ashfall and in a squall
  moths.visible = sh('sleet') < 0.5; lamp.intensity = 13 * (1 + 0.25 * sh('squall') - 0.3 * sh('sleet'));
  state.weather = n.id; state.sight = n.sight; return n.footing; }        // Edda's lamp, as on the Causeway

function build(zoneData) {
  for (const r of R.routes) if (r.kind !== 'listen') for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i]; segs.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], L2: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, kind: r.kind }); }
  houses = R.buildings || [];
  const [x0, x1] = R.bounds.x, [z0, z1] = R.bounds.y, M = 90, step = 4;
  const nx = Math.ceil((x1 - x0 + 2 * M) / step), nz = Math.ceil((z1 - z0 + 2 * M) / step);
  // the ground, a height at every six metres, tinted by wetness and by a slow patchwork so no two fields look alike
  const g = new THREE.PlaneGeometry(nx * step, nz * step, nx, nz); g.rotateX(-Math.PI / 2); g.translate(x0 - M + nx * step / 2, 0, z0 - M + nz * step / 2);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = height(x, z); pos.setY(i, h); const n = noise(x * 2.3 + 40, z * 2.3 - 17), wet = Math.max(0, Math.min(1, (0.05 - h) / 0.6)), v = 0.95 + n * 0.3 - wet * 0.35; col[i * 3] = v * (1 - wet * 0.1); col[i * 3 + 1] = v * (1 + n * 0.05); col[i * 3 + 2] = v * (0.96 + wet * 0.12); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 7, pos.getZ(i) / 7);
  // fen ground, drawn for this country: black peat, dead grass laid flat by the wind, standing wet in the hollows
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; { const c = gc.getContext('2d'); c.fillStyle = '#3a3528'; c.fillRect(0, 0, 256, 256); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { c.fillStyle = ['#2a271f', '#454030', '#322e24', '#4d4a34', '#26241d'][i % 5]; const x = r() * 256, y = r() * 256, w = 2 + r() * 9, h = 1 + r() * 3; c.fillRect(x, y, w, h); c.fillRect(x - 256, y, w, h); c.fillRect(x, y - 256, w, h); }
    for (let i = 0; i < 1500; i++) { c.strokeStyle = ['#6b6a40', '#585a36', '#7a744a', '#4a4c30'][i % 4]; c.lineWidth = 1; const x = r() * 256, y = r() * 256, l = 3 + r() * 7, a = -0.5 + r() * 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 40; i++) { c.fillStyle = '#1c1f1f'; const x = r() * 240, y = r() * 240; c.beginPath(); c.ellipse(x, y, 3 + r() * 7, 2 + r() * 3, 0, 0, 7); c.fill(); } }
  root.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex(gc), vertexColors: true })));
  frame.water.scale.set(5, 5, 1); frame.water.position.set((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2);
  // the ways: a ribbon along each drawn line. A road is paved and stands a little proud on its bank; a track is worn earth.
  const roadM = new THREE.MeshLambertMaterial({ map: tex(tile('road', 256)) }), bankM = new THREE.MeshLambertMaterial({ map: tex(tile('rubble', 128)) }), trackM = new THREE.MeshLambertMaterial({ map: tex(tile('mud', 128)), color: 0xb9a184 });
  const ribbon = (pts, w, y, mat, vScale) => { const P = [], UV = [], I = []; let run = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; if (i) run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      P.push(pts[i][0] - dz * w / 2, y, pts[i][1] + dx * w / 2, pts[i][0] + dz * w / 2, y, pts[i][1] - dx * w / 2); UV.push(0, run / vScale, w / vScale, run / vScale); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); bg.setIndex(I); bg.computeVertexNormals(); const m = new THREE.Mesh(bg, mat); m.material.side = THREE.DoubleSide; root.add(m); };
  const dense = (pts) => { const o = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = i === 1 ? 0 : 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  for (const r of R.routes) { if (r.kind === 'listen') continue; const d = dense(r.pts); if (r.kind === 'road') { ribbon(d, ROAD_W + 2.4, 0.12, bankM, 2.4); ribbon(d, ROAD_W, 0.23, roadM, 4); } else ribbon(d, TRACK_W, 0.09, trackM, 2.4); }
  // reed, by rule: thick where the ground goes under water, thin along the verges, none on the ways
  const spot = () => { if (rnd() < 0.6) { const sg = segs[Math.floor(rnd() * segs.length)], t = rnd(), a = rnd() * 6.283, d = 3 + rnd() * rnd() * 60; return [sg.ax + (sg.bx - sg.ax) * t + Math.cos(a) * d, sg.az + (sg.bz - sg.az) * t + Math.sin(a) * d]; } return [x0 - 40 + rnd() * (x1 - x0 + 80), z0 - 40 + rnd() * (z1 - z0 + 80)]; };
  const reedG = new THREE.PlaneGeometry(0.75, 1.05); reedG.translate(0, 0.5, 0);
  const reedM = [1, 2, 3, 4].map((i) => new THREE.MeshLambertMaterial({ map: tex(reedTuft(i)), alphaTest: 0.5, side: THREE.DoubleSide }));
  let sd = 20261214; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const lists = [[], [], [], []];
  let reedN = 0; for (let i = 0; i < 60000 && reedN < 20000; i++) { const [x, z] = spot(), h = height(x, z); if (h > -0.05 || h < WATER_Y - 0.5) continue; if (h < WATER_Y + 0.1 && rnd() < 0.75) continue; lists[i % 4].push([x, Math.max(h, WATER_Y), z, 0.8 + rnd() * 0.9]); reedN++; }
  lists.forEach((l, k) => { const im = new THREE.InstancedMesh(reedG, reedM[k], l.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0, 0)); l.forEach((p, i) => { m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, new THREE.Vector3(p[3], p[3], 1)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im); });
  state.reeds = lists.flat().length;
  // more of what grows and lives in a fen, each by rule and each from the lore: sedge tussocks on the wet ground,
  // drowned bog-pine snags standing in the meres (the bog-pine the peat-cutters dig), and gallows herons, which the
  // bestiary puts on mere, river and dead trees, standing only where a place's own sheet names them
  const sedgeC = document.createElement('canvas'); sedgeC.width = 24; sedgeC.height = 16; { const c = sedgeC.getContext('2d'); for (let i = 0; i < 26; i++) { c.fillStyle = ['#5d6238', '#4a5230', '#767a48', '#3a4127'][i % 4]; const x = 2 + (i * 7) % 20, h = 5 + (i * 5) % 10; c.fillRect(x + (i % 3) - 1, 16 - h, 1, h); } }
  const sedgeG = new THREE.PlaneGeometry(0.9, 0.6); sedgeG.translate(0, 0.28, 0); const sedge = [];
  for (let i = 0; i < 60000 && sedge.length < 18000; i++) { const [x, z] = spot(), h = height(x, z); if (h > 0.02 || h < -0.7) continue; sedge.push([x, h, z, 0.7 + rnd() * 0.8]); }
  { const im = new THREE.InstancedMesh(sedgeG, new THREE.MeshLambertMaterial({ map: tex(sedgeC), alphaTest: 0.5, side: THREE.DoubleSide }), sedge.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0, 0)); sedge.forEach((p, i) => { m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, new THREE.Vector3(p[3], p[3], 1)); im.setMatrixAt(i, m4); }); im.frustumCulled = false; root.add(im); }
  const snagM = new THREE.MeshLambertMaterial({ color: 0x1f1e1e }); let snags = 0;
  for (let i = 0; i < 14000 && snags < 700; i++) { const [x, z] = spot(), h = height(x, z); if (h > WATER_Y - 0.1) continue; const hh = 1.6 + rnd() * 3.2, m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16 + rnd() * 0.1, hh, 5), snagM); m.position.set(x, WATER_Y + hh / 2 - 0.3, z); m.rotation.z = (rnd() - 0.5) * 0.35; m.rotation.x = (rnd() - 0.5) * 0.2; root.add(m); if (rnd() < 0.5) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.9, 4), snagM); b.position.set(x + 0.3, WATER_Y + hh * 0.7, z); b.rotation.z = 1.0; root.add(b); } snags++; }
  state.sedge = sedge.length; state.snags = snags; state.herons = 0; state.heronTex = tex(heronPic());
  // the places, each at its own position, with what its sheet says is there
  const stoneM = new THREE.MeshLambertMaterial({ map: tex(tile('grit', 128)) }), woodM = new THREE.MeshLambertMaterial({ map: tex(tile('wood', 64)), color: 0x8a7460 }), dark = new THREE.MeshLambertMaterial({ color: 0x1d1b1a });
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };
  const marks = $('marks');
  for (const p of R.places) {
    const s = zoneData.sheets.get(p.id), w = nearWay(p.at[0], p.at[1]);
    // a place stands beside its way, not on it: three metres clear of a road's edge on the side it was drawn
    let [x, z] = p.at; const use = (s.use || []).join(' ; ').toLowerCase() + ' ' + s.name.toLowerCase(), y = () => height(x, z);
    const props = []; let k = 0; const spot = () => { const a = k++ * 2.1 + p.n; return [x + Math.cos(a) * 3.2, z + Math.sin(a) * 2.2 - 2.5]; };
    const has = (re) => re.test(use);
    if (has(/cairn/)) { const [px, pz] = spot(); for (let i = 0; i < 9; i++) add(new THREE.DodecahedronGeometry(0.34 - i * 0.02), stoneM, px + Math.cos(i * 2.4) * (0.5 - i * 0.05), height(px, pz) + 0.2 + Math.floor(i / 3) * 0.36, pz + Math.sin(i * 2.4) * (0.5 - i * 0.05), i); props.push('cairn'); }
    if (has(/stump/)) { const [px, pz] = spot(); add(new THREE.CylinderGeometry(0.42, 0.5, 0.7, 9), woodM, px, height(px, pz) + 0.35, pz); props.push('stump'); }
    if (has(/\bstones?\b|marker|milestone/)) { const [px, pz] = spot(); add(new THREE.BoxGeometry(0.8, 1.4, 0.4), stoneM, px, height(px, pz) + 0.7, pz, 0.2).rotation.z = 0.05; props.push('stone'); }
    if (has(/\bposts?\b|stake/)) { const [px, pz] = spot(); add(new THREE.BoxGeometry(0.2, 2.4, 0.2), woodM, px, height(px, pz) + 1.2, pz); props.push('post'); }
    if (has(/board/)) { const [px, pz] = spot(); add(new THREE.BoxGeometry(1.6, 1.1, 0.08), woodM, px, height(px, pz) + 1.5, pz); add(new THREE.BoxGeometry(0.1, 1.0, 0.1), woodM, px - 0.7, height(px, pz) + 0.5, pz); add(new THREE.BoxGeometry(0.1, 1.0, 0.1), woodM, px + 0.7, height(px, pz) + 0.5, pz); props.push('board'); }
    if (has(/\bbell\b/)) { const [px, pz] = spot(), h0 = height(px, pz); add(new THREE.BoxGeometry(0.14, 2.5, 0.14), woodM, px, h0 + 1.25, pz); add(new THREE.BoxGeometry(0.9, 0.12, 0.12), woodM, px + 0.35, h0 + 2.45, pz); add(new THREE.CylinderGeometry(0.14, 0.3, 0.42, 10), new THREE.MeshLambertMaterial({ color: 0x8a6a2c }), px + 0.7, h0 + 2.15, pz); props.push('bell'); }
    if (has(/cart|sledge|wagon/)) { const [px, pz] = spot(), h0 = height(px, pz); add(new THREE.BoxGeometry(2.2, 0.5, 1.1), woodM, px, h0 + 0.75, pz, 0.3); for (const sx of [-0.8, 0.8]) { const wh = add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 12), woodM, px + sx, h0 + 0.5, pz + 0.6, 0.3); wh.rotation.x = Math.PI / 2; } props.push('cart'); }
    if (has(/\bstack\b|peat/)) { const [px, pz] = spot(), h0 = height(px, pz); for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(1.6 - i * 0.3, 0.4, 1.0 - i * 0.15), new THREE.MeshLambertMaterial({ color: 0x2c2520 }), px, h0 + 0.2 + i * 0.4, pz); props.push('stack'); }
    const lit = has(/hearth|\bfire\b|kiln/) && !has(/\bcold\b|can be laid|dead fire|burned out|nobody burns/);
    if (has(/\bfire\b|hearth|kiln/)) { const [px, pz] = spot(), h0 = height(px, pz); add(new THREE.CylinderGeometry(0.95, 1.05, 0.3, 10), stoneM, px, h0 + 0.15, pz); if (lit) { litFires.push([px, pz]); add(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa24a }), px, h0 + 0.36, pz).scale.y = 0.45; const l = new THREE.PointLight(0xff9a50, 22, 16, 1.6); l.position.set(px, h0 + 1.1, pz + 0.4); root.add(l); } props.push(lit ? 'fire, lit' : 'fire ring, cold'); }
    const own = houses.find((b) => b.place === p.id), ofBuilt = p.into && houses.some((b) => b.plan === p.into.plan);
    if (p.into && !ofBuilt) { for (const sx of [-0.8, 0.8]) add(new THREE.BoxGeometry(0.18, 2.3, 0.18), dark, x + sx, y() + 1.15, z - 4.2); add(new THREE.BoxGeometry(1.9, 0.18, 0.2), dark, x, y() + 2.3, z - 4.2); props.push('door'); }
    const people = []; let n = 0;
    for (const who of own ? [] : s.who || []) { const name = who.who.split(/,| who | with /)[0].trim(); if (/^Edda\b/.test(name)) continue; let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      const a = n * 1.9 + p.n * 0.7, fx = x + Math.cos(a) * 2.6, fz = z - 1.4 + Math.sin(a) * 1.4; if (!dry(fx, fz)) continue; const f = new Fig('folk-' + 'abcd'[h % 4], fx, fz, n % 2 ? -1 : 1); f.speed = 0; if (/child/i.test(name)) f.small = 0.72; f.update(0); people.push({ fig: f, name, who: who.who }); n++; }
    if ((s.hunts || []).some((h) => /heron/i.test(h.what || ''))) for (let i = 0; i < 2; i++) {      // the sheet names gallows herons here: they stand in the nearest water
      for (let a = 0; a < 40; a++) { const ang = a * 0.7 + i * 2.1 + p.n, rr = 8 + a * 1.2, hx = x + Math.cos(ang) * rr, hz = z + Math.sin(ang) * rr * 0.7; if (height(hx, hz) < WATER_Y - 0.05) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), new THREE.MeshLambertMaterial({ map: state.heronTex, alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set(hx, WATER_Y + 0.6, hz); m.rotation.x = -0.15; m.scale.x = i ? -1 : 1; root.add(m); herons.push(m); state.herons++; break; } } }
    const tag = document.createElement('div'); tag.className = 'tag place'; tag.textContent = p.name; tag.hidden = true; marks.append(tag);
    state.places.push({ ...p, x, z, props, people, tag, hunts: (s.hunts || []).length });
  }
  for (const b of houses) buildHouse(b, zoneData);
  const start = R.places.find((p) => p.id === hash) || R.places[0];
  const sx = start.at[0], sz = start.at[1] + 3;
  party.push(new Fig('rafe', sx, sz), new Fig('merrick', sx - 1.3, sz + 0.2), new Fig('edda', sx - 2.6, sz));
  camAt.set(sx, 0, sz); $('title').textContent = R.name.replace(/^Z\w+ · /, ''); state.ready = true;
}


// ---- a building from its floor plan (data/regions/<zone>.json buildings, written by tools/gen_region.js from the
// plan's own walls, doors, areas and marks). Stone walls stand to their height with the doors cut through; a timber
// partition the fabric says burned is a line of char on the flags; the roof lifts away while the party is inside,
// and the walls nearest the camera drop to sill height so the room can be seen.
const WHERE = {        // where in a room each sheet's person stands, in the building's metres: by rule, new
  'watchhouse-5': { 'the hall': [0.4, -1.4], 'the tally room': [-2.5, 3.2], 'the hearth': [2.25, 0.35], 'near the hearth': [[1.8, 1.1], [2.35, 1.55]] },
  'watchhouse-4': { 'the doorway': [-5.6, 0.55] },
  'watchhouse-3': { 'the copper in the yard': [-7.6, 3.1] } };
function stoneTex() { const c = tile('grit', 128); return c; }
function buildHouse(b, zoneData) {
  const g = new THREE.Group(), [ox, oz] = b.at, y0 = PAD; g.position.set(ox, y0, oz); root.add(g); b.group = g; b.cut = []; b.inside = false;
  const stoneCv = stoneTex(), mat = (cv, rx, ry, color) => new THREE.MeshLambertMaterial({ map: tex(cv, rx, ry), color: color || 0xffffff });
  // the passage walls carry the scars at blade height: the same stone, cut across at a man's chest on both faces
  const scarCv = document.createElement('canvas'); scarCv.width = scarCv.height = 128; { const c = scarCv.getContext('2d'); c.drawImage(stoneCv, 0, 0); let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const yy = 64 - 14 + r() * 22, xx = r() * 128, l = 6 + r() * 14, a = -0.35 + r() * 0.7; c.strokeStyle = r() < 0.5 ? '#c9c4b8' : '#3a3936'; c.lineWidth = 1; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + Math.cos(a) * l, yy + Math.sin(a) * l); c.stroke(); } }
  const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const wallPiece = (a, c, from, to, y1, y2, thick, cv, cut) => {      // from/to: metres along the wall a->c
    const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, len = to - from; if (len <= 0.01) return;
    const mx = a[0] + ux * (from + to) / 2, mz = a[1] + uz * (from + to) / 2, h = y2 - y1;
    const o = box(len, h, thick, mat(cv, len / 2, h / 2), mx, y1 + h / 2, mz, -Math.atan2(uz, ux));
    solid.push({ ax: ox + a[0] + ux * from, az: oz + a[1] + uz * from, bx: ox + a[0] + ux * to, bz: oz + a[1] + uz * to, r: thick / 2, low: y1 > 0.5 });
    if (y1 > 0.5) solid.pop();                       // a lintel blocks nobody
    if (cut && y1 < 0.5) b.cut.push({ o, h, y1 });
    return o; };
  for (const w of b.walls) {
    const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), horiz = Math.abs(dz) < 0.01;
    if (!w.stands) {               // a burned partition: char on the flags, and the stubs of its posts
      const n = Math.max(2, Math.round(L / 0.9)); for (let i = 0; i <= n; i++) { const t = i / n, px = w.a[0] + dx * t, pz = w.a[1] + dz * t; box(0.12, 0.05 + (i % 3) * 0.06, 0.12, new THREE.MeshLambertMaterial({ color: 0x141110 }), px, 0.03, pz); }
      const ch = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.32), new THREE.MeshBasicMaterial({ color: 0x0f0d0c, transparent: true, opacity: 0.8, depthWrite: false })); ch.rotation.x = -Math.PI / 2; ch.rotation.z = -Math.atan2(dz, dx); ch.position.set(w.a[0] + dx / 2, 0.035, w.a[1] + dz / 2); g.add(ch); continue; }
    // the doors through this wall, in metres along it; an outer wall runs on past its ends by half its thickness, to close the corners
    const ext = w.outer ? w.thick / 2 : 0, gaps = [];
    for (const d of b.doors) { if (d.kind === 'sealed') continue; const along = (d.at[0] - w.a[0]) * dx / L + (d.at[1] - w.a[1]) * dz / L, off = Math.abs((d.at[0] - w.a[0]) * dz / L - (d.at[1] - w.a[1]) * dx / L); if (off < 0.05 && along > 0 && along < L) gaps.push([along - d.w / 2, along + d.w / 2]); }
    gaps.sort((p, q) => p[0] - q[0]); let t = -ext; const cut = horiz && (w.a[1] + w.b[1]) / 2 > -0.5;     // the walls on the camera's side
    const cv = w.outer ? stoneCv : scarCv;
    for (const [g0, g1] of gaps) { wallPiece(w.a, w.b, t, g0, 0, w.h, w.thick, cv, cut); wallPiece(w.a, w.b, g0, g1, b.door_h, w.h, w.thick + 0.06, cv, false); t = g1; }
    wallPiece(w.a, w.b, t, L + ext, 0, w.h, w.thick, cv, cut);
  }
  // the clerk's hatch, bricked: small dark brick in the passage's south wall, low down
  for (const d of b.doors.filter((x) => x.kind === 'sealed')) { const bc = document.createElement('canvas'); bc.width = bc.height = 32; const c = bc.getContext('2d'); c.fillStyle = '#2b2522'; c.fillRect(0, 0, 32, 32); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { c.fillStyle = ['#5b4a40', '#4c3e36', '#66544a'][(i + j) % 3]; c.fillRect(i * 8 + (j % 2) * 4 + 1, j * 4 + 1, 6, 3); } box(d.w, 0.62, 0.44, mat(bc, 1, 1), d.at[0], 0.42, d.at[1]); }
  // the floor: flags, worn at the door and the hearth
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(b.half[0] * 2, b.half[1] * 2), mat(tile('road', 256), b.half[0] * 2 / 2.6, b.half[1] * 2 / 2.6, 0x9a948a)); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.025; g.add(fl);
  // the roof: dark plank under a skin of ash, on a ridge along the longer side; gable ends in the walls' stone
  const roof = new THREE.Group(), hx = b.half[0] + 0.55, hz = b.half[1] + 0.55, rise = 1.4, slope = Math.hypot(hz, rise), wh = b.wall_h;
  const plank = document.createElement('canvas'); plank.width = plank.height = 64; { const c = plank.getContext('2d'); c.drawImage(tile('wood', 64), 0, 0); c.globalAlpha = 0.55; let q = 9; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { c.fillStyle = ['#8b8781', '#77736d', '#9a958d'][i % 3]; c.fillRect(r() * 64, r() * 64, 2 + r() * 5, 1 + r() * 2); } }
  for (const sgn of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(hx * 2, slope), mat(plank, hx * 2 / 1.6, slope / 1.6, 0x77726b)); m.material.side = THREE.DoubleSide; m.position.set(0, wh + rise / 2, sgn * hz / 2); m.rotation.x = -sgn * Math.atan2(hz, rise); roof.add(m); }
  for (const sx of [-1, 1]) { const tg = new THREE.BufferGeometry(); const X = sx * (b.half[0] + 0.02); tg.setAttribute('position', new THREE.Float32BufferAttribute([X, wh, -b.half[1] - 0.44, X, wh, b.half[1] + 0.44, X, wh + rise, 0], 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 4.5, 0, 2.25, 0.8], 2)); tg.computeVertexNormals(); const m = new THREE.Mesh(tg, mat(stoneCv, 1, 1)); m.material.side = THREE.DoubleSide; roof.add(m); }
  g.add(roof); b.roof = roof;
  // what the plan marks inside and at the door
  const wood = mat(tile('wood', 64), 1, 1, 0x6e5a48), dark = new THREE.MeshLambertMaterial({ color: 0x1c1a19 }), iron = new THREE.MeshLambertMaterial({ color: 0x2e2c2b }), wool = new THREE.MeshLambertMaterial({ color: 0x6d6255 }), stoneM = mat(stoneCv, 1, 1);
  const inner = (v, h) => Math.max(-h + 0.5, Math.min(h - 0.5, v));
  for (const m of b.marks) { const [mx, mz] = m.at || [0, 0];
    if (m.t === 'furnace') { const r = b.areas.find((a) => a.rect && a.k === 'room' && !a.name && Math.abs((a.rect[0][0] + a.rect[1][0]) / 2 - mx) < 1.5); const [ax, az] = r ? r.rect[0] : [mx - 0.6, mz - 1], [cx, cz] = r ? r.rect[1] : [mx + 0.6, mz + 1]; const x2 = Math.min(cx, b.half[0] - 0.44), w = x2 - ax, d = cz - az;
      box(w, 0.45, d, stoneM, ax + w / 2, 0.225, az + d / 2); solid.push({ ax: ox + ax + w / 2, az: oz + az + 0.1, bx: ox + ax + w / 2, bz: oz + cz - 0.1, r: w / 2 });
      for (let i = 0; i < 7; i++) box(0.28, 0.12, 0.16, new THREE.MeshLambertMaterial({ color: 0x2a1c14, emissive: 0x7a2a08, emissiveIntensity: 0.6 + (i % 3) * 0.25 }), ax + w / 2 + Math.cos(i * 2.4) * 0.22, 0.5, az + d / 2 + Math.sin(i * 2.4) * 0.3, i);
      const fire = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 6), new THREE.MeshBasicMaterial({ color: 0xffa23c, transparent: true, opacity: 0.85 })); fire.position.set(ax + w / 2, 0.82, az + d / 2); g.add(fire); b.flame = fire;
      const l = new THREE.PointLight(0xff8a40, 0, 9, 1.4); l.position.set(ax + w / 2 - 0.4, 1.3, az + d / 2); g.add(l); b.hearth = l; }
    else if (m.t === 'grate') { box(0.62, 0.03, 0.62, iron, mx, 0.04, mz); for (let i = -2; i <= 2; i++) box(0.04, 0.035, 0.56, dark, mx + i * 0.11, 0.05, mz); }
    else if (m.t === 'loot' && /chest/.test(m.label || '')) { const x = inner(mx, b.half[0] - 0.1), z = inner(mz, b.half[1] - 0.1); box(0.95, 0.55, 0.6, wood, x, 0.28, z); for (const o of [-0.3, 0.3]) box(0.06, 0.57, 0.62, iron, x + o, 0.29, z); solid.push({ ax: ox + x - 0.4, az: oz + z, bx: ox + x + 0.4, bz: oz + z, r: 0.3 }); }
    else if (m.t === 'ladder') { const x = inner(mx, b.half[0] - 0.1); for (let i = 0; i < 4; i++) box(0.5, 0.06, 0.32, wood, x - 0.05, 0.2 + i * 0.38, mz - 0.6 + i * 0.3); box(0.06, 1.7, 0.06, wood, x + 0.22, 0.85, mz); }
    else if (m.t === 'col' && mx > 0) { const x = inner(mx, b.half[0] - 0.1), z = inner(mz, b.half[1] - 0.1); box(0.24, 2.4, 0.24, new THREE.MeshLambertMaterial({ map: tex(tile('wood', 64), 1, 3), color: 0xb08a68, emissive: 0x24170e }), x, 1.2, z); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12), iron); ring.position.set(x - 0.14, 1.05, z); ring.rotation.y = Math.PI / 2; g.add(ring); solid.push({ ax: ox + x, az: oz + z, bx: ox + x, bz: oz + z, r: 0.15 }); }
    else if (m.t === 'col') { box(0.2, 1.9, 0.2, mat(tile('wood', 64), 1, 3, 0x6a5a4c), mx, 0.95, mz); for (let i = 0; i < 30; i++) box(0.21, 0.012, 0.03, dark, mx, 0.35 + i * 0.045, mz + 0.09); }       // the ash-post: thirty notches
    else if (m.t === 'board' && mx < -b.half[0]) { box(0.08, 0.75, 1.0, mat(tile('wood', 64), 1, 1, 0x3b3631), mx, 1.35, mz); for (const o of [-0.45, 0.45]) box(0.1, 1.4, 0.1, wood, mx, 0.7, mz + o); for (let i = 0; i < 5; i++) box(0.09, 0.02, 0.3 + (i % 2) * 0.35, new THREE.MeshBasicMaterial({ color: 0xcfcac0 }), mx - 0.01, 1.15 + i * 0.12, mz - 0.1); }      // the chalked barter board
    else if (m.t === 'bed' && m.s > 2) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.85, 8), wool); r.rotation.x = Math.PI / 2; r.position.set(mx, 0.21, inner(mz, b.half[1] - 0.05)); g.add(r); }          // bedding rolled against the wall by day
    else if (m.t === 'bed') { const x = inner(mx, b.half[0] - 0.1), z = inner(mz, b.half[1] - 0.1); for (const o of [[0, -0.85], [0, 0.85]]) box(0.08, 0.28, 0.08, dark, x + o[0], 0.14, z + o[1]); box(0.7, 0.05, 1.8, new THREE.MeshLambertMaterial({ color: 0x2b2420 }), x, 0.3, z); }      // the couriers' bunks, charred
    else if (m.t === 'nest') { let q = 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) box(0.18 + r() * 0.35, 0.06 + r() * 0.1, 0.12 + r() * 0.3, new THREE.MeshLambertMaterial({ color: [0x3f372c, 0x5a4b3a, 0x2c2621, 0x6b6052, 0xbfb7a6][i % 5] }), mx + (r() - 0.5) * 1.4, 0.05 + r() * 0.12, mz + (r() - 0.5) * 1.1, r() * 3); }      // the goblin nest: rags, straw and gnawed bone
    else if (m.t === 'table') { const [[ax, az], [cx, cz]] = m.rect, x2 = Math.min(cx, -b.half[0] - 0.44); box(x2 - ax, 0.7, cz - az, wood, (ax + x2) / 2, 0.35, (az + cz) / 2); for (let i = 0; i < 9; i++) box(0.015, 0.12, 0.015, iron, ax + 0.1 + (i % 3) * 0.12, 0.76, az + 0.2 + Math.floor(i / 3) * 0.35); solid.push({ ax: ox + (ax + x2) / 2, az: oz + az, bx: ox + (ax + x2) / 2, bz: oz + cz, r: (x2 - ax) / 2 }); }      // the nail shrine
  }
  // the door itself, face-down by the step, and nobody moves it
  { const d = b.main_door, s = Math.sign(d.at[0]); const door = box(1.0, 0.09, 1.95, mat(tile('wood', 64), 1, 2, 0x4e3f33), d.at[0] + s * 1.35, 0.05, d.at[1] - 2.3, 0.08); door.rotation.z = 0.03; }
  // the yard ditch along the south wall, and the ash against every wall
  for (const a of b.areas.filter((x) => x.k === 'water' && x.rect)) { const [[ax, az], [cx, cz]] = a.rect; const m = new THREE.Mesh(new THREE.PlaneGeometry(cx - ax, cz - az), new THREE.MeshLambertMaterial({ color: 0x141b1e })); m.rotation.x = -Math.PI / 2; m.position.set((ax + cx) / 2, -0.06, (az + cz) / 2); g.add(m); box(cx - ax, 0.1, 0.08, new THREE.MeshLambertMaterial({ color: 0x2a2622 }), (ax + cx) / 2, -0.02, az); }
  const ashM = new THREE.MeshLambertMaterial({ color: 0x4f4d49 });
  for (const w of b.walls.filter((x) => x.outer)) { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), nx = dz / L, nz = -dx / L, mx = (w.a[0] + w.b[0]) / 2, mz = (w.a[1] + w.b[1]) / 2, out = Math.sign(nx * mx + nz * mz) || 1;
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 - 0.5 + Math.sin(i * 7.3) * 0.03, px = mx + dx * t + nx * out * (w.thick / 2 + 0.15), pz = mz + dz * t + nz * out * (w.thick / 2 + 0.15); if (b.doors.some((d) => d.outer && Math.hypot(d.at[0] - px, d.at[1] - pz) < 1.6)) continue; const o = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), ashM); const along = L / 7 * (0.8 + (i * 37 % 10) / 25), across = 0.45 + (i * 13 % 7) / 25; o.scale.set(Math.abs(dx) > 0.1 ? along : across, 0.1 + (i % 3) * 0.05, Math.abs(dz) > 0.1 ? along : across); o.position.set(px, -0.06, pz); g.add(o); } }
  // trodden ash in front of the door
  { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(118,114,108,0.55)'); gr.addColorStop(0.6, 'rgba(110,106,100,0.3)'); gr.addColorStop(1, 'rgba(110,106,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(b.main_door.at[0] - 2.8, 0.02, b.main_door.at[1]); g.add(m); }
  // the copper in the yard
  { const [cx, cz] = WHERE['watchhouse-3']['the copper in the yard']; const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.5, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0x5c3a24, side: THREE.DoubleSide })); pot.position.set(cx + 0.9, 0.45, cz - 0.2); g.add(pot); for (let i = 0; i < 3; i++) box(0.22, 0.2, 0.22, stoneM, cx + 0.9 + Math.cos(i * 2.1) * 0.34, 0.1, cz - 0.2 + Math.sin(i * 2.1) * 0.34); }
  // the people each room's sheet puts here, where the sheet says, once each
  const seen = new Set(); b.people = [];
  for (const room of ['watchhouse-3', 'watchhouse-4', 'watchhouse-5']) { const sh = zoneData.sheets.get(room); if (!sh) continue; b.rooms = b.rooms || {}; b.rooms[room] = sh;
    for (const who of sh.who || []) { const name = who.who.split(/,| who | with /)[0].trim(); if (/^Edda\b/.test(name) || seen.has(name)) continue; const spots = WHERE[room] || {}, key = Object.keys(spots).find((k) => (who.where || '').toLowerCase().startsWith(k)); if (!key) continue; seen.add(name);
      const list = Array.isArray(spots[key][0]) ? spots[key] : [spots[key]], many = /two\b/i.test(name) ? 2 : 1;
      for (let i = 0; i < many; i++) { const [px, pz] = list[i % list.length]; let h = 0; for (const c of name + i) h = (h * 31 + c.charCodeAt(0)) >>> 0; const f = new Fig('folk-' + 'abcd'[h % 4], ox + px, oz + pz, px > 1 ? 1 : -1); f.speed = 0; if (/child/i.test(name)) f.small = 0.72; f.update(0); b.people.push({ fig: f, name, room }); } } }
  b.rooms = b.rooms || {};
}
// which of a building's rooms a point is in, by the plan's own areas; the burned partitions make the rest one hall
function roomAt(x, z) { const hs = houseAt(x, z); if (!hs) return null; const { b, lx, lz } = hs, inX = Math.abs(lx) < b.half[0] - 0.4, inZ = Math.abs(lz) < b.half[1] - 0.4;
  if (inX && inZ) { const a = b.areas.find((q) => q.room && q.rect && lx >= q.rect[0][0] && lx <= q.rect[1][0] && lz >= q.rect[0][1] && lz <= q.rect[1][1]); return { b, id: a ? a.room : b.plan + '-5', inside: true }; }
  return hs.d < 7 ? { b, id: b.plan + '-3', inside: false } : null; }


// ---- what hunts. A kind stands in the country only once it is drawn (docs/PRODUCTION.md): so far the Greymaw.
// Where: every place whose sheet says Greymaw hunt there (not where it says they will not come). How many: a pack is
// four, the lore's least; otherwise two (new). When: only in the weathers the bestiary's table puts them out (Ashfall
// on the roads, Miasma fog closing in by smell, Hoarfrost hunting by moon); the table says nothing of them in sleet,
// the squall or the Calm, and there they are not drawn (new). How: testers, they circle and close on the slowest; a
// fire or a wall at the party's back holds them off; they will not cross deep water; most packs break off if one is
// badly hurt (all the lore's, bestiary.md).
const DRAWN = { greymaw: /greymaw/i }, OUT = { greymaw: ['ashfall', 'miasma', 'hoarfrost'] };
const packs = []; let rules = null, slice = null, levels = null, fight = null, mode = 'walk', litFires = [];
function setHunters(zoneData) {
  const kind = rules && [...rules.kinds.values()].find((k) => k.name === 'Greymaw'); if (!kind) return;
  const m = /\+(\d+), (\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/.exec(kind.block.attacks), dmg = [+m[2], +m[3], (m[4] === '-' ? -1 : 1) * (+m[5] || 0)];
  let id = 0;
  for (const p of R.places) { const sh = zoneData.sheets.get(p.id); if (!sh) continue; const h = (sh.hunts || []).find((x) => DRAWN.greymaw.test(x.what || '') && !/^nothing/i.test(x.what || '')); if (!h) continue;
    const n = /\bpack\b/i.test(h.what) ? 4 : 2, rnd = makeRng(p.n * 7919 + 3), dogs = [];
    let home = null; for (let a = 0; a < 60 && !home; a++) { const ang = rnd() * 6.283, r = 10 + rnd() * 10, x = p.at[0] + Math.cos(ang) * r, z = p.at[1] + Math.sin(ang) * r; if (height(x, z) > WATER_Y + 0.25 && !blocked(x, z) && nearWay(x, z).d > 3) home = [x, z]; }
    if (!home) continue;
    for (let i = 0; i < n; i++) { const f = new Fig('greymaw', home[0] + Math.cos(i * 2.2) * 1.6, home[1] + Math.sin(i * 2.2) * 1.2, i % 2 ? 1 : -1); f.speed = 3.0; f.update(0);
      dogs.push({ fig: f, data: { id: 'g' + id++, name: 'Greymaw', kind: 'beast', kindName: 'Greymaw', size: kind.size, hp: kind.block.hit_points, ac: kind.block.armour_class, dex: kind.block.abilities.dex, atk: +m[1], dmg, chop: dmg, blow: 'Bite', breaks: true, challenge: kind.block.challenge }, gone: false }); }
    packs.push({ place: p.id, what: h.what, when: h.when || '', home, dogs, counter: kind.counter, state: 'rest', t: 0, spent: false }); }
  state.packs = packs.length; state.dogs = packs.reduce((n, q) => n + q.dogs.length, 0);
}
function hunt(dt) {
  const lead = party[0], out = !wx || OUT.greymaw.includes(wx.id), held = state.indoors || litFires.some((f) => Math.hypot(f[0] - lead.pos.x, f[1] - lead.pos.z) < 5);
  for (const pk of packs) { const live = pk.dogs.filter((d) => !d.gone);
    for (const d of pk.dogs) d.fig.mesh.visible = d.fig.shadow.visible = (out || d.down) && !d.gone;
    if (pk.spent || !out || mode !== 'walk') { for (const d of live) if (!d.down) d.fig.update(dt); continue; }
    const dist = Math.hypot(pk.home[0] - lead.pos.x, pk.home[1] - lead.pos.z); pk.t += dt;
    if (dist > 34 && pk.state !== 'rest') pk.state = 'rest';
    else if (dist <= 34 && pk.state === 'rest') { pk.state = 'circle'; pk.t = 0; if (talk && !(wx && wx.deaf)) talk.call('flank_seen', { who: 'edda', every: 30 }); say('Greymaw. They pace you, out past the light.'); }
    live.forEach((d, i) => { const f = d.fig; let tx, tz;
      if (pk.state === 'rest') { tx = pk.home[0] + Math.cos(i * 2.2) * 1.6; tz = pk.home[1] + Math.sin(i * 2.2) * 1.2; f.ready = false; }
      else { const ang = pk.t * 0.35 + i * (6.283 / live.length), close = pk.state === 'close' && !held, rad = close ? 2.4 : held ? 10 : 11 - Math.min(5, pk.t * 0.4); tx = lead.pos.x + Math.cos(ang) * rad; tz = lead.pos.z + Math.sin(ang) * rad * 0.8; f.ready = true; }
      if (height(tx, tz) > WATER_Y + 0.05 && !blocked(tx, tz)) f.to = new THREE.Vector3(tx, 0, tz);        // they will not cross deep water
      f.update(dt, pk.state === 'rest' ? 1.2 : 3.4); });
    if (pk.state === 'circle' && pk.t > 7 && !held) pk.state = 'close';
    if (pk.state === 'close' && !held && live.some((d) => d.fig.pos.distanceTo(lead.pos) < 3.0)) startFight(pk); }
}
const NAMES = { rafe: 'Rafe', merrick: 'Merrick', edda: 'Edda' }, IX = { rafe: 0, merrick: 1, edda: 2 };
function figOf(id) { if (IX[id] !== undefined) return party[IX[id]]; for (const pk of packs) for (const d of pk.dogs) if (d.data.id === id) return d.fig; return null; }
function startFight(pk) {
  mode = 'fight'; state.fightAt = pk.place; const lead = party[0];
  for (const f of party) { f.to = null; f.ready = true; }
  pk.dogs.forEach((d, i) => { const f = d.fig, side = f.pos.x >= lead.pos.x ? 1 : -1; f.to = new THREE.Vector3(lead.pos.x + side * (2.2 + (i % 2) * 0.9), 0, lead.pos.z + (i - 1.5) * 0.7); f.ready = true; });
  const P = slice.party.map((u) => { const g = levels ? levels.grown(u.id) : { hp: 0, atk: 0 }; return { ...u, hp: u.hp + g.hp, atk: u.atk + g.atk, gains: levels ? levels.gains(u.id) : [] }; });
  fight = new Fight({ ...slice, party: P, enemies: pk.dogs.map((d) => d.data), tell: `Greymaw. ${pk.counter}`, finds: '', form: 'file', passage: false, deaf: !!(wx && wx.deaf), blind: !!(wx && wx.blind) }, makeRng(pk.dogs.length * 104729 + Math.floor(tNow * 1000)));
  fight.pack = pk; state.log = []; say(`Greymaw. ${pk.counter}`); if (talk) talk.call('start', { who: 'rafe', every: 0 }); drawOrders();
}
function drawOrders() {
  const box = $('orders'); box.replaceChildren(); if (!fight || fight.over || !fight.waiting) return;
  const u = fight.unit(fight.waiting), h = document.createElement('p'); h.textContent = `${u.name}: ${u.hp} of ${u.max}`; box.append(h);
  for (const o of fight.options(fight.waiting)) { if (o.why || !o.targets.length || o.form) continue; const b = document.createElement('button'); b.type = 'button'; b.textContent = o.name; b.title = o.says || ''; b.onclick = () => order(o.id, o.targets[0]); box.append(b); }
}
function order(act, target) { if (!fight || !fight.waiting) return; fight.act(fight.waiting, act, target); take(); drawOrders(); }
function take() {
  for (const e of fight.events.splice(0)) { let line = null;
    if (e.t === 'attack') { const a = figOf(e.from), b = figOf(e.to); if (a && b) { a.face = Math.sign(b.pos.x - a.pos.x) || a.face; a.play('attack', 0.55); if (e.hit) setTimeout(() => b.play('hurt', 0.5), 220); }
      line = `${fight.unit(e.from).name}, ${e.name}, at ${fight.unit(e.to).name}: ${e.total} against ${e.ac}, ${e.hit ? 'a hit for ' + e.dmg : 'a miss'}.`;
      if (talk && fight.unit(e.to).side === 'party' && e.hit) talk.call(fight.unit(e.to).hp < fight.unit(e.to).max / 2 ? 'badly_hurt' : 'hit_taken', { who: e.to, every: 6 }); }
    else if (e.t === 'down') { const f = figOf(e.id); if (f) f.play('fall', 0.9, true); line = `${fight.unit(e.id).name} is down.`; if (talk) talk.call(fight.unit(e.id).side === 'party' ? 'ally_down' : 'enemy_down', { every: 2, ...(fight.unit(e.id).side === 'party' ? { not: e.id } : {}) }); }
    else if (e.t === 'flee') { line = e.text; for (const d of fight.pack.dogs) if (d.data.id === e.id) { d.fled = true; const f = d.fig, ax = f.pos.x - party[0].pos.x || 1, az = f.pos.z - party[0].pos.z; const L = Math.hypot(ax, az) || 1; f.to = new THREE.Vector3(f.pos.x + ax / L * 40, 0, f.pos.z + az / L * 40); f.ready = false; } }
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
  for (const d of fight ? fight.pack.dogs : []) d.fig.update(dt, 3.4);
}

function step(dt) {
  if (!state.ready) return; tNow += dt;
  const lead = party[0]; let dx = 0, dz = 0;
  if (keys.arrowleft || keys.a) dx -= 1; if (keys.arrowright || keys.d) dx += 1; if (keys.arrowup || keys.w) dz -= 1; if (keys.arrowdown || keys.s) dz += 1;
  if (mode === 'fight') { dx = dz = 0; lead.to = null; }
  if (dx || dz) { route = null; const L = Math.hypot(dx, dz), nx = lead.pos.x + dx / L * 0.8, nz = lead.pos.z + dz / L * 0.8; if (canGo(nx, nz)) lead.to = new THREE.Vector3(nx, 0, nz); else if (canGo(nx, lead.pos.z)) lead.to = new THREE.Vector3(nx, 0, lead.pos.z); else if (canGo(lead.pos.x, nz)) lead.to = new THREE.Vector3(lead.pos.x, 0, nz); else lead.to = null; }
  if (route && !lead.to && mode === 'walk') { const p = route.pts[route.i++]; if (p) lead.to = new THREE.Vector3(p[0], 0, p[1]); else { state.routeDone = route.id; route = null; } }
  const w = nearWay(lead.pos.x, lead.pos.z), on = w.d <= (w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2) + 0.4;
  const foot = weatherLook(dt), deep = height(lead.pos.x, lead.pos.z) < WATER_Y - 0.05; state.wading = deep;
  const sp = 2.3 * (deep ? WADE_PACE : on ? 1 : OFF_ROAD) * (keys.shift || state.run ? (deep ? 1 : RUN) : 1) * foot; state.onWay = on ? w.kind : null;
  const before = lead.dist; lead.update(dt, sp); state.walked += lead.dist - before;
  if (lead.to && !canGo(lead.pos.x + Math.sign(lead.to.x - lead.pos.x) * 0.4, lead.pos.z + Math.sign(lead.to.z - lead.pos.z) * 0.4) && !route) { lead.to = null; if (tNow - (state.deepSaid || -99) > 12) { state.deepSaid = tNow; say('Too deep. The mere takes a walker here: go round, or find where it shallows.'); } }
  // the others walk where the lead walked, so they come through a door the way the lead did
  if (!trail.length || Math.hypot(trail[trail.length - 1][0] - lead.pos.x, trail[trail.length - 1][1] - lead.pos.z) > 0.25) { trail.push([lead.pos.x, lead.pos.z]); if (trail.length > 60) trail.shift(); }
  for (let i = 1; i < party.length; i++) { const b = party[i], k = trail.length - 1 - 5 * i; if (k >= 0) { const [tx, tz] = trail[k]; if (Math.hypot(tx - b.pos.x, tz - b.pos.z) > 0.3) b.to = new THREE.Vector3(tx, 0, tz); } else if (party[i - 1].pos.distanceTo(b.pos) > 1.35) b.to = party[i - 1].pos.clone().add(new THREE.Vector3(-party[i - 1].face * 1.1, 0, 0)); b.update(dt, sp * 1.08); }
  // rooms: inside a building the book follows the room, the roof lifts away and the near walls drop to the sill
  { const rm = roomAt(lead.pos.x, lead.pos.z), id = rm ? rm.id : null; if (id !== state.room) { state.room = id; const sh = rm && rm.b.rooms[id]; if (sh) say(`${sh.name}. ${sh.smell[0].toUpperCase()}${sh.smell.slice(1)}.`); }
    for (const b of houses) { const inside = !!(rm && rm.b === b && rm.inside); if (inside !== b.inside) { b.inside = inside; if (b.roof) b.roof.visible = !inside; for (const c of b.cut) { c.o.scale.y = inside ? 1.0 / c.h : 1; c.o.position.y = inside ? c.y1 + 0.5 : c.y1 + c.h / 2; } }
      if (b.hearth) { const near = Math.hypot(lead.pos.x - b.at[0], lead.pos.z - b.at[1]); b.hearth.intensity = inside ? 30 + Math.sin(tNow * 7) * 2.5 + Math.sin(tNow * 17) * 1.5 : 0; if (b.flame) { b.flame.scale.set(1, 0.85 + Math.sin(tNow * 11) * 0.15, 1); } }
      for (const q of b.people || []) q.fig.update(dt); }
    state.indoors = !!(rm && rm.inside); }
  // the nearest place: its name comes up on approach, and the book follows it
  let best = null, bd = 1e9; for (const p of state.places) { const d = Math.hypot(p.x - lead.pos.x, p.z - lead.pos.z); p.d = d; if (d < bd) { bd = d; best = p; } }
  if (best && bd < 45 && state.near !== best) { state.near = best; say(best.name); }
  for (const p of state.places) if (p.d < 70) for (const q of p.people) q.fig.update(dt);
  hunt(dt); fightStep(dt);
  for (const pk of packs) if (pk.spent) for (const d of pk.dogs) { if (d.fled && !d.gone) { d.fig.update(dt, 5); if (d.fig.pos.distanceTo(party[0].pos) > 35) d.gone = true; } else if (d.down) d.fig.update(dt); }
  camAt.lerp(new THREE.Vector3(lead.pos.x + 2.5 * lead.face, 0, lead.pos.z * 1), Math.min(1, dt * 2.2));
  camera.position.set(camAt.x, 10.2, camAt.z + 14.5); camera.lookAt(camAt.x, 1.0, camAt.z - 0.6);
  { const e = party[2]; lamp.position.set(e.pos.x + 0.6, e.pos.y + 2.1, e.pos.z + 1.6); lamp.intensity = 13 + Math.sin(tNow * 9) * 0.8 + Math.sin(tNow * 23) * 0.5; }
  { const a = moths.geometry.attributes.position, e = party[2]; for (let i = 0; i < 14; i++) { const ph = tNow * (1.3 + i * 0.17) + i * 2.4, rr = 0.35 + 0.3 * Math.sin(tNow * 0.7 + i); a.setXYZ(i, e.pos.x + 0.5 + Math.cos(ph) * rr, e.pos.y + 1.5 + Math.sin(ph * 1.7 + i) * 0.35, e.pos.z + 0.4 + Math.sin(ph) * rr); } a.needsUpdate = true; }
  if (talk) { talk.walk(dt, lead.dist !== talk.seen && !(wx && (wx.quiet || wx.deaf)), state.onWay ? (state.near && state.near.d < 45 ? 'near' : 'road') : 'off'); talk.seen = lead.dist; talk.frame(dt); }
  ash.uniforms.t.value = tNow; ash.uniforms.c.value.copy(camAt);
  if (window.__region.draw !== false) frame.render(tNow, camera.position.distanceTo(new THREE.Vector3(camAt.x, 1, camAt.z)), 0);
  const r = canvas.getBoundingClientRect(), v = new THREE.Vector3();
  for (const p of state.places) { const show = p.d < Math.min(45, (state.sight || 24) * 1.9); p.tag.hidden = !show; if (show) { v.set(p.x, 3.2, p.z - 2.5); v.project(camera); p.tag.style.left = Math.max(90, Math.min(r.width - 90, (v.x + 1) / 2 * r.width)) + 'px'; p.tag.style.top = ((1 - v.y) / 2 * r.height) + 'px'; } }
  $('where').textContent = `${Math.round(state.walked)} m walked · ${state.onWay ? 'on the ' + state.onWay : 'off the ways'}${state.near ? ' · nearest: ' + state.near.name : ''}`;
}
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(1, 1280 / w); const W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); frame.size(W, H); }
addEventListener('resize', resize);
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointerdown', (e) => { if (!state.ready) return; const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) && dry(p.x, p.z)) { route = null; party[0].to = p; } });
let lastT = 0; function loop(ms) { const dt = Math.min(0.05, (ms - lastT) / 1000 || 0.016); lastT = ms; step(dt); requestAnimationFrame(loop); }

window.__region = { step, party, state, height, dry, nearWay, houses: () => houses, roomAt, canGo, packs, order, get fight() { return fight; }, get mode() { return mode; },
  follow(id, back) { const r = R.routes.find((x) => x.id === id); if (!r) return false; const pts = back ? [...r.pts].reverse() : r.pts; party.forEach((f, i) => { f.pos.set(pts[0][0] - i * 1.2, 0, pts[0][1]); f.to = null; }); route = { id, pts, i: 1 }; state.routeDone = null; state.walked = 0; return r.length; },
  goto(id) { const p = state.places.find((x) => x.id === id); if (!p) return false; party.forEach((f, i) => { f.pos.set(p.x - i * 1.2, 0, p.z + 3); f.to = null; }); camAt.set(p.x, 0, p.z + 3); return true; },
  get book() { return book; }, get region() { return R; } };
(async () => {
  const zone = /^z\d+[a-z]?$/.test(hash) ? hash : await zoneFor(hash) || 'z3';
  R = await loadRegion(zone); const z = await loadZone(zone);
  if (!R || !z) { say(`No region is built for ${zone}.`); $('title').textContent = 'No such country'; return; }
  state.zone = zone; const t0 = performance.now(); build(z); state.buildMs = Math.round(performance.now() - t0); resize();
  const still = location.search.includes('still'); for (let i = 0; i < 3; i++) step(0.016);
  if (!still) requestAnimationFrame(loop);
  [rules, slice, levels] = await Promise.all([loadRules(), loadSlice(), loadLevels()]); setHunters(z); window.__region.levels = levels;
  const wd = await loadWeather();
  if (wd) { const q = new URLSearchParams(location.search); wx = new Weather(wd, makeRng(1203), q.get('wx')); wx.on.change = (w) => say(w.banner); wx.on.cue = (w) => say(w.cue); window.__region.weather = wx; say(wd.weathers[wx.id].banner); }
  const lines = await loadTalk();
  if (lines) { const st = document.createElement('style'); st.textContent = TALK_CSS; document.head.append(st); const v3 = new THREE.Vector3(), ix = { rafe: 0, merrick: 1, edda: 2 };
    talk = new Talk({ lines, layer: document.body, rng: makeRng(91), project: (id) => { const f = party[ix[id]]; if (!f) return null; const r = canvas.getBoundingClientRect(); v3.copy(f.pos); v3.y += 2.45; v3.project(camera); return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height }; } }); window.__region.talk = talk; }
  book = await openBook({ zone, part: 'winter', rng: makeRng(4242), mod: 2, say, where: () => state.room || (state.near ? state.near.id : R.places[0].id), canSearch: () => !!state.room || (!!state.near && state.near.d < 12) });
})();
