// Builds data/sites.js: a small plan for each of the 50 new small sites of the zone plans (atlas/10-zones.md, approved O16).
// The description and the lore ("why it is here") come from the zone plan's own text (newsites.json, extracted from it).
// The numbered parts, who is there and what it is for are written here and are (new).
// Usage: node gen_sites.js /home/claude/review/newsites.json > data/sites.js
const fs = require('fs');
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const find = (z, n) => { for (const s of src[z]) { if (s.n === String(n)) return s; if (/Cleeve/.test(s.name) && ['3', '6', '10'].includes(String(n))) return s; } throw new Error('no site ' + z + ' ' + n); };
const A = (k, r, z, o) => Object.assign({ k, r }, z ? { z, lab: [r[0] + r[2] / 2, r[1] + r[3] / 2] } : { noz: true }, o);
const C = (k, c, z, o) => Object.assign({ k, c }, z ? { z, lab: [c[0], c[1]] } : { noz: true }, o);
const Pg = (k, p, z, lab) => Object.assign({ k, p }, z ? { z, lab } : { noz: true });
const M = (t, x, y, label, s) => Object.assign({ t, at: [x, y] }, label ? { label } : {}, s ? { s } : {});
const R = (k, ...pts) => ({ k, pts });
const Z = (z, x, y, n) => ({ z, at: [x, y], n: n || '' });
const T = (x, y, s, o) => Object.assign({ at: [x, y], s, sz: 10, soft: true }, o);
const W = (pts, o) => Object.assign({ pts, w: 3 }, o);
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const ZN = { z1: 'Z1 the highland edge', z2: 'Z2 the Bell Road country', z3: 'Z3 the Watchhouse and the Causeway', z4: 'Z4 the Blackfen', z4b: 'Z4b the Drowned Measures', z5: 'Z5 the Salt Trace and the Downs', z6: 'Z6 Wexhaven', z7: 'Z7 the Citadels and the north', z8a: 'Z8a Port Sable', z8b: 'Z8b Saint-Aumere', z8c: 'Z8c Sephar', z8d: 'Z8d Halsing' };
const out = [];
function S(z, n, name, ground, d, parts, who, purpose, danger) {
  const s = find(z, n);
  out.push({ id: 'site-' + z + '-' + n, region: 'sites', name, alias: 'new small site ' + ZN[z] + ' ' + parts.map((p) => p[0]).join(' '), unit: d.u || 2,
    line: 'New small site · ' + ZN[z] + ', place ' + n + ' · danger ' + (danger || 'I') + ' · approved under O16; the numbered parts are (new)',
    glance: s.d,
    levels: [{ name: 'Sheet 1 · ' + name, note: d.note || '1 square = 10 m', w: 60, h: 36, gridStep: 5, bar: 5, ground, areas: d.a || [], marks: d.m || [], routes: d.r || [], walls: d.w || [], doors: d.d || [], stairs: d.s || [], zones: d.z || [], text: d.t || [], cap: d.cap || '' }],
    key: parts.map((p, i) => ({ z: i + 1, n: p[0], d: p[1], dz: p[2] || 'I', h: !!p[3] })),
    design: ['Who is here: ' + who, 'What it is for: ' + purpose, 'The lore behind it: ' + s.why] });
}

// ---------- Z1 ----------
S('z1', 4, 'Marget’s peat bank', 'grass', { a: [A('cinder', [14, 14, 24, 5], 1), C('heap', [46, 22, 4], 2)], m: [M('stone', 30, 21, 'the slane')], r: [R('track', [60, 6], [46, 14], [38, 17])], z: [Z(3, 30, 25)], t: [T(58, 4, 'up to the ramp and the bothy', { a: 'end' })] },
  [['The cut', 'A short black face in the moss, a spade deep and two steps long, cut a turf at a time.', 'I', 1], ['The stack', 'Cut turves drying under a roof of sods.'], ['The slane', 'Marget’s peat spade, left standing in the cut where she stopped.']],
  'Marget Sayle, some mornings. Nobody else.', 'Fuel within reach of the bothy, and the first thing a traveller learns to carry. It shows where the banked fire comes from.');
S('z1', 8, 'The Warm Skeps', 'grass', { a: [A('garden', [6, 12, 48, 12], 3)], m: row(8, (i) => M('stone', 10 + i * 6, 16, '', 1.1)), z: [Z(1, 28, 10), Z(2, 46, 21)], r: [R('track', [0, 30], [30, 26], [60, 28])] },
  [['The skeps', 'Eight straw hives, patched with clay. The bees are out a month early.', 'I', 1], ['The stone stools', 'Flat stones on three feet, set by Slagcrown households before the Breaking, each cut with a house mark.'], ['The warmest turf', 'The strip of the flower ground where frost never lies.']],
  'Bees, which do not hunt. Nobody keeps them.', 'Honey and wax to take, and a sign any walker can read: where the bees are, the ground is warm and the air is good.');
S('z1', 9, 'The Boiling Stone', 'cinder', { a: [A('rock', [22, 10, 14, 8], 1), C('pit', [34, 27, 6], 3)], m: [M('vent', 29, 14), M('well', 38, 12, 'the pot'), M('bones', 35, 28), M('danger', 44, 27)], z: [Z(2, 42, 9)], r: [R('track', [0, 16], [22, 15])] },
  [['The stone', 'A flat slab over a vent. Water on it boils without a fire.', 'II', 1], ['The chained pot', 'An iron pot on a length of chain, left for whoever comes next.'], ['The hollow', 'Below the stone, where someone sat down to rest and did not get up. The air in it is still.', 'V']],
  'Nobody. One dead walker in the hollow.', 'Boiled water without fuel, and the Scald’s rule taught at small cost: never sit down in a hollow.', 'II');
