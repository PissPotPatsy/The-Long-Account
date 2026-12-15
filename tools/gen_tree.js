// Writes data/rules/tree.json and tree.md: the great tree of skills (O46, the owner, 14 Dec 2026), levels 1 to 20, for the two
// walks the novel's three walk. Built only from the SRD 5.1 (CC BY 4.0, see NOTICE.md): the Fighter and its Champion, the
// Barbarian and its Berserker, the ability score increases, the one feat (Grappler) and the fighting styles; and from this
// world's own talents and chains, each marked new. Nothing of the closed books or any other game (O22). Canon limits kept:
// no working here, no fire thrown, nobody raised; the workings stay as T2 wrote them.
// usage: node tools/gen_tree.js
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname;
const srd = (what, does, effect = {}) => ({ from: `SRD 5.1, ${what}`, does, effect });
const mine = (does, effect = {}, lore) => ({ from: lore ? `this world's own (${lore})` : "this world's own (new)", new: !lore, does, effect });
// the choices that stand at any ability gain (SRD 5.1: Ability Score Improvement; the feat Grappler)
const ASI = (lv) => [
  { id: `str2-${lv}`, name: 'Heavier in the arm', ...srd('Ability Score Improvement, +2 Strength', 'Strength +2: +1 to hit and to harm with the main weapon, and to Athletics and Strength saves.', { str: 2 }) },
  { id: `con2-${lv}`, name: 'Harder to kill', ...srd('Ability Score Improvement, +2 Constitution', 'Constitution +2: one more hit point a level, back to level 1, and +1 to Constitution saves.', { con: 2 }) },
  { id: `dex2-${lv}`, name: 'Quicker on the feet', ...srd('Ability Score Improvement, +2 Dexterity', 'Dexterity +2: +1 to initiative, and to Armour Class where the armour allows it.', { dex: 2 }) },
  { id: `grappler-${lv}`, name: 'The close hold', ...srd('the feat Grappler', 'Grapple (an action: Athletics against its Athletics or Acrobatics; it cannot move). Blows at what he holds are made with advantage.', { grappler: true }), once: 'grappler' }];
// this world's own talents, offered at the levels the SRD gives no choice (new)
const TALENT = {
  watchStep: { name: "The Watch's step", ...mine('Speed +1.5 m: the step of a man who has walked the wall at night.', { speed: 1.5 }) },
  steadyEye: { name: 'Eyes in the dark', ...mine('Initiative +2: the first to see what moves at the edge of the light.', { initPlus: 2 }) },
  stoneHand: { name: 'A stone in the hand', ...mine('A thrown stone +2 to hit and +1 to harm; its reach 9/27 m.', { stone: { atk: 2, dmg: 1, range: [9, 27] } }) },
  holdFast: { name: 'Holding fast', ...mine('+1 Armour Class while he stands where he stood at the start of his turn.', { holdAc: 1 }) },
  oldScars: { name: 'Old scars', ...mine('Hit points +1 a level, back to level 1.', { hpPerLevel: 1 }) },
  lastWord: { name: 'The last word', ...mine('Once a fight, when a foe is brought down within 1.5 m of him, he gets his breath back: hit points equal to his level.', { lastWord: true }) },
  // the chains (O46, made over by O49): the three share a turn when they stand next to each other in the order; one opens a foe, and the
  // others follow up on the opening, once a turn, for a small edge (new)
  callMark: { name: 'Call the mark', ...mine('A bonus action, once a fight: he names a foe he can see within 18 m, and it lies open to the company\'s follow-ups until his next turn (O49).', { chain: 'start' }), chain: true },
  closeIn: { name: 'Close in behind', ...mine('A follow-up: the first blow in reach he lands each turn on a foe a companion has opened (knocked down, thrown back, held, blinded, its shield dragged down, counted or marked) does 1d4 more (O49).', { chain: 'close' }), chain: true },
  loose: { name: 'Loose on the turn', ...mine('A follow-up from afar: the first ranged or thrown blow he makes each turn at a foe a companion has opened does 1d4 more (O49).', { chain: 'range' }), chain: true },
  ring: { name: 'Each blow on the last', ...mine('His follow-up, once a turn, on a foe a companion has opened is made with advantage, the foe still turned to the one who opened it (O49).', { chain: 'ring' }), chain: true, needs: ['callMark', 'closeIn', 'loose'], needsAny: true } };
