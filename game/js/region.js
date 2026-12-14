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
import { makeRng } from './fight.js';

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
  update(dt, speed) {
    this.t += dt; let moving = false;
    if (this.to) { const d = this.to.clone().sub(this.pos); d.y = 0; const L = d.length(); if (L > 0.05) { const st = Math.min(L, (speed || this.speed) * dt); this.pos.addScaledVector(d.normalize(), st); this.dist += st; moving = true; if (Math.abs(d.x) > 0.2) this.face = d.x > 0 ? 1 : -1; } else this.to = null; }
    this.pos.y = height(this.pos.x, this.pos.z);
    const fr = (name, k) => ANIM[name][0] + Math.min(ANIM[name][1] - 1, Math.floor(k * ANIM[name][1]));
    const col = moving ? fr('walk', (this.dist / 1.55) % 1) : fr('idle', (this.t * 0.45) % 1);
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
function height(x, z) {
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
const herons = [];
const WADE = 0.75, WADE_PACE = 0.4;          // new: water to the thigh can be waded at 40 parts in 100; deeper, the mere takes a walker
const canGo = (x, z) => height(x, z) > WATER_Y - WADE;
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
function weatherLook(dt) {
  if (!wx) return 1; wx.tick(dt); const n = wx.now(), sh = (id) => wx.share(id);
  scene.fog.density = 0.0125 * Math.pow(24 / n.sight, 0.62);
  const fc = new THREE.Color(0x24282b).lerp(new THREE.Color(0x2c3a2a), sh('miasma')).lerp(new THREE.Color(0x3a1f14), sh('squall') * 0.8).lerp(new THREE.Color(0x1d2733), sh('hoarfrost') * 0.8).lerp(new THREE.Color(0x1c2024), sh('sleet') * 0.6); scene.fog.color.copy(fc);
  hemi.intensity = 1.7 + 0.9 * sh('hoarfrost') + 0.35 * sh('calm') - 0.35 * sh('sleet') - 0.2 * sh('miasma'); hemi.color.set(0x9aa6b3).lerp(new THREE.Color(0xbfd6ff), sh('hoarfrost')).lerp(new THREE.Color(0xff9a6a), sh('squall') * 0.6).lerp(new THREE.Color(0xa9c49a), sh('miasma') * 0.5);
  fallM.uniforms.t.value = tNow; fallM.uniforms.c.value.copy(camAt); fallM.uniforms.sleet.value = sh('sleet'); fallM.uniforms.cinder.value = sh('squall'); fallM.uniforms.frost.value = sh('hoarfrost');
  ash.uniforms.px.value = 2 * (sh('ashfall') + 0.5 * sh('miasma') + 0.6 * sh('sleet') + 0.8 * sh('squall'));        // nothing falls in the Calm or the frost
  { const out = sh('ashfall') + sh('squall') < 0.5; for (const h of herons) h.visible = out; }      // the lore: herons go to ground in ashfall and in a squall
  moths.visible = sh('sleet') < 0.5; lamp.intensity = 13 * (1 + 0.25 * sh('squall') - 0.3 * sh('sleet'));
  state.weather = n.id; state.sight = n.sight; return n.footing; }        // Edda's lamp, as on the Causeway

function build(zoneData) {
  for (const r of R.routes) if (r.kind !== 'listen') for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i]; segs.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], L2: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, kind: r.kind }); }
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
    if (has(/\bfire\b|hearth|kiln/)) { const [px, pz] = spot(), h0 = height(px, pz); add(new THREE.CylinderGeometry(0.95, 1.05, 0.3, 10), stoneM, px, h0 + 0.15, pz); if (lit) { add(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa24a }), px, h0 + 0.36, pz).scale.y = 0.45; const l = new THREE.PointLight(0xff9a50, 22, 16, 1.6); l.position.set(px, h0 + 1.1, pz + 0.4); root.add(l); } props.push(lit ? 'fire, lit' : 'fire ring, cold'); }
    if (p.into) { for (const sx of [-0.8, 0.8]) add(new THREE.BoxGeometry(0.18, 2.3, 0.18), dark, x + sx, y() + 1.15, z - 4.2); add(new THREE.BoxGeometry(1.9, 0.18, 0.2), dark, x, y() + 2.3, z - 4.2); props.push('door'); }
    const people = []; let n = 0;
    for (const who of s.who || []) { const name = who.who.split(/,| who | with /)[0].trim(); if (/^Edda\b/.test(name)) continue; let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      const a = n * 1.9 + p.n * 0.7, fx = x + Math.cos(a) * 2.6, fz = z - 1.4 + Math.sin(a) * 1.4; if (!dry(fx, fz)) continue; const f = new Fig('folk-' + 'abcd'[h % 4], fx, fz, n % 2 ? -1 : 1); f.speed = 0; if (/child/i.test(name)) f.small = 0.72; f.update(0); people.push({ fig: f, name, who: who.who }); n++; }
    if ((s.hunts || []).some((h) => /heron/i.test(h.what || ''))) for (let i = 0; i < 2; i++) {      // the sheet names gallows herons here: they stand in the nearest water
      for (let a = 0; a < 40; a++) { const ang = a * 0.7 + i * 2.1 + p.n, rr = 8 + a * 1.2, hx = x + Math.cos(ang) * rr, hz = z + Math.sin(ang) * rr * 0.7; if (height(hx, hz) < WATER_Y - 0.05) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), new THREE.MeshLambertMaterial({ map: state.heronTex, alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set(hx, WATER_Y + 0.6, hz); m.rotation.x = -0.15; m.scale.x = i ? -1 : 1; root.add(m); herons.push(m); state.herons++; break; } } }
    const tag = document.createElement('div'); tag.className = 'tag place'; tag.textContent = p.name; tag.hidden = true; marks.append(tag);
    state.places.push({ ...p, x, z, props, people, tag, hunts: (s.hunts || []).length });
  }
  const start = R.places.find((p) => p.id === hash) || R.places[0];
  const sx = start.at[0], sz = start.at[1] + 3;
  party.push(new Fig('rafe', sx, sz), new Fig('merrick', sx - 1.3, sz + 0.2), new Fig('edda', sx - 2.6, sz));
  camAt.set(sx, 0, sz); $('title').textContent = R.name.replace(/^Z\w+ · /, ''); state.ready = true;
}

