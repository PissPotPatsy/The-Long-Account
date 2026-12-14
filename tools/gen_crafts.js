#!/usr/bin/env node
// C4. Writes the crafts page from data/things/crafts.src.json and checks its limits.
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(R, 'data/things/crafts.src.json')));
const bad = [];
for (const w of d.workings) { if (!w.cost) bad.push(w.name + ': no cost'); if (/damage|restores? hit points|regains? \d/i.test(w.does) && !/No hit points/.test(w.does)) bad.push(w.name + ': does harm or heals'); if (w.heard_at_feet == null) bad.push(w.name + ': not heard'); }
if (d.workings.length !== 8 || d.marks.list.length !== 5) bad.push('the lore has eight workings and five marks');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
fs.writeFileSync(path.join(R, 'data/things/crafts.json'), JSON.stringify({ made: 'tools/gen_crafts.js', ...d }, null, 1));
let md = `# The crafts\n\n${d.status}\n\n## What is true of every working\n\n`;
for (const r of d.rules_of_all) md += `- **${r.rule}** ${r.lore} *In play:* ${r.in_play}\n`;
md += `\n## What no working does\n\n${d.what_no_working_does.map(x => '- ' + x).join('\n')}\n\n## The eight workings\n\n| Working | Kept by | Time | What it does | Heard at | What it costs | Who starts with it |\n|---|---|---|---|---|---|---|\n`;
for (const w of d.workings) md += `| **${w.name}** | ${w.kept_by} | ${w.time} | ${w.does}${w.faiths ? ' ' + w.faiths : ''}${w.not_known ? ' *Not known:* ' + w.not_known : ''} | ${w.heard_at_feet ? w.heard_at_feet + ' ft' : 'silent'} | ${w.cost} | ${w.starts_with || 'nobody'} |\n`;
md += `\n## The five marks\n\n${d.marks.rules.map(x => '- ' + x).join('\n')}\n\n| Mark | The lore | In play | The catch |\n|---|---|---|---|\n`;
for (const m of d.marks.list) md += `| **${m.name}** | ${m.lore} | ${m.does} | ${m.the_catch} |\n`;
md += `\n## The Old Crafts\n\n${d.the_old_crafts.says}\n\n| Craft | Whose | In play |\n|---|---|---|\n`;
for (const c of d.the_old_crafts.list) md += `| **${c.name}** | ${c.trade} | ${c.in_play} |\n`;
fs.writeFileSync(path.join(R, 'data/things/crafts.md'), md);
console.log('crafts: workings', d.workings.length, 'marks', d.marks.list.length, 'old crafts', d.the_old_crafts.list.length);