S('z1', 10, 'The Slag Fall', 'rock', { a: [A('rock', [0, 0, 60, 6]), Pg('heap', [[24, 6], [36, 6], [54, 32], [6, 32]], 2, [30, 20])], m: [M('nest', 44, 26, 'goblins'), M('loot', 26, 26), M('loot', 34, 14)], z: [Z(1, 30, 4), Z(3, 20, 30)], t: [T(30, 2.4, 'the scarp, and the crown’s heaps above')] },
  [['The scarp foot', 'Where the slag comes over the rim and lands.', 'II'], ['The fan', 'Grey slag, tipped from the crown’s heaps for two hundred years.', 'II', 1], ['The pickings', 'Lumps of slag-iron that still take a fire and hold it. Goblins pick the fan over.', 'II']],
  'Goblins, picking it over.', 'Slag-iron, the north’s warmth, lying loose. Taking it means a fight or a wait.', 'II');
S('z1', 18, 'The Warm Shieling', 'grass', { a: [A('ruin', [22, 12, 16, 12], 1)], m: [M('vent', 30, 18), M('bed', 35, 21), M('danger', 42, 14)], r: [R('listen', [30, 12], [29, 18], [31, 24])], z: [Z(2, 25, 21), Z(3, 36, 15)], t: [T(30, 28, 'the shieling path')] },
  [['The hut', 'A roofless summer hut of dry field stone.', 'I', 1], ['The vent crack', 'A crack across the floor, warm to the hand. The hearth over it never wanted peat.'], ['The sleeping bench', 'Nobody sleeps here twice: the air goes bad at night.', 'V']],
  'Nobody.', 'Free warmth by day and death by night. A shelter that punishes the obvious choice.', 'III');
S('z1', 22, 'The Listeners’ Cairn', 'ash', { a: [C('heap', [30, 16, 4], 1)], m: [M('stone', 30, 16), M('loot', 34, 20)], r: [R('road', [0, 26], [60, 24]), R('listen', [30, 16], [44, 4], [60, 0])], z: [Z(2, 24, 12), Z(3, 38, 22)], t: [T(52, 6, 'the quiet way')] },
  [['The cairn', 'A waist-high pile by the upper road.', 'I', 1], ['The wrapped stone', 'The top stone, bound in felt: the listeners’ sign that the quiet way runs here.'], ['The felt', 'Left under the cairn for whoever needs it, to wrap a buckle or a boot.']],
  'Nobody you will see. Listeners pass.', 'It marks the quiet way and gives the means to walk it: felt to muffle what rattles.');
S('z1', 25, 'The Downhill Den', 'rock', { a: [Pg('pit', [[20, 6], [40, 6], [36, 26], [24, 26]], 1, [30, 12]), C('unknown', [30, 16, 5], 2)], m: [M('loot', 30, 29), M('bones', 26, 22)], d: [{ at: [30, 26], k: 'open', w: 5 }], z: [Z(3, 37, 30)], t: [T(30, 34, 'downhill, away from the Citadels')] },
  [['The spoil gully', 'A cut in the old spoil, out of the wind.', 'II'], ['The den', 'One chamber scraped out by many hands, its single opening facing downhill and away from the Citadels, like every den from the Fold to the Slagcrown.', 'III', 1], ['The plunder pile', 'What the pack carried and could not use, salt-licked.', 'II']],
  'Empty this thaw. The pack that denned here has gone down the road.', 'Loot with a clock on it, and the plainest lesson about orks: every den turns its back on the Citadels.', 'III');
S('z1', 27, 'The Dropping Place', 'ash', { a: [C('heap', [22, 14, 3], 2), C('heap', [36, 20, 3.4], 3)], m: [M('loot', 22, 14), M('board', 36, 20), M('light', 44, 12), M('loot', 44, 14)], r: [R('road', [0, 30], [30, 26], [50, 16], [30, 6], [10, 2])], z: [Z(1, 52, 20), Z(4, 48, 9)] },
  [['The bend', 'A turn of the switchbacks where the climb is steepest.', 'I'], ['The cradle and the loom frame', 'Set down at the roadside in S.1 by people who meant to come back for them.', 'I', 1], ['The stove plates', 'Under the ash: Greystair plates, too heavy for the last mile.'], ['The hewer’s lamp', 'Numbered to the Slagcrown’s lamp-room.']],
  'Nobody.', 'The flight of S.1 told in what was let fall. The lamp’s number leads to the lamp-room it was signed out of.');
S('z1', 28, 'The Ponies’ Shelf', 'rock', { a: [A('deck', [12, 12, 36, 10], 1)], m: [...row(5, (i) => M('pillar', 16 + i * 7, 13, '', 0.6)), M('bones', 24, 18), M('bones', 38, 19), M('loot', 46, 14, 'the horn')], r: [R('road', [0, 28], [60, 26])], z: [Z(2, 30, 9), Z(3, 52, 12)] },
  [['The shelf', 'A resting ledge cut into the hill, wide enough for a string of six.', 'I', 1], ['The tethering rings', 'Iron rings leaded into the rock. Pony bones lie under two of them.'], ['The carrier’s horn', 'On a nail. It still sounds, and the sound carries.', 'II']],
  'Nobody.', 'A place to stop out of the wind. The horn is a choice: it calls, and nobody knows what answers.');