const T = (k, lv) => ({ id: `${k}-${lv}`, key: k, ...TALENT[k] });
// the walks: what the SRD gives at each level (given, not chosen), and what is chosen there
function drilled() {
  const L = {}, g = (lv, ...x) => { (L[lv] = L[lv] || { level: lv, given: [], choose: [] }).given.push(...x); }, c = (lv, ...x) => { (L[lv] = L[lv] || { level: lv, given: [], choose: [] }).choose.push(...x); };
  for (let lv = 1; lv <= 20; lv++) L[lv] = { level: lv, given: [], choose: [] };
  g(1, { name: 'Fighting style', ...srd('Fighter, Fighting Style', 'One style, chosen at level 1 (below).') }, { name: 'Getting your breath', ...srd('Fighter, Second Wind', 'A bonus action, d10 + level back, once between rests.') });
  c(1, { id: 'style-protection', name: 'The drill of the shield', ...srd('Fighting Style: Protection', 'Guard: one blow at someone beside him is made at disadvantage, his reaction.', { style: 'protection' }) },
    { id: 'style-defense', name: 'Kept close in his mail', ...srd('Fighting Style: Defense', '+1 Armour Class while armoured.', { acArmoured: 1 }) },
    { id: 'style-dueling', name: 'One hand on the hilt', ...srd('Fighting Style: Dueling', '+2 harm with a one-handed weapon and nothing else in the other hand but a shield.', { dueling: true }) },
    { id: 'style-gwf', name: 'The long haft', ...srd('Fighting Style: Great Weapon Fighting', 'With a two-handed or versatile weapon in both hands, a 1 or 2 on a harm die is rolled again.', { gwf: true }) },
    { id: 'style-archery', name: 'A steady draw', ...srd('Fighting Style: Archery', '+2 to hit with a ranged weapon (a bow, a crossbow or a sling).', { archery: true }) },
    { id: 'style-twf', name: 'Both hands busy', ...srd('Fighting Style: Two-Weapon Fighting', 'The off hand\'s blow adds his Strength or Dexterity to its harm.', { twf: true }) });
  g(2, { name: 'The second effort', ...srd('Fighter, Action Surge', 'One more action, once between rests.') }); c(2, T('watchStep', 2), T('steadyEye', 2), T('callMark', 2), T('closeIn', 2));
  g(3, { name: 'The practised blow', ...srd('Fighter, Martial Archetype: Champion, Improved Critical', 'A 19 or 20 is a critical hit.', { critOn: 19 }) }); c(3, T('stoneHand', 3), T('closeIn', 3), T('loose', 3), T('holdFast', 3));
  c(4, ...ASI(4)); g(5, { name: 'Two blows', ...srd('Fighter, Extra Attack', 'Two attacks with the Attack action.', { extraAttacks: 1 }) }); c(5, T('ring', 5), T('oldScars', 5), T('callMark', 5), T('loose', 5));
  c(6, ...ASI(6)); g(7, { name: 'Strong all through', ...srd('Champion, Remarkable Athlete', 'Half his proficiency, rounded up, to initiative and to Strength, Dexterity and Constitution checks he is not proficient in.', { athlete: true }) }); c(7, T('holdFast', 7), T('lastWord', 7), T('stoneHand', 7));
  c(8, ...ASI(8)); g(9, { name: 'Not to be put down', ...srd('Fighter, Indomitable', 'Once between long rests, a failed saving throw is rolled again.', { indomitable: 1 }) }); c(9, T('watchStep', 9), T('steadyEye', 9), T('ring', 9));
  g(10, { name: 'A second style', ...srd('Champion, Additional Fighting Style', 'A second style, chosen here.') }); c(10, { id: 'style-defense-10', name: 'Kept close in his mail', ...srd('Fighting Style: Defense', '+1 Armour Class while armoured.', { acArmoured: 1 }), once: 'style-defense' }, { id: 'style-dueling-10', name: 'One hand on the hilt', ...srd('Fighting Style: Dueling', '+2 harm one-handed.', { dueling: true }), once: 'style-dueling' }, { id: 'style-gwf-10', name: 'The long haft', ...srd('Fighting Style: Great Weapon Fighting', 'A 1 or 2 on a harm die rolled again, two-handed.', { gwf: true }), once: 'style-gwf' }, { id: 'style-protection-10', name: 'The drill of the shield', ...srd('Fighting Style: Protection', 'Guard, as level 1.', { style: 'protection' }), once: 'style-protection' }, { id: 'style-archery-10', name: 'A steady draw', ...srd('Fighting Style: Archery', '+2 to hit with a ranged weapon.', { archery: true }), once: 'style-archery' }, { id: 'style-twf-10', name: 'Both hands busy', ...srd('Fighting Style: Two-Weapon Fighting', 'The off hand adds its bonus to harm.', { twf: true }), once: 'style-twf' });
  g(11, { name: 'Three blows', ...srd('Fighter, Extra Attack (2)', 'Three attacks with the Attack action.', { extraAttacks: 2 }) }); c(11, T('oldScars', 11), T('lastWord', 11), T('holdFast', 11));
  c(12, ...ASI(12)); g(13, { name: 'Not to be put down, twice', ...srd('Fighter, Indomitable (two uses)', 'Twice between long rests.', { indomitable: 2 }) }); c(13, T('stoneHand', 13), T('watchStep', 13), T('steadyEye', 13));
  c(14, ...ASI(14)); g(15, { name: 'The practised blow, finer', ...srd('Champion, Superior Critical', 'An 18, 19 or 20 is a critical hit.', { critOn: 18 }) }); c(15, T('oldScars', 15), T('holdFast', 15), T('lastWord', 15));
  c(16, ...ASI(16)); g(17, { name: 'The second effort, twice', ...srd('Fighter, Action Surge (two uses) and Indomitable (three uses)', 'Two Action Surges between rests, one a turn; Indomitable three times.', { surges: 2, indomitable: 3 }) }); c(17, T('watchStep', 17), T('steadyEye', 17), T('stoneHand', 17));
  g(18, { name: 'Hard to finish', ...srd('Champion, Survivor', 'At the start of each turn, at half his hit points or fewer but above 0, he gets back 5 + his Constitution modifier.', { survivor: true }) }); c(18, T('oldScars', 18), T('holdFast', 18), T('lastWord', 18));
  c(19, ...ASI(19)); g(20, { name: 'Four blows', ...srd('Fighter, Extra Attack (3)', 'Four attacks with the Attack action.', { extraAttacks: 3 }) }); c(20, T('lastWord', 20), T('oldScars', 20), T('watchStep', 20));
  return Object.values(L);
}
function strong() {
  const L = {}; for (let lv = 1; lv <= 20; lv++) L[lv] = { level: lv, given: [], choose: [] }; const g = (lv, ...x) => L[lv].given.push(...x), c = (lv, ...x) => L[lv].choose.push(...x);
  g(1, { name: 'Putting your back into it', ...srd('Barbarian, Rage', 'A bonus action: +2 to her blows, and cuts, stabs and blows do her half harm.') }, { name: 'No armour needed', ...srd('Barbarian, Unarmored Defense', 'Without armour, Armour Class 10 + Dexterity + Constitution.') });
  c(1, T('watchStep', 1), T('steadyEye', 1), T('stoneHand', 1));
  g(2, { name: 'The heavy blow', ...srd('Barbarian, Reckless Attack', 'Her blows with advantage this turn; blows at her with advantage until her next.') }, { name: 'The prickle of danger', ...srd('Barbarian, Danger Sense', 'Advantage on Dexterity saves against what she can see.', { dangerSense: true }) }); c(2, T('callMark', 2), T('closeIn', 2), T('loose', 2));
  g(3, { name: 'Past caring', ...srd('Primal Path: Berserker, Frenzy', 'While her back is in it, she may strike once more as a bonus action each turn; when it ends, a level of exhaustion.', { frenzy: true }) }); c(3, T('holdFast', 3), T('closeIn', 3), T('oldScars', 3));
  c(4, ...ASI(4)); g(5, { name: 'Two blows', ...srd('Barbarian, Extra Attack', 'Two attacks with the Attack action.', { extraAttacks: 1 }) }, { name: 'Long strides', ...srd('Barbarian, Fast Movement', 'Speed +3 m while not in heavy armour.', { speed: 3 }) }); c(5, T('ring', 5), T('callMark', 5), T('loose', 5));
  g(6, { name: 'Nothing gets in', ...srd('Berserker, Mindless Rage', 'While her back is in it she cannot be frightened.', { mindless: true }) }); c(6, T('stoneHand', 6), T('lastWord', 6), T('steadyEye', 6));
  g(7, { name: 'Never caught napping', ...srd('Barbarian, Feral Instinct', 'Advantage on initiative.', { initAdv: true }) }); c(7, T('holdFast', 7), T('oldScars', 7), T('watchStep', 7));
  c(8, ...ASI(8)); g(9, { name: 'Bone-deep', ...srd('Barbarian, Brutal Critical', 'One more harm die on a critical hit.', { brutal: 1 }) }); c(9, T('ring', 9), T('lastWord', 9), T('stoneHand', 9));
  g(10, { name: 'A look that stops them', ...srd('Berserker, Intimidating Presence', 'An action: one she can see makes a Wisdom save (DC 8 + proficiency + Charisma) or is frightened of her.', { glare: true }) }); c(10, T('oldScars', 10), T('steadyEye', 10), T('holdFast', 10));
  g(11, { name: 'Not done yet', ...srd('Barbarian, Relentless Rage', 'Brought to 0 with her back in it, a Constitution save (DC 10, +5 each time) and she stands at 1.', { relentless: true }) }); c(11, T('watchStep', 11), T('lastWord', 11), T('stoneHand', 11));
  c(12, ...ASI(12)); g(13, { name: 'Bone-deep, deeper', ...srd('Barbarian, Brutal Critical (two dice)', 'Two more harm dice on a critical hit.', { brutal: 2 }) }); c(13, T('holdFast', 13), T('oldScars', 13), T('steadyEye', 13));
  g(14, { name: 'Paid back', ...srd('Berserker, Retaliation', 'Harmed by a foe within 1.5 m, she strikes it with her reaction.', { retaliate: true }) }); c(14, T('lastWord', 14), T('stoneHand', 14), T('watchStep', 14));
  g(15, { name: 'It does not go out', ...srd('Barbarian, Persistent Rage', 'Her back stays in it until she chooses to let it go.', { persistent: true }) }); c(15, T('oldScars', 15), T('holdFast', 15), T('steadyEye', 15));
  c(16, ...ASI(16)); g(17, { name: 'Bone-deep, to the marrow', ...srd('Barbarian, Brutal Critical (three dice)', 'Three more harm dice on a critical hit.', { brutal: 3 }) }); c(17, T('lastWord', 17), T('watchStep', 17), T('stoneHand', 17));
  g(18, { name: 'Strength that holds', ...srd('Barbarian, Indomitable Might', 'A Strength check lower than her Strength score counts as her score.', { might: true }) }); c(18, T('oldScars', 18), T('holdFast', 18), T('steadyEye', 18));
  c(19, ...ASI(19)); g(20, { name: 'The whole of her', ...srd('Barbarian, Primal Champion', 'Strength and Constitution +4 each, to as much as 24.', { str: 4, con: 4 }) }); c(20, T('lastWord', 20), T('oldScars', 20), T('watchStep', 20));
  return Object.values(L);
}
// each of the three's own gains at 4 (O39, approved), offered beside the ability gain; and what they took at 1 to 3, read from the sheets
const OWN = { rafe: { id: 'own-boardwise', name: 'Board-wise', from: "this world's own (O39, approved)", does: 'While he Guards, the rank beside him is covered as well as the ranks behind.', effect: { guardWide: true } },
  merrick: { id: 'own-oldhand', name: 'Old hand', from: "this world's own (O39, approved)", does: 'A Hook against a shield that has been struck this fight is made with advantage.', effect: { hookAdv: true } },
  edda: { id: 'own-drivenhome', name: 'Driven home', from: "this world's own (O39, approved)", does: 'A stake she Sets cannot be pushed aside: what runs onto it stops there for a round.', effect: { drivenHome: true } } };
