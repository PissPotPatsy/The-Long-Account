// V9 (sitting 126): props by the hundred, of each country's own makers' stuff (data/things/), where the sheets and the lore call for
// them (data/props/, by tools/gen_props.js): what a place's sheet names that no earlier rule draws; the roads' lost loads, carriers'
// gear and marks; and the yards of the houses that keep a fire. Every form, size, colour, count and placing is new. ?oldprops off.
import * as THREE from '../vendor/three.module.js';

export const OLDPROPS = typeof location !== 'undefined' && /[?&]oldprops\b/.test(location.search);
export async function loadProps() { for (const p of ['../data/props/catalogue.json', 'data/props/catalogue.json']) { try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), M = new THREE.Matrix4();
class Bag { constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, x, y, z, rx, ry, rz, sx, sy, sz, col) { const g2 = (g.index ? g.toNonIndexed() : g.clone()); M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); g2.applyMatrix4(M); if (!g2.attributes.normal) g2.computeVertexNormals();
    this.p.push(...g2.attributes.position.array); this.n.push(...g2.attributes.normal.array); const c = new THREE.Color(col); for (let i = 0; i < g2.attributes.position.count; i++) this.c.push(c.r, c.g, c.b); g2.dispose(); }
  mesh(mat) { if (!this.p.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.userData.props = true; return m; } }
const G = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 8), tube: new THREE.CylinderGeometry(0.5, 0.5, 1, 8, 1, true), lump: new THREE.SphereGeometry(0.5, 8, 6), stone: new THREE.DodecahedronGeometry(0.5, 0), torus: new THREE.TorusGeometry(0.45, 0.05, 5, 14), disc: new THREE.CylinderGeometry(0.5, 0.5, 0.02, 10), plane: new THREE.PlaneGeometry(1, 1),
  barrel: (() => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(0.27 + 0.05 * Math.sin(t * Math.PI), t * 0.8)); } return new THREE.LatheGeometry(pts, 12); })(),
  pot: (() => { const pts = [[0.02, 0], [0.13, 0.01], [0.18, 0.08], [0.19, 0.16], [0.15, 0.24], [0.12, 0.27], [0.14, 0.29]].map(([a, b]) => new THREE.Vector2(a, b)); return new THREE.LatheGeometry(pts, 12); })() };
// each country's makers' stuff (data/things/: the fen's bog-pine and peat-boar hide, the Bell Road's belfry oak, bell-bronze and
// slabfleece felt, the Citadels' and the Black Seam's pit-prop oak and slag-iron), as colours (new)
const PAL = { z3: { wood: 0x5a4a36, iron: 0x3c3834, cloth: 0x8a8068, wool: 0x6e665a, hide: 0x5a4232, metal: 0x3c3834 }, z2: { wood: 0x6a5640, iron: 0x3a3632, cloth: 0x857c66, wool: 0x7a746a, hide: 0x6a5240, metal: 0x7a5a30 }, z1: { wood: 0x5e5040, iron: 0x302d2a, cloth: 0x7a7462, wool: 0x6a645a, hide: 0x5e4a3a, metal: 0x302d2a } };
const FILL = { lime: 0xd6d2c6, salt: 0xe2ded4, peat: 0x2a2018 };

