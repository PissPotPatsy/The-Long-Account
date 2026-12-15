#!/usr/bin/env node
// D2. A rules block for every kind in the bestiary and every band, on the open rules' own creatures (SRD 5.1).
// The world's creatures keep their own looks and ways (lore/bestiary*). The SRD creature named is only the
// footing for the numbers. The numbers below were written from memory of the SRD 5.1 and then checked line by line
// (sitting 60, 2026-12-14) against two web copies of it (the 5e-bits database and Open5e's wotc-srd): Armour Class,
// hit points, hit dice, speed, the six abilities, challenge, and every attack's bonus and damage. Three speeds were
// wrong and are corrected: the Priest 25 ft, the Black bear 40 ft and climb 30 ft, the Crocodile swim 20 ft.
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
// name: [AC, HP, hit dice, speed, STR, DEX, CON, INT, WIS, CHA, challenge, attacks, traits]
const B = {
  'Commoner': [10, 4, '1d8', '30 ft', 10, 10, 10, 10, 10, 10, '0', 'Club +2, 1d4 bludgeoning', ''],
  'Guard': [16, 11, '2d8+2', '30 ft', 13, 12, 12, 10, 11, 10, '1/8', 'Spear +3, 1d6+1 piercing (1d8+1 in two hands)', ''],
  'Bandit': [12, 11, '2d8+2', '30 ft', 11, 12, 12, 10, 10, 10, '1/8', 'Scimitar +3, 1d6+1 slashing; light crossbow +3, 1d8+1 piercing', ''],
  'Bandit captain': [15, 65, '10d8+20', '30 ft', 15, 16, 14, 14, 11, 14, '2', 'Three attacks: two with a scimitar +5, 1d6+3 slashing, one with a dagger +5, 1d4+3 piercing', 'Parry: +2 Armour Class against one melee attack, as a reaction'],
  'Thug': [11, 32, '5d8+10', '30 ft', 15, 11, 14, 10, 10, 11, '1/2', 'Two attacks with a mace +4, 1d6+2 bludgeoning', 'Pack tactics'],
  'Scout': [13, 16, '3d8+3', '30 ft', 11, 14, 12, 11, 13, 11, '1/2', 'Two attacks: shortsword +4, 1d6+2 piercing, or longbow +4, 1d8+2 piercing', 'Keen hearing and sight'],
  'Spy': [12, 27, '6d8', '30 ft', 10, 15, 10, 12, 14, 16, '1', 'Two attacks with a shortsword +4, 1d6+2 piercing', 'Cunning action; sneak attack 2d6'],
  'Veteran': [17, 58, '9d8+18', '30 ft', 16, 13, 14, 10, 11, 10, '3', 'Two attacks with a longsword +5, 1d8+3 slashing, and one with a shortsword +5, 1d6+3 piercing', ''],
  'Acolyte': [10, 9, '2d8', '30 ft', 10, 10, 10, 10, 14, 11, '1/4', 'Club +2, 1d4 bludgeoning', 'The open rules\' spells are taken out'],
  'Priest': [13, 27, '5d8+5', '25 ft', 10, 10, 12, 13, 16, 13, '2', 'Mace +2, 1d6 bludgeoning', 'The open rules\' spells are taken out'],
  'Noble': [15, 9, '2d8', '30 ft', 11, 12, 11, 12, 14, 16, '1/8', 'Rapier +3, 1d8+1 piercing', 'Parry'],
  'Goblin': [15, 7, '2d6', '30 ft', 8, 14, 10, 10, 8, 8, '1/4', 'Scimitar +4, 1d6+2 slashing', 'Nimble escape: Disengage or Hide as a bonus action'],
  'Orc': [13, 15, '2d8+6', '30 ft', 16, 12, 16, 7, 11, 10, '1/2', 'Greataxe +5, 1d12+3 slashing', 'Aggressive: as a bonus action it moves up to its speed toward a foe it can see'],
  'Ogre': [11, 59, '7d10+21', '40 ft', 19, 8, 16, 5, 7, 7, '2', 'Greatclub +6, 2d8+4 bludgeoning', ''],
  'Troll': [15, 84, '8d10+40', '30 ft', 18, 13, 20, 7, 9, 7, '5', 'Three attacks: bite +7, 1d6+4 piercing; two claws +7, 2d6+4 slashing', 'Keen smell; regeneration (taken out here)'],
  'Zombie': [8, 22, '3d8+9', '20 ft', 13, 6, 16, 3, 6, 5, '1/4', 'Slam +3, 1d6+1 bludgeoning', 'Fortitude: reduced to 0 hit points, a Constitution save (DC 5 + the damage) leaves it at 1'],
  'Shadow': [12, 16, '3d8+3', '40 ft', 6, 14, 13, 6, 10, 8, '1/2', 'Touch +4, 2d6+2', 'Hides in dim light as a bonus action'],
  'Rat': [10, 1, '1d4-1', '20 ft', 2, 11, 9, 2, 10, 4, '0', 'Bite +0, 1 piercing', 'Keen smell'],
  'Giant rat': [12, 7, '2d6', '30 ft', 7, 15, 11, 2, 10, 4, '1/8', 'Bite +4, 1d4+2 piercing', 'Keen smell; pack tactics'],
  'Swarm of rats': [10, 24, '7d8-7', '30 ft', 9, 11, 9, 2, 10, 3, '1/4', 'Bites +2, 2d6 piercing (1d6 at half hit points)', 'Swarm'],
  'Swarm of insects': [12, 22, '5d8', '20 ft, climb 20 ft', 3, 13, 10, 1, 7, 1, '1/2', 'Bites +3, 4d4 piercing (2d4 at half hit points)', 'Swarm'],
  'Swarm of ravens': [12, 24, '7d8-7', '10 ft, fly 50 ft', 6, 14, 8, 3, 12, 6, '1/4', 'Beaks +4, 2d6 piercing (1d6 at half hit points)', 'Swarm'],
  'Swarm of poisonous snakes': [14, 36, '8d8', '30 ft, swim 30 ft', 8, 18, 11, 1, 10, 3, '2', 'Bites +6, 2d6 piercing and 4d6 poison (Constitution save DC 10 for half)', 'Swarm'],
  'Wolf': [13, 11, '2d8+2', '40 ft', 12, 15, 12, 3, 12, 6, '1/4', 'Bite +4, 2d4+2 piercing; Strength save DC 11 or knocked prone', 'Keen hearing and smell; pack tactics'],
  'Boar': [11, 11, '2d8+2', '40 ft', 13, 11, 12, 2, 9, 5, '1/4', 'Tusk +3, 1d6+1 slashing', 'Charge: +1d6 and Strength save DC 11 or prone; relentless once a rest'],
  'Black bear': [11, 19, '3d8+6', '40 ft, climb 30 ft', 15, 10, 14, 2, 12, 7, '1/2', 'Two attacks: bite +3, 1d6+2 piercing; claws +3, 2d4+2 slashing', 'Keen smell'],
  'Brown bear': [11, 34, '4d10+12', '40 ft, climb 30 ft', 19, 10, 16, 2, 13, 7, '1', 'Two attacks: bite +5, 1d8+4 piercing; claws +5, 2d6+4 slashing', 'Keen smell'],
  'Polar bear': [12, 42, '5d10+15', '40 ft, swim 30 ft', 20, 10, 16, 2, 13, 7, '2', 'Two attacks: bite +7, 1d8+5 piercing; claws +7, 2d6+5 slashing', 'Keen smell'],
  'Goat': [10, 4, '1d8', '40 ft', 12, 10, 11, 2, 10, 5, '0', 'Ram +3, 1d4+1 bludgeoning', 'Charge; sure-footed'],
  'Giant goat': [11, 19, '3d10+3', '40 ft', 17, 11, 12, 3, 12, 6, '1/2', 'Ram +5, 2d4+3 bludgeoning', 'Charge; sure-footed'],
  'Deer': [13, 4, '1d8', '50 ft', 11, 16, 11, 2, 14, 5, '0', 'Bite +2, 1d4 piercing', ''],
  'Draft horse': [10, 19, '3d10+3', '40 ft', 18, 10, 12, 2, 11, 7, '1/4', 'Hooves +6, 2d4+4 bludgeoning', ''],
  'Pony': [10, 11, '2d8+2', '40 ft', 15, 10, 13, 2, 11, 7, '1/8', 'Hooves +4, 2d4+2 bludgeoning', ''],
  'Rhinoceros': [11, 45, '6d10+12', '40 ft', 21, 8, 15, 2, 12, 6, '2', 'Gore +7, 2d8+5 bludgeoning', 'Charge: +2d8 and Strength save DC 15 or prone'],
  'Cat': [12, 2, '1d4', '40 ft, climb 30 ft', 3, 15, 10, 3, 12, 7, '0', 'Claws +0, 1 slashing', 'Keen smell'],
  'Jackal': [12, 3, '1d6', '40 ft', 8, 15, 11, 3, 12, 6, '0', 'Bite +1, 1d4-1 piercing', 'Keen hearing and smell'],
  'Giant weasel': [13, 9, '2d8', '40 ft', 11, 16, 10, 4, 12, 5, '1/8', 'Bite +5, 1d4+3 piercing', 'Keen hearing and smell'],
  'Bat': [12, 1, '1d4-1', '5 ft, fly 30 ft', 2, 15, 8, 2, 12, 4, '0', 'Bite +0, 1 piercing', 'Finds by sound'],
  'Hawk': [13, 1, '1d4-1', '10 ft, fly 60 ft', 5, 16, 8, 2, 14, 6, '0', 'Talons +5, 1 slashing', 'Keen sight'],
  'Blood hawk': [12, 7, '2d6', '10 ft, fly 60 ft', 6, 14, 10, 3, 14, 5, '1/8', 'Beak +4, 1d4+2 piercing', 'Keen sight; pack tactics'],
  'Owl': [11, 1, '1d4-1', '5 ft, fly 60 ft', 3, 13, 8, 2, 12, 7, '0', 'Talons +3, 1 slashing', 'Flies off without drawing a blow; keen hearing and sight'],
  'Raven': [12, 1, '1d4-1', '10 ft, fly 50 ft', 2, 14, 8, 2, 12, 6, '0', 'Beak +4, 1 piercing', ''],
  'Vulture': [10, 5, '1d8+1', '10 ft, fly 50 ft', 7, 10, 13, 2, 12, 4, '0', 'Beak +2, 1d4 piercing', 'Keen sight and smell; pack tactics'],
  'Lizard': [10, 2, '1d4', '20 ft, climb 20 ft', 2, 11, 10, 1, 8, 3, '0', 'Bite +0, 1 piercing', ''],
  'Giant lizard': [12, 19, '3d10+3', '30 ft, climb 30 ft', 15, 12, 13, 2, 10, 5, '1/4', 'Bite +4, 1d8+2 piercing', ''],
  'Crocodile': [12, 19, '3d10+3', '20 ft, swim 20 ft', 15, 10, 13, 2, 10, 5, '1/2', 'Bite +4, 1d10+2 piercing, and the bitten is grappled (escape DC 12)', 'Holds its breath 15 minutes'],
  'Frog': [11, 1, '1d4-1', '20 ft, swim 20 ft', 1, 13, 8, 1, 8, 3, '0', 'None', ''],
  'Giant toad': [11, 39, '6d10+6', '20 ft, swim 40 ft', 15, 13, 13, 2, 10, 3, '1', 'Bite +4, 1d10+2 piercing and 1d10 poison, and the bitten is grappled (escape DC 13); swallow', ''],
  'Poisonous snake': [13, 2, '1d4', '30 ft, swim 30 ft', 2, 16, 11, 1, 10, 3, '1/8', 'Bite +5, 1 piercing and 2d4 poison (Constitution save DC 10 for half)', ''],
  'Giant constrictor snake': [12, 60, '8d12+8', '30 ft, swim 30 ft', 19, 14, 12, 1, 10, 3, '2', 'Bite +6, 2d6+4 piercing; or constrict +6, 2d8+4 bludgeoning and grappled (escape DC 16)', ''],
  'Quipper': [13, 1, '1d4-1', 'swim 40 ft', 2, 16, 9, 1, 7, 2, '0', 'Bite +5, 1 piercing', 'Blood frenzy'],
  'Reef shark': [12, 22, '4d8+4', 'swim 40 ft', 14, 13, 13, 1, 10, 4, '1/2', 'Bite +4, 1d8+2 piercing', 'Pack tactics'],
  'Giant shark': [13, 126, '11d12+55', 'swim 50 ft', 23, 11, 21, 1, 10, 5, '5', 'Bite +9, 3d10+6 piercing', 'Blood frenzy'],
  'Giant crab': [15, 13, '3d8', '30 ft, swim 30 ft', 13, 15, 11, 1, 9, 3, '1/8', 'Claw +3, 1d6+1 bludgeoning', ''],
  'Stirge': [14, 2, '1d4', '10 ft, fly 40 ft', 4, 16, 11, 2, 8, 6, '1/8', 'Blood drain +5, 1d4+3 piercing, and it stays on', ''],
  'Darkmantle': [11, 22, '5d6+5', '10 ft, fly 30 ft', 16, 12, 13, 2, 10, 5, '1/2', 'Crush +5, 1d6+3 bludgeoning, and it wraps the head: blinded and unable to breathe (escape DC 13)', 'Looks like what it hangs among'],
  'Mimic': [12, 58, '9d8+18', '15 ft', 17, 12, 15, 5, 13, 8, '2', 'Pseudopod +5, 1d8+3 bludgeoning, and it sticks; bite +5, 1d8+3 piercing and 1d8 acid', 'Looks like an object; sticks to what touches it (escape DC 13)'],
  'Shrieker': [5, 13, '3d8', '0 ft', 1, 1, 10, 1, 3, 1, '0', 'None', 'Looks like what grows around it'],
  'Giant crocodile': [14, 85, '9d12+27', '30 ft, swim 50 ft', 21, 9, 17, 2, 10, 7, '5', 'Bite +8, 3d10+5 piercing and grappled (escape DC 16); tail +8, 2d8+5 bludgeoning, and Strength save DC 16 or prone', 'Hold breath']
};
const lore = fs.readFileSync(path.join(R, 'lore/bestiary.md'), 'utf8') + fs.readdirSync(path.join(R, 'lore/bestiary-additions')).map(f => fs.readFileSync(path.join(R, 'lore/bestiary-additions', f), 'utf8')).join('\n') + fs.readFileSync(path.join(R, 'lore/the-round-and-the-long-account.md'), 'utf8') + fs.readFileSync(path.join(R, 'lore/rooks-stair-quarry-supplement.md'), 'utf8') + fs.readFileSync(path.join(R, 'lore/CANON.md'), 'utf8');
const kinds = [], bad = [];
for (const ln of fs.readFileSync(path.join(R, 'data/rules/kinds.src.txt'), 'utf8').split('\n')) {
  if (!ln.trim() || ln[0] === '#') continue;
  const [name, tier, base, size, differs, counter, own] = ln.split('|');      // own (optional): the lore's own numbers, which stand over the footing's (the gravenback, O41)
  const key = name.replace(/^The /, '');
  if (!lore.toLowerCase().includes(key.toLowerCase())) bad.push('not in the lore: ' + name);
  if (base !== 'none' && !B[base]) { bad.push('no footing ' + base); continue; }
  const b = B[base];
  kinds.push({ name, tier, size, fights: base !== 'none' && !/does not fight|is not fought|never fought/.test(differs), footing: base === 'none' ? 'None. It is a sign or a hazard, not a fight.' : 'SRD 5.1: ' + base,
    block: b ? { armour_class: b[0], hit_points: b[1], hit_dice: b[2], speed: b[3], abilities: { str: b[4], dex: b[5], con: b[6], int: b[7], wis: b[8], cha: b[9] }, challenge: b[10], attacks: b[11], traits: b[12] || 'none' } : null,
    differs, counter, source: 'The kind, its tier and its counter are the lore\'s. The footing and what differs are new.' });
  if (own) { const o = JSON.parse(own), k = kinds[kinds.length - 1]; if (o.block) Object.assign(k.block, o.block); if (o.saves) k.block.saves = o.saves; if (o.withdraws) k.withdraws = o.withdraws; if (o.source) k.source = o.source; }
}
// the bands, from data/bands.json
const bands = JSON.parse(fs.readFileSync(path.join(R, 'data/bands.json')));
const list = Array.isArray(bands) ? bands : bands.bands;
const NPC = ['Bandit captain', 'Commoner', 'Guard', 'Bandit', 'Thug', 'Scout', 'Spy', 'Veteran', 'Acolyte', 'Priest', 'Noble'];
const bblocks = [];
for (const bd of list) {
  const f = bd.rules || bd.rules_footing || bd.footing || '';
  const found = NPC.filter(n => new RegExp('\\b' + n.replace(/s$/, '') + (n === 'Bandit' ? '(?! captain)' : ''), 'i').test(f));
  if (!found.length) { bad.push('band with no footing: ' + bd.name + ' :: ' + f); continue; }
  bblocks.push({ name: bd.name, zones: bd.zones, strength: bd.strength, leader: bd.leader, second: bd.second, the_data_says: f,
    blocks: found.map(n => ({ footing: 'SRD 5.1: ' + n, armour_class: B[n][0], hit_points: B[n][1], attacks: B[n][11], traits: B[n][12] || 'none', challenge: B[n][10] })),
    people: 'They are people: they have morale, names and dependants. They yield, bargain, run and come back with friends (lore). A band that loses its leader or half its number makes a Wisdom save (DC 12) or breaks.' });
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
fs.mkdirSync(path.join(R, 'data/rules'), { recursive: true });
fs.writeFileSync(path.join(R, 'data/rules/kinds.json'), JSON.stringify({ made: 'tools/gen_kinds.js', status: 'New to this game, approved by the owner (O39). Numbers are the open rules\' (SRD 5.1), checked line by line against two web copies of it (sitting 60); three speeds corrected. What the orks fled has no block, by design.', count: kinds.length, fighting: kinds.filter(k => k.fights).length, kinds, bands: bblocks }, null, 1));
let md = `# Rules blocks for every kind and band\n\nBuilt by \`tools/gen_kinds.js\` from \`kinds.src.txt\` and \`data/bands.json\`. ${kinds.length} kinds (${kinds.filter(k => k.fights).length} that fight, the rest signs and hazards) and ${bblocks.length} bands. The kinds, tiers and counters are the lore's. Each footing is a creature of the open rules (SRD 5.1) used for its numbers only; the creature keeps the bestiary's own look and ways. Numbers are the SRD 5.1\'s, checked line by line against two web copies of it in sitting 60 (Armour Class, hit points, hit dice, speed, abilities, challenge, every attack); three speeds were corrected (the Priest, the Black bear, the Crocodile). New to this game, approved by the owner (O39).\n\n**What the orks fled** has no block. That door stays shut.\n\n| Kind | Tier | Size | Footing | AC | HP | Speed | Attacks | What differs | Counter |\n|---|---|---|---|---|---|---|---|---|---|\n`;
for (const k of kinds) md += `| ${k.name} | ${k.tier} | ${k.size} | ${k.footing} | ${k.block ? k.block.armour_class : ''} | ${k.block ? k.block.hit_points : ''} | ${k.block ? k.block.speed : ''} | ${k.block && k.fights ? k.block.attacks : 'none'} | ${k.differs} | ${k.counter} |\n`;
md += `\n## The bands\n\n| Band | Strength | Leader | The data says | Blocks |\n|---|---|---|---|---|\n`;
for (const b of bblocks) md += `| ${b.name} | ${b.strength} | ${b.leader} | ${b.the_data_says} | ${b.blocks.map(x => `${x.footing.replace('SRD 5.1: ', '')}: AC ${x.armour_class}, HP ${x.hit_points}, ${x.attacks}`).join('<br>')} |\n`;
fs.writeFileSync(path.join(R, 'data/rules/kinds.md'), md);
console.log('kinds', kinds.length, 'fighting', kinds.filter(k => k.fights).length, 'bands', bblocks.length);
