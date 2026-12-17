// Low Harrow's dry ways in Z3 (sitting 131, R; shortfall 4), from data/dryways/dry-ways.json: "The dry ways look like nothing at all:
// reed, and water, and here and there the grey head of a stake" (the atlas). The line itself lies a hand's depth under the water and is
// walked at a walk, single file; a pace either side it falls to the deep, and beyond that reed shelves and pools. Where a road, another
// track or another place stands the ground is kept as it was, so the line comes back up onto the Causeway at the Cold Passing. Stakes
// mark the line, their heads notched; rings of them at the junction; the few paces that hold are kept just above the water. Every number
// is new (the data file's "draw"). ?olddry leaves the ways drawn as tracks on dry ground, as before.
import * as THREE from '../vendor/three.module.js';

export const OLDDRY = typeof location !== 'undefined' && /[?&]olddry\b/.test(location.search);
export async function loadDryWays() { for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'dryways/dry-ways.json'); if (r.ok) return await r.json(); } catch (e) { /* the next */ } } return null; }
const sst = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const segD = (x, z, s) => { const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.L2)); return Math.hypot(x - s.ax - t * s.dx, z - s.az - t * s.dz); };
const mk = (a, b, extra) => ({ ax: a[0], az: a[1], dx: b[0] - a[0], dz: b[1] - a[1], L2: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, ...extra });

// D: the data file; zone; R: the region (routes, places); segs: the region's way segments (each with its route id); WATER: the fen's level;
// noise(x, z): the region's own. Returns null where the zone has no dry ways.
export function prepDryWays(D, zone, R, segs, WATER, noise) {
  const Z = D && D.zones && D.zones[zone]; if (!Z) return null; const dr = D.draw, ids = new Set(), lines = [], P = (id) => R.places.find((q) => q.id === id);
  for (const w of Z.ways) { const r = R.routes.find((q) => q.id === w.route); if (!r) continue; ids.add(r.id); for (let i = 1; i < r.pts.length; i++) lines.push(mk(r.pts[i - 1], r.pts[i], { way: w })); }
  if (!lines.length) return null;
  const others = segs.filter((s) => !ids.has(s.route)).map((s) => mk([s.ax, s.az], [s.bx, s.bz], { kind: s.kind })), wetP = new Set(Z.wet_places || []), holdP = new Set((Z.holds || []).map((h) => h.place));
  const places = R.places.filter((q) => !wetP.has(q.id) && !holdP.has(q.id)), holds = [];
  for (const h of Z.holds || []) { const p = P(h.place); if (!p) continue; if (h.bank) holds.push({ seg: mk([p.at[0] + h.bank[0][0], p.at[1] + h.bank[0][1]], [p.at[0] + h.bank[1][0], p.at[1] + h.bank[1][1]]), r: h.r }); else holds.push({ at: p.at, r: h.r }); }
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const s of lines) { x0 = Math.min(x0, s.ax, s.ax + s.dx); x1 = Math.max(x1, s.ax, s.ax + s.dx); z0 = Math.min(z0, s.az, s.az + s.dz); z1 = Math.max(z1, s.az, s.az + s.dz); }
  const M = dr.band_m[1] * (1 + dr.band_wander) + 2; x0 -= M; z0 -= M; x1 += M; z1 += M;
  const near = (x, z) => { let d = 1e9, s0 = null; for (const s of lines) { const q = segD(x, z, s); if (q < d) { d = q; s0 = s; } } return { d, s: s0 }; };
  // how much of the wet is laid here: 1 out on the ways, 0 by a road, another track or another place
  const lay = (x, z, d) => { const b1 = dr.band_m[1] * (1 + dr.band_wander * noise(x * 0.37 + 11, z * 0.37 - 7)); if (d > b1) return 0;      /* the wet's edge wanders, so it is no canal */ let od = 1e9; for (const s of others) { const q = segD(x, z, s) - (s.kind === 'road' ? 2.5 : 0.9); if (q < od) od = q; }
    let pd = 1e9; for (const q of places) { const v = Math.hypot(x - q.at[0], z - q.at[1]); if (v < pd) pd = v; }
    return (1 - sst(dr.band_m[0], b1, d)) * sst(dr.keep_ways_m[0], dr.keep_ways_m[1], od) * sst(dr.keep_places_m[0], dr.keep_places_m[1], pd); };
  const holdK = (x, z) => { let k = 0; for (const h of holds) { const d = h.seg ? segD(x, z, h.seg) : Math.hypot(x - h.at[0], z - h.at[1]); k = Math.max(k, 1 - sst(h.r, h.r + 3, d)); } return k; };
  const wetY = (x, z, d) => { if (d < dr.line_half_m) return WATER - dr.line_under_m;
    if (d < dr.deep_from_to_m[1]) return WATER - dr.line_under_m - (dr.deep_either_side_m - dr.line_under_m) * sst(dr.deep_from_to_m[0], dr.deep_from_to_m[1], d);
    const n = noise(x * 2.3, z * 2.3), shelf = WATER - (dr.shelf_m[0] + (dr.shelf_m[1] - dr.shelf_m[0]) * (0.5 + 0.5 * n)), out = sst(dr.deep_from_to_m[1], dr.deep_from_to_m[1] + 4, d);      /* reed shelves, and here and there a pool */
    const pool = n < -0.35 ? WATER - dr.pool_m : shelf; return WATER - dr.deep_either_side_m + (pool - (WATER - dr.deep_either_side_m)) * out; };
  return { ids, lines, holds, draw: dr, Z,
    // the ground with the dry ways laid in it: g the country's own height here
    adjust(x, z, g) { if (x < x0 || x > x1 || z < z0 || z > z1) return g; const { d } = near(x, z), k = lay(x, z, d); if (k <= 0) return g; let y = wetY(x, z, d); const hk = holdK(x, z); if (hk > 0) y += (WATER + dr.hold_above_m - y) * hk; return g + (y - g) * k; },
    lay(x, z) { if (x < x0 || x > x1 || z < z0 || z > z1) return 0; const { d } = near(x, z); return lay(x, z, d); } };
}

