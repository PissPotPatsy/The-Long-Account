#!/usr/bin/env node
// F5. For every room of every floor plan: where it sits, what it stands on and which rooms it opens on.
// Read from the floor plans' own data (design/floor-plans/data): a key entry's "c" lists the rooms it connects to,
// and the drawn area with the same number gives its place, shape and kind. Where a room has no "c", its nearest
// drawn neighbours on the same sheet are given and marked inferred. Output: data/ways/<zone>.json and index.json.
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), FP = path.join(R, 'design/floor-plans');
const html = fs.readFileSync(path.join(FP, 'index.html'), 'utf8');
const window = { PLANS: [] };
for (const m of html.matchAll(/<script src="(data\/[^"]+)"/g)) new Function('window', 'document', fs.readFileSync(path.join(FP, m[1]), 'utf8'))(window, {});
const sheets = {}, zoneOfPlan = {}, index = {};
for (const f of fs.readdirSync(path.join(R, 'data/areas')).filter(f => /^z.*\.json$/.test(f)))
  for (const s of JSON.parse(fs.readFileSync(path.join(R, 'data/areas', f))).sheets) { sheets[s.id] = s; index[s.id] = s.zone; if (s.plan) zoneOfPlan[s.plan] = s.zone; }
const centre = a => a.c ? [a.c[0], a.c[1]] : a.r ? [a.r[0] + a.r[2] / 2, a.r[1] + a.r[3] / 2] : a.p ? [a.p.reduce((n, q) => n + q[0], 0) / a.p.length, a.p.reduce((n, q) => n + q[1], 0) / a.p.length] : null;
const span = a => a.c ? [a.c[2] * 2, a.c[2] * 2] : a.r ? [a.r[2], a.r[3]] : a.p ? [Math.max(...a.p.map(q => q[0])) - Math.min(...a.p.map(q => q[0])), Math.max(...a.p.map(q => q[1])) - Math.min(...a.p.map(q => q[1]))] : [0, 0];
const out = {}; const counts = { rooms: 0, withWays: 0, inferred: 0, noPlace: 0, plans: 0 };
for (const p of window.PLANS) {
  const zone = zoneOfPlan[p.id]; if (!zone || !p.key) continue; counts.plans++;
  const drawn = {};
  (p.levels || []).forEach((lv, li) => { for (const a of lv.areas || []) if (a.z != null && !drawn[a.z] && centre(a)) drawn[a.z] = { lv: li, at: centre(a), span: span(a), kind: a.k, ground: lv.ground, unit: lv.gridStep || 1, sheet: lv.name }; });
  const ids = new Set(p.key.map(k => String(k.z)));
  for (const k of p.key) {
    const id = `${p.id}-${k.z}`; if (!sheets[id]) continue;
    const d = drawn[k.z]; counts.rooms++;
    let to = String(k.c || '').split(/[,;]| and /).map(x => x.trim().replace(/^to /, '')).filter(x => ids.has(x) && x !== String(k.z));
    let inferred = false;
    if (!to.length && d) {       // nearest two drawn rooms on the same sheet
      to = Object.entries(drawn).filter(([z, o]) => z !== String(k.z) && o.lv === d.lv && ids.has(z)).map(([z, o]) => [z, Math.hypot(o.at[0] - d.at[0], o.at[1] - d.at[1])]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]);
      inferred = to.length > 0; if (inferred) counts.inferred++;
    }
    if (!d) counts.noPlace++;
    if (to.length) counts.withWays++;
    const ways = to.filter(z => sheets[`${p.id}-${z}`]).map(z => { const o = drawn[z]; let side = null; if (d && o) { const dx = o.at[0] - d.at[0], dy = o.at[1] - d.at[1]; side = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); } return { to: `${p.id}-${z}`, name: sheets[`${p.id}-${z}`].name, side, other_sheet: !!(d && o && o.lv !== d.lv) }; });
    (out[zone] = out[zone] || {})[id] = { plan: p.id, kind: d ? d.kind : null, ground: d ? d.ground : null, sheet: d ? d.sheet : null, at: d ? d.at.map(v => Math.round(v * 10) / 10) : null, span: d ? d.span.map(v => Math.round(v * 10) / 10) : null, ways, inferred };
  }
}
// the zone places: each one's nearest neighbours on its zone sheet (inferred from where they are drawn), and the
// way in to its own plan, from the floor plans' own map of zone places to plans (ZM in data/detail.js)
const ZM = JSON.parse(/const ZM = (\{.*?\});/s.exec(fs.readFileSync(path.join(FP, 'data/detail.js'), 'utf8'))[1]);
const places = {}, outOf = {}; counts.places = 0; counts.into = 0;
const byZone = {}; for (const s of Object.values(sheets)) if (s.cell && !s.plan) (byZone[s.zone] = byZone[s.zone] || []).push(s);
for (const [zone, list] of Object.entries(byZone)) for (const s of list) {
  const near = list.filter(o => o !== s).map(o => [o, Math.hypot(o.cell[0] - s.cell[0], o.cell[1] - s.cell[1])]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const ways = near.map(([o, d]) => { const dx = o.cell[0] - s.cell[0], dy = o.cell[1] - s.cell[1]; return { to: o.id, name: o.name, side: Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'), cells: Math.round(d) }; });
  const zm = ZM[`${zone}:${s.n}`]; let into = null;
  if (zm) { const first = zm.key && sheets[`${zm.plan}-${zm.key}`] ? `${zm.plan}-${zm.key}` : Object.keys(sheets).find(id => sheets[id].plan === zm.plan); if (first) { into = { to: first, name: sheets[first].name, plan: zm.plan }; counts.into++; if (!outOf[zm.plan]) outOf[zm.plan] = { to: s.id, name: s.name }; } }
  (places[zone] = places[zone] || {})[s.id] = { kind: s.kind, cell: s.cell, ways, into, inferred: true }; counts.places++;
}
for (const rooms of Object.values(out)) for (const r of Object.values(rooms)) if (outOf[r.plan]) r.out = outOf[r.plan];
fs.mkdirSync(path.join(R, 'data/ways'), { recursive: true });
for (const z of Object.keys(places)) if (!out[z]) out[z] = {};
for (const [z, rooms] of Object.entries(out)) fs.writeFileSync(path.join(R, 'data/ways', z + '.json'), JSON.stringify({ made: 'tools/gen_ways.js', zone: z, rooms, places: places[z] || {} }));
fs.writeFileSync(path.join(R, 'data/ways/index.json'), JSON.stringify(index));
fs.writeFileSync(path.join(R, 'data/ways/README.md'), `# Ways\n\nBuilt by \`tools/gen_ways.js\` from the floor plans' data. For each room: the kind of ground it is drawn on, where it sits on its sheet, and the rooms it opens on. A way is the floor plan's own where the key entry lists its connections; where it lists none, the two nearest drawn rooms on the same sheet are given and the room is marked \`inferred\`. The side (north, east, south, west) is worked out from where the two rooms are drawn. \`index.json\` gives the zone of every place and room id.\n\nEach zone place also has its four nearest places on the zone sheet (inferred from where they are drawn) and, where the floor plans map it to a plan, the way in; each room of that plan has the way back out.\n\nCounts: ${counts.places} zone places (${counts.into} with a way in to a plan), ${counts.plans} plans, ${counts.rooms} rooms, ${counts.withWays} with ways (${counts.inferred} inferred), ${counts.noPlace} not drawn as a numbered area.\n`);
console.log('ways', JSON.stringify(counts), 'ids', Object.keys(index).length);