const START = { rafe: { 1: 'style-protection', 2: 'callMark-2', 3: 'stoneHand-3' }, merrick: { 1: 'style-gwf', 2: 'closeIn-2', 3: 'holdFast-3' }, edda: { 1: 'stoneHand-1', 2: 'closeIn-2', 3: 'holdFast-3' } };
const tree = { status: "New to this game, waiting on the owner (O46). Built from the SRD 5.1 (CC BY 4.0, see NOTICE.md): what each walk is given is the SRD's own, renamed in this world's words; what is chosen at each level is an ability score increase or the feat Grappler where the SRD gives one, a fighting style where it gives one, and otherwise this world's own talents and chains (new). Each of the three's own gain at level 4 (O39, approved) stands beside the ability gain. Levels 1 to 3 are already chosen for the novel's three (START, new: read from their sheets and their place in the novel). No working is in the tree: the workings stay as T2 wrote them.",
  walks: { drilled: drilled(), strong: strong() }, own_at_4: OWN, start: START, talents: TALENT,
  chains: { says: "Chains, made over by O49 (the owner, 22:01: as that game does it, and not overplayed). There is no free strike. The three share one turn when they stand next to each other in the initiative order, and act in it in any order. One of them opens a foe: knocks it down (Hook), throws it back (a heavy swung blow), holds it (the close hold), blinds it (lime), drags its shield down (the Hang), counts it (Help) or calls the mark on it. Until the opener acts again, the others may follow up, once a turn each: Close in behind gives a blow in reach 1d4 more, Loose on the turn gives a ranged or thrown blow 1d4 more, and Each blow on the last gives the follow-up advantage. Call the mark is a bonus action once a fight. All new.", rolls: 'Every roll in a chain is written out like any other.' } };