// the stakes: along each way, every few metres, alternately either side of the line; their heads a hand above the water, notched; the
// old ways' mostly black and furred, Edda's all grey; rings at the junction. height(x, z) the region's ground; rng the region's makeRng.
export function buildDryWays(DW, o) {
  const { root, height, rng, WATER, R } = o, dr = DW.draw, heads = [], notches = [], furs = [];
  for (const w of DW.Z.ways) { const r = R.routes.find((q) => q.id === w.route); if (!r) continue; let side = 1;
    for (let i = 1; i < r.pts.length; i++) { const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L;
      for (let s = rng() * dr.stake_every_m[0]; s < L; s += dr.stake_every_m[0] + rng() * (dr.stake_every_m[1] - dr.stake_every_m[0])) { const cx = ax + tx * s, cz = az + tz * s; if (DW.lay(cx, cz) < 0.6) continue;
        side = -side; const x = cx - tz * dr.stake_off_m * side, z = cz + tx * dr.stake_off_m * side, old = w.heads === 'old' && rng() < dr.old_share; heads.push([x, z, WATER + dr.stake_above_m, old, rng()]); } } }
  for (const g of DW.Z.rings || []) { const p = R.places.find((q) => q.id === g.place); if (!p) continue; for (let i = 0; i < g.n; i++) { const a = i / g.n * Math.PI * 2 + rng() * 0.2; heads.push([p.at[0] + Math.cos(a) * g.r, p.at[1] + Math.sin(a) * g.r, WATER + dr.ring_above_m, rng() < 0.8, rng()]); } }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), cGrey = new THREE.Color(0x8e8a82), cBlack = new THREE.Color(0x24211d);
  const stakeG = new THREE.CylinderGeometry(0.075, 0.085, 1, 7); stakeG.translate(0, -0.5, 0);      /* from its head down into the bog */
  const stakes = new THREE.InstancedMesh(stakeG, new THREE.MeshLambertMaterial({ color: 0xffffff }), heads.length);
  heads.forEach(([x, z, top, old, k], i) => { const bot = Math.min(height(x, z), WATER - 0.3) - 0.2, len = top - bot; q.setFromEuler(e.set((k - 0.5) * 0.12, k * 6, (k - 0.5) * 0.1)); m4.compose(v.set(x, top, z), q, sc.set(1, len, 1)); stakes.setMatrixAt(i, m4); stakes.setColorAt(i, (old ? cBlack : cGrey).clone().multiplyScalar(0.85 + k * 0.3));
    const nn = dr.notches[0] + Math.floor(k * (dr.notches[1] - dr.notches[0] + 1)); for (let j = 0; j < nn; j++) notches.push([x, top + 0.002, z, k * 6 + j * 1.1, (j - (nn - 1) / 2) * 0.035]);      /* the notches: how deep, which way, how old */
    if (old) furs.push([x, top - 0.02, z, k]); });
  stakes.castShadow = true; root.add(stakes);
  const notchM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.025, 0.018), new THREE.MeshLambertMaterial({ color: 0x0c0b0a }), Math.max(1, notches.length));
  notches.forEach(([x, y, z, ry, off], i) => { q.setFromEuler(e.set(0, ry, 0)); m4.compose(v.set(x + Math.sin(ry) * off, y, z + Math.cos(ry) * off), q, sc.set(1, 1, 1)); notchM.setMatrixAt(i, m4); }); notchM.count = notches.length; root.add(notchM);
  const furM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2c3324 }), Math.max(1, furs.length));      /* the old heads furred with weed and moss */
  furs.forEach(([x, y, z, k], i) => { m4.compose(v.set(x, y, z), q.identity(), sc.set(1 + k * 0.3, 0.35 + k * 0.3, 1 + k * 0.3)); furM.setMatrixAt(i, m4); }); furM.count = furs.length; root.add(furM);
  // the water moving round each post: a faint ring at the surface, so the line reads from above as the stakes go out
  const ringM = new THREE.InstancedMesh(new THREE.RingGeometry(0.16, 0.3, 14), new THREE.MeshBasicMaterial({ color: 0xb9beb8, transparent: true, opacity: 0.28, depthWrite: false }), heads.length);
  heads.forEach(([x, z, top, old, k], i) => { q.setFromEuler(e.set(-Math.PI / 2, 0, 0)); m4.compose(v.set(x, WATER + 0.012, z), q, sc.set(1 + k * 0.4, 1 + k * 0.4, 1)); ringM.setMatrixAt(i, m4); }); ringM.renderOrder = 2; root.add(ringM);
  // reed: in clumps on the shelves either side, never on the line itself
  const blades = [], col = [], cols = [[0.55, 0.5, 0.36], [0.46, 0.45, 0.33], [0.38, 0.4, 0.3], [0.6, 0.55, 0.42]];
  for (let b = 0; b < 9; b++) { const a = b / 9 * Math.PI * 2, r0 = 0.04 + (b % 3) * 0.05, hgt = 1.1 + (b % 4) * 0.22, lean = 0.08 + (b % 2) * 0.1, x = Math.cos(a) * r0, z = Math.sin(a) * r0, tx = x + Math.cos(a) * lean, tz = z + Math.sin(a) * lean, w = 0.022, c = cols[b % 4];
    blades.push(x - w * Math.sin(a), 0, z + w * Math.cos(a), x + w * Math.sin(a), 0, z - w * Math.cos(a), tx, hgt, tz); for (let j = 0; j < 3; j++) col.push(...c.map((q) => q * (j === 2 ? 1.15 : 0.75))); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); rg.computeVertexNormals();
  const spots = []; for (const s of DW.lines) { const L = Math.sqrt(s.L2), tx = s.dx / L, tz = s.dz / L; for (let i = 0; i < L * dr.reed_per_m; i++) { const t = rng() * L, off = (rng() < 0.5 ? -1 : 1) * (dr.deep_from_to_m[1] + 0.5 + rng() * dr.reed_out_m), x = s.ax + tx * t - tz * off, z = s.az + tz * t + tx * off, gy = height(x, z), dep = WATER - gy;
    if (dep < 0.02 || dep > 0.75 || DW.lay(x, z) < 0.5) continue; for (let c = 0; c < 3 + rng() * 5; c++) spots.push([x + (rng() - 0.5) * 2.2, z + (rng() - 0.5) * 2.2, Math.max(gy, WATER - 0.6), 0.7 + rng() * 0.6, rng() * 6]); } }
  const reeds = new THREE.InstancedMesh(rg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), Math.max(1, spots.length));
  spots.forEach(([x, z, y, k, ry], i) => { q.setFromEuler(e.set((k - 1) * 0.2, ry, 0)); m4.compose(v.set(x, y, z), q, sc.set(k, k, k)); reeds.setMatrixAt(i, m4); }); reeds.count = spots.length; root.add(reeds);
  // the Cold Passing, where the dry ways come back up onto the Causeway: Edda's fire of nine winters, cold now, in its ring of stones,
  // and the yoke lying where the oxen were left yoked (the atlas; where they lie is new)
  let passing = 0; const cp = DW.Z.passing && R.places.find((p) => p.id === DW.Z.passing.place);
  if (cp) { const [fx, fz] = [cp.at[0] + DW.Z.passing.fire[0], cp.at[1] + DW.Z.passing.fire[1]], fy = height(fx, fz), stoneM = new THREE.MeshLambertMaterial({ color: 0x5e5b55 }), ashM = new THREE.MeshLambertMaterial({ color: 0x3a3835 }), woodM = new THREE.MeshLambertMaterial({ color: 0x5a4a3a });
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.26), stoneM); m.position.set(fx + Math.cos(a) * 0.75, fy + 0.09, fz + Math.sin(a) * 0.7); m.rotation.y = a + rng(); root.add(m); }
    const ash = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.05, 14), ashM); ash.position.set(fx, fy + 0.03, fz); root.add(ash);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.08), new THREE.MeshLambertMaterial({ color: 0x15120f })); b.position.set(fx + (rng() - 0.5) * 0.5, fy + 0.07, fz + (rng() - 0.5) * 0.5); b.rotation.y = rng() * 3; root.add(b); }      /* the last of the brands */
    const [yx, yz] = [cp.at[0] + DW.Z.passing.yoke[0], cp.at[1] + DW.Z.passing.yoke[1]], yy = height(yx, yz), beam = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.16), woodM); beam.position.set(yx, yy + 0.08, yz); beam.rotation.y = 0.4; root.add(beam);
    for (const o of [-0.55, 0.55]) { const bow = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 5, 10, Math.PI), woodM); bow.position.set(yx + Math.cos(0.4) * o, yy + 0.08, yz - Math.sin(0.4) * o); bow.rotation.set(-Math.PI / 2, 0, 0.4); root.add(bow); }
    passing = 1; }
  return { stakes: heads.length, old: furs.length, notches: notches.length, rings: (DW.Z.rings || []).length, reeds: spots.length, passing };
}
