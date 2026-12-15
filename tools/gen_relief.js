#!/usr/bin/env node
// The lie of the land: every zone's ground, water and the height of every place, from the design in tools/relief_spec.js,
// computed by game/js/relief.js (the same function the game can call). Writes data/relief/<zone>.json and
// data/relief/README.md. With --grids <dir>, also writes each zone's height and water on a grid for the pictures
// (tools/relief_pictures.py). New, 2026-12-14, not ruled on.
//   node tools/gen_relief.js [--grids /tmp/relief] [z1 z2 ...]
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), FP = path.join(R, 'design/floor-plans'), U = 16;
const RELIEF = require(path.join(R, 'game/js/relief.js')), SPEC = require('./relief_spec.js');
const args = process.argv.slice(2), gi = args.indexOf('--grids'), GRIDS = gi >= 0 ? args.splice(gi, 2)[1] : null, only = args.length ? args : Object.keys(SPEC);
const window = { PLANS: [] };
for (const m of fs.readFileSync(path.join(FP, 'index.html'), 'utf8').matchAll(/<script src="(data\/[^"]+)"/g)) new Function('window', 'document', fs.readFileSync(path.join(FP, m[1]), 'utf8'))(window, {});
const r1 = (v) => Math.round(v * 10) / 10;
const ORDER = Object.keys(SPEC);

function zoneData(z) {
  const plan = window.PLANS.find((p) => p.id === 'zone-' + z), lv = plan.levels[0];
  const sheets = JSON.parse(fs.readFileSync(path.join(R, 'data/areas', z + '.json'))).sheets;
  const places = sheets.map((s) => ({ id: s.id, n: s.n, name: s.name, kind: s.kind, at: s.cell }));
  const routes = lv.routes.map((r) => ({ k: r.k, pts: r.pts.map((p) => [r1(p[0] * U), r1(p[1] * U)]) }));
  let W = lv.w * U, H = lv.h * U; for (const p of places) { W = Math.max(W, p.at[0] + 10); H = Math.max(H, p.at[1] + 10); }
  for (const r of routes) for (const [x, y] of r.pts) { W = Math.max(W, x); H = Math.max(H, y); }
  const snap = (v) => [384, 768, 1152, 1536, 1920, 2304, 2688, 3072].find((s) => s >= v - 16) || Math.ceil(v);
  return { plan, name: plan.name, places, routes, W: snap(W), H: snap(H) };
}

