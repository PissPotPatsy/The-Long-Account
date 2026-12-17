// The look pass, V6 (sitting 123): plants, from data/plants/catalogue.json (by rule, new), each standing on a plant the lore
// names (data/plants/lore.json). Every shape here is made in code; nothing is loaded or copied (O22).
// Each form is one geometry drawn instanced, in chunks of the country, and only the chunks near the eye are shown. A kind is
// placed only where it grows (wetness, slope, water, ash), never on a way, in a place, in a building or on a site. Between the
// places, wherever a spot lies more than 30 s' walk from anything, a stand is set: dead birch standing, a fallen trunk, a
// cutting of stumps, seedlings on a verge, a ring of field mushrooms, dead alders at the water, a lone thorn, heather banks.
import * as THREE from '../vendor/three.module.js';

export const OLDPLANTS = typeof location !== 'undefined' && /[?&]oldplants\b/.test(location.search);
export const OLDBIG = typeof location !== 'undefined' && /[?&]oldbig\b/.test(location.search);      // sitting 140: without the woods of dead birch and the reed walls
export async function loadPlants() { for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'plants/catalogue.json'); if (r.ok) return await r.json(); } catch (e) { /* the next */ } } return null; }

// ---- the forms: unit size (about 1 high), base at y = 0, vertex colours as light and shade (the kind's colour comes per instance)
function geo(tris) { const g = new THREE.BufferGeometry(), p = [], c = []; for (const [a, b, d, s0, s1, s2] of tris) { p.push(...a, ...b, ...d); c.push(s0, s0, s0, s1, s1, s1, s2, s2, s2); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
function blades(n, lean, w, seed, head = 0) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const T = [];
  for (let i = 0; i < n; i++) { const a = r() * 6.283, l = lean * (0.4 + r()), h = 0.6 + 0.4 * r(), bx = Math.cos(a) * 0.08 * r(), bz = Math.sin(a) * 0.08 * r(), tx = bx + Math.cos(a) * l, tz = bz + Math.sin(a) * l, px = -Math.sin(a) * w, pz = Math.cos(a) * w;
    const mx = bx + (tx - bx) * 0.5, mz = bz + (tz - bz) * 0.5, mh = h * 0.55;
    T.push([[bx - px, 0, bz - pz], [bx + px, 0, bz + pz], [mx + px * 0.6, mh, mz + pz * 0.6], 0.45, 0.45, 0.8]); T.push([[bx - px, 0, bz - pz], [mx + px * 0.6, mh, mz + pz * 0.6], [mx - px * 0.6, mh, mz - pz * 0.6], 0.45, 0.8, 0.8]);
    T.push([[mx - px * 0.6, mh, mz - pz * 0.6], [mx + px * 0.6, mh, mz + pz * 0.6], [tx, h, tz], 0.8, 0.8, 1.1]);
    if (head && r() < 0.6) { const hy = h, hw = w * 2.2; T.push([[tx - px * 2, hy - 0.12, tz - pz * 2], [tx + px * 2, hy - 0.12, tz + pz * 2], [tx, hy + 0.02, tz], 0.35, 0.35, 0.5]); void hw; } }      // a seed head
  return geo(T); }
function fern(n, seed) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const T = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * 0.4; let px = 0, py = 0, pz = 0; const ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < 5; k++) { const t = (k + 1) / 5, nx = ca * t * 0.55, ny = Math.sin(t * 2.2) * 0.75, nz = sa * t * 0.55, w = 0.09 * (1 - t * 0.7);
      T.push([[px - sa * w, py, pz + ca * w], [px + sa * w, py, pz - ca * w], [nx, ny, nz], 0.5 + 0.1 * k, 0.5 + 0.1 * k, 0.6 + 0.1 * k]); px = nx; py = ny; pz = nz; } }
  return geo(T); }