S('z1', 39, 'Wilmot’s Fold', 'grass', { a: [C('yard', [26, 18, 9], 1)], w: [W(row(25, (i) => [26 + 9 * Math.cos(0.5 + i * 0.235), 18 + 9 * Math.sin(0.5 + i * 0.235)]))], m: [M('pillar', 34.5, 21.5)], r: [R('short', [35, 21], [60, 6])], z: [Z(2, 38, 25), Z(3, 50, 16)], t: [T(58, 4, 'Kell Tor’s crag', { a: 'end' })] },
  [['The fold', 'A dry-stone ring on the high ground east of the road.', 'I', 1], ['The gatepost', 'Notched once for every day Wilmot watched smoke on the crag in S.17.'], ['The sight line', 'The one place on the highland edge from which Kell Tor’s crag shows.']],
  'The shepherd Wilmot kept it. Whether he still does is not written.', 'The only view of Kell Tor from below, and a count of days that says somebody was alive up there in S.17.');

// ---------- Z2 ----------
S('z2', 5, 'The Wether Bield', 'grass', { w: [W(row(14, (i) => [30 + 14 * Math.cos(3.4 + i * 0.2), 22 + 14 * Math.sin(3.4 + i * 0.2)]))], m: [...row(7, (i) => M('bones', 22 + i * 3, 18 + (i % 3) * 2, '', 0.7)), M('loot', 30, 24)], z: [Z(1, 30, 6), Z(2, 40, 22), Z(3, 26, 27)] },
  [['The bield', 'A curved dry-stone windbreak, open to the south.', 'I'], ['The flock', 'The bones of one of the last Bell Road flocks, which lay down together in a white winter and stayed.', 'I', 1], ['The collar', 'A bell-wether’s collar with no bell on it.']],
  'Nobody.', 'A quiet find on the way down. Somebody took the bell and left the collar; drovers at Bellwether Yard would know it.');
S('z2', 9, 'The Lime Fall', 'ash', { a: [A('snow', [10, 15, 40, 6], 2)], m: [M('cart', 16, 17), M('rubble', 22, 19)], r: [R('road', [0, 20], [60, 16])], z: [Z(1, 14, 11), Z(3, 44, 24)] },
  [['The broken wagon', 'A lime carrier’s wagon with its axle gone.', 'I'], ['The white road', 'A hundred paces of road white with spilled lime.', 'I', 1], ['The scrapings', 'Where carriers stop to scrape it up, a little hollow at a time.']],
  'Carriers, in passing.', 'Lime for the dead, free to whoever kneels for it. On the Bell Road that is worth stopping for.');
S('z2', 19, 'The Moth Barn', 'ash', { a: [A('hall', [18, 10, 24, 14], 1)], d: [{ at: [30, 24], w: 4 }], m: [...row(6, (i) => M('nest', 21 + i * 3.6, 13 + (i % 2) * 5, '', 0.7)), M('danger', 46, 14)], r: [R('road', [0, 30], [60, 30])], z: [Z(2, 30, 8), Z(3, 36, 27)], t: [T(8, 33, 'to the quarry junction', { a: 'start' })] },
  [['The barn', 'A roadside barn, sound in the roof.', 'II', 1], ['The beams', 'Ash-moths winter on them in thousands.', 'III'], ['The door', 'Any flame inside brings them down like snow falling upward.', 'III']],
  'Ash-moths, in thousands.', 'Shelter that cannot take a light. It can also be used: a lantern left inside empties the sky of moths for a mile.', 'III');
S('z2', 21, 'The Stone Ruts', 'rock', { m: [M('pillar', 34, 17, 'the block', 2.2)], r: [R('road', [0, 16], [60, 14]), R('road', [0, 20], [60, 18])], z: [Z(1, 14, 12), Z(2, 40, 12), Z(3, 34, 24)] },
  [['The ruts', 'Two grooves a hand deep, worn by two hundred years of stone carts.', 'I'], ['The dressed block', 'A squared stone left in the ruts where a cart failed. It carries a mason’s mark and a chapel’s name.', 'I', 1], ['The cart’s place', 'Splinters and one iron tyre, long since picked over.']],
  'Nobody.', 'The quarry branch made plain underfoot. The block was meant for a chapel that never got it.');
S('z2', 25, 'The Carriers’ Pit', 'ash', { a: [C('pit', [28, 18, 7], 1), C('snow', [44, 24, 3], 3)], m: [M('board', 28, 8), M('grave', 28, 18)], z: [Z(2, 34, 7)], t: [T(30, 32, 'below the Split Kiln')] },
  [['The pit', 'Where the road’s dead are limed.', 'II', 1], ['The board of names', 'Nailed over the pit. Every body that went in has a line.'], ['The lime', 'Thrown on every spring by whoever is carrying.']],
  'Nobody stays. Carriers come each spring.', 'The Keeping done by working people: a name for every body, so none of them walks.');
S('z2', 31, 'The Last Coach', 'rock', { a: [A('rock', [0, 0, 60, 8]), A('rock', [0, 28, 60, 8]), Pg('deck', [[18, 14], [40, 12], [41, 20], [19, 22]], 2, [30, 17])], m: [M('fire', 46, 18, '', 0.7), M('board', 24, 17), M('bones', 12, 20)], r: [R('road', [0, 18], [60, 16])], z: [Z(1, 52, 12), Z(3, 46, 23), Z(4, 22, 24)] },
  [['The cutting', 'The road between two rock walls.', 'I'], ['The coach', 'On its side, its horses long eaten.', 'I', 1], ['The doors', 'Taken off and stood as walls, where a family lived one winter round a hearth of road stones.'], ['The timetable', 'Still pinned inside. It matches the one on Darnel Cross’s wall.']],
  'Nobody now.', 'A night’s shelter, and proof that a coach once ran to a timetable on this road.');
