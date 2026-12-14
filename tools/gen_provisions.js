#!/usr/bin/env node
// C3. Checks every beast named in data/things/provisions.src.json against the bestiary, then writes the page.
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(R, 'data/things/provisions.src.json')));
let best = fs.readFileSync(path.join(R, 'lore/bestiary.md'), 'utf8');
for (const f of fs.readdirSync(path.join(R, 'lore/bestiary-additions'))) best += fs.readFileSync(path.join(R, 'lore/bestiary-additions', f), 'utf8');
const bad = [];
for (const k of ['food', 'never_eat', 'physic', 'kept_beasts']) for (const x of d[k]) if (x.beast && !new RegExp('#+ ' + x.beast.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(best)) bad.push(x.beast);
if (bad.length) { console.error('not in the bestiary: ' + bad.join(', ')); process.exit(1); }
fs.writeFileSync(path.join(R, 'data/things/provisions.json'), JSON.stringify({ made: 'tools/gen_provisions.js', ...d }, null, 1));
let md = `# Food, drink, physic and what is made from what\n\n${d.status}\n`;
const tab = (title, rows, cols) => { md += `\n## ${title}\n\n| ${cols.map(c => c[1]).join(' | ')} |\n|${cols.map(() => '---').join('|')}|\n`; for (const r of rows) md += `| ${cols.map(c => Array.isArray(r[c[0]]) ? r[c[0]].join(' + ') : (r[c[0]] || '')).join(' | ')} |\n`; };
tab('Food', d.food, [['name', 'Food'], ['beast', 'Beast'], ['feeds', 'Feeds'], ['keeps', 'Keeps'], ['stands_on', 'Stands on'], ['note', 'Note']]);
tab('Never eat', d.never_eat, [['name', 'What'], ['does', 'What it does'], ['stands_on', 'Stands on']]);
tab('Drink', d.drink, [['name', 'Drink'], ['does', 'What it does'], ['stands_on', 'Stands on']]);
tab('Physic', d.physic, [['name', 'Physic'], ['does', 'What it does'], ['stands_on', 'Stands on']]);
tab('Kept beasts', d.kept_beasts, [['name', 'What'], ['does', 'What it does'], ['stands_on', 'Stands on']]);
tab('What is made from what', d.recipes, [['makes', 'Makes'], ['from', 'From'], ['at', 'Where'], ['stands_on', 'Stands on']]);
fs.writeFileSync(path.join(R, 'data/things/provisions.md'), md);
console.log('provisions: food', d.food.length, 'never', d.never_eat.length, 'drink', d.drink.length, 'physic', d.physic.length, 'kept', d.kept_beasts.length, 'recipes', d.recipes.length);
