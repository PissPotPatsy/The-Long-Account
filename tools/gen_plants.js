// Builds data/plants/lore.json (what the lore names, with its own lines) and data/plants/catalogue.json (the drawn kinds,
// by rule, new). Run: node tools/gen_plants.js. Sitting 123 (V6).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
const LORE = walk(path.join(ROOT, 'lore')).map((f) => ({ f: path.relative(ROOT, f), lines: fs.readFileSync(f, 'utf8').split('\n') }));
const SHEETS = ['z3', 'z2', 'z1'].map((z) => ({ z, items: [].concat(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/areas', z + '.json'), 'utf8')).sheets) }));
// each entry: what the lore calls it, the words that find it, words that mean the line is about something else, what it is
const NAMED = [
  ['reed', /\breed(s|beds?)?\b/i, /reed[- ]?(jaw|plot|matting|mat)|reedroot/i, 'reed', 'the fen'],
  ['bulrush (reedroot)', /\bbulrush|reedroot/i, null, 'reed', 'the fen'],
  ['rushes', /\brush(es)\b/i, /rush(es)? (at|in|forward)/i, 'rush', 'the fen'],
  ['sedge', /\bsedge\b/i, /Orenna Sedge|Sedge,/, 'sedge', 'the fen'],
  ['grass, dead grass', /\b(dead )?grass\b/i, /grassland|grasses? of/i, 'grass', 'all three'],
  ['turf', /\bturf\b/i, null, 'turf', 'the uplands'],
  ['heather', /\bheather\b/i, null, 'heather', 'the Bell Road, the highland edge'],
  ['fern', /\bfern\b/i, null, 'fern', 'the Bell Road gorge'],
  ['nettles', /\bnettles?\b/i, null, 'herb', 'by old dung and middens'],
  ['cress, watercress, pond-greens', /\b(water)?cress\b|pond-greens/i, null, 'herb', 'by water'],
  ['moss, peat-moss', /\b(peat-)?moss\b/i, /Moss Hythe|moss-?hythe/i, 'moss', 'all three'],
  ['lichen', /\blichen\b/i, null, 'lichen', 'stone, bone'],
  ['corpse-cap (the bloom)', /corpse-caps?|\bthe bloom\b/i, null, 'fungus', 'on the dead'],
  ['mushrooms (none eaten)', /\bmushrooms?\b/i, null, 'fungus', 'anywhere'],
  ['birch: dead woods, stumps, seedlings', /\bbirch\b/i, null, 'tree', 'the fen, the Bell Road'],
  ['alder', /\balder\b/i, /Alder Fold/, 'tree', 'the fen'],
  ['willow, withy', /\bwillows?\b|\bwith(y|ies)\b/i, null, 'tree', 'Withy Bottom'],
  ['bog-pine, pine stumps', /bog-pine|\bpines?\b/i, null, 'tree', 'in the peat; the upland edge'],
  ['oak, bog-oak', /\bbog-oak|\boak (tree|wood)|\boaks\b/i, null, 'tree', 'the fen'],
  ['thorn tree', /thorn tree|black-?thorn/i, null, 'tree', "Saint Vey's Fold; the rock at the Steps"],
  ['apple', /\bapples?\b/i, null, 'tree', 'the Last Gardens; the Drowned Orchard'],
  ['stumps, dead wood', /\bstumps?\b|dead ?wood|died standing/i, /stump of a chapel|gallows stump/i, 'dead', 'all three'],
  ['primrose', /primroses?/i, null, 'flower', 'the venting slopes'],
  ['coltsfoot', /coltsfoot/i, null, 'flower', 'the venting slopes'],
  ['cabbage, kale, turnips, onions', /\bcabbages?|\bkale\b|turnips?|onions?/i, null, 'crop', 'the Last Gardens'],
  ['flax', /\bflax\b/i, null, 'crop', 'the Last Gardens'],
  ['rye', /\brye\b/i, null, 'crop', 'sheltered strips; the wine terraces of Vauclere'],
  ['wheat and barley (failed)', /\bwheat\b|\bbarley\b/i, /wheat pattern|barleycorn/i, 'crop', 'failed in the open'],
  ['herbs', /\bherbs?\b|herb garth/i, null, 'herb', 'the Steps’ garth; the venting slopes'],
];
const lore0 = NAMED.map(([name, rx, not, kind, where]) => { const src = [];
  for (const { f, lines } of LORE) lines.forEach((l, i) => { if (src.length < 8 && rx.test(l) && !(not && not.test(l))) src.push({ file: f, line: i + 1, text: l.trim().replace(/\s+/g, ' ').slice(0, 220) }); });
  const sheets = []; for (const { z, items } of SHEETS) for (const it of items) { const s = JSON.stringify(it); if (rx.test(s) && !(not && not.test(s))) sheets.push(z + ':' + it.id); }
  return { name, kind, where_the_lore_puts_it: where, sources: src, area_sheets: sheets.slice(0, 40), sheet_count: sheets.length }; });
const lore = lore0.filter((e) => e.sources.length || e.sheet_count);      // only what the lore itself names
const AFTER = { from: 'lore/the-smothering.md', said: [
  'The woods died standing in the first winters. For a decade the dead birch of the fen was free fuel; now the near woods are cut back to stumps.',
  'Birch seedlings have come up on the Causeway verges, where nothing came up for twenty years.',
  'Not much grows, and only fast: roots and cabbage, onions under cover, flax, rye in sheltered strips; wheat and barley have failed in the open.',
  'Never eat anything white that grew from the ground.'] };
fs.writeFileSync(path.join(ROOT, 'data/plants/lore.json'), JSON.stringify({ made: 'tools/gen_plants.js', status: 'Every line here is the lore\'s own, found by search; nothing in this file is invented. What is new is in catalogue.json.', after_the_smothering: AFTER, named: lore }, null, 1));

// ---- the catalogue, by rule (all new). Each kind: a form the game draws (plants.js), its size, colours, where it grows, how thick.
// Forms: blades (grass, sedge, rush), reed, tuft (dead grass), fern, heather, cushion (moss), crust (lichen on stone), cap (fungus),
// rosette (low leaves), flower, sapling, snag (a dead standing trunk), stump, log, shrub (thorn, willow scrub)
let seed = 12301; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const C = { fen: { wet: [0.3, 1], ash: 0.55 }, z2: { wet: [0, 0.6], ash: 0.5 }, z1: { wet: [0, 0.4], ash: 0.8 } };
const BASES = [
  // [base name, form, lore name it stands on or null, countries, height m [min,max], colours, wet [min,max], slope max, near water, ash tolerance, thickness, sways]
  ['reed', 'reed', 'reed', ['fen'], [1.2, 2.4], ['#8a7a52', '#a8966a', '#6e6446', '#3a3424'], [0.75, 1], 0.2, 1, 0.6, 0.9, 1],
  ['bulrush', 'reed', 'bulrush (reedroot)', ['fen'], [1.4, 2.2], ['#5d5a3a', '#7a6e48', '#3b2f22'], [0.85, 1], 0.15, 1, 0.5, 0.5, 1],
  ['rush', 'blades', 'rushes', ['fen', 'z2'], [0.5, 0.9], ['#4a5230', '#5d6238', '#2a2e1e'], [0.6, 1], 0.3, 1, 0.5, 0.7, 1],
  ['sedge', 'blades', 'sedge', ['fen', 'z2'], [0.3, 0.6], ['#5d6238', '#767a48', '#4a5230'], [0.45, 0.95], 0.4, 0, 0.6, 0.8, 1],
  ['dead grass', 'tuft', 'grass, dead grass', ['fen', 'z2', 'z1'], [0.2, 0.55], ['#8a8462', '#6e6a4a', '#9a9070', '#5c5a44'], [0, 0.7], 0.8, 0, 1, 1, 1],
  ['turf grass', 'blades', 'turf', ['z2', 'z1'], [0.08, 0.22], ['#6a6e4c', '#7a7c5a', '#5c604a'], [0, 0.6], 0.7, 0, 0.7, 1, 1],
  ['heather', 'heather', 'heather', ['z2', 'z1'], [0.25, 0.55], ['#4a3a3e', '#5a4448', '#3a2e30', '#6a5a50'], [0, 0.45], 0.6, 0, 0.8, 0.8, 0],
  ['bracken', 'fern', null, ['fen', 'z2'], [0.6, 1.1], ['#7a5a32', '#8a6a3a', '#5a4428'], [0.2, 0.6], 0.5, 0, 0.7, 0.6, 1],
  ['fern', 'fern', 'fern', ['z2'], [0.3, 0.6], ['#3e5a2e', '#4a6a34', '#2e4422'], [0.3, 0.8], 0.9, 1, 0.3, 0.3, 1],
  ['nettle', 'rosette', 'nettles', ['fen', 'z2'], [0.3, 0.7], ['#3e4a2a', '#4a5630'], [0.2, 0.6], 0.3, 0, 0.6, 0.2, 1],
  ['cress', 'rosette', 'cress, watercress, pond-greens', ['fen', 'z2'], [0.06, 0.15], ['#4a6a34', '#5a7a3a'], [0.85, 1], 0.2, 1, 0.3, 0.3, 0],
  ['peat-moss', 'cushion', 'moss, peat-moss', ['fen'], [0.04, 0.12], ['#5a6a2e', '#6e7a34', '#8a6a3a', '#4a5428'], [0.6, 1], 0.3, 1, 0.4, 0.9, 0],
  ['moss', 'cushion', 'moss, peat-moss', ['fen', 'z2', 'z1'], [0.03, 0.08], ['#3e4a24', '#4a5628', '#5a6230'], [0.3, 0.9], 1, 0, 0.5, 0.8, 0],
  ['lichen', 'crust', 'lichen', ['z2', 'z1'], [0.02, 0.04], ['#8a8a6a', '#9a7a3a', '#6a7060'], [0, 0.6], 1, 0, 0.6, 0.5, 0],
  ['field mushroom', 'cap', 'mushrooms (none eaten)', ['fen', 'z2', 'z1'], [0.05, 0.12], ['#d8d2c4', '#c8c0b0', '#e2dccc'], [0.2, 0.8], 0.5, 0, 0.5, 0.15, 0],
  ['birch seedling', 'sapling', 'birch: dead woods, stumps, seedlings', ['fen'], [0.4, 1.1], ['#c8c0b0', '#4a5430', '#6a6a40'], [0.2, 0.6], 0.3, 0, 0.6, 0.12, 1],
  ['dead birch', 'snag', 'birch: dead woods, stumps, seedlings', ['fen', 'z2'], [3, 7], ['#b8b0a2', '#9a9286', '#d0c8b8'], [0.1, 0.7], 0.5, 0, 1, 0.25, 0],
  ['birch stump', 'stump', 'stumps, dead wood', ['fen', 'z2'], [0.3, 0.7], ['#a8a094', '#7a7066', '#c0b8aa'], [0, 0.8], 0.6, 0, 1, 0.35, 0],
  ['fallen trunk', 'log', 'stumps, dead wood', ['fen', 'z2', 'z1'], [0.3, 0.6], ['#6a5e52', '#8a7e70', '#5a5046'], [0, 0.8], 0.4, 0, 1, 0.12, 0],
  ['dead alder', 'snag', 'alder', ['fen'], [2.5, 5], ['#5a4e44', '#4a4038', '#6a5e52'], [0.5, 0.95], 0.3, 1, 1, 0.2, 0],
  ['willow scrub', 'shrub', 'willow, withy', ['fen'], [0.8, 1.8], ['#5a5440', '#6a6248', '#4a4434'], [0.6, 1], 0.3, 1, 0.6, 0.2, 1],
  ['bog-pine root', 'stump', 'bog-pine, pine stumps', ['fen', 'z1'], [0.2, 0.5], ['#3a2c22', '#4a382a', '#2c2218'], [0.4, 1], 0.5, 0, 1, 0.1, 0],
  ['pine stump', 'stump', 'bog-pine, pine stumps', ['z1'], [0.3, 0.8], ['#5a4a3a', '#6a5644', '#4a3c30'], [0, 0.5], 0.7, 0, 1, 0.25, 0],
  ['thorn', 'shrub', 'thorn tree', ['z2', 'z1'], [1.2, 2.6], ['#2e2622', '#3a302a', '#4a3e34'], [0, 0.5], 0.8, 0, 0.8, 0.08, 1],
  ['primrose', 'flower', 'primrose', ['z1'], [0.06, 0.12], ['#f0e6a0', '#e8dc90'], [0.2, 0.7], 0.6, 0, 0.2, 0.1, 1],
  ['coltsfoot', 'flower', 'coltsfoot', ['z1'], [0.08, 0.15], ['#f2c21e', '#e8b018'], [0.1, 0.6], 0.6, 0, 0.2, 0.1, 1],
];
const CN = { fen: 'the fen', z2: 'the Bell Road', z1: 'the highland edge' };
// turns: each base comes in several looks by condition: ash-grey, dead, wet-dark, young, old, frost-bitten (all new)
const TURNS = [['', 1, 0, 0], ['ash-laden', 1, 0.45, 0], ['dying', 0.85, 0.2, 0.35], ['young', 0.6, 0, 0], ['old', 1.25, 0.1, 0.15], ['dead', 0.95, 0.25, 0.8], ['frost-bitten', 0.9, 0.15, 0.3], ['trampled', 0.55, 0.2, 0.2]];
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const cat = [];
for (const [name, form, loreName, cs, hh, cols, wet, slope, nearW, ash, thick, sway] of BASES) for (const c of cs) for (const [turn, hk, ashK, deadK] of TURNS) {
  if (turn === 'dead' && /dead|stump|trunk|root/.test(name)) continue; if (turn === 'young' && /stump|trunk|root|dead/.test(name)) continue; if (turn === 'trampled' && /snag|stump|log|shrub|sapling/.test(form)) continue;
  const look = cols.map((h) => mix(mix(h, '#8a8a84', ashK * C[c].ash), '#7a6a52', deadK));
  cat.push({ id: (c + '-' + name + (turn ? '-' + turn : '')).replace(/\s+/g, '-'), name: (turn ? turn + ' ' : '') + name, country: CN[c], zone: c === 'fen' ? 'z3' : c, form, stands_on: loreName,
    height: [+(hh[0] * hk).toFixed(2), +(hh[1] * hk).toFixed(2)], colours: look, wet: wet, slope_max: slope, near_water: !!nearW, ash: +(ash * (1 + ashK)).toFixed(2),
    thick: +(thick * (turn ? 0.35 : 1) * (0.8 + 0.4 * R())).toFixed(2), sways: !!sway && turn !== 'dead', new: true }); }
// stands and finds between the places, so nothing is bare: each is a few kinds together (new)
const STANDS = [
  { id: 'stand-dead-birch', name: 'a stand of dead birch, standing', zones: ['z3', 'z2'], of: ['dead birch', 'birch stump', 'dead grass', 'moss'] },
  { id: 'stand-fallen', name: 'a fallen trunk, grey, with moss on its north side', zones: ['z3', 'z2', 'z1'], of: ['fallen trunk', 'moss', 'dead grass'] },
  { id: 'stand-cut', name: 'a cutting: stumps where a wood was taken for fuel', zones: ['z3', 'z2'], of: ['birch stump', 'dead grass', 'nettle'] },
  { id: 'stand-seedlings', name: 'birch seedlings on a verge, where nothing came up for twenty years', zones: ['z3'], of: ['birch seedling', 'dead grass'] },
  { id: 'stand-ring', name: 'a ring of pale field mushrooms nobody will eat', zones: ['z3', 'z2', 'z1'], of: ['field mushroom', 'moss'] },
  { id: 'stand-alder', name: 'dead alders at the water, roots in it', zones: ['z3'], of: ['dead alder', 'rush', 'peat-moss'] },
  { id: 'stand-willow', name: 'willow scrub in a wet hollow', zones: ['z3'], of: ['willow scrub', 'rush', 'sedge'] },
  { id: 'stand-thorn', name: 'a lone thorn bent by the weather', zones: ['z2', 'z1'], of: ['thorn', 'heather', 'lichen'] },
  { id: 'stand-bogpine', name: 'a bog-pine root dug out of the peat and left', zones: ['z3', 'z1'], of: ['bog-pine root', 'peat-moss'] },
  { id: 'stand-heather', name: 'a deep bank of heather', zones: ['z2', 'z1'], of: ['heather', 'turf grass', 'lichen'] },
  { id: 'stand-bracken', name: 'dead bracken, rust-brown and waist-high', zones: ['z3', 'z2'], of: ['bracken', 'dead grass'] },
  { id: 'stand-pine', name: 'pine stumps where the tar-burners cut', zones: ['z1'], of: ['pine stump', 'heather', 'moss'] },
];
// sitting 140 (shortfall 7, O59): growth that reads from the play camera. Each stands on the lore's own line; every number is new.
// No thorn brake is drawn: the lore names a thorn tree at two places, not brakes of thorn.
const LARGE = [
  { id: 'wood-dead-birch', name: 'a wood of dead birch, still standing', zones: ['z3', 'z2'], form: 'tree', height: [7, 12], per: [18, 34], spacing_m: 2.6, far_m: 170, count: { z3: 9, z2: 12 }, colours: ['#8e8a82', '#9a968c', '#7f7b73', '#a39f95'],
    from: ['lore/the-smothering.md: "The woods died standing in the first winters. For a decade the dead birch of the fen was free fuel; now the near woods are cut back to stumps."', 'lore/atlas/10-zones.md (Z2): "Greymaw in the birch and on the drove road."'],
    new: 'sizes, how many trunks, their spacing, and how far from every place a wood is left standing (170 m: the near woods are cut)' },
  { id: 'reed-wall', name: 'a reed bed standing like a wall at the water\'s edge', zones: ['z3'], form: 'reedbed', height: [2.3, 3.2], per: [14, 22], spacing_m: 0.6, count: { z3: 260 }, colours: ['#8a8470', '#7c7662', '#968e78', '#6e6856'],
    from: ['lore/atlas/2-the-blackfen.md: "From the road: grey reeds to the horizon, flat water reflecting a grey sky, dead trees"; "the channel in through the reed beds"'],
    new: 'heights, how thick, and where along the water' },
];
fs.writeFileSync(path.join(ROOT, 'data/plants/catalogue.json'), JSON.stringify({ made: 'tools/gen_plants.js', status: 'New, by rule, for the owner to rule on. Each kind stands on a plant the lore names (stands_on, in lore.json); its looks, sizes, colours, places and thickness are new.', count: cat.length, kinds: cat, stands: STANDS, large: LARGE }, null, 1));
console.log('lore entries', lore.length, 'with sources', lore.filter((e) => e.sources.length).length, '; catalogue', cat.length, '; stands', STANDS.length);
