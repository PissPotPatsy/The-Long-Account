// Builds data/life/lore.json (what the lore says lives where, with its own lines) and data/life/catalogue.json (what the game
// draws, by rule, mostly new). Run: node tools/gen_life.js. Sitting 124 (V7).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
const SHEETS = ['z3', 'z2', 'z1'].flatMap((z) => ['', '-rooms'].flatMap((s) => { try { return [].concat(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/areas', z + s + '.json'), 'utf8')).sheets).map((it) => ({ z, it })); } catch (e) { return []; } }));
const sheetText = (it) => [it.name, it.light, it.sound, it.smell, JSON.stringify(it.use || []), JSON.stringify(it.finds || []), JSON.stringify(it.hunts || [])].join(' | ');
const trim = (s) => s.trim().replace(/\s+/g, ' ').replace(/\*\*/g, '').slice(0, 240);
// find an entry by its heading and pull its own lines: the heading, how it looks, where it lives, when it sleeps
function entry(file, heading) { const L = read(file), i = L.findIndex((l) => /^#{2,3} /.test(l) && l.replace(/^#+ /, '').trim().toLowerCase() === heading.toLowerCase()); if (i < 0) throw new Error('no entry ' + heading + ' in ' + file);
  const out = { file, line: i + 1, heading: L[i].replace(/^#+ /, '').trim(), lines: [] }; for (let j = i + 1; j < L.length && !/^#{2,3} /.test(L[j]); j++) if (/How it looks|Body\b|Measures|Ground\.|Habitat|Sleep|Temperament|Signs/.test(L[j]) && L[j].trim()) out.lines.push({ line: j + 1, text: trim(L[j]) });
  return out; }
const B = 'lore/bestiary.md', A1 = 'lore/bestiary-additions/1-monsters-animals.md', A2 = 'lore/bestiary-additions/2-birds-lizards.md', A3 = 'lore/bestiary-additions/3-fish-insects.md';
// [id, file, heading, sheet words, zones, how it is placed, form, when, why here (the lore's word for the place, or "new")]
const KINDS = [
  ['gallows-heron', B, 'Gallows Herons', /heron/i, ['z3'], 'sky over water', 'heron', 'day', 'Habitat: meres, rivers, flooded towns. Already drawn standing where a sheet names them; flying across the fen is new.'],
  ['harrow-eel', B, 'Harrow eels', /\beels?\b/i, ['z3'], 'rises in water', 'rise', 'night+dusk', 'Habitat: meres, sluices. Seen only as a ring on still water at dusk and night (new).'],
  ['mere-strider', A3, 'Mere-strider', /strider/i, ['z3'], 'on still water', 'strider', 'day', 'Ground: meres, delphs, the Measures.'],
  ['moth-hawk', A3, 'Moth-hawk', /moth-hawk/i, ['z3'], 'over water', 'darter', 'day', 'Ground: meres, the Causeway, the Measures.'],
  ['fogmidge', A3, 'Fogmidge', /midge/i, ['z3'], 'over wet ground in still weather', 'swarm', 'still', 'Ground: the whole fen in still weather.'],
  ['weir-otter', A1, 'Weir-otter', /otters?/i, ['z3'], 'where a sheet names otters', 'swimmer', 'dusk+night+day', 'Ground: weirs, sluices, eel garths, the Causeway\'s delphs; z3 sheets name otters.'],
  ['tar-toad', A2, 'Tar-toad', /\btoads?\b|\bpeat\b|turf stack/i, ['z3'], 'at peat cuttings and turf stacks', 'hopper', 'dusk+night', 'Ground: peat cuttings, turf stacks, cellars.'],
  ['ash-rat', B, 'Ash-rats', /\brats?\b|\bstores?\b|granar|cellar|\bdrains?\b/i, ['z3', 'z2', 'z1'], 'at houses with a fire and at stores', 'rat', 'any', 'Habitat: drains, granaries, stores, sheds, the Watchhouse cellar.'],
  ['lychfly', A3, 'Lychfly', /\bflies\b|\bpit\b|\bfold\b/i, ['z3', 'z2', 'z1'], 'at pits and folds', 'flies', 'day', 'Ground: pits, drains, folds, shut houses.'],
  ['ash-moth', B, 'Ash-moths', /moths?/i, ['z3', 'z2', 'z1'], 'round every lit fire at night', 'moths', 'night+dusk', 'Habitat: anywhere a fire burns.'],
  ['eave-bat', A1, 'Eave-bat', /\bbats?\b|\btower\b|\bbarn\b|Roofed Mile/i, ['z2', 'z1'], 'round towers and barns', 'bat', 'dusk+night', 'Ground: towers, barns, the Roofed Mile, the Moth Barn.'],
  ['mothowl', A2, 'Mothowl', /\bowls?\b/i, ['z2', 'z1'], 'near houses that burn a light', 'owl', 'night', 'Ground: wherever people burn a light: waystations, bothies, the towers.'],
  ['stack-crane', A2, 'Stack-crane', /Coldbarrow/i, ['z1'], 'on Coldbarrow\'s roofs', 'crane', 'day', 'Ground: cold chimneys: Coldbarrow among them. Standing on its roofs (no cold chimney is drawn) is new.'],
  ['ventlark', A2, 'Ventlark', /\blarks?\b/i, ['z1'], 'over the venting slopes', 'lark', 'day', 'Ground: the venting slopes, warm slag; z1 sheets name the lark.'],
  ['gallows-heron-standing', B, 'Gallows Herons', /heron/i, ['z3'], 'standing at the water in threes to sixes, all facing one way', 'heron-stand', 'any', 'Signs: several herons standing still and facing one way. Sleep: at night, standing in shallow water (sitting 140, shortfall 7: so they show from the play camera).'],
  ['lych-rook', A2, 'Lych-rook', /grave|burial|corpse|\bbier\b|charnel|\bpyre\b|carriers' pit|rook's stair|limewalk/i, ['z3', 'z2'], 'circling over the burial grounds, the Corpseway and Rook\'s Stair', 'flock', 'day+dusk', 'Ground: the Corpseway, burial grounds, Rook\'s Stair, the Limewalks (sitting 140, shortfall 7: a flock in the air, not the hunters on the ground).'],
  ['vent-adder', A2, 'Vent-adder', /\badders?\b/i, ['z1'], 'on warm stone of the venting slopes and the flower ground', 'adder', 'day', 'Ground: the venting slopes, the flower ground, warm scree; z1 sheets name adders.'],
];
const lore = KINDS.map(([id, file, heading, rx, zones, place, form, when, why]) => { const e = entry(file, heading); const sh = SHEETS.filter(({ it }) => rx.test(sheetText(it))).map(({ z, it }) => it.id);
  return { id, name: e.heading, file: e.file, line: e.line, lines: e.lines.slice(0, 5), zones, placed: place, why, sheets_naming: sh.slice(0, 30), sheet_count: sh.length }; });
// the signs of people the sheets name, by word
const SIGNS = [['smoke', /\bsmoke\b/i], ['washing', /\bwashing\b/i], ['dung, middens', /\bdung\b|midden/i], ['footprints, prints', /footprints?|\bprints\b/i], ['tools left', /\btools?\b|spade/i], ['carts', /\bcart\b/i], ['cairns', /\bcairn\b/i], ['graves', /\bgraves?\b/i], ['tracks in the ground', /\btracks\b/i]];
const signs = SIGNS.map(([what, rx]) => { const sh = SHEETS.filter(({ it }) => rx.test(sheetText(it))); return { what, sheets: sh.slice(0, 40).map(({ z, it }) => ({ id: it.id, z, name: it.name, text: trim(sheetText(it).split(' | ').find((t) => rx.test(t)) || '') })), count: sh.length }; });
fs.mkdirSync(path.join(ROOT, 'data/life'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data/life/lore.json'), JSON.stringify({ made: 'tools/gen_life.js', status: 'The lines here are the lore\'s own and the sheets\' own, found by search. The "why" and "placed" fields say which placements are new.', kinds: lore, signs }, null, 1));

// ---- the catalogue (all numbers new): how each kind is drawn and how many
const FORM = {
  heron: { size: 1.2, colour: '#8b8f8c', sites: 'water', per: [1, 1], count: { z3: 14 }, flee: 0 },
  rise: { size: 0.6, colour: '#1a1c1a', sites: 'water', per: [1, 1], count: { z3: 70 }, flee: 0 },
  strider: { size: 0.15, colour: '#2a2620', sites: 'water', per: [4, 9], count: { z3: 40 }, flee: 3 },
  darter: { size: 0.12, colour: '#4a5a52', sites: 'water', per: [1, 3], count: { z3: 40 }, flee: 2 },
  swarm: { size: 0.004, colour: '#77766a', sites: 'wet', per: [1, 1], count: { z3: 60 }, flee: 0 },
  swimmer: { size: 1.2, colour: '#2b241c', sites: 'sheet', per: [1, 3], count: { z3: 12 }, flee: 9 },
  hopper: { size: 0.15, colour: '#2c241a', sites: 'sheet+wet', per: [2, 5], count: { z3: 40 }, flee: 2.5 },
  rat: { size: 0.3, colour: '#5a5650', sites: 'houses+sheet', per: [2, 5], count: { z3: 40, z2: 60, z1: 40 }, flee: 5 },
  flies: { size: 0.012, colour: '#2f5a34', sites: 'sheet', per: [1, 1], count: { z3: 10, z2: 12, z1: 6 }, flee: 0 },
  moths: { size: 0.12, colour: '#9a968c', sites: 'fires', per: [1, 1], count: { z3: 40, z2: 60, z1: 40 }, flee: 0 },
  bat: { size: 0.12, colour: '#211c1a', sites: 'sheet', per: [5, 12], count: { z2: 20, z1: 8 }, flee: 0 },
  owl: { size: 0.2, colour: '#8a7a64', sites: 'houses', per: [1, 1], count: { z2: 10, z1: 6 }, flee: 6 },
  crane: { size: 1.2, colour: '#bdbab2', sites: 'roofs', per: [1, 1], count: { z1: 12 }, flee: 0 },
  lark: { size: 0.15, colour: '#6a5e4a', sites: 'sheet', per: [2, 5], count: { z1: 16 }, flee: 7 },
  'heron-stand': { size: 1.2, colour: '#737874', sites: 'water', per: [3, 6], count: { z3: 34 }, flee: 0 },
  flock: { size: 0.42, colour: '#151517', sites: 'sheet', per: [16, 26], count: { z3: 4, z2: 5 }, flee: 0 },
  adder: { size: 0.6, colour: '#2c2a22', sites: 'sheet', per: [1, 2], count: { z1: 10 }, flee: 2.5 },
};
const kinds = lore.map((k) => { const f = KINDS.find((q) => q[0] === k.id)[6]; return { id: k.id, name: k.name, form: f, zones: k.zones, when: KINDS.find((q) => q[0] === k.id)[7].split('+'), sheet_words: String(KINDS.find((q) => q[0] === k.id)[3]).slice(1).replace(/\/i$/, ''), ...FORM[f], status: 'new: form, size, colour, count, sites and when' }; });
// the signs of people and the sights between places (all new): what each is made of, by country
const SIGNS_DRAWN = [
  { id: 'midden', what: 'a midden by a house that keeps a fire: ash, bones, shells, broken crock', zones: ['z3', 'z2', 'z1'], near: 'smoke', share: 1 },
  { id: 'fuel', what: 'the fuel by the door: a stack of peat turves in the fen (its fuel), split birch elsewhere (the Smothering\'s dead woods)', zones: ['z3', 'z2', 'z1'], near: 'smoke', share: 0.85 },
  { id: 'washing', what: 'a line between two posts with cloths on it', zones: ['z3', 'z2', 'z1'], near: 'smoke', share: 0.6 },
  { id: 'tools', what: 'a spade, a bucket, a barrow, a stool, left out by a door', zones: ['z3', 'z2', 'z1'], near: 'smoke', share: 0.8 },
  { id: 'path', what: 'a path worn bare from a house with a fire to the nearest way', zones: ['z3', 'z2', 'z1'], near: 'smoke', share: 1 },
  { id: 'footprints', what: 'footprints in soft ground along the ways near the houses', zones: ['z3', 'z2', 'z1'], near: 'smoke+soft', share: 1 },
];
const SIGHTS = {
  z3: [['peat-stack', 'an old peat stack, half fallen, the turves grey (the tar-toad\'s ground)'], ['hurdle', 'a withy hurdle down in the grass'], ['cairn', 'a cairn of stones (the sheets name cairns)'], ['eel-trap', 'a rotted wicker eel trap on the bank'], ['bones', 'a beast\'s bones picked clean']],
  z2: [['cairn', 'a cairn of stones'], ['wall-run', 'a run of fallen drystone wall'], ['bones', 'a sheep\'s bones in the lee of a stone (the Wether Bield\'s kind)'], ['cartwheel', 'a cartwheel, spokes broken'], ['marker', 'a boundary stone, its cut worn']],
  z1: [['cairn', 'a cairn of stones'], ['ring', 'a low ring of stones, a shepherd\'s lie-up'], ['bones', 'bones in the scree'], ['marker', 'a boundary stone, its cut worn'], ['wall-run', 'a run of fallen drystone wall']],
};
fs.writeFileSync(path.join(ROOT, 'data/life/catalogue.json'), JSON.stringify({ made: 'tools/gen_life.js', status: 'All new and unruled, but for the kinds themselves and the grounds the lore gives them (lore.json).', count: kinds.length, kinds, signs: SIGNS_DRAWN, sights: SIGHTS, reach_m: 69 }, null, 1));
console.log('kinds', kinds.length, 'lore', lore.map((k) => k.id + ':' + k.sheet_count).join(' '), '| signs', signs.map((s) => s.what + ':' + s.count).join(' '));
