// Masonry: what makes a building's stone read as stone at eye height (sitting 103; new, by rule). A wall darkens with damp at its
// foot and pales where weather and ash reach its head; a stone at a time it is not one tone; its corners are dressed stone laid long
// and short, proud of the face; it stands on a plinth course; and ash lies drifted against it, deepest on the north-west, the wind's
// side ("ash drifts against every wall": the atlas, of the Watchhouse). No dependencies but three.

import * as THREE from '../vendor/three.module.js';

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// colour every vertex of a wall piece by how high it stands: y0 is the world height (above the building's floor) of the geometry's
// origin. The foot is damp (darker, a little green-brown) to about 0.9 m; the head, if it is open to the sky, a little paler.
export function shadeWall(geo, { y0 = 0, tint = 1, damp = 0.9, head = 0, top = 3 } = {}) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), c0 = geo.attributes.color;
  for (let i = 0; i < p.count; i++) { const y = y0 + p.getY(i), d = 1 - sm(0, damp, y), h = head * sm(top - 0.8, top, y);
    const k = tint * (1 - 0.3 * d) * (1 + 0.1 * h); c[i * 3] = k * (1 - 0.02 * d) * (c0 ? c0.getX(i) : 1); c[i * 3 + 1] = k * (1 + 0.015 * d) * (c0 ? c0.getY(i) : 1); c[i * 3 + 2] = k * (1 - 0.08 * d) * (c0 ? c0.getZ(i) : 1); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; }

// several boxes as one geometry (position, normal, uv): {w, h, d, x, y, z, ry}
export function mergeBoxes(list) {
  const parts = list.map((b) => { let g = new THREE.BoxGeometry(b.w, b.h, b.d); if (g.index) g = g.toNonIndexed(); if (b.ry) g.rotateY(b.ry); g.translate(b.x, b.y, b.z); return g; });
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3); let o = 0;
  parts.forEach((g, j) => { const c = g.attributes.position.count, k = list[j].k || 1; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); for (let i = 0; i < c; i++) { C[(o + i) * 3] = k; C[(o + i) * 3 + 1] = k * 0.995; C[(o + i) * 3 + 2] = k * 0.98; } o += c; g.dispose(); });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); return out; }

// a corner's quoins: dressed blocks laid long and short in turn up to height H, each standing 'proud' beyond both faces. The corner
// of the two outer faces is at the origin; sx and sz (each 1 or -1) are the directions from the corner into the building.
// The geometry is centred on H/2 in y, as the wall pieces are.
export function quoins(H, sx, sz, rnd, { course = 0.31, long = 0.66, short = 0.38, proud = 0.05 } = {}) {
  const list = []; let y = 0, i = 0;
  while (y < H - 0.05) { const h = Math.min(course * (0.92 + rnd() * 0.16), H - y), alongX = i % 2 === 0, w = alongX ? long : short, d = alongX ? short : long;
    list.push({ w, h: h - 0.012, d, x: sx * (w / 2 - proud), y: y + h / 2 - H / 2, z: sz * (d / 2 - proud), k: 0.84 + rnd() * 0.3 }); y += h; i++; }
  return mergeBoxes(list); }

// an ash drift along a wall: local x along the wall from -len/2 to len/2, the wall's face at z = 0, the drift lying out along s*z.
// Its crest runs high and low along the wall and it thins to nothing at both ends. k scales it (the wind's side lies deepest).
export function driftGeo(len, rnd, k = 1, s = 1) {
  const n = Math.max(2, Math.round(len / 0.45)), ph = rnd() * 6.28, P = [], C = [], I = [], prof = [[0, 1], [0.18, 0.92], [0.45, 0.55], [0.75, 0.18], [1, 0]];
  for (let i = 0; i <= n; i++) { const t = i / n, x = -len / 2 + len * t, end = Math.min(sm(0, 0.9 / len, t), sm(1, 1 - 0.9 / len, t)),
      h = k * end * (0.22 + 0.18 * (0.5 + 0.5 * Math.sin(t * len * 0.9 + ph)) + 0.05 * rnd()), d = (0.25 + 1.5 * h) * (0.9 + 0.2 * rnd());
    for (const [u, v] of prof) { P.push(x, h * v - 0.04, s * (0.02 + d * u)); const g = 0.94 + rnd() * 0.1 - u * 0.06; C.push(g, g * 0.985, g * 0.965); } }
  const m = prof.length; for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; if (s > 0) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }

