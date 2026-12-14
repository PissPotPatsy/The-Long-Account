#!/usr/bin/env node
// C2. Named things: each line of data/things/named.src.txt names one find on an accepted area sheet.
// line: place id | words to find on that sheet | the thing's name | kind | catalogue row (optional)
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const sheets = {};
for (const f of fs.readdirSync(path.join(R, 'data/areas')).filter(f => /^z.*\.json$/.test(f)))
  for (const s of JSON.parse(fs.readFileSync(path.join(R, 'data/areas', f))).sheets) sheets[s.id] = s;
const cat = {};
for (const t of JSON.parse(fs.readFileSync(path.join(R, 'data/things/catalogue.json'))).things) cat[t.id] = t;
const RULE = { text: 'Read at a fire or a kept threshold. What it tells is entered in the Account.', relic: 'No rule of its own. It is evidence: showing it to the right person opens a choice.',
  treasure: 'Weight and worth. Its price is not set.', tool: 'A tool.', light: 'A light.', weapon: 'A weapon.', armour: 'Armour.', shield: 'A shield.', garment: 'A garment.',
  material: 'Material for making.', provision: 'Food.', craft: 'A tied wind-knot: one breath of wind, used once (lore).', neckwear: 'Neckwear.' };
const out = [], bad = [];
for (const ln of fs.readFileSync(path.join(R, 'data/things/named.src.txt'), 'utf8').split('\n')) {
  if (!ln.trim()) continue;
  const [pid, sub, name, kind, row] = ln.split('|');
  const s = sheets[pid];
  if (!s) { bad.push('no place ' + pid); continue; }
  let hit = null;
  for (const x of s.finds || []) for (const part of x.what.split(/ ; |; /)) if (part.toLowerCase().includes(sub.toLowerCase())) hit = [part.trim(), x.dc, x.how];
  if (!hit && [s.name, ...(s.use || []), s.light || ''].join(' ').toLowerCase().includes(sub.toLowerCase())) hit = [s.name, null, 'in plain sight'];
  if (!hit) { bad.push(`no find ${pid} ${sub}`); continue; }
  if (row && !cat[row]) { bad.push('no row ' + row); continue; }
  if (!RULE[kind]) { bad.push('no kind ' + kind); continue; }
  out.push({ id: 'n-' + String(out.length + 1).padStart(3, '0'), name, kind, place: pid, place_name: s.name, zone: s.zone, the_sheet_says: hit[0], found: { dc: hit[1], how: hit[2] },
    rule: RULE[kind] + (row ? ` Same rule as ${cat[row].name} (${row}).` : ''), row: row || null, source: 'the accepted sheet; the name and the rule are new' });
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const names = new Set(); for (const t of out) { if (names.has(t.name)) { console.error('duplicate name ' + t.name); process.exit(1); } names.add(t.name); }
fs.writeFileSync(path.join(R, 'data/things/named.json'), JSON.stringify({ made: 'tools/gen_named.js', status: "Gathered from the accepted area sheets and named. The sheet's words are the sheet's; each name and rule is new to this game, approved by the owner (O39).", count: out.length, things: out }, null, 1));
let md = `# Named things\n\nBuilt by \`tools/gen_named.js\` from \`named.src.txt\`. ${out.length} things, each a find on an accepted area sheet. The sheet's words are the sheet's. Each name and each rule is new to this game, approved by the owner (O39).\n\n| Thing | Kind | Where | The sheet says | Rule |\n|---|---|---|---|---|\n`;
for (const t of out) md += `| ${t.name} | ${t.kind} | ${t.place_name} (${t.place}) | ${t.the_sheet_says} | ${t.rule} |\n`;
fs.writeFileSync(path.join(R, 'data/things/named.md'), md);
const k = {}; for (const t of out) k[t.kind] = (k[t.kind] || 0) + 1;
console.log('named', out.length, JSON.stringify(k), 'zones', new Set(out.map(t => t.zone)).size);