function step(dt) {
  if (!state.ready) return; tNow += dt;
  const lead = party[0]; let dx = 0, dz = 0;
  if (keys.arrowleft || keys.a) dx -= 1; if (keys.arrowright || keys.d) dx += 1; if (keys.arrowup || keys.w) dz -= 1; if (keys.arrowdown || keys.s) dz += 1;
  if (dx || dz) { route = null; const L = Math.hypot(dx, dz), nx = lead.pos.x + dx / L * 0.8, nz = lead.pos.z + dz / L * 0.8; if (canGo(nx, nz)) lead.to = new THREE.Vector3(nx, 0, nz); else if (canGo(nx, lead.pos.z)) lead.to = new THREE.Vector3(nx, 0, lead.pos.z); else if (canGo(lead.pos.x, nz)) lead.to = new THREE.Vector3(lead.pos.x, 0, nz); else lead.to = null; }
  if (route && !lead.to) { const p = route.pts[route.i++]; if (p) lead.to = new THREE.Vector3(p[0], 0, p[1]); else { state.routeDone = route.id; route = null; } }
  const w = nearWay(lead.pos.x, lead.pos.z), on = w.d <= (w.kind === 'road' ? ROAD_W / 2 : TRACK_W / 2) + 0.4;
  const foot = weatherLook(dt), deep = height(lead.pos.x, lead.pos.z) < WATER_Y - 0.05; state.wading = deep;
  const sp = 2.3 * (deep ? WADE_PACE : on ? 1 : OFF_ROAD) * (keys.shift || state.run ? (deep ? 1 : RUN) : 1) * foot; state.onWay = on ? w.kind : null;
  const before = lead.dist; lead.update(dt, sp); state.walked += lead.dist - before;
  if (lead.to && !canGo(lead.pos.x + Math.sign(lead.to.x - lead.pos.x) * 0.4, lead.pos.z + Math.sign(lead.to.z - lead.pos.z) * 0.4) && !route) { lead.to = null; if (tNow - (state.deepSaid || -99) > 12) { state.deepSaid = tNow; say('Too deep. The mere takes a walker here: go round, or find where it shallows.'); } }
  for (let i = 1; i < party.length; i++) { const a = party[i - 1], b = party[i]; if (a.pos.distanceTo(b.pos) > 1.35) b.to = a.pos.clone().add(new THREE.Vector3(-a.face * 1.1, 0, i % 2 ? 0.25 : -0.2)); b.update(dt, sp * 1.05); }
  // the nearest place: its name comes up on approach, and the book follows it
  let best = null, bd = 1e9; for (const p of state.places) { const d = Math.hypot(p.x - lead.pos.x, p.z - lead.pos.z); p.d = d; if (d < bd) { bd = d; best = p; } }
  if (best && bd < 45 && state.near !== best) { state.near = best; say(best.name); }
  for (const p of state.places) if (p.d < 70) for (const q of p.people) q.fig.update(dt);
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

window.__region = { step, party, state, height, dry, nearWay,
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
  const wd = await loadWeather();
  if (wd) { const q = new URLSearchParams(location.search); wx = new Weather(wd, makeRng(1203), q.get('wx')); wx.on.change = (w) => say(w.banner); wx.on.cue = (w) => say(w.cue); window.__region.weather = wx; say(wd.weathers[wx.id].banner); }
  const lines = await loadTalk();
  if (lines) { const st = document.createElement('style'); st.textContent = TALK_CSS; document.head.append(st); const v3 = new THREE.Vector3(), ix = { rafe: 0, merrick: 1, edda: 2 };
    talk = new Talk({ lines, layer: document.body, rng: makeRng(91), project: (id) => { const f = party[ix[id]]; if (!f) return null; const r = canvas.getBoundingClientRect(); v3.copy(f.pos); v3.y += 2.45; v3.project(camera); return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height }; } }); window.__region.talk = talk; }
  book = await openBook({ zone, part: 'winter', rng: makeRng(4242), mod: 2, say, where: () => (state.near ? state.near.id : R.places[0].id), canSearch: () => !!state.near && state.near.d < 12 });
})();