S('z2', 37, 'The Halwen Stones', 'grass', { m: [...row(5, (i) => M('pillar', 8 + i * 9, 14, '', 0.9)), M('rubble', 53, 14)], r: [R('road', [0, 20], [60, 20])], z: [Z(1, 26, 10), Z(2, 14, 25), Z(3, 53, 9)] },
  [['The stones', 'New-cut boundary stones along the road, each with the Halwen mark.', 'I', 1], ['The chalked words', 'Possession has been resumed, on every stone, in one hand.'], ['The fallen stone', 'One has been knocked over. Nobody has set it up again.', 'II']],
  'Nobody. Oren Vale’s people walk the line.', 'The Remnant’s claim, readable from the road. Setting the stone up or leaving it down is noticed.');

// ---------- Z3 ----------
S('z3', 35, 'The Roll Stone', 'reed', { a: [A('street', [0, 14, 60, 8])], m: [M('pillar', 30, 13, '', 1.8)], z: [Z(1, 30, 8), Z(2, 38, 12), Z(3, 22, 12)], t: [T(4, 26, 'tower', { a: 'start' }), T(56, 26, 'toll house', { a: 'end' })] },
  [['The marker', 'A Causeway stone, shoulder high.', 'I', 1], ['The names', 'Cut by the Watch over twenty-six years: every traveller found dead on the road between the tower and the toll house, with the year beside each.'], ['The blank face', 'The side kept for the years to come. Nothing has been cut on it since the tower fell.']],
  'Nobody.', 'The Watch’s work, in stone. A name read here may be one somebody at the Watchhouse is still asking after.');
S('z3', 37, 'The Spent Beacon', 'reed', { a: [A('street', [0, 16, 60, 8]), C('heap', [30, 10, 4], 1)], m: [M('fire', 30, 10), M('loot', 34, 13)], z: [Z(2, 24, 6), Z(3, 38, 8)] },
  [['The cairn', 'Built on the road’s north verge, halfway between the toll house and the far reach.', 'I'], ['The fire-basket', 'Iron, on a post. The Watch lit it to call the next post. Cold since S.29.', 'II', 1], ['The dry fuel', 'A bundle still lashed under the basket.']],
  'Nobody.', 'One fire that can be seen for miles, by the next post and by everything else on the fen.', 'II');
S('z3', 42, 'The Eel Weir', 'water', { a: [A('reed', [0, 0, 60, 8]), A('reed', [0, 28, 60, 8])], w: [W([[10, 10], [30, 24], [50, 10]], { dash: true })], m: [...row(4, (i) => M('well', 16 + i * 9, 14 + (i % 2) * 6, '', 0.7)), M('boat', 30, 30, '', 0.8)], z: [Z(1, 8, 18), Z(2, 30, 18), Z(3, 44, 22)] },
  [['The channel', 'South of the road, slow and brown.', 'II'], ['The withy fence', 'Staked across the channel in a V.', 'I', 1], ['The traps', 'Baited and emptied by someone nobody sees, like the boat at Low Harrow’s market cross.']],
  'Somebody. Nobody has seen who.', 'Food that belongs to a stranger. What a company does about that is remembered by someone.', 'II');

// ---------- Z4 ----------
S('z4', 5, 'The Penitents’ Lime Cache', 'reed', { a: [A('street', [0, 14, 60, 6]), A('deck', [24, 9, 12, 3], 1)], m: [M('loot', 30, 12.6)], z: [Z(2, 40, 10), Z(3, 20, 10)], t: [T(30, 26, 'the Corpseway')] },
  [['The bench', 'One of the Corpseway’s coffin benches, where a bier is set down.', 'I'], ['The stone box', 'Under the bench, with a lid that lifts.', 'I', 1], ['What is in it', 'Lime left by the penitents for the next carrier, and whatever the last carrier could spare.']],
  'Nobody. Penitents and carriers pass.', 'A gift passed hand to hand along the road of the dead. Take the lime, and leave something.');
S('z4', 10, 'The Withy Beds', 'reed', { a: [A('garden', [8, 8, 44, 18], 1, { cells: 8, rows: 3 })], m: [M('stone', 52, 28), ...row(5, (i) => M('deadtree', 12 + i * 9, 14, '', 0.6))], z: [Z(2, 20, 22), Z(3, 54, 24)], t: [T(30, 33, 'at the foot of Saint Orra’s Steps')] },
  [['The beds', 'A stand of withies in rows.', 'I', 1], ['The cut stools', 'Cut for bier-poles and stretcher frames.'], ['The penitents’ sign', 'Marked on every stool that has been cut, so the count is kept.']],
  'Penitents, when a bier is needed.', 'Poles for carrying the dead, or the hurt. The only timber on the Steps that may be cut.');
S('z4', 15, 'The Eel Traps', 'water', { a: [A('reed', [0, 0, 60, 7]), A('reed', [0, 29, 60, 7])], m: [...row(7, (i) => M('pillar', 8 + i * 7.4, 18, '', 0.6)), ...row(7, (i) => M('well', 8 + i * 7.4, 21, '', 0.5))], z: [Z(1, 30, 12), Z(2, 14, 26), Z(3, 46, 26)] },
  [['The reed channel', 'A lane of open water through the reed.', 'II'], ['The stakes', 'A line of them, each with a withy trap hung below the surface.', 'I', 1], ['The rags', 'Each trap is tied with a hamlet’s colour. They are emptied at dawn.']],
  'The hamlets’ trap-minders, at dawn.', 'Whose food is whose, written in rag. The colours tell which hamlets are still alive.', 'II');
