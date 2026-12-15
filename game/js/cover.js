// What grows and lies on the ground around the company, in three dimensions (O48: "the space has to be filled in with something").
// The country is cut into 16 m squares; each square near the camera is filled by its own seed, the same each visit: in the hills
// winter moor-grass in clumps, heather, dead bracken, rushes in the wet, stones, scree and moss; in the fen sedge, rush, reed-mace,
// peat hags and water-moss. Every shape is made here (O22); nothing grows on a way, in a land's yard or in deep water.
// New, waiting on the owner: every plant's shape, colour and how thick it grows (the lore names the moor, the heather, the bracken,
// the sedge and the reeds; what grows where after the Smothering is V6's, still to come).
import * as THREE from '../vendor/three.module.js';
const CELL = 16;
function hash(x, z, s) { let h = (x * 374761393 + z * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function rng(x, z) { let q = Math.floor(hash(x, z, 7) * 2147483646) + 1; return () => (q = (q * 16807) % 2147483647) / 2147483647; }

// a clump of blades: each blade a narrow bent strip, coloured from root to tip
export function bladeClump(n, h, w, cols, lean = 0.5, seed = 3) { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const P = [], C = [], I = []; const segs = 3;
  for (let b = 0; b < n; b++) { const a = r() * Math.PI * 2, d = r() * 0.12, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d, hh = h * (0.55 + r() * 0.6), bend = (0.25 + r() * lean) * hh, dir = a + (r() - 0.5) * 1.2, ww = w * (0.6 + r() * 0.6), c0 = new THREE.Color(cols[0]), c1 = new THREE.Color(cols[1 + (b % (cols.length - 1))]);
    const base = P.length / 3; for (let i = 0; i <= segs; i++) { const t = i / segs, y = hh * t, off = bend * t * t, x = x0 + Math.cos(dir) * off, z = z0 + Math.sin(dir) * off, half = ww * (1 - t * 0.92) / 2, px = -Math.sin(dir) * half, pz = Math.cos(dir) * half;
      P.push(x - px, y, z - pz, x + px, y, z + pz); const c = c0.clone().lerp(c1, t); C.push(c.r, c.g, c.b, c.r, c.g, c.b); }
    for (let i = 0; i < segs; i++) { const k = base + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
// a low rounded shrub of many small lumps (heather, crowberry)
function shrub(r0, h, cols, seed) { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const parts = [];
  for (let i = 0; i < 9; i++) { const g = new THREE.IcosahedronGeometry(r0 * (0.35 + r() * 0.3), 0), a = r() * 6.28, d = r() * r0 * 0.7; g.translate(Math.cos(a) * d, h * (0.25 + r() * 0.5), Math.sin(a) * d); const c = new THREE.Color(cols[i % cols.length]); const n = g.attributes.position.count, C = new Float32Array(n * 3); for (let j = 0; j < n; j++) { const k = 0.8 + r() * 0.35; C[j * 3] = c.r * k; C[j * 3 + 1] = c.g * k; C[j * 3 + 2] = c.b * k; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); parts.push(g.toNonIndexed()); }
  return merge(parts); }
// a frond of bracken: a stalk and pinnae, dead and rust-brown for the winter, bent over
function frond(seed) { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const P = [], C = [], I = []; const col = [new THREE.Color('#6b3f22'), new THREE.Color('#8a5530'), new THREE.Color('#a06a3c')];
  for (let f = 0; f < 5; f++) { const a = f / 5 * 6.28 + r(), L = 0.55 + r() * 0.35; let px = 0, py = 0, pz = 0; for (let i = 0; i < 7; i++) { const t = (i + 1) / 7, nx = Math.cos(a) * L * t, nz = Math.sin(a) * L * t, ny = L * (0.9 * t - 0.75 * t * t) + 0.05; const w = 0.11 * (1 - t * 0.8), sx = -Math.sin(a) * w, sz = Math.cos(a) * w;
      const b = P.length / 3; P.push(px, py, pz, nx + sx, ny - 0.02, nz + sz, nx - sx, ny - 0.02, nz - sz, nx, ny, nz); const c = col[(f + i) % 3]; for (let j = 0; j < 4; j++) C.push(c.r, c.g, c.b); I.push(b, b + 1, b + 3, b, b + 3, b + 2); px = nx; py = ny; pz = nz; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
// a stone: a rounded lump, flattened, its top lighter where the lichen is
function stoneGeo(seed, flat = 0.55) { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, C = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 0.78 + r() * 0.4; v.multiplyScalar(k); v.y *= flat; p.setXYZ(i, v.x, v.y, v.z); const top = Math.max(0, v.y / flat), l = r() < 0.25 && top > 0.3 ? 1 : 0; C[i * 3] = 0.3 + top * 0.08 + l * 0.08; C[i * 3 + 1] = 0.3 + top * 0.07 + l * 0.11; C[i * 3 + 2] = 0.29 + top * 0.05; }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g.toNonIndexed(); }
function disc(seed, cols) { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const g = new THREE.CircleGeometry(1, 10), p = g.attributes.position, C = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = 0.75 + r() * 0.5; p.setXY(i, p.getX(i) * k, p.getY(i) * k); const c = new THREE.Color(cols[i % cols.length]); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } g.rotateX(-Math.PI / 2); g.translate(0, 0.02, 0); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g; }
function merge(gs) { let n = 0; for (const g of gs) n += g.attributes.position.count; const P = new Float32Array(n * 3), C = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of gs) { P.set(g.attributes.position.array, o * 3); C.set(g.attributes.color.array, o * 3); g.computeVertexNormals(); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('color', new THREE.BufferAttribute(C, 3)); m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return m; }

// each kind: its geometry, how many to a square, its size range, and where it will grow (dry, wet, or by stone)
function kindsFor(country) { const M = (o) => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
  if (country === 'fen') return [
    { g: bladeClump(14, 0.9, 0.035, ['#3b3a28', '#8a8458', '#a49a68', '#6f6c48'], 0.7, 5), m: M(), n: 70, s: [0.7, 1.3], where: 'any' },
    { g: bladeClump(9, 1.6, 0.02, ['#2e3424', '#6e7048', '#5a6040'], 0.25, 9), m: M(), n: 26, s: [0.8, 1.2], where: 'wet' },
    { g: shrub(0.35, 0.3, ['#3c3a2e', '#4a4232', '#2e2c24'], 21), m: M(), n: 8, s: [0.6, 1.4], where: 'dry', cast: true },
    { g: disc(31, ['#2b3324', '#38402a', '#232b1f']), m: M({ side: THREE.FrontSide }), n: 10, s: [0.5, 1.6], where: 'any' }];
  return [
    { g: bladeClump(11, 0.5, 0.055, ['#3e3c2c', '#9a8e60', '#b0a272', '#7e7450', '#c0b284'], 0.7, 5), m: M(), n: 170, s: [0.7, 1.6], where: 'any' },
    { g: bladeClump(7, 0.26, 0.06, ['#3a3a2a', '#6e6a46', '#837c54'], 0.9, 41), m: M(), n: 120, s: [0.8, 1.6], where: 'any' },
    { g: bladeClump(10, 0.75, 0.016, ['#30342a', '#6a6e48', '#7c7a52'], 0.2, 7), m: M(), n: 14, s: [0.8, 1.3], where: 'wet' },
    { g: shrub(0.3, 0.32, ['#4a3a3a', '#5a4244', '#3e3434', '#54483a'], 13), m: M({ side: THREE.FrontSide }), n: 22, s: [0.6, 1.5], where: 'dry', cast: true },
    { g: frond(17), m: M(), n: 12, s: [0.7, 1.3], where: 'dry' },
    { g: stoneGeo(23), m: M({ side: THREE.FrontSide }), n: 18, s: [0.06, 0.32], where: 'any', stone: true },
    { g: stoneGeo(29, 0.8), m: M({ side: THREE.FrontSide }), n: 5, s: [0.3, 0.75], where: 'any', stone: true },
    { g: disc(37, ['#2e3826', '#38402a', '#2a3222', '#3e4030']), m: M({ side: THREE.FrontSide }), n: 7, s: [0.25, 0.8], where: 'any' }]; }

export class Cover {
  // host: { height(x,z), free(x,z) -> false where nothing grows, wet(x,z) -> 0..1, country }
  constructor(root, host, radius = 72) { this.host = host; this.R = radius; this.kinds = kindsFor(host.country); this.root = root; this.cells = new Map(); this.at = null;
    const nCells = Math.ceil((radius * 2) / CELL + 1) ** 2; this.mesh = this.kinds.map((k) => { const im = new THREE.InstancedMesh(k.g, k.m, k.n * nCells); im.count = 0; im.frustumCulled = false; im.castShadow = !!(k.stone || k.cast);      /* stones and shrubs cast the sun's shadow (sitting 101) */ root.add(im); return im; }); }
  // the squares' contents are worked out once each and kept; moving on only works out the new squares and repacks the rest
  cell(X, Z) { const key = X + ',' + Z; let c = this.cells.get(key); if (c) return c; const rr = rng(X, Z), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    c = this.kinds.map((k) => { const n = Math.round(k.n * (0.6 + rr() * 0.8)), out = []; for (let t = 0; t < n; t++) { const px = (X + rr()) * CELL, pz = (Z + rr()) * CELL, a = rr() * 6.283, s = k.s[0] + rr() * (k.s[1] - k.s[0]), tilt = (rr() - 0.5) * 0.25;
        if (!this.host.free(px, pz)) continue; const w = this.host.wet ? this.host.wet(px, pz) : 0; if (k.where === 'wet' && w < 0.4) continue; if (k.where === 'dry' && w > 0.6) continue;
        const y = this.host.height(px, pz); q.setFromEuler(e.set(tilt, a, tilt * 0.6)); v.set(px, y - (k.stone ? s * 0.25 : 0.02), pz); sc.set(s, s, s); m4.compose(v, q, sc); out.push(...m4.elements); } return new Float32Array(out); });
    this.cells.set(key, c); if (this.cells.size > 900) this.cells.delete(this.cells.keys().next().value); return c; }
  update(x, z, force) { const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); if (!force && this.at && this.at[0] === cx && this.at[1] === cz) return; this.at = [cx, cz]; const r = Math.ceil(this.R / CELL), cnt = this.kinds.map(() => 0);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (i * i + j * j > (r + 0.5) ** 2) continue; const c = this.cell(cx + i, cz + j);
      c.forEach((arr, ki) => { const im = this.mesh[ki], n = arr.length / 16, room = im.instanceMatrix.count - cnt[ki], k = Math.min(n, room); if (k > 0) { im.instanceMatrix.array.set(k === n ? arr : arr.subarray(0, k * 16), cnt[ki] * 16); cnt[ki] += k; } }); }
    this.mesh.forEach((im, ki) => { im.count = cnt[ki]; im.instanceMatrix.needsUpdate = true; }); this.total = cnt.reduce((s, n) => s + n, 0); }
  forget() { this.cells.clear(); this.at = null; }
  set visible(v) { for (const m of this.mesh) m.visible = v; }
}
