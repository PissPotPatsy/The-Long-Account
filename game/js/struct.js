// V8 (sitting 125): no building too perfect. Each built place is worn by the state its sheets and the lore give it (data/structures/,
// by tools/gen_struct.js): ridges that sag, slates and turves missing or slipped, patches, cracks in the stone, scorch where it was
// fought over or burned, rubble at the foot of the walls; and a coping course on any fold or pen wall low enough for a sheep to
// clear. Every amount here is new. ?oldstruct turns it all off.
import * as THREE from '../vendor/three.module.js';

export const OLDSTRUCT = typeof location !== 'undefined' && /[?&]oldstruct\b/.test(location.search);
export async function loadStruct() { for (const p of ['../data/structures/catalogue.json', 'data/structures/catalogue.json']) { try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }

const avgC = new Map(); const avgOf = (m) => { const mt = Array.isArray(m.material) ? m.material[0] : m.material, img = mt.map.image; let a = avgC.get(img); if (!a) { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data, lin = (v) => Math.pow(v / 255, 2.2); a = [lin(d[0]), lin(d[1]), lin(d[2])]; avgC.set(img, a); } return a.map((v, i) => v * [mt.color.r, mt.color.g, mt.color.b][i]); };      /* a roof's own mean colour, so a patch sits in its palette */
const ROOF = /^(slate|roofboard|turf|heather|thatch)$/, WALL = /^(ashlar|coursed|rubble|dry|stone)$/;
const kindOf = (m) => { const mt = Array.isArray(m.material) ? m.material[0] : m.material; return mt && mt.map && mt.map.image && mt.map.image._stone || null; };
class Bag { constructor() { this.p = []; this.c = []; }
  quad(a, b, c, d, col) { this.p.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) this.c.push(col[0], col[1], col[2]); }
  geo(g, M, col) { const g2 = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(M); this.p.push(...g2.attributes.position.array); const n = g2.attributes.position.count; for (let i = 0; i < n; i++) this.c.push(col[0], col[1], col[2]); g2.dispose(); }
  mesh(mat) { if (!this.p.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.userData.struct = true; return m; } }
const rgb = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
let scT = null; const scorchTex = () => scT || (scT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 40; i++) { const px = 64 + (Math.random() - 0.5) * 70, py = 74 + (Math.random() - 0.5) * 80, r = 12 + Math.random() * 34, g = x.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, 'rgba(14,11,9,0.22)'); g.addColorStop(1, 'rgba(14,11,9,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); })());

// o: { root, cat, rng, planAt(x, z) → plan id or null, zone }
export function buildStruct(o) {
  const t0 = performance.now(), { root, cat, rng } = o, byPlan = new Map(cat.plans.filter((p) => p.zone === o.zone).map((p) => [p.plan, p])), W = cat.wear;
  const wearOf = (plan) => { const p = plan && byPlan.get(plan); if (!p) return { ...W.empty, state: 'unowned' }; const out = { ...W[p.state], state: p.state }; for (const s of p.also || []) for (const k in W[s]) if (typeof W[s][k] === 'number') out[k] = Math.max(out[k], W[s][k]); return out; };
  const roofs = [], walls = [], dry = []; root.updateMatrixWorld(true);
  root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || m.userData.plants || m.userData.life || !m.visible) return; const k = kindOf(m); if (!k) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox.clone().applyMatrix4(m.matrixWorld), sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
    if (ROOF.test(k) && g.type === 'PlaneGeometry' && g.parameters.width * g.parameters.height > 3) roofs.push({ m, k, bb });
    else if (WALL.test(k) && g.type === 'BoxGeometry') { if (k === 'dry' && sy > 0.45 && sy < 1.28 && Math.max(sx, sz) > 1.6) dry.push({ m, bb, sx, sy, sz }); else if (sy > 1.4 && Math.max(sx, sz) > 1.5) walls.push({ m, k, bb, sx, sy, sz }); } });
  const deco = { hole: new Bag(), patch: new Bag(), crack: new Bag(), scorch: new Bag(), rubble: new Bag() }, Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), E = new THREE.Euler(), S = new THREE.Vector3();
  const stats = { roofs: 0, sagged: 0, holes: 0, patches: 0, slipped: 0, walls: 0, cracks: 0, scorch: 0, rubble: 0, coping: 0, byState: {} };
  // ---- roofs: re-cut each plane finely enough to bend, let its ridge sag in the middle, then patches, holes and slipped slates
  const stoneG = new THREE.DodecahedronGeometry(0.5, 0), slateG = new THREE.BoxGeometry(0.3, 0.012, 0.22);
  for (const r of roofs) { const { m } = r, c = r.bb.getCenter(new THREE.Vector3()), w = wearOf(o.planAt(c.x, c.z)); stats.roofs++; stats.byState[w.state] = (stats.byState[w.state] || 0) + 1;
    const { width: pw, height: ph } = m.geometry.parameters, q = m.getWorldQuaternion(new THREE.Quaternion()), qi = q.clone().invert(), sc = m.getWorldScale(new THREE.Vector3());
    const down = new THREE.Vector3(0, -1, 0).applyQuaternion(qi), ax = new THREE.Vector3(1, 0, 0).applyQuaternion(q), horizX = Math.abs(ax.y) < 0.5, L = horizX ? pw : ph;
    const sag = w.sag[0] + rng() * (w.sag[1] - w.sag[0]), wob = rng() * 6.283, dz = (x, y) => { const u = (horizX ? x / (pw / 2) : y / (ph / 2)), v = horizX ? y / ph : x / pw; return sag * Math.max(0, 1 - u * u) * (1 + 0.25 * Math.sin(u * 3 + wob)) + 0.02 * Math.sin(x * 2.1 + y * 3.3 + wob) * (0.5 + v); };
    const nseg = (l) => Math.max(2, Math.min(24, Math.ceil(l / 0.5)));
    const g = new THREE.PlaneGeometry(pw, ph, nseg(pw), nseg(ph)), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), d = dz(x, y); P.setXYZ(i, x + down.x * d / sc.x, y + down.y * d / sc.y, P.getZ(i) + down.z * d / sc.z); } g.computeVertexNormals();
    m.userData.geo0 = m.geometry; m.userData.geo1 = g; m.geometry = g; if (sag > 0.04) stats.sagged++;      /* the old cut kept, so a still can show before and after */
    // which face looks up: the plane's +z in the world
    const nUp = new THREE.Vector3(0, 0, 1).applyQuaternion(q).y >= 0 ? 1 : -1, area = pw * ph, onRoof = (x, y, off) => { const d = dz(x, y); return new THREE.Vector3(x + down.x * d / sc.x, y + down.y * d / sc.y, down.z * d / sc.z + nUp * off / sc.z).applyMatrix4(m.matrixWorld); };
    const blobOn = (bag, x, y, hw, hh, col, off = 0.025) => { const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rng() * 0.5, rr = 0.65 + rng() * 0.45; pts.push(onRoof(x + Math.cos(a) * hw * rr, y + Math.sin(a) * hh * rr, off)); } const c0 = onRoof(x, y, off); for (let i = 0; i < n; i++) { bag.p.push(...c0, ...pts[i], ...pts[(i + 1) % n]); for (let k = 0; k < 3; k++) bag.c.push(col[0], col[1], col[2]); } };      /* a ragged shape, not a square */
    const quadOn = (bag, x, y, hw, hh, col, off = 0.025) => { const a = onRoof(x - hw, y - hh, off), b = onRoof(x + hw, y - hh, off), cc = onRoof(x + hw, y + hh, off), d = onRoof(x - hw, y + hh, off); bag.quad(a, b, cc, d, col); };
    const dark = r.k === 'turf' || r.k === 'heather' ? '#14120c' : '#0b0a09';
    for (let i = 0; i < Math.round(area * w.holes * 0.9); i++) { const x = (rng() - 0.5) * pw * 0.8, y = (rng() - 0.5) * ph * 0.8, s = 0.18 + rng() * 0.45, hw = s * (0.6 + rng() * 0.8), hh = s * (0.5 + rng() * 0.6); blobOn(deco.hole, x, y, hw, hh, rgb(dark)); for (const b of [-0.35, 0.3]) quadOn(deco.patch, x, y + hh * b, hw * 0.95, 0.03, rgb('#5e4c38', 0.8 + rng() * 0.3), 0.03); stats.holes++; }      /* the hole, and the battens showing across it */
    for (let i = 0; i < Math.round(area * w.patches * 0.5); i++) { const x = (rng() - 0.5) * pw * 0.85, y = (rng() - 0.5) * ph * 0.85, s = 0.25 + rng() * 0.5, k2 = rng() < 0.5 ? 0.72 + rng() * 0.12 : 1.15 + rng() * 0.15, col = avgOf(m).map((v, j) => Math.min(1, v * k2 * (j === 2 && r.k === 'slate' ? 1.06 : 1))); if (r.k === 'turf' || r.k === 'heather' || r.k === 'thatch') blobOn(deco.patch, x, y, s * 1.2, s * 0.8, col, 0.03); else quadOn(deco.patch, x, y, s * 1.1, s * 0.6, col, 0.03); stats.patches++; }      /* new slates or boards a shade off the old, fresh turves; all in the roof's own palette */
    if (r.k === 'slate' || r.k === 'roofboard') for (let i = 0; i < Math.round(area * w.slipped); i++) { const x = (rng() - 0.5) * pw * 0.8, y = (rng() - 0.5) * ph * 0.8, p = onRoof(x, y, 0.04); Mx.compose(p, Q.setFromEuler(E.set((rng() - 0.5) * 0.9, rng() * 6, (rng() - 0.5) * 0.9)).premultiply(q), S.set(1, 1, 1)); deco.rubble.geo(slateG, Mx, rgb('#3e4042', 0.8 + rng() * 0.4)); stats.slipped++; }      /* a slate slipped and lying askew */
  }
  // ---- walls: cracks down the face, scorch where fought or burned, rubble at the foot
  for (const wl of walls) { const { m, bb } = wl, c = bb.getCenter(new THREE.Vector3()), w = wearOf(o.planAt(c.x, c.z)); stats.walls++;
    const { width: bw, height: bh, depth: bd } = m.geometry.parameters, alongX = bw * m.scale.x >= bd * m.scale.z, half = alongX ? bd / 2 : bw / 2;
    for (const side of [-1, 1]) { const toW = (u, y, off) => new THREE.Vector3(alongX ? u : side * (half + off), y, alongX ? side * (half + off) : u).applyMatrix4(m.matrixWorld), len = alongX ? bw : bd;
      const fa = Math.min(1.5, len * bh / 8); if (rng() < w.cracks * fa) { let u = (rng() - 0.5) * len * 0.8, y = bh / 2 - rng() * 0.3; const n = 5 + Math.floor(rng() * 7), wd = 0.025 + rng() * 0.03; for (let k = 0; k < n; k++) { const u2 = u + (rng() - 0.5) * 0.35, y2 = y - (0.15 + rng() * 0.25); deco.crack.quad(toW(u - wd, y, 0.012), toW(u + wd, y, 0.012), toW(u2 + wd, y2, 0.012), toW(u2 - wd, y2, 0.012), rgb('#100e0c')); u = u2; y = y2; if (y < -bh / 2 + 0.2) break; } stats.cracks++; }
      if (rng() < w.scorch) { const u = (rng() - 0.5) * len * 0.6, s = 1 + rng() * 2, y0 = -bh / 2; deco.scorch.quad(toW(u - s, y0, 0.016), toW(u + s, y0, 0.016), toW(u + s, y0 + Math.min(bh, s * 1.6), 0.016), toW(u - s, y0 + Math.min(bh, s * 1.6), 0.016), [1, 1, 1]); stats.scorch++; }
      if (rng() < w.rubble * 0.5 * Math.min(1, len / 7)) { const u = (rng() - 0.5) * len * 0.8, base = toW(u, -bh / 2, 0.45), n = 5 + Math.floor(rng() * 9); for (let k = 0; k < n; k++) { const s = 0.12 + rng() * 0.28; Mx.compose(V.set(base.x + (rng() - 0.5) * 1.1, base.y + s * 0.3 + (k > n * 0.6 ? s * 0.5 : 0), base.z + (rng() - 0.5) * 1.1), Q.setFromEuler(E.set(rng() * 3, rng() * 3, rng() * 3)), S.set(s, s * 0.7, s)); deco.rubble.geo(stoneG, Mx, rgb(wl.k === 'ashlar' ? '#8a8478' : '#6e695e', 0.75 + rng() * 0.35)); } stats.rubble++; } } }
  // ---- folds and pens: a coping course of stones on edge, so the wall stands at the height a sheep will not clear (new)
  const minH = (cat.walls && cat.walls.pen_and_fold_min_m) || 1.3;
  for (const d of dry) { const { m, sy } = d, { width: bw, height: bh, depth: bd } = m.geometry.parameters, alongX = bw >= bd, len = alongX ? bw : bd, thick = alongX ? bd : bw, add = minH - sy; if (add < 0.12) continue;
    for (let u = -len / 2 + 0.12; u < len / 2 - 0.08; u += 0.17 + rng() * 0.05) { const h = add * (0.85 + rng() * 0.3), loc = new THREE.Vector3(alongX ? u : 0, bh / 2 + h / 2, alongX ? 0 : u); const wp = loc.applyMatrix4(m.matrixWorld); Mx.compose(wp, Q.setFromEuler(E.set(0, (rng() - 0.5) * 0.2, (rng() - 0.5) * 0.25)).premultiply(m.getWorldQuaternion(new THREE.Quaternion())), S.set(alongX ? 0.09 : thick * 0.9, h, alongX ? thick * 0.9 : 0.09)); deco.rubble.geo(new THREE.BoxGeometry(1, 1, 1), Mx, rgb('#6e695e', 0.7 + rng() * 0.4)); }
    stats.coping++; }
  const G = new THREE.Group(); G.name = 'struct'; root.add(G);
  const flat = (o2) => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...o2 });
  for (const [k, mat] of [['hole', flat()], ['patch', flat()], ['crack', flat({ transparent: true, opacity: 0.85, depthWrite: false })], ['scorch', flat({ map: scorchTex(), transparent: true, depthWrite: false, color: 0xffffff })], ['rubble', new THREE.MeshLambertMaterial({ vertexColors: true })]]) {
    const b = deco[k]; if (k === 'scorch' && b.p.length) { const uv = []; for (let i = 0; i < b.p.length / 18; i++) uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); const mm = b.mesh(mat); mm.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.add(mm); continue; }
    const mm = b.mesh(mat); if (mm) { if (k === 'rubble') { mm.castShadow = true; mm.receiveShadow = true; } G.add(mm); } }
  stats.ms = Math.round(performance.now() - t0); return { group: G, stats, hide(on) { G.visible = !on; for (const r of roofs) r.m.geometry = on ? r.m.userData.geo0 : r.m.userData.geo1; } };
}