S('z4', 21, 'The Claim Post', 'grass', { m: [M('pillar', 30, 14, '', 1.6), M('board', 30, 11)], r: [R('road', [0, 20], [60, 18])], z: [Z(1, 24, 10), Z(2, 37, 12), Z(3, 30, 24)], t: [T(56, 24, 'the bargain road', { a: 'end' })] },
  [['The post', 'A squared oak post at the roadside.', 'I', 1], ['The claims', 'Scraps of paper and cloth nailed to every face: claims on carts and loads.'], ['The newest', 'Always on top. The oldest are under an inch of the rest.']],
  'Nobody. Carters stop to read and to nail.', 'The south fen’s court, on a post. A claim nailed here is argued at the bargain stone.');
S('z4', 38, 'Heron Holm', 'water', { a: [C('yard', [30, 18, 10]), A('ruin', [25, 14, 10, 7], 2)], m: [...row(5, (i) => M('nest', 26 + i * 2, 16 + (i % 2) * 2, '', 0.6))], r: [R('track', [0, 30], [22, 24], [44, 28], [60, 22]), R('track', [22, 24], [16, 36])], z: [Z(1, 37, 24), Z(3, 16, 28)] },
  [['The mound', 'A farm’s island, most of it drowned.', 'II'], ['The roof', 'A gallows-heron rookery. Every bird faces the way someone comes.', 'II', 1], ['The first junction', 'Where the dry ways divide beside the holm.', 'II']],
  'Gallows herons.', 'An alarm that cannot be bribed. Whoever watches the herons knows which way company is coming from.', 'II');

// ---------- Z4b ----------
S('z4b', 4, 'The Surveyors’ Mound', 'water', { a: [C('heap', [30, 18, 9], 1), A('rock', [28, 16, 4, 4], 2)], r: [R('short', [30, 18], [60, 6]), R('short', [30, 18], [60, 30]), R('short', [30, 18], [0, 12])], z: [Z(3, 48, 18)] },
  [['The mound', 'Earth raised by the King’s surveyors two centuries ago to sight their lines.', 'I'], ['The sighting table', 'A stone table on top, grooved toward each of the basin’s marks.', 'I', 1], ['The view', 'At low water the whole field system shows under the surface, ruled like a ledger.']],
  'Nobody.', 'The one place the Measures can be read whole. Every sunk wall and sluice lies along a groove.');
S('z4b', 8, 'The Eel Garths', 'water', { a: [A('street', [0, 10, 60, 5], 1), A('deck', [10, 16, 40, 7], 2, { cells: 8 })], m: [M('well', 54, 19)], z: [Z(3, 54, 24)] },
  [['Milebank’s lee side', 'The sheltered water under the bank.', 'I'], ['The garths', 'Plank pens where the bank households keep eels alive until they are wanted.', 'I', 1], ['The lifting net', 'On a pole, shared, and returned to its hook.']],
  'Milebank’s households.', 'A larder that swims. It shows how many mouths the bank still feeds.');
S('z4b', 14, 'The Rent Stones', 'grass', { w: [W([[6, 18], [54, 18]]), W([[20, 6], [20, 30]]), W([[40, 6], [40, 30]])], m: [M('pillar', 20, 18, '', 1.2), M('pillar', 40, 18, '', 1.2)], z: [Z(1, 30, 14), Z(2, 20, 12), Z(3, 40, 24)] },
  [['The wall-tops', 'The walked way between the Peg Houses and the Three Mouths.', 'I'], ['The corner stones', 'Each cut with a measure number.', 'I', 1], ['The crown over a rod', 'The King’s Measures’ mark: rent was owed by the rod.']],
  'Nobody.', 'The basin’s numbering made walkable. A measure number on a stone matches a line in the rent rolls.');

// ---------- Z5 ----------
const grange = (flip) => { const x = (v) => flip ? 60 - v : v; const rx = (r) => flip ? [60 - r[0] - r[2], r[1], r[2], r[3]] : r;
  return { u: 5, note: '1 square = 25 m', a: [A('garden', rx([14, 4, 14, 28]), 2), A('yard', rx([28, 6, 26, 24])), A('hall', rx([32, 8, 12, 7]), 4), A('room', rx([46, 9, 6, 5]), 5), A('hall', rx([44, 18, 9, 6]), 6), A('room', rx([30, 20, 10, 5]), 7, { cells: 3 })],
    w: [W([[x(28), 16], [x(28), 6], [x(54), 6], [x(54), 30], [x(28), 30], [x(28), 20]], { w: 4 })], d: [{ at: [x(28), 18], o: 'v', k: 'gate', w: 4 }], m: [M('tower', x(54), 30), M('pillar', x(6), 18, '', 1)],
    r: [R('road', [x(6), 0], [x(6), 36]), R('main', [x(6), 18], [x(28), 18])], z: [Z(1, x(10), 14), Z(3, x(41), 32.5), Z(8, x(57), 26)] }; };
