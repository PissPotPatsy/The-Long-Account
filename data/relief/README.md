# The lie of the land

New (2026-12-14), at the owner's ask: "look at the entire map and every place in that map and come up with an elevation for everything ... hills, cliffs, rivers, lakes". Not ruled on.

Every zone's ground, its water and the height of every one of its places. The design is `tools/relief_spec.js` (each form with its reason); `tools/gen_relief.js` computes these pages and `data/relief/<zone>.json` with `game/js/relief.js`, which the game can call for any point: `RELIEF.compile(zone).height(x, y)` and `.water(x, y)`. The pictures are made by `tools/relief_pictures.py` (with `tools/relief_view.c` for the views) and `tools/relief_profile.js` and `.py` for the walk south, and are kept in `docs/relief/`: a shaded relief map and a view from the south-west for every zone, and `walk-south.png`. All of them, with every place's height, are on one page: https://claude.ai/artifact/W5cKSnggPfc2wZFypzzu3X

**Heights** are metres above the sea as the game draws them. Each zone is squeezed (`lore/atlas/10-zones.md`), so heights are set to look right at the zone's own scale, not copied from true miles. Where the lore gives a height it is kept (the Wrack Shore's cliffs, two hundred feet). Where it gives none, the height is new and says so.

**Water** is the sea (0 m), the fen's standing water (1.6 m), the Drowned Measures' basin (72.4 m), every river's surface (never rising on its way down) and every lake's level (the lowest point of the ground round it, unless a dam sets it).

## The zones

| Zone | Lowest | Highest | Water | The land |
|---|---|---|---|---|
| Z1 · The highland edge and the ledge | 147.5 m | 314 m | 0% | Uplands under the scarp, falling south from the scree at the scarp's foot (about 300 m) and the ledge (about 280 m) to Coldbarrow (150 m): warm slopes, hollows where the air lies still, two becks in their valleys, the high ground east toward Kell Tor. |
| Z2 · The Bell Road country | 5.4 m | 201 m | 2% | The Bell Road country, falling 134 m from Coldbarrow to the fen: the road on the east side of a long valley, the warm gorge at the Bent Span, the shale slope over the Roofed Mile, Rook's Stair's bite out of its hill, Hollowmere in its dam, moors west and east. |
| Z3 · The Watchhouse and the Causeway | -0.9 m | 16 m | 16% | The fen's north edge: firm ground north of the Causeway rising to the Bell Road's foot (16 m); south of it the fen a man's height over its water, with the Causeway a bank across it, holms, delphs and drowned inns; the burning peat moss east. |
| Z4 · The Blackfen: the drowned middle, west and south | -1 m | 23.7 m | 29% | The Blackfen: the drowned middle under its water, holms, meres and reed; Saint Orra's rock standing out of it; the ground rising south to Dunmere's island, Crake Ford's rise and Tavin's road at about 12 m. |
| Z4b · The Drowned Measures | 70.2 m | 96.2 m | 32% | The Drowned Measures: a basin twenty miles across, its ruled fields under shallow water at 72.4 m, Milebank and the Long Cut across it, a rim of low hills, the quarry approach from Rook's Stair high in the west. |
| Z5 · The Salt Trace and the Downs | 6.8 m | 128.5 m | 0% | The Downs: smooth chalk rising from the fen's southern reach (9 m) to the highest down (about 128 m), its east face the White Horse's scarp; dry coombes running east across the Trace; dew-ponds on the tops; Whitlow Grange at 73 m. |
| Z6 · Wexhaven and the Burned Quay | -16.7 m | 95.8 m | 23% | Wexhaven: the Trace coming in at 64 m, the gutted upper town on its bluff (about 44 m), the Long Steps down to the burned lower city and the quay at the head of the inlet, which runs south between low shores to the sea; the Breakwater out into the sea east of it, the salt-pans east, the Watching Hill and the Seamark west. |
| Z7 · The Citadels and the north | 209.6 m | 471.4 m | 0% | The rim of the scarp at about 400 to 470 m with its five Citadels, its south face a cliff of about 130 m over the scree at its foot (290 m); behind it a steep back to the Scarp Foot (about 310 m) and the Scald running north to the Cold Edge (about 250 m), which drops about 35 m to the Hoar. |
| Z8a · Port Sable and the Sable Shore | -22.5 m | 77.3 m | 34% | Port Sable: the walled terraces climbing from the quays (2.6 m) to the crown (about 56 m), the harbour between its chain towers, the Lazaret Rocks out at sea, the Wendle coming down to Wendlemouth, lime country rolling south. |
| Z8b · Saint-Aumere and the Wendle | 5.2 m | 122.6 m | 3% | Saint-Aumere on its hill (the palace at about 100 m) above the river (12 to 22 m), the valley round it terraced for vines, rye in them now; a mill stream from the north-east. |
| Z8c · Sephar and the Garden of Hours | -10.4 m | 36.7 m | 10% | Sephar: the great river flowing north to the sea through a flood plain at 4 to 10 m, the temples on their mounds, canals full, low or dry; bluffs east and west up to the desert at 22 to 36 m, dunes on it. |
| Z8d · Halsing and the White Deeps | 549 m | 978.1 m | 0% | Halsing in its high valley in the Saltbacks: the valley floor rising east from about 560 to 716 m, the town at about 645 m and the Old Pit-heads at about 675 m, mountains to nearly 980 m both sides, white salt faces, the Crown Hole. |
| Z8e · Gannet Quay | -11.3 m | 82.6 m | 19% | Gannet Quay: a harbour under 60 m cliffs, the egging ladders up them, the night quay on a ledge round the headland. |
| Z8f · Kestle Head | -11.3 m | 46 m | 19% | Kestle Head: a garrison port climbing from its quay to the light-tower's head at 46 m. |
| Z8g · Corvane | -8.4 m | 20.2 m | 18% | Corvane: a low oil port, its try-yards and rendering pits on the flats behind the barrel quay. |
| Z8h · Lisk | -6.4 m | 18.1 m | 19% | Lisk: salt-pans on the shore, the counting-house on the only rise, the kilns and the Limewalks behind. |
| Z8i · Marlstow | -12.1 m | 37 m | 18% | Marlstow: the given-up lower town under a low cliff, the wall with no gate across the slope, the upper town at 28 m. |
| Z8j · Saltinge | -3.8 m | 7.5 m | 24% | Saltinge: tide flats and channels, the pans, the town on its gravel bank at 4 to 6 m. |
| Z8k · Brineholt | -10 m | 35.6 m | 18% | Brineholt: the reavers' quay, Plate Street up the slope, the castle on its rock at about 34 m. |
| Z8l · Seaverne | -9 m | 21.8 m | 20% | Seaverne: the half-chain and the passage market on the shore, the old fishing harbour cut in to the east, the brick quarter and the Compact house up the slope. |
| Z8m · A Skerry and its try-works | -20.9 m | 37.2 m | 54% | A Skerry: a small island of rock, the harbour and its boom on the south, the beacon on the highest point at about 35 m. |
| Z8n · The Sunk Stair | -25.5 m | 19 m | 77% | The Sunk Stair: a bare rock about 17 m high, white with birds, the cave mouth at the water, ledges going down into green water on the north. |
| Z9 · The Wrack Shore and Gull's Throat | -44.7 m | 73.8 m | 30% | The Wrack Shore: cliffs about 60 m high over the sea west, the wreckers' cove cut down to its beach, a bay of white-streaked cliffs south with Gull's Throat at its foot; the track from the fen coming in at 44 m. |
| Z10 · The Hanging Tarns | 134.6 m | 347.4 m | 4% | The Hanging Tarns: a valley climbing north from its mouth at 140 m to crags at 330 m, seven tarns one above another in its floor, the broken dam below the lowest. |
| Z11 · The Kettle | 678.8 m | 862.8 m | 2% | The Kettle: a steaming green bowl at about 680 m, its rim 100 m higher where the snow lies, the vent at its north end. |
| Z12 · The Marrow Passes | 427.2 m | 912.7 m | 1% | The Marrow Passes: the carting road from the Lower Gate (about 490 m) up the Climb under its cliffs to the Saddle (about 780 m), down the Weald Steps to 520 m; mountains to 900 m on every side. |
| Z13 · The Weald | 328.8 m | 542.1 m | 1% | The Weald: the Weald Steps dropping 120 m from the Marrow to the Standing Dead, then forest rolling east from about 400 to 330 m in long ridges, two streams, the Moot-ground and the edge posts on the Grass. |
| Z14 · The Hoar and the Bald Hills | 139.9 m | 220.3 m | 10% | The Hoar: tundra falling gently north from the Cold Edge's foot (215 m) to about 150 m, the Bald Hills' rings on their tops, frozen lakes. |

## Where walked zones meet

The seams the atlas walks (`lore/atlas/10-zones.md`, "How the zones join") stand at one height on both sides.

| Seam | One side | The other |
|---|---|---|
| Coldbarrow to the Bell Road | Z1 31, 150 m | Z2 1, 150 m |
| The Bell Road's foot | Z2 45, 16 m | Z3 1, 16 m |
| The Corpseway | Z3 21, 2.6 m | Z4 1, 2.6 m |
| The dry ways | Z3 28, 2.6 m | Z4 37, 2.6 m |
| The last climb | Z1 11, 286 m | Z7 15, 286 m |
| The Marrow road | Z7 29, 430 m | Z12 1, 430 m |
| The Weald Steps | Z12 19, 520 m | Z13 1, 520 m |
| The Cold Edge | Z7 43, 215 m | Z14 1, 215 m |

## Z1 · The highland edge and the ledge

Uplands under the scarp, falling south from the scree at the scarp's foot (about 300 m) and the ledge (about 280 m) to Coldbarrow (150 m): warm slopes, hollows where the air lies still, two becks in their valleys, the high ground east toward Kell Tor.

Lowest 147.5 m, highest 314 m; 0% of the zone is under water.

**The land, form by form**

- **the ledge** (hill): The ledge: a shelf under the scarp (atlas; Phase 1).
- **the ledge's drop** (cliff): The ledge faces out over the drop; its way down is the ramp (atlas; Phase 1).
- **the scree** (cliff): The upper slope: steep scree to the scarp's foot (atlas).
- **the east hollow** (hill): The Bloom drifts lie in the east hollow (zone sheet), where the air is still.
- **the west hollows** (hill): The Bloom drifts, the west hollows (zone sheet).
- **a lesser hollow** (hill): New: a second hollow of the west drifts.
- **the Slag Fall** (hill): The Slag Fall: the Slagcrown's slag tipped down the slope (zone sheet).
- **the vent line** (ridge): The vent line: a low warm rib (zone sheet; its shape is new).
- **the Boiling Stone** (hill): The Boiling Stone, a knoll of warm rock (zone sheet).
- **the warm beck** (river): New: a beck off the warm slopes, west of the upper road, down to Coldbarrow.
- **the fold beck** (river): New: the beck through Wilmot's Fold, in a combe.
- **the high ground** (hill): Quarry-trolls on the high ground (zone sheet).
- **the east ridge** (ridge): Kell Tor's crag shows over the ridge (zone sheet, place 55).
- **the Kell Tor view** (hill): The view of Kell Tor's black tarn: a top (zone sheet).
- **the tenth tower's rise** (hill): Each tower stands above the road on its rise (the carrying line).
- **the troll crags** (hill): Quarry-troll ground: crags (zone sheet).
- **the rock step** (ridge): New: the Dropping Place is a rock step the road drops over.
- **the Dropping Place** (cliff): New: the step's face, where loads are dropped and goblins pick them over (zone sheet).
- **Coldbarrow's spur** (hill): New: Coldbarrow sits on a low spur at the zone's foot.
- **the Charter moor** (hill): New: the open moor the Charter Stones stand on.
- **the tower's knoll** (hill): The Tower That Never Rang, on a knoll (new).
- **the den's hollow** (hill): The Downhill Den, dug into a bank (zone sheet).
- **a sheep's hollow** (hill): Bones of a sheep that sat down in a hollow (zone sheet).

**Running water**

- **the warm beck**: 1285 m, its surface from 260.6 m to 148 m.
- **the fold beck**: 908 m, its surface from 240.7 m to 155.9 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The ledge (la_ledge) | 279.2 m | the ledge; 140 m of level ground |
| 2 | Marget Sayle's bothy (la_bothy) | 279.2 m | the ledge; 140 m of level ground |
| 3 | The ramp foot: the ledge's way down | 243.2 m | the ledge's drop; 18 m of level ground |
| 4 | Marget's peat bank | 238.1 m | the zone's ground; 32 m of level ground |
| 5 | The Greystair fork | 231.6 m | the zone's ground; 52 m of level ground |
| 6 | The Bloom drifts, the east hollow | 227.2 m | the east hollow; 52 m of level ground |
| 7 | The flower ground | 264.5 m | the warm beck; 52 m of level ground |
| 8 | The Warm Skeps | 255.3 m | the warm beck; 32 m of level ground |
| 9 | The Boiling Stone | 253.8 m | the Boiling Stone; 32 m of level ground |
| 10 | The Slag Fall | 294.1 m | the Slag Fall; 32 m of level ground |
| 11 | The last climb: to the Slagcrown (Z7) | 286 m | the scree; 18 m of level ground |
| 12 | The upper slope: to the Slagcrown's lower gate | 281.6 m | the zone's ground; 18 m of level ground |
| 13 | The Bloom drifts, the west hollows | 250.3 m | the west hollows; 52 m of level ground |
| 14 | The vent line | 251.5 m | the vent line; 52 m of level ground |
| 15 | Walking blooms among the flowers | 233.7 m | the zone's ground |
| 16 | The lower slope: the ogre | 229.6 m | the warm beck |
| 17 | A miner's dead in the drifts, with a brass tag | 223.1 m | the warm beck; 10 m of level ground |
| 18 | The Warm Shieling | 219.5 m | the zone's ground; 32 m of level ground |
| 19 | The edge of the venting slopes | 210.1 m | the zone's ground; 52 m of level ground |
| 20 | The crown seen whole from the road | 222.7 m | the zone's ground |
| 21 | Ork packs coming down in silence | 212.4 m | the zone's ground |
| 22 | The Listeners' Cairn | 207.3 m | the zone's ground; 32 m of level ground |
| 23 | The Hewers' Cross | 201.4 m | the zone's ground; 52 m of level ground |
| 24 | The tenth tower of the carrying line | 205.1 m | the tenth tower's rise; 52 m of level ground |
| 25 | The Downhill Den | 211 m | the den's hollow; 32 m of level ground |
| 26 | Quarry-troll ground | 230.2 m | the troll crags |
| 27 | The Dropping Place | 188 m | the rock step; 32 m of level ground |
| 28 | The Ponies' Shelf | 184.2 m | the zone's ground; 32 m of level ground |
| 29 | A cairn with a cache under it | 168 m | the warm beck; 10 m of level ground |
| 30 | Coldbarrow, its north gate (SOUTH painted inside) | 150.4 m | the warm beck; 140 m of level ground |
| 31 | Coldbarrow's south road: on into Z2 | 150 m | the warm beck; 18 m of level ground |
| 32 | Greystair's bloomery glow over the spur | 252.6 m | the high ground |
| 33 | A Company carrier dead with his heat-stones | 276.3 m | the high ground; 10 m of level ground |
| 34 | Ork packs on the Greystair road | 266.6 m | the zone's ground |
| 35 | Greystair's lower gate (Z7) | 268.2 m | the zone's ground; 18 m of level ground |
| 36 | The Iron Stair's Foot (Z7) | 272.2 m | the zone's ground; 18 m of level ground |
| 37 | Quarry-troll on the high ground | 284.9 m | the high ground |
| 38 | The view of Kell Tor's black tarn | 262.6 m | the high ground |
| 39 | Wilmot's Fold | 229.5 m | the fold beck; 32 m of level ground |
| 40 | A dead pony still in its pack-straps | 172 m | the warm beck; 10 m of level ground |
| 41 | A hewer's spare boots set side by side on a wall | 181.2 m | the warm beck; 10 m of level ground |
| 42 | Goblins picking the Dropping Place over | 192.7 m | the rock step |
| 43 | Coldbarrow's roofs seen far below | 194.1 m | the zone's ground |
| 44 | Steam from a crack in the turf | 230.6 m | the zone's ground; 10 m of level ground |
| 45 | Slag lumps still warm to the hand | 269 m | the zone's ground; 10 m of level ground |
| 46 | A fallen stretch of field wall | 239.4 m | the zone's ground; 10 m of level ground |
| 47 | Troll dung and a split boulder | 271.4 m | the high ground; 10 m of level ground |
| 48 | Greystair's terraces seen stepping down the face | 270.7 m | the zone's ground |
| 49 | Frost stopping in a line where the warm ground starts | 213.9 m | the warm beck |
| 50 | An ogre's half-eaten kill | 230.1 m | the warm beck; 10 m of level ground |
| 51 | A goblin's cache of bright scraps under a stone | 266 m | the zone's ground; 10 m of level ground |
| 52 | Bones of a sheep that sat down in a hollow | 224.8 m | a sheep's hollow; 10 m of level ground |
| 53 | An ork's dropped cleaver | 207.8 m | the zone's ground; 10 m of level ground |
| 54 | Salt-licked stones on the den's spoil | 224.7 m | the troll crags; 10 m of level ground |
| 55 | Kell Tor's crag shows over the ridge | 260.3 m | the east ridge |
| 56 | The Iron Stair's black zigzag climbing into cloud | 268.4 m | the zone's ground; 10 m of level ground |
| 57 | A cairn with a cache under it | 195.7 m | the zone's ground; 10 m of level ground |
| 58 | A dead carrier with his frame still on | 198.9 m | the Charter moor; 10 m of level ground |
| 59 | The Charter Stones | 200.8 m | the Charter moor; 32 m of level ground |
| 60 | The scarp seen end to end | 202.4 m | the zone's ground |
| 61 | The Tower That Never Rang | 195 m | the tower's knoll; 32 m of level ground |
| 62 | Pleatbacks on the Slag Fall | 285.3 m | the Slag Fall |
| 63 | Vent-adders knotted in a warm crack | 248.6 m | the vent line |
| 64 | A sinkbreath in a dry ditch | 225.7 m | the fold beck |
| 65 | Slabfleece on the switchbacks | 197.9 m | the Dropping Place |
| 66 | Marrowkites over the Iron Stair's foot | 272.7 m | the zone's ground |
| 67 | The Charter's Heirs at the fallen post | 198.4 m | the Charter moor |

