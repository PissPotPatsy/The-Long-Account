// The detail pass (started 2026-12-12): for each place, how it is built and what it looks like, and for each numbered area what it looks like,
// what is in it, and the smaller rooms inside it. Loaded after every plan file; it adds to plans by id and changes nothing else.
// What comes from the atlas is kept as the atlas has it; everything else here is new detail for the owner to rule on.
(function(){
const D = (id, fabric, key, add) => { const p = window.PLANS.find(q => q.id === id); if (!p) { console.warn('detail: no plan ' + id); return; }
  p.fabric = Object.assign({}, p.fabric, fabric);
  Object.keys(key || {}).forEach(z => { const k = (p.key || []).find(e => String(e.z) === String(z)); if (k) Object.assign(k, key[z]); else console.warn('detail: ' + id + ' has no zone ' + z); });
  (Array.isArray(add) ? add : add ? [add] : []).forEach(ad => { const lv = p.levels[ad.lv || 0]; ['areas', 'walls', 'doors', 'marks', 'text', 'stairs', 'routes'].forEach(f => { if (ad[f]) lv[f] = (lv[f] || []).concat(ad[f]); }); }); };
const wl = (...pts) => ({ pts, w: 1.6 });
const dr = (x, y, o) => ({ at: [x, y], o: o || 'h', w: 1.4 });

D('reedwake', {
  'Materials': 'Black bog-oak posts banded with iron. Reed thatch, tarred plank, punt timber seasoned under the shed’s eaves. The chapel is a barge hull with a nave of plank built on its deck.',
  'How it is built': 'On water. Each family drove its own row of mooring posts, a punt’s length apart, and lived on a reed-barge tied between two of them. The only ground is the boat-shed’s mound, raised in baskets. The return-bread was set on a flat stone let into the top of a post.',
  'Outside': 'Flat open water with hundreds of posts standing in it in rows, each carved with a family mark. On still days the sunk hulls show under the surface between the rows. The reed has run wild and stands taller than a man on every side.',
  'Inside': 'The boat-shed is one long room open at the water end, dim and dry, smelling of tar. The chapel barge lists to one side, so its floor slopes and its benches have been wedged level.',
  'Colours': 'Black posts, pewter water, straw reed. The only bright thing in the town is a loaf.',
  'Roads and ways': 'There are none. The cut is a punt lane through the reed, two boats wide. Between the rows the water is a hand deep over the sunk decks and a pole deep beside them.' },
  { 1: { look: 'A lane of brown water between walls of reed, the leaning post at its mouth green to the waterline.', in: 'The post’s iron bell bracket, empty. A punt pole left standing in the mud.' },
    2: { look: 'Five long rows, the posts a punt’s length apart, each with its mark cut at eye height from a boat: a fish, three strokes, a sickle, a ring.', in: 'The family marks, the only surviving record of every household in the town. Flat bread-stones on some post tops. Gallows herons.' },
    3: { look: 'Long dark shapes under the water, their decks split along the grain by the freeze of S.4.', in: 'Harrow eels. Cooking pots, a child’s stool and a loom weight, seen through the water.' },
    4: { look: 'A mound the size of a threshing floor and a shed as long as three barges, its thatch sagging but whole.', in: 'Reed sickles and whetstones on their racks. Seasoned punt timber.', rooms: [['The slip bay', 'The water end: a punt half built on the slip, its ribs set and three strakes on.'], ['The sickle racks', 'Along the north wall, forty hooks, eleven sickles left.'], ['The loft', 'Under the ridge, on poles: coils of reed rope and a stack of thatching spars.']] },
    5: { look: 'A plank chapel the width of the hull, its roof ridge following the barge’s sheer, a wooden cross where the mast was.', in: 'Painted oars on the walls, one for each of the town’s people who went out and did not come back, each with a name.', rooms: [['The nave', 'Six benches wedged level on the sloping deck, facing the bow.'], ['The stern cabin', 'The vestry: a locker with a rotted stole, a tin of oar-paint dried to a cake, and a brush.']] },
    6: { look: 'Six posts close together by the barge’s bow, their stones scrubbed.', in: 'A loaf, sometimes. Crumbs, and no bird droppings on the stones.' } },
  { walls: [wl([78, 18], [78, 22.5]), wl([82, 18], [82, 22.5])] });

D('nailhouse', {
  'Materials': 'Old slag, grown over with moss. Fieldstone bedded in clay for the forge. Iron nail-plates for its roof. Turf and reed for the houses.',
  'How it is built': 'The island is slag: generations of it, tipped until it stood above the water. The forge house is squat and stone-built, and its roof is a scale-pattern of nail-plates riveted edge over edge. The pits were dug for bog-iron and have filled.',
  'Outside': 'A low island with black glassy stones in every path. The roof is rust-red where it is not greased black. Smoke goes up from it all day. Where the pits were there are three ponds of orange water.',
  'Inside': 'Hot, dark and orderly. Every tool hangs on its own nail, and the nails are counted.',
  'Colours': 'Slag black, rust red, pit orange, the yellow-white of a worked hearth.',
  'Roads and ways': 'The causeway is slag rammed between two rows of stakes, a cart wide. Paths on the island are black glass underfoot and ring when walked on.' },
  { 1: { look: 'A grey-black bank a cart wide, with reed on both sides.', in: 'Wheel ruts. A hitching rail made from a cart axle.' },
    2: { look: 'A fenced square of beaten slag with a roofed corner.', in: 'A beam scale hung from a tripod. Heaps sorted by kind: bent nails, hinge plates, chain links, rims.' },
    3: { look: 'Squat, thick-walled, with one wide door and no windows on the weather side.', in: 'Nails, rims and spear-heads, the cheapest honest iron in the fen. Greased tools.', rooms: [['The two hearths', 'Side by side under one hood, each with its own anvil on an oak block.'], ['The treadle', 'Between them: a plank on a pivot that works both bellows, polished by forty years of Haskett feet.'], ['The quench', 'A stone trough of black water by the door.'], ['The tool wall', 'Tongs, swages and nail-headers, each on its nail, each nail with a notch for its tool.']] },
    4: { look: 'A plank floor under the nail-plate roof, warm from the forge below, reached by a ladder.', in: 'Nails in hundreds, in tarred bags. Ware’s tally boards. Bent nails set aside, which people buy to leave at roadside shrines.' },
    5: { look: 'Mossed humps with fresh black faces where they have been dug.', in: 'Slag-iron, picked out by eye: heavier than the rest, with a blue skin.' },
    6: { look: 'Three round ponds the colour of rust, steaming a little on cold mornings.', in: 'Nothing anyone has brought up. A sounding line, cut, on the bank of the deepest.' },
    7: { look: 'Four turf houses with their backs to the wind and their doors to each other.', in: 'A shared bread oven. Hulda’s table, where nobody buys a spear-head before they have eaten.', rooms: [['Hulda’s house', 'The largest: one room, a box bed, the family’s ledger of who was fed.'], ['Ware’s house', 'A workbench under the window with nail-headers half made.'], ['Agna’s house', 'Mostly a cart shed, with a bed at the back.'], ['The guest house', 'Kept swept for carters. Four pegs, four pallets.']] } },
  { walls: [wl([45.5, 21], [45.5, 26])] });

D('bellwether-yard', {
  'Materials': 'Drystone, turf-capped. Hurdles of split hazel. Oak for the bell post and the hall’s frame; reed thatch on what is left of its roof.',
  'How it is built': 'Two rings of pens, one inside the other, each pen closed with a hurdle gate and numbered on its gatepost. Walls are chest-high, wide enough at the top to walk. The hall is a long low room built against the outer ring.',
  'Outside': 'A low dry rise of short turf with the reeds starting at its edge. In the middle an oak post twice a man’s height with an empty iron yoke at the top. The hall’s roof is half fallen in.',
  'Inside': 'The roofed end of the hall is dry and smoke-black. Its benches are carved with drovers’ marks and the names of their dogs.',
  'Colours': 'Turf green, lichen grey, wool white where a fleece has caught.',
  'Roads and ways': 'The drove is a walled green track wide enough for a flock, its turf cut into terraces by hooves. Inside the rings the ways are alleys between pen walls, a sheep and a man wide.' },
  { 1: { look: 'Two walls a flock apart, running straight to the east.', in: 'Sheep-creeps through the wall foot. A stone trough.' },
    2: { look: 'Twelve wedge-shaped pens, most with their hurdles gone.', in: 'Old dung, nettles, a ram’s skull on a gatepost.' },
    3: { look: 'Smaller pens, tighter walls, each gatepost cut with a number.', in: 'Hurdles, shears, a drovers’ tally-stick.' },
    4: { look: 'A bare oak post, silver with age, with the iron yoke where the bell hung.', in: 'Worn ground where buyers stood. Wether bells, when a drover will part with one: rare and costly.' },
    5: { look: 'Long and low, thatch at one end and sky at the other.', in: 'The dog names carved in the benches.', rooms: [['The roofed end', 'A hearth, three benches, a kist of salt.'], ['The open end', 'Fallen rafters stacked for burning, and a lean-to for the dogs.'], ['The tally room', 'A cupboard of a room with a shelf of notched sticks, one for each summer.']] },
    6: { look: 'A stone tank gone green, with steps down one side.', in: 'Newts. A washing pole.' },
    7: { look: 'A small pen where the turf gives out and the first reeds stand.', in: 'Goblin sign: gnawed hurdle, small footprints. Whatever strayed in.' } },
  { walls: [wl([78, 44], [78, 51]), wl([81, 44], [81, 47.5])] });

D('nine-stakes', {
  'Materials': 'Oak stakes capped with iron. Turf for walls and roofs. Peat for everything else.',
  'How it is built': 'The stakes were driven with the word, each as thick as a man and notched with the mark of the family whose cutting it bounds. The row stands on the one spine of firm ground. Houses are turf from the ground up, a metre thick, roofed with turf on birch poles, and so low that the smoke comes out of the door.',
  'Outside': 'Flat brown country cut into steps where the peat has been taken, with black water standing in the cuttings. Racks of drying turves like low walls. The smoke smells like the whole fen burning slowly.',
  'Inside': 'Dark, warm and brown. A peat fire that is never let out, a pot chain, box beds built into the wall’s thickness.',
  'Colours': 'Peat brown and black water. Iron caps gone orange. Nothing here is any other colour.',
  'Roads and ways': 'The bargain road is a cart track of laid brushwood and turf, re-laid every spring. Between cuttings the ways are baulks left uncut, a stride wide.' },
  { 1: { look: 'Nine posts in a ring a mile round, each taller than a house. Seven stand straight. Two lean and are soft at the waterline.', in: 'The family marks. On the two rotten stakes, fresh rope lashings that will not hold.' },
    2: { look: 'Six low green humps in a line, each with a door of bog-oak.', in: 'Flour from Merewick, in crocks.', rooms: [['Dowsett Starke’s house', 'The west end, nearest the stone. The tally of turns hangs by the door.'], ['Mattock’s house', 'The oldest. A re-driving maul hangs over the fire, not used in his lifetime but once.'], ['The cutters’ houses', 'Four, alike: a fire, a pot, box beds, a spade rack.']] },
    3: { look: 'Turves stood on end in open ranks, like low walls with wind through them.', in: 'Peat turves, the fen’s fuel.' },
    4: { look: 'Three steps down into the brown, each a spade deep and a spade wide, with black water at the bottom.', in: 'Cutters’ spades. Bog-oak, lifted out and stacked.' },
    5: { look: 'A flat stone worn into two shallow hollows where hands go.', in: 'Nothing. That is the point of it.' },
    6: { look: 'A turning place of laid brushwood, with a loading bank at cart height.', in: 'A cart, most days. Tally pegs for loads owed.' } });

D('spiral-fold', {
  'Materials': 'Grey drystone, without mortar. Turf on the lambing pens. Heather thatch on the hut.',
  'How it is built': 'One wall, wound inward fourteen times, built a ring to a generation. The inner rings are mossed and sunken; the outer ones are sharp. Each ring has a gate, and at each gate a ring-stone cut with the family’s mark.',
  'Outside': 'Grey walls curling inward over a whole hillside of short turf. From the hill above it looks like a thumbprint pressed into the moor. In fog you can walk the spiral for an hour and never reach the middle.',
  'Inside': 'Between the walls it is a lane open to the sky, out of the wind. At the centre there is a single stone hut with smoke.',
  'Colours': 'Lichen grey, moss green on the old rings, the white of sheep.',
  'Roads and ways': 'The fold is its own road: a lane a flock wide between walls, turning always the same way.' },
  { 1: { look: 'A wall that simply stops, its last stones laid ready beside it.', in: 'A stack of walling stone, sorted. No ring-stone: nobody finished this ring.' },
    2: { look: 'Wall on both hands, sky above, the same curve for an hour.', in: 'Fourteen ring-stones. Wool on every snag.' },
    3: { look: 'Three low pens against the seventh ring, roofed with turf.', in: 'A drover’s pack left in S.1: shears and a tally-stick.' },
    4: { look: 'A round hut with a heather roof, and a dew-pond lined with puddled clay.', in: 'Wool and fleeces. A wether bell cast at Hob’s Height, which Aveline will trade for a ring-stone mark recut.', rooms: [['The hut', 'One room: a hearth, a bed, three dogs’ worth of floor.'], ['The fleece store', 'A lean-to on the lee side, stacked to the roof.']] },
    5: { look: 'A place where two stones can be lifted out.', in: 'Nothing. Aveline uses it; nobody else has found it.' } });

D('hanging-tarns', {
  'Materials': 'Grey crag, water and ice. The dam was earth and timber. The hut is piled stone chinked with moss.',
  'How it is built': 'The tarns are natural. The prospectors dammed the lowest in S.-20 to work a seam, and built their camp below it.',
  'Outside': 'Seven terraces of water, each a different colour: black, slate, green, white, blue, jade, and the last clear as glass. In frost the spill-lips freeze into a stair.',
  'Inside': 'In hard frost you can lie on the lowest ice and see the camp below: roofs, a sluice box, a wheelbarrow, a lantern still on its hook.',
  'Colours': 'The seven waters, and grey. Blue ice in winter.',
  'Roads and ways': 'A prospectors’ track up the valley floor. The climb is the ice itself.' },
  { 1: { look: 'A gap between two crags with a dry-stone wall across half of it.', in: 'The memorial wall, with the prospectors’ names cut on its inner face.' },
    2: { look: 'Seven pools stepping up the valley, a lip of rock between each.', in: 'Char, under the ice.' },
    3: { look: 'A grassed bank with a gap torn through its middle and timbers sticking out of it.', in: 'Sluice timbers. An iron gate-screw, bent.' },
    4: { look: 'Roofs under glass.', in: 'Under the ice, by a hole cut and a cold dive: an assay kit, slag-iron picks, a strongbox of ore samples and a ledger.' },
    5: { look: 'A hump of stones with a smoke-hole, and fish-racks beside it.', in: 'Smoked char. Ice chisels. A brother’s name on the wall that Ulric has never gone down to read.', rooms: [['The hut', 'A bed of skins, a fire, a line of fish drying over it.'], ['The smoke-house', 'A stone box an arm deep, sealed with turf.']] },
    6: { look: 'Broken crags above the head of the valley.', in: 'A blind quarry-troll, in summer. Split boulders.' } });

D('ringing-field', {
  'Materials': 'Bronze. Turf. Oak for the frame; stone for the stools.',
  'How it is built': 'Nothing was built. Each bell the founders would not hang was rolled out of the lower gate and left where it stopped.',
  'Outside': 'A slope of turf studded with bronze: bells as big as a cart lying on their sides, blanks like upturned bowls, cracked bells green with age, and among them, upright on stone stools, a few that were never failures.',
  'Inside': 'Inside the largest bell a person can stand. The wind in it is a note.',
  'Colours': 'Verdigris green on turf green. Raw bronze where a bell has been struck.',
  'Roads and ways': 'The founders’ track is a sledge-way, grooved by two hundred years of rejected castings.' },
  { 1: { look: 'Two grooves in the turf coming down from the gate.', in: 'Rollers, rotted. A sledge with one runner.' },
    2: { look: 'Bells on their sides, mouths to the wind.', in: 'Bell-metal: bronze, heavy, valuable in the south.' },
    3: { look: 'Six bells standing in a row, sound, their tongues wrapped in cloth.', in: 'A small carrying bell, light enough to carry, which Wat Corley will not let you take without a quarrel.' },
    4: { look: 'An oak gallows with a beam hung to swing against a bell.', in: 'The striking beam, its end furred with bronze.' },
    5: { look: 'Four walls and no roof.', in: 'Mould boxes. A pile of tin ingots.', rooms: [['The moulding floor', 'Sand, still holding the hollow of the last bell.'], ['The metal store', 'An iron-bound bin with its lid gone.']] } });

D('iron-stair', {
  'Materials': 'Slag-iron plate, bolted to cut rock. A chute of riveted iron. Chain.',
  'How it is built': 'Each flight is a run of plates on brackets leaded into the face, with a chain for a handrail. Landings are ledges cut back under an overhang, and each overhang is held by a Holding mark cut by the Hewers’ Lodges in S.-120. Where a mark is worn, the rock has come down.',
  'Outside': 'A black zigzag of iron and rock on the face of the scarp, the chute beside it a rusted trough as wide as a cart. From the bottom it vanishes into cloud. From the top you can see the whole uplands to the fen.',
  'Inside': 'The gatehouse and the winch-house are single stone rooms. Everything else is outside, with air on one side.',
  'Colours': 'Black iron, rust, and the blue sheen where a mark still holds.',
  'Roads and ways': 'Three hundred metres of stair. Miners’ lamps were left on the landings, and some are still there.' },
  { 1: { look: 'A stone gatehouse against the cliff foot, and a fan of spilled ore beside it.', in: 'The spill-heap. Goblin sign.', rooms: [['The guardroom', 'A hearth, a bench, a rack for lamps.'], ['The tally room', 'A slate the height of the wall, ruled for loads.']] },
    2: { look: 'Sound plate, ringing underfoot.', in: 'Lamps on the landings.' },
    3: { look: 'Brackets with nothing on them, and a rope bridge sagging across the gap.', in: 'The rope bridge, strung in S.0, rotten.' },
    4: { look: 'Ledges under a roof of rock that should have fallen.', in: 'The Holding marks. Slag-iron plates, treasure in the south if you can carry one.' },
    5: { look: 'Ten metres of nothing, with the chute running past it.', in: 'The chute, and goblins in it.' },
    6: { look: 'A ledge at the rim with a stone winch-house.', in: 'The winch-house’s tools and a coil of chain.', rooms: [['The winch room', 'A drum, a brake lever, a dog-clutch seized with rust.'], ['The lamp store', 'Shelves of lamps, numbered.']] } });

D('hollowmere-dam', {
  'Materials': 'Grey gritstone ashlar, like the Causeway. Oak sluice gates shod with iron. Oak stakes under the footings.',
  'How it is built': 'By Wynfrith’s engineers, with the Causeway, about S.-140. Forty metres high, a road along its top, a sluice-house at its centre. Its footings were staked by Stakeby’s hands in the old way, and the weep is where one stake has failed.',
  'Outside': 'A great grey wall across a valley. Behind it, still water reflecting the scarp. Under the water, a church tower and the roofs of the village the lake drowned.',
  'Inside': 'The sluice-house is like a chapel, with a wheel two storeys high where the altar would be.',
  'Colours': 'Grit grey, water grey, and the green stain of the weep down the dam’s face.',
  'Roads and ways': 'The dam road is paved and parapeted, a cart and a half wide. The spillway is a stone channel, dry for thirty years.' },
  { 1: { look: 'A paved way between two low parapets, straight as a rule.', in: 'Mile-marks cut for the dam’s own length. Wind.' },
    2: { look: 'A tall narrow house astride the dam, with one great door.', in: 'The sluice-key hangs in the warden’s house, not here.', rooms: [['The wheel room', 'The wheel, rusted but whole, and the screw it turns.'], ['The gear loft', 'Up a ladder: cogs of oak and iron, greased within living memory.'], ['The gauge stair', 'Steps down inside the dam to a slot where the water’s height is read.']] },
    3: { look: 'A square stone house with a walled garden, at the dam’s east end.', in: 'The sluice-key and the warden’s book. Dry stores.', rooms: [['The kitchen', 'Where the Heskeths live. A table for four with three places laid.'], ['The book room', 'The old warden’s book on a lectern, open at the page that says when to open.'], ['The store', 'Flour, oil, rope, a spare gate-screw.'], ['Two bedrooms', 'Under the slates.']] },
    4: { look: 'A dark wet streak down the dam’s foot and a stream where there should be dry grass.', in: 'Water. It is colder than the lake.' },
    5: { look: 'A tower top standing out of the lake, a hand above the water.', in: 'The drowned church’s plate, if anyone dives.' },
    6: { look: 'A stone channel as wide as a street, running down beside the dam.', in: 'Bones. Greymaw.' } },
  { walls: [wl([50, 21], [50, 27.6])] });

D('the-kettle', {
  'Materials': 'Turf and piled stone. The basin is one stone.',
  'How it is built': 'The huts are prospectors’ work and have fallen in. The basin’s rim carries marks that might be tool marks, or might be water.',
  'Outside': 'A green bowl in a white range, the only green for a hundred miles, with a stone basin at its heart steaming in the frost, its rim worn smooth as a cup’s.',
  'Inside': 'Under a fallen roof the floor is dry and warm.',
  'Colours': 'White, then green in one step. Steam.',
  'Roads and ways': 'A cairn line comes in from the west. Inside the bowl the ways are sheep-width trods, though there are no sheep.' },
  { 1: { look: 'Snow ending in a line you can stand astride.', in: 'Nothing. Tracks stop here; whatever made them walked on warm.' },
    2: { look: 'A stone bowl the size of a threshing floor, full of steaming water.', in: 'Watercress in the outflow in midwinter.' },
    3: { look: 'Green humps with door-holes.', in: 'In the largest: a map of the Long Marrow’s trails, a set of assay scales, a sack of salt gone hard.' },
    4: { look: 'A shelf of rock with a row of small stones on it, none of them from here.', in: 'A stone each from home: river pebbles, a brick end, a piece of slate.' },
    5: { look: 'Bare cracked ground that shimmers.', in: 'Nothing lives on it.' } });

D('cold-edge', {
  'Materials': 'Ice and moss. The cairns are piled stone, each topped with a carved antler.',
  'How it is built': 'Nobody built it. The Hoarfolk drove herds here every autumn to graze the warm moss, and left the last herd where it stood.',
  'Outside': 'Steam rising off the moss, and a stride away a wall of ice a man’s height, blue inside, with the frozen herd under it like a carving. Cairns every mile along the line.',
  'Inside': 'Inside the ice the reindeer stand as they stood, heads down.',
  'Colours': 'Moss green, ice blue, the brown and yellow of the Scald behind.',
  'Roads and ways': 'The Cairn Line ends here. North of it the Hoarfolk’s way is marked by antlers, and nobody from the south can follow it.' },
  { 1: { look: 'The last cairn of the prospectors’ line, fallen on one side.', in: 'A tin with a paper in it: a name and a date.' },
    2: { look: 'Deep green moss, steaming.', in: 'Warmth. Reindeer droppings, years old.' },
    3: { look: 'A face of ice running east and west out of sight.', in: 'Nothing can be taken from it but cold.' },
    4: { look: 'A hundred reindeer in the ice.', in: 'Reindeer horn and hide, from the herd’s edge.' },
    5: { look: 'Cairns in a line, an antler on each, each carved differently.', in: 'A Hoarfolk carved antler, which the ice-walkers will want back. Skins and seal-oil lamps, traded for salt.' } });

D('kings-barrows', {
  'Materials': 'Chalk rubble under turf. Sarsen for the doors and name-stones. Flint for the warden’s cottage.',
  'How it is built': 'Nine long mounds, each a hundred paces from end to end, with a stone door at the east end and a name-stone beside it. Inside each a passage runs into the chalk with chambers off it.',
  'Outside': 'Nine green humps in a line along the ridge, white chalk showing where the turf has slipped. The fifth door is broken, and the chalk round it is trodden in a ring.',
  'Inside': 'A passage a man must stoop in, forty paces long, walled and roofed with slabs. The air is dry and smells of chalk.',
  'Colours': 'Turf green, chalk white, the grey of old stone.',
  'Roads and ways': 'The ridge track is a green way older than the barrows. The passage in the fifth barrow is the only way under ground.' },
  { 1: { look: 'A green track along the crest, with the whole Downs on both sides.', in: 'Nothing. A long view.' },
    2: { look: 'Long humps, doors to the east, a standing stone by each door but one.', in: 'Eight name-stones.' },
    3: { look: 'A broken stone door and a low dark passage.', in: 'What the robbers missed: an amber necklace, a bronze torque, a cup of black glass.', rooms: [['The first chamber', 'North side: shelves cut in the chalk, swept bare.'], ['The second chamber', 'South side: a stone bench and broken pots.'], ['The end chamber', 'Where the king lay. The Unnamed walk from here.']] },
    4: { look: 'A flint cottage with a turf roof at the ridge’s end.', in: 'Garrick Hollin’s lantern, his staff, and a list of the nine names in his hand.', rooms: [['The room', 'A hearth and a chair set to face the barrows.'], ['The bed-loft', 'Under the turf.']] },
    5: { look: 'A hollow below the fifth barrow with a ring of fire-blackened stones.', in: 'A grange’s dated receipt that names who bought the stones.' } });

D('whitlow-grange', {
  'Materials': 'Chalk block, limewashed. Flint footings. Oak for the barn’s frame; thatch for its roof. Barrow sarsen in the east wall.',
  'How it is built': 'A long white wall round a ring of farm buildings, cottages, a forge and a chapel, all overshadowed by the barn: a vast timber nave on stone footings.',
  'Outside': 'The barn’s roof is a hill of thatch. Its doors are big enough for a laden wagon. The wall is higher than a man can reach and whitened every spring.',
  'Inside': 'The barn is aisled like a church and smells of grain and dust. The steward’s hall is panelled, with one long table.',
  'Colours': 'Lime white, thatch gold gone grey, and the darker grey of four stones in the east wall that are not chalk.',
  'Roads and ways': 'The Salt Trace passes the gate under a toll chain. Inside, the yard is cobbled with flint and drained to a pond.' },
  { 1: { look: 'A gate of iron-bound oak with a toll-house built into the wall beside it.', in: 'The toll chain and its lock.', rooms: [['The toll room', 'A hatch onto the road, a ledger, a strongbox bolted to the floor.'], ['The gate loft', 'Where the gate-winterman sleeps.']] },
    2: { look: 'The biggest building on the Downs.', in: 'Grain, for a price, or for work.', rooms: [['The nave', 'A threshing floor of beaten chalk, wide enough to turn a wagon.'], ['The north aisle', 'Bins of threshed grain, each sealed with the march-lord’s seal.'], ['The south aisle', 'Sheaves, still in the straw.'], ['The seed room', 'A locked bay at the east end. Next year’s seed, which is never sold.']] },
    3: { look: 'A flint house with a panelled hall and a tall chimney.', in: 'The march-lord’s seal and Fell’s levy rolls.', rooms: [['The hall', 'One long table, the lord’s chair at its head, empty.'], ['The counting room', 'Levy rolls on shelves to the ceiling.'], ['Fell’s chamber', 'A narrow bed and a locked press.'], ['The kitchen', 'At the back, feeding forty.']] },
    4: { look: 'A long low range with a door at each end.', in: 'Winterman arms: bills, bows, a few Watch swords.', rooms: [['Three cot rooms', 'Eight cots each.'], ['The arms room', 'Racks, and a grindstone.']] },
    5: { look: 'A white wall with four grey stones set into it, name side in.', in: 'The barrow-stones.' },
    6: { look: 'Eight cottages in a terrace, one room up and one down.', in: 'A forge at one end and a chapel the size of a cottage at the other.' } },
  { walls: [wl([38, 16.5], [64, 16.5]), wl([38, 21.5], [64, 21.5]), wl([60, 16.5], [60, 21.5]), wl([71, 32], [71, 41]), wl([75, 36], [79, 36])] });

D('gulls-throat', {
  'Materials': 'Wreck timber, on beach stone. Rope and plank inside the cave.',
  'How it is built': 'The huts are stone to the knee and hull planking above. Inside the cave nothing is built: the sea stacked it. The Varrows have roped it and laid planks from wreck to wreck for four generations.',
  'Outside': 'A black arch in the cliff with the sea booming into it.',
  'Inside': 'By a fire-cradle’s light, a mountain of ships: ribs, masts, figureheads, keels, a cathedral of wreck with gulls nesting in every crack.',
  'Colours': 'Tar black, bone grey, gull white. Firelight on wet timber.',
  'Roads and ways': 'The cliff path is cut in zigzags. The tide-mouth opens at low water. On the stack the ways are planks, and every plank is somebody’s.' },
  { 1: { look: 'A path a boot wide down a two-hundred-foot cliff.', in: 'A rope handrail, tarred.' },
    2: { look: 'Three huts under one long roof of hull planking, a wind-knot hung on each door.', in: 'Wreck salvage of every kind: rope, canvas, chain, lamp oil, a ship’s bell, a box of Sable Shore silver marks.', rooms: [['Ide Varrow’s hut', 'A galley stove, a table made from a hatch cover, the family’s tide book.'], ['The grandsons’ hut', 'Bunks from four different ships.'], ['The sale hut', 'What the Varrows show.']] },
    3: { look: 'An arch awash, then for an hour a strip of weed and sand.', in: 'A tide-post, notched.' },
    4: { look: 'Hull on hull, to the roof.', in: 'Everything that ever went into the cave.' },
    5: { look: 'A carved stern, a hand above the water at the lowest tide.', in: 'The Royal Tern’s slag-iron galley stove, if you can reach it and lift it.' },
    6: { look: 'A ledge under the cave roof, reached by one ladder.', in: 'What the Varrows do not show.' } });

// ---- Batch 1 (2026-12-13): the ten other ports of the Compact. Atlas: 8-the-wider-round.md. Sheets are at 1 square = 50 m, so the smaller rooms are drawn only in the chief houses.

D('gannet-quay', {
  'Materials': 'The white stone of the cliff, cut out when the harbour was cut and laid dry in thick courses. Driftwood and wreck spars for beams. Roofs of turf under tarred net, weighted with stones against the wind. Rope everywhere: tarred hemp for the ladders, net for the rest.',
  'How it is built': 'The harbour was quarried out of the cliff foot, and the spoil made the hooked wall. That left no flat ground, so the houses went up: each sits on a ledge cut for it, one room deep, with the cliff for its back wall. Ladders join ledge to ledge, and above the last roof the egging ladders carry on to the nests.',
  'Outside': 'White cliffs gone whiter with birds; a harbour wall like a hook; houses stacked up the cliff on ledges, joined by ladders; nets everywhere. Nets dry on the wall, hang between ladders and are pegged over the fish-flakes to keep the birds off. The noise of the gannets never stops, and every roof is white on its seaward side.',
  'Inside': 'A house is one room, with a bed-shelf cut into the cliff at the back and a hearth by the door that burns driftwood and dried weed. Everything hangs from pegs, because the floor is wanted for mending nets. It smells of fish, smoke and birds.',
  'Colours': 'White on white: cliff, birds and droppings. Black tarred rope. The grey-green of the harbour, and the yellow heads of the gannets, which is the only colour here that is not paint.',
  'Roads and ways': 'There are no streets. The ways are ladders and the ledges between them, a boot and a half wide, with a hand-rope pegged to the rock. The quay is the one flat walk in the town. The night quay is reached by a ledge round the headland that is under spray in any wind.' },
  { 1: { look: 'A small square of calm water inside the hook. The short chain hangs from a ring on the wall’s end to a ring in the cliff.', in: 'Egg-boats and cod smacks, moored bow-on. The chain’s winch. A cresset kept lit at the drain mouth, against hold-goblins.', rooms: [['The chain lodge', 'A hut on the wall’s end where the harbourmaster’s men keep the winch and watch the mouth.']] },
    2: { look: 'Rope ladders going up out of sight into the birds, each pegged at the top by the family that climbs it.', in: 'Eggs and down, in season. Eggers on ropes with baskets on their backs. A long fall, for anyone who does not know which pegs are sound.' },
    3: { look: 'Five racks of split cod under nets, white with salt and stiff as boards.', in: 'Salt fish. Salt in barrels.', rooms: [['The splitting tables', 'At the quay end, where the catch is headed, split and salted.'], ['The salt store', 'A stone hut with a tarred door: the only locked door on the quay besides the counting-house.']] },
    4: { look: 'A stone house of two rooms and a loft, no bigger than a net store, with an iron-shuttered window.', in: 'The port’s ledgers, mostly of eggs and down. Harbourmaster Ruan Pellow’s fee-book.', rooms: [['The public room', 'A rail, a scale for down, and a slate with the day’s price of eggs.'], ['The strongroom', 'A chest bolted to the rock, and the port’s seat in the Compact on paper.'], ['The notary’s loft', 'Where the Tally’s notary keeps the port’s contracts.']] },
    5: { look: 'A ledge round the headland, out of sight of the town, wide enough to lay a plank to a ship’s side.', in: 'Fresh water, for northern hulls that cannot lie forty days: a spring out of the cliff, led along a wooden trough. A mooring ring newer than the rock it is set in.' } },
  { walls: [wl([63, 28], [63, 33]), wl([63, 30.5], [66, 30.5])], doors: [dr(63, 29.3, 'v')], areas: [{ k: 'room', r: [66.4, 44.6, 2.6, 2.2], noz: true }], marks: [{ t: 'well', at: [97, 22.6], label: 'the spring' }, { t: 'light', at: [31.5, 36.4], s: .6 }] });

D('kestle-head', {
  'Materials': 'Grey stone, from the rock the town stands on. Slate roofs. More iron than anywhere else on the Shore: forge doors, shutters, the tower’s fire-basket, and the chains themselves.',
  'How it is built': 'A wall follows the edge of the headland and has one gate, on the side of the fishers’ quay. Inside, the chain-forge runs across the town, the longest building on the Shore, and everything else is built in its lee. The light-tower stands at the point with the wall wrapped round it.',
  'Outside': 'A fortress of grey stone on a rock above the sea, smoke from its forges, the great tower’s fire visible thirty miles out. From the water it is all wall, with the forge roof showing over the top like the back of a ship.',
  'Inside': 'The forge is one long room, hot at every hour and lit by its own hearths. A harbour chain half-forged lies along its floor, each link the size of a man. The armoury is cold, dry and counted. The barracks are plain.',
  'Colours': 'Grey stone, black iron, forge orange. At night, the yellow-white of the tower fire.',
  'Roads and ways': 'One street runs from the gate to the forge door, wide enough for a chain wagon and paved with setts worn into two grooves. A wall-walk goes all the way round. The stair to the fishers’ quay is cut in the rock outside the gate.' },
  { 1: { look: 'A round grey tower at the point, with an open iron basket on its head.', in: 'The fire, fed all night. The lightkeepers’ log of every sail seen.', rooms: [['The fuel floor', 'At the foot: billets and oil, hoisted up through a trap.'], ['The keepers’ room', 'Half way up: bunks, a table, the log.'], ['The fire platform', 'Open to the wind and railed, with the basket in the middle.']] },
    2: { look: 'A hall whose far end is lost in smoke, with five hearths down its length and a chain laid out along the floor between them.', in: 'Chain and iron fittings. The half-forged harbour chain. Chainmaster Odile Brask, who has never seen a slag-iron link.', rooms: [['The hearth line', 'Five hearths, each with its own gang and its own great hammer.'], ['The proving bay', 'The west end: an iron ring set in the rock floor and a windlass, where a finished link is loaded until it holds or does not. Broken links hang on the wall, each tagged with the port it was made for.']] },
    3: { look: 'A low vaulted house with a door of iron plate and no windows.', in: 'The Compact’s arms. The Compact’s charts of the western approach.', rooms: [['The arms hall', 'Pikes, bills and bows in racks, greased.'], ['The chart room', 'A table and a locked press.'], ['The chain store', 'Spare links and shackles for every port, tallied by seat.']] },
    4: { look: 'A paved square with a barrack range along its north side.', in: 'Soldiers of the Compact at drill. A lock-up, for a northerner who cannot show a clean bill.', rooms: [['The barrack range', 'Four rooms of cots along the north wall.']] },
    5: { look: 'A short stone quay under the wall, with nets on poles.', in: 'Two or three boats. Fish, sold at the gate and not inside it.' } },
  { walls: [wl([60.5, 24], [60.5, 30]), wl([32, 40.9], [45, 40.9]), wl([38.5, 40.9], [38.5, 44])], doors: [dr(60.5, 28.6, 'v'), dr(35, 40.9), dr(42, 40.9)], areas: [{ k: 'room', r: [50, 44.6, 18, 3.4], cells: 4, noz: true }] });

D('corvane', {
  'Materials': 'Pale stone gone amber. Tarred plank for the try-sheds, black inside and out. Iron try-pots set in brick. Oak barrels by the thousand.',
  'How it is built': 'The try-sheds stand in a row on the shore with their doors to the water, so that a carcass comes in wet at one end and goes out as oil at the other. The town is built upwind of them, as far as a town can be. The pits are dug behind, for what is left.',
  'Outside': 'Black try-pot sheds along the shore, a harbour full of oil-barges, every wall stained amber. The smoke lies flat over the water, and the smell carries a mile out to sea.',
  'Inside': 'Every room in Corvane is lit, and has more lamps than it needs. Floors are sanded against the grease. A try-shed is a row of pots over fire-holes, with an iron walkway above them for the skimmers.',
  'Colours': 'Black sheds, amber walls, the yellow of oil in glass. At night every window is lit with cheap oil: the brightest town on the Round.',
  'Roads and ways': 'Streets are cobbled and slick, with a gutter down the middle that runs brown. The barrel quay is laid with timber skids for rolling. In the chandlers’ street every shop hangs its measure over the door.' },
  { 1: { look: 'Four black sheds side by side, open to the water, with fire showing under the pots.', in: 'Tallow. Seal-skin and whalebone, stacked outside. Flensers. Sand buckets at every post, and a fire bell.', rooms: [['The flensing floor', 'The water end of each shed: a slope of planks where the carcass is cut.'], ['The pots', 'Iron try-pots in a brick bench, skimmed from the walkway above.'], ['The cooling tanks', 'The town end: oil stands here until it clears, then is run into barrels.']] },
    2: { look: 'A long timber quay stacked three high with barrels, each branded with its yard and its grade.', in: 'Lamp oil by the barrel. Oil-barges, low in the water. A cooper’s shed at the west end. Lit cressets at the drain mouths: hold-goblins swarm on oil and tallow.' },
    3: { look: 'A square hall of pale stone with tall windows and a row of glass flasks standing in each, so the oil can be judged against the light.', in: 'The day’s price. Factor Helis Stroud’s ledgers of Skerry oil bought, and sold on at three times.', rooms: [['The floor', 'Benches round a railed table where lots are called.'], ['The sample room', 'Flasks on shelves, each tagged with its barge and boat-master.'], ['The factor’s room', 'A desk, a strongbox, the Skerry accounts.']] },
    4: { look: 'Three round pits behind the town, crusted over, with a plank road to each.', in: 'Scrap and bone, left to rot down for the last of the oil, which is skimmed off as the cheapest grade.' },
    5: { look: 'A narrow street of shop fronts, each with a brass measure over the door and a lamp burning in the window by day.', in: 'Lamp oil, counted in nights. Wicks, lamps, tallow dips.', rooms: [['A chandler’s shop', 'A counter and a row of tapped casks, with measures for one night, seven nights and a winter.'], ['The back room', 'Where lamps are mended and wicks plaited.']] } },
  { walls: [wl([46, 34.2], [59, 34.2]), wl([52.5, 34.2], [52.5, 37])], doors: [dr(49, 34.2), dr(56, 34.2)], marks: [{ t: 'bell', at: [42, 27.5], s: .8, label: 'fire bell' }, { t: 'light', at: [45, 42.6], s: .6 }, { t: 'light', at: [77, 42.6], s: .6 }] });

D('lisk', {
  'Materials': 'Lime, on everything. Wattle and daub for the huts. Rough stone for the kilns, burned pink inside. Clay for the pan floors, puddled and beaten.',
  'How it is built': 'The pans lie in square ranks along the shore, each a shallow clay floor with a low bank and a sluice board. The kilns stand in a row behind the town, built into a bank so they can be charged from the top and drawn at the foot. The Greys’ huts run along the kilns, where the ground is warm and nobody else will live.',
  'Outside': 'White everything: salt-pans in square ranks along the shore, kilns smoking behind the town, huts of lime-washed wattle along the kilns. The dust lies on roofs, carts and people alike.',
  'Inside': 'A hut is one room, white inside and out, with a clay hearth and a sleeping shelf. The counting-house is the only building in Lisk with glass in its windows.',
  'Colours': 'White. The grey of salt before it is washed, and the pink of a kiln just drawn.',
  'Roads and ways': 'Cart tracks of crushed lime, white and hard, rutted by the dead-carts. Between the pans the ways are the banks themselves, a foot wide. The Limewalks have alleys and no streets, and no drain.' },
  { 1: { look: 'Square ponds in ranks, each a different grey as it dries, with white heaps at the corners.', in: 'Salt. Wooden rakes and sluice boards. Greys working barefoot in the brine.' },
    2: { look: 'Five stone kilns in a bank, smoking at the top, with a draw-arch at the foot of each.', in: 'Lime. Barrows, long iron rakes, a water butt for burns.', rooms: [['The charging bank', 'Above: stone and fuel are tipped in from here.'], ['The draw-arches', 'Below: quicklime is raked out hot and barrowed to the sheds.'], ['The lime-sheds', 'Roofed and kept dry. The lime for the dead is stored apart, nearest the cart yard.']] },
    3: { look: 'Rows of low white huts along the kilns, their thatch grey with dust.', in: 'The Greys, who speak hewers’ hand among themselves. Annis’s list, which may hold a name someone in the fen is waiting for.', rooms: [['A hut', 'One room: a hearth, a shelf, a peg for each person.'], ['The Keeping room', 'A hut like the rest, kept for the Keeping.'], ['Mother Annis Quill’s hut', 'At the end of the last row. The list is kept dry in a lime barrel.']] },
    4: { look: 'A walled yard with hand-carts tipped on their shafts and a row of lime barrels.', in: 'The dead-carts, which go out at dawn. Lime, shovels, sacking.', rooms: [['The cart shed', 'Open-fronted, against the south wall.'], ['The lime store', 'The barrels for the day.']] },
    5: { look: 'A square stone house on the only hill, washed down every morning, so that it is the one building in Lisk that is not white.', in: 'The lime price, which the quays read as a pulse. The salt tally.', rooms: [['The public room', 'A rail, and a board with two prices on it: salt and lime.'], ['The strongroom', 'Ledgers of both.']] } },
  { walls: [wl([35.7, 25.5], [35.7, 30.5])], doors: [dr(35.7, 29.5, 'v')], areas: [{ k: 'room', r: [62, 30, 5, 2.6], noz: true }, { k: 'room', r: [71.4, 30, 3.6, 2.6], noz: true }, { k: 'room', r: [50, 9, 8, 3], cells: 2, noz: true }], marks: [{ t: 'board', at: [86.4, 24.4], s: .7, label: 'Annis’s list' }], text: [{ at: [54, 14], s: 'lime-sheds', sz: 10, soft: true }] });

D('pennick', {
  'Materials': 'Oak, for everything that matters. Pitch and oakum. Hemp by the ton. Stone only for the slips’ footings, the pitch-houses and the guildhall.',
  'How it is built': 'The whole shore is slipways, side by side, each a ramp of baulks running down into the sea with a cradle on it. Behind them the ropewalk runs the length of the town, a third of a mile long, roofed and open at the sides. The timber ponds lie inland, where oak is sunk to season.',
  'Outside': 'Slipways in rows, hulls in every stage of building like the skeletons of whales, the smell of pitch and sawn oak. Shavings blow through the streets like leaves.',
  'Inside': 'Workshops are high, bright and open on one side. The guildhall is panelled in ship’s oak, with the half-model of a hull on every panel.',
  'Colours': 'Raw oak yellow, weathered oak silver, pitch black.',
  'Roads and ways': 'Timber is dragged, not carted, so the streets are laid with logs and rutted in pairs. The ropewalk is a road under a roof. Between the slips the ways are gangplanks and scaffold.' },
  { 1: { look: 'Five slips, each with a hull on it: a keel and ribs on one, planked to the wale on the next, a finished hull on the last with her cradle greased.', in: 'Ship’s timber, caulking, canvas. Repairs, for silver. The Pennick mark, cut in every keel.', rooms: [['The saw-pits', 'Between the slips: one sawyer above the log and one below.'], ['The steam chests', 'Long boxes over a boiler, where planks are made to bend.'], ['The caulkers’ shed', 'Oakum, irons and mallets.']] },
    2: { look: 'Square ponds of black water with oak logs floating in chained rafts.', in: 'Oak, seasoning in water.' },
    3: { look: 'A roof on posts a third of a mile long, with rope being walked down it.', in: 'Rope, in every weight from line to cable.', rooms: [['The wheel house', 'The east end: the great wheel that twists the yarn.'], ['The tar kettle', 'Half way down, where yarn is drawn through hot tar.'], ['The laying end', 'The west end, where strands are closed into cable.']] },
    4: { look: 'Three stone houses with iron doors, set apart from everything that burns.', in: 'Pitch, in kettles and in casks. Sand.' },
    5: { look: 'A stone hall with a ship’s stern window in its gable.', in: 'The register of marks. Master Shipwright Joran Tey.', rooms: [['The hall', 'A long table and the master’s chair.'], ['The mould loft', 'A bare floor chalked with the full-size lines of the next hull.'], ['The mark room', 'The register: every keel and its mark.'], ['Joran Tey’s room', 'A drawing board by the window.']] } },
  { walls: [wl([64, 14.2], [81, 14.2]), wl([70, 14.2], [70, 18]), wl([76, 14.2], [76, 18])], doors: [dr(67, 14.2), dr(73, 14.2), dr(78.5, 14.2)], marks: [{ t: 'winding', at: [24.6, 25.5], s: .8, label: 'the wheel', ly: 4.2 }, { t: 'furnace', at: [50, 25.5], s: .6, label: 'tar kettle', ly: 4.2 }] });

D('wendlemouth', {
  'Materials': 'Pale stone for the bridge and the exchange. Timber-framed granaries on stone legs, roofed with tile.',
  'How it is built': 'Granaries line both banks with their gable doors over the water, so a barge unloads by hoist straight into the loft. The bridge of seven arches carries the road from Port Sable across the Wendle, and the river road to Saint-Aumere leaves from its west end. The grain exchange stands beside it.',
  'Outside': 'A broad estuary crowded with barges, granaries along both banks, a bridge of seven arches, the road to Saint-Aumere leaving inland along the river. When the granary doors stand open at harvest the town smells of bread before it is baked.',
  'Inside': 'A granary is dim and dry, floored with tight oak, with bins to the roof. The exchange is a hall with a gallery, quiet until the price is called.',
  'Colours': 'Pale stone, red tile, brown river, and grain gold on every quay and sill.',
  'Roads and ways': 'The river road is paved and wide enough for two wains. Quays are stone with iron mooring rings. Narrow lanes run between the granaries, each ending in water stairs.' },
  { 1: { look: 'A stone-walled basin off the west bank, packed with barges gunwale to gunwale.', in: 'Grain barges from the terraces. Bargees from Vauclere. Passage up the river to Saint-Aumere.' },
    2: { look: 'Tall gabled houses on stone legs, each with a hoist beam over the water.', in: 'Grain, the only coin that matters. The stone legs keep it from the damp and from what comes out of the drains.', rooms: [['The hoist loft', 'Under the gable: the beam, the wheel and the trap.'], ['The bin floors', 'Bins to the rafters, each under seal.'], ['The sack floor', 'At quay level: scales, sacks and a tally desk.']] },
    3: { look: 'Seven pale arches, the middle one the highest.', in: 'A toll-house at the west end. Mooring rings in the piers.' },
    4: { look: 'A paved road on the west bank, the river on one hand.', in: 'A tow-path beside it. Wains, in harvest.' },
    5: { look: 'A hall of pale stone with a great slate board on its front, where the price is written up.', in: 'The price of bread for half the Round, set by Granary-Reeve Bastien Holm.', rooms: [['The floor', 'A ring of benches round a brass bushel measure.'], ['The sample room', 'Grain in numbered bowls, one from each barge.'], ['The reeve’s room', 'A desk, and a window on the river.']] } },
  { walls: [wl([82, 32.6], [95, 32.6]), wl([88.5, 32.6], [88.5, 36])], doors: [dr(85, 32.6), dr(92, 32.6)], areas: [{ k: 'room', r: [64.4, 26, 2.2, 2], noz: true }] });

D('marlstow', {
  'Materials': 'Pale stone and red tile in the upper town. The wall is whatever was nearest when it went up: house stone, quay stone, doors and carts, bedded in lime mortar and lime-washed thick on its upper side.',
  'How it is built': 'The upper town stands on a ridge. The lower town filled the slope between the ridge and the harbour. The wall runs along the foot of the ridge, across every street that joined the two, and it has no gate.',
  'Outside': 'An upper town of good houses on a ridge; below it, behind a wall with no gate, a whole quarter of streets gone teal at night, the glow seen from the sea. By day the lower town looks only empty.',
  'Inside': 'Upper houses keep their downhill shutters closed. In the lower town doors stand as they were left, and pale caps stand wherever someone was left.',
  'Colours': 'Pale stone, red tile, lime white on the wall. Below it grey by day, and at night teal in every window.',
  'Roads and ways': 'Upper streets are paved and swept. Every street that runs downhill ends at the wall, and its cobbles carry on underneath. In the lower town the air is still and the ground is laced with white thread.' },
  { 1: { look: 'Two rows of tall houses along the ridge with their backs to the lower town, and a quay at the west end.', in: 'Trade, as on any quay. A Tally notary. Nobody who will speak of the lower town.', rooms: [['A merchant’s house', 'A shop on the street and a parlour behind, its downhill windows shuttered for good.'], ['The upper quay', 'One crane, one warehouse, the port’s chain.']] },
    2: { look: 'A wall twice a man’s height, white on one side and bare on the other, with a walk along the top.', in: 'The wall’s watch. Torches, because fire burns spores.' },
    3: { look: 'Streets of houses falling to a harbour of sunk boats. Pale caps in the doorways. Teal in every window at night.', in: 'Everything its people left when the wall went up: a whole quarter’s goods. Walking blooms. Still air, which keeps a spore cloud hanging.', rooms: [['The market square', 'Stalls still set out.'], ['The warehouses', 'Along the lower harbour, their doors chained from outside.'], ['The houses', 'Tables laid, beds made, a quarter left in an afternoon.']] },
    4: { look: 'A low stone house built against the wall, white to the eaves.', in: 'The watch’s lime, in barrels.', rooms: [['The barrel room', 'Lime, kept dry.'], ['The watch room', 'A brazier and a bench. Wallwarden Pieter Lusk’s room.']] },
    5: { look: 'A stair cut down the cliff at the west end, outside the wall, to the lower harbour.', in: 'Wet steps and an old hand-rope. At the foot, the lower quay and the first of the caps.' } },
  { walls: [wl([49.6, 20.5], [49.6, 25])], doors: [dr(49.6, 23.7, 'v')], areas: [{ k: 'yard', r: [20, 29, 9, 5], noz: true }, { k: 'room', r: [12, 44.2, 30, 2.6], cells: 5, noz: true }], marks: [{ t: 'boat', at: [38, 52], s: .8 }, { t: 'boat', at: [50, 53.5], s: .8 }], text: [{ at: [24.5, 32], s: 'market', sz: 10, soft: true }, { at: [27, 47.8], s: 'warehouses', sz: 10, soft: true }] });

D('saltinge', {
  'Materials': 'Gravel, clay and timber. Houses are tarred weatherboard on oak piles. Pans are puddled clay. What stone there is came by boat.',
  'How it is built': 'The town stands on the only gravel bank. Everything else is built on the tide’s terms: pans banked with clay and filled through sluices, sheds on piles, plank walks on trestles. Rakers cross the flats on stilts.',
  'Outside': 'Flat grey marsh to the horizon, pans glittering, stilt-walkers moving across it like herons, a small town on the only gravel bank. At sunset the pans are a field of mirrors.',
  'Inside': 'A house is one room and a loft, tarred outside and bare wood within, with the stilts hung by the door. The salt-sheds are open at the sides and floored with slats, so the salt drains.',
  'Colours': 'Grey marsh, silver pans, black tarred board, white salt in heaps.',
  'Roads and ways': 'On the bank, one gravel street. Off it, plank walks and the clay banks of the pans. The tide channels are roads for a flat boat at high water, and mud at low.' },
  { 1: { look: 'A hump of shingle with a single row of black houses along its crest.', in: 'Stilts. Salt, cheap.', rooms: [['A raker’s house', 'One room and a loft, stilts by the door.'], ['The stilt-maker’s', 'Poles, straps and foot-blocks.'], ['The weigh-house', 'A beam scale, and the Tally’s notary.']] },
    2: { look: 'Ranks of square pans, each at a different depth of brine, with rakers on stilts drawing the crust to the banks.', in: 'Salt, in wet heaps. Rakes and sluice boards.' },
    3: { look: 'Winding creeks of brown water, bare mud at the ebb.', in: 'Ditch-monitors in the warm channels in summer, slow until the sun warms them. The tide.' },
    4: { look: 'Three long sheds on piles, open at the sides, white to the rafters.', in: 'Salt, drying on slats and then bagged.', rooms: [['The drying floors', 'Slatted, raked over twice a day.'], ['The bagging end', 'Sacks and a scale.']] },
    5: { look: 'A timber tower on four legs at the edge of the flats, with a thatched box on top.', in: 'A horn, for the tide. A watcher who counts the rakers out and counts them back.' } },
  { marks: [{ t: 'board', at: [60, 32.6], s: .7, label: 'stilt racks' }, { t: 'table', r: [36.4, 29.4, 2.4, 1.8] }], text: [{ at: [37.6, 33], s: 'weigh-house', sz: 10, soft: true }] });

D('brineholt', {
  'Materials': 'Dark stone for the walls and the castle. Slate. Tarred oak on the quay. Northern stove-plates on the sterns of the ships.',
  'How it is built': 'A walled harbour with a castle on a rock at its west end. The reavers’ quay runs along the inside of the harbour wall. Plate Street climbs from the licence-house toward the castle, with taverns on both sides.',
  'Outside': 'A walled harbour with a castle on a rock, reaver ships with northern stove-plates nailed to their sterns as trophies.',
  'Inside': 'Taverns are low, hot and loud. The licence-house is one tidy room with a rail across it. The castle is cold.',
  'Colours': 'Dark stone and tavern lamplight. The dull black of a stove-plate among painted sterns.',
  'Roads and ways': 'The quay is stone, scarred where iron has been dragged across it. Plate Street is cobbled and steep, with a gutter down the middle. The castle is reached by one stair cut in its rock.' },
  { 1: { look: 'Four ships moored stern-to, each with a plate nailed up where her name would be.', in: 'Reavers fitting out at the thaw: casks, sledges, crowbars, tackle for a load that takes two to carry. Charts of Orlen’s coast drawn by reavers.' },
    2: { look: 'A small stone house at the head of the quay, with a queue outside it at the thaw.', in: 'Licences, sold by Licenser Tobias Wren. His book of the stories he has bought.', rooms: [['The rail', 'Where a captain pays for the licence.'], ['The back room', 'Where Wren writes the stories down.']] },
    3: { look: 'Fourteen doors on a steep street, with light and noise from every one.', in: 'News from the north. Corvin Hale’s crew in the off-season. The only talk on the Shore of Orlen as a place.', rooms: [['A taproom', 'Long tables and a hearth.'], ['The snug', 'Where a story is sold and one is told back.'], ['The lofts', 'Crew lodging.']] },
    4: { look: 'A square keep on a rock above the harbour.', in: 'The Compact’s garrison. The harbour chain’s winch.', rooms: [['The hall', 'Bare, with a long table.'], ['The guardroom', 'At the stair head.'], ['The lock-up', 'Below the hall.']] },
    5: { look: 'A paved yard of four rows, with Greystair plates stood on edge in each like headstones.', in: 'Stove plates, to buy, never cheap: each one a house.' } },
  { walls: [wl([36.4, 32], [36.4, 38]), wl([80, 14.2], [92, 14.2]), wl([86, 14.2], [86, 17])], doors: [dr(36.4, 36.4, 'v'), dr(83, 14.2), dr(89, 14.2)], stairs: [{ r: [77.4, 17.4, 2.6, 5], d: 'n' }] });

D('seaverne', {
  'Materials': 'Brick, new and red. Tile. Old grey stone at the fishing harbour, which was here first.',
  'How it is built': 'A grid of brick streets laid out behind an old fishing harbour. The new quay has a wall on its east side and a chain that reaches only part of the way across: the only port on the Shore without a full harbour chain.',
  'Outside': 'A new town of brick on an old fishing harbour, its quays crowded with ships flying flags from beyond the Round, painted strangely.',
  'Inside': 'Brick houses are square and plain, built to one pattern. Market booths are canvas on poles. The Compact house has a chamber larger than one seat needs.',
  'Colours': 'Brick red, where every other port on the Shore is pale. Old grey stone at the fishing harbour. The paint of foreign hulls.',
  'Roads and ways': 'Straight streets paved in brick, with a drain down each side. The quay is new stone. The old harbour keeps its cobbled slip and its net-poles.' },
  { 1: { look: 'Five rows of booths between the quay and the town, with a painted board over each.', in: 'Passage beyond the Round. Goods from far coasts. Passage-broker Ilse Danner.', rooms: [['A broker’s booth', 'A table, a chest and a board of sailings.'], ['The far-goods row', 'Things nobody on the Shore has a word for.']] },
    2: { look: 'A chain from the east tower to a buoy in mid-channel, and open water beyond the buoy.', in: 'One winding-house. The gap.' },
    3: { look: 'Streets of red brick houses, all of an age.', in: 'Lodgings, for those waiting on a berth.', rooms: [['A lodging house', 'Rooms off a stair, a shared kitchen.']] },
    4: { look: 'A small grey harbour with a cobbled slip, older than everything round it.', in: 'Fishing boats, nets on poles.' },
    5: { look: 'The largest brick building in the town.', in: 'The record of Seaverne’s quarrel over its vote.', rooms: [['The chamber', 'Where Seaverne argues its vote.'], ['The clerks’ room', 'Copies of every letter sent to Port Sable.'], ['The notary’s room', 'The Tally’s notary, who keeps the bound word.']] } },
  { walls: [wl([62, 17.2], [78, 17.2]), wl([70, 17.2], [70, 21])], doors: [dr(66, 17.2), dr(74, 17.2)], marks: [{ t: 'winding', at: [10, 50], s: .8, label: 'winding-house', ly: 4.4 }, { t: 'light', at: [56, 56], s: .5, label: 'buoy', ly: 3.4 }] });

// ---- Batch 2 (2026-12-13): the Watchhouse and the rest of the Blackfen. Atlas: 2-the-blackfen.md.

D('watchhouse', {
  'Materials': 'Grey stone, squared and tight-jointed in the Crown’s manner. A dark plank roof under a skin of ash; the slates fell under wet ash in S.1. Oak for the door, which lies face-down by the step. Iron only where the Crown put it: the ring in the assize corner and the drain cover.',
  'How it is built': 'A grey stone box 8 m square with 3.2 m walls, built narrow on purpose. One door, facing west, 1.35 m wide under the lintel, and behind it a passage 1.7 m wide and 3.4 m long where everyone off the Causeway was counted. A stone culvert a crawl wide runs from under the hearth, beneath the passage, out to the yard ditch. The timber partitions were burned in a hungry winter, so it is one room now.',
  'Outside': 'Ash drifts against every wall. From the yard’s edge you see, in one look: the house, the ring of dark stone by the west fence, the gallows stump, the Naming Stone, three figures standing in the flooded south-east corner, and the stable piers going off into the reeds to the north-west.',
  'Inside': 'It smells of peat smoke, wet wool and tallow. Sound is close and dead. The hearth on its raised plinth against the east wall is the only light. Where each partition stood there is a line of char on the flags.',
  'Colours': 'Grey stone, grey ash, dark plank. Hearth orange on forty faces. The white of salt, when Joan lets it be seen.',
  'Roads and ways': 'The King’s road ends at the hard standing in firm ground. A water path goes west through Withy Bottom to the only clean pool. The yard ditch runs along the south wall. East, the yard meets the Causeway at the pack’s rubble wall, which has one narrow gap on its north-east side.' },
  { 1: { look: 'A sawn-off oak stump on a square of rammed stone, in full view of the door.', in: 'Nothing to take. It is where the house can see you.' },
    2: { look: 'A ring of dark stone in the lee of the west fence, with hollows pressed into the grass round it, none across another’s line to the dark.', in: 'The doorstep due, in a low box: one rag, one stick. The coughers the house will not have inside.' },
    3: { look: 'Trodden ash in front of the west door, with the door itself lying face-down by the step.', in: 'The nail shrine (A NAIL FOR AN OPEN DOOR. TAKE ONE AND YOU OWE ONE). The chalked barter board. The ash-post, notched every spring at the deepest drift: thirty notches, one year missing.' },
    4: { look: 'A gap 1.35 m wide under one lintel stone, and a stone passage behind it scarred on both sides at blade height.', in: 'The cut on the inside jamb: 1.35. DO NOT WIDEN. THE CROWN DID NOT, under the lintel. The clerk’s hatch, low in the south wall, bricked up, with Osric Brayne’s sheet behind it.' },
    5: { look: 'One room under a low plank roof, lit from the east wall, with forty people’s bedding rolled against the walls by day.', in: 'The warning book. The muster book. Joan’s salt. Winna’s pot.', rooms: [['The hearth', 'On a raised plinth against the east wall, with the drain cover in front of it. Ottor Blewitt keeps the fire.'], ['The wayfarers’ room', 'North: four couriers’ bunks once, the goblin nest now.'], ['The tally room', 'South: the clerk’s desk gone, nail holes where the salt bin stood.'], ['The strong corner', 'North-east: the warden’s chest under the stub of the loft stair, where Joan hides the salt.'], ['The assize corner', 'South-east: an oak post with the Crown’s iron ring, where Edda was tied.'], ['The cold corner', 'Where the coughers are kept, as far from the hearth as the room allows.']] },
    6: { look: 'A square of dark under a lifted iron cover: a stone culvert a crawl wide.', in: 'The goblins’ road into the house. Salt across its mouth, when Margery has spoken the ward over it.' },
    7: { look: 'A waist-high stone by the road, its flat top scratched over with names in many hands.', in: 'The names.' },
    8: { look: 'Squared stones standing in a sheet of still water, and three figures standing among them.', in: 'The Unnamed. Stones, most with no names. The naming is done here.' },
    9: { look: 'A sheltered hollow of withies with a clear pool in it and a cart sunk to its axles in pale growth.', in: 'The only clean pool. A lime pit. The Spore-Choked Cart. Walking blooms, which come and stand here.' },
    10: { look: 'A double row of stone piers going off into the fog, each cut with a horse’s name.', in: 'The Gnawed Bone Heap, with Gale’s kettle hat on it. The Blackfen Ogre.', rooms: [['The stalls', 'Two piers to a stall, the roof long gone.'], ['The tack end', 'Nearest the house: iron hooks still in the piers.']] },
    11: { look: 'A flooded cut with stepped sides and grey spoil heaps round it.', in: 'Squared stone, left where it was cut. The blind quarry-troll. Keep still.' },
    12: { look: 'A short covered way of stone posts under a plank roof, in the yard’s south-west corner.', in: 'Scratches low on the posts. The gallery-crawler has been seen here.' },
    13: { look: 'A wall of tower rubble across the road with one narrow gap on its north-east side.', in: 'The plunder pile behind it, salt and iron uppermost.' } },
  [{ lv: 1, marks: [{ t: 'bed', at: [20.4, 8], s: 2.2 }, { t: 'bed', at: [22.6, 8], s: 2.2 }, { t: 'bed', at: [24.8, 8], s: 2.2 }], text: [{ at: [23, 13], s: 'the cold corner', sz: 11, soft: true }] }]);

D('causeway', {
  'Materials': 'Grey grit for the tower and the toll house. The road is a bank of rammed stone and clay on oak stakes. Black stumps of old fence along both edges.',
  'How it is built': 'A raised road running dead straight east across the wet, about 60 miles from the Watchhouse to Brackenreach, with a leaning stone marker at every mile and a passing place every half mile. The footings are staked: the road should have sunk a hundred years ago and has not. The tower is square, one room to a floor, with one door at the foot, a spiral stair in the north-west corner and a stair down inside the wall to a water gate on the fen side.',
  'Outside': 'A grey bank running dead straight to the horizon between two sheets of flat water, each reflecting the sky so that the road seems to cross nothing. Herons stand in the water on both sides, watching. The tower at the near end is the tallest thing for miles: grey grit, roofless now, its top ragged against the sky.',
  'Inside': 'The tower is cold and smells of wet stone and old iron. Its door is stopped with stone, so what light there is comes down the stair from the open top. The toll house is a squat room on each side of the road with the bar between them.',
  'Colours': 'Grey road, grey water, grey sky. Black fence stumps. The white of a heron, and of twenty-six years of salt behind an iron door.',
  'Roads and ways': 'The road narrows to one sideways step at the pack’s wall. The long straight has no cover at all. Under the tower the culvert stair is a crawl, half under water at its foot.' },
  { 1: { look: 'Tower rubble piled across the road, with one gap on the north-east side.', in: 'The plunder pile: the Crown mail (to whoever has the gap), Callow’s broadaxe and waybill, salt and iron uppermost. The ork pack and its old grey-jawed leader.' },
    2: { look: 'A walled yard on the first good stone, with the tower’s fallen top lying in it.', in: 'The bell, on its side in the mud, its tongue gone.' },
    3: { look: 'A square grit tower of four floors, the top one open to the sky.', in: 'The Watch’s dead. The tower roster. Twenty-six years of salt. The watch-board in Pim’s hand. The bell’s tongue, hidden in the bell-loft, wrapped in a Watch cloak.', rooms: [['The guardroom', 'The foot: the door stopped with stone, and the Watch’s dead.'], ['The armoury and salt store', 'First floor, behind an iron door: racks, and the salt.'], ['The muster room', 'Second floor: the watch-board and a long table.'], ['The serjeant’s quarters', 'Off the muster room: a cot.'], ['The top', 'Roofless: the bell-loft beam, and the view.']] },
    4: { look: 'A stair inside the thickness of the wall, from the guardroom floor down to a low arch on the fen side with water half way up it.', in: 'The one shortcut. Rafe and Merrick left this way.' },
    5: { look: 'Exposed road with a leaning numbered marker at every mile and nowhere to stand out of sight.', in: 'Greymaw, waiting at the passing places. Gallows herons.' },
    6: { look: 'An overturned stone freight wagon with five horse skeletons tangled in harness under it.', in: 'Harness iron. When the water rises it hides the harness first.' },
    7: { look: 'A squat stone house built across the road, with the road passing through it under a toll bar.', in: 'The Watch’s second post: a toll table, a hearth, a goblin nest now.', rooms: [['The toll room', 'North of the road.'], ['The keeper’s room', 'South of the road: the hearth.']] },
    8: { look: 'The upper floors and signs of three inns standing out of the water beside the road.', in: 'The Three Swans, the Wayfarer’s Rest, and one whose sign has lost its name.' },
    9: { look: 'The bank coming down onto firm ground, with a road branching south.', in: 'Brackenreach ahead. The Salt Trace to the south.' } },
  [{ lv: 1, walls: [wl([79, 8], [79, 32])], doors: [dr(79, 20, 'v')], text: [{ at: [82.6, 11], s: 'serjeant', sz: 10, soft: true }] }]);

D('burning-bank', {
  'Materials': 'Peat: cut, stacked, burned, or cooled hard. Ash. Root-mat for roofs. Bog-oak, black and hard enough to make tools. Reed for hangings.',
  'How it is built': 'Nothing here was built but the cutters’ huts and ladders. The underburn hollowed the peat into halls and left a crust of root-mat over them; where the crust has fallen in there is a fire-well. The Bank folk cut their rooms into a peat wall that has cooled, close enough to the fire to stay warm all winter without fuel.',
  'Outside': 'From above: black cut banks, peat stacks nobody will burn, smoke rising from a hundred holes in the moss, and in places the ground fallen through into a smoking pit.',
  'Inside': 'Grey ash floors knee-deep and soft as flour, roofs of matted root, and walls that glow dull red where the fire is still working, pulsing slowly as air reaches it. It is warm, the only warm place in the fen. It smells of burning and of something older, like tea. Sound dies in the ash.',
  'Colours': 'Black peat, grey ash, dull red walls. The leather brown of the Sleepers. Grey light let down through the roots.',
  'Roads and ways': 'Ladders down the fire-wells. In the halls the way is wherever the last feet went, because the ash holds every footprint. The Trackway is split oak planks laid on the old bog, running down and east into the dark.' },
  { 1: { look: 'Long black peat faces with stacks along their tops, the cutters’ huts, and a smoking pit with ladders down its side.', in: 'Peat-bricks for fuel. Cutters’ tools, with iron beetles in them. Gallows herons at the fire-well, waiting for whatever falls in.', rooms: [['The cutters’ huts', 'Turf, one room each.'], ['The fire-well', 'The way in: cutters’ ladders down its side.']] },
    2: { look: 'Cold halls with floors of soft ash, under root-mat roofs letting down grey light.', in: 'Ash-rats in swarms. In winter an ork pack, which comes in at the north fire-wells and dens here until thaw.' },
    3: { look: 'A row of low doorways in a cooled peat wall, each hung with reed, with a glow in the floor inside.', in: 'Warm shelter for a winter. Peat-bricks and bog-oak carvings. About thirty Bank folk, most of them coughing.', rooms: [['A room', 'Cut square into the peat: a sleeping ledge, a reed hanging, a cooking hole dug down to the glow.'], ['Ada Wellock’s room', 'At the fire end, where she can watch the colour of the wall.'], ['The passage', 'Along the front of the rooms, on the south side, away from the orks.']] },
    4: { look: 'Black oak trunks standing floor to roof like the pillars of a hall.', in: 'Bog-oak, hard as iron.' },
    5: { look: 'Brown faces and folded hands in the peat walls, perfect to the eyelashes.', in: 'The Sleepers’ ornaments, which the Bank folk forbid anyone to take. A small bronze bell, in one pair of hands.' },
    6: { look: 'Walls glowing red and orange, the floor cracking into fire, heat like an open oven.', in: 'Nothing that can be carried out.' },
    7: { look: 'Roaring steam and hot black pools under a hole of sky.', in: 'The fallen fire-well, which drops straight back to the Warm Rows.' },
    8: { look: 'A road of split oak planks on the old bog, going down into the dark.', in: 'Old planks, still sound, older than the Sleepers.' },
    9: { look: 'A black pool in a round chamber. The planks run down into the water. This is as far as anyone has followed the Trackway; whether it goes on under the pool, nobody knows.', in: 'On still nights, the Bank folk say, a bell sounds from under the water.' } },
  { walls: [wl([64.4, 26], [97.2, 26]), wl([68, 19.6], [68, 26]), wl([76, 19.2], [76, 26]), wl([84, 18.7], [84, 26]), wl([92, 18.3], [92, 26])], doors: [dr(66.3, 26), dr(72, 26), dr(77.4, 26), dr(88, 26), dr(94.6, 26)] });

D('low-harrow', {
  'Materials': 'Grey stone to the first floor and timber above, under slate. Planks, doors and shutters for the roof road. Oak for the stakes of the dry ways.',
  'How it is built': 'A market town sunk to its eaves. What stands above the water is roof: ridges, chimneys, upper windows, the chapel belfry and the market cross. The dry ways are lines of staked ground under the reeds, driven with the word, and the old stakes hold in bog that should have swallowed them a century ago.',
  'Outside': 'A town seen from above, sunk to its eaves: roof ridges in rows like the backs of animals, chimneys standing out of flat water, a market cross rising alone where the square was. When the water is clear the streets show underneath, with doors and window-boxes and a handcart still in a lane.',
  'Inside': 'Upper rooms open off the roof road through their windows. Each is a floor of wet boards over a flooded room.',
  'Colours': 'Slate grey, water grey, weed green at every waterline. Under a hoarfrost moon the water freezes glass-clear and the whole drowned town lies under the ice like a town under a window.',
  'Roads and ways': 'The roof road: ridges, walls and upper windows joined by planks, the long way round. At the guildhall a rope crosses a gap of open water. The dry ways look like nothing at all: reed, and water, and here and there the grey head of a stake.' },
  { 1: { look: 'An old flood bank running in toward the first roofs.', in: 'The last dry ground.' },
    2: { look: 'Planks from ridge to ridge and sill to sill.', in: 'Eel lines baited along the roofs. Gallows herons on the ridges.' },
    3: { look: 'A carved stone face on a guildhall wall, mouth open, with a rope through the mouth and across open water.', in: 'The rope. Upper-floor salvage.', rooms: [['The upper chamber', 'A long room with its windows at the waterline.'], ['The loft', 'Under the slates, dry.']] },
    4: { look: 'A stone cross standing out of the drowned square, with a boat tied to it.', in: 'The boat, always bailed. Nobody has seen its owner.' },
    5: { look: 'Streets under the water: doors, window-boxes, a handcart in a lane.', in: 'Harrow eels in every flooded room. Bloodwicks in the warm shallows.' },
    6: { look: 'A belfry standing out of the water.', in: 'The bell, hanging in the flooded upper chamber.' },
    7: { look: 'A stone house over a broken gate, its cellar steps going down into black water.', in: 'Bones on the cellar steps. The harrow eels’ lair.', rooms: [['The gate room', 'Above: the broken gate’s gear.'], ['The cellars', 'Below: flooded black.']] },
    8: { look: 'A cluster of roofs with things lashed to their chimneys.', in: 'A cradle lashed to a chimney, a rain-barrel, a door laid flat for a floor, a name chalked on slates.' },
    9: { look: 'A lane under clear water with a cart standing in it, the ox upright in the traces.', in: 'The ox, kept by the cold.' },
    d1: { look: 'A grey post-head a hand above the water, notched across the top.', in: 'The notches: how deep, which way, how old.' },
    d2: { look: 'Rings of stake-heads where two lines meet.', in: 'A few paces of ground that holds.' },
    d3: { look: 'A passing place on the Causeway with a cart standing in it.', in: 'The Watch’s salt, if the band has left any. A carter’s cart, where its oxen were left yoked.' },
    d4: { look: 'A ring of black stake-heads in flat water with grey houses on piles inside it.', in: 'See the Stakeby sheet.' },
    d5: { look: 'A line of stake-heads going east past the gap, covered except at low water.', in: 'Edda’s own driving.' } },
  { walls: [wl([65.8, 40], [65.8, 48]), wl([96, 65.2], [108, 65.2])], doors: [dr(65.8, 46, 'v')] });

D('saint-orras-steps', {
  'Materials': 'The rock itself: dark stone streaked with ash. The chapel, the ossuaries and the Foot Gate are cut into it; the hospice and the Candle are built of the stone that came out. Glass on four sides of the lamp. Rope for the lift.',
  'How it is built': 'A stair of seven hundred steps winds round the rock in eleven switchbacks, with a shrine in a niche at every turn. The hospice’s three wards step up the south shoulder. The lamp-tower stands thin and tall on the crown. Inside, galleries of niches run back into the rock, and the deepest ends at a walled door.',
  'Outside': 'From miles off: a black tooth on the western horizon with a single point of yellow light at its top every night. Close: dark stone streaked with ash, the stair winding round it in switchbacks, the hospice’s roofs stepped up the south shoulder, and the lamp-tower on the crown.',
  'Inside': 'Inside the rock: cold, dry, perfectly quiet, galleries of niches going back into the dark, and names cut on every surface, small and close as writing on a page. The wards are warm and smell of herbs and lamp oil.',
  'Colours': 'Black rock, grey ash, bone. The yellow of the Candle. Green on the garth terraces.',
  'Roads and ways': 'The Corpseway ends at the Foot Gate. The Pilgrim Stair is the only way up while the corpse-lift is broken. Inside, the galleries are a stretcher wide.' },
  { 1: { look: 'Two stone benches facing each other across the end of the road, cut close with names.', in: 'The last warning: avoid a lower door.' },
    2: { look: 'A gatehouse cut into the foot of the rock, with a low hatch beside its door.', in: 'The hatch where the dead are received and named.', rooms: [['The receiving room', 'Behind the hatch.'], ['The almonry', 'Where the penitents sleep.']] },
    3: { look: 'A sheer east face with a rope hanging part way down it.', in: 'The stretcher lift, broken since S.9. Mending it opens the shortcut.' },
    4: { look: 'Steps turning back on themselves eleven times, a shrine in a niche at every turn.', in: 'Clean water, from a spring behind a wall at the third turn.' },
    5: { look: 'Three long roofs stepped up the south shoulder, with terraces of green between them.', in: 'Herbs from the garth. About twenty sick, many with the cough. Staunch, if a Keeper will teach it.', rooms: [['The three wards', 'One above the other on the slope.'], ['The infirmary', 'Where staunch is still practised.'], ['The kitchen', 'Its hearth unbroken since S.0.'], ['The herb garth', 'On terraces.']] },
    6: { look: 'A long low room cut into the rock.', in: 'Her beacon-fire, carved over the altar. The first names, worn almost smooth.', rooms: [['The nave', 'Long and low.'], ['The altar end', 'Under the carved beacon.']] },
    7: { look: 'A thin tall tower on the crown, with glass on four sides.', in: 'The lamp, lit every night with the fen’s offered oil.' },
    8: { look: 'Galleries of niches floor to ceiling, a name cut under every one.', in: 'A family’s name. Dry air; nothing fruits, and nothing stands up.' },
    9: { look: 'A hall with names on every wall and a table for the book.', in: 'The Steps’ register, the only complete record of the west fen’s dead. Brother Bede, blind, who reads the cut names with his fingers.', rooms: [['The hall', 'The table and the register.'], ['Brother Bede’s cell', 'Off the hall.']] },
    10: { look: 'A walled-up doorway at the foot of the deepest gallery, with words cut round its frame.', in: 'The threshold-words, renewed each spring with salt and a speaking. Cold through the mortar.' },
    11: { look: 'Not seen.', in: 'The dead of S.1 and S.2, laid in rows without names. Thousands.' } },
  [{ lv: 0, walls: [wl([62.4, 92], [62.4, 100]), wl([64.6, 40], [64.6, 50])], doors: [dr(62.4, 97.6, 'v')], areas: [{ k: 'room', r: [36, 61, 8, 4], noz: true }, { k: 'room', r: [36.4, 67.4, 8, 4], noz: true }, { k: 'room', r: [36.8, 73.8, 8, 4], noz: true }, { k: 'room', r: [25, 61.6, 6, 4], noz: true }, { k: 'room', r: [24.4, 75, 7, 4.4], noz: true }], text: [{ at: [40, 60], s: 'three wards', sz: 10, soft: true }, { at: [28, 60.6], s: 'kitchen', sz: 10, soft: true }, { at: [28, 81.4], s: 'infirmary', sz: 10, soft: true }] },
   { lv: 1, walls: [wl([38.6, 6], [38.6, 22])], doors: [dr(38.6, 10, 'v')] }]);

D('dunmere', {
  'Materials': 'Grey stone and slate. Oak for the gates.',
  'How it is built': 'An old fort mound in the mere, ringed by a wall and a second wall higher up. One narrow causeway runs out to a two-towered gatehouse. Lanes step up the mound to the market square, the Moot Hall and the church at the top. Under it run the fort’s tunnels and the granary vaults.',
  'Outside': 'From the Salt Trace: a dark mound rising out of grey water with a ring of wall round it, a second ring higher up, and over everything the needle spire of the town church. At night one lantern burns in the gate arch.',
  'Inside': 'Steep lanes of grey stone and slate stepping up the mound, half the houses roofless, the upper town lived in, smoke from perhaps forty chimneys.',
  'Colours': 'Grey stone, blue-grey slate, the brown mere. One yellow lamp in the gate.',
  'Roads and ways': 'The Mere Causeway is narrow, one way in. The lanes are stepped. The Undercroft’s passages are walled off in places.' },
  { 1: { look: 'The ruins of a camp against the outside of the wall.', in: 'The dead of S.2 where they lay. Corpse-caps every autumn.' },
    2: { look: 'A narrow causeway to a two-towered gatehouse with words cut into its arch.', in: 'The Conditions. Ysolde Vey, the gate-reeve, who reads them aloud to everyone who asks to come in.', rooms: [['The gate passage', 'Between the towers.'], ['The gate-reeve’s room', 'In one of the towers.']] },
    3: { look: 'A lamp in the gate arch.', in: 'Garran’s Lantern, lit every night since the first autumn.' },
    4: { look: 'Roofless lanes inside the first wall, picked clean.', in: 'Ash-rats. Greymaw in hard frosts. The livestock yard, grown over.' },
    5: { look: 'A walled quarter, shut.', in: 'The Collapse dead. Walking blooms in its lanes.' },
    6: { look: 'A second wall round the upper town, with one gate.', in: 'The Wardmote’s watch.' },
    7: { look: 'A square with the old inn along its north side.', in: 'The weekly market. Ironwork from the last smithy. A night’s shelter in the inn yard, once.', rooms: [['The old inn', 'Three rooms in a row.'], ['The inn yard', 'Where newcomers sleep their one night.']] },
    8: { look: 'A stone hall on the square’s east side.', in: 'The town’s registers, which hold the south fen’s debts and claims.', rooms: [['The moot room', 'Where the twelve sit.'], ['The register room', 'Three registers have been burned and rewritten since S.1.'], ['The clerks’ room', 'The Moot clerks’ desks.']] },
    9: { look: 'A church at the top of the mound under a needle spire.', in: 'The bell, cast at Hob’s Height, not rung since S.2. A threshold that still holds.', rooms: [['The nave', 'Under the spire.'], ['The chancel', 'East, over the Granary Vault.']] },
    10: { look: 'Old fort tunnels under the mound, with passages walled off.', in: 'Where the riot of S.2 happened.' },
    11: { look: 'A vault under the church, behind a lock.', in: 'Seed grain, if you are worth it.' } },
  { walls: [wl([106, 72.8], [122, 72.8]), wl([114, 72.8], [114, 76]), wl([101.4, 40], [101.4, 52]), wl([88, 56], [88, 64]), wl([96, 56], [96, 64])], doors: [dr(110, 72.8), dr(118, 72.8)] });

D('brackenreach', {
  'Materials': 'Timber frame filled with brick, three storeys high. Stone for the bridge piers. Barricades of doors, carts and bridge planking.',
  'How it is built': 'One long street on a ridge above the river, with the market, warehouses and yards on the ground below it, where the water now stands. The bridge crossed on five stone piers to the workshops of the Far Bank. The Upper Row is entered by ladders to its first-floor doors, pulled inside at night.',
  'Outside': 'A long ridge of three-storey timber-and-brick buildings above a grey spread of water with roofless warehouses standing in it. The bridge’s stone piers march across the river with nothing on them but a single rope. From the Causeway you see the warehouse gables first, black against the sky, and the tannery chimneys.',
  'Inside': 'Upper Row houses are lived in from the first floor up. The ground floors are barricade. Rooms are low and crowded with salvage.',
  'Colours': 'Black timber, brown brick, grey water.',
  'Roads and ways': 'The Row is one street. Below it the Lower Market is crossed by plank and boat. The bridge is a rope, hand over hand above fast water.' },
  { 1: { look: 'The road coming down onto the river terrace past an empty toll post.', in: 'The old toll post.' },
    2: { look: 'A street of shopfronts blocked with doors, carts and bridge planking, with ladders to the first floor.', in: 'About ninety people. Tools and cart parts.', rooms: [['A Row house', 'Ground floor: barricade. First floor: the door and the ladder. Above: beds.']] },
    3: { look: 'A square of empty pens round a market cross that somebody keeps swept.', in: 'A locked well. Piers Ferrant, who sells ladder passage and salvage rights.' },
    4: { look: 'Roofless stores standing in water.', in: 'Salvage. Harrow eels. Floors that give way.' },
    5: { look: 'Pits that still stink after thirty years, a drying loft, and chimneys.', in: 'Tannery lime, enough to cure a hundred hides, which the town keeps secret.', rooms: [['The pits', 'In rows.'], ['The drying loft', 'Over them.']] },
    6: { look: 'A yard of stacked timber under a failing roof.', in: 'Wheelwright timber, the best seasoned in the fen. The roof, which will come down on whoever takes it.' },
    7: { look: 'Five stone piers across fast water, joined by one rope.', in: 'The rope.' },
    8: { look: 'Workshops with their doors open on the water, and one very long shed.', in: 'The ropewalk’s cable, worth more than anything in the town. Greymaw, denning in the ropewalk.', rooms: [['The smithy', 'Cut off since the bridge went.'], ['The cooperage', 'The same.'], ['The ropewalk', 'Four hundred paces long and perfectly straight, hung with a half-finished cable that runs its whole length.']] },
    9: { look: 'A broken weir, the river coming down through it in a white roar.', in: 'Nothing.' } });

D('merewick', {
  'Materials': 'Stone and slate. Oak for the mill wheel and the bridge. Scraps, thread and board for the records.',
  'How it is built': 'Stone houses up a slope, a squat chapel with a record room built on its side, a mill on a race below its pond, and a patched bridge. The reed plots lie downstream in neat strips.',
  'Outside': 'A cluster of stone houses up a slope, a squat chapel, a mill with its wheel still turning in a race of brown water, a patched bridge, and below it the reed plots in neat strips. The mill’s shutter has a pale shaved patch where a mark was cut and removed.',
  'Inside': 'The record room holds a whole village’s lives on stitched-together scraps. Every house keeps its own scraps sewn into something.',
  'Colours': 'Grey stone, brown water, reed gold. The pale patch on the mill shutter.',
  'Roads and ways': 'A lane climbs from the bridge to the chapel. The reed plots are reached along their own boundaries.' },
  { 1: { look: 'A bridge patched in boards of several ages.', in: 'Supports that shift every winter. The miller’s duty.' },
    2: { look: 'A brown pond and a cut leading round to the wheel.', in: 'Runoff and debris, and the start of every quarrel.' },
    3: { look: 'A stone mill with its wheel turning.', in: 'Flour. The miller’s measures, on an open table.', rooms: [['The grinding floor', 'The stones, and the open table.'], ['The back room', 'The miller and his son.']] },
    4: { look: 'A squat chapel with a room built against its side.', in: 'Mara Venn’s stitched books between boards. The copies, with their presenters and witnesses. The shared fragments, in chests with three keys.', rooms: [['The chapel', 'Where every line is read aloud three times.'], ['The record room', 'The books and the chests.']] },
    5: { look: 'The higher houses.', in: 'Scraps sewn into gloves, crocks and curtain cloth.' },
    6: { look: 'Neat strips of reed running down to the water.', in: 'Reeds. Boundaries, each from a missing post to a bent willow.' },
    7: { look: 'A shed by the graves.', in: 'Burial scraps, grouped by place and time in wrappers.' } },
  { walls: [wl([58, 39.4], [70, 39.4]), wl([94, 8], [94, 22])], doors: [dr(62, 39.4), dr(94, 18.6, 'v')] });

D('drowned-lantern', {
  'Materials': 'Grey stone, built for the coach trade. Glass in the lantern tower, still whole.',
  'How it is built': 'A big coaching inn on a low island: a stable yard, a taproom range, and a lantern tower at the corner. The upper floors have lost their roof. Under it are stone-vaulted cellars, and a brew-cellar below those, flooded.',
  'Outside': 'A big stone inn on a low island with water lapping its front steps. The upper floors stand open to the sky. The lantern tower at its corner still has its glass, and in fog the band lights it, so that it shines across the whole east fen like a ship’s light.',
  'Inside': 'The taproom is the only roofed room above ground, with the bar across it and the tally wall behind. The cellars are dry and vaulted.',
  'Colours': 'Grey stone, black water, lamp yellow in fog.',
  'Roads and ways': 'The Causeway’s old spur comes onto the island at the landing. Everything else is water.' },
  { 1: { look: 'The end of the old spur and a landing.', in: 'The band’s boat.' },
    2: { look: 'A roofless yard and stables.', in: 'The band’s hand-carts.' },
    3: { look: 'A low roofed room with a bar across it and a wall of notches behind.', in: 'The tally wall: thousands of notches, every share the band has given. Corwen Dole, who measures by tally.', rooms: [['The bar', 'Where a share is measured.'], ['The tally wall', 'Behind the bar.'], ['The back room', 'South-east, with a door that shuts.']] },
    4: { look: 'Rooms open to the sky.', in: 'Lookouts, in the rain.' },
    5: { look: 'A tower at the corner with a glazed room at its top.', in: 'A spiral stair. The lamp-room and its glass.' },
    6: { look: 'Four stone-vaulted bays.', in: 'The Watch’s salt, what is left of it. The Watchhouse’s rope and needles.', rooms: [['The store bays', 'Salt, rope, needles.'], ['The sleeping bays', 'Where the band sleeps.']] },
    7: { look: 'Steps down into black water, waist-deep.', in: 'Eels.' } },
  { walls: [wl([72, 28], [82, 28])], doors: [dr(76, 28)] });

D('salt-trace', {
  'Materials': 'Earth banks and old towpath. Lashed poles. Marker posts, rags and cairns. The White Trees are pale trunks with no bark.',
  'How it is built': 'A route more than a road: low embankments and towpaths joined across flat water by a ford, a raft and a pole bridge. A few of the oldest marker posts are staked with the word, and they are the only ones that never move.',
  'Outside': 'Low banks and towpaths threading flat water, marked with posts, rags and cairns that change meaning by the season. The White Trees stand up out of the fen like bones, and in every crook a grey heron.',
  'Inside': 'Nothing on the Trace has a roof.',
  'Colours': 'Grey water, brown bank, bone-white trunks, grey birds.',
  'Roads and ways': 'Embankments firm in summer and sinking in winter. The towpath, where boats were hauled by horses, is now walked. Long Wade has moved twice in ten years. Pole Bridge is rebuilt every spring.' },
  { 1: { look: 'A branch south off the Causeway’s east end, by Brackenreach.', in: 'The first marker post.' },
    2: { look: 'Low banks, slumped at the edges.', in: 'Marker rags and cairns. Greymaw, following loads.' },
    3: { look: 'A level path beside the water.', in: 'The Cinder Factors’ carriers and their waybills.' },
    4: { look: 'A ford, a stump, and a bridge of lashed poles.', in: 'Bloodwicks at the crossings. A raft, sometimes, at the Ferry Stump.' },
    5: { look: 'A grove of pale trunks with no bark, a heron in every crook.', in: 'The fallen salt store’s last sacks, spoiled. Steps cut in one trunk. The transfer landing. Salt, oil, needles and news from the south.' },
    6: { look: 'The Trace leaving the fen.', in: 'The Downs, and the sea roads.' } });

D('corpseway', {
  'Materials': 'An embankment of earth and stone. Benches of grey stone, worn hollow. The chapels are grey stone.',
  'How it is built': 'A raised track with two low stone benches facing each other every mile, twenty-two pairs, so that a stretcher can be set down level. Saint Ebbe’s sits in a bowl of ground out of the wind. Saint Leof’s stands at the water’s edge, with its village on the rise behind.',
  'Outside': 'A grey line of embankment across reed and water, and every mile two low stone benches worn hollow on top by a thousand stretchers. Names cut everywhere, small and close. On a clear night the lamp of the Steps is ahead the whole way.',
  'Inside': 'Saint Ebbe’s: swept floors under a season’s dust, an altar with no cloth, the vestry door shut. Saint Leof’s has not been opened since S.2.',
  'Colours': 'Grey stone, grey water. The yellow point of the Candle ahead.',
  'Roads and ways': 'The track is wide enough for a stretcher and its carriers. The last mile runs on a raised bank to the Foot Gate.' },
  { 1: { look: 'The embankment starting at the edge of the north fen.', in: 'The first bench pair.' },
    2: { look: 'Pairs of low benches a mile apart, cut with names and warnings.', in: 'A broken handcart, an account left beside a body, a Clean Rag, a lamp. Bier-poles in the halfway shelter. Lime, sometimes, left on a bench for the next carrier.' },
    3: { look: 'The longest bench of all.', in: 'The names of the people the penitents could not carry.' },
    4: { look: 'A raised bank, straight to the rock.', in: 'The Candle, ahead.' },
    5: { look: 'A gatehouse in the foot of the rock.', in: 'See Saint Orra’s Steps.' },
    6: { look: 'A plain nave, swept, the altar bare.', in: 'A targe over the door. Chapel pitch and tallow torches.' },
    7: { look: 'A small room with a press, and an oil store beyond it.', in: 'The fair copies, in the vestry press. Lamp Oil, in the oil store.', rooms: [['The vestry', 'The press.'], ['The oil store', 'Beyond it.']] },
    8: { look: 'A grey chapel at the water’s edge, its doors nailed shut from the outside.', in: 'Untouched since S.2: the dead’s belongings piled in the nave, a curate’s book of the names in order, blankets, a cask of altar wine. In the graveyard, fifty-one small stones, all named.' },
    9: { look: 'A village of shut doors on the rise.', in: 'The ford-stone in the shallows, a flat-topped boulder worn by hands.' } });

D('stakeby', {
  'Materials': 'Oak: piles, plank walks, grey houses. Beetles and marking cord.',
  'How it is built': 'Six houses on oak piles, joined by plank walks, inside a ring of drowned stakes. Under each house a stake-yard keeps seasoned oak wet so it will not split. In the middle stands the driving frame.',
  'Outside': 'A ring of black stake-heads standing out of flat water, and inside it six grey houses on piles, with a tall timber tripod in the middle. No smoke, unless someone stayed.',
  'Inside': 'One room to a house, over its stake-yard.',
  'Colours': 'Black stakes, grey board, flat grey water.',
  'Roads and ways': 'Plank walks from house to house. Beyond the ring, only the dry ways.' },
  { 1: { look: 'Black stake-heads in a wide ring.', in: 'The count.' },
    2: { look: 'A plank landing where the dry ways arrive.', in: 'Nothing left on it.' },
    3: { look: 'Six grey houses on piles.', in: 'Beetles and marking cord. Two or three old stake-hands, perhaps.', rooms: [['A house', 'One room, with the stake-yard under the floor.']] },
    4: { look: 'A tall timber tripod with a beetle on a rope.', in: 'The word, if anyone is left to give it.' },
    5: { look: 'Oak lying in water under the houses.', in: 'Seasoned oak. Harrow eels.' },
    6: { look: 'A row of stake-heads at different heights, the oldest nearly under.', in: 'A graveyard going down into the fen at the speed of a life.' } });

D('tavins', {
  'Materials': 'Crown stone at the station. At Alder Fold, low walls and thatch gone green.',
  'How it is built': 'A Crown post: a stone stable, a well and a keeper’s house by the south road. A path through the alder carr leads to three low farmhouses.',
  'Outside': 'A roofless keeper’s house, a stable with half a roof, and the well with a new rope on it. Three low farmhouses under red-barked alders, their thatch green, their doors shut.',
  'Inside': 'At Alder Fold everything is as it was left on a single morning thirty years ago.',
  'Colours': 'Grey stone, alder red, thatch green.',
  'Roads and ways': 'The south road passes the station door. The way into the fold is the charcoal path through the carr.' },
  { 1: { look: 'A stable, a well and a roofless house by the road.', in: 'Good water. Apples in autumn. In the keeper’s house hearth, a hidden box: Tavin’s Crown seal, his road-book of every traveller to S.2, and a letter to a daughter in the Downs.', rooms: [['The stable', 'Four stalls, half roofed.'], ['The keeper’s room', 'The hearth.'], ['The back room', 'Roofless.']] },
    2: { look: 'Red-barked alders in wet ground, with a path through them.', in: 'Greymaw in the carr. The boots at the end of the charcoal path, which may be Oren’s.' },
    3: { look: 'Three low farmhouses, their doors shut.', in: 'The wedding blanket. Mera Vey’s hen-house, with its brass hen-bell. Kitchen knives, a scythe blade, a quern.', rooms: [['The kitchen', 'As it was left.'], ['The inner room', 'As it was left.']] } },
  { walls: [wl([13.4, 22], [13.4, 30]), wl([64.8, 18], [64.8, 26]), wl([80, 28], [80, 36]), wl([66, 38], [66, 46])], doors: [dr(13.4, 27.6, 'v')], marks: [{ t: 'fire', at: [16.4, 23.4], s: .6 }] });

D('moss-hythe', {
  'Materials': 'Peat and turf. Bog-oak in the cut faces. The iron of a slane.',
  'How it is built': 'Step-cut banks worked back into the moss, one turf hut, and a stack built as big as a cottage.',
  'Outside': 'A black step-cut slope of peat above the fen, the cut faces striped brown and black, the moss between them green-gold and treacherous. One turf hut with smoke, and beside it a stack the size of a cottage.',
  'Inside': 'One room, black with peat smoke.',
  'Colours': 'Black and brown peat, green-gold moss.',
  'Roads and ways': 'The track is about seven miles over the high fen. On the banks, the cut faces hold and the moss between them does not.' },
  { 1: { look: 'A track over the high fen.', in: 'Nothing.' },
    2: { look: 'Long black peat faces, striped brown and black.', in: 'Bog-oak, black trunks older than the kingdom. Old stacks gone grey.' },
    3: { look: 'A turf hut with smoke, and a stack the size of a cottage.', in: 'The last stack, 23 kg to a carry. Brede’s spare slane.' },
    4: { look: 'A skin of moss with a slane standing in it.', in: 'Amis’s slane, if you are fool enough to go for it.' },
    5: { look: 'A small cairn.', in: 'A turf, left for what lives in the water. It does nothing.' } });

D('lost-towns', {
  'Materials': 'Each of the four has its own full sheet and its own detail: see Reedwake, the Nailhouse, Bellwether Yard and the Nine Stakes.',
  'How it is built': 'These four sheets are the first, smaller drawings, kept for comparison.' },
  { R: { look: 'Posts in rows in open water.', in: 'See the Reedwake sheet.' },
    N: { look: 'A low slag island with a nail-plate roof on it.', in: 'See the Nailhouse sheet.' },
    B: { look: 'A ring of stone pens round a bare bell post.', in: 'See the Bellwether Yard sheet.' },
    S: { look: 'Nine stakes and a cutters’ row.', in: 'See the Nine Stakes sheet.' } });

// ---- Batch 3 (2026-12-13): the Bell Road. Atlas: 3-the-bell-road.md.

D('bell-road', {
  'Materials': 'A pale road between drystone walls. Chapel towers of grey stone, most of them roofless now.',
  'How it is built': 'The old ore road from the Watchhouse north to the Citadels, with a line of eleven bell towers a carrying distance apart, about eight miles.',
  'Outside': 'A pale road climbing through grey hills in long switchbacks, with drystone walls on both sides running up over the skyline, and every eight miles or so a chapel tower standing above the road like a milestone. Their bell-frames show against the sky, empty or with the bell still hanging and its tongue wrapped.',
  'Colours': 'Pale road, grey hills. North, on clear days, the Citadels’ black scarp, and at night a red glow from Greystair.',
  'Roads and ways': 'The road itself, and the branches at the quarry junction to Rook’s Stair and the Drowned Measures.' },
  { '-': { look: 'A pale road and a line of towers.', in: 'Carriers paying the Roofed Mile detour. The Grey Lash, who move people for a price. Greymaw in the wooded cuts.' } });

D('last-gardens', {
  'Materials': 'Stone cottages. Walls raised with roof tiles, broken quernstones and pieces of carved lintel. Ash-screens on frames over the beds.',
  'How it is built': 'Six stone cottages inside a walled kitchen garden, its wall built higher with whatever the House could spare or lose. Four cottages have no doors and their windows are packed with rubble; two are heated and lived in. The beds are walled plots.',
  'Outside': 'Six stone cottages behind walls raised with roof tiles, broken quernstones and pieces of carved lintel. Green leaves showing above the nearest beds: the first green anyone has seen in miles. A woman brushing ash from cabbage leaves with a bundle of feathers, holding each leaf from beneath so it does not tear.',
  'Inside': 'The two heated houses are shared by all the households. The ruined cottages are stores and drying rooms.',
  'Colours': 'Grey stone, grey ash, and green.',
  'Roads and ways': 'Paths between the plots, brushed of ash every morning with the screens. At each gate a bare place where strangers wait. The garden path runs on to the House’s service wing.' },
  { 1: { look: 'A bare trodden place beside each gate.', in: 'Nothing. Bren Tal keeps the gate.' },
    2: { look: 'Walled plots under ash-screens on frames.', in: 'Roots, cabbage and flax. Seed, if you are trusted.' },
    3: { look: 'Two cottages with smoke.', in: 'Broth and boiled water. Clean cloth, which is bandages. Strap repair.', rooms: [['The hearth room', 'Where everyone eats.'], ['The sleeping room', 'Shared by all the households.']] },
    4: { look: 'Cottages with no doors, their windows packed with rubble.', in: 'Stores, and drying.' },
    5: { look: 'A covered cistern.', in: 'Water, its level falling. Sella Morn keeps it.' },
    6: { look: 'A shed where every stranger’s sack is opened.', in: 'Travellers’ stores, under inspection.', rooms: [['The inspection table', 'By the door.'], ['The store', 'Behind it.']] },
    7: { look: 'An apple tree trained flat against the warm stone. “The south wall” is the gardener’s phrase for the wall that faces south: here, the inner face of the garden’s north boundary.', in: 'A handful of small hard apples a year.' },
    8: { look: 'A path to a door in the House’s service wing.', in: 'Hundreds of stoppered jars with paper labels. Nera Halwen keeps the seed and the old plot names.' } },
  { walls: [wl([80, 22.6], [88, 22.6]), wl([80, 34.6], [88, 34.6]), wl([75, 52], [75, 58])], doors: [dr(86, 22.6), dr(86, 34.6)] });

D('halwen-house', {
  'Materials': 'Grey stone under slate, much of the slate fallen. Iron ribs for the glasshouse range. Brick for the cistern vault and the culvert.',
  'How it is built': 'Three unequal parts on a slope: a two-storey main block with a steep roof, a lower service wing running downhill, and a walled garden with a glasshouse range along the sunny side. The house is in two halves joined by one narrow service door. Beside the chapel stands a narrow tower with a bell-beam and no bell. Under the service yard lie a passage, a brick cistern vault and a culvert.',
  'Outside': 'A two-storey main block with a steep roof, much of it open; a lower service wing running downhill; the iron ribs of a glasshouse range. Slate still falls from the roof: some fragments on the front steps are furred with dirt, and some have clean sharp edges.',
  'Inside': 'The family rooms are tall and wet. The hall floor is an inlaid map of the estate. The service wing is low and plain, and warm where it is lived in. Upstairs there are floors that will not bear weight.',
  'Colours': 'Grey stone, wet slate, rust on the glasshouse ribs. Glass in the soil.',
  'Roads and ways': 'The carriage drive is an avenue of pollarded trees, now a tunnel of split trunks, built long so guests never saw the laundry yard. The servants’ path is shorter and still used. Under the yard the service passage follows the feeder channel.' },
  { 1: { look: 'A tunnel of split pollard trunks.', in: 'A long approach in view of the house.' },
    2: { look: 'A short worn path.', in: 'The gardeners’ way in.' },
    3: { look: 'A court, and a hall with a floor of inlaid stone.', in: 'The inlaid estate map, showing rooms that no longer exist. The Remnant: Serjeant Oren Vale and four retainers. Lady Maudren’s orders, in Oren’s chest.', rooms: [['The approach court', 'Walled, facing the drive.'], ['The entrance hall', 'The map underfoot.']] },
    4: { look: 'Two tall rooms, the table in the second still laid.', in: 'Plates left, silver gone.', rooms: [['The drawing room', 'South.'], ['The dining room', 'North: the table laid for a last meal.']] },
    5: { look: 'A narrow passage behind the family rooms, and a stair.', in: 'The way up.' },
    6: { look: 'Rooms open to the sky in places.', in: 'Sabeth Rill and her notes, in one bedroom. Floors that will not bear weight.' },
    7: { look: 'A narrow chapel. Over its door, a carved hand closed round a flame, the fingers polished by touching.', in: 'Seats for nine.' },
    8: { look: 'A narrow tower with an enclosed stair.', in: 'Wage accounts and boundary sketches. One broken tread near the top.', rooms: [['The stair', 'Narrow, enclosed.'], ['The upper room', 'Dry: documents judged unimportant.']] },
    9: { look: 'A narrow door.', in: 'The only way between the house’s two halves.' },
    10: { look: 'Six low rooms in two rows.', in: 'The garden plans, a fused mass of paper behind a swollen door. The seed room. The Garden Hands under Dema Rusk.', rooms: [['The kitchen', 'The one warm room.'], ['The pantry', 'Shelved.'], ['The scullery', 'Stone sinks.'], ['The garden office', 'Its door swollen shut.'], ['The seed room', 'Stoppered jars with paper labels.']] },
    11: { look: 'A yard downhill of the kitchen.', in: 'The water inspection point.', rooms: [['The laundry', 'On the yard’s north side.'], ['The servants’ stair', 'Down from the wing.']] },
    12: { look: 'A low passage under the yard beside a channel.', in: 'The feeder channel.' },
    13: { look: 'A brick vault the size of a chapel over still black water.', in: 'Old coins on the floor.' },
    14: { look: 'A culvert a metre wide.', in: 'A goblin nest at its end.' },
    15: { look: 'Low walls and iron uprights, glass in the soil.', in: 'Glasshouse fittings, many of them stolen already. A maintenance trench wired at ankle and throat height. The Gutter Kin’s sleeping bench and sorting bed.' },
    16: { look: 'A small room off the family passage, unlocked.', in: 'The atlas leaves its contents to the owner. Nothing is proposed here.' } },
  { areas: [{ k: 'room', r: [70, 46, 10, 7], noz: true }], text: [{ at: [75, 50], s: 'laundry', sz: 10, soft: true }] });

D('darnel-cross', {
  'Materials': 'Grey stone under a moss-thick roof. Oak for the beam. Grey blankets on lines.',
  'How it is built': 'A long low coaching inn at a crossroads: a common room, an upper floor nailed shut, a stable yard and a farrier’s shed. The upper floor rests on one oak beam, a trunk split along its length and propped at one end with a cart-shaft.',
  'Outside': 'A long low inn of grey stone with a moss-thick roof, the sign creaking over the cross.',
  'Inside': 'The common room is a maze of grey blankets on lines, each household’s space marked by a pot and a bed-roll. Above, the beam, with charcoal marks and dates climbing it like a child’s height on a doorpost.',
  'Colours': 'Grey stone, green moss, grey blanket. Charcoal on oak.',
  'Roads and ways': 'Two roads cross under the sign. The drove road runs off through birch.' },
  { 1: { look: 'Two roads crossing under a creaking sign.', in: 'Road news, which lowers every price here.' },
    2: { look: 'A long room hung with blankets on lines.', in: 'Seven households, about thirty people. A pot and a bed-roll for each.', rooms: [['A household’s space', 'One of seven: a pot, a bed-roll, a blanket for a wall.']] },
    3: { look: 'Overhead, an oak trunk split along its length and propped with a cart-shaft.', in: 'In the nailed upper floor: blankets, a brass coaching horn, a locked strongbox with the inn’s last takings in Crown pennies, and the timetable.' },
    4: { look: 'A yard with stalls along one side.', in: 'Carriers changing animals.' },
    5: { look: 'A shed with a forge and an anvil.', in: 'Shoeing and harness for any animal you bring. Horseshoe nails. Ossa Denn, the farrier.', rooms: [['The forge', 'The anvil.'], ['The harness room', 'Straps and buckles.']] },
    6: { look: 'A well by the road.', in: 'Water.' } },
  { walls: [wl([10.6, 6], [10.6, 14])], doors: [dr(10.6, 12, 'v')], areas: [{ k: 'room', r: [4, 26, 20, 3.6], cells: 5, noz: true }] });

D('charcoal-lodge', {
  'Materials': 'Stone for the lodge and turf for its roof. Black earth. Birch.',
  'How it is built': 'A low stone lodge in a clearing of old burning floors: a standing rear wall, a damaged outer room, a dry bay, and a door only a frame wide.',
  'Outside': 'White trunks in every direction, close enough to touch two at once, and then a clearing: black earth in rings, a low stone lodge with a standing rear wall and a turf roof half fallen.',
  'Inside': 'A dry bay and a frame-wide door.',
  'Colours': 'White birch, black earth.',
  'Roads and ways': 'A lower track through the birch, off the road.' },
  { 1: { look: 'A track through close white trunks.', in: 'Greymaw. Birch-bark tinder, everywhere.' },
    2: { look: 'Rings of black earth where the clamps stood.', in: 'A turf at each floor’s edge. A burner’s long-handled rake and turf spade.' },
    3: { look: 'A low stone lodge, half its turf roof fallen.', in: 'The Gutter Kin, five of the six, after the move.', rooms: [['The outer room', 'Damaged.'], ['The inner room', 'Under the standing rear wall.']] },
    4: { look: 'A dry bay, with a spring close by.', in: 'Dry charcoal in the cache, enough to fire a forge for a week. The sealed jar: tallow.' } },
  { walls: [wl([69.4, 26], [69.4, 36])] });

D('split-kiln', {
  'Materials': 'Chalk and lime. Squat stone towers for the kilns.',
  'How it is built': 'Two limekilns at the foot of a chalk cut, with a yard of cottages and a fuel shed below them. One kiln is cracked from lip to firemouth and cold; the other works.',
  'Outside': 'A white quarry face behind two squat stone towers. One is split open; you can walk into the crack and look up at the sky through it. The other roars at night, its firemouth white, and everything for a hundred paces is pale with dust.',
  'Inside': 'Cottages with dust on every sill.',
  'Colours': 'White. The firemouth, whiter, at night.',
  'Roads and ways': 'A yard of beaten chalk. Fuel comes in by cart and lime goes out.' },
  { 1: { look: 'A yard of cottages, everything pale.', in: 'Three households, white to the eyebrows. A fuel driver whose child sleeps under the seat.', rooms: [['A cottage', 'Two rooms.']] },
    2: { look: 'A squat stone tower, its firemouth roaring at night.', in: 'Sacks of Lime, for graves and chimneys. A lime-burner’s long rake.' },
    3: { look: 'A tower split open, cold.', in: 'The dead man’s tools: a draw-hook and a pair of leather gauntlets, which nobody here will touch.' },
    4: { look: 'A shed of stacked fuel.', in: 'Fuel, bought with stone.' },
    5: { look: 'A white face with ledges, and a flooded sump at its foot.', in: 'Sea-shells in the chalk. The Blind Quarry-Troll, on its shelf.' } },
  { areas: [{ k: 'room', r: [8, 40, 10, 6], noz: true }], walls: [wl([13, 32], [13, 38]), wl([25, 32], [25, 38]), wl([13, 40], [13, 46])] });

D('bell-tender', {
  'Materials': 'Stone. A timber frame for the bell. Bronze, and felt.',
  'How it is built': 'A keeper’s house of two rooms beside a heap of fallen chapel and the stump of its tower. The bell sits in a timber frame in the yard.',
  'Outside': 'A stone house with a smoking chimney beside a heap of fallen chapel; the stump of the tower; a bronze bell sitting in a timber frame in the yard, its tongue bound in felt. From the step you can see the road north and south, and the quarry branch going up toward Rook’s Stair.',
  'Inside': 'One warm room and one cold.',
  'Colours': 'Grey stone, bronze, felt grey.',
  'Roads and ways': 'The quarry junction: the road, the quarry branch, and a sheep-track over the hill.' },
  { 1: { look: 'A heap of fallen stone and the stump of a tower.', in: 'The chapel’s altar plate under the fall: a silver cup and paten, if anyone digs.' },
    2: { look: 'A bronze bell in a timber frame, its tongue bound in felt.', in: 'Bell-Tongue Felt. A Hob’s Height bell, one of the line’s.' },
    3: { look: 'A small room with a fire.', in: 'Old Edrin. His father’s stroke-book.' },
    4: { look: 'A cold room with a bench.', in: 'Shelter, with your own fuel.' },
    5: { look: 'A roof drain.', in: 'Rafe clears it in chapter 15.' },
    6: { look: 'A sheep-track over the hill.', in: 'The way round the Roofed Mile.' } },
  { marks: [{ t: 'bed', at: [42, 12.4], s: 1.6 }, { t: 'table', r: [46, 15, 6, 1.4] }] });

D('rooks-stair', {
  'Materials': 'Grey quarry stone. Rope, ladders and chalk. Timber for the Hanging Shed.',
  'How it is built': 'A quarry pit on four benches at +8, +4, 0 and −2 m, with the first quarrymen’s galleries behind. The Hanging Shed juts out over the drop on beams. A 1.35 m service cut joins the gate to the middle bench.',
  'Outside': 'A vast grey bite out of the hill, terraces stepping down into a mist that lies in its bottom, the Hanging Shed jutting out over the drop on its beams like a heron’s head. Ropes, ladders and chalk marks everywhere.',
  'Inside': 'The sound of water dripping into the sump. On the faces, the pale scars of cuts made two centuries ago and the dark scars of falls made last winter.',
  'Colours': 'Grey stone, white chalk marks, mist.',
  'Roads and ways': 'The service cut, the scree ramp, ladders and ropes. On the middle bench the inner lane is safe.' },
  { A: { look: 'A gate with a work shelter beside it.', in: 'Dressed stone and iron fittings, traded. Route knowledge and inspection marks, sold.', rooms: [['The work shelter', 'Where newcomers are given the worst inspected jobs.'], ['The trade point', 'At the gate.']] },
    B: { look: 'A passage 1.35 m wide cut through the rock.', in: 'A broken ladder overlooking the sump.' },
    C: { look: 'A terrace of roofs against the face, with a cracked outer edge.', in: 'The inspection board, a rope anchor, a spring. The Benchwardens: eighteen cutters, haulers, dependants and tally hands.' },
    D: { look: 'A slope of loose stone, open to view.', in: 'Bad footing.' },
    E: { look: 'A winch with a frayed carrier hanging over a marked lane.', in: 'The carrier.' },
    F: { look: 'Cold black water with a shallow margin round it.', in: 'Nothing anyone has brought up.' },
    G: { look: 'Pillars of uncut stone and spoil heaps, with a fractured overhang marked over one side.', in: 'Dressed stone. The troll’s ground.' },
    H: { look: 'A gallery mouth broad enough for the troll, bending out of sight.', in: 'The way to the old galleries.' },
    I: { look: 'A shelf of rock.', in: 'The Blind Quarry-Troll, at rest.' },
    J: { look: 'A shelter at the pit’s bottom.', in: 'The way out.' },
    S: { look: 'A shed on beams over the drop, its ropes going down into the fog.', in: 'Brida Coyle, if she is still working her rope.' },
    '-': { look: 'Old galleries with marks on the lintels.', in: 'Holding marks. Nobody goes far in.' } },
  { walls: [wl([51.4, 2], [51.4, 10])], doors: [dr(51.4, 7.6, 'v')] });

D('roofed-mile', {
  'Materials': 'Stone piers and vault under a roof of grey shale. Keystones cut with marks.',
  'How it is built': 'An avalanche gallery a mile long carrying the road under the slope: open arches on the valley side, a recess between each pair of piers, a solid inner wall, and a roof-space above the vault under the shale. The keystones’ marks are why it still stands.',
  'Outside': 'A long low colonnade on the hillside, the open arches looking out over the valley like the windows of a cloister, the roof above them a slope of grey shale.',
  'Inside': 'Almost clean ground, because the roof keeps the ash off; recesses between the piers; walls streaked with something greasy; strips of hide hanging from cracks under the roof; the wind moving across the arches with a low uneven whistle.',
  'Colours': 'Grey shale, pale clean ground, grease-dark walls.',
  'Roads and ways': 'The road itself, for a mile. The sheep-track goes over the slope above.' },
  { 1: { look: 'The road going under the first arch.', in: 'Drag marks crossing from the downhill verge.' },
    2: { look: 'A recess between each pair of piers.', in: 'Old dung, a split bowl, a pack saddle mended with copper wire. The pack saddle’s buckles.' },
    3: { look: 'The third arch.', in: 'The sheep.' },
    4: { look: 'An inner wall cut with centuries of names, dates and marks.', in: 'A boat, a hand, a family’s children with their ages, a cart.' },
    5: { look: 'The fifth pier.', in: 'The man who died beyond it, and whatever he carried.' },
    6: { look: 'Above the vault, under the shale. Not seen from the road.', in: 'The crawler’s road.' },
    7: { look: 'The stretch where neither mouth shows.', in: 'Ash-moths in their thousands, at any flame.' },
    8: { look: 'The last arch.', in: 'The road on to Saint Vey’s Fold.' },
    9: { look: 'A track over the open slope above.', in: 'Exposure. Not safe for a loaded cart.' } });

D('saint-veys-fold', {
  'Materials': 'Grey stone for the wall and the rear range. Timber for the front dormitory’s roof, with painted planks in its ceiling.',
  'How it is built': 'A long wall by the road with one gate, a cobbled court, a timber-roofed dormitory at the front and a low stone range at the back with its doors packed with rubble. Three small stone rooms stand along the side wall. The chapel entrance is walled with dressed stone.',
  'Outside': 'A long grey wall by the road with a gate in it, a cobbled court inside, a low stone range at the back with its doors packed with rubble.',
  'Inside': 'In the front dormitory’s ceiling, painted planks: a summer sky, blue, with clouds, swallows and a gold sun with a face.',
  'Colours': 'Grey stone. Blue, white and gold overhead, in one room.',
  'Roads and ways': 'The gate on the road, and the cobbled court, which nobody crosses at night.' },
  { 1: { look: 'A gate in a long wall.', in: 'The road.' },
    2: { look: 'A cobbled court.', in: 'Quiet, after dark.' },
    3: { look: 'A timber-roofed room of bed frames, with a painted sky overhead.', in: 'A broken stove. Brother Coll Hathe, two hired escorts and the endowment.' },
    4: { look: 'A doorway closed with dressed stone.', in: 'The chapel, behind it.' },
    5: { look: 'Stone corridors behind doors packed with rubble.', in: 'The pack. Salt-licked walls. The plunder pile, which came from the north.' },
    6: { look: 'Three small stone rooms along the side wall.', in: 'The Fold’s people, who trade iron, salt and leather for repaired metal, bone work and dry fuel.' } });

D('bent-span', {
  'Materials': 'Grey stone, sagging. Timbers laid over the damaged paving. Hauling rope.',
  'How it is built': 'A stone bridge with a settled arch over a warm gorge. Timbers make a lane across the damage just wide enough for a handcart. A shelter at the south end holds the winch.',
  'Outside': 'A grey bridge with a sag in its back. Below it, the gorge: walls green with moss and fern in midwinter, steam lifting off the water, small birds that live there all year.',
  'Inside': 'The shelter is a room and a winch bay.',
  'Colours': 'Grey stone in a white world, and a green crack below it.',
  'Roads and ways': 'The timbered lane over the arch. A low-water way underneath.' },
  { 1: { look: 'The road coming up to the bridge.', in: 'A place to wait.' },
    2: { look: 'A stone shelter with a winch.', in: 'Hauling rope, for a price or by theft. Royce and Ivett Aske, their son Arn and his wife Gilda.', rooms: [['The room', 'Where the four of them live.'], ['The winch bay', 'Facing the bridge.']] },
    3: { look: 'Timbers laid in a lane over the sagging arch.', in: 'Room for a handcart and no more.' },
    4: { look: 'A way under the bridge at low water.', in: 'A crossing out of the household’s sight.' },
    5: { look: 'Green walls of moss and fern, and steam on the water.', in: 'Fern and watercress in midwinter. Small birds.' },
    6: { look: 'A fallen tree against a pier, catching what comes down.', in: 'Driftwood: a cart wheel, a coffin lid, a Watch targe with a name burned in it.' } },
  { walls: [wl([52.6, 40], [52.6, 46])] });

D('coldbarrow', {
  'Materials': 'Grey stone. Iron shutters. Hoist beams. Brick for the drains.',
  'How it is built': 'A town on a shelf of the hills, walled on its north side only. Warehouses with hoist beams, a row of smithies, the long low roofs of the slaughter yards, and a squat fortified store in the middle like a keep. Brick drains run under the whole town.',
  'Outside': 'A grey town on a shelf of the hills, walled on its north side only, facing the Citadels as if the danger was always going to come from there. Smithy chimneys, tall warehouse gables with hoist beams, iron shutters on half the windows.',
  'Inside': 'The store is thick-walled and dark behind its shutters. The smithies stand cold, tools still in the racks.',
  'Colours': 'Grey stone, black iron. Two painted words on the northern gate.',
  'Roads and ways': 'The south road comes in where there is no wall. One street runs north to the gate. The drains are brick vaults, walked stooping.' },
  { 1: { look: 'The road coming in on the open south side.', in: 'No wall.' },
    2: { look: 'Tall stone stores with hoist beams.', in: 'The hoist and chain. Food and oil, for the climb.' },
    3: { look: 'A row of a dozen forges.', in: 'The fixed anvil, which can be used but not taken. Marked tools in the racks.' },
    4: { look: 'Long low roofs over killing floors.', in: 'Hanging racks. Blood channels into the drains. Goblins.' },
    5: { look: 'Brick vaults under the streets.', in: 'The goblins’ road under the whole town.' },
    6: { look: 'A squat walled store with iron shutters, like a keep.', in: 'The storehouse remnant. Iron shutters.', rooms: [['The trough room', 'Water, and the door.'], ['The stores', 'What is left.'], ['The beds', 'The only safe ones in the town.']] },
    7: { look: 'A gate in the north wall.', in: 'Its two painted words.' },
    8: { look: 'The road climbing out toward the scarp.', in: 'The Citadels, ahead.' } },
  { walls: [wl([24, 63.4], [48, 63.4]), wl([36, 63.4], [36, 70])], doors: [dr(30, 63.4), dr(42, 63.4)] });

D('upper-road', {
  'Materials': 'A pale road. A stone cross.',
  'How it is built': 'Long switchbacks from Coldbarrow’s shelf to the Citadels’ scarp. Nothing on wheels gets up it.',
  'Outside': 'The road climbing in long switchbacks through troll country and past the warm ground of the venting slopes, with the black scarp above.',
  'Colours': 'Pale road, grey hill, black scarp. A furnace glow at the Greystair fork.',
  'Roads and ways': '16 miles and about two days from Coldbarrow to Greystair. The hewers’ old track crosses it at the Hewers’ Cross.' },
  { 1: { look: 'Switchbacks above the town.', in: 'Quarry-trolls on the high ground.' },
    2: { look: 'A stone cross where the road meets the hewers’ old track.', in: 'A cold-light mark, worn into its face.' },
    3: { look: 'Warm ground at the road’s edge.', in: 'The venting slopes, beyond.' },
    4: { look: 'A black tarn, and a shut gate above it.', in: 'The view.' },
    5: { look: 'A fork, with a furnace glow down one arm.', in: 'The Bloomery Company’s carriers, between Greystair and Coldbarrow.' },
    6: { look: 'The last climb.', in: 'The Slagcrown.' } });

// ---- Batch 4 (2026-12-13): the Citadels and the Deep. Atlas: 4-the-citadels.md, 5-the-deep.md.

D('slagcrown', {
  'Materials': 'Dark stone and slag-iron, furred with ash. Dark slate on the roofs. Grey slag in the nine heaps. Slag-iron chain on the winding gear.',
  'How it is built': 'A walled city on the rim of the scarp, ringed by nine conical spoil heaps, each with an iron winding-tower on the pithead beside it. Inside the wall the warrens step up in terraces to the hill, and in the hill’s face are the great doors of a hall cut for a thousand. The shafts go eleven levels down.',
  'Outside': 'A black city on the rim of the scarp, and round it the crown: nine conical spoil heaps of grey slag, each with an iron winding-tower beside it, standing against the sky like the points of a crown. Behind the city wall, roofs of dark slate climbing to the hill.',
  'Inside': 'Everything is black, slag-iron and dark stone, furred with ash. It is warmer than it should be. The hall has slag-iron pillars and a span no pillar could carry, and one column of grey daylight from a vent shaft. In the deep levels the ground hums very faintly, and nobody knows whether that is water.',
  'Colours': 'Black. Grey ash and grey slag. One column of grey daylight.',
  'Roads and ways': 'The cart lane through the barbican is worn into the stone by two hundred years of iron. Alleys in the warrens are a cart wide. The cage on the main shaft is the great shortcut, hall to drift-head and back.' },
  { 1: { look: 'Nine grey cones, each with an iron tower beside it.', in: 'Winding gear on every pithead.' },
    2: { look: 'Wide paved yards with no cover on any side.', in: 'Ork packs, crossing.' },
    3: { look: 'A gate standing open behind its barbican.', in: 'The cart lane, worn into the stone.' },
    4: { look: 'Terraces of stone rows, their doors marked with crew tally numbers.', in: 'Rooms left as they were: a cradle, a hewer’s spare boots, a stove plate on the hearth.', rooms: [['A hewer’s house', 'One of a row, its tally number on the door.']] },
    5: { look: 'A chapel of dark stone.', in: 'The bell, which Father Lynde rang against orders. The rope, cut short.', rooms: [['The nave', 'Where the seam beyond the wall was blessed.'], ['The south room', 'Behind the nave.']] },
    6: { look: 'Three halls of cold furnaces the size of houses.', in: 'A river of slag-iron frozen mid-pour in its channel, black and glassy. Stove plates.' },
    7: { look: 'Rows of hooks with a lamp on each.', in: 'Lamps, numbered, every one to a hewer.' },
    8: { look: 'A hall cut into the hill for a thousand, its tables laid for a meal nobody finished.', in: 'Cerrin Vane’s chair at the far end, with the cloak over it. An ork pack, behind the high table.' },
    9: { look: 'Weighbeams and rows of clerks’ desks.', in: 'The Seam Roll, heavy: “did not answer” in a dozen hands.', rooms: [['The weighing floor', 'Where the iron was weighed for the Fifth.'], ['The roll room', 'The clerks’ desks and the Seam Roll.']] },
    10: { look: 'A pithead with a cage on slag-iron chain.', in: 'The winch. The cage still runs if someone works it.' },
    11: { look: 'A small door low in the hill.', in: 'The listeners’ way in.' },
    12: { look: 'A chamber at the bottom of the main shaft.', in: 'The miners’ tally boards, their last marks cut in hand-cant. Marked tools.' },
    13: { look: 'A slag-iron gate across the main drift, half built, with a scaffold against it.', in: 'Tools on the scaffold. Three accounts of its purpose, in three hands. The release, set on the Vault side.' } },
  [{ lv: 0, walls: [wl([46, 78.4], [66, 78.4])], doors: [dr(51, 78.4)] }, { lv: 1, walls: [wl([112, 29.2], [136, 29.2])], doors: [dr(131, 29.2)] }]);

D('greystair', {
  'Materials': 'Grey stone in terraces. Cast stove plates. Slag, and the bloom-iron won back out of it.',
  'How it is built': 'A Citadel built down a hillside in terraces, a mile from top gate to bottom, with the great stair running straight down the middle in eleven flights. The upper courts have fallen into the town’s own workings. The bloomery stands on a terrace by the spoil heaps, its bellows driven by water on a leat.',
  'Outside': 'A hillside of grey terraces like a giant’s stair, roofless houses in rows on every step. At the top a terrace of broken stone over a hollow that breathes warm air. On the spoil heaps at one side, smoke, and at night the bloomery’s red glow pulsing as the bellows work. The sound of hammers carries for miles.',
  'Inside': 'Houses with a stove in every room. The bloomery is heat, noise and red light.',
  'Colours': 'Grey terraces. A red glow at night. Black plates on one standing wall.',
  'Roads and ways': 'The great stair. Each terrace is a street one row deep. The old drifts lead off behind the spoil heaps.' },
  { 1: { look: 'A gate at the top of the town.', in: 'Where the pack came down in S.2.' },
    2: { look: 'A terrace of broken stone with one wall standing at its edge.', in: 'Cast plates hanging over the drop: wheat, ships, the Keeper’s hand, a stag.' },
    3: { look: 'Eleven flights straight down the middle of the town, the top one broken off.', in: 'The way up and down.' },
    4: { look: 'Row on row of roofless houses, doors numbered.', in: 'A stove in every room. Plates.' },
    5: { look: 'A pit under the broken terrace.', in: 'Warm air, coming up steady day and night. Trolls, coming up with it.' },
    6: { look: 'A hall with a desk and a chain.', in: 'The refuge register, still chained to its desk.', rooms: [['The hall', 'The desk.'], ['The east room', 'Behind it.']] },
    7: { look: 'A gate at the foot of the town, forced from inside.', in: 'Where the crowd was refused.' },
    8: { look: 'A mountain of slag.', in: 'Bloom-iron, won by hand.' },
    9: { look: 'A stone furnace, a hammer floor, and racks of stones glowing in rows.', in: 'Heat-stones. Plates. Bloom-iron. Tobin Crane.', rooms: [['The furnace', 'With bellows on the leat.'], ['The hammer floor', 'Two anvils.'], ['The heat-stone racks', 'Along the terrace edge.']] },
    10: { look: 'Old casting sheds, lived in.', in: 'The Bloomery Company, forty Coldbarrow and Dunmarrow folk, with the children.', rooms: [['The sheds', 'Fires and bedding.'], ['The south shed', 'Farthest from the edge.']] },
    11: { look: 'Drift mouths behind the heaps.', in: 'The way toward the Black Seam. They join the Hewers’ Road.' } },
  { walls: [wl([78.4, 111.5], [78.4, 119.5]), wl([90, 138.6], [112, 138.6])], doors: [dr(78.4, 117.6, 'v'), dr(106, 138.6)] });

D('dunmarrow', {
  'Materials': 'Black stone. Rubble packed into every gate but one. Anvils.',
  'How it is built': 'A squat fortress on a spur of the scarp, all walls and towers and no windows, round a central court of forty forges. Barracks for a thousand, armouries cut into the rock behind the court, and deep forges below it with shafts down to the Hewers’ Road.',
  'Outside': 'A squat black fortress on a spur of the scarp, its forge-chimneys standing out of the central court like a row of black teeth. At night, no light at all. In the morning, nothing: the forge-chimneys have been cold since S.2.',
  'Inside': 'Cold forges with the anvils still in place. Dens of stolen cloth in the barracks. The Marking Hall’s walls are cut with marks in rows like an alphabet.',
  'Colours': 'Black stone and cold iron. No light.',
  'Roads and ways': 'A single switchback road up the spur, overlooked by three towers. One narrow way in, through the old gate’s wicket.' },
  { 1: { look: 'A switchback road under three towers.', in: 'Ravens.' },
    2: { look: 'A gate packed with rubble but for its wicket.', in: 'The narrow way.' },
    3: { look: 'Long stone halls.', in: 'The packs’ dens: bedding of stolen cloth, salt-licked walls, plunder piles.', rooms: [['A barrack hall', 'One of four in the range.']] },
    4: { look: 'Forty forges round a paved court.', in: 'The anvils, still in place.' },
    5: { look: 'A workshop whose walls are cut with rows of marks.', in: 'Benches with tools laid out. The marks themselves, if someone could copy them out alive.' },
    6: { look: 'Rooms cut into the rock behind the court.', in: 'Watch swords and helmets by the hundred. Marked blades. Mail.', rooms: [['The west bay', 'Racks of blades.'], ['The middle bay', 'Helmets.'], ['The east bay', 'Mail.']] },
    7: { look: 'A tower with its stair choked with rubble.', in: 'The dead inside.' },
    8: { look: 'Forges below the court, with quench pools fed from the hill.', in: 'Shafts down to the Hewers’ Road.' },
    9: { look: 'A small door on the far side of the spur, walled.', in: 'Never opened.' } },
  { walls: [wl([82, 14], [82, 28]), wl([92, 14], [92, 28]), wl([28, 60], [42, 60]), wl([28, 74], [42, 74]), wl([28, 88], [42, 88])] });

D('hobs-height', {
  'Materials': 'Grey rock. Bronze. Sacking on every bell.',
  'How it is built': 'A town wound round a needle of rock about 200 m tall, on one road that circles upward seven times. At the foot, the foundry and the charcoal yards. Halfway up, the Tuning Stair is cut through the rock. At the summit, an open stone belfry.',
  'Outside': 'A needle of grey rock with the town wound round it in a spiral like the thread of a screw. At the summit, an open stone belfry with one great bell in it, and on every turn of the road below, smaller bells in frames, dozens of them, each wrapped in sacking. In wind the whole spire hums.',
  'Inside': 'Houses, chapels and workshops clinging to the rock’s sides.',
  'Colours': 'Grey rock, sacking brown.',
  'Roads and ways': 'The Spiral, seven turns. The Tuning Stair, through the rock.' },
  { 1: { look: 'Chimneys and casting pits at the foot of the spire.', in: 'The pattern templates. Charcoal.', rooms: [['The casting floor', 'The pits and the furnaces.'], ['The pattern store', 'Wooden templates of every bell the foundry ever cast.']] },
    2: { look: 'Black earth and the burners’ sheds.', in: 'Charcoal.' },
    3: { look: 'One road climbing seven turns, with a wrapped bell in a frame on every turn.', in: 'Wrapped bells. Wat Corley, who keeps them wrapped.' },
    4: { look: 'A stair cut through the rock, with bells in niches the whole way.', in: 'Hand-bells at the bottom, bells taller than a man at the top.' },
    5: { look: 'A small plain hall.', in: 'Adam Haddon’s chair. Haddon’s Keeping books.' },
    6: { look: 'Not seen: walled up.', in: 'Unknown.' },
    7: { look: 'An open stone belfry.', in: 'The Mother Bell, three metres across the mouth, its tongue lashed to the frame with chain.' } },
  { walls: [wl([76, 112], [76, 126])], doors: [dr(76, 122.6, 'v')] });

D('kell-tor', {
  'Materials': 'Black rock, and walls that look like the same stone.',
  'How it is built': 'The oldest Citadel, on a crag at the east end of the scarp. Its gate is a blank wall of dressed stone, mortared shut from the inside in the autumn of S.1. What lies behind is known only from the old plans.',
  'Outside': 'A crag of black rock, the Citadel’s walls growing out of its top as if they were the same stone, its beacon tower on the highest point, cold. Below it, the black tarn: still black water that never freezes and always steams.',
  'Inside': 'Not seen.',
  'Colours': 'Black rock, black water, steam. Small pale lights at night.',
  'Roads and ways': 'A road to a gate that is a wall.' },
  { 1: { look: 'Still black water, steaming.', in: 'Small pale lights that drift across it at night and go out.' },
    2: { look: 'A blank wall of dressed stone.', in: 'From the old plans only: the assay house, the granaries, the pump houses, the beacon tower, the Marne library.' } });

D('venting-slopes', {
  'Materials': 'Turf and grey stone. Cinder. Grey dust.',
  'How it is built': 'Nothing is built here. A long hillside under the scarp with a line of cracks and fumaroles across it.',
  'Outside': 'A long hillside of turf and grey stone under the black scarp, steaming. Where the vents open, the air shakes like air over a fire. In late winter: green turf when everything else is grey, primroses, coltsfoot, bees out a month early, steam curling off the stones.',
  'Colours': 'Green and yellow in a grey season. Grey dust lying like snow in the hollows.',
  'Roads and ways': 'No road.' },
  { 1: { look: 'Open cinder with heaps on it.', in: 'An ogre, feeding.' },
    2: { look: 'A row of cracks, steaming.', in: 'Heat enough to boil water in places.' },
    3: { look: 'Green turf in flower.', in: 'Early herbs. Warmth. Bees.' },
    4: { look: 'Still hollows with grey dust lying like snow and white threads in the soil.', in: 'The brass tags, heavy. The miners’ dead. Walking blooms among the flowers.' },
    5: { look: 'Steep scree to the scarp’s foot.', in: 'The Slagcrown’s lower gate, above.' } });

D('low-galleries', {
  'Materials': 'Black rock, cut by hewers. Heavy leather for every doorway. Cold-light marks on the lintels.',
  'How it is built': 'The hewers’ old galleries on three levels, several miles of them: halls wider than a church, their roofs carried on spans that should not stand. Holding keeps every hall standing. Doorways are hung with heavy leather that swings shut without a sound.',
  'Outside': 'There is no outside. The Greystair mouth is an adit behind three leather curtains.',
  'Inside': 'Galleries wider than a church, their lintels cut with faint marks that glow blue when a listener whispers to them. No flame anywhere. People moving in soft wrapped shoes, hands talking in the blue light like weaving.',
  'Colours': 'Black rock and blue light. The pale plants of the Lamp Gardens.',
  'Roads and ways': 'One main gallery runs the length of the city. The way down is past the Swearing Stone. On the lowest level the long drift runs to the Slagcrown’s lower gate.' },
  { 1: { look: 'An adit hung with three leather curtains one behind another.', in: 'The Quiet, starting here.' },
    2: { look: 'A small chamber.', in: 'A listener, sitting with a hand on the stone.' },
    3: { look: 'A gallery of leather-hung doorways.', in: 'The family rooms. Children who have never heard a raised voice.', rooms: [['A family room', 'Behind a leather door.']] },
    4: { look: 'A hall under the widest span in the galleries, with long tables.', in: 'Lamp-garden food. Forty people eating together, nobody speaking.' },
    5: { look: 'A hall with pictures of hands cut into its walls.', in: 'The hand-cant: a thousand signs.' },
    6: { look: 'Beds of pale plants under cold light.', in: 'White cress, blind roots, a grey vine with small sweet berries.' },
    7: { look: 'A chapel with no bell, its altar a block of uncut stone.', in: 'The dead, named in hand-cant.' },
    8: { look: 'A pillar left uncut in the middle of the gallery that leads down.', in: 'Their terms, sworn: keep the Quiet on the road home, and wrap any bell you keep.' },
    9: { look: 'Still black water.', in: 'The drip, the only sound in the galleries.' },
    10: { look: 'A long drift in air that does not move.', in: 'The troll pair, blind.' },
    11: { look: 'A small door at the far end.', in: 'Safe passage to the Slagcrown.' } },
  { walls: [{ pts: [[8, 54], [8, 62]], w: 1.4, dash: '3 3' }, { pts: [[11, 54], [11, 62]], w: 1.4, dash: '3 3' }, { pts: [[14, 54], [14, 62]], w: 1.4, dash: '3 3' }] });

D('hewers-road', {
  'Materials': 'Black rock. A mark on every lintel and every span. Water in a cut channel.',
  'How it is built': 'A road wide enough for two carts, cut into black rock, rising and falling gently, with a channel for water along one side. Stations lie under the Citadels and branches climb to them. Midway is the Hall of the Lodges, the largest Holding ever cut.',
  'Outside': 'None. It comes to the surface only through the Citadels.',
  'Inside': 'When one mark is woken, the marks ahead answer one after another, faintly, a line of blue lights going away down the road into the hill like a road of stars, and then going out. The halls along it are vast and plain, with the Lodges’ signs cut over their doors: a pick, a lamp, a pair of hands.',
  'Colours': 'Black, and a line of blue.',
  'Roads and ways': 'The road, the Long Descent’s three hundred steps, and the branches up. East of Dunmarrow it floods to the roof for a mile.' },
  { 1: { look: 'A station under the Bell-Spire’s foot.', in: 'The walled galleries, beside it.' },
    2: { look: 'A stair road of three hundred steps, each worn to a hollow.', in: 'The descent.' },
    3: { look: 'A hall of a thousand niches.', in: 'Where the road’s travellers drew their lamps.' },
    4: { look: 'A branch climbing toward warm air.', in: 'Greystair’s breathing hollow, at the top.' },
    5: { look: 'The road widening into the old hewers’ halls.', in: 'The listeners.' },
    6: { look: 'A station at the drift-head.', in: 'A side road down toward the Eleventh Gallery.' },
    7: { look: 'A hall whose roof is lost in the dark.', in: 'The roll of the dead, on its walls: every hewer who died in the five Citadels for two hundred years.' },
    8: { look: 'A branch climbing to the deep forges.', in: 'Ork packs, come down in winter for the warmth.' },
    9: { look: 'The road dipping into still water.', in: 'Flooded to the roof for a mile. Nobody has passed.' },
    10: { look: 'Not reached since S.1.', in: 'Unknown.' } });

D('black-seam', {
  'Materials': 'Black rock, greasy with slag-iron ore. Timber. Rails for the ore tubs. At the bottom, fitted stone that no hewer cut.',
  'How it is built': 'The lowest level the Slagcrown cut, and a drift following the seam down and east. Its roof is carried on timber, then on stone cut by hewers, then on nothing anyone cut.',
  'Outside': 'None.',
  'Inside': 'Low black galleries, hot and wet, the walls greasy with ore that holds heat for hours. Rails for the ore tubs. Pumps that stopped. The air moves: warm out of the dark, then still, then warm again. The lamp flames lean toward the bottom.',
  'Colours': 'Black and wet, under lamp yellow.',
  'Roads and ways': 'The tub rails, down the drift. The atlas stops at the steps, and so does this sheet.' },
  { 1: { look: 'A station on the Hewers’ Road, with a side road going down.', in: 'The foot of the main shaft.' },
    2: { look: 'The gate, half built across the drift.', in: 'See the Slagcrown’s sheet 3.' },
    3: { look: 'A side passage blocked with rough stone, piled from the far side.', in: 'Claw-scored rubble, no mortar.' },
    4: { look: 'A low wide gallery with soot-black hearths.', in: 'The last shift’s tools.', rooms: [['The fire-setting hearths', 'Black with soot.'], ['The pump house', 'Rag-and-chain pumps, seized.']] },
    5: { look: 'A drift narrowing as it goes down.', in: 'Ore, richer with every pace.' },
    6: { look: 'A chamber ankle-deep in burned wood and split stone.', in: 'Where the crews heated the wall for eleven days and cracked it with water.' },
    7: { look: 'A fallen section of wall, with fitted stone on either side.', in: 'Blocks so close a knife will not go between them.' },
    8: { look: 'Steps, worn in the middle as steps wear.', in: 'The atlas stops here.' } },
  { walls: [wl([106, 57.6], [116, 57.6]), wl([106, 57.6], [106, 66])], doors: [dr(106, 62, 'v')] });

D('vault-edge', {
  'Materials': 'Fitted stone at the breach. At the walled galleries, hewers’ walling cut with the mark of a hand held flat, palm out.',
  'How it is built': 'Not known. The six crafts’ marks will not take on the fitted stone. The hewers tried.',
  'Roads and ways': 'None are drawn past the breach.' }, {});
(function(){ const p = window.PLANS.find(q => q.id === 'vault-edge'); if (!p || p.key.length < 2) return;
  Object.assign(p.key[0], { look: 'Not drawn.', in: 'No layout, no inhabitants, no explanation. Nothing is proposed.' });
  Object.assign(p.key[1], { look: 'A wall across a gallery, cut with a hand held flat, palm out.', in: 'Never reopened.' }); })();

// ---- Batch 5 (2026-12-13): the Drowned Measures and Orlen beyond the fen. Atlas: 6-the-drowned-measures.md, 7-orlen-beyond-the-fen.md.

D('kings-measures', {
  'Materials': 'Stone field walls, brick culverts, cut channels. Pale survey posts.',
  'How it is built': 'The Crown’s drainage scheme: a basin walled into measured fields two centuries ago and drained through cuts, mouths and brick culverts. After S.0 nobody kept the sluices and the water came back a field at a time. The oldest survey posts were staked in the old way, and they are the ones that never lean.',
  'Outside': 'Horizontal distance. Dark water to the horizon broken by pale posts, drowned hedges, the tops of walls in straight lines, roofs with people on them, and ash collected in the lee corners.',
  'Colours': 'Dark water, pale posts, grey ash in the lee corners.',
  'Roads and ways': 'Wall-tops, banks and shallows, which shift.' },
  { '-': { look: 'From a height at low water the whole old field system shows through the surface in a pattern of perfect rectangles, like a ledger ruled across the land.', in: 'Each named place has its own sheet.' } });

D('dry-table', {
  'Materials': 'Stone, on a raised plinth. Oilcloth over the records. Banded poles.',
  'How it is built': 'The King’s weighing house: a square stone house on a raised plinth with wide steps, its great doors blocked to a single small one, and one long room inside. Milebank beside it is a mile of bank crest crowded with low houses.',
  'Outside': 'A square stone house on a raised plinth with wide steps. Boards by the door; banded poles racked along the wall like spears.',
  'Inside': 'A long room lit by one upper shutter, with the stone weighing table down its middle, cleared nightly for beds.',
  'Colours': 'Grey stone, dark water. Red cloths at the Stitch.',
  'Roads and ways': 'Milebank’s crest is a shared passage, with woodpiles and rain-barrels kept off it. Halfway along, the dark seam of the Red Stitch.' },
  { 1: { look: 'A raised plinth with wide steps.', in: 'Clients, waiting on the steps.' },
    2: { look: 'A screened entry.', in: 'Wet gear, where Neris leaves it.' },
    3: { look: 'A long room with a stone table down the middle.', in: 'Banded poles. The oilcloth-covered record cupboard. Copies of old sheets that show where the Measures’ roads were five, ten and thirty years ago.' },
    4: { look: 'A hearth.', in: 'Pole joints, kept away from the records.' },
    5: { look: 'One upper shutter.', in: 'Ulla Renn, at work in its light.' },
    6: { look: 'Two boards by the door, the second the larger. The correction board stands apart, on the house’s other side.', in: 'Immediate warnings, free. Services and debts. On the correction board, every withdrawn recommendation, with its date and reason.' },
    7: { look: 'The bank’s south end.', in: 'The waiting ground.' },
    8: { look: 'A mile of crest crowded with low houses; halfway, a dark seam and red cloths fluttering.', in: 'Bank labour, paid in food and a dry bed. Berra Tull, who keeps the Stitch’s inspection history. In the drowned church, by boat at low water: its plate, its register in a tin box in the vestry, and its bell, still hung.', rooms: [['A bank house', 'Low, with its woodpile and rain-barrel kept off the shared passage.']] },
    9: { look: 'The bank’s north end.', in: 'The way on to the Peg Houses.' } });

D('peg-houses', {
  'Materials': 'Stone stumps of old foundations. Patched timber above. Plank walks. Two pale posts.',
  'How it is built': 'Homes on the high foundations that survived, round two old survey posts: stone rooms and timber additions, joined by short plank walks.',
  'Outside': 'A cluster of patched rooftops on stone stumps, linked by plank walks, laundry and fish on screens; in the water, two pale posts, one upright and one at a drunken angle, each carved from base to top with marks.',
  'Inside': 'A stone room and a timber addition.',
  'Colours': 'Grey stone, patched roofs, pale posts.',
  'Roads and ways': 'Short local walks between foundations.' },
  { 1: { look: 'Stone rooms with timber additions, joined by planks.', in: 'Fish. The post households.', rooms: [['The stone room', 'On the old foundation.'], ['The timber addition', 'Built on beside it.']] },
    2: { look: 'Two pale posts in open water, one upright and one leaning, carved from base to top.', in: 'The King’s post, staked with the word, which has never moved.' },
    3: { look: 'A cupboard.', in: 'The local book: not for sale; copying it is a favour. Orenna Sedge.' },
    4: { look: 'Low ragged screens against the sky.', in: 'Laundry and fish. Surveyors’ brass rods, salvaged from the drowned survey hut.' } },
  { walls: [wl([14.4, 8], [14.4, 18])] });

D('three-mouths', {
  'Materials': 'Broken masonry at the mouths. Brick vaults behind. Rusted iron sluice gates.',
  'How it is built': 'Three drainage arches in a wall, and behind them tall brick vaults running under the basin, with sluice gates and the surveyors’ marks every hundred paces. At the far end stands a pumping hall with a great treadwheel.',
  'Outside': 'Three black arches in a wall of broken masonry, water sliding into one, debris choking another.',
  'Inside': 'At low water a boat can go in under the basin through vault after vault, past sluice gates rusted open, the sound of water everywhere.',
  'Colours': 'Black arches, wet brick.',
  'Roads and ways': 'By boat, at low water.' },
  { 1: { look: 'An arch with water sliding into it.', in: 'A way in, partly useful.' },
    2: { look: 'An arch choked with debris.', in: 'Debris.' },
    3: { look: 'An arch narrowed by repairs of different ages.', in: 'The repairs.' },
    4: { look: 'A household’s patch.', in: 'A drier room for one house and a worse route for the next.' },
    5: { look: 'Tall brick vaults, half-full at low water.', in: 'The surveyors’ marks every hundred paces. Sluice gates rusted open. Harrow eels.' },
    6: { look: 'A great treadwheel standing in black water.', in: 'In the keeper’s room, above the waterline: the sluice-keepers’ last log, a set of sluice keys, lamp oil in sealed jars, and the King’s drainage plan of the whole basin.', rooms: [['The wheel floor', 'Flooded.'], ['The keeper’s room', 'Above the waterline.']] } },
  [{ lv: 1, walls: [wl([146, 16], [146, 24]), wl([146, 24], [154, 24])], doors: [dr(150, 24)] }]);

D('long-cut', {
  'Materials': 'Stone retaining walls. A maintenance walk. Four broad stone steps.',
  'How it is built': 'A drainage channel ruled straight for miles from the Three Mouths to the river, walled in stone, with a maintenance walk along it that survives only in sections.',
  'Outside': 'A ruled line of dark water through reeds to the horizon, stone walls appearing and vanishing along its sides, and at its midpoint four broad stone steps going down into the water.',
  'Colours': 'Dark water, reed, grey stone.',
  'Roads and ways': 'The walk, where it survives. Reeds hide the gaps.' },
  { 1: { look: 'The channel leaving the Mouths.', in: 'The start of the walk.' },
    2: { look: 'A stone walk beside the water, in sections.', in: 'Gaps, hidden by reeds.' },
    3: { look: 'Retaining wall fallen into the channel.', in: 'Stone from the collapses, good for a bank. Whatever reed-jaws leave at their slides: a carrying frame, a boot, a drowned pack with its load.' },
    4: { look: 'Four broad stone steps going down into the water.', in: 'A local reading station.' },
    5: { look: 'The channel meeting the river.', in: 'The river.' } });

D('lower-measures', {
  'Materials': 'Submerged boundary walls. Apple trees.',
  'How it is built': 'A field of drowned boundary walls, ridge tops and old planting lines, and an orchard in ordered rows.',
  'Outside': 'Flat water ruled by wall-tops. In spring, white blossom on black water: the only fruit trees in the basin.',
  'Colours': 'Black water, white blossom.',
  'Roads and ways': 'Along the wall-tops.' },
  { 1: { look: 'Wall-tops in straight lines.', in: 'Nobody lives here.' },
    2: { look: 'Ordered stumps under the water and a few living tops above it.', in: 'Apples in autumn. Applewood. In the socket’s footing, a surveyors’ brass datum plate.' } });

D('far-bank-gate', {
  'Materials': 'Two stone piers. A long roofed platform.',
  'How it is built': 'Two gate piers above a drowned estate approach, their doors gone, and beside them a covered platform.',
  'Outside': 'Two tall stone piers with nothing between them, and beside them a long roofed platform hung with shoes, straps, tools and part of a carrying frame, each with a scrap of cloth tied on giving where it was found.',
  'Colours': 'Grey piers, and the colours of other people’s things.',
  'Roads and ways': 'The drowned approach, between the piers.' },
  { 1: { look: 'Two piers and no doors.', in: 'Travellers waiting for escorts.' },
    2: { look: 'A long roofed platform hung with found things.', in: 'The Shelf’s belongings, which are someone’s. Esken Vale, some days, waiting for news of his handcart.' },
    3: { look: 'Open water, east of the shelf.', in: 'A tapping. Drift against submerged stone explains some of it.' } });

D('three-plots', {
  'Materials': 'Reed and matting. A patched fence. Masonry steps.',
  'How it is built': 'Three household holdings on the last dry ground of the lower basin, sharing one approach.',
  'Outside': 'A fenced reed yard, three masonry steps to a cramped dwelling, and patch beds behind a patched fence.',
  'Inside': 'Small rooms. Damp reaches the lowest reeds first.',
  'Colours': 'Reed gold, mud brown.',
  'Roads and ways': 'One shared muddy approach, which the fence could block if it loosens.' },
  { 1: { look: 'A fenced yard with bundled matting across it, a lean-to and a sleeping room.', in: 'Reed bundles. Hesta and Corren Marr.', rooms: [['The lean-to', 'Reed-drying.'], ['The sleeping room', 'On a low stone sill.']] },
    2: { look: 'Three masonry steps up to a cramped dwelling, and a detached shed.', in: 'A heavy provision chest, set lower than the water will stay. Widow Elsweth Pell and her son Jory.', rooms: [['The dwelling', 'Cramped.'], ['The shed', 'Detached, with bedding.']] },
    3: { look: 'Patch beds behind a patched fence.', in: 'The neighbourhood’s borrowed carrying frame. Devren and Alis Hobb, and Alis’s father Noll.' } },
  { stairs: [{ r: [38, 20, 4, 2.2], d: 'n' }] });

D('grange-hold', {
  'Materials': 'Chalk and flint. Oak for the barn’s frame. Staddle stones under the granary.',
  'How it is built': 'A walled farm on a rise: a great tithe barn, a granary on staddle stones, a steward’s house, a barracks and a tower for the watch, with a wall round all of it and a gate wide enough for a wagon.',
  'Outside': 'Long bare chalk downs under the Dim, grey-green in summer and white in winter, with a walled farm on every rise. Between them, open field gone back to thin grass, and the Salt Trace running south between toll-posts.',
  'Inside': 'The barn is timber-framed, the size of a church. The steward’s hall keeps the march-lord’s empty chair.',
  'Colours': 'Chalk white, thin-grass grey-green.',
  'Roads and ways': 'The Salt Trace runs past, under a toll chain.' },
  { 1: { look: 'A post, and a chain across the Trace.', in: 'The toll.' },
    2: { look: 'A field sown in strips.', in: 'Rye.' },
    3: { look: 'A wall with a gate wide enough for a wagon.', in: 'Wintermen on the gate.' },
    4: { look: 'A yard, and a timber barn the size of a church.', in: 'Wagons. Its great doors, blessed by the Keeping.', rooms: [['The threshing floor', 'Down the middle.'], ['The aisles', 'On either side.']] },
    5: { look: 'A granary on staddle stones.', in: 'Rye, under guard day and night.' },
    6: { look: 'A house with a hall.', in: 'The march-lord’s empty chair.', rooms: [['The hall', 'The chair.'], ['The counting room', 'North-east.'], ['The steward’s chamber', 'South-east.']] },
    7: { look: 'A low range of four rooms.', in: 'Hired swords, paid in grain.' },
    8: { look: 'A watch tower.', in: 'The view to the next grange-hold’s tower. News from the coast.' } },
  { walls: [{ pts: [[28, 17.4], [54, 17.4]], w: 1, dash: '2 4' }, { pts: [[28, 20.6], [54, 20.6]], w: 1, dash: '2 4' }, wl([37, 26], [37, 36]), wl([37, 31], [42, 31])], doors: [dr(37, 28.4, 'v')] });

D('wexhaven', {
  'Materials': 'Grey stone and grey roofs above. Burned timber below. Stone-roofed vaults under the quay.',
  'How it is built': 'A city on hills round a narrow inlet: an upper town on the heights, a lower city running down to the quay, and customs vaults under the quay itself. A stone breakwater runs out to a light-tower.',
  'Outside': 'From the Trace you see the upper town first: grey roofs with no smoke, every chimney broken open where a stove was pulled out. Below, the burned lower city runs down to a black shelf of quay, and beyond it the inlet is a forest of masts standing out of grey water at every angle.',
  'Inside': 'The vaults are stone-roofed and unburned.',
  'Colours': 'Grey roofs, black quay, grey water.',
  'Roads and ways': 'The Trace road in; the Long Steps down through the burned city; hull to hull across the inlet at dead low water.' },
  { 1: { look: 'The road coming in past the last toll-post.', in: 'The first sight of the upper town.' },
    2: { look: 'Houses with every chimney broken open.', in: 'Stoves. Corvin Hale’s crew, wherever the current job is.' },
    3: { look: 'A long stair down through the burned lower city.', in: 'Salvage.' },
    4: { look: 'A square with a dry fountain full of ash.', in: 'Where the proclamation was read.' },
    5: { look: 'Black warehouse ribs and fallen cranes on a black shelf of quay.', in: 'Gytha Marrin’s chair, set where she can see the inlet. Rope, ship’s stores.' },
    6: { look: 'Stone vaults under the quay.', in: 'The receipts, in barrels. A few hundred people.', rooms: [['The middle vault', 'The receipts: eleven thousand, in barrels.'], ['The four other vaults', 'Two on either side, where people live.']] },
    7: { look: 'A slip.', in: 'Wat Hebble. Where the Small Mercy was built from wreck timber.' },
    8: { look: 'A stone arm out to a dead light-tower.', in: 'Glass that catches the dusk.' },
    9: { look: 'A forest of masts standing out of grey water at every angle.', in: 'The Constance, at the deep end.' } },
  null);

D('constance', {
  'Materials': 'Burned oak. A slag-iron stove on an iron bed.',
  'How it is built': 'A royal ship, burned at her mooring in S.3, lying on her side in the deep end of the inlet.',
  'Outside': 'A hull on her side, her exposed flank walked like a sloping street at dead low water.',
  'Inside': 'Burned to the beams above, half flooded below, dark in the hold.',
  'Colours': 'Char black.',
  'Roads and ways': 'Hull to hull, at dead low water.' },
  { 1: { look: 'A sloping flank of planking.', in: 'The way aboard.' },
    2: { look: 'A deck burned to the beams.', in: 'Char.' },
    3: { look: 'A deck half flooded.', in: 'Standing water.' },
    4: { look: 'The galley.', in: 'The stove, on its iron bed, too heavy for one.' },
    5: { look: 'The hold, under water and dark.', in: 'The hulk-conger.' },
    6: { look: 'A cabin at the stern, its windows staved in.', in: 'Whatever the cabin held that the fire missed.' } });

D('wreckers-cove', {
  'Materials': 'Stone. Hull planking for roofs. Wreck timber.',
  'How it is built': 'A huddle of stone huts on a cove’s back slope, a winch for hauling boats, a fire-cradle on the headland above, and a midden of wreck timber.',
  'Outside': 'Cliffs two hundred feet high, streaked white with birds and grey with ash, broken by narrow coves where a boat can land on one tide in three.',
  'Inside': 'A wind-knot hangs in every hut.',
  'Colours': 'White and grey cliff, dark planking.',
  'Roads and ways': 'The cliff path, with a rope for the bad stretch.' },
  { 1: { look: 'A path down the cliff.', in: 'A rope, on the bad stretch.' },
    2: { look: 'An iron basket on a stone tower.', in: 'The fire-cradle. The oldest are slag-iron and hold a fire through the worst rain.' },
    3: { look: 'Timber and salvage sorted in heaps.', in: 'Wreck salvage: what burns and what sells. Sometimes a slag-iron fitting off a lost ship.' },
    4: { look: 'Stone huts roofed with hull planking.', in: 'Wind-knots. Lamp oil. A few dozen wreckers.' },
    5: { look: 'A shed on the beach.', in: 'The Skerry boat-masters and their ledgers. Passage to the Skerries, at the price of a bond.' },
    6: { look: 'Sea caves behind the cove.', in: 'What the village does not show.' } });

D('long-marrow', {
  'Materials': 'Grey stone. Cairns and prospect pits.',
  'How it is built': 'A mountain range. Nothing is built on it but prospectors’ pits and cairns.',
  'Outside': 'Ridge after ridge of grey stone, white on top for most of the year, with vents smoking on the western slopes nearest the Citadels and fewer as you go east.',
  'Colours': 'Grey, and white on top.',
  'Roads and ways': 'Old trails, marked by cairns.' },
  { 1: { look: 'One high valley where snow never lies, with a hot spring steaming in a stone basin.', in: 'See the Kettle’s own sheet. Prospectors’ caches under the cairns: picks, assay scales, rope.' } });

D('marrow-passes', {
  'Materials': 'A paved road. Two stone walls. Cart iron in the ditches.',
  'How it is built': 'A paved road switchbacking up a valley under cliffs, with a Crown toll-house and wall across the valley mouth and a second wall at the pass’s height.',
  'Outside': 'Two walls across the road like teeth, fallen carts in every ditch, and at the top the Saddle: a bare pass with the Weald below one side and Orlen below the other.',
  'Colours': 'Grey stone.',
  'Roads and ways': 'The Climb. The prospectors’ trail round the Saddle Wall, found by the cairns.' },
  { 1: { look: 'A toll-house and a wall across the valley mouth.', in: 'The toll-house’s last ledger, in the pack’s den.' },
    2: { look: 'Switchbacks under cliffs, with fallen carts in the ditches.', in: 'Weald pitch in sealed barrels, cart iron, a carter’s strongbox from S.5.' },
    3: { look: 'A second wall at the pass’s height.', in: 'Ork packs. The cairns, marking the way round.' },
    4: { look: 'A long descent east.', in: 'The Weald, below.' } });

// ---- Batch 6 (2026-12-13): the wider Round. Atlas: 8-the-wider-round.md.

D('slate-sea', {
  'Materials': 'Water and ice. Old slag-iron buoys.',
  'How it is built': 'Nothing is built on it. The Royal Roads are an open-sea anchorage marked by old slag-iron buoys.',
  'Outside': 'Long grey swells under a red noon sun. In winter the pack ice comes south in plates and floes, further each bad year. Drifting wreckage, and now and then a sail under royal colours where no royal ship should be.',
  'Colours': 'Slate grey, ice white, a red sun.',
  'Roads and ways': 'Sea roads only. Wexhaven to the Sable Shore is about a week under sail.' },
  { 1: { look: 'The coast pinching in toward Port Sable, with three rocks offshore.', in: 'The chain, in sight of every ship that passes.' },
    2: { look: 'The edge of the winter pack: plates and floes.', in: 'A pencil line on new charts, because it moves.' },
    3: { look: 'Old slag-iron buoys in open water, ringing faintly in a swell.', in: 'The Unpaid, who meet here. The Follower, which trails any hull with dying aboard.' } });

D('scald', {
  'Materials': 'Sulphur crust. Black glass. Cairns.',
  'How it is built': 'Nothing is built here but the Citadel prospectors’ cairns, many of them fallen.',
  'Outside': 'A brown and yellow plain under the Dim, crusted with sulphur, broken by fumaroles that glow at night. From the scarp the Scald at night is a field of small red lights to the horizon.',
  'Colours': 'Brown and yellow, black glass, red at night.',
  'Roads and ways': 'The Cairn Line, safe where the cairns still stand. Cold light is the only safe light: a flame in the Sinks kills.' },
  { 1: { look: 'The foot of the black scarp.', in: 'The start of the Cairn Line.' },
    2: { look: 'Cairns in a line across the plain, many fallen.', in: 'The old prospectors’ track.' },
    3: { look: 'Hollows of still air.', in: 'Birds, lying dead at the bottom.' },
    4: { look: 'Ground that has run and cooled into sheets of black glass.', in: 'Edges that cut boots.' },
    5: { look: 'Where the venting stops and the snow begins.', in: 'The Hoar, beyond.' } });

D('bald-hills', {
  'Materials': 'Standing stones. Hide tents. Bone.',
  'How it is built': 'Rings of stones on a warm hilltop, with a flat stone at the centre of the largest. The Hoarfolk camp in hide tents set round the bones of their herds, which they do not bury.',
  'Outside': 'White distance under a red sun, low hills, frozen lakes. One hilltop where green moss shows in midwinter.',
  'Colours': 'White, and one green hilltop.',
  'Roads and ways': 'No road.' },
  { 1: { look: 'A bald hilltop, green with moss in midwinter.', in: 'Warm ground.' },
    2: { look: 'The largest ring, with a flat stone at its centre that is never frosted.', in: 'Seal fat, left on the stone in the dark of the year. The Hoarfolk will not say why.' },
    3: { look: 'Hide tents set round the bones of herds.', in: 'Skins, traded for salt. The Hoarfolk, who share no words with anyone south of the Scald.' } });

D('skerries', {
  'Materials': 'Stone. Iron try-pots. No trees.',
  'How it is built': 'Each island has a stone harbour with a boom across it, a try-works where blubber is rendered in iron pots, a beacon on its highest point, and a longhouse for the bond-workers.',
  'Outside': 'Low green-black islands with no trees, ringed by surf. Every island has a smoking try-works, a beacon on its highest point, and boats drawn up and guarded at night.',
  'Inside': 'The try-works is pots over fire beside a flensing slip. The longhouse is one long room.',
  'Colours': 'Green-black rock, white surf, try-works smoke.',
  'Roads and ways': 'Paths from the harbour to the works and the beacon. Between islands, boats.' },
  { 1: { look: 'A stone harbour with a boom across it.', in: 'Boats drawn up and guarded at night. Wind-knots, which the boat-wives keep.' },
    2: { look: 'Iron pots over fire, a flensing slip, and a longhouse beside them.', in: 'Oil, the only light. Whalebone, sealskin, salt cod. Bond-workers, many of them Orlen’s.', rooms: [['The pots', 'Two, over fire.'], ['The oil-stores', 'On the south side.'], ['The bond-workers’ longhouse', 'One long room.']] },
    3: { look: 'A beacon on the island’s highest point.', in: 'One fire of the Fire Chain.' },
    4: { look: 'A cave mouth, reached only at the lowest spring tides.', in: 'The way in.' },
    5: { look: 'Ledges going down into green water.', in: 'A fish, on the top ledge.' } },
  { walls: [wl([56, 47], [72, 47])], doors: [dr(60, 47)] });

D('weald', {
  'Materials': 'Oak and pine. Pitch. Charcoal. Carved oak name-posts.',
  'How it is built': 'Free steadings in clearings: a longhouse, pitch kilns, charcoal clamps and a palisade, with the name-post in the yard. Each dead-edge steading cuts its stretch of firebreak every year.',
  'Outside': 'From the Marrow Passes the Weald is a wall of grey to the horizon, then a hard line, then green. In the Standing Dead the trunks are grey and barkless with nothing growing under them, silent, the light coming straight down.',
  'Inside': 'In the living wood, smoke from charcoal clamps, and a name-post in every clearing.',
  'Colours': 'Grey dead wood, a hard line, then green.',
  'Roads and ways': 'Forest tracks from clearing to clearing. The Swathe is a cut, not a road.' },
  { 1: { look: 'Grey barkless trunks with nothing growing under them.', in: 'Dry fuel, the largest pile on the Round. The dead-edge wolf.' },
    2: { look: 'A firebreak cut along the dead edge.', in: 'A year’s work, every year.' },
    3: { look: 'A palisade round a longhouse, kilns and clamps.', in: 'Timber, pitch, charcoal. The name-post in the yard, its faces covered in names, oldest at the bottom.', rooms: [['The longhouse', 'Inside the palisade.'], ['The pitch kilns', 'Beside it.'], ['The charcoal clamps', 'At the clearing’s edge.']] },
    4: { look: 'A clearing crowded with carved posts.', in: 'A copy of every steading’s post. News of the Grass.' },
    5: { look: 'Hollows where whole herds died together.', in: 'Bloom, still.' },
    6: { look: 'Posts on the far eastern side.', in: 'Trade with the Grass.' } });

D('port-sable', {
  'Materials': 'Pale stone. Iron for the chain. Lime-washed huts outside the wall.',
  'How it is built': 'A city on a hook of harbour, rising in walled terraces to the counting-houses on the crown. A great iron chain lies across the harbour mouth between two towers, with its winding-house between them. Outside the landward wall lie the Limewalks.',
  'Outside': 'A city of pale stone on a hook of harbour, rising in walled terraces to the counting-houses on the crown. Outside the landward wall, the smoke and white dust of the Limewalks. Off the coast, three bare islands with hulks moored round them.',
  'Inside': 'The Exchange is a great colonnaded hall. Each counting-house is a fortified house with its own strongroom and its own notaries.',
  'Colours': 'Pale stone, grey sea, lime white beyond the wall. Teal at night over one quarter.',
  'Roads and ways': 'Streets climb in terraces. At dusk the chain rises out of the water, streaming weed.' },
  { 1: { look: 'Ships at anchor outside the chain.', in: 'The wait for the chain.' },
    2: { look: 'Two towers at the harbour mouth with a chain between them.', in: 'The chain’s winding-house.' },
    3: { look: 'Warehouses, cranes, lime-sheds and oil-stores along the water.', in: 'Anything, for silver. Passage anywhere. Hold-goblins in the drains.' },
    4: { look: 'A great colonnaded hall.', in: 'Ash-paper, at about a hundredth of face. Deeps Company shares. Lucan Daw of Daw and Sturry.', rooms: [['The floor', 'A thousand voices at the opening bell.'], ['The north rooms', 'Where a contract is bound.']] },
    5: { look: 'Fortified houses on the crown of the city.', in: 'Strongrooms. Notaries, who keep the bound word.', rooms: [['The public floor', 'A rail.'], ['The private floor', 'Above it.'], ['The strongroom', 'Each house has its own.']] },
    6: { look: 'A walled district.', in: 'Corpse-caps, which fruit in days in southern warmth. Walking bloom.' },
    7: { look: 'Lime-washed huts along the kilns, white with dust.', in: 'The Greys. Dead-carts, going out at dawn.' },
    8: { look: 'Three bare islands with hulks moored round them.', in: 'See their own sheet.' } },
  { walls: [wl([70, 39.4], [92, 39.4]), wl([81, 39.4], [81, 42])], doors: [dr(75, 39.4), dr(87, 39.4)] });

D('lazaret', {
  'Materials': 'Black rock, white with birds and lime. A stone house. Hulks with their masts cut down.',
  'How it is built': 'Three rocks ringed by hulks moored bow to stern. On the largest stand a stone keeper’s house and a lime kiln that never goes out.',
  'Outside': 'Three humps of black rock in a grey sea, white with birds and lime. Round all three, a ring of hulks moored bow to stern, masts cut down, hatches nailed shut, some with painted crosses on their sides.',
  'Inside': 'A sealed hulk is dark.',
  'Colours': 'Black rock, white lime, grey sea.',
  'Roads and ways': 'Deck to deck along gangplanks, each hulk numbered in lime.' },
  { 1: { look: 'The largest rock, with a stone house, a kiln and a signal mast.', in: 'A clean bill, at a price. The keepers’ lime. Bryde Hallam.', rooms: [['The keeper’s house', 'A calendar of scratched days on its door.'], ['The lime kiln', 'Never out.']] },
    2: { look: 'Hulks moored bow to stern, numbered in lime.', in: 'What the sealed hulks hold. Hulk-congers, each holding its one dark space. Walking bloom.' },
    3: { look: 'A rock of shingle and lime.', in: 'The dead of the Forty.' },
    4: { look: 'A bare rock with a hulk wedged on its reef.', in: 'A sealed hulk that broke its moorings.' } },
  { areas: [{ k: 'room', r: [42.2, 40.6, 5, 3.4], noz: true }], text: [{ at: [44.7, 46.2], s: 'keeper’s house', sz: 10, soft: true }] });

D('saint-aumere', {
  'Materials': 'River stone and tile. Half-timber in the cloth halls.',
  'How it is built': 'A hill city above a river: the river town below, the palace on the hill with the Orlen Court as a wing, treasury vaults under the palace, and the Priory of the Keeping in Exile.',
  'Outside': 'A city on a hill above a slow river, in a country of terraced valleys, the terraces brown with rye where vines once stood.',
  'Inside': 'Tall half-timbered halls in the river town. In the Orlen Court, Orlen’s banners.',
  'Colours': 'River brown, tile red, rye brown.',
  'Roads and ways': 'The river road from Wendlemouth. Streets climbing from the river town to the palace.' },
  { 1: { look: 'Cloth halls and granaries along the river.', in: 'Guards on the granaries.' },
    2: { look: 'A granary under guard.', in: 'The Queen’s grain.' },
    3: { look: 'A palace on the hill.', in: 'Queen Ysabeau.' },
    4: { look: 'A wing hung with Orlen’s banners.', in: 'A throne nobody else sits in. Osbert, called the Fifth.', rooms: [['The throne room', 'North.'], ['The chancery', 'South: issuing paper under his seal.']] },
    5: { look: 'A priory.', in: 'Orlen’s registers: every name the fen ever wrote down. Prior Lambert Strand.', rooms: [['The register hall', 'North.'], ['The south range', 'The Keeping in Exile’s own rooms.']] },
    6: { look: 'Not seen: vaults under the palace.', in: 'Nobody will say what remains.' },
    7: { look: 'A guest-house.', in: 'A wintering roof, and a debt for it.', rooms: [['The hall', 'West.'], ['The sleeping rooms', 'East.']] } },
  { walls: [wl([24, 36], [44, 36]), wl([86, 24], [104, 24]), wl([40.4, 46], [40.4, 56])], doors: [dr(30, 36), dr(98, 24), dr(40.4, 53.6, 'v')] });

D('sephar', {
  'Materials': 'Mud brick, whitewashed. Bronze sun-discs. Smoked glass.',
  'How it is built': 'Cities of mud brick with stepped temples whose roofs carry bronze sun-discs, each with a smoked-glass sighting-house on it. The Garden of Hours is a walled garden of sundials and shadow-courts at the Throne’s seat.',
  'Outside': 'A brown river a mile wide between green strips, and beyond them desert. Canals everywhere, low and stinking because the flood has failed.',
  'Inside': 'In the oldest temple’s crypt the brick meets grey fitted stone.',
  'Colours': 'White walls, bronze, river brown, a green strip, then desert.',
  'Roads and ways': 'Along the canal banks, best at dawn. By boat on the river.' },
  { 1: { look: 'A walled garden of sundials and shadow-courts.', in: 'The Guest, who lives here as surety for the Debt of Light.', rooms: [['The Guest’s room', 'His chair.'], ['The south room', 'Behind it.']] },
    2: { look: 'A sanctuary on a mound, under a bronze sun-disc.', in: 'A smoked-glass sighting-house on the roof.' },
    3: { look: 'A crypt where the temple’s brick meets grey fitted stone.', in: 'The join.' },
    4: { look: 'A walled-up passage with a sun-disc pressed into the mortar.', in: 'Not opened.' } },
  { walls: [wl([40, 47], [58, 47])], doors: [dr(53, 47)] });

D('halsing', {
  'Materials': 'Stone and salt-block. Salt, in the galleries.',
  'How it is built': 'A town in a high valley: stone and salt-block houses, chapels, bunkhouses, carting yards, and the Company’s new pumping house beside the old pit-heads. Below, galleries of white salt level below level, each level’s last gallery left uncut as the landlord’s share.',
  'Outside': 'Grey mountains with white scars where the salt is quarried, and Halsing in a high valley below, the pumping house steaming beside the old pit-heads.',
  'Inside': 'Galleries of white salt so large a church would fit in them, the walls glittering in lamplight, the floors worn smooth by six centuries of feet.',
  'Colours': 'Grey mountain, white salt, lamplight.',
  'Roads and ways': 'Carters’ and bakers’ lanes in the town. Stair-heads and winding gear down.' },
  { 1: { look: 'Stone and salt-block houses, chapels and bunkhouses.', in: 'The Company’s offices. The bonded hewers. Ines Corrant.' },
    2: { look: 'Winding gear and stair-heads, and a pumping house steaming.', in: 'Six hundred years of gear.' },
    3: { look: 'Salt halls large enough for a church, level below level.', in: 'Salt. The landlord’s share, left uncut.' },
    4: { look: 'A hall carved entirely in salt, altar and saints, lit by a hundred lamps.', in: 'The saints, weeping brine in the warm draught.' },
    5: { look: 'A broken salt floor.', in: 'The ore workings below it.' },
    6: { look: 'The Company’s engines.', in: 'The pumps that keep the seam dry.' },
    7: { look: 'Close-jointed stone across the seam.', in: 'A warm draught.' } });

// ---- Accepted (2026-12-13): the owner accepted every proposal above this line as proposed. Places detailed below it still wait for a ruling.
window.PLANS.forEach(p => { if (p.fabric) p.accepted = '2026-12-13'; });

// ---- Batch 7 (2026-12-13): the new small sites. Each is a short place of three or four parts, so each line is short.
// S(id, [Materials, How it is built, Outside, Inside, Colours, Roads and ways], { zone: [look, in, rooms] }, add)
const S = (id, f, k, add) => { const fab = {}; ['Materials', 'How it is built', 'Outside', 'Inside', 'Colours', 'Roads and ways'].forEach((n, i) => { if (f[i]) fab[n] = f[i]; });
  const key = {}; Object.keys(k).forEach(z => { key[z] = { look: k[z][0], in: k[z][1] }; if (k[z][2]) key[z].rooms = k[z][2]; }); D(id, fab, key, add); };

S('site-z1-4', ['Peat, turf sods, and the iron of a slane.', 'A cut worked back a turf at a time, with the turves stacked close by under a roof of sods.', 'A short black line in the moss below the ramp, with a hump of turf beside it.', '', 'Black peat, brown moss, grey sods.', 'A trodden line from the bothy to the cut.'],
  { 1: ['A black face a spade deep, its top edge cut square.', 'Wet peat.'], 2: ['A hump of turves under sods.', 'Dry peat for the banked fire.'], 3: ['A peat spade standing upright in the cut.', 'The slane.'] });
S('site-z1-8', ['Straw, patched with clay. Flat stones on three feet.', 'A row of skeps along the warmest strip of turf, each on its own stone stool.', 'A row of straw domes in green turf, with bees working when everything else is grey.', '', 'Old straw, clay, green turf.', 'No path leads to it.'],
  { 1: ['Eight straw domes, patched with clay.', 'Honey and wax. Bees, which do not hunt.'], 2: ['Flat stones on three feet.', 'A house mark cut in each.'], 3: ['A strip of turf where frost never lies.', 'Warm ground and good air.'] });
S('site-z1-9', ['A flat slab of stone. An iron pot and a chain.', 'Nobody built it: the slab lies over a vent, and someone chained a pot to it.', 'A flat stone steaming on a bare slope, with a hollow below it.', '', 'Grey stone, rust, white steam.', 'Come to it from above, and stay above the hollow.'],
  { 1: ['A slab, wet and steaming.', 'Boiled water without a fire.'], 2: ['An iron pot on a length of chain.', 'The pot, left for whoever comes next.'], 3: ['A hollow below the stone, its air still.', 'One dead walker.'] });
S('site-z1-10', ['Grey slag. Lumps of slag-iron.', 'Tipped over the rim from the crown’s heaps for two hundred years, it lies in a fan at the scarp foot.', 'A grey fan against the black scarp.', '', 'Grey on black.', 'No path. The fan is loose underfoot.'],
  { 1: ['The foot of the scarp, where the slag lands.', 'The newest slag.'], 2: ['A wide grey fan.', 'Slag.'], 3: ['Dark lumps among the grey.', 'Slag-iron that still takes a fire and holds it. Goblins, picking.'] });
S('site-z1-18', ['Dry field stone. No roof.', 'A summer hut built over a vent crack, so that its hearth never wanted peat.', 'A low square of stone walls on the slope.', 'One room: a hearth over the crack, and a sleeping bench.', 'Grey stone.', 'A track up from the road.'],
  { 1: ['Four low walls and a door gap.', 'Shelter from the wind, by day.'], 2: ['A crack across the floor, warm to the hand.', 'Warmth without peat.'], 3: ['A bench along the wall.', 'Bad air, at night.'] });
S('site-z1-22', ['Field stone. Felt.', 'A cairn piled by the upper road, its top stone bound in felt.', 'A waist-high cairn with a grey bundle on top.', '', 'Grey stone, grey felt.', 'The quiet way runs here.'],
  { 1: ['A waist-high pile of stones.', 'The cairn.'], 2: ['A top stone bound in felt.', 'The listeners’ sign.'], 3: ['A fold of felt under the cairn.', 'Felt, to wrap a buckle or a boot.'] });
S('site-z1-25', ['Old spoil. Salt-licked stone.', 'One chamber scraped into the side of a spoil gully, its single opening facing downhill and away from the Citadels.', 'A dark mouth in a gully of spoil.', 'One chamber.', 'Spoil grey.', 'Up the gully, from below.'],
  { 1: ['A cut in the old spoil, out of the wind.', 'Nothing.'], 2: ['One low chamber.', 'Empty, this thaw.'], 3: ['A heap at the back.', 'What the pack carried and could not use, salt-licked.'] });
S('site-z1-27', ['Wood, iron and cloth, under ash.', 'Nothing was built. Things were set down at the steepest bend and left.', 'A bend of the road heaped with shapes under ash.', '', 'Ash grey.', 'The switchbacks, at their steepest.'],
  { 1: ['A sharp turn of the road.', 'The steepest pull of the climb.'], 2: ['A cradle and a loom frame at the roadside.', 'The cradle. The loom frame.'], 3: ['Flat shapes under the ash.', 'Greystair stove plates.'], 4: ['A lamp with a number on it.', 'A hewer’s lamp, numbered to the Slagcrown’s lamp-room.'] });
S('site-z1-28', ['Cut rock. Iron rings leaded into it.', 'A ledge cut into the hill, wide enough for a string of six, with tethering rings in the rock.', 'A level shelf out of the wind.', '', 'Grey rock, rust, bone.', 'Just off the road.'],
  { 1: ['A level ledge with rock behind it.', 'A place to stop out of the wind.'], 2: ['Iron rings in the rock.', 'Pony bones, under two of them.'], 3: ['A horn on a nail.', 'A carrier’s horn that still sounds.'] });
S('site-z1-39', ['Dry stone.', 'A dry-stone ring with one gate, on the high ground east of the road.', 'A ring of wall on a rise.', '', 'Grey stone, thin grass.', 'A shepherd’s track from the road.'],
  { 1: ['A dry-stone ring.', 'Room for a flock.'], 2: ['A gatepost cut with notches.', 'A count of days in S.17.'], 3: ['The view east from the gate.', 'Kell Tor’s crag.'] });

S('site-z2-5', ['Dry stone.', 'A curved windbreak, open to the south.', 'A grey crescent of wall with bones in its lee.', '', 'Grey stone, white bone.', 'A drove track.'],
  { 1: ['A curved wall.', 'Lee from the wind.'], 2: ['Bones lying close together.', 'One of the last Bell Road flocks.'], 3: ['A collar among the bones.', 'A bell-wether’s collar with no bell on it.'] });
S('site-z2-9', ['Lime. Split sacks. A wagon’s timber.', 'A lime carrier’s wagon broke its axle on the hill and its sacks split.', 'A road white for a hundred paces.', '', 'White.', 'The road itself.'],
  { 1: ['A wagon down on one corner.', 'Split sacks.'], 2: ['A white stretch of road.', 'Lime, trodden in.'], 3: ['Small scraped hollows.', 'Lime, for whoever stops to scrape it up.'] });
S('site-z2-19', ['Stone walls under a sound roof.', 'A roadside barn by the quarry junction.', 'A plain barn beside the road.', 'Beams covered with moths.', 'Grey stone, grey wings.', 'The road passes its door.'],
  { 1: ['A roadside barn, sound in the roof.', 'A dry floor.'], 2: ['Beams furred grey.', 'Ash-moths, in thousands.'], 3: ['The door.', 'No flame goes in.'] });
S('site-z2-21', ['Road stone. One dressed block. An iron tyre.', 'Two hundred years of stone carts wore the road into two ruts.', 'Two grooves in the road, with a squared block sitting in them.', '', 'Grey stone.', 'The quarry branch.'],
  { 1: ['Two grooves a hand deep.', 'The quarry branch, underfoot.'], 2: ['A squared stone in the ruts.', 'A mason’s mark and a chapel’s name.'], 3: ['Splinters at the verge.', 'One iron tyre.'] });
S('site-z2-25', ['Lime. A board.', 'A pit below the Split Kiln, with a board of names nailed over it.', 'A white pit under a board.', '', 'White.', 'A track down from the kiln.'],
  { 1: ['A pit, white with lime.', 'The road’s dead.'], 2: ['A board nailed over the pit.', 'A line for every body that went in.'], 3: ['Lime at the pit’s edge.', 'Lime, thrown on every spring.'] });
S('site-z2-31', ['A coach body. Road stones.', 'A coach lies on its side in a cutting. Its doors were taken off and stood up as walls.', 'A coach on its side between two rock walls.', 'A hearth of road stones between two coach doors.', 'Rock grey, old paint.', 'The road, in its cutting.'],
  { 1: ['The road between two rock walls.', 'Shelter from the wind.'], 2: ['A coach on its side.', 'The coach.'], 3: ['Two doors stood up as walls round a hearth of road stones.', 'A night’s shelter.'], 4: ['A sheet pinned inside the coach.', 'The timetable.'] });
S('site-z2-37', ['New-cut stone. Chalk.', 'Boundary stones set along the road, each with the Halwen mark.', 'A line of pale new stones, one of them down.', '', 'Pale stone, white chalk.', 'The road’s verge.'],
  { 1: ['New-cut stones along the road.', 'The Halwen mark.'], 2: ['Chalk on each stone, in one hand.', 'Possession has been resumed.'], 3: ['One stone on its side.', 'Nobody has set it up again.'] });

S('site-z3-35', ['A Causeway marker of grey stone.', 'A road marker, cut on one face by the Watch over twenty-six years.', 'A stone at the road’s edge, shoulder high.', '', 'Grey.', 'The Causeway.'],
  { 1: ['A Causeway stone, shoulder high.', 'The marker.'], 2: ['Names cut in rows, a year beside each.', 'Every traveller found dead on the road between the tower and the toll house.'], 3: ['One face left blank.', 'Nothing, since the tower fell.'] });
S('site-z3-37', ['Stone, and an iron fire-basket.', 'A cairn on the road’s north verge with an iron basket on a post.', 'A cairn with a cold basket over it.', '', 'Grey stone, black iron.', 'The Causeway.'],
  { 1: ['A cairn on the north verge.', 'The cairn.'], 2: ['An iron basket on a post.', 'Cold since S.29.'], 3: ['A bundle lashed under the basket.', 'Dry fuel.'] });
S('site-z3-42', ['Withies and stakes.', 'A fence of withies staked across a channel in a V, with traps set in it.', 'A line of stakes across brown water.', '', 'Brown water, grey withy.', 'A channel south of the road.'],
  { 1: ['A slow brown channel.', 'Eels.'], 2: ['A V of withies staked across it.', 'The fence.'], 3: ['Traps, baited.', 'The catch, which is someone’s.'] });

// ---- The new small sites of Z4, Z4b, Z5 and Z6.
S('site-z4-5', ['Grey stone: a bench, and a box with a lid.', 'A stone box set under one of the Corpseway’s benches.', 'A bench like the others, with a lid showing under it.', '', 'Grey stone, white lime.', 'The Corpseway.'],
  { 1: ['A low stone bench, worn hollow on top.', 'A place to set a bier down.'], 2: ['A stone box under the bench, with a lid that lifts.', 'The box.'], 3: ['The inside of the box.', 'Lime, left by the penitents. Whatever the last carrier could spare.'] });
S('site-z4-10', ['Withies.', 'A stand of withies in rows at the Steps’ foot, cut at the stool.', 'Rows of straight rods in wet ground under the rock.', '', 'Withy yellow and red against black rock.', 'A path from the Foot Gate.'],
  { 1: ['Withies standing in rows.', 'Rods, growing.'], 2: ['Stools cut close to the ground.', 'Bier-poles and stretcher frames.'], 3: ['A mark on every cut stool.', 'The penitents’ sign, and so the count.'] });
S('site-z4-15', ['Withy traps, stakes, rags.', 'A line of stakes along a reed channel, each with a trap hung below the surface.', 'Stake-tops along a lane of open water, a rag on each.', '', 'Reed, brown water, rags of several colours.', 'The channel, by punt.'],
  { 1: ['A lane of open water through the reed.', 'Eels.'], 2: ['A line of stakes.', 'A withy trap under each.'], 3: ['A rag tied on each stake.', 'A hamlet’s colour.'] });
S('site-z4-21', ['An oak post. Paper, cloth and nails.', 'A squared post at the roadside, nailed over on every face.', 'A post shaggy with scraps.', '', 'Weathered oak, pale scraps.', 'The bargain road.'],
  { 1: ['A squared oak post at the roadside.', 'The post.'], 2: ['Scraps of paper and cloth nailed to every face.', 'Claims on carts and loads.'], 3: ['The top layer.', 'The newest claim.'] });
S('site-z4-38', ['A farmhouse of stone and old thatch, drowned to the sills.', 'A farm on a mound, most of it under water, beside the first junction of the dry ways.', 'A roof standing out of the water, grey with birds.', '', 'Grey water, grey birds.', 'The dry ways divide beside it.'],
  { 1: ['A mound, most of it drowned.', 'A few paces of ground.'], 2: ['A roof crowded with herons, all facing one way.', 'Gallows herons.'], 3: ['Stake-heads where two lines part.', 'The first junction.'] });
S('site-z4b-4', ['Earth. A stone table.', 'A mound the King’s surveyors raised two centuries ago to sight their lines, with a stone sighting table on top.', 'A round mound standing out of the basin.', '', 'Turf green, grey stone, dark water.', 'By the wall-tops, at low water.'],
  { 1: ['A round earth mound.', 'Height.'], 2: ['A stone table, grooved toward each of the basin’s marks.', 'The grooves.'], 3: ['The basin, seen from the top.', 'At low water, the whole field system, ruled like a ledger.'] });
S('site-z4b-8', ['Plank and stake.', 'Plank pens set in the sheltered water under Milebank’s lee side.', 'A row of plank pens along the bank.', '', 'Dark water, grey plank.', 'Steps down from the bank’s crest.'],
  { 1: ['The sheltered water under the bank.', 'Still water.'], 2: ['Plank pens.', 'Eels, alive.'], 3: ['A net on a pole, on its hook.', 'The lifting net, shared.'] });
S('site-z4b-14', ['Wall-top stone.', 'The tops of the old field walls, walked as a way, with a cut stone at each corner.', 'Wall-tops in straight lines above the water.', '', 'Grey stone, dark water.', 'The walked way between the Peg Houses and the Three Mouths.'],
  { 1: ['Wall-tops a foot wide.', 'The way.'], 2: ['A cut stone at each corner.', 'A measure number.'], 3: ['A mark under each number.', 'The crown over a rod.'] });

const GR = 'Chalk and flint. Oak for the barn’s frame. Staddle stones under the granary.';
const GK = (toll, barn, bar) => ({ 1: ['A post, and a chain across the Trace.', toll], 2: ['A field in strips, outside the wall.', 'Rye, worked for a share.'], 3: ['A wall higher than a man can reach, with one gate.', 'Wintermen on the gate.'],
  4: ['A timber-framed barn.', barn], 5: ['A granary on staddle stones.', 'Rye.'], 6: ['A house with a hall.', 'The march-lord’s empty chair, at the head of the table.', [['The hall', 'The table and the chair.'], ['The steward’s room', 'At the end of the house.']]],
  7: ['A low range.', bar], 8: ['A tower at the corner.', 'The view of the Trace both ways.'] });
S('site-z5-3', [GR, 'The atlas’s typical hold: toll-post, outer field, wall, tithe barn, granary, steward’s house, barracks and watch tower.', 'A walled farm on a rise, the first on the Trace.', 'The steward’s hall, with the empty chair.', 'Chalk white.', 'The Salt Trace, under the first toll chain.'],
  GK('The first chain on the Trace. The steward, who asks the fen’s news before the toll.', 'The year’s tithe, under lock.', 'Wintermen, paid in grain.'), { walls: [wl([50.4, 18], [50.4, 24])] });
S('site-z5-6', [GR, 'The atlas’s typical hold: toll-post, outer field, wall, tithe barn, granary, steward’s house, barracks and watch tower.', 'A walled farm on a rise, with a board on its barn.', 'The steward’s hall, with the empty chair.', 'Chalk white.', 'The Salt Trace, under a toll chain.'],
  GK('The toll.', 'The board that says its doors are blessed every spring.', 'Wintermen, paid in grain.'), { walls: [wl([13.4, 18], [13.4, 24])] });
S('site-z5-10', [GR, 'The atlas’s typical hold: toll-post, outer field, wall, tithe barn, granary, steward’s house, barracks and watch tower.', 'A walled farm on a rise.', 'The steward’s hall, with the empty chair.', 'Chalk white.', 'The Salt Trace, under a toll chain.'],
  GK('The toll.', 'The year’s tithe, under lock.', 'Wintermen, two of them in Watch cloaks.'), { walls: [wl([50.4, 18], [50.4, 24])] });
S('site-z5-4', ['Hurdle and sod.', 'Shelters leaned against the outer side of Cleeve’s wall.', 'A row of low humps along the foot of a white wall.', 'Room to lie down.', 'Chalk white, sod brown.', 'The line to the gate.'],
  { 1: ['The outside of a wall.', 'No way in.'], 2: ['Shelters of hurdle and sod.', 'Fen people, waiting.'], 3: ['A line of people at the gate.', 'News of the fen.'] });
S('site-z5-8', [GR, 'A hold like the others, with its wall down for five paces.', 'A breached wall, an empty granary, a chain lying in the road.', 'A hall with its table still standing.', 'Chalk white, weathered grey.', 'The Trace passes; nothing stops it.'],
  { 1: ['A gap in the wall, five paces wide.', 'The way in.'], 2: ['A granary on its staddle stones.', 'Nothing.'], 3: ['A hall with a long table.', 'The march-lord’s chair, at the head of the table.', [['The hall', 'The table and the chair.'], ['The end room', 'Empty.']]], 4: ['A chain lying in the road.', 'The toll chain.'] }, { walls: [wl([36.4, 8], [36.4, 15])] });
S('site-z5-12', ['Chalk. A wooden lid, two ropes, two locks.', 'A deep shaft cut through the chalk at the Trace’s side.', 'A well-head with one lid and two locks.', '', 'Chalk white.', 'Beside the Trace.'],
  { 1: ['A shaft cut through the chalk.', 'Water, deep.'], 2: ['Two ropes, coiled apart.', 'One for each hold.'], 3: ['Two locks on one lid.', 'It opens when both holds send a key.'] });

S('site-z6-6', ['A sledge of ship’s timber. Cut rope. A slag-iron stove.', 'A loaded sledge wedged at a lane’s turn.', 'A sledge jammed across a lane, a stove still on it.', '', 'Grey stone, black iron.', 'A lane in the upper town, too tight at its turn.'],
  { 1: ['A tight turn between house walls.', 'The jam.'], 2: ['A sledge, wedged.', 'The sledge.'], 3: ['A stove roped on, the rope cut.', 'The stove, a load for two.'] });
S('site-z6-9', ['Carts and doors. Crown pikes. Char.', 'A barricade thrown across the head of the Long Steps.', 'Carts and doors piled across a stair head, black on one side.', '', 'Grey timber, black char.', 'The Long Steps begin behind it.'],
  { 1: ['The top of a long stair.', 'The way down to the harbour.'], 2: ['Carts and doors, piled.', 'Crown pikes, still sound.'], 3: ['The harbour side, charred.', 'Char.'] });
S('site-z6-19', ['Quay stone.', 'Steps cut down the quay’s face to the water.', 'Worn steps down a black wall.', '', 'Black quay, grey water.', 'Along the quay, east of the vaults.'],
  { 1: ['The quay’s face.', 'The wall.'], 2: ['Worn steps down to the water.', 'The stair.'], 3: ['Dark water at the stair’s foot.', 'Vault people, fishing at night with lines weighted with nails.'] });
S('site-z6-32', ['Burned posts.', 'A ropewalk a quarter of a mile long, burned to its stumps.', 'A straight line of black stumps.', '', 'Black on grey.', 'The way to the salt-pans runs alongside.'],
  { 1: ['The head of the line.', 'Where the royal fleet’s rope was laid.'], 2: ['Black post-stumps in a straight line.', 'A quarter of a mile of them.'], 3: ['The track going on.', 'The salt-pans, ahead.'] });

// ---- The new small sites of Z7, Z8a, Z8b, Z8c and Z8d.
S('site-z7-8', ['Stone caps over cut shafts.', 'A row of shafts along the rim, each capped with a slab that has a slot cut in it.', 'A line of low stone caps, steaming faintly in cold air.', '', 'Black rock, grey caps.', 'Along the rim.'],
  { 1: ['Stone-capped shafts in a row.', 'The row.'], 2: ['A slot in each cap.', 'Warm air, in a slow breath.'], 3: ['One cap worn smooth round its slot.', 'The sound of the Hewers’ Road below. Goblins use the shafts.'] });
S('site-z7-17', ['Piled stone. Five cut facing stones.', 'A great cairn on the rim above the Hall of the Lodges, faced with five cut stones.', 'A cairn larger than a house, with a dressed face.', '', 'Grey stone.', 'On the rim; no road passes it.'],
  { 1: ['A great cairn.', 'The only mark above ground of the hall beneath.'], 2: ['Five stones in its face.', 'The Lodges’ signs: a pick, a lamp, a pair of hands.'], 3: ['A flat place before the cairn.', 'Where hewers stood over their own hall.'] });
S('site-z7-32', ['Stones in a ring. A carved antler. Ash.', 'A ring of stones at the Scald’s foot, with a cairn beside it.', 'A stone ring and a cairn with an antler on it.', '', 'Grey ash, pale antler.', 'From the north, off the Scald.'],
  { 1: ['A ring of stones.', 'A stopping place.'], 2: ['A cairn with a carved antler on top.', 'The antler.'], 3: ['Lines drawn in the ash.', 'Signs, for anyone who will read them.'] });
S('site-z7-34', ['Piled stone. A cut lintel.', 'A prospectors’ hut on the Cairn Line, one room, its lintel cut with a mark.', 'A low stone hut beside a line of cairns.', 'One room, with no hearth.', 'Grey stone on yellow ground.', 'The Cairn Line passes the door.'],
  { 1: ['A hut of piled stone.', 'A roof on the Scald.'], 2: ['A mark cut in the lintel.', 'The cold-light mark.'], 3: ['Cairns, going on both ways.', 'The safe line.'] });
S('site-z8a-16', ['Shingle. Cut stones.', 'A strip of shingle above the tide line, with a stone at each grave.', 'A row of small stones on a beach.', '', 'Grey shingle, lime white.', 'A path from the Limewalks.'],
  { 1: ['A strip of shingle above the tide line.', 'The ground.'], 2: ['Stones, each cut with a hand.', 'A sign in hewers’ hand in place of each name.'], 3: ['A stone newer than the rest.', 'The latest grave.'] });
S('site-z8a-17', ['A board under a small roof. Chalk.', 'A roofed board on the coast road, chalked fresh each morning.', 'A notice board with people in front of it.', '', 'Pale stone, black board, white chalk.', 'The coast road, on to the Exchange.'],
  { 1: ['A board, roofed against rain.', 'The board.'], 2: ['A chalked figure.', 'The day’s price of Orlen’s ash-paper.'], 3: ['The road going on.', 'The Exchange, ahead.'] });
S('site-z8b-4', ['River stone and tile.', 'A wayside shrine among the terraces: a niche, a figure, a shelf.', 'A small shrine in a terrace wall.', 'A figure with a pruning knife.', 'Stone, tile red, rye brown.', 'A terrace path.'],
  { 1: ['A shrine in the terrace wall.', 'The shrine.'], 2: ['A saint with a pruning knife.', 'The vine-dressers’ saint.'], 3: ['A shelf of offerings.', 'Ears of rye, where grapes were left.'] });
S('site-z8b-13', ['Palace stone.', 'The palace steps, with places marked on them.', 'A wide stair with people sitting on it in order.', '', 'Pale stone.', 'Up to the palace door.'],
  { 1: ['A wide flight of steps.', 'The steps.'], 2: ['People waiting, each in a numbered place.', 'Orlen’s refugees, numbered by the day they came.'], 3: ['A door at the top.', 'Osbert’s seal, when it is given.'] });
S('site-z8c-6', ['A mud-brick bank. Low water.', 'A canal bank path between two temple cities.', 'An empty path beside a low canal.', '', 'Mud brown, whitewash at each end.', 'The bank path itself.'],
  { 1: ['A low canal.', 'Ditch-monitors, at dawn.'], 2: ['An empty bank path.', 'Nobody carrying glass.'], 3: ['A temple at each end.', 'Qesh at one, Marrah at the other.'] });
S('site-z8c-11', ['Quay stone. Six iron rings, six lamp-brackets.', 'A quay with six mooring rings, a lamp-bracket beside each.', 'An empty quay, swept.', '', 'Pale stone, river brown.', 'The river.'],
  { 1: ['An empty quay, kept swept.', 'Nothing moored.'], 2: ['Six mooring rings.', 'One for each ship of the Embassy of Lamps.'], 3: ['A lamp-bracket beside each ring.', 'Lamps, on one day a year.'] });
S('site-z8d-4', ['A road wall. Rusted iron traps.', 'A row of rat-traps set along the foot of the carting road’s wall.', 'A row of small rusted traps along a wall.', '', 'Grey stone, rust.', 'The carting road.'],
  { 1: ['A wall along the carting road.', 'The wall.'], 2: ['Rat-traps in a row, rusted shut.', 'Traps, never sprung.'], 3: ['The row, left as it is.', 'What the Company calls proof.'] });
S('site-z8d-8', ['Stone and salt-block. Leather.', 'A back room behind the Company’s bunkhouses, its door hung with leather.', 'A plain door in a back wall.', 'One room, with benches.', 'Grey stone, dark leather.', 'Behind the bunkhouses.'],
  { 1: ['A row of bunkhouses.', 'The bonded hewers.'], 2: ['A back room.', 'The Low Lodge, on meeting nights.'], 3: ['A door hung with leather.', 'A door that shuts without a sound.'] });

// ---- Batch 8 (2026-12-13): the twelve zone sheets. Each zone gets its own "This place" block, written from the zone table's notes.
// In the zone keys, a place that has its own sheet (or is a numbered part of one) takes its "Looks like" and "In it" from that sheet, so the two cannot disagree.
const ZF = (id, f) => { const fab = {}; ['Materials', 'How it is built', 'Outside', 'Colours', 'Roads and ways'].forEach((n, i) => { if (f[i]) fab[n] = f[i]; }); D('zone-' + id, fab, {}); };
ZF('z1', ['Turf and grey stone under the black scarp. Cinder and slag at the scarp foot. Dry field stone for folds, shielings and cairns.', 'The uplands under the scarp’s rim, from the Slagcrown’s foot east to Greystair’s lower gate, with the upper road running down to Coldbarrow: 18 miles and two days. The rim and everything on top of it is Z7.', 'A long warm hillside steaming under a wall of black rock, green where the vents are and grey everywhere else.', 'Black scarp, grey stone, green turf, the yellow of early flowers.', 'The upper road is the spine: switchbacks, nothing on wheels. Off it, paths across the warm slopes, where the danger is the ground and the still air in the hollows.']);
ZF('z2', ['A pale road between drystone walls. Grey stone chapel towers. Birch, chalk and quarry stone off the road.', 'The Bell Road from Coldbarrow’s south gate down to its foot at the Watchhouse: seven days, with a chapel tower every eight miles. Off it, the Rook’s Stair branch, the drove road west to the Spiral Fold and the track east to Hollowmere Dam.', 'A pale road in switchbacks between walls, and the bell towers standing above it like milestones.', 'Pale road, grey hills, white birch.', 'Down the road. The sheep-track detour goes over the Roofed Mile, exposed and unsafe for a cart. The bell towers are how you find your way.']);
ZF('z3', ['A raised bank of stone and clay. Grey grit for the Crown’s buildings. Reed, water and peat.', 'The fen’s north edge from Bellwether Yard to Brackenreach and the burning east beyond it, five days by the Causeway, with Moss Hythe to the north and Saint Ebbe’s off the road.', 'A grey bank running dead straight between two sheets of flat water, with the tower at its west end the tallest thing for miles.', 'Grey road, grey water, grey sky.', 'The Causeway: a bank a man’s height over water on both sides, a leaning marker every mile, a passing place every half mile, and nowhere to go if something comes. South of it, the dry ways under the reeds.']);
ZF('z4', ['Reed, water and black oak. Grey stone on the islands and mounds. Embankments of earth and stone.', 'The fen off the Causeway: the Corpseway west to Saint Orra’s Steps, Reedwake by punt, Merewick, the Nine Stakes and the bargain road, Dunmere on its mere, the road south, and the drowned middle with Low Harrow, the dry ways and Stakeby. About 52 miles east to west and 43 north to south.', 'Flat water and reed to every horizon, with a rock, a spire or a row of posts standing up out of it.', 'Pewter water, straw reed, black posts.', 'Mostly not on foot. The Corpseway is a raised track with a pair of benches every mile. Reedwake is punt-only. The dry ways need a stake-hand and low water.']);
ZF('z4b', ['Stone field walls, brick culverts, pale survey posts. Plank and salvage above the water.', 'The basin past Rook’s Stair, about 20 miles across, two days by bank and boat. It hangs off the Bell Road’s quarry branch and is its own zone.', 'Dark water to the horizon, ruled by wall-tops, with roofs and posts standing in it.', 'Dark water, pale posts, grey ash in the lee corners.', 'Banks, plank walks between foundations, wall-tops at low water, and boats. Routes change with the water: the Silt Readers’ sheets say which are open.']);
ZF('z5', ['Chalk and flint. Thin grass. Oak barns behind white walls.', 'The Salt Trace’s Downs stretch from the fen’s southern reach to Whitlow Grange, about 61 miles and five days, with the high Downs west of it: the White Horse and the Kings’ Barrows.', 'Long bare chalk downs under the Dim, with a walled farm on every rise.', 'Grey-green in summer and white in winter.', 'Down the Trace between toll-posts: every grange-hold has its mile, its chain and its price. The ridge track runs along the highest down to the barrows.']);
ZF('z6', ['Grey stone and grey roofs above. Burned timber and black quay stone below. Hulls in the inlet.', 'The last mile of the Salt Trace, the gutted upper town, the Long Steps down through the burned lower city, the harbour square, the Burned Quay and the customs vaults, the Breakwater, and the inlet of drowned hulls. East of the city, the salt-pans, which did not burn.', 'Grey roofs with no smoke above, a black shelf of quay below, and a forest of masts standing out of grey water.', 'Grey, black, and grey again.', 'Down: the Trace into the upper town and the Long Steps to the quay. Along: the quay to the slip and the Breakwater. Across the inlet at dead low water, hull to hull.']);
ZF('z7', ['Black rock and dark stone on the rim. Grey slag. North of it, sulphur crust and black glass, then snow.', 'The rim of the scarp from Hob’s Height to Kell Tor, the scarp’s foot under Hob’s Height with the Ringing Field, and north of the rim the Scald from its Scarp Foot to the Cold Edge, eight days across, with the Bald Hills.', 'Five towns of dark stone along a black rim, each in sight of the next, and behind them a brown and yellow plain with small red lights on it at night.', 'Black, grey, sulphur yellow, then white.', 'Along the rim by its broken track, a week on foot. North across the Scald only by the Cairn Line, and only with cold light in the Sinks.']);
ZF('z8a', ['Pale stone and red tile. Iron harbour chains. Lime-washed wattle outside the walls.', 'Port Sable in the middle of the Shore, with Pennick 25 miles west and Wendlemouth 30 miles east, the Narrows off it and the Lazaret Rocks 15 miles out. The sea is north.', 'A pale city on a hook of harbour, a chain across its mouth, white dust beyond its landward wall and three black rocks offshore.', 'Pale stone, tile red, sea grey, lime white.', 'By sea to the Rocks and the chain; by the coast road along the Shore; up the terraces to the crown; out of the landward gate to the Limewalks.']);
ZF('z8b', ['River stone and tile. Terrace walls. Half-timbered cloth halls.', 'The royal city of Vauclere on its hill above the river, and the terraced valley round it.', 'Terraces brown with rye where vines stood, idle presses, gibbets at the crossroads from the last Hunger, and a city on a hill above a slow river.', 'River brown, tile red, rye brown.', 'Up the river road from Wendlemouth, through the river town, up the hill.']);
ZF('z8c', ['Mud brick, whitewashed. Bronze sun-discs. Smoked glass.', 'The Throne’s seat on the great river: the Garden of Hours, the canals, and the temples the atlas names, drawn into one stretch of river.', 'A brown river between green strips with desert beyond, and stepped temples with bronze discs on their roofs.', 'White, bronze, river brown, a strip of green.', 'Along the canal banks, best at dawn before the sun warms the ditch-monitors; by boat on the river.']);
ZF('z8d', ['Stone and salt-block. White salt below ground.', 'Halsing in its high valley in the Saltbacks, the Old Pit-heads, and below them the White Galleries, the Chapel Gallery, the Sump, the pumps and the Wall.', 'Grey mountains with white scars, and a town in a high valley with a pumping house steaming beside old pit-heads.', 'Grey mountain, white salt, lamplight.', 'Up the carting road into the valley, through the town, down the stairs.']);
const ZM = {"z1:4":{"plan":"site-z1-4"},"z1:5":{"plan":"upper-road","key":"5"},"z1:6":{"plan":"venting-slopes","key":"4"},"z1:7":{"plan":"venting-slopes","key":"3"},"z1:8":{"plan":"site-z1-8"},"z1:9":{"plan":"site-z1-9"},"z1:10":{"plan":"site-z1-10"},"z1:13":{"plan":"venting-slopes","key":"4"},"z1:14":{"plan":"venting-slopes","key":"2"},"z1:18":{"plan":"site-z1-18"},"z1:19":{"plan":"upper-road","key":"3"},"z1:22":{"plan":"site-z1-22"},"z1:23":{"plan":"upper-road","key":"2"},"z1:24":{"plan":"bell-road"},"z1:25":{"plan":"site-z1-25"},"z1:27":{"plan":"site-z1-27"},"z1:28":{"plan":"site-z1-28"},"z1:30":{"plan":"coldbarrow"},"z1:38":{"plan":"kell-tor","key":"1"},"z1:39":{"plan":"site-z1-39"},"z2:2":{"plan":"bent-span"},"z2:4":{"plan":"bell-road"},"z2:5":{"plan":"site-z2-5"},"z2:7":{"plan":"saint-veys-fold"},"z2:8":{"plan":"bell-road"},"z2:9":{"plan":"site-z2-9"},"z2:10":{"plan":"roofed-mile"},"z2:11":{"plan":"roofed-mile","key":"4"},"z2:13":{"plan":"roofed-mile","key":"5"},"z2:14":{"plan":"roofed-mile","key":"3"},"z2:15":{"plan":"roofed-mile"},"z2:17":{"plan":"bell-road"},"z2:19":{"plan":"site-z2-19"},"z2:20":{"plan":"bell-tender"},"z2:21":{"plan":"site-z2-21"},"z2:22":{"plan":"rooks-stair"},"z2:25":{"plan":"site-z2-25"},"z2:26":{"plan":"bell-road"},"z2:27":{"plan":"split-kiln"},"z2:30":{"plan":"hollowmere-dam"},"z2:31":{"plan":"site-z2-31"},"z2:32":{"plan":"bell-road"},"z2:33":{"plan":"darnel-cross"},"z2:36":{"plan":"spiral-fold"},"z2:37":{"plan":"site-z2-37"},"z2:38":{"plan":"bell-road"},"z2:40":{"plan":"charcoal-lodge"},"z2:41":{"plan":"last-gardens"},"z2:42":{"plan":"halwen-house"},"z3:6":{"plan":"moss-hythe"},"z3:7":{"plan":"watchhouse","key":"1"},"z3:8":{"plan":"watchhouse","key":"10"},"z3:9":{"plan":"watchhouse","key":"11"},"z3:10":{"plan":"watchhouse","key":"2"},"z3:11":{"plan":"watchhouse"},"z3:12":{"plan":"watchhouse","key":"12"},"z3:13":{"plan":"watchhouse","key":"9"},"z3:14":{"plan":"watchhouse","key":"7"},"z3:15":{"plan":"watchhouse","key":"8"},"z3:17":{"plan":"bellwether-yard"},"z3:18":{"plan":"corpseway","key":"1"},"z3:22":{"plan":"causeway","key":"1"},"z3:23":{"plan":"low-harrow","key":"d5"},"z3:24":{"plan":"causeway","key":"2"},"z3:25":{"plan":"low-harrow","key":"d3"},"z3:27":{"plan":"low-harrow","key":"d2"},"z3:29":{"plan":"causeway","key":"8"},"z3:30":{"plan":"causeway","key":"6"},"z3:33":{"plan":"corpseway","key":"6"},"z3:34":{"plan":"causeway","key":"8"},"z3:35":{"plan":"site-z3-35"},"z3:36":{"plan":"causeway","key":"7"},"z3:37":{"plan":"site-z3-37"},"z3:38":{"plan":"causeway","key":"8"},"z3:41":{"plan":"drowned-lantern"},"z3:42":{"plan":"site-z3-42"},"z3:45":{"plan":"brackenreach"},"z3:48":{"plan":"burning-bank","key":"1"},"z4:3":{"plan":"corpseway","key":"3"},"z4:4":{"plan":"corpseway","key":"2"},"z4:5":{"plan":"site-z4-5"},"z4:8":{"plan":"corpseway","key":"4"},"z4:9":{"plan":"saint-orras-steps"},"z4:10":{"plan":"site-z4-10"},"z4:12":{"plan":"reedwake","key":"1"},"z4:13":{"plan":"reedwake"},"z4:15":{"plan":"site-z4-15"},"z4:16":{"plan":"merewick"},"z4:21":{"plan":"site-z4-21"},"z4:23":{"plan":"nine-stakes"},"z4:26":{"plan":"dunmere"},"z4:30":{"plan":"corpseway","key":"8"},"z4:33":{"plan":"tavins","key":"1"},"z4:36":{"plan":"tavins","key":"3"},"z4:38":{"plan":"site-z4-38"},"z4:39":{"plan":"low-harrow","key":"d2"},"z4:41":{"plan":"low-harrow"},"z4:42":{"plan":"low-harrow","key":"d2"},"z4:43":{"plan":"stakeby"},"z4b:3":{"plan":"dry-table"},"z4b:4":{"plan":"site-z4b-4"},"z4b:5":{"plan":"peg-houses"},"z4b:7":{"plan":"dry-table","key":"9"},"z4b:8":{"plan":"site-z4b-8"},"z4b:9":{"plan":"dry-table","key":"8"},"z4b:13":{"plan":"dry-table","key":"7"},"z4b:14":{"plan":"site-z4b-14"},"z4b:15":{"plan":"three-mouths"},"z4b:17":{"plan":"long-cut","key":"3"},"z4b:19":{"plan":"long-cut","key":"4"},"z4b:24":{"plan":"far-bank-gate"},"z4b:27":{"plan":"lower-measures","key":"2"},"z4b:28":{"plan":"three-plots","key":"3"},"z4b:29":{"plan":"three-plots","key":"2"},"z4b:30":{"plan":"three-plots","key":"1"},"z5:2":{"plan":"salt-trace","key":"6"},"z5:3":{"plan":"site-z5-3"},"z5:4":{"plan":"site-z5-4"},"z5:6":{"plan":"site-z5-6"},"z5:8":{"plan":"site-z5-8"},"z5:10":{"plan":"site-z5-10"},"z5:12":{"plan":"site-z5-12"},"z5:13":{"plan":"whitlow-grange","key":"1"},"z5:14":{"plan":"whitlow-grange"},"z5:27":{"plan":"kings-barrows"},"z5:29":{"plan":"kings-barrows","key":"5"},"z5:30":{"plan":"kings-barrows","key":"4"},"z6:2":{"plan":"grange-hold","key":"1"},"z6:5":{"plan":"wexhaven","key":"2"},"z6:6":{"plan":"site-z6-6"},"z6:8":{"plan":"wexhaven","key":"2"},"z6:9":{"plan":"site-z6-9"},"z6:11":{"plan":"wexhaven","key":"3"},"z6:12":{"plan":"wexhaven","key":"3"},"z6:13":{"plan":"wexhaven","key":"4"},"z6:14":{"plan":"wexhaven","key":"5"},"z6:15":{"plan":"wexhaven","key":"6"},"z6:17":{"plan":"wexhaven","key":"7"},"z6:19":{"plan":"site-z6-19"},"z6:20":{"plan":"wexhaven","key":"8"},"z6:22":{"plan":"wexhaven","key":"8"},"z6:23":{"plan":"wexhaven","key":"9"},"z6:26":{"plan":"constance"},"z6:32":{"plan":"site-z6-32"},"z7:1":{"plan":"hobs-height"},"z7:4":{"plan":"ringing-field"},"z7:8":{"plan":"site-z7-8"},"z7:13":{"plan":"slagcrown"},"z7:17":{"plan":"site-z7-17"},"z7:20":{"plan":"greystair"},"z7:21":{"plan":"iron-stair"},"z7:23":{"plan":"dunmarrow"},"z7:24":{"plan":"dunmarrow","key":"2"},"z7:26":{"plan":"kell-tor","key":"2"},"z7:27":{"plan":"kell-tor","key":"1"},"z7:31":{"plan":"scald","key":"1"},"z7:32":{"plan":"site-z7-32"},"z7:33":{"plan":"scald","key":"2"},"z7:34":{"plan":"site-z7-34"},"z7:35":{"plan":"scald","key":"4"},"z7:36":{"plan":"scald","key":"3"},"z7:39":{"plan":"bald-hills","key":"2"},"z7:42":{"plan":"cold-edge"},"z8a:2":{"plan":"lazaret"},"z8a:3":{"plan":"port-sable","key":"1"},"z8a:4":{"plan":"port-sable","key":"2"},"z8a:5":{"plan":"port-sable","key":"3"},"z8a:6":{"plan":"port-sable","key":"4"},"z8a:7":{"plan":"port-sable","key":"5"},"z8a:8":{"plan":"port-sable","key":"6"},"z8a:9":{"plan":"port-sable","key":"7"},"z8a:11":{"plan":"pennick"},"z8a:16":{"plan":"site-z8a-16"},"z8a:17":{"plan":"site-z8a-17"},"z8a:19":{"plan":"wendlemouth"},"z8b:4":{"plan":"site-z8b-4"},"z8b:6":{"plan":"saint-aumere","key":"1"},"z8b:7":{"plan":"saint-aumere","key":"2"},"z8b:9":{"plan":"saint-aumere","key":"5"},"z8b:10":{"plan":"saint-aumere","key":"7"},"z8b:11":{"plan":"saint-aumere","key":"3"},"z8b:13":{"plan":"site-z8b-13"},"z8c:6":{"plan":"site-z8c-6"},"z8c:10":{"plan":"sephar","key":"1"},"z8c:11":{"plan":"site-z8c-11"},"z8c:12":{"plan":"sephar","key":"2"},"z8d:4":{"plan":"site-z8d-4"},"z8d:5":{"plan":"halsing","key":"2"},"z8d:6":{"plan":"halsing","key":"1"},"z8d:7":{"plan":"halsing","key":"1"},"z8d:8":{"plan":"site-z8d-8"},"z8d:9":{"plan":"halsing","key":"2"},"z8d:12":{"plan":"halsing","key":"1"}};
window.PLANS.filter(z => z.region === 'zones').forEach(z => { const zid = z.id.slice(5); z.key.forEach(k => { const m = ZM[zid + ':' + k.z]; if (!m) return; const p = window.PLANS.find(q => q.id === m.plan); if (!p) return;
  if (m.key) { const q = p.key.find(e => String(e.z) === m.key); if (q && q.look) { k.look = q.look; k.in = q.in + ' See the sheet “' + p.name + '”.'; } }
  else if (p.fabric && p.fabric.Outside) { k.look = p.fabric.Outside; k.in = 'It has its own sheet: “' + p.name + '”.'; } }); });

// ---- Labels (2026-12-13): the Fen Gate and the Cold Passing, as the zone table names them, on the Watchhouse and Causeway sheets.
D('watchhouse', {}, {}, [{ lv: 0, text: [{ at: [38.4, 40.4], s: 'the Fen Gate', sz: 11, b: true }, { at: [51, 39.6], s: 'east: the tower, then the Cold Passing', sz: 10, soft: true, a: 'end' }] }]);
D('causeway', {}, {}, [{ lv: 0, marks: [{ t: 'cart', at: [37, 30.2], s: .7 }], text: [{ at: [10, 35], s: 'the Fen Gate', sz: 11, b: true }, { at: [37, 35], s: 'the Cold Passing', sz: 11, b: true }, { at: [37, 37.6], s: 'the dry ways come up here', sz: 10, soft: true }] }]);

// ---- Accepted (2026-12-13, second ruling): "I accept all." Everything above this line is accepted as proposed: the 86 named places, the 50 small sites and the 12 zone blocks.
window.PLANS.forEach(p => { if (p.fabric) p.accepted = '2026-12-13'; });

// ---- North on the Sable Shore sheets (2026-12-13). The zone table has the sea north of the Shore; these eleven sheets were drawn with the sea at the foot and north at the top.
// The drawings are kept and the north arrow turned to point down the sheet, and the compass words in the keys were turned with it.
['gannet-quay', 'kestle-head', 'corvane', 'lisk', 'pennick', 'wendlemouth', 'marlstow', 'saltinge', 'brineholt', 'seaverne', 'port-sable'].forEach(id => { const p = window.PLANS.find(q => q.id === id); if (p) p.levels[0].north = 180; });

// ---- Batch 11 (2026-12-13): the country still off the map, zoned (tools/zones-extra.md). Twelve landings of one map each and four full zones. New, and waiting for the owner.
const ZM2 = {"z8e:2":{"plan":"gannet-quay","key":"1"},"z8e:4":{"plan":"gannet-quay","key":"3"},"z8e:5":{"plan":"gannet-quay","key":"4"},"z8e:6":{"plan":"gannet-quay","key":"2"},"z8e:7":{"plan":"gannet-quay","key":"5"},"z8f:2":{"plan":"kestle-head","key":"5"},"z8f:4":{"plan":"kestle-head","key":"4"},"z8f:5":{"plan":"kestle-head","key":"3"},"z8f:6":{"plan":"kestle-head","key":"2"},"z8f:7":{"plan":"kestle-head","key":"1"},"z8g:2":{"plan":"corvane","key":"2"},"z8g:4":{"plan":"corvane","key":"1"},"z8g:5":{"plan":"corvane","key":"3"},"z8g:6":{"plan":"corvane","key":"5"},"z8g:7":{"plan":"corvane","key":"4"},"z8h:2":{"plan":"lisk","key":"1"},"z8h:4":{"plan":"lisk","key":"5"},"z8h:5":{"plan":"lisk","key":"2"},"z8h:6":{"plan":"lisk","key":"3"},"z8h:7":{"plan":"lisk","key":"4"},"z8i:2":{"plan":"marlstow","key":"5"},"z8i:3":{"plan":"marlstow","key":"3"},"z8i:5":{"plan":"marlstow","key":"2"},"z8i:6":{"plan":"marlstow","key":"4"},"z8i:7":{"plan":"marlstow","key":"1"},"z8j:2":{"plan":"saltinge","key":"3"},"z8j:4":{"plan":"saltinge","key":"2"},"z8j:5":{"plan":"saltinge","key":"1"},"z8j:6":{"plan":"saltinge","key":"4"},"z8j:7":{"plan":"saltinge","key":"5"},"z8k:2":{"plan":"brineholt","key":"1"},"z8k:4":{"plan":"brineholt","key":"2"},"z8k:5":{"plan":"brineholt","key":"5"},"z8k:6":{"plan":"brineholt","key":"3"},"z8k:7":{"plan":"brineholt","key":"4"},"z8l:2":{"plan":"seaverne","key":"2"},"z8l:4":{"plan":"seaverne","key":"1"},"z8l:6":{"plan":"seaverne","key":"4"},"z8l:7":{"plan":"seaverne","key":"5"},"z8l:8":{"plan":"seaverne","key":"3"},"z8m:2":{"plan":"skerries","key":"1"},"z8m:4":{"plan":"skerries","key":"2"},"z8m:7":{"plan":"skerries","key":"3"},"z8n:3":{"plan":"skerries","key":"4"},"z8n:5":{"plan":"skerries","key":"5"},"z9:6":{"plan":"wreckers-cove","key":"2"},"z9:7":{"plan":"wreckers-cove","key":"1"},"z9:8":{"plan":"wreckers-cove","key":"4"},"z9:9":{"plan":"wreckers-cove","key":"3"},"z9:10":{"plan":"wreckers-cove","key":"5"},"z9:11":{"plan":"wreckers-cove","key":"6"},"z9:16":{"plan":"gulls-throat","key":"1"},"z9:17":{"plan":"gulls-throat","key":"2"},"z9:18":{"plan":"gulls-throat","key":"3"},"z9:19":{"plan":"gulls-throat","key":"4"},"z9:20":{"plan":"gulls-throat","key":"6"},"z9:21":{"plan":"gulls-throat","key":"5"},"z10:2":{"plan":"hanging-tarns","key":"1"},"z10:3":{"plan":"hanging-tarns","key":"3"},"z10:4":{"plan":"hanging-tarns","key":"4"},"z10:5":{"plan":"hanging-tarns","key":"2"},"z10:6":{"plan":"hanging-tarns","key":"5"},"z10:7":{"plan":"hanging-tarns","key":"6"},"z11:2":{"plan":"the-kettle","key":"1"},"z11:3":{"plan":"the-kettle","key":"3"},"z11:4":{"plan":"the-kettle","key":"2"},"z11:5":{"plan":"the-kettle","key":"4"},"z11:6":{"plan":"the-kettle","key":"5"},"z12:2":{"plan":"marrow-passes","key":"1"},"z12:5":{"plan":"marrow-passes","key":"2"},"z12:13":{"plan":"marrow-passes","key":"3"},"z12:18":{"plan":"marrow-passes","key":"4"},"z13:2":{"plan":"weald","key":"1"},"z13:4":{"plan":"weald","key":"5"},"z13:6":{"plan":"weald","key":"2"},"z13:8":{"plan":"weald","key":"3"},"z13:12":{"plan":"weald","key":"4"},"z13:14":{"plan":"weald","key":"6"},"z14:2":{"plan":"cold-edge","key":"5"},"z14:6":{"plan":"bald-hills","key":"3"},"z14:8":{"plan":"bald-hills","key":"1"},"z14:9":{"plan":"bald-hills","key":"2"}};
const ZL = (id, from, style) => { const z = window.PLANS.find(q => q.id === 'zone-' + id), p = window.PLANS.find(q => q.id === from); if (!z) return; z.style = style; if (p && p.fabric) { const f = {}; ['Materials', 'How it is built', 'Outside', 'Colours', 'Roads and ways'].forEach(n => { if (p.fabric[n]) f[n] = p.fabric[n]; }); z.fabric = f; } };
[['z8e','gannet-quay'],['z8f','kestle-head'],['z8g','corvane'],['z8h','lisk'],['z8i','marlstow'],['z8j','saltinge'],['z8k','brineholt'],['z8l','seaverne']].forEach(([z, p]) => ZL(z, p, ['sable']));
ZL('z8m', 'skerries', ['skerries']); ZL('z8n', 'skerries', ['skerries']); ZL('z10', 'hanging-tarns', ['north']); ZL('z11', 'the-kettle', ['north']);
ZF('z9', ['Cliff stone, wreck timber and hull planking. Iron fire-cradles on stone towers.', 'A stretch of Orlen’s west coast: a wreckers’ cove, the cliff top south of it, and Gull’s Throat. The atlas gives no distance between a cove and the cave, so they are drawn a short walk apart.', 'Cliffs two hundred feet high, streaked white with birds and grey with ash, broken by narrow coves where a boat can land on one tide in three.', 'White and grey cliff, tar black, firelight on wet timber.', 'In from the east by the track from the fen. Along the cliff top. Down to each cove by its cliff path. Out by sea, at the price of a bond.']);
ZF('z12', ['A paved road. Two stone walls across it. Cart iron in the ditches. Cairns.', 'The old carting road east over the Long Marrow, from the Lower Gate to the Weald Steps: about 60 miles and seven or eight days, drawn into one zone. It takes the place of Chart leg C9.', 'A paved road switchbacking up a valley under cliffs, two walls across it like teeth, fallen carts in every ditch, and at the top a bare pass.', 'Grey stone, white on top for most of the year.', 'Up the road in switchbacks. Round the Saddle Wall by the prospectors’ trail, found by the cairns. A second trail leaves north for the Kettle.']);
ZF('z13', ['Oak and pine. Pitch and charcoal. Carved oak name-posts.', 'The Weald from the foot of the Weald Steps to the edge posts on its far side, about 70 miles deep and eight days on foot: the Standing Dead, the Swathe, a steading and the Moot-ground.', 'A wall of grey to the horizon, then a hard line, then green.', 'Grey dead wood, then green.', 'By forest tracks from clearing to clearing.']);
ZF('z14', ['Ice and snow. Hide and bone. Standing stones.', 'The tundra north of the Scald, from the Cold Edge to the rings of the Bald Hills. The sea ice further north is not drawn.', 'White distance under a red sun, low hills, frozen lakes, and hide tents set round the bones of herds.', 'White, a red sun, and one green hilltop.', 'North-west from the Cold Edge on the ice-walkers’ line. Nothing here is a road.']);
[['z9', 'wrack'], ['z12', 'north'], ['z13', 'weald'], ['z14', 'north']].forEach(([z, st]) => { const q = window.PLANS.find(e => e.id === 'zone-' + z); if (q) q.style = [st]; });
window.PLANS.filter(z => z.region === 'zones').forEach(z => { const zid = z.id.slice(5); z.key.forEach(k => { const m = ZM2[zid + ':' + k.z]; if (!m) return; const p = window.PLANS.find(q => q.id === m.plan); if (!p) return;
  if (m.key) { const q = p.key.find(e => String(e.z) === m.key); if (q && q.look) { k.look = q.look; k.in = q.in + ' See the sheet “' + p.name + '”.'; } }
  else if (p.fabric && p.fabric.Outside) { k.look = p.fabric.Outside; k.in = 'It has its own sheet: “' + p.name + '”.'; } }); });

// ---- The eleven atlas places that have no sheet of their own (2026-12-13): their "Looks like" and "In it" in the zone keys, in the atlas's own words where it has them.
D('zone-z1', {}, { 1: { look: 'Frosted rock, hoarfrost underfoot. Due west, a day and a half on foot, the Slagcrown. A canyon runs from under the ledge west toward it. Below, the venting fires, and a teal hollow.', in: 'The company, when the game opens. One walking bloom on the shelf.' },
  2: { look: 'Field stone laid dry, under turf and heather. The roof is hipped all round and cut short at the wall heads, its ridge low. There is no chimney, only a rim of turf round a hole on the ridge. One door; one small glazed window in the south wall beside it, and none on the weather side. Inside, one low dark room, the fire an open hearth on the floor in a kerb of stones.', in: 'Lamp oil. Her lantern. Peat. Marget Sayle.' } });
D('zone-z4', {}, { 18: { look: 'A healer’s hut on the meres north of Merewick.', in: 'Nobody. Hawise Scarth died about S.15. She kept a book of her own; where it is now is not written.' },
  20: { look: 'Reed hamlets beyond Merewick, at the end of their own track.', in: 'Sib Arden, who says she came back from silence.' } });
D('zone-z4b', {}, { 6: { look: 'A survey hut under the water.', in: 'Surveyors’ brass rods, some of them already salvaged by the Peg Houses.' },
  10: { look: 'A church roof ridge a hundred paces off the bank.', in: 'By boat, at low water, if you dare: its plate, its register in a tin box in the vestry, and its bell, still hung. The village rings no bell.' },
  21: { look: 'A channel narrowed by repairs.', in: 'The Low Rack Four, a salvage partnership below the narrowed channel: Mara Holt, Osric Dane, Fenna Wale and Tollen Pike.' } });
D('zone-z5', {}, { 25: { look: 'A horse a quarter of a mile long cut into the turf of the highest down, down to the white chalk.', in: 'Nobody knows who cut it or when. The grange-holds keep it scoured every spring, each hold doing its own stretch, though they agree on nothing else.' } });
D('zone-z6', {}, { 29: { look: 'Salt-pans east of the city, which did not burn.', in: 'Smoke over them, and a rake left lying. Whoever works them has not been met.' } });
D('zone-z8c', {}, { 5: { look: 'A stepped temple with a smoked-glass sighting-house on its roof.', in: 'Its register of noon light, measured through smoked glass on every clear day since S.1. It shows slow brightening since S.24.' },
  7: { look: 'A stepped temple, like Qesh’s.', in: 'Its register of noon light, which shows no brightening. Each temple accuses the other of heresy, and nobody has ever carried one temple’s glass to the other.' } });

// The sites added to the empty ground (2026-12-13): each zone key points to the site's own sheet.
const ZM3 = {"z1:59":"site-z1-59","z1:61":"site-z1-61","z2:61":"site-z2-61","z2:64":"site-z2-64","z2:67":"site-z2-67","z2:69":"site-z2-69","z2:71":"site-z2-71","z2:73":"site-z2-73","z2:75":"site-z2-75","z3:58":"site-z3-58","z3:60":"site-z3-60","z3:62":"site-z3-62","z3:64":"site-z3-64","z4:64":"site-z4-64","z4:66":"site-z4-66","z4:68":"site-z4-68","z4:70":"site-z4-70","z4:72":"site-z4-72","z4:74":"site-z4-74","z4b:45":"site-z4b-45","z4b:47":"site-z4b-47","z4b:49":"site-z4b-49","z4b:51":"site-z4b-51","z4b:53":"site-z4b-53","z4b:55":"site-z4b-55","z5:36":"site-z5-36","z5:38":"site-z5-38","z5:40":"site-z5-40","z5:42":"site-z5-42","z5:44":"site-z5-44","z6:42":"site-z6-42","z6:44":"site-z6-44","z6:46":"site-z6-46","z7:58":"site-z7-58","z7:61":"site-z7-61","z7:63":"site-z7-63","z7:65":"site-z7-65","z7:67":"site-z7-67","z7:70":"site-z7-70","z7:73":"site-z7-73","z7:75":"site-z7-75","z7:77":"site-z7-77","z8a:35":"site-z8a-35","z8a:37":"site-z8a-37","z8a:39":"site-z8a-39","z8a:41":"site-z8a-41","z8b:18":"site-z8b-18","z8b:21":"site-z8b-21","z8b:24":"site-z8b-24","z8b:26":"site-z8b-26","z8b:28":"site-z8b-28","z8b:30":"site-z8b-30","z8b:32":"site-z8b-32","z8c:18":"site-z8c-18","z8c:21":"site-z8c-21","z8c:24":"site-z8c-24","z8c:27":"site-z8c-27","z8c:29":"site-z8c-29","z8c:31":"site-z8c-31","z8c:33":"site-z8c-33","z8d:16":"site-z8d-16","z8d:19":"site-z8d-19","z8d:22":"site-z8d-22","z8d:25":"site-z8d-25","z8d:27":"site-z8d-27","z8d:29":"site-z8d-29","z8d:31":"site-z8d-31","z9:24":"site-z9-24","z9:27":"site-z9-27","z9:29":"site-z9-29","z9:31":"site-z9-31","z9:33":"site-z9-33","z12:22":"site-z12-22","z12:25":"site-z12-25","z12:28":"site-z12-28","z12:30":"site-z12-30","z12:32":"site-z12-32","z12:34":"site-z12-34","z12:36":"site-z12-36","z13:18":"site-z13-18","z13:21":"site-z13-21","z13:24":"site-z13-24","z13:27":"site-z13-27","z13:29":"site-z13-29","z13:31":"site-z13-31","z13:33":"site-z13-33","z14:15":"site-z14-15","z14:18":"site-z14-18","z14:21":"site-z14-21","z14:23":"site-z14-23","z14:25":"site-z14-25","z14:27":"site-z14-27","z14:29":"site-z14-29"};
window.PLANS.filter(z => z.region === 'zones').forEach(z => { const zid = z.id.slice(5); z.key.forEach(k => { const id = ZM3[zid + ':' + k.z]; if (!id) return; const p = window.PLANS.find(q => q.id === id); if (p) k.in = 'It has its own sheet: “' + p.name + '”. Accepted by the owner 2026-12-13.'; }); });

// ---- Scale bars (2026-12-13): on these 44 sheets the bar disagreed with the sheet's own stated scale ("1 square = N m"). The stated scale is kept and the bar corrected to it.
[["slagcrown",1,2,10], ["slagcrown",2,2,10], ["dunmarrow",1,2,10], ["hobs-height",1,2,10], ["watchhouse",1,0.25,8], ["causeway",0,20,10], ["causeway",1,0.4,10], ["causeway",2,0.5,4], ["low-harrow",0,2,10], ["low-harrow",1,5,10], ["saint-orras-steps",1,2,10], ["dunmere",1,2,10], ["salt-trace",0,25,10], ["corpseway",1,1,6], ["corpseway",2,2.5,4], ["moss-hythe",0,4,5], ["lost-towns",0,10,6], ["halwen-house",0,0.8,10], ["halwen-house",1,0.4,5], ["charcoal-lodge",0,2,5], ["rooks-stair",0,0.8,5], ["roofed-mile",0,8,10], ["saint-veys-fold",0,2,6], ["upper-road",0,10,10], ["hewers-road",0,500,20], ["hewers-road",1,2,10], ["vault-edge",0,0.5,2], ["vault-edge",1,0.5,2], ["kings-measures",0,31.25,8], ["dry-table",1,12.5,12], ["three-mouths",0,1,6], ["three-mouths",1,20,10], ["long-cut",0,12.5,12], ["wexhaven",0,20,10], ["wexhaven",1,1,4], ["long-marrow",0,312.5,8], ["marrow-passes",0,20,10], ["scald",0,40,5], ["skerries",0,10,5], ["skerries",1,1,6], ["weald",0,50,10], ["sephar",0,2,5], ["sephar",1,1,6], ["halsing",1,5,10]].forEach(([id, i, unit, bar]) => { const p = window.PLANS.find(q => q.id === id); if (p && p.levels[i]) { p.levels[i].unit = unit; p.levels[i].bar = bar; } });

// ---- Accepted (2026-12-13, third and fourth rulings): "I approve" (the 93 sites and their rows) and "I accept all" (everything that was still waiting:
// the 16 new zone sheets and their entries, the legs that join them, the 11 sheetless descriptions, and corrections 6 to 9). Everything above this line is accepted as proposed.
window.PLANS.forEach(p => { if (p.fabric) p.accepted = '2026-12-13'; });

// ---- Redraws to the atlas's sizes (2026-12-13, after "I accept all": "finish with the tasks you have now").
// Coldbarrow: the atlas says "about half a mile across"; the sheet drew the walls about 490 m wide. The town is drawn 1.6 times wider at the same scale
// (the walls are now about 785 m across); the fortified store keeps its own size and stays against the road.
(() => { const p = window.PLANS.find(q => q.id === 'coldbarrow'); if (!p) return; const K = 1.6, S = [24, 52, 24, 18], DX = 31.8, DY = 36.6;
  const inS = (x, y) => x >= S[0] - .1 && x <= S[0] + S[2] + .1 && y >= S[1] - .1 && y <= S[1] + S[3] + .1;
  const f = n => +n.toFixed(2);
  p.levels.forEach((l, li) => { const st = li === 0; const pt = (q, g) => g ? [f(q[0] + DX), f(q[1] + DY)] : [f(q[0] * K), f(q[1] * K)];
    (l.areas || []).forEach(a => { if (!a.r) return; const g = st && inS(a.r[0], a.r[1]) && inS(a.r[0] + a.r[2], a.r[1] + a.r[3]);
      if (g) a.r = [f(a.r[0] + DX), f(a.r[1] + DY), a.r[2], a.r[3]];
      else { const thin = a.k === 'street'; const w = thin && a.r[2] <= 10 ? a.r[2] : a.r[2] * K, h = thin && a.r[3] <= 10 ? a.r[3] : a.r[3] * K; const cx = (a.r[0] + a.r[2] / 2) * K, cy = (a.r[1] + a.r[3] / 2) * K; a.r = [f(cx - w / 2), f(cy - h / 2), f(w), f(h)]; }
      if (a.lab) a.lab = pt(a.lab, g); });
    (l.walls || []).forEach(w => { const g = st && w.pts.every(q => inS(q[0], q[1])); w.pts = w.pts.map(q => pt(q, g)); });
    (l.doors || []).forEach(d => { d.at = pt(d.at, st && inS(d.at[0], d.at[1])); });
    (l.marks || []).forEach(m => { if (m.at) m.at = pt(m.at, st && inS(m.at[0], m.at[1])); if (m.r) { const g = st && inS(m.r[0], m.r[1]); const q = pt([m.r[0], m.r[1]], g); m.r = [q[0], q[1], m.r[2], m.r[3]]; } });
    (l.zones || []).forEach(z => { z.at = pt(z.at, st && inS(z.at[0], z.at[1])); });
    (l.text || []).forEach(t => { t.at = pt(t.at, st && inS(t.at[0], t.at[1])); });
    (l.routes || []).forEach(r => { r.pts = r.pts.map(q => pt(q, false)); });
    (l.stairs || []).forEach(s => { if (s.r) { const q = pt([s.r[0], s.r[1]], st && inS(s.r[0], s.r[1])); s.r = [q[0], q[1], s.r[2], s.r[3]]; } });
    l.w = f(l.w * K); l.h = f(l.h * K); l.bar = 20; l.note = '1 square = 25 m · the walls are about half a mile across, as the atlas has it'; });
})();
// Brackenreach: the atlas's ropewalk is "a shed four hundred paces long"; it was drawn about 180 m. It is now 300 m (four hundred paces), and the Far Bank is widened to hold it.
(() => { const p = window.PLANS.find(q => q.id === 'brackenreach'); if (!p) return; const l = p.levels[0]; const eq = (a, b) => a && a.length === b.length && a.every((v, i) => v === b[i]);
  const bank = l.areas.find(a => eq(a.r, [140, 90, 36, 16])), shed = l.areas.find(a => eq(a.r, [140, 94, 36, 4]));
  if (bank) { bank.r = [114, 90, 62, 16]; bank.lab = [166, 104]; } if (shed) shed.r = [116, 96, 60, 4];
  l.text = (l.text || []).concat([{ at: [140, 94.8], s: 'the ropewalk: four hundred paces, the cable its whole length', sz: 10, soft: true }]); })();
// Wexhaven's extent (decided by Claude at the owner's word, 2026-12-13; the owner can overrule): the zone's rows are the repo's and are accepted, so the zone squeezes the city.
(() => { const line = 'Wexhaven in its zone. Z6 draws the city in a box of about 1,000 by 850 cells, and the city\'s own sheet is 3.2 km by 2.2 km: the zone squeezes Wexhaven about one to three, bearings kept (Z-R4), and the city\'s own sheets give its true sizes. It is not treated as a great complex behind a gate.';
  ['zone-z6', 'wexhaven'].forEach(id => { const p = window.PLANS.find(q => q.id === id); if (p) p.design = (p.design || []).concat([line]); }); })();

// ---- The bestiary additions on the map (2026-12-13). The 67 creatures are accepted ("i approve of all, keep all"); this lists, for each zone, which of them live there
// (from the accepted entries' own "Where" lines). The 33 hunting grounds for the ones that can kill are rows in tools/zones-beasts.md: where each is set down is new and waits for the owner.
(() => { const L = {
  z1: 'Pleatback, sinkbreath, teal-gut, slabfleece, roundwalker, ledge-goat, stack-crane, ventlark, marrowkite, slagskink, vent-adder, cinder-ant',
  z2: 'Fluecowl, sinkbreath, clapperhang, slabfleece, eave-bat, lych-rook, bell-wasp; glass-pike in Hollowmere',
  z3: 'Fluecowl, teal-gut, wade-ox, weir-otter, stack-crane, lych-rook, false-bell, tar-toad, sluice-pike, fogmidge, mere-strider, moth-hawk',
  z4: 'Fluecowl, clapperhang, wade-ox, weir-otter, lych-rook, false-bell, tar-toad, sluice-pike, fogmidge, mere-strider, moth-hawk',
  z4b: 'Wade-ox, weir-otter, false-bell, sluice-pike, furrow-carp, mere-strider, moth-hawk',
  z5: 'Sinkbreath, slabfleece, barrow-hare, the Grey Run, barrow-snake, barrow-blue',
  z6: 'Fluecowl, hull-seal, stack-crane, ribfish',
  z7: 'Pleatback, clapperhang, roundwalker, ledge-goat, bone-fox, stack-crane, ventlark, marrowkite, edge-goose, slagskink, bell-wasp, cinder-ant',
  z8a: 'Hull-seal, lych-rook, pan-terrapin, ribfish, chainsucker', z8b: 'The Grey Run, the Tithe, the Wendle run',
  z8c: 'Pool-holder, discbird, flood-back, dune-thread, mudsleeper, canal-whisker, stinkwing',
  z8d: 'None. Halsing stays empty: salt mines never held rats, bats or beetles',
  z8e: 'Chainsucker', z8f: 'Chainsucker', z8g: 'Chainsucker', z8h: 'Chainsucker', z8i: 'Chainsucker', z8j: 'Chainsucker, pan-terrapin', z8k: 'Chainsucker', z8l: 'Chainsucker',
  z8m: 'Hull-seal, candle-petrel', z9: 'Hull-seal, ribfish', z10: 'Thawfrog, glass-pike', z12: 'Ledge-goat, marrowkite, rime-flea',
  z13: 'Teal-gut, lath-deer, deadwood drummer, thawfrog, clamp-newt, tinderbore, black-honey bee', z14: 'Bone-fox, ventlark, edge-goose, thawfrog, glass-pike, rime-flea' };
  const ALL = ' Wherever people sleep, burn a light or keep slag-iron: bedfellow, stove-cat, mothowl, stove-cricket, felt-louse, ash-spinner; lychfly and teal-weevil where the dead or the bloom are.';
  window.PLANS.filter(z => z.region === 'zones').forEach(z => { const t = L[z.id.slice(5)]; if (!t) return;
    z.design = (z.design || []).concat(['Creatures of the bestiary additions here (accepted 2026-12-13): ' + t + '.' + (/^None/.test(t) ? '' : ALL) + ' Full entries: the project docs claude/bestiary-additions*.md.']); });
})();

// ---- The people additions on the map (accepted 2026-12-13, O28): 14 hostile bands and 69 named people.
// Each zone lists who of them is found there; a place whose keeper now has a name says so. Full entries: lore/people-additions/ in the game's repo.
(() => { const LZ = {"z7":"Dob (a listener, about forty. Leads the listeners' string of roundwalkers in the Low…; Sabra Finch (prospector on the Cold Edge); Mun Addy (fowler of the Cold Edge); Jed Ketteridge (who leads the Sledge-men); Ansel Froude (second in the Sledge-men)","z2":"Reuben Hesketh (elder son of the dam-warden at Hollowmere); Luke Hesketh (the younger son); the Ring-Drawer (an ice-walker on the upper Bell Road); Sim Garlick (who leads the Dumb Company); Old Peg Truss (second in the Dumb Company)","z4":"Bet Oxlade (puntwoman of the mere ways); Nan Curlew (who leads the Crooked Line); Lob Ferriter (second in the Crooked Line)","z4b":"Seth Tench (who keeps goats in the Pound); Ruth Tench (his wife)","z5":"Gideon Pask (captain of Whitlow Grange's wintermen); Bram Otley (who leads the Unhired); Cass Dunnock (second in the Unhired); Collector Ishar (who leads the Debt's Hands); Tamesh (second in the Debt's Hands)","z6":"Enoch Crowder (once a prover of the fleet's stoves); Mother Grice (midwife of the customs vaults); Siskin (who leads the Quay Children); Pip Stave (second in the Quay Children)","z8a":"Enoder Kitto (warden of the Closed Accounts); Clemmow Rosevear (quay overseer at the White Pit); Tamsyn Goss (a notary of Port Sable); Serjeant Petrok Nance (of the Compact patrol that rides the ditch at the Compact Stones); Marta Lowick (who leads the Quiet Hands); Jem Carraway (second in the Quiet Hands)","z8f":"Jago Trevose (chain-smith of Kestle Head)","z8j":"Morwen Pascoe (a salt-raker of Saltinge)","z8e":"Elowen Kerris (an egger of Gannet Quay)","z8b":"Brother Osmund Lyle (lay brother of the Priory, keeper of the Exiles' Ground); Mathurin (the old vine-dresser of the Hidden Clos); Master Geoffrey Oake (clerk of the Orlen chancery in exile); Dame Oriane Vasse (keeper of the guest-house at Saint-Aumere); Jehan Tasse (who leads the Gleaners); Perrine Aubrac (second in the Gleaners)","z8c":"Ibbet (gauge-keeper of the Flood Stair); Halu (lamp-tender of the Six Slips); Yaresh (a register-priest of Qesh); Oshet (a register-priest of Marrah); Dehem (who leads the Low Water men); Sorru (second in the Low Water men)","z8d":"Jost Brenner (the Company's watchman at the Assay Heap); Tilde Maas (baker to the Low Lodge); Ansgar Voll (a master cutter of the Deeps); Proctor Aldis Wenn (who leads the Proctors); Kasper Ruhl (second in the Proctors)","z9":"Goody Tace Trew (who paints the planks of the Borrowed Names); Sarey Reddle (from the fen, waiting at a cove to sign); Dorcas Scobie (who leads the False Cradle); Davy Scobie (second in the False Cradle); Hroald Skeld (who leads the Oil-men); Inga (second in the Oil-men)","z8m":"Eyvar Holm (a Skerry boat-master); Sigrun Ness (a boat-wife of the Skerries); Odd Brekke (a flenser)","z12":"Dick Sallis (a carter who still crosses); Aldyth Underhay (a Weald scout at the West Watch); Eadric Brack (her second); Hal Renshaw (who leads the Dodgers); Mag Tolliver (second in the Dodgers)","z13":"Edwin Hearne (a pitch-boiler who trades at the Trade Stone); Wynflaed Hurst (who cuts the names in the Hollow Oak)","z14":"the Net-Mother (who heads the family at the Fishing Lake)","z1":"Josiah Clegg (who leads the Charter's Heirs); Hester Gowt (second in the Charter's Heirs)"}; const BZ = {"z1":["the Charter's Heirs (about fourteen, with two ponies)"],"z2":["the Dumb Company (about nine)"],"z4":["the Crooked Line (about eleven, in four punts)"],"z5":["the Unhired (about sixteen)","the Debt's Hands (about six. they were twenty)"],"z6":["the Quay Children (about twenty. the number is never the same two weeks running)","the Debt's Hands (about six. they were twenty)"],"z7":["the Sledge-men (about eight men and two sledges)"],"z14":["the Sledge-men (about eight men and two sledges)"],"z8a":["the Quiet Hands (about twelve on a job. half the limewalks will lie for them)"],"z8b":["the Gleaners (about thirty in a hunger, six between)"],"z8c":["the Low Water men (about ten to a gate, on four gates)"],"z8d":["the Proctors (about twenty)"],"z9":["the False Cradle (about seventeen, of four generations)","the Oil-men (about seven, with one six-oared boat)"],"z8m":["the Oil-men (about seven, with one six-oared boat)"],"z12":["the Dodgers (about nine, and six mules)"]}; const LP = {"The Pound":"Seth Tench: who keeps goats in the Pound. hairy, mild, goat-smelling, in a coat of felted kid and a hat of plaited reed. Ruth Tench: his wife. thin, sharp, a pound-keeper's tally board hung at her belt that she found there and has kept up.","The Closed Accounts":"Enoder Kitto: warden of the Closed Accounts. neat, grey, ink on the cuff, a sexton's spade with the Tally's balance stamped in the blade.","The White Pit":"Clemmow Rosevear: quay overseer at the White Pit. thick-set, a lime-proof coat of waxed canvas, a brass whistle, eyes red-rimmed from the dust he does not work in.","The Compact Stones":"Serjeant Petrok Nance: of the Compact patrol that rides the ditch at the Compact Stones. a tabard quartered in the quays' colours, faded to four greys; a lance with a surveyor's chain wound round the shaft; a horse he grooms better than himself.","The Exiles' Ground":"Brother Osmund Lyle: lay brother of the Priory, keeper of the Exiles' Ground. tonsure grown out, an Orlen grey habit patched with Vauclere blue, earth under every nail.","The Hidden Clos":"Mathurin: the old vine-dresser of the Hidden Clos. tiny, folded, brown as a vine root, a pruning knife worn to a sliver, a hat of vine-bark.","The Flood Stair":"Ibbet: gauge-keeper of the Flood Stair. lean, shaven, river mud dried in a line across his shins at the height of this year's water, a cord of knots for every year of his keeping.","The Six Slips":"Halu: lamp-tender of the Six Slips. soot to the elbow, a wick-knife, a robe hitched up over mud-stained legs, eyes that go to the sixth lamp and away.","The Assay Heap":"Jost Brenner: the Company's watchman at the Assay Heap. a salt-white beard, a sheepskin, a horn lantern, a stool worn to his shape.","The Borrowed Names":"Goody Tace Trew: who paints the planks of the Borrowed Names. a tarred shawl, hands spotted with nine colours of paint, a stool she carries from grave to grave.","The West Watch":"Aldyth Underhay: a Weald scout at the West Watch. a cloak of grey bark cloth, a face rubbed with ash, a bow of dead yew bound with pitch. Eadric Brack: her second. gangling, chilblained, the same cloak worn badly.","The Trade Stone":"Edwin Hearne: a pitch-boiler who trades at the Trade Stone. black to the wrists for life, a leather hood, a smell of resin that arrives before him.","The Hollow Oak":"Wynflaed Hurst: who cuts the names in the Hollow Oak. white hair in a net, a name-chisel no longer than a finger, bark dust in the lines of her hands.","The Fishing Lake":"The Net-Mother: who heads the family at the Fishing Lake. a wide, weathered woman in a coat of fish-skin panels, who trades char for salt by laying each beside the other and waiting."};
  window.PLANS.forEach(p => { if (p.region === 'zones') { const k = p.id.slice(5); const t = [];
      if (BZ[k]) t.push('Hostile bands here (accepted 2026-12-13): ' + BZ[k].join('; ') + '.'); if (LZ[k]) t.push('People of the additions here (accepted 2026-12-13): ' + LZ[k] + '.');
      if (t.length) p.design = (p.design || []).concat(t); }
    else if (LP[p.name]) p.design = (p.design || []).concat(['Who is here, by name (accepted 2026-12-13): ' + LP[p.name]]); });
  window.PEOPLE_ON_PLANS = Object.keys(LP).filter(n => window.PLANS.some(p => p.name === n)).length;
})();
})();