const GP = (own) => [['The toll-post', 'On the Trace, with its chain. ' + own[0]], ['The outer field', 'Worked for a share.'], ['The wall', 'Higher than a man can reach.', 'II'], ['The tithe barn', own[1], 'I', 1], ['The granary', 'On staddle stones, out of reach of rats.', 'II'], ['The steward’s house', 'With the march-lord’s empty chair at the head of the table.'], ['The wintermen’s barracks', own[2], 'II'], ['The watch tower', 'At the corner that sees the Trace both ways.']];
S('z5', 3, 'Cleeve Grange', 'grass', grange(false), GP(['Cleeve’s chain is the first on the Trace, and its steward asks the fen’s news before the toll.', 'The year’s tithe, under lock.', 'Men paid in grain to hold the wall.']), 'A steward, wintermen and tenants.', 'The first toll and the first question on the Trace: what a company says about the fen here is carried south ahead of it.', 'II');
S('z5', 6, 'Sallow Grange', 'grass', grange(true), GP(['', 'Its doors are blessed every spring, and it says so on a board.', 'Men paid in grain to hold the wall.']), 'A steward, wintermen and tenants.', 'A hold that still keeps a rite. The board on the barn is the one written blessing on the Trace.', 'II');
S('z5', 10, 'Brockhold', 'grass', grange(false), GP(['', 'The year’s tithe, under lock.', 'Brockhold’s wintermen include two in Watch cloaks.']), 'A steward, wintermen and tenants. Two of the wintermen wear Watch cloaks.', 'Men who left the Watch and found a wage. They know the tower’s names, and may not want to be asked.', 'II');
S('z5', 4, 'The Gate Camp', 'grass', { u: 5, note: '1 square = 25 m', a: [...row(5, (i) => A('room', [10 + i * 9, 12 + (i % 2) * 5, 5, 4]))], w: [W([[0, 6], [60, 6]], { w: 5 })], d: [{ at: [48, 6], k: 'gate', w: 5 }], m: [M('fire', 30, 26, '', 0.8)], z: [Z(1, 20, 4), Z(2, 26, 21), Z(3, 48, 11)], t: [T(8, 3, 'Cleeve Grange', { a: 'start' })] },
  [['The wall', 'Cleeve’s, on its outer side.', 'I'], ['The shelters', 'Hurdle and sod, leaned against the wall.', 'II', 1], ['The gate line', 'Where fen people wait to be let in to work for a share.']],
  'Fen people waiting for work.', 'The price of the granges’ grain, seen from outside the wall. News of the fen is freshest here.', 'II');
S('z5', 8, 'Hollow Grange', 'grass', { u: 5, note: '1 square = 25 m', a: [A('yard', [22, 6, 30, 24]), A('ruin', [36, 18, 9, 6], 2), A('hall', [26, 8, 13, 7], 3)], w: [W([[22, 14], [22, 6], [52, 6], [52, 30], [34, 30]], { w: 4 }), W([[22, 30], [28, 30]], { w: 4 }), W([[22, 22], [22, 30]], { w: 4 })], d: [{ at: [31, 30], k: 'breach', w: 5 }], m: [M('chair', 32, 11), M('rubble', 31, 32)], r: [R('road', [6, 0], [6, 36]), R('listen', [4, 18], [9, 18])], z: [Z(1, 31, 26), Z(4, 12, 15)] },
  [['The breach', 'A hold that failed: its wall is down for five paces.', 'II'], ['The empty granary', 'Still on its staddle stones. Nothing in it.', 'II'], ['The hall', 'The march-lord’s chair is still at the head of the table.', 'II', 1], ['The chain', 'The toll chain, lying in the road for anyone to step over.']],
  'Nobody. Greymaw at night.', 'What the other holds are afraid of. Nobody on the Trace will say what happened here.', 'III');
S('z5', 12, 'The Chalk Well', 'grass', { m: [M('well', 30, 16, '', 1.6)], r: [R('road', [8, 0], [8, 36]), R('track', [30, 16], [60, 4]), R('track', [30, 16], [60, 30]), R('track', [8, 16], [30, 16])], z: [Z(1, 30, 10), Z(2, 44, 8), Z(3, 44, 26)] },
  [['The well-head', 'A deep shaft cut through the chalk at the Trace’s side.', 'I', 1], ['The two ropes', 'One for each hold. Neither will use the other’s.'], ['The two locks', 'On one lid. It opens only when both holds send a key, or when somebody breaks it.']],
  'Nobody. A water-drawer from each hold, at different hours.', 'Water held by a quarrel. A company can carry a message between two holds that do not speak.');

// ---------- Z6 ----------
S('z6', 6, 'The Stove Sledge', 'ash', { a: [A('street', [0, 14, 34, 6]), A('street', [28, 14, 6, 22])], m: [M('cart', 28, 17, '', 1.4), M('loot', 31, 16)], z: [Z(1, 38, 22), Z(2, 22, 11), Z(3, 36, 12)] },
  [['The lane’s turn', 'Too tight for a loaded sledge.', 'II'], ['The sledge', 'A reavers’ sledge, wedged.', 'II', 1], ['The stove', 'Still roped on. The rope has been cut, as if the crew left in a hurry.']],
  'Nobody, now.', 'A prize left in the open, and a question: what made a reaver crew drop a stove.', 'II');
