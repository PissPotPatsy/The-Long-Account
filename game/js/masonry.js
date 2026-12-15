// Masonry: what makes a building's stone read as stone at eye height (sitting 103; new, by rule). A wall darkens with damp at its
// foot and pales where weather and ash reach its head; a stone at a time it is not one tone; its corners are dressed stone laid long
// and short, proud of the face; it stands on a plinth course; and ash lies drifted against it, deepest on the north-west, the wind's
// side ("ash drifts against every wall": the atlas, of the Watchhouse). No dependencies but three.

import * as THREE from '../vendor/three.module.js';

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// colour every vertex of a wall piece by how high it stands: y0 is the world height (above the building's floor) of the geometry's
// origin. The foot is damp (darker, a little green-brown) to about 0.9 m; the head, if it is open to the sky, a little paler.
export function shadeWall(geo, { y0 = 0, tint = 1, damp = 0.9, head = 0, top = 3 } = {}) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const y = y0 + p.getY(i), d = 1 - sm(0, damp, y), h = head * sm(top - 0.8, top, y);
    const k = tint * (1 - 0.3 * d) * (1 + 0.1 * h); c[i * 3] = k * (1 - 0.02 * d); c[i * 3 + 1] = k * (1 + 0.015 * d); c[i * 3 + 2] = k * (1 - 0.08 * d); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; }

// several boxes as one geometry (position, normal, uv): {w, h, d, x, y, z, ry}
export function mergeBoxes(list) {
  const parts = list.map((b) => { let g = new THREE.BoxGeometry(b.w, b.h, b.d); if (g.index) g = g.toNonIndexed(); if (b.ry) g.rotateY(b.ry); g.translate(b.x, b.y, b.z); return g; });
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of parts) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return out; }

// a corner's quoins: dressed blocks laid long and short in turn up to height H, each standing 'proud' beyond both faces. The corner
// of the two outer faces is at the origin; sx and sz (each 1 or -1) are the directions from the corner into the building.
// The geometry is centred on H/2 in y, as the wall pieces are.
export function quoins(H, sx, sz, rnd, { course = 0.31, long = 0.66, short = 0.38, proud = 0.05 } = {}) {
  const list = []; let y = 0, i = 0;
  while (y < H - 0.05) { const h = Math.min(course * (0.92 + rnd() * 0.16), H - y), alongX = i % 2 === 0, w = alongX ? long : short, d = alongX ? short : long;
    list.push({ w, h: h - 0.012, d, x: sx * (w / 2 - proud), y: y + h / 2 - H / 2, z: sz * (d / 2 - proud) }); y += h; i++; }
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
