// Turns docs/worldbuilding/atlas/10-zones.md (the repo's zone tables) into zone sheets for the floor plans page.
// Usage: node gen_zones.js <path to 10-zones.md>[,<tools/zones-extra.md>[,<tools/zones-more.md>[,<tools/zones-beasts.md>[,<tools/zones-people.md>]]]] [entries.json] > data/zones.js
// entries.json (optional) holds written entries for the smaller spots: { "z1": { "3": "text", ... }, ... }
const fs = require('fs');
const md = process.argv[2].split(',').map((f) => fs.readFileSync(f, 'utf8')).join('\n'); // one file, or several joined by commas (the repo's table, then tools/zones-extra.md)
const entries = process.argv[3] && fs.existsSync(process.argv[3]) ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : {};
const U = 16; // cells to a sheet unit

function cells(row) { return row.split('|').slice(1, -1).map((c) => c.trim()); }
const zones = [];
let z = null, table = null, sub = null, para = null;
md.split('\n').forEach((line) => {
  const plus = /^## (Z\w+)\+\. /.exec(line); // 'Z1+. More places' (tools/zones-more.md): rows, ways and sites added to a zone that already exists
  if (plus) { z = zones.find((q) => q.tag === plus[1]) || null; table = null; sub = null; para = null; if (!z) process.stderr.write('no zone for ' + line + '\n'); return; }
  const h = /^## (Z\w+)\. (.+)$/.exec(line);
  if (h) { z = { id: h[1].toLowerCase(), tag: h[1], name: h[2], w: 0, h: 0, places: [], ways: [], notes: {}, sites: {} }; zones.push(z); table = null; sub = null; para = null; return; }
  if (/^## /.test(line)) { z = null; return; }
  if (!z) return;
  const s3 = /^### (.+)$/.exec(line);
  if (s3) { sub = s3[1]; table = null; para = null; return; }
  const s = /^\*\*Size:\*\* (\d+) x (\d+)/.exec(line);
  if (s) { z.w = +s[1]; z.h = +s[2]; }
  if (!sub) { // the intro paragraphs: **What it stands for.** text...
    const p = /^\*\*([^*]+?)[.:]\*\*\s*(.*)$/.exec(line);
    if (p) { para = p[1]; z.notes[para] = p[2]; return; }
    if (para && line.trim() && !line.startsWith('|')) { z.notes[para] += ' ' + line.trim(); return; }
    if (!line.trim()) para = null;
  }
  if (sub && /^New small sites/.test(sub)) {
    const b = /^- \*\*(.+?)\*\* \((\d+)\)\.\s*(.*)$/.exec(line);
    if (b) { para = b[2]; z.sites[para] = b[3]; return; }
    if (para && /^\s+\S/.test(line)) { z.sites[para] += ' ' + line.trim(); return; }
  }
  if (!line.startsWith('|')) { table = null; return; }
  const c = cells(line);
  if (c[0] === '#' && c[2] === 'x, y') { table = 'places'; return; }
  if (c[0] === 'Way' && c[2] === 'Points') { table = 'ways'; return; }
  if (/^-+$/.test(c[0].replace(/:/g, ''))) return;
  if (table === 'places') {
    const xy = c[2].split(',').map(Number);
    z.places.push({ n: c[0], name: c[1].replace(/[*`]/g, '').replace(/ \[PROPOSED\]/, ''), x: xy[0], y: xy[1], kind: c[3] });
  } else if (table === 'ways') {
    z.ways.push({ name: c[0], kind: c[1], pts: c[2].split(/\s+/).map((p) => p.split(',').map(Number)) });
  }
});

const clean = (t) => t.replace(/\*Why:\*.*$/, '').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();
const KIND = { complex: 'Great complex, at true size behind its gate', atlas: 'Atlas place', new: 'New small site', gate: 'Threshold', hunt: 'Hunting ground', way: 'Wayside' };
const out = [];
zones.filter((q) => q.places.length).forEach((q) => {
  const split = q.w > 1800 ? 2 : 1;
  const sw = q.w / split;
  const levels = [];
  for (let i = 0; i < split; i++) {
    const x0 = i * sw, x1 = x0 + sw;
    const f = (p) => [+((p[0] - x0) / U).toFixed(2), +(p[1] / U).toFixed(2)];
    const inside = q.places.filter((p) => p.x >= x0 && (p.x < x1 || (i === split - 1 && p.x <= x1)));
    levels.push({
      name: 'Sheet ' + (i + 1) + ' · ' + q.name + (split > 1 ? (i ? ', east half' : ', west half') : ''),
      note: '1 square = 384 cells (one map); 1 cell = 1 m', w: sw / U, h: q.h / U, ground: 'ash', gridStep: 24, bar: 12,
      routes: q.ways.map((w) => ({ k: w.kind === 'road' ? 'road' : (w.kind === 'water' ? 'listen' : 'track'), pts: w.pts.map(f) })),
      zones: inside.map((p) => ({ z: +p.n, at: f([p.x, p.y]), n: p.kind === 'complex' ? p.name.replace(/ \(.*$/, '').replace(/:.*$/, '') : '' })),
      text: q.ways.filter((w) => { const m = w.pts[Math.floor(w.pts.length / 2)]; return m[0] >= x0 && m[0] < x1; }).map((w) => { const m = w.pts[Math.floor(w.pts.length / 2)], a = w.pts[Math.max(0, Math.floor(w.pts.length / 2) - 1)]; return { at: f([(m[0] + a[0]) / 2, (m[1] + a[1]) / 2 - 14]), s: w.name, sz: 10, it: true, soft: true }; }),
      cap: split > 1 ? (i ? 'The east half of the zone. Places keep their numbers across both sheets.' : 'The west half of the zone. Places keep their numbers across both sheets.') : ''
    });
  }
  const e = entries[q.id] || {};
  const key = q.places.map((p) => {
    const d = e[p.n] || (q.sites[p.n] ? clean(q.sites[p.n]) : '');
    return { z: +p.n, n: p.name, h: p.kind === 'complex', d: (d ? d + ' ' : '') + '[' + KIND[p.kind] + '. Cell ' + p.x + ', ' + p.y + '.]' };
  });
  const N = q.notes;
  out.push({
    id: 'zone-' + q.id, region: 'zones', name: q.tag + ' · ' + q.name, alias: 'zone map ' + q.places.map((p) => p.name).join(' '), unit: U,
    line: 'Zone · ' + q.w + ' x ' + q.h + ' cells · ' + q.places.length + ' places on ' + q.ways.length + ' ways',
    glance: clean(N['What it stands for'] || ''),
    levels, key,
    design: ['How you move. ' + clean(N['How you move'] || ''), 'What hunts. ' + clean(N['What hunts'] || ''), 'Squeeze. ' + clean(N['Squeeze'] || ''),
      'The Kind column of the zone tables is given in square brackets at the end of each entry. The last column is the place’s cell on the zone grid (x, y).'].filter((s) => s.length > 14)
  });
});
process.stdout.write('// Generated by gen_zones.js from docs/worldbuilding/atlas/10-zones.md. Do not edit by hand.\n(function(){ const P = window.PLANS;\n' +
  out.map((p) => 'P.push(' + JSON.stringify(p) + ');').join('\n') + '\n})();\n');
process.stderr.write(zones.filter((q) => q.places.length).map((q) => q.id + ' ' + q.places.length + ' places, ' + Object.keys(q.sites).length + ' sites').join('\n') + '\n');