// which form a point stands on, for the "why" of a place's height
function standing(Z, C, x, y, pr) {
  const near = (f) => { let b = 1e9; for (let i = 1; i < f.pts.length; i++) { const [ax, ay] = f.pts[i - 1], [bx, by] = f.pts[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)); b = Math.min(b, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return b; };
  const hits = [];
  for (const f of C.forms) { if (!f.name) continue; let on = false, pri = 9;
    if (f.t === 'bank') { on = near(f) < f.w / 2 + 1; pri = 0; }
    else if (f.t === 'lake') { on = pr.lake === f; pri = 1; }
    else if (f.t === 'river') { const d = near(f); on = d < f.w / 2 + 4 ? (pri = 2, true) : d < f.w / 2 + (f.v || 320) * 0.5 ? (pri = 7, true) : false; }
    else if (f.t === 'pit') { on = Math.hypot(x - f.at[0], y - f.at[1]) < f.r; pri = 3; }
    else if (f.t === 'hill') { const d = Math.hypot(x - f.at[0], y - f.at[1]) / f.r; on = d < 0.85; pri = f.crag ? 4 : (f.h < 0 ? 5 : 8); }
    else if (f.t === 'cliff') { on = near(f) < f.band * 0.6; pri = 4; }
    else if (f.t === 'terraces' || f.t === 'grid' || f.t === 'dunes') { on = Math.hypot(x - f.at[0], y - f.at[1]) < f.r * 0.8; pri = 6; }
    else if (f.t === 'ridge') { on = near(f) < f.w * 0.35; pri = 6; }
    if (on) hits.push({ f, pri }); }
  hits.sort((a, b) => a.pri - b.pri); return hits[0] ? hits[0].f : null;
}

const all = {};
for (const z of only) {
  const S = SPEC[z], D = zoneData(z), t0 = Date.now();
  const Z = Object.assign({ id: z, places: D.places, routes: D.routes }, S);
  const C = RELIEF.compile(Z);
  // the grid: at most 512 samples on the long side
  const step = Math.max(1, Math.max(D.W, D.H) / 512), nx = Math.round(D.W / step) + 1, ny = Math.round(D.H / step) + 1;
  const hg = new Float32Array(nx * ny), wg = new Float32Array(nx * ny);
  let lo = 1e9, hi = -1e9, sum = 0, wet = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const pr = C.probe(i * step, j * step), k = j * nx + i; hg[k] = pr.h; wg[k] = pr.w === null ? NaN : pr.w; lo = Math.min(lo, pr.h); hi = Math.max(hi, pr.h); sum += pr.h; if (pr.w !== null) wet++; }
  if (GRIDS) { fs.mkdirSync(GRIDS, { recursive: true }); fs.writeFileSync(path.join(GRIDS, z + '.h.bin'), Buffer.from(hg.buffer)); fs.writeFileSync(path.join(GRIDS, z + '.w.bin'), Buffer.from(wg.buffer)); }
  const places = D.places.map((p) => { const pr = C.probe(p.at[0], p.at[1]), f = standing(Z, C, p.at[0], p.at[1], pr), pad = C.pads.find((q) => q.x === p.at[0] && q.y === p.at[1]);
    const o = { id: p.id, n: p.n, name: p.name, kind: p.kind, at: p.at, h: r1(pr.h) };
    if (pr.w !== null) { o.water = r1(pr.w); o.depth = r1(pr.w - pr.h); }
    if (f) { o.on = f.name; o.why = f.why; }
    if (pad) o.level = Math.round(pad.r * 2) + ' m of level ground';
    return o; });
  const lakes = C.lakes.map((f) => ({ name: f.name, at: f.at.map(Math.round), level: r1(f.level), why: f.why }));
  const rivers = C.rivers.filter((f) => f.name).map((f) => ({ name: f.name, dry: !!f.dry, from: r1(f.top), to: r1(f.foot), length: Math.round(f.Ln.L), why: f.why }));
  const out = { made: 'tools/gen_relief.js from tools/relief_spec.js; game/js/relief.js computes it', zone: z, name: D.name, what: S.what, status: 'new, 2026-12-14, not ruled on',
    frame: { w: D.W, h: D.H, units: 'metres; x east, y south, as the zone sheet\'s cells' }, sea: S.sea !== undefined ? S.sea : null, fen: S.fen !== undefined ? S.fen : null,
    range: { low: r1(lo), high: r1(hi), mean: r1(sum / (nx * ny)), wet: Math.round(wet / (nx * ny) * 100) },
    grid: GRIDS ? { step: r1(step), nx, ny } : undefined,
    design: { noise: S.noise, base: S.base, forms: S.forms, wayBank: S.wayBank, wayWater: S.wayWater }, routes: D.routes, lakes, rivers, places };
  fs.mkdirSync(path.join(R, 'data/relief'), { recursive: true });
  fs.writeFileSync(path.join(R, 'data/relief', z + '.json'), JSON.stringify(out) + '\n');
  all[z] = out;
  console.log(z.padEnd(4), D.W + 'x' + D.H, 'low', out.range.low, 'high', out.range.high, 'wet ' + out.range.wet + '%', 'lakes', lakes.map((l) => l.level).join(','), (Date.now() - t0) + ' ms');
}
if (GRIDS) fs.writeFileSync(path.join(GRIDS, 'meta.json'), JSON.stringify(Object.fromEntries(Object.entries(all).map(([z, o]) => [z, { name: o.name, frame: o.frame, grid: o.grid, sea: o.sea, fen: o.fen, range: o.range, routes: o.routes, places: o.places.map((p) => ({ n: p.n, at: p.at, h: p.h, name: p.name, kind: p.kind })), lakes: o.lakes, rivers: o.rivers }])), null, 0));

