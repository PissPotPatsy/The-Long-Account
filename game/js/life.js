// V7 (sitting 124): small life and the signs of people, from data/life/ (gen by tools/gen_life.js).
// Small life: only the kinds the lore gives each country, only where the lore says they live, moving simply and getting out of
// the party's way. Beasts never speak or act as people. Signs of people: middens, washing, tools left out and worn paths by the
// houses that keep a fire, footprints in soft ground; and between the places, small sights so no spot is more than about 30 s'
// walk (69 m) from something. Every form, size, colour, count and placing here is new. ?oldlife turns it all off.
import * as THREE from '../vendor/three.module.js';
import { flap } from './wxlook.js';

export const OLDLIFE = typeof location !== 'undefined' && /[?&]oldlife\b/.test(location.search);
const OLDBIG = typeof location !== 'undefined' && /[?&]oldbig\b/.test(location.search);      // sitting 140: without the herons standing and the rooks wheeling
export async function loadLife() { for (const p of ['../data/life/catalogue.json', 'data/life/catalogue.json']) { try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }

// ---- geometry helpers: everything merged per material, so the signs and sights cost a few draws a country
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), M4 = new THREE.Matrix4();
class Bag { constructor() { this.p = []; this.n = []; this.c = []; this.h = []; this.top = null; }      /* top: a hung thing's line, for the cloth's swing (sitting 136) */
  add(g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, col = null) { const g2 = g.index ? g.toNonIndexed() : g.clone(); M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); g2.applyMatrix4(M4); if (!g2.attributes.normal) g2.computeVertexNormals();
    this.p.push(...g2.attributes.position.array); { const P = g2.attributes.position; for (let i = 0; i < P.count; i++) this.h.push(this.top === null ? 0 : Math.max(0, this.top - P.getY(i))); } this.n.push(...g2.attributes.normal.array); const k = col || [1, 1, 1], cnt = g2.attributes.position.count; for (let i = 0; i < cnt; i++) this.c.push(k[0], k[1], k[2]); g2.dispose(); }
  mesh(mat) { if (!this.p.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); if (this.h.some((v) => v > 0)) g.setAttribute('aHang', new THREE.Float32BufferAttribute(this.h, 1)); const m = new THREE.Mesh(g, mat); m.userData.life = true; m.receiveShadow = true; return m; } }
const shade = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
const G = { stone: new THREE.DodecahedronGeometry(0.5, 0), box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 6), mound: new THREE.SphereGeometry(0.5, 8, 5, 0, 6.283, 0, 1.57), disc: (() => { const g = new THREE.CircleGeometry(0.5, 8); g.rotateX(-Math.PI / 2); return g; })(), plane: new THREE.PlaneGeometry(1, 1), torus: new THREE.TorusGeometry(0.45, 0.04, 4, 14), cone: new THREE.ConeGeometry(0.5, 1, 7, 1, true) };

// ---- the creatures' bodies (unit sized, facing +x), drawn as instanced parts
function bodyGeo(len, thick) { const g = new THREE.SphereGeometry(0.5, 7, 5); g.scale(len, thick, thick); return g; }
function wingGeo(span, chord) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, chord * 0.5, 0, span * 0.25, -chord * 0.5, 0, span, chord * 0.6, 0, 0.02, chord * 0.5, 0, span * 0.25, 0, 0, 0], 3)); g.computeVertexNormals(); return g; }
function mergeG(list) { const b = new Bag(); for (const [g, x, y, z, rx, ry, rz, sx, sy, sz] of list) b.add(g, x, y, z, rx || 0, ry || 0, rz || 0, sx || 1, sy || 1, sz || 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); return g; }
const BODY = {
  heron: () => mergeG([[bodyGeo(0.7, 0.2), 0, 0, 0], [new THREE.CylinderGeometry(0.03, 0.04, 0.5, 4), 0.42, 0.04, 0, 0, 0, -1.35], [new THREE.ConeGeometry(0.03, 0.2, 4), 0.74, 0.06, 0, 0, 0, -1.57], [new THREE.CylinderGeometry(0.012, 0.012, 0.5, 3), -0.5, -0.03, 0, 0, 0, 1.45]]),
  crane: () => mergeG([[bodyGeo(0.5, 0.26), 0, 0.85, 0], [new THREE.CylinderGeometry(0.03, 0.045, 0.55, 4), 0.2, 1.15, 0, 0, 0, -0.35], [new THREE.SphereGeometry(0.06, 5, 4), 0.3, 1.42, 0], [new THREE.ConeGeometry(0.025, 0.22, 4), 0.43, 1.42, 0, 0, 0, -1.57], [new THREE.CylinderGeometry(0.014, 0.014, 0.72, 3), 0.02, 0.36, 0.05], [new THREE.CylinderGeometry(0.014, 0.014, 0.72, 3), -0.03, 0.36, -0.05]]),
  small: () => bodyGeo(1, 0.45), bat: () => bodyGeo(0.8, 0.5), owl: () => mergeG([[bodyGeo(0.9, 0.55), 0, 0, 0], [new THREE.SphereGeometry(0.28, 6, 4), 0.38, 0.12, 0]]),
  strider: () => mergeG([[bodyGeo(0.35, 0.1), 0, 0.02, 0], ...[[0.2, 0.45], [-0.25, 0.4], [0.05, 0.5]].flatMap(([x, l]) => [[G.box, x, 0.01, l / 2, 0, 0, 0, 0.02, 0.01, l], [G.box, x, 0.01, -l / 2, 0, 0, 0, 0.02, 0.01, l]])]),
  darter: () => mergeG([[G.box, 0, 0, 0, 0, 0, 0, 1, 0.08, 0.08], [G.box, 0.2, 0.02, 0, 0, 0, 0, 0.18, 0.01, 1.1], [G.box, 0.05, 0.02, 0, 0, 0, 0, 0.16, 0.01, 0.95]]),
  swimmer: () => mergeG([[new THREE.SphereGeometry(0.09, 6, 4), 0, 0.02, 0], [G.box, -0.35, 0, 0.08, 0, -0.18, 0, 0.6, 0.005, 0.02], [G.box, -0.35, 0, -0.08, 0, 0.18, 0, 0.6, 0.005, 0.02]]),
  toad: () => { const g = new THREE.SphereGeometry(0.5, 7, 5); g.scale(1, 0.55, 0.85); g.translate(0, 0.25, 0); return g; },
  rat: () => mergeG([[bodyGeo(0.55, 0.32), 0, 0.12, 0], [new THREE.ConeGeometry(0.1, 0.25, 5), 0.32, 0.12, 0, 0, 0, -1.57], [new THREE.CylinderGeometry(0.01, 0.025, 0.7, 3), -0.6, 0.05, 0, 0, 0, 1.45]]),
  seg: () => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 5); g.rotateZ(Math.PI / 2); return g; },
  heronStand: () => mergeG([[bodyGeo(0.8, 0.2), 0, 0.98, 0, 0, 0, 0.45], [new THREE.CylinderGeometry(0.024, 0.034, 0.52, 5), 0.3, 1.3, 0, 0, 0, -0.18], [new THREE.SphereGeometry(0.05, 6, 4), 0.35, 1.56, 0], [new THREE.ConeGeometry(0.02, 0.24, 4), 0.5, 1.55, 0, 0, 0, -1.57], [new THREE.CylinderGeometry(0.004, 0.004, 0.22, 3), 0.3, 1.6, 0, 0, 0, 1.25], [new THREE.CylinderGeometry(0.014, 0.012, 0.76, 3), -0.02, 0.38, 0.05], [new THREE.CylinderGeometry(0.014, 0.012, 0.76, 3), 0.02, 0.38, -0.05], [new THREE.ConeGeometry(0.09, 0.3, 4), -0.38, 0.84, 0, 0, 0, 1.9]]),      /* sitting 140: a Gallows heron standing, the long neck drawn up, the dagger bill level, the tail down */
};
const WING = { heron: [1.0, 0.4], small: [1.1, 0.5], bat: [1.0, 0.6], owl: [1.2, 0.6] };
let dotT = null; const dotTex = () => dotT || (dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })());

