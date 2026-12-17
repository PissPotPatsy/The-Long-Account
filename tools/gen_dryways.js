// Builds data/dryways/dry-ways.json: what the game draws of Low Harrow's dry ways in Z3 (sitting 131, R; shortfall 4). The lore's and the
// sheets' own words are quoted beside every rule; every number under "draw" is new and unruled. The drowned town (the plan's sheet 1)
// is Z4's and is not drawn here. O41: "Low Harrow's dry ways lie south of the Causeway, as the zone sheet has them". Run:
// node tools/gen_dryways.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const atlas = fs.readFileSync(path.join(ROOT, 'lore/atlas/2-the-blackfen.md'), 'utf8'), zones = fs.readFileSync(path.join(ROOT, 'lore/atlas/10-zones.md'), 'utf8');
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/regions/z3.json'), 'utf8'));
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/areas/z3.json'), 'utf8')).sheets, RS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/areas/z3-rooms.json'), 'utf8')).sheets;
const quote = (txt, s) => { if (!txt.includes(s)) { console.error('not found in the lore: ' + s); process.exit(1); } return s; };
const sheetSays = (id, s) => { const sh = [...S, ...RS].find((q) => q.id === id); if (!sh || !JSON.stringify(sh).includes(s)) { console.error('not on sheet ' + id + ': ' + s); process.exit(1); } return id + ': "' + s + '"'; };
// the atlas's table rows for the two ways (Z3), matched to the region's routes by their points
const row = (name) => { const m = zones.match(new RegExp('\\| ' + name.replace(/'/g, "'") + ' \\| rope \\| ([^|]+)\\|')); if (!m) { console.error('no atlas row: ' + name); process.exit(1); } return m[1].trim().split(/\s+/).map((p) => p.split(',').map(Number)); };
const match = (pts) => { const r = R.routes.find((q) => q.pts.length === pts.length && q.pts.every((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) < 2)); if (!r) { console.error('no route matches ' + JSON.stringify(pts)); process.exit(1); } return r.id; };
const dw = row('The dry ways'), ew = row("Edda's way");
const out = {
  made: 'tools/gen_dryways.js',
  status: 'The words under "lore" and each "why" are the atlas\'s and the sheets\' own. Every number under "draw", every placing of a stake, ring or bank, and which heads are old, is new and unruled.',
  lore: [
    quote(atlas, 'The dry ways look like nothing at all: reed, and water, and here and there the grey head of a stake.'),
    quote(atlas, 'Every stake is notched on its head in a code only stake-hands read: how deep, which way, how old.'),
    quote(atlas, 'The junctions,** where droves crossed. Stakes driven in rings.').replace('**', ''),
    quote(atlas, 'The line Edda drove herself, east past the gap at low water.'),
    quote(atlas, 'Losing the stake line in fog.'),
    quote(zones, 'the dry ways under the reeds (only with a stake-hand on the roster)')],
  zones: { z3: {
    ways: [
      { route: match(dw), name: 'The dry ways', atlas_pts: dw, heads: 'old', why: sheetSays('z3-26', 'old heads are black and furred') },
      { route: match(ew), name: "Edda's way", atlas_pts: ew, heads: 'edda', why: sheetSays('low-harrow-d5', 'the line of stake-heads: a way round the ork wall, at low water, single file') }],
    wet_places: ['z3-23', 'z3-26', 'z3-28'],
    holds: [
      { place: 'z3-27', r: 4, why: sheetSays('z3-27', 'the few paces of ground that hold: the only rest on the dry ways') },
      { place: 'z3-53', r: 2.2, why: sheetSays('z3-53', 'it marks ground that holds') },
      { place: 'z3-66', bank: [[-34, -12], [34, 12]], r: 2.6, why: sheetSays('z3-66', 'the bank they hold: a firm way, where a herd has crossed') }],
    rings: [{ place: 'z3-27', n: 9, r: 5.2, why: sheetSays('low-harrow-d2', 'count the rings') }],
    passing: { place: 'z3-25', fire: [-7, -4], yoke: [5, -3.5], why: [quote(atlas, 'Edda kept the fire here for nine winters, and she showed the band the salt.'), sheetSays('z3-25', 'where the oxen were left yoked')] },
    keep: { why: 'Where a road, another track or any other place is, the ground stays as it was: the Causeway, the Drowned Graves (W5), the Fen Gate. The dry ways come back up onto the Causeway at the Cold Passing (the atlas: "where they come back up onto the Causeway").' } } },
  draw: { line_half_m: 0.6, line_under_m: 0.03, deep_either_side_m: 0.95, deep_from_to_m: [0.6, 2.6], shelf_m: [0.12, 0.6], pool_m: 1.1, band_m: [10, 36], band_wander: 0.55, reed_per_m: 0.5, reed_out_m: 14, keep_ways_m: [5, 20], keep_places_m: [16, 32],
    hold_above_m: 0.12, stake_every_m: [8, 14], stake_off_m: 0.45, stake_above_m: 0.12, old_share: 0.72, ring_above_m: 0.18, notches: [1, 4],
    why: 'The sheets: "a grey post-head a hand above the water" (low-harrow-d1); "harrow eels in the deep either side" (z3-23); "water, close on every side" (z3-27). The line is a hand\'s depth under the water, walkable at a walk; a pace either side it falls to deep water. Edda\'s heads are all grey (she drove them); on the old ways most heads are black and furred, some grey.' }
};
fs.writeFileSync(path.join(ROOT, 'data/dryways/dry-ways.json'), JSON.stringify(out, null, 1) + '\n');
console.log('dry ways: z3', out.zones.z3.ways.map((w) => w.route + ' ' + w.name).join(', '), '| holds', out.zones.z3.holds.length, '| rings', out.zones.z3.rings.length);