function blob(flat, detail, seed, rough) { const g = new THREE.IcosahedronGeometry(0.5, detail); g.translate(0, 0.5, 0); const p = g.attributes.position, c = []; let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, Math.max(0, y) * flat); p.setX(i, p.getX(i) * (1 + (r() - 0.5) * rough)); p.setZ(i, p.getZ(i) * (1 + (r() - 0.5) * rough)); const sh = 0.55 + 0.5 * y + (r() - 0.5) * 0.25; c.push(sh, sh, sh); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g.toNonIndexed ? g : g; }
function trunk(r0, r1, h, seg, broken) { const g = new THREE.CylinderGeometry(r1, r0, h, seg, 3, true); g.translate(0, h / 2, 0); const p = g.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (broken && y > h * 0.99) p.setY(i, y - (i % 3) * 0.06 * h); c.push(0.6 + 0.5 * y / h, 0.6 + 0.5 * y / h, 0.6 + 0.5 * y / h); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
function merge(gs) { const p = [], n = [], c = []; for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); c.push(...g.attributes.color.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }
function at(g, x, y, z, rx = 0, ry = 0, rz = 0) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z); g.applyMatrix4(m); return g; }
const FORMS = {
  blades: () => blades(12, 0.3, 0.05, 11), reed: () => blades(11, 0.12, 0.016, 23, 1), tuft: () => blades(16, 0.45, 0.045, 37),
  fern: () => fern(7, 41), heather: () => blades(30, 0.55, 0.032, 53, 1), cushion: () => blob(0.35, 1, 59, 0.6),
  crust: () => { const g = new THREE.CircleGeometry(0.5, 7); g.rotateX(-Math.PI / 2); g.translate(0, 0.02, 0); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(0.9), 3)); return g; },
  cap: () => merge([0, 1, 2, 3].map((i) => { const a = i * 1.9, d = i ? 0.28 : 0, st = trunk(0.06, 0.05, 0.45, 5), cp = blob(0.45, 0, 61 + i, 0.2); cp.scale(0.42, 0.42, 0.42); cp.translate(0, 0.4, 0); const g = merge([st, cp]); g.scale(1 - i * 0.15, 1 - i * 0.18, 1 - i * 0.15); return at(g, Math.cos(a) * d, 0, Math.sin(a) * d); })),
  rosette: () => blades(9, 0.55, 0.06, 71), flower: () => merge([trunk(0.02, 0.015, 0.8, 4), at(blob(0.3, 0, 73, 0.1), 0, 0.72, 0)]),
  sapling: () => merge([trunk(0.04, 0.012, 1, 5), at(trunk(0.012, 0.005, 0.35, 3), 0, 0.55, 0, 0.8, 0, 0.5), at(trunk(0.012, 0.005, 0.3, 3), 0, 0.7, 0, -0.7, 1, 0.4), at(blob(0.5, 0, 79, 0.6), 0, 0.72, 0).scale(0.6, 0.45, 0.6)]),
  snag: () => merge([trunk(0.09, 0.05, 1, 7, true), at(trunk(0.025, 0.01, 0.22, 4), 0.03, 0.55, 0, 0, 0, -1.0), at(trunk(0.02, 0.008, 0.18, 4), -0.03, 0.72, 0.01, 0.2, 0, 1.1)]),
  stump: () => merge([trunk(0.5, 0.42, 1, 8, true), at(trunk(0.12, 0.05, 0.6, 4), 0.42, 0.05, 0, 0, 0, -1.3), at(trunk(0.1, 0.04, 0.5, 4), -0.38, 0.05, 0.12, 0, 0.5, 1.3)]),
  log: () => { const g = trunk(0.5, 0.38, 6, 8, true); g.rotateZ(Math.PI / 2); g.translate(3, 0.42, 0); return merge([g, at(trunk(0.1, 0.03, 0.9, 4), 1.2, 0.6, 0, 0.6, 0, -0.4), at(trunk(0.08, 0.03, 0.7, 4), -1.6, 0.6, 0.1, -0.5, 0, 0.5)]); },
  reedbed: () => blades(38, 0.08, 0.02, 97, 1),      /* sitting 140: a reed bed's stems, close as a wall */
  tree: () => merge([trunk(0.045, 0.016, 1, 7, true), ...[[0.42, 0.9, 0.2], [0.55, -1.1, 0.17], [0.66, 0.4, 0.15], [0.74, -0.3, 0.13], [0.82, 1.8, 0.1]].map(([y, a, l]) => at(trunk(0.012, 0.004, l, 4), Math.cos(a) * 0.02, y, Math.sin(a) * 0.02, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9))]),      /* sitting 140: a dead birch grown tall, barkless, its branches broken short */
  shrub: () => merge([0, 1, 2, 3, 4, 5, 6].map((i) => at(trunk(0.035, 0.008, 1, 4), 0, 0, 0, 0.35 + 0.12 * (i % 3), i * 0.9, 0))),
};
// how wide each form stands, against its height
const LIFT = 1.3, HMIN = { blades: 0.5, tuft: 0.4, heather: 0.32, fern: 0.55, rosette: 0.28 };      /* close to the eye nothing is drawn smaller than this, or it reads as grit */      /* the kinds' colours a touch lighter than the ground's own, so growth reads against the peat */
const WIDE = { tree: 1, reedbed: 0.9, blades: 1.5, reed: 0.5, tuft: 1.5, fern: 1.3, heather: 1.9, cushion: 6, crust: 12, cap: 1.4, rosette: 1.6, flower: 0.4, sapling: 0.6, snag: 1, stump: 1.4, log: 1, shrub: 0.9 };
const SWAY = { reedbed: 0.9, blades: 1.1, reed: 0.9, tuft: 1.2, fern: 1.6, rosette: 2.5, flower: 1.5, sapling: 2.5, shrub: 4 };

