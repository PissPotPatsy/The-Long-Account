# Area sheets

One sheet for each place: what a company sees, hears and smells there, what it can use, what it can find and how
hard that is, who stands where and when, and what hunts and when. The game reads the JSON. The `.md` beside it is
the same thing to read.

**All of this is new work, not yet ruled on.** Each sheet starts from the place's accepted lines in the floor plans
and the atlas, and adds nothing to who is there: where an accepted place says "Nobody", nobody has been moved in.
Where a sheet would have had to invent a fact the lore does not give, it says the fact is not written.

## Files

| File | What |
|---|---|
| `<zone>.src.txt` | The source: one line a place, fields split by `~`. Edit this |
| `<zone>.json` | Built by `node tools/gen_areas.js <zone>`. Do not edit |
| `<zone>-rooms.src.txt`, `.json`, `.md` | The numbered rooms of the zone's own plans, built by `node tools/gen_areas.js <zone> rooms`. A line `plan n = z3-7` means the room is the same place as that one on the zone sheet |
| `<zone>.md` | Built with it, to read |

## When a sheet is set

A sheet shows its place as the atlas gives it: the winter of S.30, once the Watchhouse is retaken (chapter 3 on).
Where a person or a thing is there only for part of that winter, the sheet says when ("until chapter 5", "in the
winter until the longest night"). What is different by the thaw is in each zone's area book, under "after the
Seal". See the plan's decisions L1 to L9.

## A sheet

| Field | Meaning |
|---|---|
| `id`, `zone`, `n`, `name`, `kind`, `cell` | From the zone table: the place's number, name, kind and cell on the zone's grid |
| `light` | What the light is, and how it changes through the day |
| `sound`, `smell` | What is heard and smelt. "as the zone" means the zone's own, below |
| `use` | Things a company can use, each "the thing: what it does". A number in brackets is a test's difficulty |
| `finds` | `what` can be found, `dc` the difficulty of finding it (10 easy, 15 moderate, 20 hard), `how`, and a `note` |
| `who` | `who` stands `where`, `when`. Only people the lore already puts here |
| `hunts` | `what` hunts here and `when`, with a `note` on how it behaves where the bestiary gives one |

Times: `dawn`, `day`, `dusk`, `night`, `always`, or a season.

## The zone's own light, sound and smell

**Z3, the Watchhouse and the Causeway.** A grey day under a dim red sun at noon; fog off the fen at dawn and dusk; at
night no light but what a company carries, and the red of the underburn in the east. Wind in the reeds, water
against the Causeway's bank, herons. Peat smoke, wet reed and marsh.

**Z4, the Blackfen.** Grey reeds to the horizon and flat water throwing back a grey sky; fog at dawn and dusk; the
Candle of Saint Orra's Steps in the west every night, and Garran's Lantern in Dunmere's gate. Reed, water, herons,
a mill wheel near Merewick. Marsh, wet reed, peat smoke where anyone lives.

**Z4b, the Drowned Measures.** A basin of flat water with straight lines in it: wall-tops, hedge-tops, banks. At
low water the old fields show through the surface in ruled rectangles. Fog at dawn. Water on stone, reed, voices
carrying over water from the bank houses. Marsh, eel, wood smoke on the banks.

**Z2, the Bell Road country.** Grey hills and a pale road in long switchbacks between drystone walls; a chapel
tower every eight miles; the red sun at noon and early dark. Wind over walls, sheep where there are any, a bell only
where one still hangs. Wet stone, heather, lime near the kiln, birch smoke near a hearth.

**Z1, the highland edge and the ledge.** Frost and hoarfrost on the high rock; the coal sun over the Slagcrown to
the west; warm ground that is green in midwinter and steams. Wind over the scarp, a lark where the air is good,
silence where it is not. Cold stone, warm turf, hot slag dust under the rim.

**Z7, the Citadels and the north.** The rim of the black scarp and its broken track: grey spoil cones and iron
winding-towers against the sky, roofless terraces, a fortress with no light in it. North of the scarp foot the
Scald: red vents to the horizon at night, black glass, hollows of still air; and at its end steam on green moss a
stride from a wall of blue ice. Wind on iron, Greystair's hammers for miles, the Bell-Spire humming; on the Scald,
nothing. Slag dust, rust and cold stone on the rim; brimstone on the Scald; wet moss at the Edge.

**Z5, the Salt Trace and the Downs.** Chalk and turf: open green downs, white where the turf has slipped; whitened
hold walls on rises, each watch tower in sight of the next; the White Horse on the highest down. Wind over open
down, a toll chain, voices at a gate. Wet chalk and wet turf; straw and smoke near a hold.

**Z6, Wexhaven and the Burned Quay.** A chalk hill town above a burned harbour: houses with every chimney broken
open, a long stair down through black streets, black warehouse ribs on a black shelf of quay, and an inlet of
masts standing out of grey water at every angle; the dead light-tower's glass catching the dusk. Wind in broken
chimneys, water in drowned hulls, stone still coming down in the lower city. Old soot above, char and salt below.

**Z8a, Port Sable and the Sable Shore.** A walled port in terraces with white counting-houses on its crown and the
Limewalks smoking below; black rocks in a grey sea, white with birds and lime, ringed with sealed hulks; a coast
road past lime-sheds, salt-cod racks and boundary stones. The sea, the chain at dusk, the Exchange's opening bell,
dead-carts at dawn. Lime everywhere; pitch and sawn oak at Pennick; bread at Wendlemouth in harvest.

**Z8b, Saint-Aumere and the Wendle.** A river valley of wine terraces brown with thin rye, dead vines and idle
presses; a royal city on its hill above the river with the palace at the top; cloth halls and guarded granaries
along the water. The river, wind on the terraces, a crowd at a granary gate. Rye where there was must.

**Z8c, Sephar and the Garden of Hours.** A brown river a mile wide between two green strips, and sand beyond;
whitewashed mud-brick under a red sun; stepped temples with smoked-glass sighting-houses on their roofs and bronze
sun-discs on posts; canals lying low, locks dry, mud cracked. Still at noon, with the people indoors. Canal mud,
stinking where the flood has failed; dust.

**Z8d, Halsing and the White Deeps.** A mountain valley under the grey Saltbacks, white quarry scars on the slopes;
stone and salt-block houses, six hundred years of winding gear, and a column of steam from the Company's pumping
house. The pumps, carts on the valley road; below ground, nothing, because salt mines never held rats, bats or
beetles. Salt, steam and smoke.

**Z8e to Z8i, five ports of the Sable Shore.** Each is one close map behind its harbour chain. Gannet Quay: a hook
of wall under a cliff white with birds, nets on every wall; birds and the sea; salt cod. Kestle Head: a walled
garrison port, a light-tower at the point and a forge hall lost in its own smoke; hammers and drill; smoke and hot
iron. Corvane: black try-sheds with fire under the pots and every window lit at night; boiling oil. Lisk: ranked
grey salt-pans and smoking kilns, everything white but the counting-house; silence among the Greys; lime and brine.
Marlstow: tall houses with their backs to a lower town given up behind a wall with no gate, teal in its windows at
night; still air below, lime on the wall.

**Z8j to Z8n, three more ports and the Skerries.** Saltinge: brown tide channels, ranked pans and rakers on stilts
crossing the flats like herons; the tide; mud and brine. Brineholt: reaver ships stern-to under a keep on its rock,
a steep street of lit taverns; salt, tar and old soot in the stove market. Seaverne: a half-chain that does not
close, strangely painted hulls, booths and red brick; a market's noise. A Skerry: a stone harbour behind its boom,
pots over fire, a beacon on the height; oil smoke that carries a mile. The Sunk Stair: bare rock white with birds,
a cave mouth at the lowest spring tides, ledges going down into green water.

**Z9, the Wrack Shore and Gull's Throat.** Cliffs two hundred feet above the sea, streaked white with birds and
grey with ash; iron fire-baskets on the headlands, a line of red points at night; stone huts roofed with hull
planking; a cave stacked with wrecks to its roof. Wind and the sea. Salt, wet timber, lamp oil.

**Z12, the Marrow Passes.** A paved road in switchbacks under cliffs, fallen carts in every ditch; two walls across
the way, held without a sound; cairns marking the trail round; from the Saddle, Orlen below one side and the Weald
below the other. Wind, and stones coming down a face with no wind. Cold stone, rust, pitch from the sealed barrels.

**Z13, the Weald.** A dead third of grey barkless trunks with nothing under them, where footsteps carry a mile;
then a hard line, and living forest: clearings, palisaded steadings, carved name-posts, smoking clamps and kilns;
at the far side, posts and grass. Silence in the dead wood, wind in leaves beyond it. Dry wood; pitch and charcoal
smoke; leaf-mould.

**Z14, the Hoar and the Bald Hills.** Ice and tundra with no road in it: frozen lakes, lines of small cairns, hide
tents round the bones of herds, and low bare hills where no snow lies. Wind. Cold; hide and smoke at a camp.

**Z10, the Hanging Tarns.** Seven pools stepping up a valley, a lip of rock between each, roofs under glass in the
lowest. Water over the lips; wind. Cold stone; smoked fish at the hermit's hut.

**Z11, the Kettle.** Snow ending in a line you can stand astride; green humps of fallen huts; a stone bowl of
steaming water; bare cracked ground that shimmers. Water, and otherwise nothing. Steam and warm ground.

## Done, and not done

| Zone | Places on the zone sheet | Rooms of its own plans |
|---|---|---|
| Z3 | 67 of 67 | 103 of 103, in 16 plans (three small sites added at the twenty-fourth sitting): `z3-rooms.json` (20 of them are the same place as one on the zone sheet and point to it). Low Harrow's and the Burning Bank's rooms lie beyond the zone's edge and are done here with their plans |
| Z4 | 79 of 79 | 94 of 94, in 20 plans (the lost towns' index sheet and the Nailhouse added at the twenty-fourth sitting): `z4-rooms.json` (11 point to the zone sheet). The Corpseway's and Low Harrow's rooms are in `z3-rooms.json` with their plans. The Lower Ossuary of Saint Orra's Steps is kept shut: its sheet says only what the plan says |
| Z4b | 57 of 57 | 60 of 60, in 17 plans (the basin's index sheet added at the twenty-fourth sitting): `z4b-rooms.json` (15 point to the zone sheet) |
| Z2 | 80 of 80 | 133 of 133, in 27 plans: `z2-rooms.json` (21 point to the zone sheet). Halwen House's room nobody claims is kept shut |
| Z1 | 67 of 67 | 73 of 73, in 16 plans: `z1-rooms.json` (23 point to the zone sheet). Kell Tor's inside is set down from the approved design (O35, fifteen rooms added at the thirty-seventh sitting); what is behind its three walls is kept shut |
| Z7 | 81 of 81 | 132 of 132, in 25 plans: `z7-rooms.json` (11 point to the zone sheet). `vault-edge` has no sheets, by rule; the walled galleries are kept shut |
| Z5 | 48 of 48 | 66 of 66, in 14 plans: `z5-rooms.json` (4 point to the zone sheet). The Salt Trace's fen stretch is here, because Z5's sheet points to it |
| Z6 | 50 of 50 | 44 of 44, in 10 plans: `z6-rooms.json` (12 point to the zone sheet). The typical grange-hold plan is here, because Z6's sheet points to it |
| Z8a | 43 of 43 | 43 of 43, in 11 plans (the Slate Sea added at the twenty-fourth sitting): `z8a-rooms.json` (9 point to the zone sheet). The Bloom Quarter is not entered |
| Z8b | 33 of 33 | 34 of 34, in 10 plans: `z8b-rooms.json` (4 point to the zone sheet). The treasury vaults are not seen |
| Z8c | 37 of 37 | 31 of 31, in 10 plans: `z8c-rooms.json` (3 point to the zone sheet). The oldest temple's walled passage is not opened |
| Z8d | 32 of 32 | 34 of 34, in 10 plans: `z8d-rooms.json` (4 point to the zone sheet). No creature is placed below ground; the Wall's sheet adds no event |
| Z8e Gannet Quay | 9 of 9 | 5 of 5, in 1 plan (2 point to the zone sheet) |
| Z8f Kestle Head | 9 of 9 | 5 of 5, in 1 plan (1 points to the zone sheet) |
| Z8g Corvane | 9 of 9 | 5 of 5, in 1 plan (2 point to the zone sheet) |
| Z8h Lisk | 9 of 9 | 5 of 5, in 1 plan (1 points to the zone sheet) |
| Z8i Marlstow | 9 of 9 | 5 of 5, in 1 plan (2 point to the zone sheet). The lower town is given up; its sheet says so |
| Z8j Saltinge | 9 of 9 | 5 of 5, in 1 plan (3 point to the zone sheet) |
| Z8k Brineholt | 9 of 9 | 5 of 5, in 1 plan (2 point to the zone sheet) |
| Z8l Seaverne | 9 of 9 | 5 of 5, in 1 plan (2 point to the zone sheet) |
| Z8m A Skerry and its try-works | 7 of 7 | 5 of 5, in 1 plan, `skerries`, shared with Z8n (2 point to the zone sheet) |
| Z8n The Sunk Stair | 5 of 5 | its two rooms are in `z8m-rooms.json`; where the ledges go is not written |
| Z9 | 36 of 36 | 27 of 27, in 7 plans: `z9-rooms.json` (7 point to the zone sheet). What the coves do not show stays unshown |
| Z12 | 39 of 39 | 26 of 26, in 9 plans (the Long Marrow's index sheet added at the twenty-fourth sitting): `z12-rooms.json` (4 point to the zone sheet) |
| Z13 | 34 of 34 | 27 of 27, in 8 plans: `z13-rooms.json` (4 point to the zone sheet). The Grass is not drawn; what is left on the Trade Stone's far side is not drawn |
| Z14 | 30 of 30 | 21 of 21, in 7 plans: `z14-rooms.json`. `cold-edge` and `bald-hills` have their sheets in `z7-rooms.json`. The sea ice is not drawn |
| Z10 | 7 of 7 | 6 of 6, in 1 plan (4 point to the zone sheet) |
| Z11 | 6 of 6 | 5 of 5, in 1 plan (all point to the zone sheet) |

**All 28 zones are done: 911 zone places and 1,004 rooms in 228 plans.** The one plan without sheets is `vault-edge`,
by rule. 911 + 1,004 + its 2 entries = the 1,917 key entries of the floor plans page.
