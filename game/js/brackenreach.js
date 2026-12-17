// Brackenreach (z3-45, R; sitting 128): the river freight town at the Causeway's east end, drawn from its plan (design/floor-plans,
// 'brackenreach'), its sheets (data/areas/z3-rooms.json) and the atlas, through data/towns/brackenreach.json. The atlas and the sheets
// give the town's shape and its things. Every size, count, colour and placing is new. ?oldtown leaves the town undrawn, as before.
import * as THREE from '../vendor/three.module.js';
import { surfTile } from './surface.js';
import { runningWater } from './rivers.js';
import { flap } from './wxlook.js';

export const OLDTOWN = typeof location !== 'undefined' && /[?&]oldtown\b/.test(location.search);
export const OLDFAR = typeof location !== 'undefined' && /[?&]oldfar\b/.test(location.search);      // sitting 135: before the river ran to the town's edges and on, and before the rope could be taken
export async function loadTown() { for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'towns/brackenreach.json'); if (r.ok) return await r.json(); } catch (e) { /* the next */ } } return null; }
const sst = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const polyD = (x, z, P) => { if (inPoly(x, z, P)) return 0; let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz)); } return d; };
const rectD = (x, z, r) => Math.hypot(Math.max(0, r[0][0] - x, x - r[1][0]), Math.max(0, r[0][1] - z, z - r[1][1]));

// the town's ground, in the land's own metres: the terrace, the ridge the Upper Row stands on, the square a little up, the Lower
// Market's floors under the fen's water and the river and its stream deeper. Returns the land-relative height (the land's lift is
// added by the caller, so the drowned levels take it off again and stand at the fen's own datum).
export function townFloor(L, T) { const g = T.ground.draw, A = (z) => L.areas.find((a) => a.z === z), row = A(2), street = L.areas.find((a) => a.k === 'street' && !a.z), sq = A(3), lm = A(4);
  const ridge = [[street.rect[0][0], row.rect[0][1] - 10], [street.rect[1][0] + 20, street.rect[1][1]]], water = L.areas.filter((a) => a.k === 'water' && a.poly), [[bx0, bz0], [bx1, bz1]] = L.bounds;
  return (lx, lz, LL) => { const edge = Math.min(lx - bx0, bx1 - lx, lz - bz0, bz1 - lz), fade = sst(0, 45, edge);      /* all of it let out to the terrace near the land's edge, so nothing ends in a cliff */
    let h = g.terrace_m + Math.max(g.ridge_rise_m * (1 - sst(0, g.ridge_edge_m, rectD(lx, lz, ridge))), g.square_rise_m * (1 - sst(0, 10, rectD(lx, lz, sq.rect))));
    const kl = (1 - sst(0, g.bank_m, rectD(lx, lz, lm.rect))) * fade; h += (g.drowned_floor_m - LL - h) * kl;
    const fadeW = OLDFAR ? fade : sst(0, 45, Math.min(lz - bz0, bz1 - lz));      /* sitting 135: the river runs deep to the town's east and west edges, so nobody walks round its ends */
    for (const w of water) { const kw = (1 - sst(0, g.bank_m, polyD(lx, lz, w.poly))) * fadeW; h += (g.river_bed_m - LL - h) * kw; }
    return h; }; }

const _M = new THREE.Matrix4(), _R = new THREE.Matrix4(), _V = new THREE.Vector3(), _S = new THREE.Vector3(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), [UP, UN] = (() => { const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); return [g.attributes.position.array, g.attributes.normal.array]; })();
// boxes and shapes gathered by material into one mesh each, with their texture laid by the world's metres
class Batch {
  constructor(mat, tile = 2, tileV = tile) { this.mat = mat; this.tile = tile; this.tileV = tileV; this.P = []; this.N = []; this.U = []; this.C = []; this.Hg = []; this.top = null; }      /* top: a hung thing's line, for the cloth's swing (sitting 136) */
  add(geo, x, y, z, rx = 0, ry = 0, rz = 0, k = 1) { let g = geo.index ? geo.toNonIndexed() : geo; const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1));
    g = g.clone(); g.applyMatrix4(m); if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, t = this.tile, tv = this.tileV;
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      this.P.push(px, py, pz); this.N.push(n.getX(i), n.getY(i), n.getZ(i)); this.U.push(...(ay >= ax && ay >= az ? [px / t, pz / t] : ax >= az ? [pz / t, py / tv] : [px / t, py / tv])); if (Array.isArray(k)) this.C.push(k[0], k[1], k[2]); else this.C.push(k, k * 0.99, k * 0.97); } }
  box(w, h, d, x, y, z, ry = 0, k = 1, rx = 0, rz = 0) { const e = _M.compose(_V.set(x, y, z), _Q.setFromEuler(_E.set(rx, ry, rz, 'YXZ')), _S.set(w, h, d)).elements, r = _R.makeRotationFromQuaternion(_Q).elements, t = this.tile, tv = this.tileV, c = Array.isArray(k) ? k : [k, k * 0.99, k * 0.97];      /* sitting 130: one unit cube, scaled, instead of a new geometry a box */
    for (let i = 0; i < 36; i++) { const ux = UP[i * 3], uy = UP[i * 3 + 1], uz = UP[i * 3 + 2], nx = UN[i * 3], ny = UN[i * 3 + 1], nz = UN[i * 3 + 2];
      const px = e[0] * ux + e[4] * uy + e[8] * uz + e[12], py = e[1] * ux + e[5] * uy + e[9] * uz + e[13], pz = e[2] * ux + e[6] * uy + e[10] * uz + e[14], mx = r[0] * nx + r[4] * ny + r[8] * nz, my = r[1] * nx + r[5] * ny + r[9] * nz, mz = r[2] * nx + r[6] * ny + r[10] * nz, ax = Math.abs(mx), ay = Math.abs(my), az = Math.abs(mz);
      this.P.push(px, py, pz); this.Hg.push(this.top === null ? 0 : Math.max(0, this.top - py)); this.N.push(mx, my, mz); if (ay >= ax && ay >= az) this.U.push(px / t, pz / t); else if (ax >= az) this.U.push(pz / t, py / tv); else this.U.push(px / t, py / tv); this.C.push(c[0], c[1], c[2]); } }
  mesh() { if (!this.P.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); if (this.Hg.length === this.P.length / 3 && this.Hg.some((v) => v > 0)) g.setAttribute('aHang', new THREE.Float32BufferAttribute(this.Hg, 1)); const m = this.mat.clone(); m.vertexColors = true; const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; } }