## Z2 · The Bell Road country

The Bell Road country, falling 134 m from Coldbarrow to the fen: the road on the east side of a long valley, the warm gorge at the Bent Span, the shale slope over the Roofed Mile, Rook's Stair's bite out of its hill, Hollowmere in its dam, moors west and east.

Lowest 5.4 m, highest 201 m; 2% of the zone is under water.

**The land, form by form**

- **the valley water** (river): New: the valley the Bell Road follows down. The lore names no river; the road keeps the valley's east side.
- **the warm gorge** (river): The Bent Span and its warm gorge: walls green with moss and fern, steam off the water (atlas).
- **the shale slope** (ridge): The Roofed Mile runs under a shale slope; the sheep-track detour goes over it (atlas).
- **the Lime Fall** (hill): The Lime Fall (zone sheet): a fan of fallen ground.
- **Rook's hill** (hill): "A vast grey bite out of the hill" (atlas): the hill Rook's Stair is cut into.
- **Rook's Stair** (pit): Terraces stepping down into a mist that lies in its bottom (atlas).
- **the dam's water** (river): The water Hollowmere Dam holds, and below it the dry spillway's course (new: its line).
- **Hollowmere** (lake): Hollowmere, behind its dam (atlas). Its level is new.
- **Hollowmere Dam** (bank): Hollowmere Dam's wall (atlas; its crest is new).
- **Halwen's terrace** (hill): Halwen House on its level ground above the road (atlas).
- **the last rise** (hill): The fen seen from the last rise (zone sheet).
- **the chapel moor** (hill): New: the moor the Lambing Chapel stands on.
- **the colliers' moor** (hill): New: the moor of the Colliers' Rings.
- **the drove moor** (hill): New: the Spiral Fold's moor, at the drove road's end.
- **the Low Barrow** (hill): The Low Barrow (zone sheet).

**Running water**

- **the valley water**: 3154 m, its surface from 158.6 m to 2.1 m.
- **the warm gorge**: 360 m, its surface from 154.4 m to 143.7 m.
- **the dam's water**: 1263 m, its surface from 142.4 m to 65.6 m.

**Still water**

- **Hollowmere**: level 128 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | Coldbarrow's south road: from Z1 | 150 m | the valley water; 18 m of level ground |
| 2 | The Bent Span and its warm gorge | 146.5 m | the valley water; 52 m of level ground |
| 3 | Quarry-troll on the high ground | 145 m | the valley water |
| 4 | The eighth tower | 146.7 m | the valley water; 52 m of level ground |
| 5 | The Wether Bield | 140.5 m | the valley water; 32 m of level ground |
| 6 | Ork packs coming south in silence | 138.7 m | the valley water |
| 7 | Saint Vey's Fold | 136.1 m | the valley water; 52 m of level ground |
| 8 | The seventh tower | 134.9 m | the zone's ground; 52 m of level ground |
| 9 | The Lime Fall | 136.6 m | the valley water; 32 m of level ground |
| 10 | The Roofed Mile, the north mouth | 125.8 m | the valley water; 52 m of level ground |
| 11 | The travellers' walls | 118 m | the valley water; 52 m of level ground |
| 12 | The gallery-crawler, in the roof-space | 112.8 m | the valley water |
| 13 | The fifth pier: We do not know his name | 106.3 m | the valley water; 52 m of level ground |
| 14 | The third arch, and the sheep | 103.1 m | the valley water; 52 m of level ground |
| 15 | The Roofed Mile, the south mouth | 101.2 m | the valley water; 52 m of level ground |
| 16 | Greymaw on the detour | 151.2 m | the shale slope |
| 17 | The sixth tower, on the slope above the arches | 143 m | the shale slope; 52 m of level ground |
| 18 | The arches seen from the detour | 122.1 m | the shale slope |
| 19 | The Moth Barn | 95.5 m | the valley water; 32 m of level ground |
| 20 | The Bell-Tender's House: the fifth tower, the quarry junction | 91.5 m | the valley water; 52 m of level ground |
| 21 | The Stone Ruts | 97.5 m | the shale slope; 32 m of level ground |
| 22 | Rook's Stair, the upper gate | 115.7 m | Rook's Stair; 140 m of level ground |
| 23 | The quarry approach on to the Drowned Measures (Z4b) | 140.7 m | the dam's water; 18 m of level ground |
| 24 | A cut block abandoned in the ruts | 167.7 m | Rook's hill; 10 m of level ground |
| 25 | The Carriers' Pit | 88.7 m | the valley water; 32 m of level ground |
| 26 | The fourth tower, its bell broken in the yard | 83.6 m | the valley water; 52 m of level ground |
| 27 | The Split Kiln | 81.4 m | the valley water; 52 m of level ground |
| 28 | A carrier's handcart on the dam track | 88.5 m | the dam's water; 10 m of level ground |
| 29 | Greymaw in the dry spillway | 108.1 m | the dam's water |
| 30 | Hollowmere Dam | 125.9 m | the dam's water; 140 m of level ground |
| 31 | The Last Coach | 72.1 m | the valley water; 32 m of level ground |
| 32 | The third tower | 71.8 m | the valley water; 52 m of level ground |
| 33 | Darnel Cross | 66.6 m | the valley water; 52 m of level ground |
| 34 | Greymaw in the birch on the drove road | 78.1 m | the valley water |
| 35 | A drovers' bield on the drove road | 109.4 m | the drove moor; 10 m of level ground |
| 36 | The Spiral Fold | 129.4 m | the drove moor; 52 m of level ground |
| 37 | The Halwen Stones | 61.7 m | the valley water; 32 m of level ground |
| 38 | The second tower | 60.4 m | the valley water; 52 m of level ground |
| 39 | Greymaw on the lower track | 49.9 m, under 1 m of water | the valley water |
| 40 | The Old Charcoal Lodge and its burning floors | 69.4 m | the valley water; 52 m of level ground |
| 41 | The Last Gardens | 42.3 m | the valley water; 52 m of level ground |
| 42 | Halwen House, the carriage drive | 46.5 m | Halwen's terrace; 140 m of level ground |
| 43 | The fen seen from the last rise | 34.1 m | the valley water |
| 44 | The Bell Road's first milestone | 22 m | the valley water; 10 m of level ground |
| 45 | The foot of the Bell Road: on into Z3 | 16 m | the valley water; 18 m of level ground |
| 46 | A runner's message stone by the road | 41.8 m | the valley water; 10 m of level ground |
| 47 | A pack saddle mended with copper wire, thrown down | 147.2 m | the shale slope; 10 m of level ground |
| 48 | Greymaw where the detour crosses scree | 135.1 m | the shale slope |
| 49 | The lower track's turning into the birch | 50.9 m | the valley water; 10 m of level ground |
| 50 | Spoil heaps of grey quarry waste | 93.8 m | the zone's ground; 10 m of level ground |
| 51 | The gravenback, ranging out of the quarry | 115.7 m | Rook's Stair |
| 52 | Benchwardens' chalk marks on a boulder | 131.8 m | Rook's Stair; 10 m of level ground |
| 53 | The last firm ground before the Measures | 145.9 m | the dam's water; 10 m of level ground |
| 54 | A broken wall of the kiln's fuel road | 82.3 m | the dam's water; 10 m of level ground |
| 55 | The dam's grey wall first seen across the valley | 92.7 m | the dam's water |
| 56 | The weep: water running where none should | 121.9 m | the dam's water; 10 m of level ground |
| 57 | Drovers' marks cut on a gatepost | 74.9 m | the valley water; 10 m of level ground |
| 58 | A stray ewe's fleece on the wire of an old fold | 93.8 m | the valley water; 10 m of level ground |
| 59 | A cairn with a cache under it | 121.3 m | the valley water; 10 m of level ground |
| 60 | A drover dead under his cloak | 148.7 m | the chapel moor; 10 m of level ground |
| 61 | The Lambing Chapel | 176 m | the chapel moor; 32 m of level ground |
| 62 | The Bell Road's towers in a line | 152 m | the valley water |
| 63 | A bench with words cut in it | 165.4 m | the valley water; 10 m of level ground |
| 64 | The Greystair Camp | 171.1 m | the zone's ground; 32 m of level ground |
| 65 | A broken ore cart | 155 m | the valley water; 10 m of level ground |
| 66 | Drovers' marks on a gatepost | 172.5 m | the zone's ground; 10 m of level ground |
| 67 | The Colliers' Rings | 199.5 m | the colliers' moor; 32 m of level ground |
| 68 | A cairn with a lantern in it | 49.6 m | the zone's ground; 10 m of level ground |
| 69 | The Halwen Icehouse | 43.1 m | the zone's ground; 32 m of level ground |
| 70 | A carrier dead at a wall-gap | 97.8 m | the zone's ground; 10 m of level ground |
| 71 | The Leat-House | 81.1 m | the zone's ground; 32 m of level ground |
| 72 | The scarp seen from the moor | 75.2 m | the zone's ground |
| 73 | The Low Barrow | 56.2 m | the Low Barrow; 32 m of level ground |
| 74 | A fallen stretch of field wall | 119.1 m | the zone's ground; 10 m of level ground |
| 75 | The Stray Mark | 122.2 m | the zone's ground; 32 m of level ground |
| 76 | A clapperhang in the seventh tower's bell | 133.3 m | the zone's ground |
| 77 | A fluecowl over Darnel Cross's warm chimney | 63.3 m | the zone's ground |
| 78 | A sinkbreath in the Lambing Chapel's hollow | 173 m | the chapel moor |
| 79 | Slabfleece on the drove road | 103.6 m | the zone's ground |
| 80 | The Dumb Company, their sledge under the sixth tower | 146 m | the shale slope |

## Z3 · The Watchhouse and the Causeway

The fen's north edge: firm ground north of the Causeway rising to the Bell Road's foot (16 m); south of it the fen a man's height over its water, with the Causeway a bank across it, holms, delphs and drowned inns; the burning peat moss east.

Lowest -0.9 m, highest 16 m; 16% of the zone is under water. Standing water at 1.6 m.

**The land, form by form**