// count and check: every chosen level has 3 or more choices; every id unique within a walk
for (const [w, levels] of Object.entries(tree.walks)) { const seen = new Set(); for (const L of levels) { if (L.choose.length < 3) throw new Error(`${w} level ${L.level}: ${L.choose.length} choices`); for (const c of L.choose) { if (seen.has(c.id)) throw new Error(`${w}: ${c.id} twice`); seen.add(c.id); } } }
fs.writeFileSync(R + 'data/rules/tree.json', JSON.stringify(tree, null, 1) + '\n');
let md = `# The tree of skills (K, O46)\n\n*Written by \`tools/gen_tree.js\`; read by \`game/js/region.js\` (the sheets, P, and the level-up screen) and \`game/js/tactics.js\` (the turns). ${tree.status}*\n\n## Chains\n\n${tree.chains.says}\n\n`;
for (const [w, levels] of Object.entries(tree.walks)) { md += `## The ${w === 'drilled' ? 'drilled (Rafe, Merrick)' : 'strong-backed (Edda)'}\n\n| Level | Given | Chosen from |\n|---|---|---|\n`;
  for (const L of levels) md += `| ${L.level} | ${L.given.map((x) => `**${x.name}** (${x.from.replace('SRD 5.1, ', '')})`).join('; ') || ' '} | ${L.choose.map((x) => `${x.name}${x.new ? ' (new)' : ''}`).join(' · ')}${L.level === 4 ? ' · each one\'s own gain' : ''} |\n`; md += '\n'; }
md += '## Each one\'s own gain at level 4 (O39, approved)\n\n' + Object.entries(OWN).map(([k, o]) => `- ${k[0].toUpperCase() + k.slice(1)}: **${o.name}**. ${o.does}`).join('\n') + '\n\n## Already chosen (levels 1 to 3, new)\n\n' + Object.entries(START).map(([k, s]) => `- ${k[0].toUpperCase() + k.slice(1)}: ${Object.entries(s).map(([lv, id]) => `level ${lv}, ${id}`).join('; ')}`).join('\n') + '\n\n## The talents (new)\n\n' + Object.values(TALENT).map((t) => `- **${t.name}.** ${t.does}`).join('\n') + '\n';
fs.writeFileSync(R + 'data/rules/tree.md', md);
const n = Object.values(tree.walks).reduce((s, ls) => s + ls.reduce((a, L) => a + L.choose.length + L.given.length, 0), 0);
console.log(`tree: ${n} nodes over 2 walks and 20 levels; ${Object.keys(TALENT).length} talents (4 chain skills)`);
