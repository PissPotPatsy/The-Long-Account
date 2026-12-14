// How each land builds: materials, construction, the look outside and in, colours, and what its roads, streets, tunnels and caves are like.
// Gathered from the atlas's "How it looks" lines and the art briefs' palettes. Where the atlas is silent the line is a proposal, marked (new).
// Every plan shows the style of its land under its key; a plan's own `fabric` block, where it has one, comes first.
window.STYLES = {
fen: { name: 'How the Blackfen builds', f: {
  'Materials': 'Peat, reed, withy, alder and black bog-oak. Grey gritstone only where the Crown or the Church built. Clay for floors and daub. Lime for the dead. Iron is scarce and used twice: hinges are leather or withy, nails are saved (new).',
  'How it is built': 'On piles or on mounds. In the wet, houses stand on alder piles driven into the peat, with plank walks between them a stride wide. On firm ground, walls are turf or drystone a metre thick and no higher than a man, roofed with reed thatch a forearm deep and roped down against the wind with stone weights. Nothing stands higher than two storeys but a chapel (new).',
  'Outside': 'Low, dark and wet. Thatch gone black at the eaves and grey with ash on top; smoke leaking through the roof, since only inns, chapels and Crown buildings have chimneys (new). Boats tied where carts would be. Ash drifted against every north wall.',
  'Inside': 'One room. A hearth of field stones in the middle of a clay floor strewn with rushes; a sleeping loft under the thatch reached by a notched pole; eel traps, reed bundles and smoked fish hung from the rafters; a salt box by the fire, the one thing kept dry at any cost. Bigger houses add a byre at the low end, a cold room dug into the mound, and a second loft (new).',
  'Colours': 'Peat brown, reed straw, slate water, lime white on the dead. This winter lays thin snow on the reeds and leaves the water black. Fire orange means a held hearth; lime white means the dead have been seen to; bloom yellow-green means they have not.',
  'Roads and ways': 'The Causeway is the only made road. Dry ways are drowned older roads held up by oak stakes, a cart wide, a hand under water, marked by notched stake-heads. Droves are walled green tracks. The Corpseway is a footpath with paired stone benches. In the wet, the ways are punt cuts through reed, two boats wide, and plank walks on piles.' } },
crown: { name: 'How the Crown built in the fen: the Causeway, its tower and the waystations', f: {
  'Materials': 'Grey gritstone from the Causeway Delph, the old road quarry, cut square and laid in lime mortar. Oak for floors and roof frames. Slate where a roof was meant to last, plank where it was not.',
  'How it is built': 'To a pattern, by Wynfrith’s engineers about S.-140. The Causeway is a stone-faced bank above the water with a metalled crown, a mile marker at every mile, each numbered and cut with a horn, and a passing place every half mile. Waystations are single stone rooms: the Watchhouse is 8 m square with walls 3.2 m high, one door, facing west.',
  'Outside': 'Square, plain and grey. The Watchhouse is a stone box under a dark plank roof with a skin of ash on it. The tower at the Causeway’s near end is the tallest thing for miles: grey grit, roofless now, its top ragged against the sky. Leaning markers, and black stumps of old fence along the road’s edges.',
  'Inside': 'Bare stone, limewashed once. A hearth in the wall with a real chimney, bunks for four couriers, pegs for harness, a slate for messages by the door. Nothing is decorated; everything is numbered (new).',
  'Colours': 'Grit grey, slate, ash. The only colour is what people have added since: soot, a painted warning, the brown of a mended door.',
  'Roads and ways': 'The Causeway runs dead straight between two sheets of flat water, each reflecting the sky, so that the road seems to cross nothing. Sixty miles, five days on foot.' } },
bellroad: { name: 'How the Bell Road country builds', f: {
  'Materials': 'Dressed stone from Rook’s Stair for chapels, bridges and the road. Birch and rubble for farms. Dark brick for the great house. Slate roofs. Lime from the Split Kiln, and charcoal from the lodges.',
  'How it is built': 'Chapels stand about eight miles apart, each a stone nave with a bell tower a rope’s length high, so that one bell could be heard at the next. Farms and inns are rubble walls under slate, with a yard gate wide enough for a cart. Kilns are bottle-shaped, of fired brick banded in iron. The Roofed Mile is a gallery of stone arches built over the road against snow-slides.',
  'Outside': 'The land rises out of the fen and dries as it climbs. Roofs lose slates each winter; some fragments on a doorstep are furred with dirt and some have clean edges. Bell-beams with no bells. Gateposts cut with drovers’ and carriers’ marks.',
  'Inside': 'Flagged floors, a hearth with an iron crane, a settle with its back to the door. Chapels have nine or ten benches, a name-board by the door and a rope-hole in the tower floor. Great houses divide into a main block, a service wing and a walled garden, with the servants’ passages running behind the rooms.',
  'Colours': 'Birch white, chalk white, frost blue-grey, brick gone dark with damp. Cabbage green means food and a reason to stay; kiln white means lime, and the dead seen to; moss green in a gorge in winter means warm ground, and should not be there.',
  'Roads and ways': 'The Bell Road is metalled and ditched, ninety-six miles and nine days, with a milestone at every mile counted from the fen. Quarry branches are worn into two ruts a hand deep. The detour round the Roofed Mile is a scree path with nothing at your back. Lower tracks through the birch have no towers on them.' } },
highland: { name: 'How the highland edge builds', f: {
  'Materials': 'Dry field stone and turf. Peat for fuel. Slag lumps for hearth-backs, because they hold heat. Very little timber: what there is came up the road.',
  'How it is built': 'Under turf (O6). A bothy is a low stone room dug a step into the hill, roofed with poles and living turf, its door on the lee side and its fire banked, never blazing. Shielings are summer huts of the same kind. Folds are drystone rings with one gate.',
  'Outside': 'A green hump with a door in it. Walls the colour of the hill; a peat stack under sods beside the door; a slane left standing in the cut. From above, a bothy is found by its smoke or not at all.',
  'Inside': 'One room, a stride and a half high at the ridge. A hearth of slag and stone against the back wall, a bed-shelf of heather, a kist, a lantern on a peg. Everything is within reach of the fire (new).',
  'Colours': 'Slag black above, turf green gone brown, frost that stops in a line where the ground is warm. Bloom yellow-green on the venting slopes; early flower colours where no flowers should be.',
  'Roads and ways': 'The upper road is switchbacks: nothing on wheels. Slope paths are a boot wide and cross warm ground, where the danger is still air in the hollows. The Iron Stair is slag-iron plate bolted to the scarp face.' } },
citadels: { name: 'How the Citadels build', f: {
  'Materials': 'Black rock cut on the spot, slag block, dark slate, cast and wrought iron, and slag-iron, which holds heat and takes a mark. Greystair’s cast plates for stoves and floors.',
  'How it is built': 'Each Citadel is a walled town on the scarp’s rim over its own pitheads, about two centuries old. Streets are stepped and paved with slag setts. Houses are tall, narrow and built against each other for warmth, with a stove on every floor fed from a common flue. An iron winding-tower stands over each shaft. Great halls are cut into the hill behind doors of iron-bound oak.',
  'Outside': 'Everything is black. Conical heaps of grey slag stand round the Slagcrown like the points of a crown; roofs of dark slate climb to the hill. Greystair steps down its hillside in terraces, a mile from top gate to bottom. In the upper towns no chimney smokes.',
  'Inside': 'Iron-floored kitchens, a cast stove with the house’s pattern on its plate, box beds, shutters of sheet iron. A hewer’s house has a lamp-shelf by the door and a peg for the brass tag. Halls have long tables, a high table across the end, and the Lodge’s signs over the hearth.',
  'Colours': 'Slag black, rust red-brown, sulphur yellow on the vents, ash grey over all of it. Furnace red means the old work still goes on. A blue sheen on slag-iron means a Holding mark still holds.',
  'Roads and ways': 'Rim roads run from town to town along the scarp, each in sight of the next. Streets are steep, stepped and narrow; alleys are roofed over where houses lean together. Under every town the hills are hollow.' } },
deep: { name: 'How the deep is built', f: {
  'Materials': 'The living rock: black, wet-black, and ore that shines like grease. Leather, felt and wrapped cloth, because nothing here may make a sound. No timber props where a Holding mark was cut.',
  'How it is built': 'Cut, not built. Galleries wider than a church, their roofs carried on spans that should not stand, every lintel and span cut with a mark. Doorways are hung with heavy leather that swings shut without a sound. Halls are vast and plain.',
  'Outside': 'There is no outside. A way in is a pithead, a breathing hole on the rim, or an adit in the scarp face.',
  'Inside': 'No flame anywhere. Light is cold light: marks on the lintels that glow blue-white when a listener whispers to them. People move in soft wrapped shoes and talk with their hands. A hall where forty eat together is silent.',
  'Colours': 'Black, wet black, the pale blue-white of cold light. No warm colour except what a traveller carries: lamp gold is yours, and a target. Dull red is ore that still holds heat.',
  'Roads and ways': 'The Hewers’ Road is wide enough for two carts, with a water channel along one side, rising and falling gently under the whole scarp. Wake one mark and the marks ahead answer one after another, a line of blue lights going away into the hill. Drifts are a hewer’s height and a hewer’s reach. Natural caves are few and wet. Nothing past the breach is drawn.' } },
measures: { name: 'How the Drowned Measures were built', f: {
  'Materials': 'Red-brown brick, dark with water, on stone footings. Oak sluice gates shod in iron. White-painted survey posts. Reed thatch on what people have built since.',
  'How it is built': 'By the King’s surveyors, two centuries ago, to a rule: fields in perfect rectangles, each wall-top a rod wide, each corner stone numbered. Banks carry the houses. The Peg Houses stand on brick piers. Sluices and culverts are brick vaults a man can walk in.',
  'Outside': 'Horizontal distance. Dark water to the horizon broken by pale posts, drowned hedges, the tops of walls in straight lines and roofs with people on them. A pale tide-stain line on every wall.',
  'Inside': 'Upper floors only: the ground floors are under water. Ladders through trap doors, boats tied at what was a bedroom window, a hearth rebuilt on a slab laid over the joists (new).',
  'Colours': 'Brick red-brown, silt grey, reed straw. Survey white means the old order; ink black on a dated sheet means the Readers; blossom white in spring means an orchard tree is still alive.',
  'Roads and ways': 'The roads are the wall-tops, walked in file. Milebank is the one bank wide enough for a cart. Under the basin, the King’s Sluice runs in brick culverts. Boats use the Long Cut.' } },
downs: { name: 'How the Downs build', f: {
  'Materials': 'Chalk block and knapped flint for walls, oak frames, thatch and stone slate. Staddle stones under every granary. Iron for chains and locks.',
  'How it is built': 'A walled farm on every rise. A grange-hold is a wall round a tithe barn, a granary on staddle stones, a steward’s house, a barracks and a watch tower, with a toll-post and chain on its mile of the Trace.',
  'Outside': 'Long bare chalk downs, grey-green in summer and white in winter. The barn roof is the biggest thing in sight. Open field gone back to thin grass between the holds.',
  'Inside': 'Barns are aisled like churches, with threshing floors of beaten chalk. A steward’s hall has one long table and the march-lord’s empty chair at its head. Barracks are a row of cots and an arms rack (new).',
  'Colours': 'Chalk white, turf green gone brown, flint black. Receipt-paper cream is the kingdom’s debt, and it is everywhere.',
  'Roads and ways': 'The Salt Trace is a carters’ road, rutted chalk between toll-posts, a hundred and fifty-seven miles to Wexhaven. Ridge tracks follow the tops; hollow ways are worn head-deep between banks.' } },
wexhaven: { name: 'How Wexhaven was built, and how it stands now', f: {
  'Materials': 'Grey stone and slate in the upper town. Timber, pitch and rope in the lower city, most of it burned. The quay is a shelf of black stone.',
  'How it is built': 'A royal city on hills round a narrow inlet: an upper town of merchants’ houses, a lower city of yards and stores, the Long Steps between them, and customs vaults cut into the quay.',
  'Outside': 'Grey roofs with no smoke, every chimney broken open where a stove was pulled out. Below, the burned lower city runs down to the quay, and the inlet is a forest of masts standing out of the water at every angle.',
  'Inside': 'Upper-town houses are stripped to the walls: a square of clean floor where the stove stood, hooks where the plate hung. The vaults are dry, barrel-roofed and lived in (new).',
  'Colours': 'Slate grey and burned black. Stove red is a saved galley stove, and a living. Cream is Gytha Marrin’s receipt paper.',
  'Roads and ways': 'Streets are cobbled and steep; the Long Steps are the spine. Lanes turn too tightly for a loaded sledge. The breakwater is the only level walk.' } },
wrack: { name: 'How the Wrack Shore builds', f: {
  'Materials': 'Beach stone, and wreck timber for everything else: hull planking for roofs, ribs for rafters, a ship’s door on a hut.',
  'How it is built': 'Each village is a huddle of stone huts on a cove’s back slope, with a winch for hauling boats, a fire-cradle on the headland and a midden of wreck timber.',
  'Outside': 'Cliffs two hundred feet high, streaked white with birds and grey with ash, broken by coves where a boat can land on one tide in three.',
  'Inside': 'A ship’s fittings ashore: a galley stove, bunks, a lamp on gimbals, a chart nailed over the bed (new).',
  'Colours': 'Sea slate, bird white, tarred black. Try-oil yellow at the wreckers’ coves; stove red where one has been saved.',
  'Roads and ways': 'Cliff paths cut in zigzags, a rope for a handrail. Sea caves open at low water and are worked by the tide table.' } },
north: { name: 'How the far north is marked: the Long Marrow, the Scald and the Hoar', f: {
  'Materials': 'Piled stone and turf. Nothing is brought here that cannot be carried on a back.',
  'How it is built': 'Hardly at all. Prospectors left cairns, prospect pits and shelters of piled stone, their lintels cut with a cold-light mark, because a flame on the Scald kills. The Hoarfolk build cairns topped with a carved antler.',
  'Outside': 'Ridge after ridge of grey stone, white on top for most of the year, with vents smoking on the western slopes. The Scald is a brown and yellow plain crusted with sulphur; at night it is a field of small red lights to the horizon. Then, in one stride, the ice.',
  'Inside': 'A shelter is a stone box you can lie down in. Turf huts in the Kettle have fallen in.',
  'Colours': 'Stone grey, snow white, sulphur yellow and brown. Green is warm ground. Blue is ice.',
  'Roads and ways': 'Cairn lines, each cairn in sight of the next. The Iron Stair. The Marrow Passes are walled in places, nobody remembers by whom.' } },
skerries: { name: 'How the Skerries build', f: {
  'Materials': 'Island stone and whalebone, turf roofs, iron try-pots.',
  'How it is built': 'Stone harbours with booms across them, a try-works on every island, a beacon on its highest point.',
  'Outside': 'Low green-black islands with no trees, ringed by surf, each with a smoking try-works and boats drawn up and guarded at night.',
  'Inside': 'Low rooms lit by oil, a bench round a central hearth, oilskins on every peg (new).',
  'Colours': 'Green-black rock, surf white, the yellow of rendered oil.',
  'Roads and ways': 'Boat lanes between islands. On land, paths of flat stones laid over bog. The Sunk Stair goes down into the sea.' } },
weald: { name: 'How the Weald builds', f: {
  'Materials': 'Oak and pine, shingles, wattle. Charcoal.',
  'How it is built': 'Clearings, each with its name-post: a carved oak trunk with its faces covered in names, oldest at the bottom. Halls are timber, long and low.',
  'Outside': 'From the Passes, a wall of grey, then a hard line, then green. In the Standing Dead the trunks are grey and barkless and nothing grows under them. In the living wood, smoke from charcoal clamps.',
  'Inside': 'A long hall with a fire pit down the middle and sleeping benches along both walls (new).',
  'Colours': 'Dead grey, then green. Charcoal black.',
  'Roads and ways': 'Forest tracks from name-post to name-post. Eight days deep.' } },
sable: { name: 'How the Sable Shore builds', f: {
  'Materials': 'Pale stone and tile; brick at Seaverne; lime-washed wattle in the Limewalks. Iron harbour chains from Kestle Head.',
  'How it is built': 'Ports on hooks of harbour, rising in walled terraces to the counting-houses on the crown. A chain lies across each harbour mouth between two towers. Outside the landward wall of the larger ports stand the Limewalks, where the Greys live.',
  'Outside': 'Colour comes back in the south. Pale walls, red tile, a forest of masts, and beyond the wall the smoke and white dust of the lime kilns.',
  'Inside': 'Counting-houses have a public floor with a rail and a private floor above it. Limewalk huts are one room, white inside and out (new).',
  'Colours': 'Pale stone, tile red, sea blue-grey. Lime white means the Greys. Teal at night means a Bloom Quarter.',
  'Roads and ways': 'The coast road runs port to port. Streets climb in terraces joined by stairs. Quays are stone; the night quays are ledges.' } },
vauclere: { name: 'How Vauclere builds', f: {
  'Materials': 'River stone and tile; terrace walls of dry stone (new).',
  'How it is built': 'Terraces up both sides of the Wendle, cut for vines and now sown with rye. Saint-Aumere’s palace stands at the head of a great flight of steps.',
  'Outside': 'Rye gold where the vines stood. Wayside shrines of the vine-dressers’ saint, their offerings changed from grapes to ears of rye.',
  'Inside': 'Press-houses with their great screws standing idle, used as granaries (new).',
  'Colours': 'Rye gold, river brown, tile red.',
  'Roads and ways': 'The river road follows the Wendle inland from Wendlemouth. Terrace paths run level along the hill.' } },
sephar: { name: 'How Sephar builds', f: {
  'Materials': 'Mud brick, whitewash, bronze, smoked glass.',
  'How it is built': 'Cities of mud brick with stepped temples whose roofs carry bronze sun-discs. Every temple roof has a smoked-glass sighting-house on it. Canals everywhere.',
  'Outside': 'A brown river a mile wide between green strips, and beyond them desert. The canals are low and stinking, because the flood has failed.',
  'Inside': 'Thick walls, small high windows, courtyards with a tank of water in the middle (new).',
  'Colours': 'Sunbaked clay, whitewash, bronze, the green strip along the river.',
  'Roads and ways': 'Canal banks are the streets. Temple stairs are the squares.' } },
halsing: { name: 'How Halsing and the White Deeps are built', f: {
  'Materials': 'Timber and iron brought by the Company; packed snow and ice for windbreaks (new).',
  'How it is built': 'A Company town at a mine mouth: bunkhouses in rows, an engine house, a carting road with a wall along it.',
  'Outside': 'Ice and tundra white. Roofs steep, doors double, a rope strung from building to building for the white days (new).',
  'Inside': 'Bunkhouses are a stove, two rows of bunks and a drying rack. The Low Lodge’s back room has a door hung with leather, as the listeners hang theirs.',
  'Colours': 'White, timber brown, the Company’s painted numbers.',
  'Roads and ways': 'The carting road. Under it, the White Deeps’ galleries, with a chapel cut in one.' } }
};
(function(){
  const byId = { watchhouse: ['crown', 'fen'], causeway: ['crown', 'fen'], 'grange-hold': ['downs'], wexhaven: ['wexhaven'], constance: ['wexhaven'], 'wreckers-cove': ['wrack'], 'long-marrow': ['north'], 'marrow-passes': ['north'],
    'slate-sea': ['skerries'], scald: ['north'], 'bald-hills': ['north'], skerries: ['skerries'], weald: ['weald'], 'port-sable': ['sable'], lazaret: ['sable'], 'saint-aumere': ['vauclere'], sephar: ['sephar'], halsing: ['halsing'],
    'spiral-fold': ['bellroad'], 'hanging-tarns': ['north'], 'ringing-field': ['citadels'], 'iron-stair': ['citadels', 'highland'], 'hollowmere-dam': ['crown', 'bellroad'], 'the-kettle': ['north'], 'cold-edge': ['north'], 'kings-barrows': ['downs'], 'whitlow-grange': ['downs'], 'gulls-throat': ['wrack'],
    'upper-road': ['highland', 'bellroad'], 'venting-slopes': ['highland', 'citadels'] };
  const byRegion = { blackfen: ['fen'], bellroad: ['bellroad'], citadels: ['citadels'], deep: ['deep'], measures: ['measures'], orlen: ['downs'], round: ['sable'], wilds: ['north'] };
  const byZone = { z1: ['highland'], z2: ['bellroad'], z3: ['crown', 'fen'], z4: ['fen'], z4b: ['measures'], z5: ['downs'], z6: ['wexhaven'], z7: ['citadels', 'north'], z8a: ['sable'], z8b: ['vauclere'], z8c: ['sephar'], z8d: ['halsing'] };
  window.styleOf = function(p){
    let ids = p.style || byId[p.id];
    if (!ids) { const m = /^(?:zone|site)-(z\d+[a-d]?)/.exec(p.id); if (m) ids = byZone[m[1]]; }
    if (!ids) ids = byRegion[p.region] || [];
    return ids.map(i => window.STYLES[i]).filter(Boolean);
  };
})();
