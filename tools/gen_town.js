// Builds data/towns/brackenreach.json: what Brackenreach's builder draws, quarter by quarter. It sets the atlas's and the
// sheets' own words (quoted, found by search) beside every number the game uses, and all the numbers are new. Run:
// node tools/gen_town.js. Sitting 128 (R).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const lore = fs.readFileSync(path.join(ROOT, 'lore/blackfen-roads-and-towns.md'), 'utf8');
const atlas = (() => { const i = lore.indexOf('### Brackenreach'), j = lore.indexOf('###', i + 5); return lore.slice(i, j).trim().split('\n').filter((l) => l && !l.startsWith('#')); })();
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/regions/z3.json'), 'utf8')), L = R.lands.find((l) => l.plan === 'brackenreach');
if (!L) { console.error('Brackenreach is not laid in data/regions/z3.json: run node tools/gen_region.js z3 first'); process.exit(1); }
const rooms = [].concat(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/areas/z3-rooms.json'), 'utf8')).sheets).filter((s) => s.plan === 'brackenreach');
const sheet = (n) => { const s = rooms.find((q) => q.room === String(n)); return s ? { name: s.name, light: s.light, sound: s.sound, smell: s.smell, use: s.use, who: s.who, hunts: s.hunts } : null; };
const town = {
  made: 'tools/gen_town.js',
  status: 'The words under "atlas", "fabric" and each quarter\'s "sheet" are the lore\'s and the sheets\' own. Every number and every look under "draw" is new and unruled.',
  atlas, fabric: L.fabric,
  ground: { draw: { terrace_m: 0.1, ridge_rise_m: 2.6, ridge_edge_m: 14, square_rise_m: 1.0, drowned_floor_m: -2.5, river_bed_m: -3.8, bank_m: 8,
    why: 'The fabric: "One long street on a ridge above the river, with the market, warehouses and yards on the ground below it, where the water now stands." The fen\'s water stands at -1.8 m, so the Lower Market\'s floors lie about 0.7 m under it (wadeable, as by plank and boat) and the river about 2 m (not).' } },
  quarters: [
    { room: 1, sheet: sheet(1), draw: { toll_post: 'a small stone hut by the road, its door gone, the bar post standing with the bar raised and chained up', why: '"the old toll post, empty"' } },
    { room: 2, sheet: sheet(2), draw: { storeys: 3, storey_m: 2.7, front_m: [7, 11], depth_m: 11, chimneys_smoking_share: 0.4, ladders_share: 0.7, barricade: ['doors', 'cart beds and wheels', 'bridge planking'],
      why: 'The fabric: "Timber frame filled with brick, three storeys high"; "The ground floors are barricade"; "entered by ladders to its first-floor doors"; "Black timber, brown brick".' } },
    { room: 3, sheet: sheet(3), draw: { pens: 11, market_cross: 'a squat stone shaft on three worn steps, its head a plain block cut with the town\'s old measures, swept clean', well: 'a round stone well-head under a hinged board lid, chained and locked',
      why: '"the market cross"; "the empty pens"; "the locked well: its key is somebody\'s"; "a swept square".' } },
    { room: 4, sheet: sheet(4), draw: { stores: 'the plan\'s ten cells a row in two rows, each a roofless stone shell standing in water, its top ragged', planks: 'planks laid from shell to shell', boat: 1,
      why: '"roofless stores standing in water"; the fabric: "the Lower Market is crossed by plank and boat".' } },
    { room: 5, sheet: sheet(5), draw: { pits: 18, loft: 'a long two-storey drying loft, its upper walls open slats', chimneys: 3, chimney_m: 14,
      why: '"open pits; a dark drying loft; chimneys"; the fabric: "From the Causeway you see the warehouse gables first, black against the sky, and the tannery chimneys."' } },
    { room: 6, sheet: sheet(6), draw: { shed: 'a big open-sided timber shed, its roof broken and sagging, propped at one end', timber_stacks: 5,
      why: '"dim under a failing roof"; "the stacked timber: the best seasoned in the fen".' } },
    { room: 7, sheet: sheet(7), draw: { piers: 5, pier_top_m: 3.0, rope: 'one rope, pier to pier, sagging between',
      why: '"Five stone piers and a rope, hand over hand above fast water"; the atlas: "later occupants stripped the bridge for defenses".' } },
    { room: 8, sheet: sheet(8), draw: { workshops: ['a smithy', 'a cooperage'], ropewalk_m: [280, 6], greymaw_tracks: 'at the ropewalk\'s door',
      why: '"Cut-off workshops: smithy, cooperage, a ropewalk with its long shed intact. Greymaw den in the ropewalk."' } },
    { room: 9, sheet: sheet(9), draw: { weir: 'a line of dressed blocks across the stream, broken through in the middle, the water white through the gap',
      why: '"The broken weir upstream, where the river comes down in a white roar."' } }
  ]
};
fs.mkdirSync(path.join(ROOT, 'data/towns'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data/towns/brackenreach.json'), JSON.stringify(town, null, 1) + '\n');
console.log('brackenreach: atlas lines', atlas.length, '| quarters', town.quarters.length, '| sheets found', town.quarters.filter((q) => q.sheet).length);