// o: { zone, cat, root, rng, height(x, z), waterY(x, z), free(x, z): ground where a thing may lie (not wall, floor, way or water),
//      places [{ id, x, z, text }], smoke [[x, y, z]...] (the sprites of chimney smoke), fires [[x, z]...], segs, bounds [x0, z0, x1, z1],
//      roofs(box, n) → [[x, y, z]...], wetness(x, z) 0..1 }
export function buildLife(o) {
  const { cat, root, rng, height: H, waterY } = o, Z = o.zone, [x0, z0, x1, z1] = o.bounds, t0 = performance.now();
  const kinds = cat.kinds.filter((k) => k.zones.includes(Z)), counts = {}, group = new THREE.Group(); group.name = 'life'; root.add(group);
  const water = (x, z) => H(x, z) < waterY(x, z) - 0.05, wet = o.wetness || ((x, z) => Math.max(0, Math.min(1, 1 - (H(x, z) - waterY(x, z)) / 1.5)));
  const pick = (a) => a[Math.floor(rng() * a.length)], within = (x, z) => x > x0 && x < x1 && z > z0 && z < z1;
  const ring = (cx, cz, r0, r1, test, tries = 30) => { for (let i = 0; i < tries; i++) { const a = rng() * 6.283, r = r0 + rng() * (r1 - r0), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (within(x, z) && test(x, z)) return [x, z]; } return null; };
  // ---- the houses that keep a fire: clusters of chimney smoke standing well above the ground
  const hearths = []; for (const [x, y, z] of o.smoke) { if (y - H(x, z) < 2.8) continue; if (hearths.some((h) => Math.hypot(h[0] - x, h[1] - z) < 3)) continue; hearths.push([x, z]); }
  for (const [x, z] of o.fireAt || []) if (!hearths.some((h) => Math.hypot(h[0] - x, h[1] - z) < 8)) hearths.push([x, z]);      // the houses whose plan keeps a fire, smoke drawn or not
  const near = (x, z, r, list) => list.some((p) => Math.hypot(p[0] - x, p[1] - z) < r);
  // ---- the nearest point of a way
  const wayAt = (x, z) => { let bd = 1e9, bx = 0, bz = 0; for (const s of o.segs) { const dx = s.bx - s.ax, dz = s.bz - s.az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / L2)), px = s.ax + dx * t, pz = s.az + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; bx = px; bz = pz; } } return [bx, bz, bd]; };

  // ================= the signs of people =================
  const mats = {}, bags = {}; const bag = (k) => bags[k] || (bags[k] = new Bag());
  const MAT = { stone: 0x77736a, dark: 0x2e2820, wood: 0x6a5a44, bone: 0xc9c0aa, peat: 0x2a2018, earth: 0x4a3e30, cloth: 0xffffff, iron: 0x3a3a3a };
  const signs = { middens: 0, washing: 0, tools: 0, paths: 0, footprints: 0 }, paths = [];
  const S0 = cat.signs.reduce((m, s) => (m[s.id] = s.share, m), {});
  const CLOTH = ['#7a7266', '#8e8676', '#5e5a52', '#6e5a48', '#5a6266', '#8a7c62', '#6a5048'];
  for (const [hx, hz] of hearths) { const yard = []; const put = (r0, r1) => { const p = ring(hx, hz, r0, r1 + 4, (x, z) => o.free(x, z) && !near(x, z, 1.8, yard), 60); if (p) yard.push(p); return p; };
    if (rng() < S0.midden) { const p = put(5, 10); if (p) { const [x, z] = p, y = H(x, z), r = 1.1 + rng() * 0.8; bag('earth').add(G.mound, x, y - 0.08, z, 0, rng() * 6, 0, r * 2, 1.1 + rng() * 0.5, r * 1.6, shade(MAT.earth, 0.8 + rng() * 0.3)); bag('earth').add(G.mound, x + 0.2, y + 0.05, z - 0.1, 0, rng() * 6, 0, r * 1.2, 0.9, r, shade('#6e6a62', 0.9 + rng() * 0.2));      /* the ash thrown on top */
      for (let k = 0; k < 10; k++) { const a = rng() * 6.283, d = rng() * r * 0.9; bag('bone').add(G.cyl, x + Math.cos(a) * d, y + 0.3 - d * 0.15, z + Math.sin(a) * d, rng() * 3, rng() * 6, 1.57, 0.035, 0.25 + rng() * 0.25, 0.035, shade(MAT.bone, 0.75 + rng() * 0.25)); }
      for (let k = 0; k < 5; k++) { const a = rng() * 6.283, d = rng() * r; bag('stone').add(G.disc, x + Math.cos(a) * d, y + 0.32 - d * 0.15, z + Math.sin(a) * d, rng() * 0.6, rng() * 6, 0, 0.12, 1, 0.09, shade('#d8d2c2', 0.9)); }      // shells and crock
      signs.middens++; } }
    if (rng() < (S0.fuel || 0)) { const p = put(3, 7); if (p) { const [x, z] = p, y = H(x, z), ry = rng() * 6.283, ca = Math.cos(ry), sa = Math.sin(ry);
      if (Z === 'z3') { for (let k = 0; k < 24; k++) { const c = k % 4, r = Math.floor(k / 4) % 2, l = Math.floor(k / 8), lx = (c - 1.5) * 0.36, lz = (r - 0.5) * 0.42; bag('peat').add(G.box, x + ca * lx - sa * lz, y + 0.07 + l * 0.14, z + sa * lx + ca * lz, 0, -ry + (rng() - 0.5) * 0.2, 0, 0.34, 0.13, 0.2, shade(MAT.peat, 0.8 + rng() * 0.5)); } }      /* peat turves, stacked */
      else { for (let k = 0; k < 18; k++) { const c = k % 6, l = Math.floor(k / 6), lx = (c - 2.5) * 0.17 + (l % 2) * 0.08; bag('wood').add(G.cyl, x + ca * lx, y + 0.09 + l * 0.15, z + sa * lx, 1.5708, -ry + 1.5708, 0, 0.16, 0.9 + rng() * 0.2, 0.16, shade(rng() < 0.6 ? '#d8d2c4' : '#8a7a62', 0.75 + rng() * 0.2)); } }      /* split birch, its bark pale */
      signs.fuel = (signs.fuel || 0) + 1; } }
    if (rng() < S0.washing) { const p = put(4, 9); if (p) { const [x, z] = p, a = rng() * 3.14, L = 3 + rng() * 1.5, ca = Math.cos(a), sa = Math.sin(a), ends = [[x - ca * L / 2, z - sa * L / 2], [x + ca * L / 2, z + sa * L / 2]];
      if (ends.every(([ex, ez]) => o.free(ex, ez))) { for (const [ex, ez] of ends) bag('wood').add(G.cyl, ex, H(ex, ez) + 0.9, ez, 0, 0, 0, 0.07, 1.8, 0.07, shade(MAT.wood, 0.7));
        const ly = Math.min(H(...ends[0]), H(...ends[1])) + 1.72; bag('iron').add(G.cyl, x, ly, z, 0, -a, 1.5708, 0.012, L, 0.012, shade('#5a5246'));
        const n = 3 + Math.floor(rng() * 3); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5 + (rng() - 0.5) * 0.08, cx = x + ca * L * t, cz = z + sa * L * t, w = 0.4 + rng() * 0.4, h = 0.5 + rng() * 0.5; bag('cloth').top = ly; bag('cloth').add(G.plane, cx, ly - h / 2, cz, 0, -a, (rng() - 0.5) * 0.12, w, h, 1, shade(pick(CLOTH), 0.9 + rng() * 0.2)); }
        signs.washing++; } } }
    if (rng() < S0.tools) { const p = put(3, 6); if (p) { const [x, z] = p, y = H(x, z); const what = rng();
      if (what < 0.4) { bag('wood').add(G.cyl, x, y + 0.55, z, 0.25, rng() * 6, 0, 0.035, 1.1, 0.035, shade(MAT.wood, 0.8)); bag('iron').add(G.box, x, y + 0.1, z - 0.13, 0.25, 0, 0, 0.2, 0.28, 0.02); }      // a spade, leant
      else if (what < 0.75) { bag('wood').add(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 8, 1, true), x, y + 0.15, z, 0, 0, 0, 1, 1, 1, shade(MAT.wood, 0.6)); bag('iron').add(G.torus, x, y + 0.28, z, 1.57, 0, 0, 0.36, 0.36, 0.36); }      // a bucket
      else { bag('wood').add(G.cyl, x, y + 0.42, z, 0, 0, 0, 0.34, 0.06, 0.34, shade(MAT.wood, 0.75)); for (let k = 0; k < 3; k++) { const a = k * 2.09; bag('wood').add(G.cyl, x + Math.cos(a) * 0.12, y + 0.2, z + Math.sin(a) * 0.12, Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15, 0.035, 0.42, 0.035, shade(MAT.wood, 0.6)); } }      // a stool
      signs.tools++; } }
    // the path worn to the nearest way, from the free ground by the house
    const [wx, wz, wd] = wayAt(hx, hz); if (wd > 6 && wd < 70) { let st = null, bd = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = hx + Math.cos(a) * 6, z = hz + Math.sin(a) * 6; if (!o.free(x, z)) continue; const d = Math.hypot(x - wx, z - wz); if (d < bd) { bd = d; st = [x, z]; } }
      if (st) { const L = Math.hypot(wx - st[0], wz - st[1]), n = Math.max(2, Math.ceil(L / 1.5)); let ok = true; for (let k = 1; k < n; k++) { const t = k / n, x = st[0] + (wx - st[0]) * t, z = st[1] + (wz - st[1]) * t; if (!o.free(x, z) && t < 0.85) { ok = false; break; } }
        if (ok) { paths.push([st[0], st[1], wx, wz]); signs.paths++; } } } }
  // the paths drawn as a worn strip that follows the ground, fading at its edges
  if (paths.length) { const P = [], C = [], I = []; const ec = new THREE.Color(0x4e4234);
    for (const [ax, az, bx, bz] of paths) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.ceil(L / 1.2)), dx = (bx - ax) / L, dz = (bz - az) / L, nx = -dz, nz = dx, base = P.length / 3;
      for (let k = 0; k <= n; k++) { const t = k / n, wob = Math.sin(t * 9 + ax) * 0.35, cx = ax + (bx - ax) * t + nx * wob, cz = az + (bz - az) * t + nz * wob, w = 0.55 + 0.15 * Math.sin(t * 5 + az), end = Math.min(1, t * 6, (1 - t) * 3 + 0.4);
        for (const s of [-1.6, -0.6, 0.6, 1.6]) { const x = cx + nx * w * s, z = cz + nz * w * s; P.push(x, H(x, z) + 0.035, z); const a = (Math.abs(s) > 1 ? 0 : 0.72) * end; C.push(ec.r, ec.g, ec.b, a); } }
      for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) { const a = base + k * 4 + j, b = a + 4; I.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.userData.life = true; m.renderOrder = 1; group.add(m); }
  // footprints: along the worn paths, and along the ways near the houses where the ground is soft
  { const prints = []; const walkLine = (ax, az, bx, bz, step) => { const L = Math.hypot(bx - ax, bz - az); if (L < 1) return; const dx = (bx - ax) / L, dz = (bz - az) / L; for (let d = rng() * step, k = 0; d < L; d += step * (0.85 + rng() * 0.3), k++) { const s = k % 2 ? 0.13 : -0.13, x = ax + dx * d - dz * s, z = az + dz * d + dx * s; if (prints.length < 4000) prints.push([x, z, Math.atan2(dz, dx)]); } };
    for (const [ax, az, bx, bz] of paths) { walkLine(ax, az, bx, bz, 0.72); if (rng() < 0.5) walkLine(bx, bz, ax, az, 0.75); }
    for (const s of o.segs) { const mx = (s.ax + s.bx) / 2, mz = (s.az + s.bz) / 2; if (!near(mx, mz, 60, hearths)) continue; const L = Math.hypot(s.bx - s.ax, s.bz - s.az), dx = (s.bx - s.ax) / (L || 1), dz = (s.bz - s.az) / (L || 1);
      for (let d = 0; d < L; d += 1.5) { const x = s.ax + dx * d, z = s.az + dz * d; if (wet(x, z) > 0.45 && rng() < 0.6) { const off = (rng() - 0.5) * 2; prints.push([x - dz * off, z + dx * off, Math.atan2(dz, dx) + (rng() < 0.5 ? Math.PI : 0)]); } } }
    for (const [x, z, a] of prints) bag('print').add(G.disc, x, H(x, z) + 0.025, z, 0, -a, 0, 0.26, 1, 0.1, shade('#1e1912', 0.9 + rng() * 0.2));
    signs.footprints = prints.length; }

  // ================= the sights between the places =================
  const SIGHTS = cat.sights[Z] || [], REACH = cat.reach_m || 69, sights = []; let cover = null;
  { const anchors = [...o.places.map((p) => [p.x, p.z]), ...hearths]; const Gd = 20; let n0 = 0, nb = 0; const gaps = [];
    for (let z = z0; z < z1; z += Gd) for (let x = x0; x < x1; x += Gd) { n0++; if (near(x, z, REACH, anchors)) nb++; else gaps.push([x, z]); }
    for (const [gx, gz] of gaps) { if (near(gx, gz, REACH, sights)) continue; const p = ring(gx, gz, 0, 14, (x, z) => o.free(x, z) && !water(x, z), 12); if (!p) continue; const [x, z] = p, y = H(x, z), [id] = pick(SIGHTS); sights.push([x, z, id]);
      const ry = rng() * 6.283, st = (k) => shade(MAT.stone, 0.75 + rng() * 0.35 * k);
      if (id === 'cairn') { let yy = y; for (let k = 0; k < 8 + Math.floor(rng() * 4); k++) { const s = 0.75 - k * 0.05; bag('stone').add(G.stone, x + (rng() - 0.5) * 0.25, yy + s * 0.3, z + (rng() - 0.5) * 0.25, rng() * 3, rng() * 3, 0, s, s * 0.6, s, st(1)); yy += s * 0.45; } }
      else if (id === 'wall-run') { const L = 5 + rng() * 6, ca = Math.cos(ry), sa = Math.sin(ry); for (let d = 0; d < L; d += 0.45) { const fallen = rng() < 0.4, xx = x + ca * d + (fallen ? (rng() - 0.5) * 1.6 : 0), zz = z + sa * d + (fallen ? (rng() - 0.5) * 1.6 : 0), hh = fallen ? 0.15 : 0.2 + rng() * 0.5; bag('stone').add(G.stone, xx, H(xx, zz) + hh / 2, zz, rng() * 3, rng() * 3, 0, 0.5, hh * 1.5, 0.55, st(1)); } }
      else if (id === 'bones') { const rib = new THREE.TorusGeometry(0.3, 0.03, 4, 10, Math.PI * 0.85); bag('bone').add(G.cyl, x, y + 0.05, z, 0, -ry, 1.5708, 0.045, 1.2, 0.045, shade(MAT.bone, 0.8));      // a spine, its ribs standing, a skull
        for (let k = 0; k < 8; k++) { if (rng() < 0.2) continue; const d = (k - 3.5) * 0.12; bag('bone').add(rib, x + Math.cos(ry) * d, y + 0.02, z + Math.sin(ry) * d, 0, -ry + 1.5708, (rng() - 0.5) * 0.4, 1, 1 - Math.abs(k - 3.5) * 0.06, 1, shade(MAT.bone, 0.78 + rng() * 0.15)); }
        bag('bone').add(G.stone, x + Math.cos(ry) * 0.85, y + 0.11, z + Math.sin(ry) * 0.85, 0, -ry, 0, 0.34, 0.22, 0.2, shade(MAT.bone, 0.88)); for (let k = 0; k < 3; k++) { const a = rng() * 6.283, d = 0.6 + rng() * 0.8; bag('bone').add(G.cyl, x + Math.cos(a) * d, y + 0.04, z + Math.sin(a) * d, 1.5708, rng() * 6, 0, 0.035, 0.4 + rng() * 0.2, 0.035, shade(MAT.bone, 0.8)); } }
      else if (id === 'cartwheel') { bag('wood').add(G.torus, x, y + 0.1, z, 1.45, ry, 0, 1.5, 1.5, 1.5, shade(MAT.wood, 0.55)); for (let k = 0; k < 6; k++) if (rng() < 0.7) bag('wood').add(G.cyl, x, y + 0.12, z, 1.57, k * 0.52 + ry, 0, 0.03, 1.3, 0.03, shade(MAT.wood, 0.5)); }
      else if (id === 'marker') { bag('stone').add(G.box, x, y + 0.55, z, (rng() - 0.5) * 0.15, ry, (rng() - 0.5) * 0.15, 0.4, 1.2, 0.25, st(0.5)); }
      else if (id === 'peat-stack') { for (let k = 0; k < 14; k++) { const fallen = rng() < 0.35, xx = x + (fallen ? (rng() - 0.5) * 2.4 : (k % 4 - 1.5) * 0.36), zz = z + (fallen ? (rng() - 0.5) * 2.4 : (Math.floor(k / 4) % 2 - 0.5) * 0.4); bag('peat').add(G.box, xx, H(xx, zz) + (fallen ? 0.06 : 0.07 + Math.floor(k / 8) * 0.14), zz, 0, ry + (rng() - 0.5) * 0.5, 0, 0.34, 0.13, 0.2, shade(MAT.peat, 0.8 + rng() * 0.5)); } }
      else if (id === 'hurdle') { bag('wood').add(G.box, x, y + 0.06, z, -1.45, ry, 0, 1.8, 1.1, 0.06, shade('#7a6a48', 0.7)); }
      else if (id === 'eel-trap') { bag('wood').add(G.cone, x, y + 0.2, z, 1.57, ry, 0, 0.42, 1.2, 0.42, shade('#6a5a3c', 0.6)); }
      else if (id === 'ring') { for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, xx = x + Math.cos(a) * 1.4, zz = z + Math.sin(a) * 1.4; bag('stone').add(G.stone, xx, H(xx, zz) + 0.18, zz, rng() * 3, rng() * 3, 0, 0.55, 0.42, 0.5, st(1)); } } }
    let n1 = 0; for (let z = z0; z < z1; z += Gd) for (let x = x0; x < x1; x += Gd) { n0 += 0; if (near(x, z, REACH, anchors) || near(x, z, REACH, sights)) n1++; }
    cover = { before: +(nb / n0).toFixed(3), after: +(n1 / n0).toFixed(3), sights: sights.length, reach_m: REACH, grid_m: Gd }; }
  for (const k in bags) { const m = bags[k].mesh(mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ vertexColors: true, side: k === 'cloth' ? THREE.DoubleSide : THREE.FrontSide, ...(k === 'print' ? { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, transparent: true, opacity: 0.55, depthWrite: false } : {}) }))); if (m) { m.castShadow = k !== 'print'; if (k === 'cloth' && m.geometry.attributes.aHang) flap(m.material); group.add(m); } }      /* sitting 136: the washing swings on the wind */

  // ================= small life =================
  const parts = {}, inst = (key, geo, col, opt = {}) => { if (parts[key]) return parts[key]; const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide, ...opt }), opt.cap || 400); m.count = 0; m.frustumCulled = false; m.userData.life = true; group.add(m); return (parts[key] = { m, n: 0 }); };
  const draw = (pt, x, y, z, ry, rz = 0, s = 1, sy = s, sz = s, rx = 0) => { if (pt.n >= pt.m.instanceMatrix.count) return; M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YZX')), S.set(s, sy, sz)); pt.m.setMatrixAt(pt.n++, M4); };
  const creatures = [], swarms = [], rises = []; const sitesOf = (k) => { const rx = new RegExp(k.sheet_words, 'i'); return o.places.filter((p) => rx.test(p.text || '')); };
  const waterNear = (cx, cz, r) => ring(cx, cz, 0, r, (x, z) => water(x, z), 40);
  const shallow = (x, z) => { const d = waterY(x, z) - H(x, z); return d > -0.25 && d < 0.3; }, wayD = (x, z) => o.segs.length ? wayAt(x, z)[2] : 1e9;      // sitting 140: where a heron may stand, ankle-deep or on the bank's lip
  for (const k of kinds) { const want = OLDBIG && /heron-stand|flock/.test(k.form) ? 0 : k.count[Z] || 0; if (!want) continue; let made = 0; const add = (c) => { creatures.push({ k, form: k.form, t: rng() * 10, ...c }); made++; };
    const siteList = k.sites === 'sheet' || k.sites === 'sheet+wet' ? sitesOf(k) : k.sites === 'houses' ? hearths.map(([x, z]) => ({ x, z })) : k.sites === 'houses+sheet' ? [...hearths.map(([x, z]) => ({ x, z })), ...sitesOf(k)] : k.sites === 'fires' ? [...(o.fires || []), ...hearths].map(([x, z]) => ({ x, z })) : null;
    if (k.form === 'heron') { for (let i = 0; i < want; i++) { const a = waterNear(x0 + rng() * (x1 - x0), z0 + rng() * (z1 - z0), 400); if (a) add({ x: a[0], z: a[1], y: H(a[0], a[1]) + 10 + rng() * 8, dir: rng() * 6.283, speed: 7 + rng() * 2 }); } }
    else if (k.form === 'heron-stand') { for (let i = 0; made < want && i < want * 6; i++) { const c = ring(x0 + rng() * (x1 - x0), z0 + rng() * (z1 - z0), 0, 60, (x, z) => shallow(x, z) && wayD(x, z) > 9 && !near(x, z, 14, o.places.map((p) => [p.x, p.z])), 40); if (!c) continue;      /* sitting 140: a few standing still at the water, all facing one way (the bestiary's sign) */
        const n = k.per[0] + Math.floor(rng() * (k.per[1] - k.per[0] + 1)), dir = rng() * 6.283; for (let j = 0; j < n && made < want; j++) { const p = j ? ring(c[0], c[1], 0.8, 3.5, (x, z) => shallow(x, z) && wayD(x, z) > 8, 20) : c; if (!p) continue; add({ x: p[0], z: p[1], y: Math.max(H(p[0], p[1]), waterY(p[0], p[1]) - 0.18), dir: dir + (rng() - 0.5) * 0.25, ph: rng() * 6 }); } } }
    else if (k.form === 'flock') { const L = siteList || sitesOf(k); for (let i = 0; i < Math.min(want, L.length); i++) { const s0 = L[Math.floor(i * L.length / Math.min(want, L.length))], n = k.per[0] + Math.floor(rng() * (k.per[1] - k.per[0] + 1)), w = (0.18 + rng() * 0.1) * (rng() < 0.5 ? 1 : -1), y0 = H(s0.x, s0.z) + 6 + rng() * 5;      /* sitting 140: lych-rooks wheeling over the dead's ground */
        for (let j = 0; j < n; j++) add({ x: s0.x, z: s0.z, hx: s0.x, hz: s0.z, y: y0 + (rng() - 0.5) * 3, r: 7 + rng() * 8, w: w * (0.85 + rng() * 0.3), ph: rng() * 6.283, dir: 0 }); } }
    else if (k.form === 'rise') { for (let i = 0; i < want; i++) rises.push({ k, x: 0, z: 0, t: -rng() * 6, life: 0 }); made = want; }
    else if (k.form === 'strider' || k.form === 'darter') { for (let i = 0; i < want / ((k.per[0] + k.per[1]) / 2); i++) { const c = waterNear(x0 + rng() * (x1 - x0), z0 + rng() * (z1 - z0), 300); if (!c) continue; const n = k.per[0] + Math.floor(rng() * (k.per[1] - k.per[0] + 1)); for (let j = 0; j < n; j++) { const p = waterNear(c[0], c[1], 6); if (p) add({ x: p[0], z: p[1], hx: c[0], hz: c[1], dir: rng() * 6.283, y: waterY(p[0], p[1]) + (k.form === 'darter' ? 0.6 + rng() * 0.8 : 0.01) }); } } }
    else if (k.form === 'swarm') { for (let i = 0; i < want; i++) { const p = ring(x0 + rng() * (x1 - x0), z0 + rng() * (z1 - z0), 0, 60, (x, z) => wet(x, z) > 0.6, 20); if (p) swarms.push({ k, x: p[0], z: p[1], y: Math.max(H(p[0], p[1]), waterY(p[0], p[1])) + 1 + rng(), n: 90, r: 1.5 }); } made = swarms.filter((s) => s.k === k).length; }
    else if (k.form === 'flies' || k.form === 'moths') { const L = siteList || []; for (let i = 0; i < Math.min(want, L.length); i++) { const s = L[i % L.length], p = k.form === 'moths' ? [s.x, s.z] : ring(s.x, s.z, 1, 8, (x, z) => o.free(x, z)) || [s.x, s.z]; swarms.push({ k, x: p[0], z: p[1], y: H(p[0], p[1]) + (k.form === 'moths' ? 1.6 : 0.6), n: k.form === 'moths' ? 14 : 30, r: k.form === 'moths' ? 1.4 : 0.5 }); } made = swarms.filter((s) => s.k === k).length; }
    else if (k.form === 'crane') { const pts = o.roofs ? o.roofs(want) : []; for (const [x, y, z] of pts) add({ x, y, z, dir: rng() * 6.283, perch: true }); }
    else if (siteList && siteList.length) { for (let i = 0; made < want && i < want * 3; i++) { const s = siteList[i % siteList.length], n = k.per[0] + Math.floor(rng() * (k.per[1] - k.per[0] + 1));
        for (let j = 0; j < n && made < want; j++) { const onWater = k.form === 'swimmer', p = onWater ? waterNear(s.x, s.z, 40) : ring(s.x, s.z, 2, k.form === 'bat' || k.form === 'lark' ? 30 : 14, (x, z) => o.free(x, z) && !water(x, z)); if (!p) continue;
          add({ x: p[0], z: p[1], hx: p[0], hz: p[1], y: (onWater ? waterY(p[0], p[1]) : H(p[0], p[1])), dir: rng() * 6.283, gy: 0 }); } } }
    counts[k.id] = made; }
  // the swarm points, one cloud object per look
  const clouds = {}; for (const s of swarms) { const key = s.k.form; (clouds[key] ||= { list: [], k: s.k }).list.push(s); }
  for (const key in clouds) { const c = clouds[key], n = c.list.reduce((a, s) => a + s.n, 0), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: c.k.colour, size: key === 'moths' ? 0.11 : key === 'flies' ? 0.04 : 0.045, map: dotTex(), transparent: true, alphaTest: 0.2, depthWrite: false, sizeAttenuation: true })); pts.frustumCulled = false; pts.userData.life = true; group.add(pts); c.pts = pts; c.seeds = Array.from({ length: n }, () => [rng() * 6.283, rng() * 6.283, 0.3 + rng(), rng()]); }
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x0c0d0c, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }), ringGeo = (() => { const g = new THREE.RingGeometry(0.42, 0.5, 20); g.rotateX(-Math.PI / 2); return g; })();
  const ringM = new THREE.InstancedMesh(ringGeo, ringMat, 40); ringM.count = 0; ringM.frustumCulled = false; ringM.userData.life = true; ringM.renderOrder = 2; group.add(ringM);
  for (const k in BODY) BODY[k] = typeof BODY[k] === 'function' ? BODY[k]() : BODY[k];
  const wingG = {}; for (const k in WING) wingG[k] = wingGeo(...WING[k]);
  const bodyOf = { heron: 'heron', crane: 'crane', lark: 'small', bat: 'bat', owl: 'owl', strider: 'strider', darter: 'darter', swimmer: 'swimmer', hopper: 'toad', rat: 'rat', adder: 'seg' }, wingOf = { heron: 'heron', lark: 'small', bat: 'bat', owl: 'owl' };
  const where = {}; for (const c of creatures) if (c.form === 'heron-stand' || c.form === 'flock') { const L = (where[c.form] ||= []), x = Math.round(c.hx ?? c.x), z = Math.round(c.hz ?? c.z); if (!L.some(([a, b]) => Math.hypot(a - x, b - z) < 12)) L.push([x, z]); }      // sitting 140: where they are, for the checks and the stills
  const state = { group, counts, signs, cover, sights: sights.length, hearths: hearths.length, ms: 0, where };

  const flee = (c, party, r) => { let bx = 0, bz = 0, bd = 1e9; for (const [px, pz] of party) { const d = Math.hypot(c.x - px, c.z - pz); if (d < bd) { bd = d; bx = px; bz = pz; } } return bd < r ? [c.x - bx, c.z - bz, bd] : null; };
  const when = (k, part, env) => k.when.includes('any') || k.when.includes(part) || (k.when.includes('still') && env.still > 0.5);
  function update(dt, t, eye, party, env) { dt = Math.min(dt, 0.1); for (const key in parts) parts[key].n = 0; const R2 = 140, part = env.part, dayish = part === 'day' || part === 'dawn';
    for (const c of creatures) { const k = c.k, f = c.form; if (Math.hypot(c.x - eye.x, c.z - eye.z) > (f === 'heron' ? 400 : f === 'flock' ? 320 : f === 'heron-stand' ? 260 : R2)) continue; if (!when(k, part === 'dawn' ? 'day' : part, env)) continue; if (f === 'heron' && env.hide) continue;
      c.t += dt;
      if (f === 'heron-stand') { const hs = inst('heronS', BODY.heronStand, k.colour); draw(hs, c.x, c.y, c.z, -c.dir + Math.sin(c.t * 0.21 + c.ph) * 0.06, 0, k.size / 1.25); continue; }      /* still; the head turns a little */
      if (f === 'flock') { const a = c.t * c.w + c.ph, x = c.hx + Math.cos(a) * c.r + Math.sin(c.t * 0.5 + c.ph) * 2, z = c.hz + Math.sin(a) * c.r * 0.8 + Math.cos(c.t * 0.4 + c.ph) * 2, y = c.y + Math.sin(c.t * 0.7 + c.ph) * 1.6, hd = Math.atan2(Math.cos(a) * c.r * 0.8 * c.w, -Math.sin(a) * c.r * c.w);
        const rb = inst('rook', BODY.small, k.colour), rw = inst('rookW', wingG.small, k.colour), fl = Math.sin(c.t * 8 + c.ph * 3) * 0.75; draw(rb, x, y, z, -hd, 0, k.size); for (const sd of [1, -1]) draw(rw, x, y, z, -hd, 0, k.size, k.size, k.size * 0.9 * sd, fl * sd); continue; }
      const fr = k.flee ? flee(c, party, k.flee) : null; const body = inst(bodyOf[f], BODY[bodyOf[f]], k.colour); const wing = wingOf[f] ? inst(wingOf[f] + 'W', wingG[wingOf[f]], k.colour) : null;
      if (f === 'heron') { c.x += Math.cos(c.dir) * c.speed * dt; c.z += Math.sin(c.dir) * c.speed * dt; if (Math.hypot(c.x - eye.x, c.z - eye.z) > 380 || !within(c.x, c.z)) { c.dir += Math.PI + (Math.random() - 0.5) * 0.8; }
        const fl = Math.sin(c.t * 4.2) * 0.55, s = k.size; draw(body, c.x, c.y, c.z, -c.dir, 0, s); for (const sd of [1, -1]) draw(wing, c.x, c.y, c.z, -c.dir, 0, s, s, s * 0.75 * sd, fl * sd); continue; }
      if (f === 'crane') { draw(body, c.x, c.y, c.z, c.dir + Math.sin(c.t * 0.2) * 0.4, 0, 0.85); continue; }
      if (f === 'bat') { const a = c.t * (1.6 + (c.dir % 1)), r = 5 + 3 * Math.sin(c.t * 0.7 + c.dir), x = c.hx + Math.cos(a + c.dir) * r + Math.sin(c.t * 5.3) * 0.6, z = c.hz + Math.sin(a * 1.3 + c.dir) * r, y = c.y + 3.5 + 2 * Math.sin(c.t * 1.1 + c.dir) + Math.sin(c.t * 7) * 0.3, h = Math.atan2(Math.cos(a * 1.3 + c.dir) * 1.3, -Math.sin(a + c.dir));
        draw(body, x, y, z, -h, 0, k.size); const fl = Math.sin(c.t * 22) * 0.9; for (const sd of [1, -1]) draw(wing, x, y, z, -h, 0, k.size, k.size, k.size * 0.8 * sd, fl * sd); continue; }
      if (f === 'owl') { const a = c.t * 0.5, x = c.hx + Math.cos(a + c.dir) * 7, z = c.hz + Math.sin(a + c.dir) * 7, y = c.y + 4 + Math.sin(c.t * 0.9) * 1.2; draw(body, x, y, z, -(a + c.dir + 1.57), 0, k.size); const fl = Math.sin(c.t * 6) * 0.6; for (const sd of [1, -1]) draw(wing, x, y, z, -(a + c.dir + 1.57), 0, k.size, k.size, k.size * 0.9 * sd, fl * sd); continue; }
      if (f === 'lark') { if (fr && !c.up) c.up = 6; if (c.up) { c.up -= dt; c.gy = Math.min(14, (c.gy || 0) + dt * 3); if (c.up <= 0) { c.up = 0; } } else if (Math.random() < dt * 0.05) c.up = 8; else c.gy = Math.max(0, (c.gy || 0) - dt * 4);
        const x = c.hx + Math.sin(c.t * 0.3 + c.dir) * (c.gy > 0.1 ? 2 : 0.2), z = c.hz + Math.cos(c.t * 0.27 + c.dir) * (c.gy > 0.1 ? 2 : 0.2), y = H(c.hx, c.hz) + 0.12 + c.gy; draw(body, x, y, z, -c.dir, 0, k.size);
        if (c.gy > 0.1) { const fl = Math.sin(c.t * 18) * 0.8; for (const sd of [1, -1]) draw(wing, x, y, z, -c.dir, 0, k.size, k.size, k.size * 0.8 * sd, fl * sd); } continue; }
      if (f === 'strider') { if (fr) { c.dir = Math.atan2(fr[1], fr[0]); c.v = 2.5; } else if (Math.random() < dt * 0.6) { c.dir = Math.random() * 6.283; c.v = 1.2; } c.v = Math.max(0, (c.v || 0) - dt * 3); const nx = c.x + Math.cos(c.dir) * c.v * dt, nz = c.z + Math.sin(c.dir) * c.v * dt; if (water(nx, nz)) { c.x = nx; c.z = nz; } draw(body, c.x, c.y, c.z, -c.dir, 0, k.size / 0.3); continue; }
      if (f === 'darter') { if (Math.random() < dt * 0.8 || fr) { c.tx = c.hx + (Math.random() - 0.5) * 12; c.tz = c.hz + (Math.random() - 0.5) * 12; } if (c.tx !== undefined) { const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz); if (d > 0.1) { c.dir = Math.atan2(dz, dx); const v = Math.min(d, 6 * dt); c.x += dx / d * v; c.z += dz / d * v; } } draw(body, c.x, c.y + Math.sin(c.t * 3) * 0.08, c.z, -c.dir, 0, k.size / 0.12 * 0.1); continue; }
      if (f === 'swimmer') { if (fr && !c.dive) { c.dive = 4 + Math.random() * 3; const p = waterNear(c.hx, c.hz, 30); if (p) { c.x = p[0]; c.z = p[1]; } } if (c.dive) { c.dive -= dt; if (c.dive > 0) continue; c.dive = 0; }
        const nx = c.x + Math.cos(c.dir) * 0.5 * dt, nz = c.z + Math.sin(c.dir) * 0.5 * dt; if (water(nx, nz) && Math.hypot(nx - c.hx, nz - c.hz) < 30) { c.x = nx; c.z = nz; } else c.dir += 1.2 + Math.random(); draw(body, c.x, waterY(c.x, c.z) + 0.01, c.z, -c.dir, 0, 1); continue; }
      if (f === 'hopper' || f === 'rat') { const run = f === 'rat' ? 4.5 : 1.6; if (fr && !c.go) { c.dir = Math.atan2(fr[1], fr[0]) + (Math.random() - 0.5) * 0.6; c.go = f === 'rat' ? 1.6 : 0.8; if (f === 'rat') c.hidden = 0; }
        if (!fr && !c.go && Math.random() < dt * (f === 'rat' ? 0.2 : 0.03)) { c.dir = Math.atan2(c.hz - c.z, c.hx - c.x) + (Math.random() - 0.5) * 2.4; c.go = 0.4 + Math.random() * 0.6; }
        if (c.go) { c.go -= dt; const nx = c.x + Math.cos(c.dir) * run * dt, nz = c.z + Math.sin(c.dir) * run * dt; if (o.free(nx, nz) && !water(nx, nz)) { c.x = nx; c.z = nz; } else { c.go = 0; if (f === 'rat') c.hidden = 6; } if (c.go <= 0) { c.go = 0; if (f === 'rat' && fr) c.hidden = 6; } }
        if (c.hidden > 0) { c.hidden -= dt; if (!fr && c.hidden < 0) { c.x = c.hx + (Math.random() - 0.5) * 3; c.z = c.hz + (Math.random() - 0.5) * 3; } continue; }
        const hop = f === 'hopper' && c.go ? Math.abs(Math.sin(c.t * 9)) * 0.12 : 0; draw(body, c.x, H(c.x, c.z) + hop, c.z, -c.dir, 0, f === 'rat' ? 0.55 : k.size); continue; }
      if (f === 'adder') { if (fr && !c.go) { c.dir = Math.atan2(fr[1], fr[0]); c.go = 1.5; } let x = c.x, z = c.z; if (c.go) { c.go -= dt; const nx = c.x + Math.cos(c.dir) * 1.2 * dt, nz = c.z + Math.sin(c.dir) * 1.2 * dt; if (o.free(nx, nz)) { c.x = nx; c.z = nz; } if (c.go < 0) c.go = 0; }
        const L = k.size, n = 8, wv = c.go ? 3 : 0.4; for (let i = 0; i < n; i++) { const s = i / (n - 1), back = s * L, sw = Math.sin(c.t * wv * 4 - s * 7) * 0.08 * (c.go ? 1 : 0.3) + Math.sin(s * 5 + c.dir) * 0.06, px = x - Math.cos(c.dir) * back - Math.sin(c.dir) * sw, pz = z - Math.sin(c.dir) * back + Math.cos(c.dir) * sw; draw(body, px, H(px, pz) + 0.025, pz, -c.dir, 0, L / n * 1.3, 0.04 * (1 - s * 0.6), 0.04 * (1 - s * 0.6)); } continue; } }
    for (const key in parts) { const p = parts[key]; p.m.count = p.n; p.m.instanceMatrix.needsUpdate = true; }
    // the clouds
    for (const key in clouds) { const c = clouds[key], arr = c.pts.geometry.attributes.position.array, on = when(c.k, part === 'dawn' ? 'day' : part, env); c.pts.visible = on; if (!on) continue; let i = 0;
      for (const s of c.list) { const far = Math.hypot(s.x - eye.x, s.z - eye.z) > 90; if (far) { if (!s.gone) { for (let j = 0; j < s.n; j++) arr[(i + j) * 3 + 1] = -9999; s.gone = true; } i += s.n; continue; } s.gone = false; for (let j = 0; j < s.n; j++, i++) { const [a, b, r, q] = c.seeds[i], tt = t * (key === 'moths' ? 1.7 : key === 'flies' ? 2.4 : 0.9) * (0.6 + q); arr[i * 3] = s.x + Math.cos(a + tt) * s.r * r + Math.sin(tt * 2.3 + b) * 0.2; arr[i * 3 + 1] = s.y + Math.sin(b + tt * 1.3) * s.r * 0.5 * r; arr[i * 3 + 2] = s.z + Math.sin(a + tt * 1.1) * s.r * r + Math.cos(tt * 1.7 + b) * 0.2; } }
      c.pts.geometry.attributes.position.needsUpdate = true; }
    // rings where something rises (only on water near the eye, at dusk and by night)
    let rn = 0; const rOn = rises.length && (part === 'dusk' || part === 'night');
    if (rOn) for (const r of rises) { r.t -= dt; if (r.t <= 0 && r.life <= 0) { const p = ring(eye.x, eye.z, 4, 60, (x, z) => water(x, z), 6); if (p) { r.x = p[0]; r.z = p[1]; r.life = 2.6; } r.t = 2 + Math.random() * 7; }
      if (r.life > 0) { r.life -= dt; const age = 1 - r.life / 2.6, s = 0.2 + age * 1.6; if (rn < 40) { M4.compose(V.set(r.x, waterY(r.x, r.z) + 0.02, r.z), Q.identity(), S.set(s, 1, s)); ringM.setMatrixAt(rn++, M4); } } }
    ringM.count = rn; ringM.instanceMatrix.needsUpdate = true; }
  state.ms = Math.round(performance.now() - t0);
  return { ...state, paths, hearthList: hearths, sightList: sights, creatures: creatures.length + swarms.length + rises.length, creatureList: creatures, swarmList: swarms, update, hide(on) { group.visible = !on; } };
}