- **the Watchhouse's ground** (hill): The Watchhouse stands a little above the fen on its own ground (atlas: the yard about 200 paces).
- **Moss Hythe's ground** (hill): Moss Hythe, on the firm ground north of the Causeway (atlas).
- **Withy Bottom** (hill): Withy Bottom, the Spore Hollow: a bottom where the air lies still (atlas).
- **the Causeway Delph** (pit): The Causeway Delph: a dug pit, water in its bottom (atlas: keep still).
- **the Drowned Graves** (hill): The Drowned Graves: their stones stand in water (atlas).
- **the old spur** (ridge): The band's boat on the old spur, the Drowned Lantern at its end (zone sheet).
- **Wick Hollow** (hill): Saint Ebbe's at Wick Hollow (atlas).
- **the burning moss** (hill): The burning east: a raised peat moss (atlas: the cutters' banks, the fire-wells).
- **the cutters' banks** (grid): The cutters' banks of the burning east: peat cut in straight trenches (zone sheet).
- **a fire-well** (pit): A fire-well: down into the Burning Bank (zone sheet).
- **a fire-well** (pit): Ash-rats round a fire-well (zone sheet).
- **a drowned inn's ground** (hill): The inns along the Causeway, drowned (zone sheet): their ground under the water beside the bank.
- **a drowned inn's ground** (hill): The inns along the Causeway, drowned (zone sheet): their ground under the water beside the bank.
- **a drowned inn's ground** (hill): The inns along the Causeway, drowned (zone sheet): their ground under the water beside the bank.
- **the Eel Weir's water** (hill): The Eel Weir, across the water (zone sheet).
- **the Sunk Farm** (hill): The Sunk Farm: its ground sunk (zone sheet).
- **the Causeway Pit** (pit): The Causeway Pit, where the Causeway's stone was dug (zone sheet).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The foot of the Bell Road: from Z2 | 16 m | the zone's ground; 18 m of level ground |
| 2 | The Watchhouse's smoke first seen | 12.6 m | the zone's ground |
| 3 | A Watch signal cairn, cold, a cache under it | 10.1 m | the zone's ground; 10 m of level ground |
| 4 | The Moss Hythe turning, a peat sledge on its side | 8.4 m | the zone's ground; 10 m of level ground |
| 5 | A peat stack nobody burns | 9.2 m | the zone's ground; 10 m of level ground |
| 6 | Moss Hythe | 11.4 m | Moss Hythe's ground; 52 m of level ground |
| 7 | The gallows stump and the hard standing | 7.7 m | the Watchhouse's ground; 52 m of level ground |
| 8 | The Long Stable: the ogre | 7.8 m | the zone's ground; 52 m of level ground |
| 9 | The Causeway Delph: keep still | 3.4 m | the Causeway Delph |
| 10 | The Outside Fire | 7.9 m | the Watchhouse's ground; 52 m of level ground |
| 11 | The Wayfarer's Watchhouse | 7.9 m | the Watchhouse's ground; 140 m of level ground |
| 12 | The Roofed Gallery | 5.6 m | the Watchhouse's ground; 52 m of level ground |
| 13 | Withy Bottom (the Spore Hollow) | 2.7 m | Withy Bottom; 52 m of level ground |
| 14 | The Naming Stone | 6.2 m | the Watchhouse's ground; 52 m of level ground |
| 15 | The Drowned Graves | 2.6 m | the Drowned Graves |
| 16 | The drove's walled track and a hurdle gate | 5 m | Withy Bottom; 10 m of level ground |
| 17 | Bellwether Yard | 7.1 m | the zone's ground; 52 m of level ground |
| 18 | The Corpseway's parish end, its stone cross | 4.5 m | the zone's ground; 52 m of level ground |
| 19 | The first pair of benches | 2.6 m | the zone's ground; 10 m of level ground |
| 20 | The second pair, a warning cut in it | 2.6 m | the zone's ground |
| 21 | The Corpseway: on into Z4 | 2.6 m | the zone's ground; 24 m of level ground |
| 22 | The Fen Gate (the East Choke Point) and the plunder pile | 3.5 m | the zone's ground; 52 m of level ground |
| 23 | Edda's way round the ork wall | 2.6 m | the zone's ground; 52 m of level ground |
| 24 | The tower yard and the Causeway tower | 3.4 m | the zone's ground; 140 m of level ground |
| 25 | The Cold Passing | 3.1 m | the zone's ground; 52 m of level ground |
| 26 | Stake-heads in the reeds | 2.6 m | the zone's ground |
| 27 | A junction of the dry ways | 2.6 m | the zone's ground |
| 28 | The dry ways: on into Z4 | 2.6 m | the zone's ground; 24 m of level ground |
| 29 | The Three Swans, drowned | -0.2 m, under 1.8 m of water | a drowned inn's ground |
| 30 | The Leaning Team | 3.3 m | the zone's ground; 52 m of level ground |
| 31 | The Wick Hollow turning | 3.4 m | the zone's ground; 10 m of level ground |
| 32 | A targe on a stake: the way to Saint Ebbe's | 3.4 m | the zone's ground; 10 m of level ground |
| 33 | Saint Ebbe's at Wick Hollow | 2.7 m | Wick Hollow; 52 m of level ground |
| 34 | The Wayfarer's Rest, drowned | -0.5 m, under 2.1 m of water | a drowned inn's ground |
| 35 | The Roll Stone | 3.4 m | the zone's ground; 32 m of level ground |
| 36 | The toll house | 3.4 m | the zone's ground; 52 m of level ground |
| 37 | The Spent Beacon | 3.4 m | the zone's ground; 32 m of level ground |
| 38 | The inn with no name, drowned | -0.9 m, under 2.5 m of water | a drowned inn's ground |
| 39 | Greymaw at a passing place | 3.4 m | the zone's ground |
| 40 | The band's boat on the old spur | 1.1 m, under 1 m of water | the old spur; 10 m of level ground |
| 41 | The Drowned Lantern | 1 m, under 1 m of water | the old spur |
| 42 | The Eel Weir | 0.1 m, under 1.5 m of water | the Eel Weir's water |
| 43 | Gallows herons in the dead trees | 2.9 m | the zone's ground |
| 44 | The Causeway's last marker | 3.5 m | the zone's ground; 10 m of level ground |
| 45 | Brackenreach, the Causeway's end and the old toll post | 3.4 m | the zone's ground; 140 m of level ground |
| 46 | The Salt Trace's mouth: the Chart (C1) | 3.6 m | the zone's ground; 18 m of level ground |
| 47 | Smoke out of the moss | 9.6 m | the burning moss; 10 m of level ground |
| 48 | The cutters' banks of the burning east | 10.1 m | the cutters' banks; 52 m of level ground |
| 49 | A fire-well: down into the Burning Bank | 6.7 m | a fire-well; 18 m of level ground |
| 50 | A bench pair, a name cut fresh | 2.6 m | the zone's ground |
| 51 | The Drowned Lantern's tower seen over the water | 3.4 m | the zone's ground |
| 52 | Greymaw tracks on the hollow's rim | 2.9 m | Wick Hollow; 10 m of level ground |
| 53 | A stake driven by Edda's own hand, its head notched | 2.6 m | the zone's ground; 10 m of level ground |
| 54 | Brackenreach's tannery chimneys behind | 5.7 m | the zone's ground; 10 m of level ground |
| 55 | Ash-rats round a fire-well | 9.7 m | a fire-well |
| 56 | A cairn with a cache under it | 4.8 m | the zone's ground; 10 m of level ground |
| 57 | A dead cutter with his slane | 7.4 m | the zone's ground; 10 m of level ground |
| 58 | The Causeway Pit | 4.3 m | the Causeway Pit; 32 m of level ground |
| 59 | The Causeway seen from the north | 6.6 m | the zone's ground |
| 60 | The Seed Clamp | 8.7 m | the zone's ground; 32 m of level ground |
| 61 | A milestone with words cut in it | 10.1 m | the zone's ground; 10 m of level ground |
| 62 | The Grievance Stones | 10.5 m | the zone's ground; 32 m of level ground |
| 63 | A peat sledge with a broken runner | 8.7 m | the zone's ground; 10 m of level ground |
| 64 | The Sunk Farm | 6.6 m | the Sunk Farm; 32 m of level ground |
| 65 | A sluice-pike under the Eel Weir's boards | 2.3 m | the zone's ground |
| 66 | Wade-oxen holding a bank on the dry ways | 1.2 m, under 0.4 m of water | the zone's ground |
| 67 | A fluecowl in the toll house flue | 2.3 m | the zone's ground |

## Z4 · The Blackfen: the drowned middle, west and south

The Blackfen: the drowned middle under its water, holms, meres and reed; Saint Orra's rock standing out of it; the ground rising south to Dunmere's island, Crake Ford's rise and Tavin's road at about 12 m.

Lowest -1 m, highest 23.7 m; 29% of the zone is under water. Standing water at 1.6 m.

**The land, form by form**

- **Saint Orra's rock** (hill): Saint Orra's Steps: a rock rising out of the fen, the stair, the hospice and the Candle on it (atlas).
- **Heron Holm** (hill): Heron Holm: a holm, firm ground in the water (zone sheet).
- **Low Harrow's streets** (hill): Low Harrow, a mile of roofs over drowned streets (atlas).
- **Low Harrow's embankment** (bank): Low Harrow: the embankment (atlas).
- **Stakeby's islet** (hill): Stakeby and its ring of stakes (atlas; the islet is new).
- **Dunmere's island** (hill): Dunmere, walled on its island above its mere (atlas).
- **the mere** (lake): Dunmere's mere; wade-oxen in it under the walls (zone sheet).
- **Merewick's ground** (hill): Merewick, at the fen's rising edge (atlas).
- **Crake Ford's rise** (hill): Crake Ford's shut doors on the rise (zone sheet).
- **the ford's water** (river): New: the water Saint Leof's ford crosses, from the south-east into the drowned middle. The lore names the ford, its shallows and its ferry path, not the river.
- **the alder carr** (hill): Greymaw in the carr; Alder Fold (atlas): wet alder ground.
- **the Black Oaks** (hill): The Black Oaks: bog oak on a low hump (zone sheet).
- **the Drowned Fair** (hill): The Drowned Fair, under the water (zone sheet).
- **Reedwake's water** (hill): Reedwake: punt-only, its Rows on piles in the water (atlas).

**Running water**

- **the ford's water**: 1508 m, its surface from 1.7 m to 1.6 m.

**Still water**

- **the mere**: level 4.1 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The Corpseway: from the Watchhouse (Z3) | 2.6 m | the zone's ground; 18 m of level ground |
| 2 | A bench pair, names cut close as writing | 2.5 m | the zone's ground; 10 m of level ground |
| 3 | The Weeping Bench | 2.5 m | the zone's ground; 52 m of level ground |
| 4 | The halfway shelter (the bier-house) | 2.4 m | the zone's ground; 52 m of level ground |
| 5 | The Penitents' Lime Cache | 2.4 m | the zone's ground; 32 m of level ground |
| 6 | Greymaw following a stretcher | 2.4 m | the zone's ground |
| 7 | A bench where someone waits for a companion | 2.6 m | the zone's ground; 10 m of level ground |
| 8 | The last mile, on a bank across open water | 2.4 m | the zone's ground; 52 m of level ground |
| 9 | Saint Orra's Steps: the Foot Gate | 2.4 m | the zone's ground; 140 m of level ground |
| 10 | The Withy Beds | 1.2 m, under 0.7 m of water | the zone's ground; 32 m of level ground |
| 11 | Harrow eels in a sunk hull | 1.3 m, under 0.3 m of water | the zone's ground |
| 12 | Reedwake's cut: the leaning post, the empty bell bracket | 0.6 m, under 1 m of water | Reedwake's water |
| 13 | Reedwake: the Rows, the chapel barge, the bread posts | 0.5 m, under 1.1 m of water | Reedwake's water |
| 14 | Harrow eels in the reed channel | 0.6 m, under 1 m of water | the zone's ground |
| 15 | The Eel Traps | 0.6 m, under 1 m of water | the zone's ground; 32 m of level ground |
| 16 | Merewick | 3.2 m | Merewick's ground; 52 m of level ground |
| 17 | A bone needle tied to a reed: the healer's path | 2.4 m | the zone's ground; 10 m of level ground |
| 18 | Hawise Scarth's hut on the meres | 2.4 m | the zone's ground |
| 19 | A turf stack with a claim chalked on it | 2.9 m | the zone's ground; 10 m of level ground |
| 20 | The reed hamlets beyond Merewick (Sib Arden) | 2.5 m | the zone's ground; 52 m of level ground |
| 21 | The Claim Post | 3.5 m | the zone's ground; 32 m of level ground |
| 22 | A Merewick flour cart, its wheel off | 3.2 m | the zone's ground; 10 m of level ground |
| 23 | The Nine Stakes | 3.2 m | the zone's ground; 52 m of level ground |
| 24 | The mill road lookout: Dunmere's spire across the water | 4.8 m | the zone's ground; 10 m of level ground |
| 25 | Greymaw on the mill road | 3.5 m, under 0.6 m of water | the mere |
| 26 | Dunmere: the Lee, the Mere Causeway, the gate | 9.5 m | Dunmere's island; 140 m of level ground |
| 27 | Greymaw out of Dunmere's outer town in frost | 6.4 m | the zone's ground |
| 28 | A stake-marked ford, its stakes leaning | 5.2 m | the zone's ground; 10 m of level ground |
| 29 | A drowned barn on a mound | 4 m | the ford's water; 10 m of level ground |
| 30 | Saint Leof's at Crake Ford | 4.4 m | the ford's water; 52 m of level ground |
| 31 | The ferry path: to the Salt Trace's Downs road (C5) | 5.8 m | the ford's water; 18 m of level ground |
| 32 | A Crown milestone: TAVIN 2 | 9.1 m | the zone's ground; 10 m of level ground |
| 33 | Tavin's road station | 11.6 m | the zone's ground; 52 m of level ground |
| 34 | The road south to the Downs (C4) | 12.6 m | the zone's ground; 18 m of level ground |
| 35 | Greymaw in the carr | 7.5 m | the alder carr |
| 36 | Alder Fold | 7.2 m | the zone's ground; 52 m of level ground |
| 37 | The dry ways: from the Cold Passing (Z3) | 2.6 m | the zone's ground; 18 m of level ground |
| 38 | Heron Holm | 3.8 m | Heron Holm; 32 m of level ground |
| 39 | A junction of the dry ways, stakes in a ring | 2.4 m | the zone's ground |
| 40 | Harrow eels at the drowned lanes | 3.6 m | Low Harrow's embankment |
| 41 | Low Harrow: the embankment | 2.4 m | Low Harrow's streets |
| 42 | A junction of the dry ways | 2.4 m | the zone's ground |
| 43 | Stakeby | 2.9 m | Stakeby's islet; 52 m of level ground |
| 44 | The burial stakes going down | 2.4 m | the zone's ground |
| 45 | The dry ways east: to the Nailhouse (C6) | 2.4 m | the zone's ground |
| 46 | A Gallows heron on the bier-house roof | 2.7 m | the zone's ground; 10 m of level ground |
| 47 | A Reedwake family mark on a drifted post | 0.6 m, under 1 m of water | Reedwake's water |
| 48 | A sunk reed-barge under the channel | 0.6 m, under 1 m of water | the zone's ground |
| 49 | The mill's wheel heard turning | 3.3 m | the zone's ground; 10 m of level ground |
| 50 | Reed plots in strips, a boundary at a bent willow | 4 m | the zone's ground; 10 m of level ground |
| 51 | The Lee's shelters against Dunmere's wall | 6.7 m | the zone's ground; 10 m of level ground |
| 52 | Bloodwicks in the warm shallows of the ford | 4.4 m | the ford's water |
| 53 | Crake Ford's shut doors on the rise | 2.8 m | the ford's water; 10 m of level ground |
| 54 | The ferry path's stakes across the shallows | 2.4 m | the ford's water; 10 m of level ground |
| 55 | Garran's Lantern seen behind in the gate arch | 9.5 m | Dunmere's island |
| 56 | Tavin's well rope, new again | 10.4 m | the alder carr; 10 m of level ground |
| 57 | A pair of boots at a burners' clearing | 8.4 m | the alder carr; 10 m of level ground |
| 58 | Stake-heads notched in the stake-hands' code | 2.4 m | the zone's ground; 10 m of level ground |
| 59 | Harrow eels where the way runs deep | 2.4 m | the zone's ground |
| 60 | Low Harrow's chapel belfry standing out of the water | 2.4 m | Low Harrow's streets |
| 61 | Stakeby's ring of black stake-heads ahead | 2.4 m | the zone's ground |
| 62 | A stake with a rag on it | 0.6 m, under 1 m of water | the zone's ground |
| 63 | A dead punter in the reeds | 0.6 m, under 1 m of water | the zone's ground |
| 64 | The Old Timbers | 0.6 m, under 1 m of water | the zone's ground; 32 m of level ground |
| 65 | Low Harrow's belfry over the water | 0.4 m, under 1.2 m of water | the ford's water; 10 m of level ground |
| 66 | The Drowned Fair | -0.2 m, under 1.8 m of water | the Drowned Fair |
| 67 | A bench pair, names cut close | 5.6 m | the zone's ground; 10 m of level ground |
| 68 | The Black Oaks | 5.4 m | the Black Oaks; 32 m of level ground |
| 69 | A sunk reed-barge | 1.2 m, under 1 m of water | the zone's ground; 10 m of level ground |
| 70 | The Old Corpseway | 0.6 m, under 1 m of water | the zone's ground |
| 71 | A cairn of bog oak with a cache in it | 0.7 m, under 1 m of water | the zone's ground |
| 72 | The Prentice Stakes | 0.6 m, under 1 m of water | the zone's ground |
| 73 | A burial stake going down | 0.7 m, under 1 m of water | the zone's ground; 10 m of level ground |
| 74 | The Fog-Bell | 0.7 m, under 1 m of water | the zone's ground; 32 m of level ground |
| 75 | A sluice-pike at Low Harrow's embankment | -0.3 m, under 1.9 m of water | Low Harrow's streets |
| 76 | Wade-oxen in the mere under Dunmere | 1.5 m, under 2.6 m of water | the mere |
| 77 | A clapperhang in Saint Leof's bell | 4.4 m | the zone's ground |
| 78 | A fluecowl over Dunmere's outer town | 9.4 m | Dunmere's island |
| 79 | The Crooked Line's punts in the reeds | 1.5 m, under 0.1 m of water | the zone's ground |

## Z4b · The Drowned Measures

The Drowned Measures: a basin twenty miles across, its ruled fields under shallow water at 72.4 m, Milebank and the Long Cut across it, a rim of low hills, the quarry approach from Rook's Stair high in the west.

Lowest 70.2 m, highest 96.2 m; 32% of the zone is under water. Standing water at 72.4 m.

**The land, form by form**

- **Milebank** (bank): Milebank, a bank road a mile long (atlas).
- **the Long Cut** (river): The Long Cut, from the Three Mouths to its tail at the river (atlas).
- **the survey hut's hollow** (hill): The drowned survey hut (zone sheet).
- **the Surveyors' Mound** (hill): The Surveyors' Mound (zone sheet).
- **the Dry Table** (hill): The Dry Table stays above the water (atlas).
- **the ruled fields** (grid): The basin's ruled rectangles showing through: field banks under the water (zone sheet).
- **the Rent Stones** (hill): The Rent Stones (zone sheet).
- **the Three Mouths' head** (hill): The Three Mouths and the King's Sluice: a masonry head (atlas).
- **the far bank** (ridge): Far Bank Gate and the Return Shelf (atlas).
- **the Let Farm's ground** (hill): The Let Farm, on dry ground (zone sheet).

**Running water**

- **the Long Cut**: 1078 m, its surface from 72.4 m to 72.4 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The quarry approach: from Rook's Stair (C3) | 91.2 m | the zone's ground; 18 m of level ground |
| 2 | A banded pole: a depth mark with a date | 82.1 m | the zone's ground; 10 m of level ground |
| 3 | The Dry Table | 78.2 m | the Dry Table; 52 m of level ground |
| 4 | The Surveyors' Mound | 78.2 m | the Surveyors' Mound; 32 m of level ground |
| 5 | The Peg Houses and the Crooked Pair | 73.2 m | the ruled fields; 52 m of level ground |
| 6 | The drowned survey hut | 71.2 m, under 1.2 m of water | the survey hut's hollow |
| 7 | Milebank, the north end | 74.2 m | Milebank |
| 8 | The Eel Garths | 74.2 m | Milebank |
| 9 | The Red Stitch | 74.2 m | Milebank |
| 10 | The drowned church, a hundred paces off the bank | 71.3 m, under 1.1 m of water | the ruled fields |
| 11 | Harrow eels in the drowned houses | 74.2 m | Milebank |
| 12 | A woodpile with a bank-labour tally | 74.2 m | Milebank |
| 13 | Milebank, the south end and its waiting ground | 74.2 m | Milebank; 52 m of level ground |
| 14 | The Rent Stones | 74.4 m | the ruled fields; 32 m of level ground |
| 15 | The Three Mouths | 70.2 m, under 2.2 m of water | the Long Cut; 52 m of level ground |
| 16 | The King's Sluice: in under the basin | 75.2 m | the ruled fields; 18 m of level ground |
| 17 | A collapse of the Long Cut's wall | 70.2 m, under 2.2 m of water | the Long Cut |
| 18 | Reed-jaws in a deep pocket | 71.2 m, under 1.2 m of water | the Long Cut |
| 19 | The Four Steps | 70.4 m, under 2 m of water | the Long Cut |
| 20 | A reed-jaw slide: a boot above the waterline | 70.5 m, under 1.9 m of water | the Long Cut |
| 21 | The narrowed channel and the Low Rack Four | 71.7 m, under 0.7 m of water | the Long Cut |
| 22 | The Long Cut's tail, at the river | 70.4 m, under 2 m of water | the Long Cut |
| 23 | A drowned hedge line, its top a path at low water | 71.6 m, under 0.8 m of water | the ruled fields |
| 24 | Far Bank Gate and the Return Shelf | 74.8 m | the far bank; 52 m of level ground |
| 25 | The drowned approach, where the tapping is heard | 72.3 m, under 0.1 m of water | the zone's ground |
| 26 | Reed-jaws near the landing | 71.5 m, under 0.9 m of water | the ruled fields |
| 27 | The Drowned Orchard and its five living trees | 72.3 m, under 0.1 m of water | the ruled fields |
| 28 | The Bent Fence | 73.3 m | the ruled fields; 52 m of level ground |
| 29 | The Three Steps | 73.6 m | the ruled fields; 52 m of level ground |
| 30 | The Reed Yard | 73 m | the ruled fields; 52 m of level ground |
| 31 | The basin's ruled rectangles showing through the water | 86.8 m | the zone's ground; 10 m of level ground |
| 32 | Greymaw on the dry approach | 77.6 m | the zone's ground |
| 33 | A drowned hedge top in a straight line | 73.3 m | the zone's ground; 10 m of level ground |
| 34 | Fish and laundry on drying screens | 73.2 m | the zone's ground; 10 m of level ground |
| 35 | Rain-barrels and woodpiles kept off the passage | 74.2 m | Milebank |
| 36 | A chimney-top of the old village in the water | 74.2 m | Milebank |
| 37 | A household's patch that sends the water next door | 72.7 m | the ruled fields; 10 m of level ground |
| 38 | A reed-jaw shape that could be floating timber | 70.6 m, under 1.8 m of water | the Long Cut |
| 39 | A gap in the walk hidden by reeds | 70.2 m, under 2.2 m of water | the Long Cut |
| 40 | Stone from a collapse, good for a bank | 71 m, under 1.4 m of water | the Long Cut |
| 41 | A carrying frame left at a slide | 71.3 m, under 1.1 m of water | the ruled fields |
| 42 | The debris backing water toward the three plots | 72.7 m | the ruled fields; 10 m of level ground |
| 43 | A banded pole with a date | 72.8 m | the zone's ground; 10 m of level ground |
| 44 | A dead bank-mender | 75.2 m | the zone's ground; 10 m of level ground |
| 45 | The North Base | 78.2 m | the zone's ground; 32 m of level ground |
| 46 | The ruled fields seen through the water | 76.6 m | the zone's ground |
| 47 | The Culvert Kilns | 77.2 m | the zone's ground; 32 m of level ground |
| 48 | A boundary stone with a measure number | 75.1 m | the zone's ground; 10 m of level ground |
| 49 | The South Base | 78.7 m | the zone's ground; 32 m of level ground |
| 50 | A punt staved on a wall-top | 72.3 m, under 0.1 m of water | the ruled fields |
| 51 | The Pound | 76.2 m | the zone's ground; 32 m of level ground |
| 52 | A household's mark on a post | 73.1 m | the zone's ground; 10 m of level ground |
| 53 | The Let Farm | 76.7 m | the Let Farm's ground; 32 m of level ground |
| 54 | A woodpile with a tally | 76.9 m | the zone's ground; 10 m of level ground |
| 55 | The Surveyor's Grave | 77 m | the zone's ground; 32 m of level ground |
| 56 | A sluice-pike under the King's Sluice | 72.3 m, under 0.1 m of water | the ruled fields |
| 57 | Wade-oxen on Milebank | 72 m, under 0.4 m of water | the ruled fields |

## Z5 · The Salt Trace and the Downs

The Downs: smooth chalk rising from the fen's southern reach (9 m) to the highest down (about 128 m), its east face the White Horse's scarp; dry coombes running east across the Trace; dew-ponds on the tops; Whitlow Grange at 73 m.

Lowest 6.8 m, highest 128.5 m; 0% of the zone is under water.

**The land, form by form**

- **the highest down** (ridge): The ridge track along the highest down to the barrows (atlas).
- **the Horse's scarp** (cliff): New: the chalk scarp the White Horse is cut in, facing east so it is seen far off from the Trace (zone sheet, place 39).
- **barrow 1** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 2** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 3** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 4** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 5** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 6** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 7** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 8** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **barrow 9** (hill): The Kings' Barrows, nine in a line on the ridge (atlas); the fifth holds the Unnamed.
- **Hollow Grange's coombe** (river): New: a dry valley off the down; Hollow Grange in its bottom (its name).
- **the Chalk Well's coombe** (river): New: the coombe the Chalk Well is sunk in.
- **a dew-pond** (lake): A dew-pond on the open down (zone sheet).
- **a dew-pond** (lake): A dew-pond with a stone seat (zone sheet).
- **the Flint Pits** (pit): The Flint Pits (zone sheet).
- **a flint pit** (pit): A sinkbreath in a flint pit (zone sheet).
- **a flint pit** (pit): New: another of the Flint Pits.
- **the March Beacon's hill** (hill): The March Beacon, on its hill (zone sheet).
- **the Grey Figure's knoll** (hill): The Grey Figure (zone sheet), on a knoll.

**Running water**

- **Hollow Grange's coombe** (dry): 1086 m, its surface from 102.8 m to 47.6 m.
- **the Chalk Well's coombe** (dry): 1152 m, its surface from 104.8 m to 66.7 m.

**Still water**

- **a dew-pond**: level 71.5 m.
- **a dew-pond**: level 61.9 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The southern reach: from the Chart (C1) | 8.9 m | the zone's ground; 18 m of level ground |
| 2 | The Trace leaves the fen: the last stake-marked post | 13.9 m | the zone's ground; 52 m of level ground |
| 3 | Cleeve Grange and its toll-post | 22.6 m | the zone's ground; 32 m of level ground |
| 4 | The Gate Camp | 38.5 m | the zone's ground; 32 m of level ground |
| 5 | Greymaw on the loads | 53.2 m | the zone's ground |
| 6 | Sallow Grange and its toll-post | 60.4 m | the zone's ground; 32 m of level ground |
| 7 | A staddle stone fallen in the road | 60.6 m | Hollow Grange's coombe; 10 m of level ground |
| 8 | Hollow Grange | 52.3 m | Hollow Grange's coombe; 32 m of level ground |
| 9 | Wintermen at a toll chain | 65.5 m | Hollow Grange's coombe |
| 10 | Brockhold and its toll-post | 73.9 m | the zone's ground; 32 m of level ground |
| 11 | The next hold's watch tower seen from this one | 79.5 m | the Chalk Well's coombe |
| 12 | The Chalk Well | 75.8 m | the Chalk Well's coombe; 32 m of level ground |
| 13 | Whitlow's Trace gate and toll-house | 73.7 m | the Chalk Well's coombe; 52 m of level ground |
| 14 | Whitlow Grange | 73.2 m | the zone's ground; 140 m of level ground |
| 15 | A grange's mile ends at a chain | 69.6 m | the zone's ground; 10 m of level ground |
| 16 | The Salt Trace on to Wexhaven (C2) | 66.4 m | the zone's ground; 18 m of level ground |
| 17 | Tavin's road: from Z4 (C4) | 14 m | the zone's ground; 18 m of level ground |
| 18 | A Crown milestone on the Downs road | 31.7 m | the zone's ground; 10 m of level ground |
| 19 | Greymaw on the Downs road | 54.4 m | the zone's ground |
| 20 | A dew-pond on the open down | 70.5 m, under 1 m of water | a dew-pond; 10 m of level ground |
| 21 | Where the ridge track leaves the road | 92 m | the Horse's scarp; 10 m of level ground |
| 22 | A winterman's lookout post | 97 m | the zone's ground; 10 m of level ground |
| 23 | Rye strips sown in the thaw mud | 80.1 m | Hollow Grange's coombe; 10 m of level ground |
| 24 | Greymaw in the outer field | 66.6 m | Hollow Grange's coombe |
| 25 | The White Horse of the Downs | 104 m | the Horse's scarp; 52 m of level ground |
| 26 | The scouring: each hold's own stretch of the horse | 114.6 m | the highest down; 10 m of level ground |
| 27 | The Kings' Barrows, the first four | 124.5 m | the highest down; 52 m of level ground |
| 28 | The fifth barrow: the Unnamed | 124.9 m | the highest down |
| 29 | The robbers' camp | 119.5 m | the highest down; 52 m of level ground |
| 30 | The warden's cottage at the ridge's end | 118.5 m | the highest down; 52 m of level ground |
| 31 | The ferry path from Crake Ford (C5) | 14.4 m | the zone's ground; 18 m of level ground |
| 32 | A winterman's grave by the road, his arms taken | 90.2 m | Hollow Grange's coombe; 10 m of level ground |
| 33 | White chalk where the turf has slipped | 110 m | Hollow Grange's coombe; 10 m of level ground |
| 34 | The nine barrows in a line seen from the track | 118.4 m | the highest down |
| 35 | A cairn of flints with a cache under it | 79 m | the zone's ground; 10 m of level ground |
| 36 | The March Beacon | 91.9 m | the March Beacon's hill; 32 m of level ground |
| 37 | A winterman's grave by a track | 96.3 m | the highest down; 10 m of level ground |
| 38 | The Flint Pits | 80.8 m | the Flint Pits; 32 m of level ground |
| 39 | The White Horse seen far off | 66.4 m | Hollow Grange's coombe |
| 40 | Fallow Street | 68 m | the zone's ground; 32 m of level ground |
| 41 | A dew-pond with a stone seat | 60.9 m, under 1 m of water | a dew-pond; 10 m of level ground |
| 42 | The Grey Figure | 51.3 m | the Grey Figure's knoll; 32 m of level ground |
| 43 | A wagon with a staddle stone through its bed | 86 m | the zone's ground; 10 m of level ground |
| 44 | The Stone Flock | 85.5 m | the zone's ground; 32 m of level ground |
| 45 | Slabfleece on the far down | 96.4 m | the highest down |
| 46 | A sinkbreath in a flint pit | 82.9 m | a flint pit |
| 47 | The Unhired, camped in a chalk pit off the Trace | 67.6 m | the zone's ground |
| 48 | The Debt's Hands, travelling dark | 49.8 m | the zone's ground |

## Z6 · Wexhaven and the Burned Quay

Wexhaven: the Trace coming in at 64 m, the gutted upper town on its bluff (about 44 m), the Long Steps down to the burned lower city and the quay at the head of the inlet, which runs south between low shores to the sea; the Breakwater out into the sea east of it, the salt-pans east, the Watching Hill and the Seamark west.

Lowest -16.7 m, highest 95.8 m; 23% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the Watching Hill** (hill): The Watching Hill (zone sheet).
- **the bluff** (cliff): The upper town stands over the lower city: the Long Steps and the hoist-shaft go up this face (atlas).
- **the slip's creek** (river): Wat Hebble's slip, on a creek off the inlet (new: the creek).
- **the Seamark's head** (hill): The Seamark, on its headland (zone sheet).
- **the head's cliff** (cliff): New: the headland's sea cliff.
- **the inlet** (river): The inlet of drowned hulls, the Constance at its deep end (atlas).
- **the Breakwater** (bank): The Breakwater and its dead light-tower (atlas).
- **the light-tower's rock** (hill): The dead light-tower, on the Breakwater's end (atlas; the rock is new).
- **the salt-pans** (grid): The salt-pans east of the city, which did not burn (atlas).
- **the Burned Quay** (bank): The Burned Quay (atlas).

**Running water**

- **the slip's creek**: 380 m, its surface from 0 m to 0 m.
- **the inlet**: 500 m, its surface from 0 m to 0 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The Salt Trace: from Whitlow (C2) | 63.5 m | the zone's ground; 18 m of level ground |
| 2 | The last grange-hold's toll-post | 61.3 m | the zone's ground; 52 m of level ground |
| 3 | The inlet's masts first seen | 55.7 m | the zone's ground |
| 4 | Greymaw at the city's edge | 50.9 m | the zone's ground |
| 5 | The upper town, every chimney broken open | 44.1 m | the zone's ground; 52 m of level ground |
| 6 | The Stove Sledge | 46 m | the zone's ground; 32 m of level ground |
| 7 | A gutted house, its stove dragged out | 45.4 m | the zone's ground; 10 m of level ground |
| 8 | The reavers' working camp | 38.7 m | the zone's ground; 52 m of level ground |
| 9 | The Rear-guard Barricade | 42.8 m | the zone's ground; 32 m of level ground |
| 10 | A lane of houses gutted for their stoves | 34.8 m | the zone's ground; 10 m of level ground |
| 11 | The Long Steps | 27.4 m | the bluff; 52 m of level ground |
| 12 | The hoist-shaft shortcut | 11.2 m | the zone's ground; 52 m of level ground |
| 13 | The harbour square, its fountain full of ash | 3 m | the zone's ground; 52 m of level ground |
| 14 | The Burned Quay and Gytha Marrin's chair | 2.6 m | the zone's ground; 52 m of level ground |
| 15 | The customs vaults | 2.6 m | the Burned Quay; 140 m of level ground |
| 16 | Cranes fallen across the lanes | 2.8 m | the zone's ground; 10 m of level ground |
| 17 | Wat Hebble's slip | -1.3 m, under 1.3 m of water | the slip's creek; 52 m of level ground |
| 18 | Black warehouse ribs | 3.4 m | the Burned Quay; 10 m of level ground |
| 19 | The Fishers' Stair | 2.9 m | the zone's ground; 32 m of level ground |
| 20 | The Breakwater | 2.8 m | the Breakwater; 52 m of level ground |
| 21 | The Breakwater's cut stones, half under | 3.4 m | the Breakwater |
| 22 | The dead light-tower | 3.4 m | the Breakwater |
| 23 | The inlet of drowned hulls | -8 m, under 8 m of water | the inlet |
| 24 | The masts at dawn, a drowned wood | -7.5 m, under 7.5 m of water | the inlet; 10 m of level ground |
| 25 | The hulk-conger's dark | -6.9 m, under 6.9 m of water | the inlet |
| 26 | The Constance | -4.8 m, under 4.8 m of water | the inlet; 140 m of level ground |
| 27 | The inlet's mouth: the sea (S1) | -8 m, under 8 m of water | the inlet; 18 m of level ground |
| 28 | Salt-pan smoke over the roofs | 7.8 m | the zone's ground |
| 29 | The salt-pans east of the city | 1.5 m | the salt-pans; 52 m of level ground |
| 30 | A slip of the lower city's stone | 3 m | the zone's ground; 10 m of level ground |
| 31 | Reavers' sentries on the lanes | 43.4 m | the zone's ground |
| 32 | The Burned Ropewalk | 23.6 m | the zone's ground; 32 m of level ground |
| 33 | A reaver's stove-hook left in a chimney | 44.6 m | the zone's ground; 10 m of level ground |
| 34 | A fallen warehouse's floors, the hoist-shaft open | 38.5 m | the zone's ground; 10 m of level ground |
| 35 | The burned lower city seen down the shaft | 29.5 m | the zone's ground |
| 36 | A fishing boat burned to its keel | 3.2 m | the zone's ground; 10 m of level ground |
| 37 | A dead gull on the breakwater's wall | 3.4 m | the Breakwater |
| 38 | The lamp-room glass catching the low sun | 3.4 m | the Breakwater |
| 39 | A hull's ribs walked like a ladder at low water | -5 m, under 5 m of water | the inlet |
| 40 | A salt-rake left by the pans, nobody in sight | 2.7 m | the salt-pans; 10 m of level ground |
| 41 | A cairn of stove-bricks | 52.7 m | the zone's ground; 10 m of level ground |
| 42 | The Watching Hill | 94.5 m | the Watching Hill; 32 m of level ground |
| 43 | A dead reaver under a fallen lintel | 44 m | the zone's ground; 10 m of level ground |
| 44 | The Proving House | 57.3 m | the zone's ground; 32 m of level ground |
| 45 | The inlet's masts seen from the hill | 14 m | the zone's ground |
| 46 | The Seamark | 43.8 m | the Seamark's head; 32 m of level ground |
| 47 | Hull-seals on the drowned decks | -3 m, under 3 m of water | the inlet |
| 48 | A fluecowl in the upper town | 45.5 m | the zone's ground |
| 49 | The Quay Children under the black waterfront | 1 m | the inlet |
| 50 | The Debt's Hands on the hill road at dusk | 90.9 m | the Watching Hill |

## Z7 · The Citadels and the north

The rim of the scarp at about 400 to 470 m with its five Citadels, its south face a cliff of about 130 m over the scree at its foot (290 m); behind it a steep back to the Scarp Foot (about 310 m) and the Scald running north to the Cold Edge (about 250 m), which drops about 35 m to the Hoar.

Lowest 209.6 m, highest 471.4 m; 0% of the zone is under water.

**The land, form by form**

- **the scarp** (cliff): The Highland scarp: the rim's south face over the uplands (atlas).
- **the gully** (river): The rim track over a gully (zone sheet, place 45).
- **the last climb's cleft** (river): The last climb: down to Z1, by the one break in the face under the Slagcrown (atlas).
- **the rim's north face** (cliff): The Scald runs from its Scarp Foot (atlas): the rim falls north as well.
- **Hob's needle** (hill): Hob's Height, highest and furthest west on a needle of rock (atlas).
- **the crown** (hill): The Slagcrown's crown on the rim (atlas).
- **a spoil heap** (hill): The crown's spoil heaps (zone sheet).
- **a spoil heap** (hill): The crown's spoil heaps (zone sheet).
- **a spoil heap** (hill): The crown's spoil heaps (zone sheet).
- **a spoil heap** (hill): The crown's spoil heaps (zone sheet).
- **Kell Tor** (hill): A crag of black rock rising straight out of the east end of the scarp (atlas).
- **the black tarn** (lake): Kell Tor's black tarn, below the crag (atlas). Its bench on the face is new.
- **Dunmarrow's spur** (hill): Dunmarrow, behind the rim on its spur (new: the spur), its approach under its walls (atlas).
- **a Sink** (pit): The Sinks of the Scald (zone sheet).
- **a Sink** (pit): The Sinks of the Scald (zone sheet).
- **a Sink** (pit): The Sinks of the Scald (zone sheet).
- **the Brimstone Diggings** (pit): The Brimstone Diggings (zone sheet).
- **the Bald Hills** (hill): The rings of the Bald Hills (zone sheet).
- **a bald hill** (hill): New: another of the Bald Hills.
- **Hob's Seat** (hill): Hob's Seat (zone sheet).
- **the Drift Wall** (ridge): The Drift Wall (zone sheet).
- **the Cold Edge** (cliff): The Cold Edge, where the Scald ends over the Hoar (atlas).

**Running water**

- **the gully** (dry): 312 m, its surface from 404.6 m to 275.2 m.
- **the last climb's cleft** (dry): 251 m, its surface from 431.8 m to 280.8 m.

**Still water**

- **the black tarn**: level 329.6 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | Hob's Height and the Bell-Spire | 471.4 m | the scarp; 140 m of level ground |
| 2 | Goblins out of Hob's Height's shafts | 374.9 m | the zone's ground |
| 3 | The founders' track, bells by the path | 336 m | the scarp; 10 m of level ground |
| 4 | The Ringing Field | 308.8 m | the zone's ground; 52 m of level ground |
| 5 | The Mother Bell seen from the rim road | 361.2 m | the scarp |
| 6 | A Hewers' Road air shaft breathing warm | 402.2 m | the scarp; 10 m of level ground |
| 7 | Quarry-troll on the rim | 409 m | the scarp |
| 8 | The Breathing Holes | 410.1 m | the scarp; 32 m of level ground |
| 9 | A fallen winding-tower | 405.1 m | the scarp; 10 m of level ground |
| 10 | Goblins at a spoil heap | 376 m | the scarp |
| 11 | The crown's spoil heaps close at hand | 345 m | the scarp; 10 m of level ground |
| 12 | An ork pack crossing toward the open courts | 374 m | the scarp |
| 13 | The Slagcrown: the outer gate and barbican | 433 m | the last climb's cleft; 140 m of level ground |
| 14 | The main shaft: the Deep (own maps) | 407.8 m | the scarp; 18 m of level ground |
| 15 | The last climb: down to Z1 | 286 m | the last climb's cleft; 18 m of level ground |
| 16 | The ninth spoil heap and its winding-tower | 411 m | a spoil heap; 10 m of level ground |
| 17 | The Lodge Cairn | 392.4 m | the scarp; 32 m of level ground |
| 18 | Quarry-troll drawn by the hammers | 397.8 m | the scarp |
| 19 | Greystair's hammers heard on the wind | 386.2 m | the scarp; 10 m of level ground |
| 20 | Greystair: the upper gate | 397.3 m | the scarp; 140 m of level ground |
| 21 | The Iron Stair's Head: down to Z1 | 383.8 m | the scarp; 52 m of level ground |
| 22 | Ork packs on the rim | 399.4 m | the scarp |
| 23 | Dunmarrow: the approach, under three towers | 421.5 m | Dunmarrow's spur; 140 m of level ground |
| 24 | Dunmarrow's one gate | 421.4 m | Dunmarrow's spur; 52 m of level ground |
| 25 | Kell Tor's beacon tower, cold | 421.2 m | the scarp; 10 m of level ground |
| 26 | Kell Tor: the blank gate of dressed stone | 462.6 m | Kell Tor; 52 m of level ground |
| 27 | The black tarn, pale lights on it | 317.6 m, under 12 m of water | the black tarn |
| 28 | An ork pack on the Marrow road | 415.4 m | the zone's ground |
| 29 | The Marrow Passes: the Chart (C9) | 430 m | the zone's ground; 18 m of level ground |
| 30 | The Scald's first fumarole | 363.3 m | the rim's north face; 10 m of level ground |
| 31 | The Scarp Foot | 309.8 m | the zone's ground; 52 m of level ground |
| 32 | The Ice-walkers' Camp | 286.8 m | the zone's ground; 32 m of level ground |
| 33 | The Cairn Line | 278.4 m | the zone's ground; 52 m of level ground |
| 34 | The Prospectors' Shelter | 282.5 m | the zone's ground; 32 m of level ground |
| 35 | The Glass Field | 279.7 m | the zone's ground; 52 m of level ground |
| 36 | The Sinks | 271.1 m | a Sink; 52 m of level ground |
| 37 | A Sink at dawn: birds dead at the bottom | 276.2 m | a Sink; 10 m of level ground |
| 38 | Red vents glowing to the horizon | 285.3 m | the zone's ground; 10 m of level ground |
| 39 | The rings of the Bald Hills | 299.8 m | the Bald Hills; 52 m of level ground |
| 40 | A fallen cairn | 285.8 m | the zone's ground; 10 m of level ground |
| 41 | Hoar-bears at the ice edge | 272.2 m | the zone's ground |
| 42 | The Cold Edge and the frozen herd | 250.6 m | the zone's ground; 52 m of level ground |
| 43 | The Hoar beyond: off this plan | 215 m | the zone's ground; 18 m of level ground |
| 44 | A Hewers' Road air shaft, goblins in it | 388.3 m | the scarp; 10 m of level ground |
| 45 | The rim track over a gully | 383.7 m | the gully; 10 m of level ground |
| 46 | A miners' path down the face | 453.5 m | the scarp; 10 m of level ground |
| 47 | Hob's Height's spiral of houses behind | 379.3 m | the scarp; 10 m of level ground |
| 48 | The open courts seen through the outer gate | 430.2 m | the crown |
| 49 | A winding-tower's cage hanging on slag-iron chain | 440.9 m | the crown; 10 m of level ground |
| 50 | Greystair's bloomery smoke over the rim | 399.3 m | the scarp; 10 m of level ground |
| 51 | Dunmarrow's cold forge-chimneys like black teeth | 421.2 m | the scarp; 10 m of level ground |
| 52 | The venting slopes steaming far below | 328.8 m | the last climb's cleft |
| 53 | A fallen cart in the ditch, Weald pitch in its barrels | 422.8 m | the zone's ground; 10 m of level ground |
| 54 | A prospectors' cairn still standing | 288 m | the zone's ground; 10 m of level ground |
| 55 | Moss on warm ground, the only green | 298.2 m | the Bald Hills; 10 m of level ground |
| 56 | Sheets of black glass that cut boots | 278.3 m | the zone's ground; 10 m of level ground |
| 57 | A fallen cairn on the Edge | 253.1 m | the zone's ground; 10 m of level ground |
| 58 | The Green Hollow | 261.2 m | the zone's ground; 32 m of level ground |
| 59 | Herd bones in a line | 261.2 m | the zone's ground |
| 60 | Moss on warm ground | 263.3 m | the zone's ground; 10 m of level ground |
| 61 | The Drift Wall | 267 m | the Drift Wall; 32 m of level ground |
| 62 | A prospectors' cairn with a cache under it | 263.5 m | the zone's ground; 10 m of level ground |
| 63 | The Leaving Ground | 261.3 m | the zone's ground; 32 m of level ground |
| 64 | A sledge runner in the ice | 261 m | the zone's ground; 10 m of level ground |
| 65 | The Last Cairn | 258.7 m | the zone's ground; 32 m of level ground |
| 66 | Kell Tor's beacon tower seen from the north | 266.4 m | the zone's ground |
| 67 | The Assayers' Hut | 275.2 m | the zone's ground; 32 m of level ground |
| 68 | A fallen cairn | 283.6 m | the zone's ground; 10 m of level ground |
| 69 | A Sink with birds at the bottom | 261.5 m | a Sink; 10 m of level ground |
| 70 | The Brimstone Diggings | 264.8 m | the Brimstone Diggings; 32 m of level ground |
| 71 | A charcoal cart off the track | 352.3 m | the zone's ground; 10 m of level ground |
| 72 | Dunmarrow's cold chimneys seen from behind | 307.4 m | the zone's ground |
| 73 | The Proving Posts | 285.6 m | the zone's ground; 32 m of level ground |
| 74 | A founder's dead, with a mould box | 359 m | the zone's ground; 10 m of level ground |
| 75 | Hob's Seat | 311.8 m | Hob's Seat; 32 m of level ground |
| 76 | A prospectors' cairn still standing | 315.8 m | the zone's ground; 10 m of level ground |
| 77 | The Refused Shaft | 283.5 m | the zone's ground; 32 m of level ground |
| 78 | Pleatbacks on the crown's spoil heaps | 432.4 m | the scarp |
| 79 | A clapperhang in the Bell-Spire | 471.4 m | the rim's north face |
| 80 | Marrowkites over the Iron Stair's Head | 352.4 m | the scarp |
| 81 | Sledge-men loading at the Edge | 264.4 m | the zone's ground |
| 82 | The Listeners' Curtained Crack | 333.4 m | the zone's ground; 10 m of level ground |

## Z8a · Port Sable and the Sable Shore

Port Sable: the walled terraces climbing from the quays (2.6 m) to the crown (about 56 m), the harbour between its chain towers, the Lazaret Rocks out at sea, the Wendle coming down to Wendlemouth, lime country rolling south.

Lowest -22.5 m, highest 77.3 m; 34% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the terraces** (terraces): Port Sable's walled terraces up to the crown (atlas).
- **the crown** (hill): The Counting-houses on the crown (zone sheet).
- **the west chain tower's rock** (hill): The Chain Towers at the harbour mouth (atlas).
- **the east chain tower's rock** (hill): The Chain Towers at the harbour mouth (atlas).
- **the west mole** (bank): New: the moles that close the harbour to its chain.
- **the east mole** (bank): New: the moles that close the harbour to its chain.
- **Keeper's Rock** (hill): The Lazaret Rocks: Keeper's Rock (atlas).
- **Bone Rock** (hill): Walking bloom on Bone Rock (zone sheet).
- **a rock** (hill): New: a third rock of the Lazaret group.
- **the Wendle** (river): The Wendle down to Wendlemouth, grain barges on it, its seven-arch bridge (zone sheet).
- **the west shore's cliff** (cliff): New: low cliffs along the coast road west.
- **Wendlemouth's bank** (hill): Wendlemouth, on the east bank of the Wendle's mouth (zone sheet).
- **the Quays** (bank): The Quays (atlas): a built front on the harbour.
- **the White Pit** (pit): The White Pit (zone sheet): a lime pit.

**Running water**

- **the Wendle**: 1124 m, its surface from 61 m to 0 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: from Wexhaven (S1) | -21.4 m, under 21.4 m of water | the zone's ground |
| 2 | The Lazaret Rocks: Keeper's Rock, the Ring | 14.5 m | Keeper's Rock |
| 3 | The Roads, the outer anchorage | -12.3 m, under 12.3 m of water | the zone's ground |
| 4 | The Chain Towers and the winding-house | -8.5 m, under 8.5 m of water | the zone's ground |
| 5 | The Quays | 2.6 m | the Quays |
| 6 | The Exchange | 14 m | the terraces; 52 m of level ground |
| 7 | The Counting-houses on the crown | 56 m | the terraces; 52 m of level ground |
| 8 | The Bloom Quarter's wall | 7 m | the terraces; 52 m of level ground |
| 9 | The Limewalks | 63 m | the zone's ground; 52 m of level ground |
| 10 | Dead-carts going out at dawn | 63 m | the terraces; 10 m of level ground |
| 11 | Pennick | 2.4 m | the zone's ground; 52 m of level ground |
| 12 | A Pennick-marked keel on the shingle | 4.7 m | the zone's ground; 10 m of level ground |
| 13 | Hold-goblins out of a drain | 8 m | the zone's ground |
| 14 | A lime-shed for the road's dead | 8.3 m | the zone's ground; 10 m of level ground |
| 15 | Salt-cod racks | 4.4 m | the terraces; 10 m of level ground |
| 16 | The Hand-Sign Stones | 10.4 m | the zone's ground; 32 m of level ground |
| 17 | The Debt Board | 7.9 m | the zone's ground; 32 m of level ground |
| 18 | A Compact patrol on the coast road | 3.9 m | the Wendle |
| 19 | Wendlemouth | 3.5 m | the Wendle; 52 m of level ground |
| 20 | The river road, grain barges beside it | 15.4 m | the Wendle; 10 m of level ground |
| 21 | The river road to Saint-Aumere (S2) | 29.1 m | the Wendle; 18 m of level ground |
| 22 | Hulk-congers in a sealed hulk | -13.5 m, under 13.5 m of water | the zone's ground |
| 23 | A ship waiting for the chain | -9.6 m, under 9.6 m of water | the zone's ground |
| 24 | The coast road west, a boundary stone of the Compact | 4.4 m | the zone's ground; 10 m of level ground |
| 25 | A dead-cart's limed load waiting for dawn | 2.6 m | the Quays |
| 26 | A Grey's lime-washed hut by the road | 1.4 m | the Wendle; 10 m of level ground |
| 27 | A lime-house where the wall's watch keeps its barrels | 7 m | the terraces; 10 m of level ground |
| 28 | The chain rising out of the water at dusk | -17.4 m, under 17.4 m of water | the zone's ground |
| 29 | Ships waiting in the Roads for the chain | -3.5 m, under 3.5 m of water | the zone's ground |
| 30 | Walking bloom on Bone Rock | 12.8 m | Bone Rock |
| 31 | A granary on the river bank | 7.7 m | the Wendle; 10 m of level ground |
| 32 | The Wendle's seven-arch bridge seen behind | 22.9 m | the Wendle |
| 33 | A lime-shed for the road's dead | 65.2 m | the zone's ground; 10 m of level ground |
| 34 | A debtor's cairn | 67.5 m | the zone's ground; 10 m of level ground |
| 35 | The Closed Accounts | 63.8 m | the zone's ground; 32 m of level ground |
| 36 | Port Sable's crown seen from the south | 72.6 m | the zone's ground |
| 37 | The White Pit | 53.2 m | the White Pit; 32 m of level ground |
| 38 | A Grey's hut by a kiln road | 68.3 m | the zone's ground; 10 m of level ground |
| 39 | The Compact Stones | 71.3 m | the zone's ground; 32 m of level ground |
| 40 | A boundary stone with the Compact's year | 39.5 m | the zone's ground; 10 m of level ground |
| 41 | The Refused Camp | 58.1 m | the zone's ground; 32 m of level ground |
| 42 | Hull-seals on the Lazaret hulks | -12.9 m, under 12.9 m of water | the zone's ground |
| 43 | The Quiet Hands on the lime road | 57.2 m | the White Pit |

## Z8b · Saint-Aumere and the Wendle

Saint-Aumere on its hill (the palace at about 100 m) above the river (12 to 22 m), the valley round it terraced for vines, rye in them now; a mill stream from the north-east.

Lowest 5.2 m, highest 122.6 m; 3% of the zone is under water.

**The land, form by form**

- **the river** (river): The river below the city's hill; the river road comes up its bank from Wendlemouth (atlas).
- **the palace's top** (hill): The royal city on its hill above the river (atlas).
- **the north terraces** (terraces): The terraced valley: rye where vines stood (atlas).
- **the south terraces** (terraces): The terraced valley (atlas).
- **the mill stream** (river): New: the stream the Burned Mill stood on.

**Running water**

- **the river**: 1624 m, its surface from 21.3 m to 9.2 m.
- **the mill stream**: 1230 m, its surface from 100.3 m to 6.2 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The river road: from Wendlemouth (S2) | 10.5 m | the river; 18 m of level ground |
| 2 | A gibbet at the crossroads from the Third Hunger | 12.6 m | the river; 10 m of level ground |
| 3 | An idle wine press on the terraces | 14 m | the river; 10 m of level ground |
| 4 | The Pressers' Shrine | 14.8 m | the river; 32 m of level ground |
| 5 | Rye on the wine terraces | 14.8 m | the river; 10 m of level ground |
| 6 | The river town: cloth halls and granaries under guard | 17.8 m | the river; 52 m of level ground |
| 7 | The Queen's Granary | 21.9 m | the river; 52 m of level ground |
| 8 | Hungry at the granary gate | 28.8 m | the zone's ground |
| 9 | The Priory of the Keeping in Exile | 75.1 m | the zone's ground; 52 m of level ground |
| 10 | The guest-house | 72 m | the north terraces; 52 m of level ground |
| 11 | The palace, the Orlen Court and the treasury vaults | 98.9 m | the palace's top; 140 m of level ground |
| 12 | Osbert's banners seen from the hill road | 84.9 m | the zone's ground |
| 13 | The Petitioners' Steps | 94.3 m | the palace's top; 32 m of level ground |
| 14 | A cloth town's tall hall above the road | 13.5 m | the river; 10 m of level ground |
| 15 | A gibbet at a crossroads | 72 m | the north terraces; 10 m of level ground |
| 16 | An idle wine press | 89.6 m | the north terraces; 10 m of level ground |
| 17 | Rye on the wine terraces | 102.4 m | the zone's ground; 10 m of level ground |
| 18 | The Last Vintage | 121.8 m | the zone's ground; 32 m of level ground |
| 19 | Saint-Aumere seen from the valley | 17 m | the river |
| 20 | A terrace wall fallen across the road | 18.8 m | the south terraces; 10 m of level ground |
| 21 | The Hunger Field | 30.9 m | the zone's ground; 32 m of level ground |
| 22 | A cloth-carrier dead under a bale | 81 m | the zone's ground; 10 m of level ground |
| 23 | A boundary stone with a vine leaf cut in it | 90.4 m | the zone's ground; 10 m of level ground |
| 24 | The Burned Mill | 92.1 m | the mill stream; 32 m of level ground |
| 25 | A cairn of prunings with a cache | 84 m | the north terraces; 10 m of level ground |
| 26 | The First Terrace | 102.7 m | the zone's ground; 32 m of level ground |
| 27 | A cloth town's hall seen over the hill | 42.5 m | the zone's ground |
| 28 | The Dovecote | 90.5 m | the zone's ground; 32 m of level ground |
| 29 | A cart of rye sacks, slit | 49.4 m | the mill stream; 10 m of level ground |
| 30 | The Exiles' Ground | 50.9 m | the zone's ground; 32 m of level ground |
| 31 | A bench with a vintner's verse | 21.7 m | the river; 10 m of level ground |
| 32 | The Hidden Clos | 48 m | the south terraces; 32 m of level ground |
| 33 | The Gleaners, in a line across a field | 32.3 m | the zone's ground |

## Z8c · Sephar and the Garden of Hours

Sephar: the great river flowing north to the sea through a flood plain at 4 to 10 m, the temples on their mounds, canals full, low or dry; bluffs east and west up to the desert at 22 to 36 m, dunes on it.

Lowest -10.4 m, highest 36.7 m; 10% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the great river** (river): The Throne's seat on the great river (atlas); its course through the city is new.
- **the temples' canal** (river): The canal between the temples (zone sheet).
- **the low canal** (river): A canal low and stinking (zone sheet).
- **the Embassy canal** (river): New: the canal the Embassy Quay stands on.
- **the dry canal** (river): A canal lock dry, mud cracked (zone sheet).
- **the west bluff** (cliff): New: the desert's edge over the flood plain; the river is seen from up here (zone sheet, place 20).
- **the east bluff** (cliff): New: the east bluff; the Flood Stair climbs it (zone sheet).
- **the Garden's mound** (hill): The Garden of Hours, on a mound above the flood (new: the mound).
- **the oldest temple's mound** (hill): The oldest temple (atlas), on the mound of its own ages.
- **Qesh's mound** (hill): The temple at Qesh (atlas).
- **Marrah's mound** (hill): The temple at Marrah (atlas).
- **the west dunes** (dunes): New: dunes on the desert terrace (dune-threads at the Shadow Stones, zone sheet).
- **the east dunes** (dunes): New: dunes east of the bluff.
- **the Monitor Pit** (pit): The Monitor Pit (zone sheet).

**Running water**

- **the great river**: 1565 m, its surface from 9.1 m to 0 m.
- **the temples' canal**: 360 m, its surface from 4.5 m to 2.2 m.
- **the low canal**: 360 m, its surface from 5.4 m to 2.6 m.
- **the Embassy canal**: 220 m, its surface from 8.8 m to 5.4 m.
- **the dry canal** (dry): 565 m, its surface from 8.4 m to 8.4 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The river: from the sea (S3) | -8.5 m, under 8.5 m of water | the great river |
| 2 | The river's mouth landing, a sun-disc on its post | 2.5 m | the great river; 10 m of level ground |
| 3 | A canal low and stinking, the flood failed | 1.4 m, under 1.2 m of water | the low canal; 10 m of level ground |
| 4 | Ditch-monitors on the canals at dawn | 3.3 m | the zone's ground |
| 5 | The temple at Qesh and its smoked-glass house | 9.5 m | Qesh's mound; 52 m of level ground |
| 6 | The Glass-Carriers' Path | 3.3 m | the zone's ground; 32 m of level ground |
| 7 | The temple at Marrah | 4.6 m | the great river; 52 m of level ground |
| 8 | A sighting-house on a temple roof | 3.5 m | the zone's ground; 10 m of level ground |
| 9 | A ditch-monitor in a house's doorway | 1.9 m, under 0.3 m of water | the great river |
| 10 | The Garden of Hours, where the Guest lives | 10 m | the Garden's mound; 140 m of level ground |
| 11 | The Embassy Quay | 7.1 m | the zone's ground; 32 m of level ground |
| 12 | The oldest temple: the sanctuary on its mound | 10.6 m | the great river; 52 m of level ground |
| 13 | A mud-brick street at noon under a red sun | 7.3 m | the zone's ground; 10 m of level ground |
| 14 | A smoked-glass sighting-house on a roof | 4.6 m | the zone's ground; 10 m of level ground |
| 15 | A canal lock dry, mud cracked | 6.7 m | the zone's ground; 10 m of level ground |
| 16 | A canal lock, dry | 6.9 m | the dry canal; 10 m of level ground |
| 17 | A sun-disc on a boundary post | 6.9 m | the dry canal; 10 m of level ground |
| 18 | The Flood Stair | 34.1 m | the zone's ground; 32 m of level ground |
| 19 | A ditch-monitor's slide | 17.2 m | the zone's ground; 10 m of level ground |
| 20 | The river seen from the desert's edge | 30.2 m | the west bluff |
| 21 | The Sand Temple | 32.2 m | the zone's ground; 32 m of level ground |
| 22 | A water-wheel standing in a dry cut | 13.6 m | the zone's ground; 10 m of level ground |
| 23 | A dead glass-carrier | 18.4 m | the zone's ground; 10 m of level ground |
| 24 | The Disc Foundry | 20.4 m | the zone's ground; 32 m of level ground |
| 25 | A mud-brick shrine with a low flood mark | 13.9 m | the zone's ground; 10 m of level ground |
| 26 | A cairn of brick with a cache | 21.6 m | the zone's ground; 10 m of level ground |
| 27 | The Six Slips | 1.9 m | the zone's ground; 32 m of level ground |
| 28 | A temple roof seen from the fields | 24.3 m | the west bluff |
| 29 | The Shadow Stones | 27.5 m | the west dunes; 32 m of level ground |
| 30 | A boat on dry ground | 22.8 m | the zone's ground; 10 m of level ground |
| 31 | The Stranded Barge | 25.5 m | the east dunes; 32 m of level ground |
| 32 | A debt stele | 9.2 m | the zone's ground; 10 m of level ground |
| 33 | The Monitor Pit | 5.2 m | the Monitor Pit; 32 m of level ground |
| 34 | Pool-holders in the last deep pool | 3.9 m | the great river |
| 35 | A canal-whisker under the water-steps | 7.8 m | the zone's ground |
| 36 | Dune-threads at the Shadow Stones | 27.3 m | the west dunes |
| 37 | Low Water men at the Third Sluice | 35.1 m | the zone's ground |

## Z8d · Halsing and the White Deeps

Halsing in its high valley in the Saltbacks: the valley floor rising east from about 560 to 716 m, the town at about 645 m and the Old Pit-heads at about 675 m, mountains to nearly 980 m both sides, white salt faces, the Crown Hole.

Lowest 549 m, highest 978.1 m; 0% of the zone is under water.

**The land, form by form**

- **the brine stream** (river): New: the stream down the valley floor.
- **the Brine House's stream** (river): New: a side valley from the Brine House.
- **the Tally Face** (cliff): The Tally Face (zone sheet).
- **the white scars** (cliff): White scars on the mountain (zone sheet).
- **the Crown Hole** (pit): The Crown Hole (zone sheet).
- **the pit-head spoil** (hill): The Old Pit-heads (atlas).
- **the pit-head spoil** (hill): The Old Pit-heads (atlas).
- **the Assay Heap** (hill): The Assay Heap (zone sheet).
- **the north-west massif** (hill): The Saltbacks (atlas).
- **the north-east massif** (hill): The Saltbacks (atlas).
- **the south-west massif** (hill): The Saltbacks (atlas).
- **the south-east massif** (hill): The Saltbacks (atlas).

**Running water**

- **the brine stream**: 1571 m, its surface from 753.3 m to 550 m.
- **the Brine House's stream**: 735 m, its surface from 843.5 m to 736.8 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The carting road: from Saint-Aumere (S4) | 561.5 m | the brine stream; 18 m of level ground |
| 2 | Salt-block cairns along the road | 603.6 m | the brine stream; 10 m of level ground |
| 3 | The Company's toll on the valley road | 625.7 m | the brine stream |
| 4 | The Empty Traps | 636.7 m | the brine stream; 32 m of level ground |
| 5 | The Company's new pumping house, steaming | 629.1 m | the brine stream; 52 m of level ground |
| 6 | Halsing town: the Company's offices, the lanes, the chapels | 646 m | the brine stream; 52 m of level ground |
| 7 | The bunkhouses of the bonded hewers | 680.8 m | the zone's ground; 52 m of level ground |
| 8 | The Low Lodge's Meeting Room | 727.5 m | the zone's ground; 32 m of level ground |
| 9 | The Old Pit-heads, six hundred years of winding gear | 676.7 m | the brine stream; 52 m of level ground |
| 10 | The stair-heads down to the White Galleries | 727.3 m | the brine stream; 18 m of level ground |
| 11 | A carter's yard of salt blocks | 654.5 m | the zone's ground; 10 m of level ground |
| 12 | The carters' and bakers' lanes | 736.5 m | the zone's ground; 52 m of level ground |
| 13 | A bonded hewer's family in a salt-block house door | 634.9 m | the brine stream; 10 m of level ground |
| 14 | A salt-block cairn | 807.4 m | the zone's ground; 10 m of level ground |
| 15 | A carter dead under his cart | 895.5 m | the north-east massif; 10 m of level ground |
| 16 | The First Adit | 858 m | the north-east massif; 32 m of level ground |
| 17 | Halsing's steam seen from the pass | 771.5 m | the Brine House's stream |
| 18 | A hewers' bench with words cut in it | 821.6 m | the Brine House's stream; 10 m of level ground |
| 19 | The Brine House | 842.5 m, under 1 m of water | the Brine House's stream; 32 m of level ground |
| 20 | An empty trap | 665.3 m | the zone's ground; 10 m of level ground |
| 21 | White scars on the mountain | 813.1 m | the white scars; 10 m of level ground |
| 22 | The Salt Saint | 894.4 m | the north-west massif; 32 m of level ground |
| 23 | A broken winding-rope in coils | 726.4 m | the zone's ground; 10 m of level ground |
| 24 | A bonded hewer's mark on a rock | 867.9 m | the zone's ground; 10 m of level ground |
| 25 | The Crown Hole | 876.7 m | the Crown Hole; 32 m of level ground |
| 26 | A cairn with a lamp in it | 841.1 m | the zone's ground; 10 m of level ground |
| 27 | The Lodge Stones | 945.6 m | the zone's ground; 32 m of level ground |
| 28 | A Company notice on a post | 871.8 m | the zone's ground; 10 m of level ground |
| 29 | The Assay Heap | 924.7 m | the Assay Heap; 32 m of level ground |
| 30 | A sledge of timber props, abandoned | 745 m | the zone's ground; 10 m of level ground |
| 31 | The Tally Face | 779.7 m | the Tally Face; 32 m of level ground |
| 32 | Proctors counting lanterns on the Lodge road | 923.9 m | the zone's ground |

## Z8e · Gannet Quay

Gannet Quay: a harbour under 60 m cliffs, the egging ladders up them, the night quay on a ledge round the headland.

Lowest -11.3 m, highest 82.6 m; 19% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the cliffs** (cliff): What hunts here: the cliffs; the egging ladders up them (zone sheet).
- **the west arm** (bank): The harbour and its short chain (zone sheet).
- **the east arm** (bank): The harbour and its short chain (zone sheet).
- **the night quay** (bank): The night quay, a ledge round the headland (zone sheet).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -7.9 m, under 7.9 m of water | the zone's ground |
| 2 | The harbour and its short chain | -0.9 m, under 0.9 m of water | the zone's ground |
| 3 | The harbourmaster's men on the quay | 0.8 m | the zone's ground |
| 4 | The fish-flakes, racks of salt cod | 12.3 m | the zone's ground; 18 m of level ground |
| 5 | The counting-house, the smallest on the Shore | 15.3 m | the zone's ground; 18 m of level ground |
| 6 | The egging ladders up the cliff | 58.5 m | the cliffs; 18 m of level ground |
| 7 | The night quay, a ledge round the headland | 3 m | the night quay; 18 m of level ground |
| 8 | Nets drying on every wall | 8.6 m | the zone's ground; 4 m of level ground |
| 9 | The coast road: to Kestle Head | 33.9 m | the zone's ground; 6 m of level ground |

## Z8f · Kestle Head

Kestle Head: a garrison port climbing from its quay to the light-tower's head at 46 m.

Lowest -11.3 m, highest 46 m; 19% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the head** (hill): The light-tower on the head (zone sheet).
- **the wall** (ridge): Along the wall (zone sheet).
- **the fishers' quay** (bank): The fishers' quay below the wall (zone sheet).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -8.3 m, under 8.3 m of water | the zone's ground |
| 2 | The fishers' quay below the wall | 2.7 m | the zone's ground; 18 m of level ground |
| 3 | Hold-goblins out of a drain | 3.5 m | the zone's ground |
| 4 | The garrison yard | 15.7 m | the zone's ground; 18 m of level ground |
| 5 | The Compact's armoury | 19.6 m | the zone's ground; 18 m of level ground |
| 6 | The chain-forge, longest building on the Shore | 28 m | the zone's ground; 18 m of level ground |
| 7 | The light-tower | 44.4 m | the head; 18 m of level ground |
| 8 | The garrison at the gate | 11.2 m | the zone's ground |
| 9 | The coast road: to Corvane | 28.7 m | the zone's ground; 6 m of level ground |

## Z8g · Corvane

Corvane: a low oil port, its try-yards and rendering pits on the flats behind the barrel quay.

Lowest -8.4 m, highest 20.2 m; 18% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **a rendering pit** (pit): The rendering pits behind the try-yards (zone sheet).
- **a rendering pit** (pit): The rendering pits (zone sheet).
- **the barrel quay** (bank): The barrel quay (zone sheet).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -4.8 m, under 4.8 m of water | the zone's ground |
| 2 | The barrel quay | 2.2 m | the barrel quay; 18 m of level ground |
| 3 | Hold-goblins out of a drain | 3.6 m | the zone's ground |
| 4 | The try-yards | 2.8 m | the zone's ground; 18 m of level ground |
| 5 | The oil exchange | 6.8 m | the zone's ground; 18 m of level ground |
| 6 | The chandlers' street | 9.3 m | the zone's ground; 18 m of level ground |
| 7 | The rendering pits behind the town | 5.1 m | a rendering pit; 18 m of level ground |
| 8 | Every window lit with cheap oil | 11.1 m | the zone's ground; 4 m of level ground |
| 9 | The coast road: to Lisk | 17.2 m | the zone's ground; 6 m of level ground |

## Z8h · Lisk

Lisk: salt-pans on the shore, the counting-house on the only rise, the kilns and the Limewalks behind.

Lowest -6.4 m, highest 18.1 m; 19% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the only rise** (hill): The counting-house on the only rise (zone sheet).
- **the pans** (grid): The pans (zone sheet).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -2.7 m, under 2.7 m of water | the zone's ground |
| 2 | The pans | 1.8 m | the pans; 18 m of level ground |
| 3 | Hold-goblins out of a drain | 0.5 m | the zone's ground |
| 4 | The counting-house on the only hill | 10.2 m | the only rise; 18 m of level ground |
| 5 | The kilns | 9.4 m | the zone's ground; 18 m of level ground |
| 6 | The Lisk Limewalks | 11.2 m | the zone's ground; 18 m of level ground |
| 7 | The dead-cart yard | 6.6 m | the zone's ground; 18 m of level ground |
| 8 | A burial of the Greys, sung in hewers' hand | 14.2 m | the zone's ground; 4 m of level ground |
| 9 | The coast road: to Pennick | 3.9 m | the zone's ground; 6 m of level ground |

## Z8i · Marlstow

Marlstow: the given-up lower town under a low cliff, the wall with no gate across the slope, the upper town at 28 m.

Lowest -12.1 m, highest 37 m; 18% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the shore cliff** (cliff): The fishermen's steps down to the shore (zone sheet).
- **the wall** (ridge): The wall, with no gate (zone sheet).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -7.6 m, under 7.6 m of water | the zone's ground |
| 2 | The fishermen's steps down to the lower harbour | 1.6 m | the shore cliff; 18 m of level ground |
| 3 | The lower town, given up | 5.3 m | the zone's ground; 18 m of level ground |
| 4 | Walking blooms in the lower streets | 5.5 m | the zone's ground |
| 5 | The wall, with no gate | 16.2 m | the wall; 18 m of level ground |
| 6 | The lime-house of the wall's watch | 17.6 m | the zone's ground; 18 m of level ground |
| 7 | The upper town and its quay | 26 m | the zone's ground; 18 m of level ground |
| 8 | The lower town at night, teal in every window | 11.7 m | the zone's ground; 4 m of level ground |
| 9 | The coast road: to Wendlemouth | 28.8 m | the zone's ground; 6 m of level ground |

## Z8j · Saltinge

Saltinge: tide flats and channels, the pans, the town on its gravel bank at 4 to 6 m.

Lowest -3.8 m, highest 7.5 m; 24% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **a tide channel** (river): The tide channels (zone sheet).
- **a tide channel** (river): The tide channels (zone sheet).
- **the gravel bank** (ridge): The gravel bank and the town (zone sheet).
- **the pans** (grid): The pans (zone sheet).

**Running water**

- **a tide channel**: 258 m, its surface from 3.7 m to 0 m.
- **a tide channel**: 232 m, its surface from 3.8 m to 0 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -1 m, under 1 m of water | a tide channel |
| 2 | The tide channels | 0.7 m | a tide channel; 18 m of level ground |
| 3 | Ditch-monitors in the warm channels in summer | -0.5 m, under 0.5 m of water | the zone's ground |
| 4 | The pans | 1 m | the pans; 18 m of level ground |
| 5 | The gravel bank and the town | 3.5 m | the gravel bank; 18 m of level ground |
| 6 | The salt-sheds | 2.9 m | the zone's ground; 18 m of level ground |
| 7 | The heron-hide, a lookout over the flats | 2.4 m | the zone's ground; 18 m of level ground |
| 8 | Stilt-walkers crossing the flats like herons | -0.9 m, under 0.9 m of water | a tide channel |
| 9 | The coast road: to Marlstow | 6.1 m | the zone's ground; 6 m of level ground |

## Z8k · Brineholt

Brineholt: the reavers' quay, Plate Street up the slope, the castle on its rock at about 34 m.

Lowest -10 m, highest 35.6 m; 18% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the castle rock** (hill): The castle on its rock (zone sheet).
- **the reavers' quay** (bank): The reavers' quay (zone sheet).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -6.4 m, under 6.4 m of water | the zone's ground |
| 2 | The reavers' quay | 2.4 m | the reavers' quay; 18 m of level ground |
| 3 | Plate-reavers fitting out | 2.7 m | the zone's ground |
| 4 | The licence-house | 8.6 m | the zone's ground; 18 m of level ground |
| 5 | The stove market | 11.8 m | the zone's ground; 18 m of level ground |
| 6 | The taverns of Plate Street | 13.3 m | the zone's ground; 18 m of level ground |
| 7 | The castle on its rock | 34.2 m | the castle rock; 18 m of level ground |
| 8 | Hold-goblins out of a drain | 1.8 m | the zone's ground |
| 9 | The coast road: to Saltinge | 13.5 m | the zone's ground; 6 m of level ground |

## Z8l · Seaverne

Seaverne: the half-chain and the passage market on the shore, the old fishing harbour cut in to the east, the brick quarter and the Compact house up the slope.

Lowest -9 m, highest 21.8 m; 20% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the old harbour** (river): The old fishing harbour (zone sheet).
- **the half-chain's mole** (bank): The half-chain (zone sheet).

**Running water**

- **the old harbour**: 135 m, its surface from 0 m to 0 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: the Shore by coaster (S5) | -5 m, under 5 m of water | the zone's ground |
| 2 | The half-chain | 0.4 m | the zone's ground; 18 m of level ground |
| 3 | Ships from beyond the Round, painted strangely | -0.3 m, under 0.3 m of water | the old harbour; 4 m of level ground |
| 4 | The passage market | 6.1 m | the zone's ground; 18 m of level ground |
| 5 | Brokers working the quay | 3.5 m | the zone's ground |
| 6 | The old fishing harbour | -3 m, under 3 m of water | the old harbour; 18 m of level ground |
| 7 | The Compact house | 13.1 m | the zone's ground; 18 m of level ground |
| 8 | The brick quarter | 12.2 m | the zone's ground; 18 m of level ground |
| 9 | The coast road: to Brineholt | 16.1 m | the zone's ground; 6 m of level ground |

## Z8m · A Skerry and its try-works

A Skerry: a small island of rock, the harbour and its boom on the south, the beacon on the highest point at about 35 m.

Lowest -20.9 m, highest 37.2 m; 54% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the beacon's top** (hill): A beacon on the highest point (atlas).
- **the boom's mole** (bank): The harbour and its boom (atlas).
- **the north cliffs** (cliff): New: the island's north face.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: from the Wrack Shore (S6) | -11.3 m, under 11.3 m of water | the zone's ground |
| 2 | The harbour and its boom | 2.5 m | the zone's ground; 18 m of level ground |
| 3 | Boats drawn up and guarded at night | 2.7 m | the zone's ground; 4 m of level ground |
| 4 | The try-works | 13 m | the zone's ground; 18 m of level ground |
| 5 | The bond-workers' longhouse | 10.2 m | the zone's ground; 4 m of level ground |
| 6 | A boat-wife's door, wind-knots hung to dry | 16.7 m | the zone's ground; 4 m of level ground |
| 7 | The beacon | 34.7 m | the beacon's top; 18 m of level ground |

## Z8n · The Sunk Stair

The Sunk Stair: a bare rock about 17 m high, white with birds, the cave mouth at the water, ledges going down into green water on the north.

Lowest -25.5 m, highest 19 m; 77% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the bare rock** (hill): Bare rock, white with birds (atlas).
- **the Sunk Stair** (terraces): Ledges going down into green water (atlas).

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The sea: from the Skerries (S6) | -7.6 m, under 7.6 m of water | the zone's ground |
| 2 | Bare rock, white with birds | 17.3 m | the bare rock; 4 m of level ground |
| 3 | The cave mouth | 5.3 m | the zone's ground; 18 m of level ground |
| 4 | A tide-line cut in the rock | 2.9 m | the zone's ground; 4 m of level ground |
| 5 | The Sunk Stair | -2.4 m, under 2.4 m of water | the Sunk Stair |

## Z9 · The Wrack Shore and Gull's Throat

The Wrack Shore: cliffs about 60 m high over the sea west, the wreckers' cove cut down to its beach, a bay of white-streaked cliffs south with Gull's Throat at its foot; the track from the fen coming in at 44 m.

Lowest -44.7 m, highest 73.8 m; 30% of the zone is under water. The sea is at 0 m.

**The land, form by form**

- **the cove's valley** (river): A wreckers' cove (atlas): its valley cut down to the beach, the huts in it.
- **the north cliffs** (cliff): Cliffs two hundred feet high, streaked white with birds and grey with ash (atlas).
- **the bay's cliffs** (cliff): Cliffs streaked white with birds; a cove where a boat can land (zone sheet).
- **the roof gallery's stack** (hill): The roof gallery over the stack of wrecks (zone sheet; the stack of rock is new).
- **the tide-mouth** (river): The tide-mouth, passable at low water (zone sheet).
- **the fire-cradle's head** (hill): The headland fire-cradle (zone sheet).

**Running water**

- **the cove's valley**: 608 m, its surface from 57.9 m to 0 m.
- **the tide-mouth**: 132 m, its surface from 46.8 m to 0 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The track west: from the fen (C10) | 44.8 m | the zone's ground; 18 m of level ground |
| 2 | A walker's pack left at the track side | 53.6 m | the zone's ground; 10 m of level ground |
| 3 | The first sight of the sea, and the fire-cradle | 62.1 m | the zone's ground |
| 4 | Hoar-bears ashore in a pack-ice winter | 65.7 m | the zone's ground |
| 5 | A midden of wreck timber | 59.8 m | the cove's valley; 10 m of level ground |
| 6 | The headland fire-cradle | 68.8 m | the fire-cradle's head; 52 m of level ground |
| 7 | The cliff path, with a rope for the bad stretch | 37.2 m | the cove's valley; 52 m of level ground |
| 8 | The huts, roofed with hull planking | 7.4 m | the cove's valley; 52 m of level ground |
| 9 | The wreck yard | 1.9 m | the cove's valley; 52 m of level ground |
| 10 | The bond shed on the beach | 0.8 m, under 0.2 m of water | the cove's valley; 52 m of level ground |
| 11 | The sea caves behind the cove | 8 m | the cove's valley; 52 m of level ground |
| 12 | The sea: to the Skerries (S6) | -2 m, under 2 m of water | the cove's valley |
| 13 | A winch for hauling boats | 18.7 m | the zone's ground; 10 m of level ground |
| 14 | Cliffs streaked white with birds and grey with ash | 0.8 m | the zone's ground; 10 m of level ground |
| 15 | A cove where a boat can land on one tide in three | 4 m | the zone's ground; 10 m of level ground |
| 16 | Gull's Throat: the cliff path down | 48.8 m | the zone's ground; 52 m of level ground |
| 17 | The Varrow huts | 49.1 m | the zone's ground; 52 m of level ground |
| 18 | The tide-mouth, passable at low water | -5.4 m, under 5.4 m of water | the tide-mouth |
| 19 | The stack: the piled wrecks in the cave | -8.9 m, under 8.9 m of water | the zone's ground |
| 20 | The roof gallery | 42.6 m | the roof gallery's stack; 52 m of level ground |
| 21 | The Royal Tern, near the stack's bottom | -11.3 m, under 11.3 m of water | the zone's ground |
| 22 | A cairn of wreck timber with a cache | 59.6 m | the zone's ground; 10 m of level ground |
| 23 | The headland fires seen in a line | 56.8 m | the zone's ground |
| 24 | The Wardens' Station | 46.9 m | the zone's ground; 32 m of level ground |
| 25 | A walker dead on the track west | 52.9 m | the zone's ground; 10 m of level ground |
| 26 | A wreckers' mark on a boundary rock | 52.7 m | the zone's ground; 10 m of level ground |
| 27 | The Borrowed Names | 49.4 m | the zone's ground; 32 m of level ground |
| 28 | A ship's figurehead set up as a post | 65.1 m | the north cliffs; 10 m of level ground |
| 29 | The Cold Cradle | 50.6 m | the zone's ground; 32 m of level ground |
| 30 | A winch with no boat | 63.2 m | the zone's ground; 10 m of level ground |
| 31 | The Fallen Cove | 58.1 m | the zone's ground; 32 m of level ground |
| 32 | A hoar-bear's scrape | 54.3 m | the zone's ground; 10 m of level ground |
| 33 | The Oil Cache | 58.1 m | the zone's ground; 32 m of level ground |
| 34 | Hull-seals in Gull's Throat | 0.9 m | the zone's ground |
| 35 | The False Cradle: a fire on a headland that has no cradle | 47.3 m | the zone's ground |
| 36 | The Oil-men waiting at a cove | 45.3 m | the zone's ground |

## Z10 · The Hanging Tarns

The Hanging Tarns: a valley climbing north from its mouth at 140 m to crags at 330 m, seven tarns one above another in its floor, the broken dam below the lowest.

Lowest 134.6 m, highest 347.4 m; 4% of the zone is under water.

**The land, form by form**

- **the spill** (river): The tarns' spill-lips, a stair you can climb in frost (atlas).
- **tarn 1** (lake): The lowest tarn, the drowned camp under it (atlas).
- **tarn 2** (lake): One of the seven tarns (atlas).
- **tarn 3** (lake): One of the seven tarns (atlas).
- **tarn 4** (lake): One of the seven tarns (atlas).
- **tarn 5** (lake): One of the seven tarns (atlas).
- **tarn 6** (lake): One of the seven tarns (atlas).
- **tarn 7** (lake): One of the seven tarns (atlas).
- **the broken dam** (ridge): The broken dam (atlas).
- **the breach** (hill): Where the dam broke (atlas).
- **the crags** (cliff): The crags (atlas).

**Running water**

- **the spill**: 378 m, its surface from 312.7 m to 135.6 m.

**Still water**

- **tarn 1**: level 203.2 m.
- **tarn 2**: level 218.1 m.
- **tarn 3**: level 242.1 m.
- **tarn 4**: level 253.3 m.
- **tarn 5**: level 272 m.
- **tarn 6**: level 289.8 m.
- **tarn 7**: level 296.5 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The upland track: from the Bell Road (C11) | 141.4 m | the spill; 6 m of level ground |
| 2 | The valley mouth and the prospectors' memorial wall | 161.1 m | the spill; 18 m of level ground |
| 3 | The broken dam | 190 m | the breach; 18 m of level ground |
| 4 | The drowned camp, under the lowest ice | 203.1 m, under 0.1 m of water | tarn 1; 18 m of level ground |
| 5 | The seven tarns and their spill-lips | 238.6 m, under 3.5 m of water | tarn 3; 18 m of level ground |
| 6 | The hermit's hut, above the third tarn | 295.5 m | the zone's ground; 18 m of level ground |
| 7 | The crags | 326.9 m | the zone's ground; 18 m of level ground |

## Z11 · The Kettle

The Kettle: a steaming green bowl at about 680 m, its rim 100 m higher where the snow lies, the vent at its north end.

Lowest 678.8 m, highest 862.8 m; 2% of the zone is under water.

**The land, form by form**

- **the bowl** (hill): The one high valley where snow never lies: a steaming green basin (atlas).
- **the vent** (hill): The vent, where the ground is too hot to stand on (atlas).
- **the offering ledge** (hill): The offering ledge (atlas).
- **the warm stream** (river): New: warm water from the vent into the basin.
- **the warm pool** (lake): New: a pool in the basin, steaming.

**Running water**

- **the warm stream**: 152 m, its surface from 723.2 m to 681.7 m.

**Still water**

- **the warm pool**: level 680.8 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The prospectors' trail: from the Marrow Passes (Z12) | 781.9 m | the zone's ground; 6 m of level ground |
| 2 | The snow line | 755.6 m | the zone's ground; 18 m of level ground |
| 3 | The prospectors' huts, fallen in | 724 m | the bowl; 18 m of level ground |
| 4 | The basin | 678.8 m, under 2 m of water | the warm pool; 18 m of level ground |
| 5 | The offering ledge | 730 m | the bowl; 18 m of level ground |
| 6 | The vent | 716 m | the vent; 18 m of level ground |

## Z12 · The Marrow Passes

The Marrow Passes: the carting road from the Lower Gate (about 490 m) up the Climb under its cliffs to the Saddle (about 780 m), down the Weald Steps to 520 m; mountains to 900 m on every side.

Lowest 427.2 m, highest 912.7 m; 1% of the zone is under water.

**The land, form by form**

- **a peak** (hill): The Long Marrow (atlas); every peak's place is new.
- **a peak** (hill): The Long Marrow (atlas); every peak's place is new.
- **a peak** (hill): The Long Marrow (atlas); every peak's place is new.
- **a peak** (hill): The Long Marrow (atlas); every peak's place is new.
- **a peak** (hill): The Long Marrow (atlas); every peak's place is new.
- **the Climb's cliffs** (cliff): The Climb: switchbacks under cliffs (zone sheet).
- **the Weald Steps** (cliff): The Weald Steps, down the east side (atlas).
- **the Second Basin** (hill): The Second Basin (zone sheet).
- **the basin's tarn** (lake): New: a tarn in the Second Basin.
- **the Smoking Crack** (hill): The Smoking Crack (zone sheet).
- **the west water** (river): New: the stream the road climbs beside.
- **the east water** (river): New: the stream off the Saddle's east side.

**Running water**

- **the west water**: 941 m, its surface from 578.8 m to 420 m.
- **the east water**: 755 m, its surface from 719.6 m to 629.9 m.

**Still water**

- **the basin's tarn**: level 790.5 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The Marrow road: from Dunmarrow's spur (Z7) | 430 m | the west water; 18 m of level ground |
| 2 | The Lower Gate: a Crown toll-house and wall | 488 m | the west water; 52 m of level ground |
| 3 | An ork pack at the Lower Gate | 490.6 m, under 0 m of water | the west water |
| 4 | A fallen cart, Weald pitch in sealed barrels | 556.3 m | the zone's ground; 10 m of level ground |
| 5 | The Climb: switchbacks under cliffs | 558.7 m | the Climb's cliffs; 52 m of level ground |
| 6 | A carter's strongbox under a fallen cart | 566.2 m | the zone's ground; 10 m of level ground |
| 7 | Cart iron in the ditch | 575.7 m | the west water; 10 m of level ground |
| 8 | A prospectors' cairn where a trail leaves the road | 639.2 m | the zone's ground; 10 m of level ground |
| 9 | A cairn on the trail, a cache under it | 680.1 m | the zone's ground; 10 m of level ground |
| 10 | The wall seen from above | 761.3 m | the zone's ground |
| 11 | An abandoned prospect pit | 586.9 m | the west water; 10 m of level ground |
| 12 | The trail north: to the Kettle (Z11) | 625.5 m | the zone's ground; 18 m of level ground |
| 13 | The Saddle Wall | 717.3 m | the zone's ground; 52 m of level ground |
| 14 | The Saddle: Orlen below one side, the Weald below the other | 779.1 m | the zone's ground; 10 m of level ground |
| 15 | The Weald seen from the Saddle's east side | 738.3 m | the zone's ground |
| 16 | A fallen cart on the eastern descent | 699.2 m | the east water; 10 m of level ground |
| 17 | Weald scouts on the eastern ridges | 720.9 m | the east water |
| 18 | The Weald Steps | 643.9 m | the Weald Steps; 52 m of level ground |
| 19 | Down into the Weald (Z13) | 520 m | the zone's ground; 18 m of level ground |
| 20 | A prospectors' cairn with a cache under it | 637.4 m | the east water; 10 m of level ground |
| 21 | A fallen cart, pitch barrels sealed | 716.4 m | a peak; 10 m of level ground |
| 22 | The Storm House | 798.3 m | the zone's ground; 32 m of level ground |
| 23 | The Weald seen from a shoulder | 763.6 m | a peak |
| 24 | A dead carter under an overhang | 776 m | the zone's ground; 10 m of level ground |
| 25 | The Smoking Crack | 786.5 m | the Smoking Crack; 32 m of level ground |
| 26 | Cart iron in a gully | 832.6 m | a peak; 10 m of level ground |
| 27 | Orlen seen from a western shoulder | 803.9 m | a peak |
| 28 | The West Watch | 764.7 m | the zone's ground; 32 m of level ground |
| 29 | A milestone on a paved loop | 742.2 m | the zone's ground; 10 m of level ground |
| 30 | The Carters' Chapel | 836.5 m | the zone's ground; 32 m of level ground |
| 31 | An ork-gnawed ox yoke | 570.1 m | the zone's ground; 10 m of level ground |
| 32 | The Dodgers' Hole | 514.6 m | the zone's ground; 32 m of level ground |
| 33 | A cairn with a pole and a rag | 689.8 m | the zone's ground; 10 m of level ground |
| 34 | The Stone Men | 876 m | a peak; 32 m of level ground |
| 35 | A carter's shrine in a rock niche | 811.4 m | the zone's ground; 10 m of level ground |
| 36 | The Second Basin | 785.5 m, under 5 m of water | the basin's tarn; 32 m of level ground |
| 37 | Marrowkites over the Climb | 570.3 m | the Climb's cliffs |
| 38 | Ledge-goats above the switchbacks | 548.5 m | the west water |
| 39 | The Dodgers above a narrow place | 516.5 m | the zone's ground |

## Z13 · The Weald

The Weald: the Weald Steps dropping 120 m from the Marrow to the Standing Dead, then forest rolling east from about 400 to 330 m in long ridges, two streams, the Moot-ground and the edge posts on the Grass.

Lowest 328.8 m, highest 542.1 m; 1% of the zone is under water.

**The land, form by form**

- **the Weald Steps** (cliff): The Weald Steps, down from the Marrow (atlas).
- **a long ridge** (ridge): New: the forest's long ridges.
- **a long ridge** (ridge): New: the forest's long ridges.
- **the Green Tongue's stream** (river): New: a stream down the Green Tongue (zone sheet) and on south.
- **the east stream** (river): New: a stream east of the Moot-ground.
- **the Old Moot's hollow** (hill): The Old Moot (zone sheet), in a hollow.

**Running water**

- **the Green Tongue's stream**: 1487 m, its surface from 392.7 m to 342.4 m.
- **the east stream**: 1369 m, its surface from 358.9 m to 329.8 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The Weald Steps: from the Marrow Passes (Z12) | 520 m | the zone's ground; 18 m of level ground |
| 2 | The Standing Dead | 404.6 m | the zone's ground; 52 m of level ground |
| 3 | The dead-edge wolf, following | 390.1 m | the zone's ground |
| 4 | The Deer Yards | 388.5 m | the zone's ground; 52 m of level ground |
| 5 | The hard line: grey, then green | 385 m | the zone's ground; 10 m of level ground |
| 6 | The Swathe | 371.1 m | the Green Tongue's stream; 52 m of level ground |
| 7 | A steading burned out | 382.2 m | a long ridge; 10 m of level ground |
| 8 | A steading | 377.8 m | the zone's ground; 52 m of level ground |
| 9 | A name-post at a clearing's edge | 370.6 m | the zone's ground; 10 m of level ground |
| 10 | Smoke from charcoal clamps | 368.1 m | a long ridge; 10 m of level ground |
| 11 | Pitch-boilers at their kilns | 356.5 m | a long ridge; 10 m of level ground |
| 12 | The Moot-ground | 345.1 m | the east stream; 52 m of level ground |
| 13 | Steaders watching the west | 342.9 m | the east stream; 10 m of level ground |
| 14 | The edge posts | 336.7 m | the zone's ground; 52 m of level ground |
| 15 | The Grass beyond: off this plan | 331.5 m | the zone's ground; 18 m of level ground |
| 16 | A name-post at a clearing's edge | 374.2 m | a long ridge; 10 m of level ground |
| 17 | A charcoal clamp, cold | 362.4 m | the Green Tongue's stream; 10 m of level ground |
| 18 | The Old Moot | 343.3 m | the Green Tongue's stream; 32 m of level ground |
| 19 | The hard line seen along its length | 447.1 m | the zone's ground |
| 20 | A dead traveller, the wolf's work | 475.8 m | the zone's ground; 10 m of level ground |
| 21 | The Unclaimed Post | 495.4 m | the zone's ground; 32 m of level ground |
| 22 | A pitch-boiler's sledge | 349 m | the east stream; 10 m of level ground |
| 23 | A blazed tree with a steading's mark | 358.6 m | the east stream; 10 m of level ground |
| 24 | The Trade Stone | 360.3 m | the zone's ground; 32 m of level ground |
| 25 | A cairn of cut logs with a cache | 355 m | the zone's ground; 10 m of level ground |
| 26 | The Standing Dead seen from inside | 346.5 m | a long ridge |
| 27 | The Hollow Oak | 337.9 m | the east stream; 32 m of level ground |
| 28 | A fallen name-post | 393.5 m | the zone's ground; 10 m of level ground |
| 29 | The Fire-Break | 410.9 m | the zone's ground; 32 m of level ground |
| 30 | A steaders' watch-seat in a tree | 383.3 m | the zone's ground; 10 m of level ground |
| 31 | The Cut Name | 389.3 m | the zone's ground; 32 m of level ground |
| 32 | A deer skull on a branch | 411 m | the zone's ground; 10 m of level ground |
| 33 | The Green Tongue | 380.2 m | the Green Tongue's stream; 32 m of level ground |
| 34 | A teal-gut file in the Deer Yards | 384.6 m | the zone's ground |

## Z14 · The Hoar and the Bald Hills

The Hoar: tundra falling gently north from the Cold Edge's foot (215 m) to about 150 m, the Bald Hills' rings on their tops, frozen lakes.

Lowest 139.9 m, highest 220.3 m; 10% of the zone is under water.

**The land, form by form**

- **the bald hilltop** (hill): The bald hilltop (atlas).
- **the great ring's top** (hill): The great ring and the flat stone, on a flat top (atlas).
- **the smaller rings' top** (hill): The smaller rings (atlas).
- **a bald hill** (hill): New: another of the Bald Hills.
- **a frozen lake** (lake): A frozen lake, crossed on the ice (zone sheet).
- **a frozen lake** (lake): A frozen lake seen whole (zone sheet).
- **the Fishing Lake** (lake): The Fishing Lake (zone sheet).
- **the shore's lake** (lake): New: the lake whose shore the Shore Camp keeps.
- **the Stone Tents' knoll** (hill): The Stone Tents (zone sheet).

**Still water**

- **a frozen lake**: level 190.8 m.
- **a frozen lake**: level 190.5 m.
- **the Fishing Lake**: level 150.8 m.
- **the shore's lake**: level 145.9 m.

| No. | Place | Height | Stands on |
|---|---|---|---|
| 1 | The Cold Edge: from the Scald (Z7) | 215 m | the zone's ground; 18 m of level ground |
| 2 | The Hoarfolk cairns, a carved antler on each | 209.5 m | the zone's ground; 52 m of level ground |
| 3 | Hoar-bears on the ice | 204.1 m | the zone's ground |
| 4 | A frozen lake, crossed on the ice-walkers' line | 186.8 m, under 4 m of water | a frozen lake; 10 m of level ground |
| 5 | An ice-walkers' sign | 191.4 m | the zone's ground; 10 m of level ground |
| 6 | A Hoarfolk camp | 185.7 m | the zone's ground; 52 m of level ground |
| 7 | Herd bones, left unburied | 182.6 m | the zone's ground; 10 m of level ground |
| 8 | The bald hilltop | 205.2 m | the bald hilltop; 52 m of level ground |
| 9 | The great ring and the flat stone | 180.1 m | the great ring's top; 52 m of level ground |
| 10 | The smaller rings | 185.7 m | the great ring's top; 10 m of level ground |
| 11 | The sea ice, further north: off this plan | 153 m | the great ring's top; 18 m of level ground |
| 12 | Herd bones, left unburied | 164.3 m | the zone's ground; 10 m of level ground |
| 13 | A Hoarfolk cairn with a carved antler | 161.6 m | the zone's ground; 10 m of level ground |
| 14 | An ice-walkers' sign | 157.6 m | the zone's ground; 10 m of level ground |
| 15 | The Shore Camp | 150.9 m | the zone's ground; 32 m of level ground |
| 16 | A frozen lake seen whole | 185.5 m, under 5 m of water | a frozen lake |
| 17 | A dead fisher by an ice hole | 194.5 m | the zone's ground; 10 m of level ground |
| 18 | The Herd That Lay Down | 187.3 m | the zone's ground; 32 m of level ground |
| 19 | A sledge with a broken runner | 207.6 m | the zone's ground; 10 m of level ground |
| 20 | Hoar-bear tracks along a shore | 210.7 m | the zone's ground; 10 m of level ground |
| 21 | The Stone Tents | 220.3 m | the Stone Tents' knoll; 32 m of level ground |
| 22 | A tent ring of stones | 184.8 m | the zone's ground; 10 m of level ground |
| 23 | The Sledge Train | 178.1 m | the zone's ground; 32 m of level ground |
| 24 | The Bald Hills seen from the east | 205.7 m | the zone's ground |
| 25 | The Warm Stone | 199.5 m | the zone's ground; 32 m of level ground |
| 26 | A cache under a boulder | 199.8 m | the zone's ground; 10 m of level ground |
| 27 | The Winter Hut | 205.6 m | the zone's ground; 32 m of level ground |
| 28 | A line of small cairns across the ice | 166.8 m | the zone's ground; 10 m of level ground |
| 29 | The Fishing Lake | 145.8 m, under 5 m of water | the Fishing Lake; 32 m of level ground |
| 30 | Sledge-men at a bone-camp | 178.6 m | the zone's ground |

## The count

28 zones, 911 places, 252 forms written by hand (and the fen's ways), 34 rivers, channels and coombes, 18 lakes, meres, tarns and ponds.