S('z6', 9, 'The Rear-guard Barricade', 'ash', { a: [A('street', [22, 0, 16, 36])], s: [{ r: [24, 20, 12, 14], d: 's' }], w: [W([[22, 14], [28, 12], [34, 15], [38, 13]], { w: 6 })], m: [M('cart', 30, 11), M('rubble', 30, 17), M('danger', 42, 16)], z: [Z(1, 16, 26), Z(2, 44, 10), Z(3, 16, 16)] },
  [['The head of the Long Steps', 'Where the Steps reach the upper town.', 'I'], ['The barricade', 'Carts and doors, with Crown pikes still in it.', 'II', 1], ['The burned side', 'Its harbour side is charred. Whoever held it held it the night the harbour burned.']],
  'Nobody.', 'The last stand of the royal city, still in place. The pikes are Crown issue and still sound.', 'II');
S('z6', 19, 'The Fishers’ Stair', 'water', { a: [A('deck', [0, 0, 60, 12], 1)], s: [{ r: [26, 12, 8, 12], d: 's' }], m: [M('boat', 44, 26, '', 0.8)], z: [Z(2, 38, 16), Z(3, 30, 29)], t: [T(8, 6, 'the Burned Quay', { a: 'start' })] },
  [['The quay’s face', 'East of the customs vaults.', 'I'], ['The stair', 'Worn steps down to the water.', 'II', 1], ['The water', 'Where vault people fish at night with lines weighted with nails.', 'II']],
  'Vault people, at night.', 'The quiet way to meet the people of the vaults, and to see what they eat.', 'II');
S('z6', 32, 'The Burned Ropewalk', 'ash', { u: 10, note: '1 square = 50 m', m: row(14, (i) => M('pillar', 5 + i * 3.8, 18, '', 0.6)), r: [R('track', [0, 22], [60, 22])], z: [Z(1, 8, 13), Z(2, 30, 13), Z(3, 54, 26)] },
  [['The walk’s head', 'Where the royal fleet’s rope was laid.', 'I'], ['The stumps', 'A straight line of black post-stumps a quarter of a mile long.', 'I', 1], ['The way on', 'To the salt-pans.']],
  'Nobody.', 'The size of the fleet that is gone, paced out in stumps.');

// ---------- Z7 ----------
S('z7', 8, 'The Breathing Holes', 'rock', { m: [...row(6, (i) => M('shaft', 8 + i * 9, 16)), M('vent', 35, 12), M('nest', 50, 24, 'goblins')], z: [Z(1, 30, 8), Z(2, 17, 22), Z(3, 35, 24)] },
  [['The row', 'Stone-capped shafts along the rim.', 'II', 1], ['The caps', 'Each with a slot. Warm air comes up out of each in a slow breath.'], ['The listening hole', 'Put an ear to it and the Hewers’ Road below is heard.', 'II']],
  'Goblins use them.', 'A way to hear under the hills without going down, and a way up for what lives there.', 'II');
S('z7', 17, 'The Lodge Cairn', 'rock', { a: [C('heap', [30, 16, 8], 1)], m: row(5, (i) => M('stone', 22 + i * 4, 25, '', 0.9)), z: [Z(2, 30, 29), Z(3, 44, 12)] },
  [['The cairn', 'A great cairn on the rim.', 'I', 1], ['The five stones', 'Its face, cut with the Lodges’ signs: a pick, a lamp, a pair of hands.'], ['The standing place', 'Where hewers on the surface could stand over their own hall, far below.']],
  'Nobody.', 'The only mark above ground of the Hall of the Lodges. It tells a walker what is under their feet.');
S('z7', 32, 'The Ice-walkers’ Camp', 'cinder', { m: [...row(9, (i) => M('stone', 30 + 8 * Math.cos(i * 0.7), 18 + 8 * Math.sin(i * 0.7))), M('fire', 30, 18, '', 0.7), M('pillar', 46, 10)], z: [Z(1, 30, 6), Z(2, 50, 14), Z(3, 16, 26)] },
  [['The ring of stones', 'Where ice-walkers coming south stop.', 'II', 1], ['The antler cairn', 'A carved antler on top, as on the Hoarfolk cairns at the Cold Edge.'], ['The signs in the ash', 'Drawn for anyone who will read them. Nobody south of the Scald can.']],
  'Ice-walkers, sometimes.', 'A meeting without a shared word. The signs can be copied and carried to someone who might read them.', 'II');
S('z7', 34, 'The Prospectors’ Shelter', 'cinder', { a: [A('room', [22, 12, 16, 10], 1)], d: [{ at: [30, 22], w: 3 }], m: [M('light', 30, 20), M('stone', 50, 28), M('stone', 8, 30)], r: [R('track', [0, 32], [60, 28])], z: [Z(2, 36, 25), Z(3, 54, 23)] },
  [['The shelter', 'A Citadel prospectors’ hut of piled stone.', 'II', 1], ['The lintel', 'Cut with a cold-light mark, because a flame on the Scald kills.'], ['The Cairn Line', 'Passes the door.']],
  'Nobody.', 'The one safe roof on the Scald, and a lesson cut in its lintel: light here without fire.', 'II');

// ---------- Z8 ----------
S('z8a', 16, 'The Hand-Sign Stones', 'ash', { a: [A('water', [0, 26, 60, 10])], m: row(3, (j) => row(8, (i) => M('grave', 8 + i * 6, 8 + j * 6, '', 0.7))).flat(), z: [Z(1, 54, 22), Z(2, 30, 4), Z(3, 54, 8)] },
  [['The shingle', 'A strip above the tide line.', 'I'], ['The stones', 'Where the Greys bury their own. Each is cut with a hand in hewers’ hand instead of a name.', 'I', 1], ['The newest', 'There is always a new one.']],
  'The Greys, at burials.', 'The north’s dead in a southern port, named in a tongue the port cannot read.');
