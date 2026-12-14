#!/usr/bin/env node
// E. Gathers the main road out of the 28 area books, act by act, into data/story.json and docs/STORY.md.
// Nothing is written here that is not in a book: this tool only orders what the books hold.
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const books = {};
for (const f of fs.readdirSync(path.join(R, 'data/books'))) if (/^z[0-9a-z]+\.json$/.test(f)) { const b = JSON.parse(fs.readFileSync(path.join(R, 'data/books', f))); books[b.zone] = b; }
const beat = (z, r) => ({ zone: z, zone_name: books[z].name, id: r.id, title: r.title, at: r.at, who: r.who || [], what: r.what, party: r.party, tell: r.tell, counter: r.counter, cost: r.cost, finds: r.finds });
// Part One: the winter, in the novel's chapter order. A chapter can touch two zones; each is kept.
const winter = [];
for (const [z, b] of Object.entries(books)) for (const r of b.road) if (r.part === 'winter') winter.push({ chapter: +r.id.replace(/\D/g, ''), ...beat(z, r) });
winter.sort((a, b) => a.chapter - b.chapter || a.zone.localeCompare(b.zone));
// Part Two: the thaw, by the lore's acts.
const T = (z, ids) => books[z].road.filter(r => r.part === 'thaw' && (!ids || ids.includes(r.id))).map(r => beat(z, r));
const ROUND = ['z8b', 'z8c', 'z8e', 'z8f', 'z8g', 'z8h', 'z8i', 'z8j', 'z8k', 'z8l', 'z8n'];
const acts = [
  { id: 'prologue', name: 'Prologue: the ledge', lore: 'The first week of the thaw, S.30. The game opens on the ledge in the painting, and the first thing it asks is to look.', beats: T('z1') },
  { id: 'walk', name: 'The walk south', lore: 'The first leg on the Chart: down the Bell Road, across the fen and down the Salt Trace. It teaches days, food and weather. Every place on it is the world the Seal left.', beats: [...T('z2'), ...T('z3'), ...T('z4'), ...T('z4b'), ...T('z5')] },
  { id: 'act1', name: 'Act I: the Burned Quay', lore: 'The thaw of S.30. The question: what does the world owe the people it shut out?', beats: [...T('z6', ['T1', 'T2', 'T3', 'T4', 'T5']), ...T('z8a', ['T1', 'T2', 'T3'])] },
  { id: 'act2', name: 'Act II: the Round', lore: 'The short summer and the harvest, in any order. The question: who answers for a debt when the debtor has become three courts and a rumour?', beats: [...T('z8a', ['T4', 'T5']), ...ROUND.flatMap(z => T(z))] },
  { id: 'act2side', name: 'Act II: the side arcs and the wilds', lore: 'Each a landing or two: the Skerries, the Weald, the Wrack Shore, and the ways that lead off the chart. Kell Tor is entered late in the game (O34).', beats: [...T('z8m'), ...T('z9'), ...T('z12'), ...T('z13'), ...T('z14'), ...T('z10'), ...T('z11'), ...T('z7')] },
  { id: 'act3', name: 'Act III: the eleven days', lore: 'Winter into the thaw of S.31. The question: what do the living owe people they will never meet?', beats: T('z8d') },
  { id: 'last', name: 'The last scene', lore: 'The same in every ending. The Burned Quay, the thaw of S.31, and Gytha Marrin\'s chair, with her in it or not. Paid. Owing. Refused by.', beats: T('z6', ['T6']) }
];
const used = new Set(acts.flatMap(a => a.beats.map(b => b.zone + '/' + b.id)));
const all = Object.entries(books).flatMap(([z, b]) => b.road.filter(r => r.part === 'thaw').map(r => z + '/' + r.id));
const missed = all.filter(x => !used.has(x));
if (missed.length || used.size !== all.length) { console.error('thaw beats not placed once: ' + missed.join(', ') + ' used ' + used.size + ' of ' + all.length); process.exit(1); }
// choices, gathered the same way
const zoneAct = {}; for (const a of acts) for (const b of a.beats) zoneAct[b.zone] = zoneAct[b.zone] || a.id;
const choices = { winter: [], thaw: {} };
for (const [z, b] of Object.entries(books)) for (const c of b.choices || []) {
  const row = { zone: z, title: c.title, at: c.at, sides: c.sides };
  if (c.part === 'winter') choices.winter.push(row); else (choices.thaw[zoneAct[z]] = choices.thaw[zoneAct[z]] || []).push(row);
}
const endings = ['The refusal', 'On their own hazard', 'Drown it', 'Sell and sail', 'Go home'];
const counts = { books: Object.keys(books).length, winter_beats: winter.length, chapters: new Set(winter.map(w => w.chapter)).size, thaw_beats: all.length, winter_choices: choices.winter.length, thaw_choices: Object.values(choices.thaw).reduce((n, l) => n + l.length, 0), quests: Object.values(books).reduce((n, b) => n + (b.quests || []).length, 0) };
fs.writeFileSync(path.join(R, 'data/story.json'), JSON.stringify({ made: 'tools/gen_story.js', status: 'Gathered from the 28 area books. Part One is the novel\'s road (approved, O31). Part Two\'s acts and endings are the lore\'s; its beats are the books\', approved or not as each book is.', counts, part_one: winter, part_two: acts, choices, endings_the_lore_gives: endings, never_shown: ['Whether the Guest is Aldric IV.', 'What is under the White Deeps.', 'Who made the Vaults, what the orks fled, why the Unnamed rise.'] }, null, 1));
let md = `# The story, act by act\n\nBuilt by \`tools/gen_story.js\` out of the 28 area books: this page orders what the books hold and adds nothing. The game plays both stories in order (the owner, 2026-12-13). \`docs/STORY-CONSTRAINTS.md\` holds what may not be contradicted.\n\n**Counts.** ${counts.winter_beats} winter beats over ${counts.chapters} chapters (the prologue is chapter 0); ${counts.thaw_beats} thaw beats; ${counts.winter_choices} winter choices and ${counts.thaw_choices} thaw choices; ${counts.quests} side quests in the books.\n\n# Part One: the winter of S.30\n\nRafe Sedley, Merrick Thwaite and Edda Wray, from the night the tower fell to the Seal. The novel's road, chapter by chapter.\n\n| Ch. | Beat | Where | What happens | The tell | The counter | What it costs |\n|---|---|---|---|---|---|---|\n`;
for (const w of winter) md += `| ${w.chapter} | **${w.title}** | ${w.zone_name.replace(/^Z\w+, /, '')} | ${w.what} | ${w.tell || ''} | ${w.counter || ''} | ${w.cost || ''} |\n`;
md += `\n## The lead's choices in the winter\n\n| Choice | Where | Sides, and what each loses |\n|---|---|---|\n`;
for (const c of choices.winter) md += `| ${c.title} | ${c.zone.toUpperCase()} | ${c.sides.map(s => `${s.book ? '**(the book)** ' : ''}${s.choose}: ${s.lose}`).join('<br>')} |\n`;
md += `\n# Part Two: the thaw of S.30 to the thaw of S.31\n\nA new company starts on the ledge, a week into the thaw, in the world the Seal left. It carries a debt nobody will pay and a warning nobody can prove.\n`;
for (const a of acts) {
  md += `\n## ${a.name}\n\n${a.lore}\n\n| Beat | Where | What happens | Who |\n|---|---|---|---|\n`;
  for (const b of a.beats) md += `| **${b.title}** | ${b.zone_name.replace(/^Z\w+, /, '')} | ${b.what} | ${b.who.join(', ')} |\n`;
  const cs = choices.thaw[a.id] || [];
  if (cs.length) { md += `\n**Choices here (${cs.length}).**\n\n`; for (const c of cs) md += `- *${c.title}* (${c.zone.toUpperCase()}): ${c.sides.map(s => s.choose).join(' / ')}\n`; }
}
md += `\n## The endings\n\nThe lore gives five, and none of them saves the world: ${endings.join('; ')}. Each decides who pays for a winter. What each needs and costs is in \`lore/the-round-and-the-long-account.md\`, unchanged.\n\n## Never shown\n\n- Whether the Guest is Aldric IV.\n- What is under the White Deeps.\n- Who made the Vaults, what the orks fled, why the Unnamed rise.\n`;
fs.writeFileSync(path.join(R, 'docs/STORY.md'), md);
console.log('story', JSON.stringify(counts));