// sitting 135 (shortfall 3; new, by rule): the river does not stop at the town's edges. Past each end it runs on in its own
// channel, narrowing from the town's flood-spread to about 56 m, 160 m east (past where anyone can walk) and 150 m west, where it
// joins the fen's meres. Its line is the town's river carried straight on; its bed the town's. Returns world heights.
export function riverOn(L, T) { if (OLDFAR) return null; const g = T.ground.draw, [[bx0], [bx1]] = L.bounds, w = L.areas.filter((a) => a.k === 'water' && a.poly).sort((a, b) => (Math.max(...b.poly.map((p) => p[0])) - Math.min(...b.poly.map((p) => p[0]))) - (Math.max(...a.poly.map((p) => p[0])) - Math.min(...a.poly.map((p) => p[0]))))[0];
  if (!w) return null; const at = (x) => { const zs = []; for (let i = 0; i < w.poly.length; i++) { const [ax, az] = w.poly[i], [cx, cz] = w.poly[(i + 1) % w.poly.length]; if (ax === cx && Math.abs(ax - x) < 1) zs.push(az, cz); } return zs.length ? [(Math.min(...zs) + Math.max(...zs)) / 2, (Math.max(...zs) - Math.min(...zs)) / 2] : null; };
  const E = at(bx1), W = at(bx0); if (!E || !W) return null; const ro = g.river_on || {}, slope = (E[0] - W[0]) / (bx1 - bx0), RUN = { e: ro.east_m || 160, w: ro.west_m || 150 }, NAR = ro.narrowest_half_m || 28;
  return (x, z, h) => { const lx = x - L.at[0], lz = z - L.at[1], east = lx > bx1, d = east ? lx - bx1 : bx0 - lx; if (lx >= bx0 && lx <= bx1) return h; const run = east ? RUN.e : RUN.w; if (d > run) return h;
    const end = east ? E : W, zc = end[0] + slope * (lx - (east ? bx1 : bx0)), half = Math.max(NAR, end[1] - d * 0.45), dist = Math.abs(lz - zc);
    const k = (1 - sst(half, half + g.bank_m, dist)) * (1 - sst(run - 30, run, d)); return g.river_bed_m < h ? h + (g.river_bed_m - h) * k : h; }; }

// painted in code: the Row's black timber frame filled with brown brick; a plain brick
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const texOf = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function brick(c, w, h, r) { c.fillStyle = '#4a3a30'; c.fillRect(0, 0, w, h); const bh = h / 32; for (let y = 0; y < 32; y++) for (let x = -1; x < 9; x++) { const v = r(); c.fillStyle = ['#5a3c2c', '#4e3426', '#634332', '#553829', '#4a3124'][Math.floor(v * 5)]; c.fillRect((x + (y % 2) * 0.5) * w / 8 + 1, y * bh + 1, w / 8 - 2, bh - 2); }
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(20,16,14,${r() * 0.25})`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 3); } }
const rngOf = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const frameTex = () => texOf(canvas(256, 144, (c, w, h) => { const r = rngOf(911); brick(c, w, h, r); c.fillStyle = '#1b1714'; const pw = w / 4;      /* four panels a tile: posts, sill, head and a middle rail; a brace in one panel, a window-rail in another */
  for (let i = 0; i < 4; i++) c.fillRect(i * pw, 0, i % 2 ? 5 : 8, h); c.fillRect(0, 0, w, 6); c.fillRect(0, h - 7, w, 7); c.fillRect(0, h * 0.5 - 2, w, 4);
  c.lineWidth = 5; c.strokeStyle = '#1b1714'; c.beginPath(); c.moveTo(2 * pw + 6, h * 0.5); c.lineTo(3 * pw - 2, 7); c.stroke(); 
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(60,52,44,${r() * 0.2})`; c.fillRect(r() * w, r() * h, 1, 3 + r() * 8); } }));
const brickTex = () => texOf(canvas(128, 128, (c, w, h) => brick(c, w, h, rngOf(733))));