// o: { zone, kinds (catalogue), bounds [x0, z0, x1, z1], height(x, z), waterY(x, z), clear(x, z) (true where nothing else stands or
// runs), places [[x, z]...], rng, sway(material, stiff), root }. Returns { view(x, z), counts, cover: { before, after } }
export function buildPlants(o) {
  const { kinds, root, rng } = o, [x0, z0, x1, z1] = o.bounds, fen = o.zone === 'z3';
  const mine = kinds.filter((k) => k.zone === o.zone), byName = {}; for (const k of mine) (byName[k.name.replace(/^(ash-laden|dying|young|old|dead|frost-bitten|trampled) /, '')] ||= []).push(k);
  const CH = 160, chunks = new Map(), counts = {}; let total = 0;
  const put = (k, x, z, y, h, ry, lean = 0) => { const key = Math.floor(x / CH) + ',' + Math.floor(z / CH); let c = chunks.get(key); if (!c) { c = { cx: (Math.floor(x / CH) + 0.5) * CH, cz: (Math.floor(z / CH) + 0.5) * CH, forms: {} }; chunks.set(key, c); }
    (c.forms[k.form] ||= []).push([x, y, z, h, ry, lean, k.colours[Math.floor(rng() * k.colours.length)]]); counts[k.form] = (counts[k.form] || 0) + 1; total++; };
  const hgt = (x, z) => o.height(x, z);
  const cond = (x, z) => { const h = hgt(x, z), wy = o.waterY(x, z), dx = hgt(x + 1.5, z) - hgt(x - 1.5, z), dz = hgt(x, z + 1.5) - hgt(x, z - 1.5), slope = Math.hypot(dx, dz) / 3;
    const above = h - wy, wet = fen ? Math.max(0, Math.min(1, 1 - above / 1.6)) : Math.max(0, Math.min(1, (wy > -1e8 ? 1 - above / 2 : 0) + 0.45 * Math.max(0, 0.5 - slope) * (0.5 + 0.5 * Math.sin(x * 0.013 + z * 0.021) * Math.cos(z * 0.017 - x * 0.007))));
    return { h, wy, above, wet, slope, nearW: above < 0.5 && above > -0.7, under: above < -0.05 }; };
  const pick = (C, list, rnd = rng) => { let tot = 0; const ok = []; for (const k of list) { if (C.wet < k.wet[0] || C.wet > k.wet[1] || C.slope > k.slope_max) continue; if (C.under && !/reed|rush|cress/.test(k.name)) continue; if (k.near_water && !C.nearW && /alder|willow|cress|bulrush/.test(k.name)) continue; ok.push(k); tot += k.thick; }
    if (!ok.length) return null; let r = rnd() * tot; for (const k of ok) { r -= k.thick; if (r <= 0) return k; } return ok[ok.length - 1]; };
  // 1. the ground cover, on a jittered grid
  const S = 4.4, GROW = 1.6, small = mine.filter((q) => !/snag|stump|log|sapling|shrub/.test(q.form)), big = mine.filter((q) => /snag|stump|log|sapling|shrub/.test(q.form));
  const patch = (x, z) => 0.5 + 0.5 * Math.sin(x * 0.031 + Math.sin(z * 0.017) * 2) * Math.cos(z * 0.027 - Math.sin(x * 0.011) * 2);      /* growth comes in patches, not evenly */
  for (let z = z0; z < z1; z += S) for (let x = x0; x < x1; x += S) { const px = x + rng() * S, pz = z + rng() * S; if (rng() > 0.35 + 0.5 * patch(px, pz)) continue; if (!o.clear(px, pz)) continue; const C = cond(px, pz); if (C.under && C.above < -0.6) continue;
    const k = pick(C, rng() < 0.03 ? big : small); if (!k) continue; const many = /snag|stump|log|sapling|shrub/.test(k.form) ? 1 : 3 + Math.floor(rng() * 6);      /* a clump, not a single stem */
    for (let j = 0; j < many; j++) { const a = rng() * 6.283, rr = j ? 0.3 + rng() * (k.form === 'cushion' ? 1.2 : 1.6) : 0, x2 = px + Math.cos(a) * rr, z2 = pz + Math.sin(a) * rr, h = (k.height[0] + rng() * (k.height[1] - k.height[0])) * (many > 1 ? GROW : 1);      /* drawn a size that reads from the road's eye */
      put(k, x2, z2, (j ? cond(x2, z2).h : C.h) - 0.05, h, rng() * 6.283, (rng() - 0.5) * 0.12 * C.slope); } }
  // 2. the stands: wherever a spot lies more than 30 s' walk (about 69 m) from a place or another stand
  const REACH = 69, G = 20, near = [...o.places]; const covered = (x, z, list) => list.some(([a, b]) => Math.hypot(a - x, b - z) < REACH);
  let n0 = 0, n1 = 0, nb = 0; const gaps = [];
  for (let z = z0; z < z1; z += G) for (let x = x0; x < x1; x += G) { n0++; if (covered(x, z, near)) nb++; else gaps.push([x, z]); }
  const stands = o.stands.filter((s) => s.zones.includes(o.zone)), set = [];
  for (const [gx, gz] of gaps) { if (covered(gx, gz, set)) continue; let sx = gx, sz = gz, okp = false; for (let t = 0; t < 8 && !okp; t++) { sx = gx + (rng() - 0.5) * 30; sz = gz + (rng() - 0.5) * 30; okp = o.clear(sx, sz) && !cond(sx, sz).under; } if (!okp) continue;
    const C = cond(sx, sz), fit = stands.filter((s) => s.of.some((nm) => (byName[nm] || []).some((k) => C.wet >= k.wet[0] - 0.15 && C.wet <= k.wet[1] + 0.15))); if (!fit.length) continue;
    const st = fit[Math.floor(rng() * fit.length)]; set.push([sx, sz]); const ring = /ring/.test(st.id);
    st.of.forEach((nm, i) => { const ks = (byName[nm] || []).filter((k) => !/young|trampled/.test(k.name)); if (!ks.length) return; const base = ks[0], m = i === 0 ? (ring ? 9 + Math.floor(rng() * 6) : 2 + Math.floor(rng() * 5)) : 3 + Math.floor(rng() * 6);
      for (let j = 0; j < m; j++) { const k = rng() < 0.7 ? base : ks[Math.floor(rng() * ks.length)], a = ring && i === 0 ? j / m * 6.283 : rng() * 6.283, rr = ring && i === 0 ? 2.2 + rng() * 0.4 : (i === 0 ? 1 : 2) + rng() * 6, x = sx + Math.cos(a) * rr, z = sz + Math.sin(a) * rr; if (!o.clear(x, z)) continue;
        const c2 = cond(x, z); if (c2.under && !/alder|reed|rush/.test(k.name)) continue; const h = k.height[0] + rng() * (k.height[1] - k.height[0]); put(k, x, z, c2.h - (k.form === 'log' ? 0.15 : 0.03), h, rng() * 6.283, k.form === 'snag' ? (rng() - 0.5) * 0.25 : 0); } }); }
  for (let z = z0; z < z1; z += G) for (let x = x0; x < x1; x += G) if (covered(x, z, near) || covered(x, z, set)) n1++;
  // 2b. sitting 140 (shortfall 7, O59): growth that reads from the play camera (catalogue.large): woods of dead birch still standing,
  // left only where nobody comes to cut them (far from every place), and reed beds standing like walls along the fen's water. Each
  // keeps off every way, place and site as the rest does. ?oldbig leaves them out.
  const bigCount = {}; for (const L of OLDBIG ? [] : (o.large || []).filter((q) => q.zones.includes(o.zone))) { let sd = 14011 + L.id.length * 97; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const kind = { form: L.form, colours: L.colours }, want = L.count[o.zone] || 0, reed = L.form === 'reedbed', far = (x, z) => !o.places.some(([a, b]) => Math.hypot(a - x, b - z) < (L.far_m || 0)); let made = 0, tries = 0, n0b = 0; const at = [];
    while (made < want && tries++ < want * 80) { const cx = x0 + r() * (x1 - x0), cz = z0 + r() * (z1 - z0); if (!o.clear(cx, cz)) continue; const C = cond(cx, cz);
      if (reed ? !C.nearW || patch(cx, cz) < 0.4 : C.under || C.wet > 0.9 || !far(cx, cz)) continue;
      const n = L.per[0] + Math.floor(r() * (L.per[1] - L.per[0] + 1)), span = L.spacing_m * Math.sqrt(n) * (reed ? 1.4 : 0.7), dir = r() * 6.283; let placed = 0;
      for (let j = 0; j < n * 4 && placed < n; j++) { const t = r() - 0.5, x = reed ? cx + Math.cos(dir) * t * span * 2 + (r() - 0.5) * 0.8 : cx + (r() - 0.5) * span * 2, z = reed ? cz + Math.sin(dir) * t * span * 2 + (r() - 0.5) * 0.8 : cz + (r() - 0.5) * span * 2;      /* a reed bed runs along the water; a wood stands round */
        if (!o.clear(x, z)) continue; const c2 = cond(x, z); if (reed ? !c2.nearW : c2.under || !far(x, z)) continue;
        put(kind, x, z, c2.h - 0.05, L.height[0] + r() * (L.height[1] - L.height[0]), r() * 6.283, reed ? (r() - 0.5) * 0.08 : (r() - 0.5) * 0.12); placed++; n0b++; }
      if (placed) { made++; at.push([Math.round(cx), Math.round(cz)]); } }
    bigCount[L.id] = { made, stems: n0b, at: at.slice(0, 12) }; }
  // 3. draw: one instanced mesh per form per chunk, shown only near the eye
  const geos = {}, mats = {}, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  for (const f in FORMS) { geos[f] = FORMS[f](); const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: /blades|reed|tuft|fern|rosette/.test(f) ? THREE.DoubleSide : THREE.FrontSide }); mats[f] = SWAY[f] && o.sway ? o.sway(m, SWAY[f]) : m; }
  const groups = []; for (const c of chunks.values()) { const g = new THREE.Group(); g.visible = false; root.add(g); groups.push({ g, cx: c.cx, cz: c.cz });
    for (const f in c.forms) { const L = c.forms[f], im = new THREE.InstancedMesh(geos[f], mats[f], L.length), w = WIDE[f] || 1;
      L.forEach(([x, y, z, h, ry, lean, hex], i) => { const wide = f === 'log' ? h : f === 'stump' ? h * 1.1 : h * w * 0.5; q.setFromEuler(e.set(lean, ry, lean * 0.7)); m4.compose(v.set(x, y, z), q, sc.set(wide, f === 'log' ? h : h, f === 'log' ? h : wide)); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(hex).multiplyScalar(LIFT * (0.85 + 0.3 * ((i * 2654435761 >>> 0) % 1000) / 1000))); });
      im.frustumCulled = false; im.userData.plants = true; g.add(im); } }
  // 4. the carpet: close to the eye the ground is thick with small growth, scattered afresh by cell as the party walks
  const CR = 42, CS = 1.1, CAP = 6000, cf = ['blades', 'tuft', 'heather', 'cushion', 'rosette', 'flower', 'fern', 'cap', 'crust'], carpet = {};
  for (const f of cf) { const im = new THREE.InstancedMesh(geos[f], mats[f], CAP); im.count = 0; im.frustumCulled = false; im.userData.plants = true; im.setColorAt(0, col.set('#000')); root.add(im); carpet[f] = im; }
  const cmine = small.filter((k) => cf.includes(k.form)); let ccx = 1e9, ccz = 1e9, carpetN = 0;
  const lay = (x, z) => { const n = {}; for (const f of cf) n[f] = 0; carpetN = 0;
    const i0 = Math.floor((x - CR) / CS), i1 = Math.floor((x + CR) / CS), j0 = Math.floor((z - CR) / CS), j1 = Math.floor((z + CR) / CS);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { let s = ((i * 73856093) ^ (j * 19349663) ^ 12301) >>> 0 || 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const px = (i + r()) * CS, pz = (j + r()) * CS; if (Math.hypot(px - x, pz - z) > CR) continue; if (r() > 0.45 + 0.5 * patch(px, pz)) continue; if (!o.clear(px, pz)) continue;
      const C = cond(px, pz); if (C.under) continue; const k = pick(C, cmine, r); if (!k) continue; const im = carpet[k.form]; if (n[k.form] >= CAP) continue;
      const many = k.form === 'cushion' || k.form === 'crust' ? 1 : 1 + Math.floor(r() * 3);
      for (let t = 0; t < many && n[k.form] < CAP; t++) { const a = r() * 6.283, rr = t ? 0.2 + r() * 0.6 : 0, x2 = px + Math.cos(a) * rr, z2 = pz + Math.sin(a) * rr, h = Math.max(HMIN[k.form] || 0, (k.height[0] + r() * (k.height[1] - k.height[0])) * GROW) * (0.8 + 0.4 * r()), w = WIDE[k.form] || 1;
        q.setFromEuler(e.set((r() - 0.5) * 0.12, r() * 6.283, 0)); m4.compose(v.set(x2, hgt(x2, z2) - 0.05, z2), q, sc.set(h * w * 0.5, h, h * w * 0.5)); const at = n[k.form]++;
        im.setMatrixAt(at, m4); im.setColorAt(at, col.set(k.colours[Math.floor(r() * k.colours.length)]).multiplyScalar(LIFT * (0.85 + 0.3 * r()))); carpetN++; } }
    for (const f of cf) { const im = carpet[f]; im.count = n[f]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } ccx = x; ccz = z; };
  let last = -1e9, lx = 1e9, lz = 1e9;
  return { groups, counts, total, stands: set.length, big: bigCount, cover: { before: +(nb / n0).toFixed(3), after: +(n1 / n0).toFixed(3), reach_m: REACH, grid_m: G },
    get carpet() { return carpetN; }, height: hgt, cond, clear: o.clear,
    view(x, z, t) { if (Math.hypot(x - ccx, z - ccz) > 6) lay(x, z); if (t - last < 0.4 && Math.hypot(x - lx, z - lz) < 20) return; last = t; lx = x; lz = z; for (const c of groups) c.g.visible = Math.hypot(c.cx - x, c.cz - z) < 250; } }; }