// o: { zone, cat, root, rng, height(x, z), free(x, z), places [{ id, x, z }], segs, hearths [[x, z]...] }
export function buildProps(o) {
  const t0 = performance.now(), { cat, rng, zone: Z } = o, H = o.height, P = PAL[Z] || PAL.z2, b = new Bag(), counts = { called: 0, road: 0, yard: 0, byForm: {} };
  const tint = (hex, k = 0.85 + rng() * 0.3) => new THREE.Color(hex).multiplyScalar(k).getHex();
  // ---- the forms, each laid at (x, z) turned ry
  const at = (x, z, ry) => { const y = H(x, z), c = Math.cos(ry), s = Math.sin(ry); return (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c]; };
  const put = (f, g, lx, ly, lz, rx, ry, rz, sx, sy, sz, col) => { const [px, py, pz] = f(lx, ly, lz); b.add(g, px, py, pz, rx, ry + f.ry, rz, sx, sy, sz, tint(col)); };
  const FORMS = {
    barrel(f, side) { if (side) { put(f, G.barrel, 0, 0.3, -0.4, 1.5708, 0, 0, 1, 1, 1, P.wood); return; } put(f, G.barrel, 0, 0, 0, 0, 0, 0, 1, 1, 1, P.wood); for (const y of [0.12, 0.68]) put(f, G.torus, 0, y, 0, 1.5708, 0, 0, 0.66, 0.66, 0.66, P.iron); put(f, G.disc, 0, 0.8, 0, 0, 0, 0, 0.52, 1, 0.52, P.wood); },
    sacks(f, fill) { const n = 2 + Math.floor(rng() * 3); for (let i = 0; i < n; i++) put(f, G.lump, (i % 2) * 0.42 - 0.2, 0.16 + Math.floor(i / 2) * 0.22, Math.floor(i / 2) * 0.1, 0, rng(), (rng() - 0.5) * 0.3, 0.62, 0.36, 0.42, P.cloth); if (fill) { put(f, G.lump, 0.55, 0.02, 0.35, 0, rng() * 3, 0, 0.9, 0.12, 0.7, fill); } },
    crate(f) { put(f, G.box, 0, 0.3, 0, 0, 0, 0, 0.65, 0.6, 0.5, P.wood); put(f, G.box, 0, 0.62, 0.02, 0, 0.06, 0, 0.7, 0.05, 0.54, P.wood); for (const x of [-0.31, 0.31]) put(f, G.box, x, 0.3, 0, 0, 0, 0, 0.05, 0.6, 0.52, P.iron); },
    bench(f) { put(f, G.box, 0, 0.44, 0, 0, 0, 0, 1.6, 0.07, 0.32, P.wood); for (const x of [-0.6, 0.6]) put(f, G.box, x, 0.21, 0, 0, 0, 0, 0.08, 0.42, 0.28, P.wood); },
    bale(f) { put(f, G.box, 0, 0.26, 0, 0, 0, 0, 0.95, 0.52, 0.6, P.wool); for (const x of [-0.25, 0.25]) put(f, G.box, x, 0.26, 0, 0, 0, 0, 0.04, 0.55, 0.63, 0x3a3226); },
    hides(f) { for (const x of [-0.8, 0.8]) put(f, G.cyl, x, 0.8, 0, 0.12, 0, 0, 0.06, 1.65, 0.06, P.wood); put(f, G.cyl, 0, 1.55, 0.1, 0, 0, 1.5708, 0.05, 1.8, 0.05, P.wood); put(f, G.plane, 0, 0.95, 0.06, 0.12, 0, 0, 1.4, 1.1, 1, P.hide); },
    basket(f) { put(f, G.tube, 0, 0.18, 0, 0, 0, 0, 0.5, 0.36, 0.5, 0x7a6a48); put(f, G.disc, 0, 0.01, 0, 0, 0, 0, 0.5, 1, 0.5, 0x6a5a3c); },
    pot(f) { put(f, G.pot, 0, 0, 0, 0, 0, 0, 1, 1, 1, P.metal); },
    lantern(f, broken) { const y = broken ? 0.1 : 0; put(f, G.box, 0, 0.16 + y, 0, broken ? 1.3 : 0, 0, 0, 0.16, 0.24, 0.16, 0xb8a676); for (const [x, z] of [[-0.085, -0.085], [0.085, -0.085], [-0.085, 0.085], [0.085, 0.085]]) put(f, G.box, x, 0.16 + y, z, broken ? 1.3 : 0, 0, 0, 0.018, 0.27, 0.018, P.iron); put(f, G.torus, 0, 0.34, 0, 0, 0, 0, 0.12, 0.12, 0.12, P.iron); },
    rope(f) { for (let i = 0; i < 3; i++) put(f, G.torus, 0, 0.04 + i * 0.055, 0, 1.5708, 0, 0, 0.55 - i * 0.04, 0.55 - i * 0.04, 0.9, 0x8a7a58); },
    planks(f) { for (let i = 0; i < 5; i++) put(f, G.box, (rng() - 0.5) * 0.2, 0.03 + i * 0.045, (rng() - 0.5) * 0.3, 0, (rng() - 0.5) * 0.2, 0, 2.4, 0.04, 0.24, P.wood); },
    tools(f) { put(f, G.cyl, 0, 0.04, 0, 0, 0, 1.5708, 0.035, 1, 0.035, P.wood); put(f, G.box, 0.5, 0.06, 0, 0, 0, 0.1, 0.06, 0.06, 0.5, P.iron); if (rng() < 0.6) { put(f, G.cyl, 0.1, 0.04, 0.45, 0, 0.5, 1.5708, 0.032, 1.1, 0.032, P.wood); put(f, G.box, 0.62, 0.03, 0.78, 0, 0.5, 0, 0.22, 0.02, 0.28, P.iron); } },
    wheel(f) { put(f, G.torus, 0, 0.06, 0, 1.5708, 0, 0, 1.4, 1.4, 1.4, P.wood); for (let k = 0; k < 6; k++) if (rng() < 0.8) put(f, G.cyl, 0, 0.07, 0, 1.5708, k * 0.52, 0, 0.03, 1.2, 0.03, P.wood); put(f, G.cyl, 0, 0.08, 0, 0, 0, 0, 0.16, 0.14, 0.16, P.wood); },
    bones(f) { for (let k = 0; k < 6; k++) put(f, G.cyl, (rng() - 0.5) * 0.9, 0.03, (rng() - 0.5) * 0.9, 1.5708, rng() * 6, 0, 0.035, 0.3 + rng() * 0.3, 0.035, 0xc9c0aa); put(f, G.stone, 0.4, 0.09, 0.2, 0, rng() * 3, 0, 0.3, 0.2, 0.22, 0xd0c8b4); },
    cart(f) { put(f, G.box, 0, 0.62, 0, 0, 0, -0.22, 1.3, 0.06, 0.86, P.wood); for (const z of [-0.43, 0.43]) put(f, G.box, -0.02, 0.76, z, 0, 0, -0.22, 1.3, 0.24, 0.04, P.wood); for (const z of [-0.52, 0.52]) { put(f, G.torus, -0.15, 0.45, z, 0, 0, 0, 1, 1, 1, P.wood); for (let k = 0; k < 4; k++) put(f, G.cyl, -0.15, 0.45, z, 0, 0, k * 0.785, 0.025, 0.85, 0.025, P.wood); } for (const z of [-0.32, 0.32]) put(f, G.cyl, 1.05, 0.28, z, 0, 0, 1.15, 0.035, 1.1, 0.035, P.wood); },      /* a handcart left tipped forward on its shafts */
    saddle(f) { put(f, G.box, 0, 0.12, 0, 0, 0, 0.2, 0.55, 0.14, 0.4, P.hide); for (const z of [-0.2, 0.2]) put(f, G.box, 0, 0.2, z, 0, 0, 0, 0.42, 0.18, 0.05, P.wood); put(f, G.box, 0.5, 0.01, 0.1, 0, 0.4, 0, 0.8, 0.01, 0.05, 0x3a2e22); },
    stake(f) { put(f, G.cyl, 0, 0.6, 0, (rng() - 0.5) * 0.15, 0, (rng() - 0.5) * 0.15, 0.04, 1.2, 0.04, P.wood); put(f, G.plane, 0.08, 1.02, 0, 0, 0.4, 0.2, 0.14, 0.3, 1, 0x8a6a4a); },
    cairn3(f) { put(f, G.stone, 0, 0.18, 0, rng(), rng(), 0, 0.55, 0.36, 0.5, 0x6e695e); put(f, G.stone, 0.03, 0.45, 0, rng(), rng(), 0, 0.4, 0.28, 0.36, 0x77726a); put(f, G.stone, 0, 0.66, 0.02, rng(), rng(), 0, 0.26, 0.2, 0.24, 0x7e786e); },
    ingot(f) { put(f, G.box, 0, 0.05, 0, 0, 0, 0, 0.5, 0.09, 0.12, P.iron); },
    peatspill(f) { for (let k = 0; k < 10 + Math.floor(rng() * 6); k++) put(f, G.box, (rng() - 0.5) * 1.8, 0.06 + (rng() < 0.3 ? 0.12 : 0), (rng() - 0.5) * 1.2, 0, rng() * 6, (rng() - 0.5) * 0.4, 0.34, 0.13, 0.2, FILL.peat); },
  };
  const draw = (form, x, z, ry) => { const f = at(x, z, ry); f.ry = ry;
    if (form === 'sacks-salt') FORMS.sacks(f, FILL.salt); else if (form === 'sacks-lime') FORMS.sacks(f, FILL.lime); else if (form === 'sacks-peat') FORMS.sacks(f, null); else if (form === 'peat-spill') FORMS.peatspill(f); else if (form === 'barrel-side') FORMS.barrel(f, true); else if (FORMS[form]) FORMS[form](f, rng() < 0.3); else return false;
    counts.byForm[form] = (counts.byForm[form] || 0) + 1; return true; };
  const ring = (cx, cz, r0, r1, tries = 24) => { for (let i = 0; i < tries; i++) { const a = rng() * 6.283, r = r0 + rng() * (r1 - r0), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (o.free(x, z) && o.free(x + 0.6, z) && o.free(x, z + 0.6) && o.free(x - 0.6, z - 0.6)) return [x, z]; } return null; };
  const near = (x, z, r, list) => list.some((p) => Math.hypot(p[0] - x, p[1] - z) < r), laid = [];
  // ---- 1. what a place's sheet names
  const byId = new Map(o.places.map((p) => [p.id, p]));
  for (const c of cat.called.filter((q) => q.zone === Z)) { const p = byId.get(c.place); if (!p) continue; const s = ring(p.x, p.z, 3, 10); if (!s || near(s[0], s[1], 1.4, laid)) continue; if (draw(c.form, s[0], s[1], rng() * 6.283)) { laid.push(s); counts.called++; } }
  // ---- 2. the roads: every 120 to 200 m along each way, a little off its edge, something the road's own users left
  const R = cat.roads[Z]; if (R) { let acc = -rng() * 120, next = R.every_m[0] + rng() * (R.every_m[1] - R.every_m[0]); const pl = o.places.map((p) => [p.x, p.z]);
    for (const g of o.segs) { const L = Math.hypot(g.bx - g.ax, g.bz - g.az); if (L < 1) continue; const dx = (g.bx - g.ax) / L, dz = (g.bz - g.az) / L;
      for (let d = 0; d < L; d += 4) { acc += 4; if (acc < next) continue; const side = rng() < 0.5 ? -1 : 1, off = (g.kind === 'road' ? 3.4 : 2.4) + rng() * 2, x = g.ax + dx * d - dz * off * side, z = g.az + dz * d + dx * off * side;
        if (near(x, z, 25, pl) || near(x, z, 30, laid) || !o.free(x, z)) continue; const pr = R.props[Math.floor(rng() * R.props.length)]; if (draw(pr.form, x, z, Math.atan2(dz, dx) + (rng() - 0.5) * 1.2)) { laid.push([x, z]); counts.road++; acc = 0; next = R.every_m[0] + rng() * (R.every_m[1] - R.every_m[0]); } } } }
  // ---- 3. the yards of the houses that keep a fire
  const Y = cat.yards.by_zone[Z] || []; for (const [hx, hz] of o.hearths || []) { const n = cat.yards.per_house[0] + Math.floor(rng() * (cat.yards.per_house[1] - cat.yards.per_house[0] + 1));
    for (let i = 0; i < n; i++) { const s = ring(hx, hz, 4, 12); if (!s || near(s[0], s[1], 1.3, laid)) continue; const form = Y[Math.floor(rng() * Y.length)]; if (draw(form === 'barrel' && rng() < 0.25 ? 'barrel-side' : form, s[0], s[1], rng() * 6.283)) { laid.push(s); counts.yard++; } } }
  const G0 = new THREE.Group(); G0.name = 'props'; o.root.add(G0); const m = b.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); if (m) G0.add(m);
  counts.total = counts.called + counts.road + counts.yard; counts.ms = Math.round(performance.now() - t0);
  return { group: G0, counts, laid, hide(on) { G0.visible = !on; } };
}