// o: { L, T (data/towns/brackenreach.json), G (the land's group), H (land-relative ground → world height), rnd, mats: { stoneM, woodM,
//      dark, iron }, smokeAt, solid (region's blocking segments), ox, oz, root }
export function buildBrackenreach(o) {
  const { L, T, G, H, rnd, smokeAt, solid, ox, oz } = o, { stoneM, woodM, dark, iron } = o.mats, A = (z) => L.areas.find((a) => a.z === z), Q = (n) => T.quarters.find((q) => q.room === n).draw;
  const lam = (c, map) => new THREE.MeshLambertMaterial({ color: c, ...(map ? { map } : {}) });
  const B = { frame: new Batch(lam(0xc8beb4, frameTex()), 5.4, 2.7), brick: new Batch(lam(0xffffff, brickTex()), 2), stone: new Batch(stoneM, 2), wood: new Batch(lam(0xb8a890, texOf(surfTile('wood'))), 2.2),
    slate: new Batch(lam(0x8e9094, texOf(surfTile('slate'))), 3), board: new Batch(lam(0x9a9080, texOf(surfTile('roofboard'))), 3), dark: new Batch(dark, 2), iron: new Batch(iron, 1), rope: new Batch(lam(0x8a7656), 1), pit: new Batch(lam(0x231b12), 2) };
  const seg = (ax, az, bx, bz, r = 0.4) => solid.push({ ax: ox + ax, az: oz + az, bx: ox + bx, bz: oz + bz, r });
  const stats = { houses: 0, ladders: 0, smokes: 0, stores: 0, pits: 0, piers: 0, pens: 0 };
  const gableGeo = (w, rise, t) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, rise); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); return g; };
  // a pitched roof over a rect, its ridge along x (or z), with its two gables; y the eaves
  const roof = (x0, z0, x1, z1, y, alongX, rise, M = B.slate, broken = 0) => { const w = alongX ? z1 - z0 : x1 - x0, len = alongX ? x1 - x0 : z1 - z0, sl = Math.hypot(w / 2 + 0.4, rise), a = Math.atan2(rise, w / 2 + 0.4), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    for (const s of [-1, 1]) { const n = broken ? Math.max(2, Math.round(len / 3)) : 1; for (let i = 0; i < n; i++) { if (broken && rnd() < broken) continue; const pl = len / n + 0.6, off = -len / 2 + (i + 0.5) * len / n, sag = broken ? (rnd() - 0.3) * 0.25 : 0;
      if (alongX) M.box(pl, 0.12, sl, cx + off, y + rise / 2 - sag, cz + s * (w / 4 + 0.2), 0, 0.85 + rnd() * 0.2, -s * a); else M.box(sl, 0.12, pl, cx + s * (w / 4 + 0.2), y + rise / 2 - sag, cz + off, 0, 0.85 + rnd() * 0.2, 0, -s * a); } }
    for (const e of [-1, 1]) B.frame.add(gableGeo(w, rise, 0.3), alongX ? cx + e * len / 2 : cx, y, alongX ? cz : cz + e * len / 2, 0, alongX ? Math.PI / 2 : 0, 0, 0.9); };

  // 1. the Causeway's end: the old toll post, empty; its bar raised and chained; its board, with nothing on it the lore gives
  { const y = H(34, -14); B.stone.box(4.4, 2.6, 3.4, 34, y + 1.3, -14, 0, 0.9); B.dark.box(1.0, 1.9, 0.1, 34, y + 0.95, -12.25); roof(31.6, -15.9, 36.4, -12.1, y + 2.6, true, 1.0, B.board);
    seg(31.8, -15.7, 36.2, -15.7); seg(36.2, -15.7, 36.2, -12.3); seg(31.8, -12.3, 31.8, -15.7);
    const py = H(44, -5); B.wood.box(0.35, 2.4, 0.35, 44, py + 1.2, -5); B.wood.box(0.3, 0.3, 7.2, 44.2, py + 2.0 + 3.6 * Math.sin(1.2), -5 + 3.6 * Math.cos(1.2), 0, 0.9, -1.2);      /* the bar, swung up */
    for (let i = 0; i < 6; i++) B.iron.box(0.05, 0.12, 0.05, 44.25, py + 2.1 - i * 0.12, -4.8); B.wood.box(0.3, 1.3, 0.3, 44, py + 0.65, 5.2);      /* its chain; the post it rested on */
    blockAt(44, -5, 0.4); const b = L.marks.find((m) => m.t === 'board'); if (b) { const [bx, bz] = b.at, by = H(bx, bz); B.wood.box(0.16, 2.0, 0.16, bx - 0.8, by + 1, bz - 3.8); B.wood.box(0.16, 2.0, 0.16, bx + 0.8, by + 1, bz - 3.8); B.wood.box(2.0, 1.0, 0.08, bx, by + 1.6, bz - 3.8, 0, 0.75); } }
  function blockAt(x, z, r) { solid.push({ ax: ox + x, az: oz + z, bx: ox + x, bz: oz + z, r }); }

  // 2. the Upper Row: three storeys of black timber and brown brick down the north side of the one street, the upper floors jettied
  // out over it, the frame standing proud of the brick; the ground floors are barricade (doors, cart beds and wheels, bridge
  // planking) standing out from the wall; ladders up to the first-floor doors, drawn up at night (the sheet); lamps on the first
  // floor at night (the sheet); washing at upper windows, a bucket on a rope; smoke from the roofs lived under. Sitting 130: every
  // number and look here is new (data/towns/brackenreach.json, quarter 2).
  const ROW = { perches: [], ladders: [[], [], [], []], up: [[], [], [], []], quarter: (x) => 0 };
  { const q = Q(2), [[x0], [x1]] = A(2).rect, front = A(2).rect[1][1], st = q.storey_m, hh = q.storeys * st, J = q.jetty_m || [0.55, 0.4], rr = rngOf(13031), pick = (a) => a[Math.floor(rr() * a.length)];
    const T = new Batch(lam(0x4a3e36, texOf(surfTile('wood'))), 2.2), Bw = new Batch(lam(0x8f897e, texOf(surfTile('wood'))), 2.2), cloth = new Batch(lam(0xffffff), 1), lad = [0, 1, 2, 3].map(() => new Batch(lam(0xb8a890, texOf(surfTile('wood'))), 2.2)), ladU = [0, 1, 2, 3].map(() => new Batch(lam(0xb8a890, texOf(surfTile('wood'))), 2.2));
    const lit = [], lampTex = texOf(canvas(256, 64, (c) => { for (let v = 0; v < 4; v++) { const g = c.createRadialGradient(v * 64 + 32, 38, 4, v * 64 + 32, 34, 40); g.addColorStop(0, '#ffcf86'); g.addColorStop(1, '#b8692c'); c.fillStyle = g; c.fillRect(v * 64, 0, 64, 64);      /* four lit panes: the lamp's glow, the lead cross, and in two a head and shoulders against it */
      c.fillStyle = '#2a1d14'; c.fillRect(v * 64 + 30, 0, 4, 64); c.fillRect(v * 64, 30, 64, 4); if (v >= 2) { c.beginPath(); c.ellipse(v * 64 + (v === 2 ? 20 : 44), 26, 8, 10, 0, 0, Math.PI * 2); c.fill(); c.fillRect(v * 64 + (v === 2 ? 6 : 30), 38, 28, 26); } } }));
    const quarterOf = (x) => Math.min(3, Math.floor((x - x0) / ((x1 - x0) / 4))); ROW.quarter = quarterOf;
    const wheel = (wx, wy, wz, ry, lean) => { T.add(new THREE.TorusGeometry(0.62, 0.07, 6, 14), wx, wy, wz, lean, ry, 0, 0.75); for (let s = 0; s < 6; s++) T.box(0.05, 1.2, 0.05, wx, wy, wz, ry, 0.75, lean, s * Math.PI / 6); T.box(0.22, 0.22, 0.3, wx, wy, wz, ry, 0.6, lean + Math.PI / 2); };
    const ladder = (M, lx, y0, z0, y1, z1, k) => { const len = Math.hypot(y1 - y0, z1 - z0), a = Math.atan2(z0 - z1, y1 - y0); for (const sx of [-0.24, 0.24]) M.box(0.07, len + 0.3, 0.07, lx + sx, (y0 + y1) / 2 + 0.1, (z0 + z1) / 2, 0, k, -a); for (let r = 1; r < 9; r++) { const t = r / 9; M.box(0.5, 0.05, 0.05, lx, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 0, k); } };
    let x = x0 + 2, n = 0, west = [];
    while (x < x1 - 6) { const w = Math.min(x1 - x, q.front_m[0] + rr() * (q.front_m[1] - q.front_m[0])), d = q.depth_m, cx = x + w / 2, y = H(cx, front - 0.5) - 0.1, gableFront = rr() < 0.3, kh = 0.78 + rr() * 0.34, kt = 0.75 + rr() * 0.35;
      const fr = [front, front + J[0], front + J[0] + J[1]], eave = y + hh + (rr() - 0.5) * 0.6, top = fr[2] + 0.3;
      // the ground floor in brick; above it each storey jettied out on its bressumer and joist ends, its frame proud of the brick
      B.brick.box(w - 0.15, st, d, cx, y + st / 2, front - d / 2, 0, kh * 0.8);
      const npan = Math.max(3, Math.round((w - 0.3) / q.post_m)), pw = (w - 0.3) / npan, doorPan = 1 + Math.floor(rr() * (npan - 2)), dx = x + 0.15 + (doorPan + 0.5) * pw;
      for (let f = 1; f < q.storeys; f++) { const zf = fr[Math.min(f, 2)], y0 = y + f * st, dd = d + zf - front, tz = zf + 0.06;
        B.brick.box(w - 0.15, st, dd, cx, y0 + st / 2, zf - dd / 2, 0, kh);
        T.box(w - 0.05, 0.28, 0.32, cx, y0 + 0.14, zf - 0.1, 0, kt * 0.9); for (let jx = x + 0.4; jx < x + w - 0.3; jx += 0.85) T.box(0.15, 0.15, zf - fr[f - 1] + 0.08, jx, y0 - 0.08, (zf + fr[f - 1]) / 2 - 0.04, 0, kt);      /* the bressumer, and the joist ends under the overhang */
        for (const ry of [0.82, 2.02, st - 0.08]) T.box(w - 0.1, 0.14, 0.12, cx, y0 + ry, tz, 0, kt);      /* the sill rail under the windows, the head rail over them, the plate */
        for (let i = 0; i <= npan; i++) T.box(0.17, st - 0.3, 0.12, x + 0.15 + i * pw, y0 + st / 2 + 0.05, tz, 0, kt);      /* the studs, panel by panel */
        for (let i = 0; i < npan; i++) { const px = x + 0.15 + (i + 0.5) * pw, door = f === 1 && i === doorPan, win = !door && (i % 2 === 1 || rr() < 0.35);
          if (door) { B.dark.box(0.9, 1.9, 0.05, px, y0 + 1.0, zf + 0.03); T.box(1.5, 0.1, 0.95, px, y0 - 0.0, zf + 0.47, 0, kt * 1.1); for (const s of [-0.55, 0.55]) T.box(0.1, 0.5, 0.1, px + s, y0 - 0.32, zf + 0.5, 0, kt, -0.75);      /* the first-floor door, its landing on two brackets */
            ROW.perches.push({ x: px, z: zf + 0.55, y: y0 + 0.05, ladder: false, q: quarterOf(px) }); continue; }
          if (win) { const wy = y0 + 1.42; B.dark.box(0.78, 1.08, 0.04, px, wy, zf + 0.02); T.box(0.06, 1.08, 0.05, px, wy, zf + 0.07, 0, kt); T.box(0.9, 0.07, 0.16, px, wy - 0.58, zf + 0.1, 0, kt);      /* the casement, its mullion, its sill */
            if (f === 1 && rr() < q.lamps_share) lit.push([px, wy, zf + 0.045, Math.floor(rr() * 4)]); }
          else if (i === 0 || i === npan - 1) { const a = Math.atan2(st - 0.5, pw - 0.15), l = Math.hypot(st - 0.5, pw - 0.15); T.box(0.14, l, 0.1, px, y0 + st / 2 + 0.05, tz, 0, kt, 0, i === 0 ? -(Math.PI / 2 - a) : Math.PI / 2 - a); } } }      /* a brace in an end panel with no window */
      if (gableFront) roof(x + 0.1, front - d, x + w - 0.1, top, eave, false, w * 0.55); else roof(x + 0.1, front - d, x + w - 0.1, top, eave, true, (top - front + d) * 0.32);
      // the ground floor stopped up and standing out: bridge planking across, raking props, doors stood on end, a cart bed, wheels
      const fz = front + 0.12; for (let k = 0; k < 7; k++) Bw.box(w - 0.4 - rr() * 0.6, 0.3 + rr() * 0.08, 0.14, cx + (rr() - 0.5) * 0.4, y + 0.25 + k * 0.34, fz + rr() * 0.06, 0, 0.55 + rr() * 0.35, 0, (rr() - 0.5) * 0.07);
      for (let k = 0; k < 2; k++) { const px = x + 1 + rr() * (w - 2); Bw.box(0.18, 2.6, 0.12, px, y + 1.2, fz + 0.2, 0, 0.6 + rr() * 0.3, 0, (k ? 1 : -1) * (0.9 + rr() * 0.2)); }      /* two planks nailed across corner to corner */
      if (rr() < q.props_share) for (const s of [0.22, 0.78]) { const px = x + w * s; Bw.box(0.2, 2.5, 0.2, px, y + 1.15, fz + 0.62, 0, 0.7, 0.42); }      /* raking props from the street */
      const nd = 1 + Math.floor(rr() * 2); for (let k = 0; k < nd; k++) Bw.box(0.95, 2.1, 0.08, x + 1.2 + rr() * (w - 2.4), y + 1.05, fz + 0.32, 0, 0.85 + rr() * 0.25, -0.12, (rr() - 0.5) * 0.2);      /* doors stood on end, leaning out */
      if (rr() < q.carts_share) { const bx = x + 1.6 + rr() * (w - 3.2); Bw.box(1.5, 2.4, 0.1, bx, y + 1.2, fz + 0.5, 0, 0.8, -0.18); for (const s of [-0.7, 0.7]) Bw.box(0.1, 2.4, 0.3, bx + s, y + 1.2, fz + 0.62, 0, 0.7, -0.18); T.box(1.9, 0.12, 0.12, bx, y + 0.5, fz + 0.85, 0, 0.6); }      /* a cart bed tipped on its tail */
      if (rr() < q.wheels_share) { const nw = 1 + (rr() < 0.4 ? 1 : 0); for (let k = 0; k < nw; k++) wheel(x + 1.2 + rr() * (w - 2.4), y + 0.68, fz + 0.75 + k * 0.25, 0, -0.22); }
      // the ladder: down by day, drawn up across the door at night (four lots, west to east, so they go up as he goes along)
      const qn = quarterOf(dx), lx = dx + 0.05, yl = y + st, zt = fr[1] + 0.92, zb = zt + st * 0.32, gy = H(lx, zb) - 0.05;
      if (rr() < q.ladders_share) { ladder(lad[qn], lx, gy, zb, yl, zt, 0.8); for (const s of [0.3, 0.78]) ladU[qn].box(3.1, 0.07, 0.07, dx, yl + 0.14, fr[1] + s, 0, 0.8); for (let r = 0; r < 9; r++) ladU[qn].box(0.05, 0.05, 0.5, dx - 1.4 + r * 0.35, yl + 0.14, fr[1] + 0.54, 0, 0.8);      /* drawn up: laid across the landing */ ROW.perches[ROW.perches.length - 1].ladder = true; stats.ladders++; }
      // washing on a line under the upper windows; a bucket on a rope off a beam
      if (rr() < q.washing_share) { const zl = fr[2] + 0.32, yw = y + 2 * st + 2.25; cloth.box(w - 0.8, 0.02, 0.02, cx, yw, zl, 0, [0.45, 0.4, 0.33]); cloth.top = yw; for (let cxp = x + 0.6; cxp < x + w - 0.9;) { const cw = 0.45 + rr() * 0.5, ch = 0.5 + rr() * 0.5; if (rr() < 0.75) cloth.box(cw, ch, 0.02, cxp + cw / 2, yw - ch / 2, zl, 0, pick([[0.78, 0.75, 0.68], [0.6, 0.6, 0.58], [0.42, 0.48, 0.55], [0.66, 0.52, 0.3], [0.55, 0.32, 0.24], [0.48, 0.45, 0.36]]), 0, (rr() - 0.5) * 0.06); cxp += cw + 0.12; } cloth.top = null; stats.washing = (stats.washing || 0) + 1; }
      if (rr() < q.bucket_share) { const bx = x + 0.7 + rr() * (w - 1.4), yb = y + hh - 0.45, ze = fr[2] + 1.25, drop = st * (0.8 + rr() * 0.9); T.box(0.16, 0.16, 1.4, bx, yb, fr[2] + 0.6, 0, kt); B.rope.box(0.03, drop, 0.03, bx, yb - drop / 2, ze); B.wood.add(new THREE.CylinderGeometry(0.19, 0.15, 0.34, 10), bx, yb - drop - 0.17, ze, 0, 0, 0, 0.55); for (const h of [0.08, 0.26]) B.iron.add(new THREE.CylinderGeometry(0.19 - h * 0.13, 0.19 - h * 0.13, 0.03, 10, 1, true), bx, yb - drop - h, ze); stats.buckets = (stats.buckets || 0) + 1; }
      if (rr() < q.chimneys_smoking_share) { const sx = x + w * (0.25 + rr() * 0.5), sz = front - d * 0.5, ct = eave + (gableFront ? w * 0.55 : (top - front + d) * 0.32) + 1.2; B.brick.box(0.9, ct - eave + 0.4, 0.9, sx, eave + (ct - eave) / 2, sz); smokeAt(sx, sz, ct + 0.3); stats.smokes++; }
      if (n < 3) west.push(ROW.perches.length - 1); stats.houses++; n++; x += w; }
    seg(x0, front + 0.95, x1, front + 0.95, 0.5); seg(x0, front - q.depth_m, x0, front + 0.95); seg(x1, front - q.depth_m, x1, front + 0.95);
    // who stands where: the Factor over the Trace's head (the west end), Piers at the first ladder he pulls up, Hanna at hers
    const P = ROW.perches, lads = P.filter((p) => p.ladder); if (P.length) { P[0].tag = 'gant'; const pi = lads.find((p) => p !== P[0]); if (pi) pi.tag = 'piers'; const h = lads.filter((p) => !p.tag); if (h.length) h[Math.floor(h.length * 0.45)].tag = 'hanna'; }
    for (const M of [T, Bw, cloth]) { const m = M.mesh(); if (m) { if (M === cloth && m.geometry.attributes.aHang) { m.material.side = THREE.DoubleSide; flap(m.material); } G.add(m); } }      /* sitting 136: the washing swings on the wind */
    ROW.lad = lad.map((M) => { const m = M.mesh(); if (m) G.add(m); return m; }); ROW.ladU = ladU.map((M) => { const m = M.mesh(); if (m) { m.visible = false; G.add(m); } return m; });
    if (lit.length) { const pos = [], uv = [], idx = []; for (const [px, py, pz, v] of lit) { const b = pos.length / 3; pos.push(px - 0.39, py - 0.54, pz, px + 0.39, py - 0.54, pz, px + 0.39, py + 0.54, pz, px - 0.39, py + 0.54, pz); uv.push(v / 4, 0, (v + 1) / 4, 0, (v + 1) / 4, 1, v / 4, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
      ROW.lamps = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lampTex, color: 0xffc48a, fog: false, toneMapped: false })); ROW.lamps.visible = false; G.add(ROW.lamps); stats.lamps = lit.length;
      const hp = [], hu = [], hi = []; for (const [px, py, pz] of lit) { const b = hp.length / 3; hp.push(px - 1.1, py - 1.1, pz + 0.2, px + 1.1, py - 1.1, pz + 0.2, px + 1.1, py + 1.1, pz + 0.2, px - 1.1, py + 1.1, pz + 0.2); hu.push(0, 0, 1, 0, 1, 1, 0, 1); hi.push(b, b + 1, b + 2, b, b + 2, b + 3); }      /* a soft halo round each, for the smoke and the wet in the air */
      const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setAttribute('uv', new THREE.Float32BufferAttribute(hu, 2)); hg.setIndex(hi); hg.computeBoundingSphere();
      const halo = texOf(canvas(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,170,90,0.55)'); r.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }));
      ROW.halo = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); ROW.halo.renderOrder = 2; ROW.halo.visible = false; G.add(ROW.halo); }
    stats.perches = P.length; }
  L.spots = L.spots || {}; L.spots.perches = ROW.perches;

  // 3. the livestock square: the empty pens, the market cross swept clean, the locked well
  { const q = Q(3), [[sx0, sz0], [sx1, sz1]] = A(3).rect, rail = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), n = Math.max(1, Math.round(l / 2.4));
      for (let i = 0; i <= n; i++) { const px = ax + (bx - ax) * i / n, pz = az + (bz - az) * i / n; B.wood.box(0.16, 1.2, 0.16, px, H(px, pz) + 0.6, pz, 0, 0.7); } const mx = (ax + bx) / 2, mz = (az + bz) / 2, my = H(mx, mz);
      for (const hh of [0.5, 1.0]) B.wood.box(l, 0.1, 0.07, mx, my + hh, mz, ry, 0.75); seg(ax, az, bx, bz, 0.15); };
    const pens = []; for (let i = 0; i < 7; i++) pens.push([sx0 + 2, sz0 + 6 + i * 13.5, 10, 11]); for (const px of [sx0 + 4, sx0 + 18, sx1 - 32, sx1 - 18]) pens.push([px, sz1 - 14, 12, 10]);
    for (const [px, pz, w, d] of pens.slice(0, q.pens)) { rail(px, pz, px + w, pz); rail(px + w, pz, px + w, pz + d * 0.55); rail(px + w, pz + d, px, pz + d); rail(px, pz + d, px, pz); stats.pens++; }      /* each pen's gate left open on its square side */
    const cx = sx1 - 20, cz = (sz0 + sz1) / 2 - 8, cy = H(cx, cz); for (let k = 0; k < 3; k++) B.stone.box(3.6 - k * 0.9, 0.32, 3.6 - k * 0.9, cx, cy + 0.16 + k * 0.32, cz, 0, 1.15 - k * 0.05);
    B.stone.box(0.62, 3.1, 0.62, cx, cy + 0.96 + 1.55, cz, 0, 1.1); B.stone.box(1.0, 0.7, 1.0, cx, cy + 0.96 + 3.45, cz, Math.PI / 4, 1.05); for (let k = 0; k < 4; k++) B.dark.box(0.5, 0.04, 0.02, cx + 0.36 * Math.cos(k * 1.57 + 0.785), cy + 4.2 + k * 0.1, cz + 0.36 * Math.sin(k * 1.57 + 0.785), -(k * 1.57 + 0.785) - Math.PI / 2);      /* the old measures, cut */
    blockAt(cx, cz, 1.9); L.spots = L.spots || {}; L.spots.cross = L.spots.square = [cx + 3, cz + 2.4];      /* sitting 130: who stands in 'the square' stands by the cross (new) */
    const w = L.marks.find((m) => m.t === 'well'); if (w) { const [wx, wz] = w.at, wy = H(wx, wz); B.stone.add(new THREE.CylinderGeometry(1.2, 1.25, 0.9, 14, 1, true), wx, wy + 0.45, wz); B.stone.add(new THREE.TorusGeometry(1.2, 0.16, 5, 14), wx, wy + 0.9, wz, Math.PI / 2);
      B.wood.box(2.5, 0.1, 1.3, wx, wy + 1.02, wz - 0.6); B.wood.box(2.5, 0.1, 1.3, wx, wy + 1.02, wz + 0.62, 0, 0.8); for (let i = 0; i < 9; i++) B.iron.box(0.05, 0.05, 0.16, wx + 0.9, wy + 1.0 - i * 0.07, wz + 0.02 + (i % 2) * 0.04);
      B.iron.box(0.18, 0.22, 0.1, wx + 0.9, wy + 0.4, wz + 0.05); blockAt(wx, wz, 1.4); L.spots.well = [wx + 1.9, wz + 0.6]; } }      /* the lid in two leaves, chained and padlocked: its key is somebody's */

  // 4. the Lower Market: roofless stone stores standing in water, their tops ragged; planks shell to shell; a boat
  { const q = Q(4), [[mx0, mz0], [mx1, mz1]] = A(4).rect, n = A(4).cells || 10, rows = 2, cw = (mx1 - mx0) / n, ch = (mz1 - mz0) / rows, wl = -1.8;
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const x0 = mx0 + i * cw + 3, x1 = x0 + cw - 6, z0 = mz0 + j * ch + 3, z1 = z0 + ch - 6, base = H((x0 + x1) / 2, (z0 + z1) / 2), door = rnd() < 0.5 ? 1 : 3;
      [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]].forEach(([ax, az, bx, bz], s) => { const l = Math.hypot(bx - ax, bz - az), m = Math.max(2, Math.round(l / 2.6)), ry = -Math.atan2(bz - az, bx - ax);
        for (let k = 0; k < m; k++) { const t = (k + 0.5) / m; if (s === door && Math.abs(t - 0.5) < 0.12) continue; const px = ax + (bx - ax) * t, pz = az + (bz - az) * t, top = wl + 1.2 + 3.4 * Math.abs(Math.sin(i * 1.7 + j * 2.3 + k * 0.9 + s)) * (0.5 + rnd() * 0.6);
          B.stone.box(l / m + 0.04, top - base + 0.3, 0.55, px, (base + top) / 2 - 0.1, pz, ry, 0.72 + rnd() * 0.22); }
        const gap = s === door; if (!gap) seg(ax, az, bx, bz, 0.35); else { const t0 = 0.38, t1 = 0.62; seg(ax, az, ax + (bx - ax) * t0, az + (bz - az) * t0, 0.35); seg(ax + (bx - ax) * t1, az + (bz - az) * t1, bx, bz, 0.35); } });
      for (let k = 0; k < 4; k++) B.wood.box(0.25, 0.25, 4 + rnd() * 6, x0 + 2 + rnd() * (x1 - x0 - 4), wl + 0.05, z0 + 2 + rnd() * (z1 - z0 - 4), rnd() * 3, 0.45, (rnd() - 0.5) * 0.3);      /* fallen joists afloat or awash */
      if (i < n - 1) for (let k = 0; k < 2; k++) B.wood.box(6.6, 0.07, 0.32, x1 + 3, wl + 0.18, (z0 + z1) / 2 - 0.2 + k * 0.36, 0, 0.7);      /* planks laid across to the next store */
      stats.stores++; }
    const b = L.marks.find((m) => m.t === 'boat'); const bx = b ? Math.min(mx1 - 8, Math.max(mx0 + 8, b.at[0])) : (mx0 + mx1) / 2, bz = mz1 - 2;
    const hull = new THREE.CylinderGeometry(0.75, 0.75, 4.2, 10, 1, true, 0, Math.PI); B.wood.add(hull, bx, wl + 0.62, bz, 0, 0, Math.PI / 2, 0.6); B.wood.box(4.1, 0.06, 1.4, bx, wl + 0.08, bz, 0, 0.5); B.rope.box(0.04, 0.04, 6, bx - 2.6, wl + 0.4, bz - 3, 0.3); }      /* always bailed */

  // 5. the tannery quarter: the pits, the drying loft with open slats, the chimneys seen from the Causeway
  { const q = Q(5), [[tx0, tz0], [tx1, tz1]] = A(5).rect, liquor = lam(0x3b2a18); const pitAt = (px, pz, w, d) => { const y = H(px, pz); B.pit.box(w, 0.05, d, px, y - 0.32, pz); for (const [ax, az, l, ry] of [[px, pz - d / 2, w + 0.6, 0], [px, pz + d / 2, w + 0.6, 0], [px - w / 2, pz, d, Math.PI / 2], [px + w / 2, pz, d, Math.PI / 2]]) B.stone.box(l, 0.5, 0.35, ax, y - 0.05, az, ry, 0.8);
      seg(px - w / 2, pz - d / 2, px + w / 2, pz - d / 2, 0.2); seg(px + w / 2, pz - d / 2, px + w / 2, pz + d / 2, 0.2); seg(px + w / 2, pz + d / 2, px - w / 2, pz + d / 2, 0.2); seg(px - w / 2, pz + d / 2, px - w / 2, pz - d / 2, 0.2); stats.pits++; };
    for (let i = 0; i < q.pits; i++) { const c = i % 6, r = Math.floor(i / 6); pitAt(tx0 + 12 + c * 7.5, tz1 - 10 - r * 7, 4.6, 4.8); }
    for (const m of L.marks.filter((m) => m.t === 'pool')) pitAt(m.at[0], m.at[1], 5, 5);
    const lx0 = tx0 + 64, lx1 = tx1 - 6, lz0 = tz0 + 10, lz1 = lz0 + 10, y = H((lx0 + lx1) / 2, (lz0 + lz1) / 2);      /* the drying loft */
    B.brick.box(lx1 - lx0, 3.0, lz1 - lz0, (lx0 + lx1) / 2, y + 1.5, (lz0 + lz1) / 2, 0, 0.85); for (let x = lx0; x <= lx1; x += 0.55) for (const z of [lz0, lz1]) B.wood.box(0.12, 2.6, 0.06, x, y + 4.3, z, 0, 0.55);
    for (let z = lz0; z <= lz1; z += 0.55) for (const x of [lx0, lx1]) B.wood.box(0.06, 2.6, 0.12, x, y + 4.3, z, 0, 0.55); B.dark.box(lx1 - lx0 - 0.4, 2.5, lz1 - lz0 - 0.4, (lx0 + lx1) / 2, y + 4.3, (lz0 + lz1) / 2);
    roof(lx0, lz0, lx1, lz1, y + 5.6, true, 2.6, B.board); seg(lx0, lz0, lx1, lz0); seg(lx1, lz0, lx1, lz1); seg(lx1, lz1, lx0, lz1); seg(lx0, lz1, lx0, lz0);
    for (let i = 0; i < q.chimneys; i++) { const cx = lx0 + 6 + i * ((lx1 - lx0 - 12) / Math.max(1, q.chimneys - 1)), cz = lz1 + 4, cy = H(cx, cz); B.brick.box(1.7, q.chimney_m, 1.7, cx, cy + q.chimney_m / 2, cz, 0, 0.6 + 0.1 * i); B.brick.box(2.0, 0.4, 2.0, cx, cy + q.chimney_m, cz, 0, 0.5); blockAt(cx, cz, 1.1); }
    L.tannery = { loft: [lx1 - 2, (lz0 + lz1) / 2], liquor }; }

  // 6. the wheelwright's yard: the best seasoned timber in the fen under a big shed whose roof is failing; one end propped
  { const [[wx0, wz0], [wx1, wz1]] = A(6).rect, x0 = wx0 + 15, x1 = wx1 - 15, z0 = wz0 + 12, z1 = wz1 - 14, y = H((x0 + x1) / 2, (z0 + z1) / 2), eave = y + 5.2;
    for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 6) for (const z of [z0, z1]) { B.wood.box(0.4, 5.2, 0.4, x, y + 2.6, z, 0, 0.6); blockAt(x, z, 0.3); }
    for (const z of [z0, z1]) B.wood.box(x1 - x0 + 0.6, 0.4, 0.4, (x0 + x1) / 2, eave, z, 0, 0.55); roof(x0, z0, x1, z1, eave, true, 3.4, B.board, 0.22);
    for (let i = 0; i < 3; i++) { const px = x1 - 1 - i * 3.6; B.wood.box(0.3, 7.4, 0.3, px + 1.4, y + 3.0, z0 + 2.4, 0, 0.5, 0.42); }      /* raking shores under the worst of it */
    for (let s = 0; s < Q(6).timber_stacks; s++) { const sx = x0 + 3 + s * ((x1 - x0 - 6) / Math.max(1, Q(6).timber_stacks - 1)), sz = (z0 + z1) / 2; for (let k = 0; k < 4; k++) for (let j = 0; j < 4 - (k > 1 ? 1 : 0); j++) B.wood.box(0.34, 0.34, 7.5, sx - 0.6 + j * 0.4, y + 0.42 + k * 0.38, sz, 0, 0.9 + rnd() * 0.25);
      for (const e of [-3.4, 3.4]) B.wood.box(1.7, 0.12, 0.2, sx, y + 0.22, sz + e, 0, 0.5); blockAt(sx, sz, 1.0); } }

  // 7. the bridge: five stone piers marching across the river with nothing on them but one rope
  { const q = Q(7), wl = -1.8, piers = L.marks.filter((m) => m.t === 'pillar').slice(0, q.piers), top = wl + 1.6 + q.pier_top_m;
    const tops = []; for (const m of piers) { const [px, pz] = m.at, bed = H(px, pz) - 0.3, h = top - bed; B.stone.box(7.0, h, 4.2, px, bed + h / 2, pz, 0, 0.85); B.stone.box(3.0, h, 3.0, px + 3.5, bed + h / 2, pz, Math.PI / 4, 0.8); B.stone.box(3.0, h, 3.0, px - 3.5, bed + h / 2, pz, Math.PI / 4, 0.8);      /* cutwaters both ways */
      B.stone.box(7.3, 0.3, 4.5, px, top + 0.15, pz, 0, 1.0); for (let k = 0; k < 4; k++) B.stone.box(0.6, 0.35, 0.5, px - 2.4 + k * 1.6, top + 0.45, pz - 1.6 + rnd() * 3.2, rnd(), 0.75);      /* the deck's last stones */
      blockAt(px, pz, 3.8); tops.push([px, top + 0.9, pz]); stats.piers++; }
    const rt = L.routes.find((r) => r.k === 'secret'), a = rt ? rt.pts[0] : null, z = rt ? rt.pts[rt.pts.length - 1] : null, ends = [];
    if (a) { const ay = H(a[0], a[1] - 50); ends.push([a[0], ay + 1.2, a[1] - 50]); B.wood.box(0.35, 2.0, 0.35, a[0], ay + 1.0, a[1] - 50); }
    const chain = [...ends, ...tops]; if (z) { const zy = H(z[0], z[1]); B.wood.box(0.35, 2.0, 0.35, z[0], zy + 1.0, z[1]); chain.push([z[0], zy + 1.2, z[1]]); }
    for (let i = 1; i < chain.length; i++) { const [ax, ay, az] = chain[i - 1], [bx, by, bz] = chain[i], n = 10; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, sag = (t) => -1.1 * 4 * t * (1 - t);
      const p0 = [ax + (bx - ax) * t0, ay + (by - ay) * t0 + sag(t0), az + (bz - az) * t0], p1 = [ax + (bx - ax) * t1, ay + (by - ay) * t1 + sag(t1), az + (bz - az) * t1], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
      B.rope.add(new THREE.CylinderGeometry(0.045, 0.045, l, 5), (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2, 0, -Math.atan2(p1[2] - p0[2], p1[0] - p0[0]), Math.PI / 2 + Math.atan2(p1[1] - p0[1], Math.hypot(p1[0] - p0[0], p1[2] - p0[2]))); } }
    L.spots = L.spots || {}; L.spots.rope = ends[0] ? [ends[0][0], ends[0][2] - 2] : null; L.ropeLine = chain.length > 2 && a && z ? chain.map((p) => p.slice()) : null; void wl; }      /* sitting 135: the rope's line, post to post, for the crossing (region.js) */

  // 8. the Far Bank: a smithy and a cooperage open on the water, and the ropewalk's long shed, intact, a Greymaw den
  { const q = Q(8), [[fx0, fz0], [fx1]] = A(8).rect, rw = L.areas.find((a) => a.k === 'room' && !a.z && a.rect && a.rect[0][1] > fz0), [[rx0, rz0], [rx1, rz1]] = rw.rect, rzm = (rz0 + rz1) / 2, ry = H((rx0 + rx1) / 2, rzm);
    const len = Math.min(q.ropewalk_m[0], rx1 - rx0 - 6), wd = q.ropewalk_m[1], sx0 = rx0 + 6, sx1 = sx0 + len;
    for (const z of [rzm - wd / 2, rzm + wd / 2]) B.wood.box(len, 2.3, 0.15, (sx0 + sx1) / 2, ry + 1.15, z, 0, 0.55); B.wood.box(0.15, 2.3, wd, sx1, ry + 1.15, rzm, 0, 0.55);
    B.dark.box(0.1, 2.0, 2.4, sx0 - 0.02, ry + 1.0, rzm); for (const s of [-1, 1]) B.wood.box(0.15, 2.3, wd / 2 - 1.2, sx0, ry + 1.15, rzm + s * (wd / 4 + 0.6), 0, 0.55); roof(sx0, rzm - wd / 2, sx1, rzm + wd / 2, ry + 2.3, true, 1.0, B.board);      /* its door: dark */
    if (!OLDFAR) { const cy0 = ry + 0.95, n = Math.floor(len / 6); for (let i = 0; i <= n; i++) { const cx = sx0 + 2 + i * (len - 4) / n; B.wood.box(0.12, 1.05, 0.12, cx, ry + 0.52, rzm - 0.9, 0, 0.6); B.wood.box(0.5, 0.08, 0.1, cx, ry + 1.02, rzm - 0.9, 0, 0.6); }      /* the atlas's half-finished cable, the shed's whole length, on its walk-stakes (sitting 135; the stakes every 6 m are new) */
      B.rope.box(len - 4, 0.11, 0.11, (sx0 + sx1) / 2, cy0 + 0.1, rzm - 0.9); for (let k = 0; k < 3; k++) B.rope.box(len * (0.2 + k * 0.25), 0.04, 0.04, sx0 + 2 + len * (0.2 + k * 0.25) / 2, cy0 + 0.17 + k * 0.03, rzm - 0.9 + (k - 1) * 0.05);      /* the cable laid up thick at the head end, still in strands beyond */
      L.spots.cable = [sx0 + 6, rzm - 0.2]; }
    for (let i = 0; i < 14; i++) { const px = sx0 - 1 - rnd() * 9, pz = rzm + (rnd() - 0.5) * 3; B.dark.box(0.16, 0.02, 0.2, px, H(px, pz) + 0.02, pz, rnd() * 0.4); B.dark.box(0.11, 0.02, 0.11, px + 0.16, H(px, pz) + 0.02, pz + 0.12); }      /* Greymaw tracks at the door */
    const shop = (cx, cz, w, d, M, chim) => { const y = H(cx, cz); M.box(w, 3.0, 0.4, cx, y + 1.5, cz - d / 2, 0, 0.8); M.box(0.4, 3.0, d, cx - w / 2, y + 1.5, cz, 0, 0.8); M.box(0.4, 3.0, d, cx + w / 2, y + 1.5, cz, 0, 0.8); roof(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, y + 3.0, true, 1.6, B.slate, 0.15);
      if (chim) { B.brick.box(1.2, 5.2, 1.2, cx - w / 2 + 1.2, y + 2.6, cz - d / 2 + 1.2, 0, 0.6); B.stone.box(1.6, 0.9, 1.2, cx - w / 2 + 2.6, y + 0.45, cz - d / 2 + 1.4); } return y; };      /* open on the water (north) */
    const sy = shop(fx0 + 22, fz0 + 14, 10, 8, B.stone, true); B.iron.box(0.9, 0.5, 0.4, fx0 + 22, sy + 0.95, fz0 + 15); B.wood.box(0.6, 0.7, 0.6, fx0 + 22, sy + 0.35, fz0 + 15);      /* the smithy's anvil on its block */
    const cy = shop(fx0 + 50, fz0 + 13, 12, 8, B.wood, false); for (let i = 0; i < 6; i++) { B.wood.add(new THREE.CylinderGeometry(0.34, 0.3, 0.85, 10), fx0 + 46 + i * 1.1, cy + 0.42, fz0 + 15 + (i % 2) * 0.9, 0, 0, 0, 0.7); }
    void fx1; }

  // 9. the weir: dressed blocks across the stream, broken through in the middle, the water white through the gap
  { const st = L.areas.filter((a) => a.k === 'water' && a.poly).find((a) => Math.min(...a.poly.map((p) => p[1])) < -50), lb = L.labels.find((q) => q.z === 9);
    if (st && lb) { const wz = lb.at[1], xs = []; for (let i = 0; i < st.poly.length; i++) { const [ax, az] = st.poly[i], [bx, bz] = st.poly[(i + 1) % st.poly.length]; if ((az - wz) * (bz - wz) <= 0 && az !== bz) xs.push(ax + (bx - ax) * (wz - az) / (bz - az)); }
      if (xs.length >= 2) { const a = Math.min(...xs) - 1, b = Math.max(...xs) + 1, n = Math.round((b - a) / 1.6), mid = (a + b) / 2, wl = -1.8;
        for (let i = 0; i < n; i++) { const px = a + (i + 0.5) * (b - a) / n; if (Math.abs(px - mid) < (b - a) * 0.14) { if (rnd() < 0.4) B.stone.box(1.4, 0.8, 1.2, px + (rnd() - 0.5), wl - 0.2, wz + 3 + rnd() * 6, rnd(), 0.7); continue; }
          B.stone.box(1.55, 2.6, 2.0, px, wl + 0.2, wz, 0, 0.78 + rnd() * 0.2); } L.weir = { a, b, z: wz, mid }; } } }

  // the river and the stream, running: sitting 122's water carried along, fast and white at the weir (rivers.js)
  { const wm = runningWater(), y = -1.74, out = []; for (const a of L.areas.filter((q) => q.k === 'water' && q.poly)) { const P = a.poly, xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), alongX = Math.max(...xs) - Math.min(...xs) > Math.max(...zs) - Math.min(...zs);
      const N = 60, M = 6, pos = [], fl = [], idx = []; const [q0, q1, q2, q3] = P, [p0, p1, p3, p2] = alongX ? [q0, q1, q3, q2] : [q0, q3, q1, q2];      /* a quad: its two long edges */
      for (let i = 0; i <= N; i++) { const t = i / N, e0 = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t], e1 = [p3[0] + (p2[0] - p3[0]) * t, p3[1] + (p2[1] - p3[1]) * t];
        const fx = alongX ? -1 : 0, fz = alongX ? 0 : 1, fast = !alongX && L.weir && Math.abs(e0[1] - L.weir.z) < 30 ? 2.4 : alongX ? 1.1 : 0.8;      /* the river runs west into the fen, the stream south into the river (new) */
        for (let j = 0; j <= M; j++) { const s = j / M; pos.push(e0[0] + (e1[0] - e0[0]) * s, y, e0[1] + (e1[1] - e0[1]) * s); fl.push(fx * fast, fz * fast, Math.abs(s - 0.5) * 2); }
        if (i) for (let j = 0; j < M; j++) { const q0 = (i - 1) * (M + 1) + j, q1 = q0 + M + 1; idx.push(q0, q1, q0 + 1, q0 + 1, q1, q1 + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(fl, 3)); g.setIndex(idx); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, wm); m.renderOrder = 1; G.add(m); out.push(m); } stats.waters = out.length; }

  let meshes = 0; for (const k in B) { const m = B[k].mesh(); if (m) { G.add(m); meshes++; } }
  // the hour: the ladders drawn up through dusk (a quarter of the Row at a time, west to east) and let down at dawn (east to west);
  // the first floor's lamps lit from late dusk to dawn. Region calls this every frame; it changes the scene only when the hour does.
  let was = '';
  const time = (hour) => { const h = ((hour % 24) + 24) % 24, up = h >= 16.5 && h < 19 ? (h - 16.5) / 2.5 : h >= 19 || h < 5 ? 1 : h < 7.5 ? 1 - (h - 5) / 2.5 : 0, lamps = h >= 17.75 || h < 6.5;
    const key = Math.floor(up * 4 + 1e-6) + (lamps ? 'L' : ''); if (key === was) return; was = key; const nUp = Math.floor(up * 4 + 1e-6);
    for (let i = 0; i < 4; i++) { const u = i < nUp;      /* up west of the line he has reached at dusk; at dawn the east comes down first, so the west stays up longest */ if (ROW.lad[i]) ROW.lad[i].visible = !u; if (ROW.ladU[i]) ROW.ladU[i].visible = u; }
    if (ROW.lamps) ROW.lamps.visible = ROW.halo.visible = lamps; stats.up = nUp; stats.lit = lamps; };
  return Object.assign(stats, { meshes, time });
}
