// The lie of the land: one height and one water level for any point of any zone, from data/relief/<zone>.json.
// Shared by tools/gen_relief.js (which writes the data and the pictures) and the game. No dependencies, no build.
//
// A zone's ground is made in stages, each from the zone's own design (data/relief/README.md says why each form is
// where it is):
//   A. the broad lie: a smooth surface through the zone's anchor heights (a thin-plate spline), with noise for the
//      land's swells, and the additive forms: hills, hollows, crags, ridges, field-bank grids, dunes;
//   B. cliffs and scarps: an existing slope steepened into a face along a line (the height on each side is kept);
//   C. terraces and pits: ground stepped (vine and town terraces, quarry benches) or dug out;
//   D. the places: every settled place stands on level ground of its own size;
//   E. rivers: each cut into the ground from its source to its mouth, its surface never rising on the way down;
//   F. lakes, meres, tarns and ponds: their shores found by the ground round them unless a level is set (a dam);
//   G. banks: causeways, moles, dams and bank roads, built up to their own top.
// Water: a river's surface, a lake's level, the sea (0 m) and, in the fen, its standing water.
// Heights are metres above the sea as the game draws them: each zone's distances are squeezed (atlas/10-zones.md),
// so its heights are chosen to look right at the zone's own scale, not copied from true miles.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.RELIEF = make(); })(this, function () {
  'use strict';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  // value noise on an integer lattice, smooth between, from a fixed hash (nothing random at run time)
  const hash = (i, j, s) => { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  function vn(x, y, s) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; }
  function fbm(x, y, s) { let t = 0, a = 1, f = 1, n = 0; for (let k = 0; k < 4; k++) { t += a * vn(x * f, y * f, s + k * 17); n += a; a *= 0.5; f *= 2.03; } return t / n; }
  // a polyline with its segments' lengths, for distance, side and how far along
  function line(pts) { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1e-6; seg.push({ ax, ay, bx, by, l, s0: L }); L += l; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { pts, seg, L, box: [x0, y0, x1, y1] }; }
  function near(Ln, x, y) { let best = null; for (const g of Ln.seg) { const dx = g.bx - g.ax, dy = g.by - g.ay, t = clamp(((x - g.ax) * dx + (y - g.ay) * dy) / (g.l * g.l), 0, 1), qx = g.ax + dx * t, qy = g.ay + dy * t, d = Math.hypot(x - qx, y - qy);
      if (!best || d < best.d) best = { d, qx, qy, nx: -dy / g.l, ny: dx / g.l, side: (dx * (y - g.ay) - dy * (x - g.ax)) >= 0 ? 1 : -1, u: (g.s0 + g.l * t) / Ln.L, t, g }; } return best; }
  const out = (Ln, x, y, m) => x < Ln.box[0] - m || x > Ln.box[2] + m || y < Ln.box[1] - m || y > Ln.box[3] + m;
  // the thin-plate spline through the anchors (km for the sums; a little smoothing so close anchors do not ring)
  function tps(A) { const n = A.length, N = n + 3, M = []; const phi = (r) => r < 1e-9 ? 0 : r * r * Math.log(r), P = A.map(([x, y]) => [x / 1000, y / 1000]);
    for (let i = 0; i < N; i++) M.push(new Float64Array(N + 1));
    for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] = phi(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])) + (i === j ? 0.004 : 0); M[i][n] = 1; M[i][n + 1] = P[i][0]; M[i][n + 2] = P[i][1]; M[n][i] = 1; M[n + 1][i] = P[i][0]; M[n + 2][i] = P[i][1]; M[i][N] = A[i][2]; }
    for (let c = 0; c < N; c++) { let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-12;
      for (let r = 0; r < N; r++) if (r !== c) { const f = M[r][c] / d; if (f) for (let k = c; k <= N; k++) M[r][k] -= f * M[c][k]; } }
    const w = M.map((row, i) => row[N] / (row[i] || 1e-12));
    return (x, y) => { x /= 1000; y /= 1000; let s = w[n] + w[n + 1] * x + w[n + 2] * y; for (let i = 0; i < n; i++) s += w[i] * phi(Math.hypot(x - P[i][0], y - P[i][1])); return s; }; }

  // compile a zone's design into its height and water functions
  function compile(Z) {
    const byN = new Map((Z.places || []).map((p) => [String(p.n), p]));
    const pt = (q) => typeof q === 'string' && q[0] === '@' ? byN.get(q.slice(1)).at.slice() : q;
    const pts = (a) => a.map(pt);
    const anchors = Z.base.map((a) => typeof a[0] === 'string' ? [...pt(a[0]), a[1]] : a);
    const base = tps(anchors), N = Z.noise || { a: 2, s: 300, f: 0.5 }, seed = (Z.seed || 7);
    const derived = [];      // the fen's ways are banks above its water; its listeners' and punt ways are channels in it
    for (const r of Z.routes || []) { const b = (Z.wayBank || {})[r.k], c = (Z.wayWater || {})[r.k];
      if (b) derived.push({ t: 'bank', pts: r.pts, top: b[0], w: b[1], s: 0.7, why: 'a ' + r.k + ' on a raised bank above the standing water' });
      if (b && b[2]) for (const sd of [-1, 1]) { const P = r.pts.map((p, i) => { const a = r.pts[Math.max(0, i - 1)], c = r.pts[Math.min(r.pts.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [p[0] - (c[1] - a[1]) / l * sd * (b[1] / 2 + b[2]), p[1] + (c[0] - a[0]) / l * sd * (b[1] / 2 + b[2])]; });
        derived.push({ t: 'river', pts: P, w: b[3] || 6, d: 1.2, side: 0.5, fb: 0, v: 12, wander: 0, wet: (Z.fen || 0) + 1.6, why: 'the borrow dyke the bank was dug from' }); }
      if (c) derived.push({ t: 'river', pts: r.pts, w: c[0], d: c[1], side: 0.4, fb: 0, v: 30, wander: 0, wet: (Z.fen || 0) + 1.0, why: 'a punt way kept open through the reed' }); }
    const wander = (P, amp, wl, s) => { if (!amp) return P; const out = []; let L = 0, T = 0; for (let i = 1; i < P.length; i++) T += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay) || 1e-6, n = Math.max(1, Math.ceil(l / (wl / 4))), nx = -(by - ay) / l, ny = (bx - ax) / l;
        for (let k = 0; k < n; k++) { const t = k / n, d = L + l * t, e = Math.min(1, d / wl, (T - d) / wl); out.push([ax + (bx - ax) * t + nx * amp * vn(d / wl, s, seed + 70) * e, ay + (by - ay) * t + ny * amp * vn(d / wl, s, seed + 70) * e]); } L += l; }
      out.push(P[P.length - 1].slice()); return out; };
    const F = (Z.forms || []).concat(derived).map((f, i) => { const g = Object.assign({ i }, f, f.at ? { at: pt(f.at) } : {}); if (f.pts) { let P = pts(f.pts);
        const amp = f.wander !== undefined ? f.wander : f.t === 'river' ? (f.fb === 0 && f.v <= 40 ? 0 : Math.min(40, f.w * 1.5 + 10)) : f.t === 'cliff' ? f.band * 0.35 : f.t === 'ridge' ? f.w * 0.18 : 0;
        P = wander(P, amp, f.t === 'river' ? Math.max(60, f.w * 8) : 140, i * 1.7); g.pts = P; g.Ln = line(P); } return g; });
    const add = F.filter((f) => ['hill', 'ridge', 'grid', 'dunes'].includes(f.t)), cliffs = F.filter((f) => f.t === 'cliff'), shape = F.filter((f) => f.t === 'terraces' || f.t === 'pit'),
      rivers = F.filter((f) => f.t === 'river'), lakes = F.filter((f) => f.t === 'lake'), banks = F.filter((f) => f.t === 'bank');
    const still = Z.sea !== undefined && Z.sea !== null ? Z.sea : (Z.fen !== undefined && Z.fen !== null ? Z.fen : null);
    // the land's swells: noise warped by noise so no swell is round, a middle scale for knolls and banks, a fine scale
    // for the ground underfoot, and for mountain zones a ridged layer (sharp crests, soft hollows)
    function swell(x, y) { const wx = x + N.s * 0.45 * fbm(x / N.s / 1.7, y / N.s / 1.7, seed + 91), wy = y + N.s * 0.45 * fbm(x / N.s / 1.7 + 7.3, y / N.s / 1.7 - 3.1, seed + 92);
      let n = N.a * fbm(wx / N.s, wy / N.s, seed) + (N.m === undefined ? N.a * 0.35 : N.m) * fbm(wx / (N.s * 0.28), wy / (N.s * 0.28), seed + 3) + (N.f || 0) * vn(x / 38, y / 38, seed + 5) + (N.f || 0) * 0.5 * vn(x / 13, y / 13, seed + 6);
      if (N.r) { const rs = N.rs || N.s * 2.2; let r = 0, a = 1, fq = 1, wsum = 0, prev = 1; for (let k = 0; k < 4; k++) { const v = 1 - Math.abs(vn(wx / rs * fq, wy / rs * fq, seed + 40 + k)), vv = v * v * (k ? prev : 1); r += a * vv; wsum += a; prev = Math.min(1, vv * 1.6); a *= 0.42; fq *= 2.05; } n += N.r * (r / wsum - 0.35); }
      return n; }
    function A(x, y) { let h = base(x, y) + swell(x, y);
      for (const f of add) {
        if (f.t === 'hill') { const rough = f.rough === undefined ? 0.3 : f.rough, dx = x - f.at[0], dy = y - f.at[1], r = f.r * (1 + rough * fbm(x / f.r * 1.6, y / f.r * 1.6, seed + f.i)), d = Math.hypot(dx / (f.sx || 1), dy / (f.sy || 1)) / r; if (d >= 1) continue;
          const sm = 0.5 + 0.5 * Math.cos(Math.PI * Math.pow(d, 1.25)), cr = 1 - sstep(0.62, 0.86, d) * 0.92 - sstep(0.86, 1, d) * 0.08, p = f.crag ? lerp(sm, cr, f.crag) : sm;
          h += f.h * (f.flat ? Math.min(1, p / (1 - f.flat)) : p) * (1 + 0.22 * rough * fbm(x / (f.r * 0.35), y / (f.r * 0.35), seed + 50 + f.i)); }
        else if (f.t === 'ridge') { if (out(f.Ln, x, y, f.w)) continue; const q = near(f.Ln, x, y), d = q.d / (f.w / 2); if (d >= 1) continue; const tp = f.blunt ? 1 : sstep(0, 0.12, q.u) * sstep(1, 0.88, q.u);
          const sm = 0.5 + 0.5 * Math.cos(Math.PI * d), cr = 1 - sstep(0.55, 0.85, d), p = f.crag ? lerp(sm, cr, f.crag) : sm; h += (typeof f.h === 'number' ? f.h : lerp(f.h[0], f.h[1], q.u)) * p * tp; }
        else if (f.t === 'grid') { const dx = x - f.at[0], dy = y - f.at[1], dd = Math.hypot(dx, dy); if (dd > f.r) continue; const c = Math.cos(f.ang || 0), s = Math.sin(f.ang || 0), u = dx * c + dy * s, v = -dx * s + dy * c;
          const du = Math.abs(((u % f.sp) + f.sp) % f.sp - f.sp / 2), dv = Math.abs(((v % f.sp) + f.sp) % f.sp - f.sp / 2), e = Math.max(sstep(f.sp / 2 - f.w, f.sp / 2, du), sstep(f.sp / 2 - f.w, f.sp / 2, dv)); h += f.h * e * (1 - sstep(f.r * 0.8, f.r, dd)); }
        else if (f.t === 'dunes') { const dx = x - f.at[0], dy = y - f.at[1], dd = Math.hypot(dx, dy); if (dd > f.r) continue; const c = Math.cos(f.ang || 0), s = Math.sin(f.ang || 0), u = dx * c + dy * s, v = -dx * s + dy * c;
          const ph = u / f.wl + 0.35 * vn(v / f.wl / 3, u / f.wl / 3, seed + 31), w = ph - Math.floor(ph), crest = w < 0.7 ? w / 0.7 : (1 - w) / 0.3; h += f.a * (crest * crest - 0.4) * (1 - sstep(f.r * 0.7, f.r, dd)); } }
      return h; }
    function B(x, y) { let h = A(x, y);
      for (const f of cliffs) { if (out(f.Ln, x, y, f.band)) continue; const q = near(f.Ln, x, y); if (q.d >= f.band) continue; const sd = q.d * q.side, nx = q.nx, ny = q.ny;
        const lo = A(q.qx - nx * f.band, q.qy - ny * f.band), hi = A(q.qx + nx * f.band, q.qy + ny * f.band), t = (sd + f.band) / (2 * f.band), face = f.face || 0.2;
        let p = sstep(0.5 - face / 2, 0.5 + face / 2, t); p = p * 0.86 + t * 0.14;      // a sheer face, with scree below it and a lip above
        const ef = f.open ? 1 : sstep(0, 0.1, q.u) * sstep(1, 0.9, q.u); h = lerp(h, lerp(lo, hi, lerp(t, p, ef)), 1 - sstep(0.85, 1, Math.abs(sd) / f.band)); }
      return h; }
    function C(x, y) { let h = B(x, y);
      for (const f of shape) { const dx = x - f.at[0], dy = y - f.at[1], d = Math.hypot(dx, dy); if (d >= f.r) continue;
        if (f.t === 'terraces') { const fade = 1 - sstep(f.r * 0.75, f.r, d), q = (h - (f.off || 0)) / f.step, fl = Math.floor(q), st = (fl + sstep(1 - (f.wall || 0.25), 1, q - fl)) * f.step + (f.off || 0); h = lerp(h, st, fade); }
        else { if (f.floor === undefined) f.floor = B(f.at[0], f.at[1]) - f.d; const k = d / f.r, wall = f.benches ? Math.floor(sstep(f.inner || 0.35, 1, k) * f.benches) / f.benches : sstep(f.inner || 0.35, 1, k); h = Math.min(h, f.floor + (h - f.floor + 0.5) * wall + (f.benches ? 0 : 0)); } }
      return h; }
    // D: every place stands on its own level ground, sized by its kind, unless it is in water, a view or a hunting ground
    const PAD = { 'Great complex': 70, 'Atlas place': 26, 'Place': 16, 'Threshold': 9, 'Wayside': 5 };
    const pads = [];
    for (const p of Z.places || []) { const r = PAD[p.kind] || 0; if (!r || /\bseen\b|first sight|far off|far below|\bview\b|seen from|steaming far|glow over|lights? on it|over the roofs|shows over|in a line/i.test(p.name) || (Z.nopad || []).includes(p.n)) continue;
      const hy = C(p.at[0], p.at[1]); if (still !== null && hy < still + 0.25 && !(Z.padwet || []).includes(p.n)) continue; pads.push({ x: p.at[0], y: p.at[1], r: r * (Z.padk || 1), h: hy }); }
    // pins: where a walked seam meets the next zone, the ground there is held to the height both sides share
    for (const [q, hh, r] of Z.pins || []) { const [x, y] = pt(q); pads.push({ x, y, r: r || 30, h: hh, pin: true }); }
    function D(x, y) { let h = C(x, y); for (const p of pads) { const d = Math.hypot(x - p.x, y - p.y); if (d < p.r * 1.9) h = lerp(p.h, h, sstep(p.r, p.r * 1.9, d)); } return h; }
    // E: rivers. The surface at each sample is the ground there less a freeboard, never higher than upstream; the
    // channel is cut below it and the valley's sides rise from its banks at the river's own slope
    for (const f of rivers) { const S = [], fb = f.fb === undefined ? 1.2 : f.fb, cut = f.cut !== undefined ? f.cut : fb === 0 ? 0 : Math.min(Z.cut === undefined ? 14 : Z.cut, f.dry ? 4 : f.side <= 0.1 ? 2 : 3 + f.Ln.L / 160); let s = 1e9;
      for (let k = 0; k < f.Ln.seg.length; k++) { const g = f.Ln.seg[k], n = Math.max(1, Math.ceil(g.l / 6)); for (let i = 0; i < n || (k === f.Ln.seg.length - 1 && i === n); i++) { const t = i / n, x = g.ax + (g.bx - g.ax) * t, y = g.ay + (g.by - g.ay) * t;
        const raw = D(x, y), u = (g.s0 + g.l * t) / f.Ln.L; s = Math.min(s, raw - fb - cut * Math.sqrt(u)); s = Math.max(s, still !== null ? still : 0.5); if (f.mouth !== undefined && (k === f.Ln.seg.length - 1 && i === n)) s = Math.min(s, f.mouth); S.push({ x, y, s, u: (g.s0 + g.l * t) / f.Ln.L }); } }
      f.S = S; f.top = S[0].s; f.foot = S[S.length - 1].s; }
    function nearS(f, q, x, y) { const S = f.S; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m].u < q.u) a = m; else b = m; }
      if (x === undefined || q.d < f.w) { const t = S[b].u > S[a].u ? clamp((q.u - S[a].u) / (S[b].u - S[a].u), 0, 1) : 0; return { s: S[a].s + (S[b].s - S[a].s) * t }; }
      // away from the channel, the valley side takes the river's height from a stretch of it, not one point, so the
      // nearest point of a winding river jumping from bend to bend does not step the slope
      const sg = Math.max(30, q.d * 0.6), k0 = Math.max(0, a - 60), k1 = Math.min(S.length - 1, a + 60); let sw = 0, ss = 0;
      for (let k = k0; k <= k1; k += 2) { const d2 = (S[k].x - x) ** 2 + (S[k].y - y) ** 2, w = Math.exp(-d2 / (2 * sg * sg)) + 1e-12; sw += w; ss += w * S[k].s; } return { s: ss / sw }; }
    function E(x, y, info) { let h = D(x, y);
      for (const f of rivers) { const reach = f.w / 2 + (f.v || 320); if (out(f.Ln, x, y, reach)) continue; const q = near(f.Ln, x, y); if (q.d > reach) continue; const sv = nearS(f, q, x, y).s; if (f.wet !== undefined && sv > f.wet) continue; const dryHere = f.dry || (f.fb === 0 && sv > (still !== null ? still : 0) + 1.2); const half = f.w / 2 * (1 + 0.25 * vn(q.u * f.Ln.L / 90, 3.1, seed + f.i));
        if (q.d < half) { const bed = sv - f.d * (1 - Math.pow(q.d / half, 2)); if (bed < h) { h = bed; if (info && !dryHere) info.water = sv, info.river = f; } }
        else { const side = sv + (dryHere ? f.d * 0.3 : (f.fb === undefined ? 1.2 : f.fb) * 0.6) + (q.d - half) * f.side; if (side < h) h = lerp(side, h, sstep(reach * 0.8, reach, q.d)); } }
      return h; }
    // F: lakes. With no level given, the level is the lowest point of the ground round the shore, less a little
    for (const f of lakes) { if (f.level === undefined) { let m = 1e9; for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2, R = f.r * 1.12 * (f.sx ? 1 : 1); m = Math.min(m, E(f.at[0] + Math.cos(a) * R * (f.sx || 1), f.at[1] + Math.sin(a) * R * (f.sy || 1))); } f.level = Math.round((m - (f.free || 0.3)) * 10) / 10; } }
    function inLake(f, x, y) { const dx = (x - f.at[0]) / (f.sx || 1), dy = (y - f.at[1]) / (f.sy || 1), r = f.r * (1 + (f.wobble === undefined ? 0.2 : f.wobble) * fbm(x / f.r * 1.4, y / f.r * 1.4, seed + 11 + f.i)), d = Math.hypot(dx, dy); return d < r ? (r - d) / r : -1; }
    function G(x, y, info) { let h = E(x, y, info);
      for (const f of lakes) { const k = inLake(f, x, y); if (k < 0) continue; const fl = f.level - (f.d || 3) * sstep(0, f.shelf || 0.45, k); if (fl < h) h = fl; if (info) { info.water = f.level; info.lake = f; } }
      for (const f of banks) { if (out(f.Ln, x, y, f.w + 40)) continue; const q = near(f.Ln, x, y), half = f.w / 2, top = typeof f.top === 'number' ? f.top : lerp(f.top[0], f.top[1], q.u), s = f.s || 0.6;
        if (q.d < half) { if (top > h) { h = top; if (info) info.bank = f; } } else { const b = top - (q.d - half) * s; if (b > h) h = b; } }
      for (const p of pads) if (p.pin) { const d = Math.hypot(x - p.x, y - p.y); if (d < p.r * 2) { h = lerp(p.h, h, sstep(p.r, p.r * 2, d)); if (info && d < p.r) info.water = undefined; } }
      return h; }
    function height(x, y) { return G(x, y, null); }
    function water(x, y) { const info = {}; const h = G(x, y, info); if (info.bank) return null; if (info.water !== undefined && info.water > h) return info.water; if (still !== null && h < still) return still; return null; }
    function probe(x, y) { const info = {}; const h = G(x, y, info); const w = info.bank ? null : (info.water !== undefined && info.water > h ? info.water : (still !== null && h < still ? still : null)); return { h, w, lake: info.lake, river: info.river, bank: info.bank }; }
    return { height, water, probe, rivers, lakes, pads, forms: F, still, stage: { A, B, C, D, E } };
  }
  return { compile, sstep, vn, fbm };
});
