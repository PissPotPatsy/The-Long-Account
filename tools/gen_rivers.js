// Builds data/rivers/catalogue.json and data/rivers/lore.json: the relief's rivers in the hill countries (Z2, Z1), and every place a
// way crosses one, with what the game draws there (a bridge for a road, a stake-marked ford for a track) or why it draws nothing
// (inside a land whose own plan draws its water, or the dam's). Run: node tools/gen_rivers.js. Sitting 127.
const fs = require('fs'), path = require('path'), RELIEF = require('../game/js/relief.js');
const ROOT = path.join(__dirname, '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
const LORE = walk(path.join(ROOT, 'lore')).map((f) => ({ f: path.relative(ROOT, f), lines: fs.readFileSync(f, 'utf8').split('\n') }));
const trim = (s) => String(s).trim().replace(/\s+/g, ' ').replace(/\*\*/g, '').slice(0, 220);
const find = (rx, n = 4) => { const out = []; for (const { f, lines } of LORE) lines.forEach((l, i) => { if (out.length < n && rx.test(l)) out.push({ file: f, line: i + 1, text: trim(l) }); }); return out; };
const MARGIN = 30, WIDE = { 'bent-span': 90, 'hollowmere-dam': 90 };      /* a land's own plan draws its ground for 30 m round it (region.js, its patches); the Bent Span's gorge and the dam's valley are kept clear 90 m round, so their beats stand where they stood */
// shortfall 6 (sitting 142, O59): the three crossings kept as they stood, decided under the lore. The quarry-troll ground's track gets its
// ford, with the ground opened 10 m round the crossing only (clear), so the troll's ground keeps its own; the Last Coach's road runs in
// its rock cutting, so the water goes under it unseen; the Greymaw's spillway stays dry, as its sheet has it ("a dry stone channel").
const DECIDED = { 'z2:r3:the dam\'s water': { draws: 'nothing new', ruled: 'sitting 142: kept as it stands; the road runs in the Last Coach\'s rock cutting here (z2-31, "a coach on its side in a cutting"), so the water goes under it unseen; a bridge was tried and read as two walls along the road with the water cut off by the cutting\'s rock' },
  'z1:r10:the fold beck': { draws: 'ford', clear: 10, ruled: 'sitting 142: the track goes through the beck as the other tracks do, 34 m from the troll\'s ground; the ground is opened only 10 m round the crossing' },
  'z2:r13:the dam\'s water': { draws: 'nothing new', ruled: 'sitting 142: kept dry; the spillway is "a dry stone channel" on its sheet (z2-29), so the water sinks before it and the track crosses dry stone' } };
const zones = {}, rows = [];
for (const z of ['z2', 'z1']) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/relief', z + '.json'), 'utf8')), C = RELIEF.compile(Object.assign({ id: z, places: d.places, routes: d.routes }, d.design));
  const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/regions', z + '.json'), 'utf8')), segs = [];
  for (const r of R.routes) if (r.kind !== 'listen') for (let i = 1; i < r.pts.length; i++) segs.push({ a: r.pts[i - 1], b: r.pts[i], kind: r.kind, route: r.id });
  const inLand = (x, y) => (R.lands || []).find((L) => { const [[x0, z0], [x1, z1]] = L.bounds, MARGIN = WIDE[L.plan] || 30; return x > L.at[0] + x0 - MARGIN && x < L.at[0] + x1 + MARGIN && y > L.at[1] + z0 - MARGIN && y < L.at[1] + z1 + MARGIN; });
  const keepOf = (x, y) => { for (const p of R.places) { const r = /^(Wayside|Place)$/.test(p.kind) ? 30 : 55, d = Math.hypot(p.at[0] - x, p.at[1] - y); if (d < r) return { p, d }; } return null; };      /* the game's keep (region.js): full only past 30 m of a wayside or place, 55 m of any other */
  const G = z === 'z2' ? (() => { const a = R.places.find((p) => p.id === 'z2-10'), b = R.places.find((p) => p.id === 'z2-15'), near = (q, p) => Math.hypot(q[0] - p.at[0], q[1] - p.at[1]) < 1.5; return R.routes.find((r) => r.kind !== 'listen' && r.pts.length <= 4 && near(r.pts[0], a) && near(r.pts[r.pts.length - 1], b)); })() : null;
  const galD = (x, y) => { if (!G) return 1e9; let b = 1e9; for (let i = 1; i < G.pts.length; i++) { const [ax, az] = G.pts[i - 1], [bx, bz] = G.pts[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(x - ax - t * dx, y - az - t * dz)); } return b; };
  const rivers = C.rivers.filter((f) => !f.dry).map((f) => ({ name: f.name, width_m: f.w, depth_m: f.d, from: f.pts[0].map(Math.round), to: f.pts[f.pts.length - 1].map(Math.round), source: 'data/relief/' + z + '.json (the lie of the land, sitting 101: new)' }));
  const crossings = [];
  for (const f of C.rivers) { if (f.dry) continue; const P = f.pts; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; for (const s of segs) { const c = s.a, e = s.b, d1 = (b[0] - a[0]) * (e[1] - c[1]) - (b[1] - a[1]) * (e[0] - c[0]); if (!d1) continue;
    const t = ((c[0] - a[0]) * (e[1] - c[1]) - (c[1] - a[1]) * (e[0] - c[0])) / d1, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / d1; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
    const at = [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t)], L = inLand(...at), near = R.places.filter((p) => Math.hypot(p.at[0] - at[0], p.at[1] - at[1]) < 60).map((p) => p.name).slice(0, 2);
    const row = { zone: z, river: f.name, way: s.route, way_kind: s.kind, at, near };
    const kp = keepOf(...at);
    if (!L && kp) Object.assign(row, { draws: 'nothing new', why: `${Math.round(kp.d)} m from ${kp.p.name} (${kp.p.kind}), whose ground is kept as it stands` });
    else if (!L && galD(...at) < 45) Object.assign(row, { draws: 'nothing new', why: 'beside the Roofed Mile, whose walls and roof are kept as they stand' });
    else if (L) Object.assign(row, { draws: 'nothing new', why: WIDE[L.plan] ? `within ${WIDE[L.plan]} m of ${L.name}, whose own plan draws its water; kept as it stands` : `inside ${L.name}'s own plan, which draws its own ground and water` });
    else Object.assign(row, { draws: s.kind === 'road' ? 'bridge' : 'ford', name: s.kind === 'road' ? `the ${f.name.replace(/^the /, '')} bridge` : `the ${f.name.replace(/^the /, '')} ford on the ${s.route === 'r0' ? 'road' : 'track'}`, look: s.kind === 'road' ? 'one low stone arch, parapets the road\'s width, the road kept at its own height over it' : 'the track goes through the water over flat stones, five stepping stones beside it, four leaning stakes marking it', status: 'new' });
    const dc = DECIDED[`${z}:${s.route}:${f.name}`]; if (dc) { Object.assign(row, { ruled: dc.ruled }); if (dc.draws !== 'nothing new') { delete row.why; Object.assign(row, { draws: dc.draws, clear: dc.clear, name: dc.draws === 'bridge' ? `the ${f.name.replace(/^the /, '')} bridge` : `the ${f.name.replace(/^the /, '')} ford on the track`, look: dc.draws === 'bridge' ? 'one low stone arch, parapets the road\'s width, the road kept at its own height over it' : 'the track goes through the water over flat stones, five stepping stones beside it, four leaning stakes marking it', status: 'new' }); } }
    crossings.push(row); rows.push(row); } } }
  zones[z] = { rivers, crossings };
}
const lore = { made: 'tools/gen_rivers.js', status: 'The words here are the lore\'s own, found by search. Neither Z2 nor Z1 names a ford, bridge, culvert or span on any of these crossings; the only named span is the Bent Span (atlas), whose land plan draws its own gorge and bridge and is not touched.',
  bent_span: find(/Bent Span/i, 4), stake_ford: find(/stake-marked ford/i, 2), fords: find(/\bford\b/i, 6), bridges: find(/\bbridges?\b/i, 6) };
fs.mkdirSync(path.join(ROOT, 'data/rivers'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data/rivers/lore.json'), JSON.stringify(lore, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, 'data/rivers/catalogue.json'), JSON.stringify({ made: 'tools/gen_rivers.js', status: 'All new and unruled: every river\'s width, depth, level and bank, every bridge and ford and its look. The rivers\' lines are the relief\'s (new, sitting 101).', zones }, null, 1) + '\n');
const drawn = rows.filter((r) => r.draws !== 'nothing new');
console.log('crossings', rows.length, '| bridges', drawn.filter((r) => r.draws === 'bridge').length, '| fords', drawn.filter((r) => r.draws === 'ford').length, '| kept as they stand', rows.length - drawn.length);
for (const r of rows) console.log(' ', r.zone, r.river, r.way, r.at.join(','), '→', r.draws, r.why || '', r.near.join('; '));
