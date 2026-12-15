// Builds lore/people-additions/looks.md (the readable page) from data/looks/*.json (O52: every named person described, then drawn).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'data', 'looks'), order = ['z3', 'z4', 'z4b', 'z2', 'z1', 'z7', 'z5', 'z6', 'novel', 'others'];
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort((a, b) => (order.indexOf(a.slice(0, -5)) + 99) % 99 - (order.indexOf(b.slice(0, -5)) + 99) % 99);
const ZN = { z3: 'Z3, the Watchhouse and the Causeway', z2: 'Z2, the Bell Road', z1: 'Z1, the highland edge', z4: 'Z4, the Blackfen', z4b: 'Z4b, the Measures', novel: 'People of the novel', others: 'Others' };
let n = 0, out = ['# How they look', '', 'Written under **O52** (the owner, 2026-12-15, 01:07: "Come up with a full description of each character that doesn\'t have one add it to the story somewhere then render their faces and however else they look"). Every fact the lore gives is kept and named under each entry; everything else is Claude\'s, approved in advance by that ruling. The data the game draws from is `data/looks/`; this page is built from it by `tools/gen_looks.js`.', ''];
const all = {};
for (const f of files) { const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), z = f.slice(0, -5); out.push(`## ${ZN[z] || z}`, '');
  for (const p of d.people) { n++; all[p.key] = p; out.push(`### ${p.name}`, '', p.text, '', `- **Age, height, build:** about ${p.age}; ${p.h.toFixed(2)} m; ${p.build}.`, `- **Dress:** ${p.dress}`, `- **Carries:** ${p.carries}`);
    if (p.marks && p.marks.length) out.push(`- **Marks:** ${p.marks.join('; ')}.`); out.push(`- **Manner:** ${p.manner}`, `- **Voice:** ${p.voice}`, `- **From the lore:** ${p.from.replace(/^the lore: /, "")}.`, ''); } }
out.splice(4, 0, `**${n} people.**`, '');
fs.writeFileSync(path.join(__dirname, '..', 'lore', 'people-additions', 'looks.md'), out.join('\n'));
// the game's copy: a module the 3D builder imports (no build step: this file is committed as written)
fs.writeFileSync(path.join(__dirname, '..', 'game', 'js', 'people-looks.js'), '// Built by tools/gen_looks.js from data/looks/ (O52). Do not edit by hand.\nexport const PEOPLE = ' + JSON.stringify(all) + ';\n');
console.log(n + ' people');