S('z8a', 17, 'The Debt Board', 'ash', { m: [M('board', 30, 12, '', 1.6)], r: [R('road', [0, 20], [60, 18])], z: [Z(1, 30, 7), Z(2, 40, 12), Z(3, 52, 23)] },
  [['The board', 'On the coast road, roofed against rain.', 'I', 1], ['The day’s price', 'Of Orlen’s ash-paper, chalked fresh each morning: a hundredth of face in a good week.'], ['The road', 'On to the Exchange.']],
  'A clerk at dawn. Readers all day.', 'What Orlen is worth today, in chalk. Every northerner in Port Sable reads it.');
S('z8b', 4, 'The Pressers’ Shrine', 'grass', { a: [A('room', [26, 12, 8, 8], 1)], m: [M('loot', 30, 22), M('tree', 14, 14), M('tree', 46, 22)], r: [R('road', [0, 28], [60, 26])], z: [Z(2, 38, 14), Z(3, 24, 23)] },
  [['The shrine', 'A wayside shrine among the terraces.', 'I', 1], ['The saint', 'The vine-dressers’ saint, with a pruning knife.'], ['The offerings', 'Changed from grapes to ears of rye.']],
  'Nobody. Field hands leave the offerings.', 'The Sour Years, told at a shrine: the vines failed in S.2, and rye grows badly where they stood.');
S('z8b', 13, 'The Petitioners’ Steps', 'ash', { a: [A('hall', [10, 2, 40, 8], 3)], s: [{ r: [14, 10, 32, 16], d: 'n' }], d: [{ at: [30, 10], k: 'gate', w: 5 }], m: row(6, (i) => M('chair', 16 + i * 5.6, 29, '', 0.7)), z: [Z(1, 52, 18), Z(2, 30, 32)] },
  [['The steps', 'The palace steps of Saint-Aumere.', 'I', 1], ['The numbered places', 'Orlen’s refugees wait here, numbered by the day they came.'], ['The seal door', 'Where a paper is sealed under Osbert’s seal, when it is.']],
  'Orlen’s refugees, waiting.', 'The kingdom in exile, as a queue. A sealed paper is worth something in the north, to the right people.');
S('z8c', 6, 'The Glass-Carriers’ Path', 'ash', { a: [A('water', [0, 14, 60, 8]), A('street', [0, 22, 60, 4], 2)], z: [Z(1, 30, 18), Z(3, 6, 30)], t: [T(4, 33, 'Qesh', { a: 'start' }), T(56, 33, 'Marrah', { a: 'end' })] },
  [['The canal', 'Between Qesh and Marrah.', 'I'], ['The bank path', 'Which no priest has walked with a glass in his hands.', 'I', 1], ['The two ends', 'A temple at each.']],
  'Nobody carries glass here.', 'The quarrel of Sephar’s temples, shown by a path left empty.');
S('z8c', 11, 'The Embassy Quay', 'water', { a: [A('deck', [8, 10, 44, 6], 1)], m: [...row(6, (i) => M('pillar', 12 + i * 7.2, 17, '', 0.7)), ...row(6, (i) => M('light', 12 + i * 7.2, 12))], z: [Z(2, 30, 21), Z(3, 54, 8)] },
  [['The quay', 'Empty, and kept swept.', 'I', 1], ['The six mooring rings', 'One for each ship of the Embassy of Lamps, which sailed north in S.9.'], ['The lamp-brackets', 'Lamps are still lit on them on that day each year.']],
  'Nobody, but for one day a year.', 'Six ships sailed north in S.9 to demand restitution for the sun. None came back, and the quay is kept for them.');
S('z8d', 4, 'The Empty Traps', 'snow', { w: [W([[0, 14], [60, 14]], { w: 4 })], m: row(9, (i) => M('well', 6 + i * 6, 17, '', 0.5)), r: [R('road', [0, 22], [60, 22])], z: [Z(1, 30, 10), Z(2, 30, 27), Z(3, 54, 18)] },
  [['The road wall', 'Along the carting road.', 'I'], ['The traps', 'A row of rat-traps set by the first Company engineers. Never sprung, and rusted shut.', 'I', 1], ['The proof', 'Kept as they are. The Company cites the empty deep as proof that Halsing is safe.']],
  'Nobody.', 'What people did before they believed the Company: they set traps. Nothing has ever come up to spring one.');
S('z8d', 8, 'The Low Lodge’s Meeting Room', 'snow', { a: [A('room', [8, 8, 30, 8], 1, { cells: 5 }), A('room', [40, 18, 12, 9], 2)], d: [{ at: [40, 22], o: 'v', k: 'secret', w: 3 }], m: [M('table', 0, 0), M('light', 46, 22)].slice(1), r: [R('secret', [30, 16], [34, 22], [40, 22])], z: [Z(3, 34, 26)] },
  [['The bunkhouses', 'The Company’s, in a row.', 'I'], ['The back room', 'Where the unlawful Low Lodge meets.', 'II', 1], ['The door', 'Hung with leather so it swings shut without a sound, as the listeners hang theirs.']],
  'Hewers of the Low Lodge, on meeting nights.', 'The Lodges’ custom carried south and hidden. The leather door is a sign a northerner will know.', 'II');

process.stdout.write('// Generated by gen_sites.js. The 50 new small sites of the zone plans, one small plan each.\n(function(){ const P = window.PLANS;\n' + out.map((p) => 'P.push(' + JSON.stringify(p) + ');').join('\n') + '\n})();\n');
process.stderr.write(out.length + ' sites\n');