// dress a walled rectangle: quoins at its four outer corners and ash drifted along its four outer faces, broken at its doors.
// rect is the wall lines' rectangle in the group's own coordinates and t the walls' thickness; ground(x, z) is the group's own
// height of the ground there; world(nx, nz) turns a direction in the group into the world's (for the wind); gaps are
// [{at: [x, z], w}] doors on the wall lines. H is the walls' height (quoins on a ruin go half way).
export function dress(G, { rect, t, H, ground, world = (x, z) => [x, z], gaps = [], rnd, quoinM, ashM, ruin = false, quoinsOn = true, drifts = true, y0 = null, sides = [0, 1, 2, 3], quoinAt = () => true }) {
  const [[x0, z0], [x1, z1]] = rect, out = [];
  if (quoinsOn && quoinM) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (!quoinAt(sx, sz)) continue; const cx = (sx < 0 ? x0 : x1) + sx * t / 2, cz = (sz < 0 ? z0 : z1) + sz * t / 2, Hq = H * (ruin ? 0.55 : 1), yb = y0 !== null ? y0 : ground(cx, cz) - 0.08;
    const g = shadeWall(quoins(Hq, -sx, -sz, rnd), { y0: Hq / 2, tint: 0.95 + rnd() * 0.06, head: ruin ? 1 : 0, top: Hq }), m = new THREE.Mesh(g, quoinM); m.position.set(cx, yb + Hq / 2, cz); G.add(m); out.push(m); }
  if (drifts && ashM) for (const [si, [a, b]] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]].entries()) { if (!sides.includes(si)) continue;
    const dx = b[0] - a[0], dz = b[1] - a[1], Lw = Math.hypot(dx, dz); if (Lw < 0.5) continue; const ux = dx / Lw, uz = dz / Lw, mx = (a[0] + b[0]) / 2 - (x0 + x1) / 2, mz = (a[1] + b[1]) / 2 - (z0 + z1) / 2;
    let nx = -uz, nz = ux; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; }
    const [wx, wz] = world(nx, nz), wind = 0.65 + 0.55 * Math.max(0, (-wx - wz) * 0.7071), s = nx * -uz + nz * ux > 0 ? 1 : -1;
    const gs = gaps.map((d) => { const al = (d.at[0] - a[0]) * ux + (d.at[1] - a[1]) * uz, off = Math.abs((d.at[0] - a[0]) * uz - (d.at[1] - a[1]) * ux); return off < 0.8 && al > -0.5 && al < Lw + 0.5 ? [al - d.w / 2 - 0.1, al + d.w / 2 + 0.1] : null; }).filter(Boolean).sort((p, q) => p[0] - q[0]);
    const runs = []; let f = -t / 2; for (const [g0, g1] of gs) { if (g0 > f) runs.push([f, g0]); f = Math.max(f, g1); } if (Lw + t / 2 > f) runs.push([f, Lw + t / 2]);
    for (const [f0, f1] of runs) { const len = f1 - f0; if (len < 0.8) continue; const cx = a[0] + ux * (f0 + f1) / 2 + nx * (t / 2 + 0.07), cz = a[1] + uz * (f0 + f1) / 2 + nz * (t / 2 + 0.07);
      const yb = Math.min(ground(a[0] + ux * f0 + nx * (t / 2 + 0.3), a[1] + uz * f0 + nz * (t / 2 + 0.3)), ground(a[0] + ux * f1 + nx * (t / 2 + 0.3), a[1] + uz * f1 + nz * (t / 2 + 0.3)), ground(cx, cz));
      const m = new THREE.Mesh(driftGeo(len, rnd, wind, s), ashM); m.position.set(cx, yb, cz); m.rotation.y = -Math.atan2(uz, ux); G.add(m); out.push(m); } }
  return out; }

// one slope of a gabled roof: a plane w along the ridge and sl down the slope, sagging a little between its ends and its
// ridge and eaves (deepest in the middle), with a few patches laid over it where it was mended. sgn says which slope it is
// (its outward side is local +z when sgn is 1, -z when it is -1, as the house builders turn it). New, by rule.
export function roofPanel(w, sl, sgn, mat, rnd, { sag = 0.1, patches = 3, patchM = null } = {}) {
  const g = new THREE.PlaneGeometry(w, sl, Math.max(2, Math.round(w / 1.2)), 4), p = g.attributes.position, dip = (x, y) => sag * Math.sin(Math.PI * (x / w + 0.5)) * Math.sin(Math.PI * (y / sl + 0.5));
  for (let i = 0; i < p.count; i++) p.setZ(i, -sgn * dip(p.getX(i), p.getY(i)));
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat);
  if (patchM) for (let i = 0; i < patches; i++) { const pw = 0.6 + rnd() * 1.1, ph = 0.5 + rnd() * 0.9, px = (rnd() - 0.5) * (w - pw - 0.4), py = (rnd() - 0.5) * (sl - ph - 0.3);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), patchM); q.position.set(px, py, sgn * (0.025 - dip(px, py))); q.rotation.z = (rnd() - 0.5) * 0.12; m.add(q); }
  return m; }
