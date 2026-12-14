#!/usr/bin/env node
// D1, D3, D4. Checks the walks, joint acts and the cold-and-dark rules against the catalogue and the crafts, and writes their pages.
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), J = f => JSON.parse(fs.readFileSync(path.join(R, f)));
const cat = {}; for (const t of J('data/things/catalogue.json').things) cat[t.id] = t;
const workings = new Set(J('data/things/crafts.json').workings.map(w => w.name));
const w = J('data/rules/walks.src.json'), ja = J('data/rules/joint-acts.src.json'), cd = J('data/rules/the-cold-and-the-dark.src.json');
const bad = [];
for (const x of w.walks) { if (!w.ways[x.way]) bad.push(x.name + ': no way ' + x.way); for (const k of x.kit) if (!cat[k]) bad.push(x.name + ': no thing ' + k); for (const k of x.working) if (!workings.has(k)) bad.push(x.name + ': no working ' + k); if (x.working.length > 2) bad.push(x.name + ': more than two workings'); }
if (w.walks.length !== 16) bad.push('the lore has sixteen walks');
if (ja.joint_acts.length !== 12) bad.push('the novel names twelve joint acts');
if (cd.dread.the_eight.length !== 8) bad.push('eight rules of dread');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
for (const [f, d] of [['walks', w], ['joint-acts', ja], ['the-cold-and-the-dark', cd]]) fs.writeFileSync(path.join(R, `data/rules/${f}.json`), JSON.stringify({ made: 'tools/gen_rules.js', ...d }, null, 1));
let md = `# The walks and the ways of fighting\n\n${w.status}\n\n${w.everyone}\n\n## Five ways of fighting\n\n`;
for (const v of Object.values(w.ways)) { md += `### ${v.name}\n\n*${v.footing}. Hit die ${v.hit_die}. Saves: ${v.saves.join(', ')}. Armour: ${v.armour}. Weapons: ${v.weapons}.*\n\n| Level | Gains |\n|---|---|\n`; for (const [l, g] of Object.entries(v.levels)) md += `| ${l} | ${g.join('. ')} |\n`; md += '\n'; }
md += `## Sixteen walks\n\n| Walk | Way | Knack | Flaw | Starts with | Working | Skills |\n|---|---|---|---|---|---|---|\n`;
for (const x of w.walks) md += `| **${x.name}**<br>*${x.card}* | ${w.ways[x.way].name} | **${x.knack.name}.** ${x.knack.rule} *(lore: ${x.knack.lore})* | **${x.flaw.name}.** ${x.flaw.rule} *(lore: ${x.flaw.lore})* | ${Object.entries(x.kit.reduce((a, k) => (a[cat[k].name] = (a[cat[k].name] || 0) + 1, a), {})).map(([n, c]) => c > 1 ? `${n} x${c}` : n).join(', ')} | ${x.working.join(', ') || 'none'} | ${x.skills.join(', ')} |\n`;
md += `\n## The novel's three\n\n` + w.the_novels_three.map(n => `- **${n.who}**: ${w.ways[n.way].name}. ${n.note}`).join('\n') + '\n';
fs.writeFileSync(path.join(R, 'data/rules/walks.md'), md);
md = `# Joint acts\n\n${ja.status}\n\n| Act | Who | What it is (the novel) | Needs | Costs | What it does | Taught | Footing |\n|---|---|---|---|---|---|---|---|\n`;
for (const a of ja.joint_acts) md += `| **${a.name}** | ${a.who} | ${a.lore} | ${a.needs} | ${a.cost} | ${a.does} | ${a.taught} | ${a.footing} |\n`;
md += `\n${ja.formations}\n`;
fs.writeFileSync(path.join(R, 'data/rules/joint-acts.md'), md);
md = `# Rest, cold, breath, light, noise and dread\n\n${cd.status}\n\n## Rest\n\n` + cd.rest.map(r => `- **${r.rule}** ${r.says} *(${r.from})*`).join('\n');
md += `\n\n## Cold\n\n${cd.cold.says}\n\n| Cold | Where |\n|---|---|\n` + cd.cold.place_cold.map(r => `| ${r[0]} | ${r[1]} |`).join('\n') + `\n\n- **Cover.** ${cd.cold.cover}\n- **The test.** ${cd.cold.test}\n- **Fire.** ${cd.cold.fire}\n- **Warmth spent.** ${cd.cold.warmth_spent}\n`;
md += `\n## Breath\n\n${cd.breath.says}\n\n- **Choking.** ${cd.breath.choking}\n- **How it worsens.** ${cd.breath.how_it_worsens}\n\n| Stage | Ash-lung |\n|---|---|\n` + cd.breath.ash_lung.map(r => `| ${r[0]} | ${r[1]} |`).join('\n');
md += `\n\n## Light\n\n${cd.light.says}\n\n| Light | Reach | Lasts | Note |\n|---|---|---|---|\n` + cd.light.sources.map(r => `| ${r.join(' | ')} |`).join('\n') + '\n\n' + cd.light.rules.map(r => '- ' + r).join('\n');
md += `\n\n## Noise\n\n${cd.noise.says}\n\n| What | Heard at (feet) |\n|---|---|\n` + cd.noise.table.map(r => `| ${r[0]} | ${r[1]} |`).join('\n');
md += `\n\n## Dread\n\n${cd.dread.says}\n\n` + cd.dread.the_eight.map((r, i) => `${i + 1}. ${r}`).join('\n') + `\n\n**In play.** ${cd.dread.in_play}\n`;
fs.writeFileSync(path.join(R, 'data/rules/the-cold-and-the-dark.md'), md);
console.log('rules: ways', Object.keys(w.ways).length, 'walks', w.walks.length, 'joint acts', ja.joint_acts.length);