// the readable page, when every zone was made
if (only.length === ORDER.length) {
  const seam = (za, na, zb, nb, what) => { const a = all[za].places.find((p) => p.n === na), b = all[zb].places.find((p) => p.n === nb); return `| ${what} | ${za.toUpperCase()} ${na}, ${a.h} m | ${zb.toUpperCase()} ${nb}, ${b.h} m |`; };
  const L = ['# The lie of the land', '',
    'New (2026-12-14), at the owner\'s ask: "look at the entire map and every place in that map and come up with an elevation for everything ... hills, cliffs, rivers, lakes". Not ruled on.', '',
    'Every zone\'s ground, its water and the height of every one of its places. The design is `tools/relief_spec.js` (each form with its reason); `tools/gen_relief.js` computes these pages and `data/relief/<zone>.json` with `game/js/relief.js`, which the game can call for any point: `RELIEF.compile(zone).height(x, y)` and `.water(x, y)`. The pictures are made by `tools/relief_pictures.py` (with `tools/relief_view.c` for the views) and `tools/relief_profile.js` and `.py` for the walk south, and are kept in `docs/relief/`: a shaded relief map and a view from the south-west for every zone, and `walk-south.png`. All of them, with every place\'s height, are on one page: https://claude.ai/artifact/W5cKSnggPfc2wZFypzzu3X', '',
    '**Heights** are metres above the sea as the game draws them. Each zone is squeezed (`lore/atlas/10-zones.md`), so heights are set to look right at the zone\'s own scale, not copied from true miles. Where the lore gives a height it is kept (the Wrack Shore\'s cliffs, two hundred feet). Where it gives none, the height is new and says so.', '',
    '**Water** is the sea (0 m), the fen\'s standing water (1.6 m), the Drowned Measures\' basin (72.4 m), every river\'s surface (never rising on its way down) and every lake\'s level (the lowest point of the ground round it, unless a dam sets it).', '',
    '## The zones', '', '| Zone | Lowest | Highest | Water | The land |', '|---|---|---|---|---|',
    ...ORDER.map((z) => { const o = all[z]; return `| ${o.name.replace(/\|/g, '/')} | ${o.range.low} m | ${o.range.high} m | ${o.range.wet}% | ${o.what} |`; }), '',
    '## Where walked zones meet', '', 'The seams the atlas walks (`lore/atlas/10-zones.md`, "How the zones join") stand at one height on both sides.', '', '| Seam | One side | The other |', '|---|---|---|',
    seam('z1', 31, 'z2', 1, 'Coldbarrow to the Bell Road'), seam('z2', 45, 'z3', 1, 'The Bell Road\'s foot'), seam('z3', 21, 'z4', 1, 'The Corpseway'), seam('z3', 28, 'z4', 37, 'The dry ways'),
    seam('z1', 11, 'z7', 15, 'The last climb'), seam('z7', 29, 'z12', 1, 'The Marrow road'), seam('z12', 19, 'z13', 1, 'The Weald Steps'), seam('z7', 43, 'z14', 1, 'The Cold Edge'), ''];
  for (const z of ORDER) { const o = all[z];
    L.push(`## ${o.name}`, '', o.what, '', `Lowest ${o.range.low} m, highest ${o.range.high} m; ${o.range.wet}% of the zone is under water.` + (o.sea !== null ? ' The sea is at 0 m.' : '') + (o.fen !== null ? ` Standing water at ${o.fen} m.` : ''), '');
    L.push('**The land, form by form**', '', ...S_forms(SPEC[z]).map((f) => `- **${f.name}** (${f.t}): ${f.why}`), '');
    if (o.rivers.length) L.push('**Running water**', '', ...o.rivers.map((r) => `- **${r.name}**${r.dry ? ' (dry)' : ''}: ${r.length} m, its surface from ${r.from} m to ${r.to} m.`), '');
    if (o.lakes.length) L.push('**Still water**', '', ...o.lakes.map((l) => `- **${l.name}**: level ${l.level} m.`), '');
    L.push('| No. | Place | Height | Stands on |', '|---|---|---|---|', ...o.places.map((p) => `| ${p.n} | ${p.name.replace(/\|/g, '/')} | ${p.h} m${p.depth !== undefined ? `, under ${p.depth} m of water` : ''} | ${p.on || 'the zone\'s ground'}${p.level ? '; ' + p.level : ''} |`), ''); }
  L.push('## The count', '', `${ORDER.length} zones, ${ORDER.reduce((n, z) => n + all[z].places.length, 0)} places, ${ORDER.reduce((n, z) => n + SPEC[z].forms.length, 0)} forms written by hand (and the fen\'s ways), ${ORDER.reduce((n, z) => n + all[z].rivers.length, 0)} rivers, channels and coombes, ${ORDER.reduce((n, z) => n + all[z].lakes.length, 0)} lakes, meres, tarns and ponds.`, '');
  fs.writeFileSync(path.join(R, 'data/relief/README.md'), L.join('\n'));
}
function S_forms(S) { return S.forms.filter((f) => f.name); }
