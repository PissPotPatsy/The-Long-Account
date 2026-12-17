# Everyone and everything in 3D (road map 4b; O48, O51)

The owner, 14 Dec 2026, 22:05 Detroit time: "I do want everyone and everything to be 3D. spend as much time working on all the 3D
assets that you possibly can. I want this too look really really good." And at 21:59: "the image of the bell road country has a lot
of black empty space, I dont like that. the space has to be filled in with something."

## How it is built

- **No imported models, no build step (O22).** Every figure is built in the browser by the game's own code, from its own shapes, with
  its own textures painted on canvases. three.js draws it, as it draws the rest of the world.
- **People** (`game/js/body.js`): a skeleton of nineteen bones (hips, spine, chest, neck, head, both shoulders, arms, forearms, hands,
  thighs, shins and feet). The skin is swept ring by ring along the bones and bound to them, so knees, elbows and the waist bend as
  one surface. Over the skin: the under-tunic, the coat (ring mail, scale, mail or wool, with its skirt over the thighs), the belt,
  an apron, a scarf or a kerchief, boots, and a cloak hung from the shoulders on bones of its own that swing behind a walk. The head
  is modelled from its profile: jaw, cheeks, brow and nose shaped into each ring, eyes, brows, ears, mouth and hair (cropped,
  thinning or tied back).
- **What they hold** follows the gear (G1): the right hand, the left (a shield on the forearm, or a weapon), and the weapon carried
  at the back. Swords, the bill, the maul, spears and stakes, knives, axes, crossbows, bows, slings and the round targe are each
  made here. On a two-handed weapon the left hand reaches for the haft by itself (two-bone reach from the shoulder).
- **The moves** are posed from the same phases the drawn figures used: idle with breath, ready, walk, run, attack, hurt and fall. A
  blow is shaped by its weapon: an overhead swing for the maul, a thrust for the bill and the stake, a cut for the sword, an aim and
  a loose for a crossbow or bow. Its wind-up, strike, stop and recoil are timed to the weapon's weight (O46, `gear.json` "blows").
- **The ground** (`game/js/cover.js`): the country is cut into 16 m squares. Each square near the camera is filled by its own seed,
  the same each visit: in the hills winter moor-grass in clumps, short grass, heather, dead bracken, rushes in the wet, stones,
  scree and moss; in the fen sedge, rush, peat hags and water-moss. Nothing grows on a way, in a land, in a house or in deep water.
- **No black anywhere (O48):** where nothing stands the view is the weather's haze, and the land goes on 1.5 km past the country's
  edge under it, rising into far ridges in the hills and lying low and wet in the fen.
- `game/three.html` shows the three side by side under a game light, turning, with every move on a button.

## Done (sitting 96)

- Rafe, Merrick and Edda in 3D, in the country, the fights and the beats (`?flat` keeps the drawn figures, for comparison).
- The ground cover in every country; the land past the edges; the haze for a background.
- The Greymaw and the yellow dog in 3D (`game/js/beast.js`): a four-footed skeleton of twenty-one bones (hips, back, chest, neck, head, jaw, a three-bone tail, three bones and a paw to each leg), a deep chest and a tucked belly, the long muzzle and the jaw that opens on the bite, one ear up and one torn and folded, the collar grown into the neck, a matted coat painted here; walk, trot, stalk with the head low, the lunge and bite, hurt, and the fall onto its side. The yellow dog's near forefoot is white.

## Done (sitting 97)

- **The three refined:** the head is now sculpted (`makeHead` in `body.js`): a skull with a jaw that squares before it narrows to the chin, a brow ridge, eye sockets, the bridge and tip of the nose, cheekbones, lips; warmer at the cheeks, nose and lips, darker in the sockets, and the short beard's shadow on Rafe and Merrick; eyes with an iris, a pupil and both lids; brows; ears with their rims; hair as a second skin over the skull with its own line (cropped, thinning, tied back with a knot). The trunk now has the breadth of the shoulders and their slope to a fuller neck; the shards at the shoulders are gone. On a two-handed weapon the left hand takes the haft only when ready or striking.
- **The folk in 3D:** every drawn folk figure whose look the game holds (the Watchhouse's and the Bell Road's people, the Gutter Kin, Old Edrin with his white beard and bib, his runner with her staff, Ossa Denn's apron, Sere's stick, Brik's frame, Sella Morn's rod, Luke Hesketh's spear, Oren Vale's mail, the queue's pails and jars, W11's boy small and barefoot with the table knife, Lew Ashby with his axe) is a body built from its own colours and marks. Off-screen figures are no longer drawn, and each head is three draws, so a crowd stays light.

- **The goblin and the ork in 3D**, built on the people's skeleton because they stand and carry, from the bestiary alone: the goblin small, narrow, stooped, long in the forearm, grey-green, its eyes large and gold where they take the light, one ear tall and swept back and the other torn and folded, a rag and a stolen knife; the ork tall, heavy-boned and deep-chested, grey, a wide jaw with heavy lower teeth, a heavy brow and small eyes, a Watch shield and a cleaver (the shield gone when it is split).
- **The fen's reeds and sedge in 3D** in place of the drawn tufts: twenty thousand reed clumps and eighteen thousand sedge, each turned its own way.
- **The Blind Quarry-Troll and the Blackfen Ogre in 3D**, from the bestiary alone and built at its heights (the troll 2.60 m hunched,
  the ogre 3.05 m stooped; neither is scaled again in the game). The troll: huge forearms and fists, short thick legs, a hump of
  shoulder round a low broad skull with a brow like a ledge, two shallow pits and no eyes, wide folded ear-flaps, and a hide caked
  in plates of stone dust and lime; it pounds with both fists. The ogre: long arms, short bowed legs, the head low between the
  shoulders, a sloping brow, a broad flat nose, small deep eyes, an underslung jaw, folded grey hide crusted with ash and mud, nothing
  worn, and a stripped tree limb that hangs from its fist. New body controls for big frames: head size and sink, neck, hump, arm
  and thigh girth, fists, leg length, crust textures, and weapon scale. `three.html?solo=troll` (or any kind) shows one alone.
- **The gallery-crawler (the Roofed Mile animal) in 3D**, first pass, from the bestiary's witnessed traits alone: about 2.2 m long
  and 1.0 m at the shoulder, pale and nearly hairless, the forelegs too heavy for the rest of it and thick at the joints, the
  hindquarters crouched low, claws, a wet nose, and a head that turns on its own while the body waits. No tail, ears or eye colour
  are witnessed; it has none of the first and small flat ears and dark eyes (new). The beast builder now takes girth, foreleg
  weight, hind height, muzzle and skull size, ears, tail, claws and a hairless hide. Still to do: the upper legs read as flat panels.
- **The peat-boar in 3D**, from the bestiary: 0.88 m at the shoulder, a deep barrel on short legs, the head carried low, a long
  snout ending in a blunt disc, tusks, a bristle crest down the spine, a thin tail, and a hide caked in peat. Small pricked ears and
  small dark eyes are a pig's own (approved under O52). The beasts' leg tops now tuck into the body (no flat panels on the crawler
  or the Greymaw), and a long muzzle is scaled with the animal's size.
- **The slabfleece in 3D**, from the bestiary additions: a ram 0.9 m at the shoulder under a fleece felted into grey slabs a hand
  thick that fall from the spine and hang to the ground, thin black legs, a dark face, and pale horns grown round twice and in toward
  the skull, the right one closed over the right eye (its blind side in the turns). The ewes use the same body smaller.
- **The gravenback in 3D** (it was a baked sprite): long and low on four thick upright legs, the shoulders above the hips, a ridge
  of eleven pale horn plates each cut with three grooves, two short grasping forelimbs folded under the chest, a short thick tail,
  and O43's head: larger, the jaw muscles bulging behind the eyes, large teeth.
- **The lych-rook in 3D**, its own small skeleton with wings: a heavy black bird 0.45 m long, ash bloom on the black, a bare
  bone-white face round the bill, ragged feathered thighs, the wings folded along the body when it walks and beating when the flock
  gets up. **Lighter:** every 3D body now draws once per material, not once per part, and the beasts are no longer drawn off the
  screen (a flock is 24 birds; the slabfleece's slabs and the gravenback's plates were dozens of draws each).
- **The clapperhang and the fluecowl in 3D**, each a chain of seven bones with no legs. The clapperhang: a pale wet body 2 m
  long hanging from its upper pair of black hooks, the lower pair folded against it, the round mouth and the two hound-ear flaps at
  its lower end; it sways, inches on the rope, and whips its lower end to strike. The fluecowl: a soot-black wrinkled tube from the
  flue that flares to 1.4 m over the fire, ribbed underneath with pale gills that pulse.
- **The described people drawn as themselves (O52), first pass.** `tools/gen_looks.js` reads each description's dress and what they
  carry into colours, garments and kit for the 3D builder (`game/js/people-looks.js`; an explicit `wear` in the data wins); a person
  the looks describe is built from them (`person-<key>`): height, build, skin, hair and its style (new: bun, braid, shorn, shaggy,
  long, loose, tonsure), beard, eyes, jaw, brow, nose, cheek and skull width, the coat's length, apron, shawl round the shoulders,
  kerchief, cloak, mail, and what they hold. In the game every named person with a description is now drawn as them (seven at the
  Watchhouse alone). `three.html?people=a,b,c` shows a lineup; `?solo=person-<key>` one. **Still to do (the deep polish, O53):** faces
  told apart more strongly, hair shapes beyond the one cap, and the marks drawn (scars, burns, the Ring-Drawer's dots, Ottor's
  missing brows, Gil's wooden leg).
- **The depth of field on high ground**: the focus was measured to a point 1 m above sea level, so on the highland (about 95 m up)
  everything near the party was blurred and the beasts showed as pale ghosts. It is measured to the party's own ground now.

- **The sinkbreath's mound (sitting 99).** No longer a flat disc: a sculpted turf hummock (`setSinks` in `game/js/region.js`)
  near the ground's own colour, dead grass on its crown, and seven lens-shaped slits on its downhill side (found by sampling the
  land's height), the lungs under it. When it breathes the dome rises and falls a little and the slits open; the flat grass on it
  tilts. It is a place, not a beast, so it keeps the bestiary's "it does not move".

- **The deep polish (O53), first part: faces, hair and marks (sitting 100).** Every human head is now MakeHuman's base head (CC0, O54;
  `tools/bake_head.py` writes `game/js/head-mesh.js`), shaped per person in `body.js` (`makeHumanHead`): sex and age from the entry
  (a child's face is a child's), and the jaw, brow, nose, cheek and width numbers driving the head's own targets hard, with a dozen more
  (nose hump and point, mouth width, lips, chin, forehead, eye spacing and size, brow angle, ears, head shape) taken from the person's name,
  so no two faces match. Each face has its own painted map: pores, forehead lines, crow's feet, the fold from nose to mouth, weather in the
  cheeks, freckles, and the marks the descriptions name: Hesh's seam (and the left of his mouth pulled up) and torn ear, Rauth's jaw scar and
  flattened nose, Jerrit's scarred nose, Tilde's salt scar, Agna's and Marda's burns, Jed's frost scars, the Ring-Drawer's dots, the
  Net-Mother's chin lines, Ottor's and Crowder's missing brows, Rafe's split brow, Yaresh's paler eye, Bede's milk-white eyes, spectacles
  for Oake, Elsin and Mara Venn, soot, stone dust and flour where the entry puts them. Hands take their colour (ink, lime, soot, oil, red,
  earth, burns); two and three lost fingers shorten the hand; Gil Rudd walks on a wooden peg below the right knee. Hair is each style's own
  shape over the head's real skull (receding and thinning with age, a tail for tied hair, a fall for long hair, a fringe for shaggy), and
  beards grow along the jaw with a moustache, short, ordinary or long. Undyed cloth is drawn from the sheep's own shades and the common
  dyes, a different one for each person. `three.html?front` lights a portrait from in front. New, not ruled on: every shape and colour.

- **The deep polish, second part: shoulders and hands (sitting 100).** A person's shoulders now round over the deltoid and slope up to
  the neck instead of sitting as a flat shelf; the arms and the coat's short sleeves start inside the shoulder so their caps no longer
  square it off; the trunk is rounder in section; hands are flat, a palm's breadth front to back, with a thumb. Beastmen keep their own.

- **The light, first part (sitting 100, O54).** `game/js/post.js`: ambient occlusion from the depth at half size (twelve taps, a
  reach of 0.45 m, so a foot, a stone, a wall's foot and a fold of ground darken where they meet), edge smoothing in the last pass (the
  frame has no GPU smoothing), and a grade of each country's own laid on after the tone (`frame.grade`, set in `region.js`): the Causeway's
  fen cool and damp, the Bell Road warmer, the highland edge cold and clear. Brightness is kept within a few per cent of before.
  `?noao` and `?nograde` show the frame without them. New, not ruled on: all of it.

- **The sun's shadows (sitting 101, O54).** `game/js/region.js`: a 1024 shadow map 32 m across that follows the party, drawn once a
  frame before the world (`post.js`; not in the meres' mirror); every figure casts, and so do the ground cover's stones and shrubs
  (`cover.js`); the land, walls, growth and everything lit takes them. The sky's share of the light is lowered and the sun's raised
  (1.7 and 0.9 to 1.45 and 1.4), so shapes model from the sun's side at the same overall brightness. Near the party Edda's lamp still
  carries most of the light, as it should. `?noshadow` leaves only the round shadows underfoot. No cost to be measured on the software GPU.

- **Coats, and every limb turned the right way out (sitting 101).** The sweep builder wound a part's faces outward only when its rings
  ran upward, so arms, legs, hands, boots and aprons (all swept downward) had been drawn inside out, showing the far wall's inside and
  lit wrongly: every part now faces out, and limbs, the troll's and the ogre's bulk among them, are shaded as solids. A wool coat now has
  sleeves to the wrist, a little open at the cuff (mail, scale and rings keep the short sleeve); its skirt falls by the description's
  length (a short coat to the knee, a gown or robe to the calf, flaring); aprons show. Beastmen keep their own cut.

- **The novel's wounds, bound (sitting 101).** `body.js` `wound()`: a linen wrap with the old stain through it, tied to the limb's
  bone. Merrick's eel bite in the calf from chapter 6 and Edda's thigh from chapter 27, the only wounds the novel gives the three; the
  game puts them on from the chapter the story has reached (`region.js` `dress3d`). The left leg is new.

- **The beasts the right way out (sitting 102).** `beast.js`'s sweep had the same fault as the bodies: its walls faced inward, so every
  beast built there (the Greymaw and the yellow dog, the boar, the slabfleece, the gravenback, the gallery-crawler, the lych-rook, the
  clapperhang, the fluecowl) showed the inside of its far side and looked hollow and flat. Each part now tests its widest ring and turns
  its walls out, and each end cap faces along the part. Measured: the pixels that change when the beasts are drawn double-sided fell from
  4,000 to 27,000 a beast to 19 to 3,200 (what is left is ears, plates and other open sheets, as intended).

- **V1, the new ground, first part: the uplands (sitting 102).** The Bell Road country (Z2) and the highland edge (Z1) now lie as the
  lie of the land designs them (`data/relief/`, `game/js/relief.js`, loaded by `region.html`): the zone's design is compiled at load,
  sampled on a 12 m grid over the country (clamped to the design's frame) and softened over about 50 m, and that is the broad lie under
  everything (`upLow0` in `region.js`). The country lays its own roads, tracks, places, walls, lands and small swells on it as before.
  Heights are now the design's: Z2 from about 150 m at Coldbarrow's road down toward the fen, Z1 from the ledge at about 280 m down to
  Coldbarrow at about 150 m. The relief's rivers, lakes and pads are softened away for now (the country draws its own water). Cost: 0.35
  to 0.5 s at load on the software GPU. `?oldground` shows the old straight fall. The fen (Z3) is next.

### The fen on the lie of the land (sitting 103)

Z3 takes the design too, without moving its water: the design's Causeway bank, 3.4 m, is the fen's own level, so everything at or
below it (the water at the fen's old level, the Causeway, the drowned inns, the Lantern's mere, the south) stays as the beats were built
on it. Ground the design puts higher rises by the difference, softly at first: the Watchhouse's rise about 3.5 m over the Causeway,
Moss Hythe and the burning moss 6 to 8 m, the Bell Road's foot about 11 m. As it climbs the standing wet dries out, as the atlas's
"firmer ground" of the north edge has it. The atlas keeps the Long Stable's piers going off into the reeds near water, so a wet arm
from Withy Bottom to the stable keeps the fen's level there (new). Houses, lands, ways and the Burning Bank (as deep under the risen
ground as before) take the same lift; reed grows by the ground's own wet. `?oldground` shows the old fen.

### Buildings, first part: masonry (sitting 103)

`masonry.js` gives the house builder what makes stone read as stone at eye height: each wall piece coloured by its height (damp and a
little green-brown to about 0.9 m, a roofless wall a little paler at its head, every piece its own tone), a plinth course 0.32 m high
standing 7 cm proud along the outer walls (broken at the doors), quoins at every outer corner (dressed, paler blocks laid long and short
in turn, 5 cm proud of both faces; on a ruin's top floor only to half its height), and ash drifted against every outer wall, crest high
and low along it, thinning at the ends, deepest on the north-west face, none against a house that stands astride its road. The quoins
and plinth go down with the walls when the camera cuts them. New by rule: every size and colour.

### Buildings, second part: masonry everywhere, roofs and doors (sitting 104)

`dress()` puts quoins at a walled rectangle's corners and ash along its faces (broken at its doors), for any builder: the Bell Road's
towers and their chapels, the upland lands' houses, the fen's drovers' hall and turf hut. Quoins are plain dressed blocks, each its own
tone, paler than the coursed wall, so the corner reads as cut stone. `roofPanel()` gives a roof slope a sag deepest at its middle and two
to four mended patches; every whole roof gets a ridge and eaves boards (turf and heather roofs a ridge of their own stuff). The zone
houses' outer doors have a lintel stone, jambs laid long and short and a threshold slab. Each builder draws its masonry from its own
dice, so no prop, person or spot moved. New by rule: every size and colour.

### Props, first part: the Watchhouse's door (sitting 104)

The barter board is a readable prop: its five lines from `items-and-texts.md` 23 chalked on three dark planks, the board on two posts by
the door, its text filtered smooth so it reads at the door. The nail shrine (the faiths) is bent nails, some rusted, driven into the
joints beside the door, and a small ledge with loose nails on it. The ash-post's thirty notches stand as before.

### Props, second part: the Watchhouse's words and hall (sitting 105)

Words the lore gives are cut into the faces it names, as decals of grooved letters with a lit lower edge: THE CROWN DID NOT on the lintel,
1.35. DO NOT WIDEN. in the inside jamb, the nail shrine's words on a small board over the nails. The ash-post has thirty notches and a
gap for the missing year. The hearth has a soot-black fireback, a soot stain up the east wall and a kerb of stones on its plinth; the tally
room keeps the nail holes and paler stone where the salt bin stood. Decals on walls the camera cuts go with the wall.

### Props, third part: the Watchhouse's yard (sitting 106)

Each yard thing is drawn from what the lore says of it, at the spot its place already gave its prop: the Naming Stone a flat slab on three
footing stones with a pale worn top and the three new names scratched in three hands over older ones worn past reading; the gallows
post squared, rotted at the top, its arm's mortise empty and an iron staple left; the Outside Fire a ring of fourteen dark stones and
seven hollows of pressed pale grass lying out from it; the doorstep due's rag and stick in the low box; the Causeway marker leaning, its
words cut; the drain's stone mouth at the yard ditch.

### Props, fourth part: the Watch's words (sitting 107)

`fenWords()` stands the three outlying texts of `items-and-texts.md` 4.2 by the places they name: the choke-point wall's three lines on a
short stretch of dressed road wall west of the orks' rubble, the Spore Hollow board stuck upright on two stakes at the Hollow's east edge,
the feeding-ground stake with a cow skull and LEAVE on the way up to the Long Stable. In the Watchhouse, the Crown's three lines go on a
panel over the lintel, the winter tally is cut in the north wall's inner face, and KEEP THE LAST COAL on the hearth plinth's face.

### Props, fifth part: the Bell Road's words, and the Roofed Mile mended (sitting 108)

`game/js/words.js` (new) paints each text or picture on a canvas with its own dice; `region.js` lays it where the lore puts it.

- **The Roofed Mile's travellers' walls:** four recesses by z2-11 carry readable cuts in several hands over a ground of worn initials and
  strokes: the atlas's boat, hand, a family's children with their ages (the Barrowby children) and cart, with names, dates and lines that
  are all new. The old cuts date by the quays' years of the Compact (Y.), the later ones by S.
- **The Roofed Mile mended.** Every piece of the gallery had been laid a quarter-turn out (`B` passed the road's heading where a box's
  length needed the heading less a right angle), so the recesses' back walls stood edge-on and the arch rings and vault lay across the
  road. The ground's six-metre grid and the far skirt's thirty-metre grid also sloped up through the arcade from the hill, burying the
  inner wall. Now the walls, arches and vault run along the road, the hill starts a ground cell behind the inner wall, and the coarse
  grounds under the gallery drop to its floor first.
- **Halwen House's chapel:** the carved hand over the outer door redrawn as a relief, the fist closed round the flame's foot, the fingers
  polished pale by touching, the flame's tip chipped (atlas; `halwen-house-private-chapel.md`). Inside, from that file's own words: the
  covenant recess beside the altar, its upper promise almost untouched and its lower scratched through to the stone, with the easily
  missed line at the foot; the memorial wall on the servants' side with MERET - LAUNDRY, OLD TAV - CARTER, a name struck past reading,
  HE CAME BACK and NOT FOR US, crowded with initials (new).
- **Darnel Cross:** the sign painted, a yellow sheaf and a white horse whose head and neck have gone to the bare boards; Ossa Denn's
  charcoal on the split beam, a stroke across the crack and a date for each year from S.24 (the years after S.24 new); the beam a paler oak.
- **Saint Vey's Fold:** the painted sky drawn to the ceiling's own shape (it had been one small picture stretched over 79 m of planks): blue,
  clouds, swallows, one gold sun with a face over the middle of the room, flaking, the plank seams along the room.
- **The Watchhouse:** the Roofed Mile board's copy nailed up inside on the north wall beside the winter tally, its five lines as the
  archive gives them.
- Coldbarrow's gate already carries SOUTH and its line (an earlier sitting); the fifth pier has no words of its own in the lore beyond the board's.

### Props, sixth part: the chapel's figures, the kiln's dead man (sitting 109)

- **Halwen's Chapel of the Kept Hand, inside** (`keptHandChapel`; `lore/halwen-house-private-chapel.md`, which calls itself proposed
  lore): five carved figures in shallow niches, each with a strip of cloth tied over its eyes, nose and mouth. Saint Edras stands
  behind the altar with his closed hand raised and a flame above it. The woman with the water vessel and the watcher with the
  shuttered lamp are on the uphill wall; the kneeling soldier with his shield and the child holding an adult's empty glove are on the
  east wall. The rail is sawn away but for the gate's two uprights, one with the pale scar where a hand rested, and its posts' pale-cut
  stubs. The family's padded kneelers are there, the altar's corners are worn pale, its lamp hollow is empty, and a patch of its base
  has been broken open and put back. Behind it lie two pins, a bead, a folded cloth, a child's cup handle, bent nails, and one cleaner
  nail wrapped in pale thread. New: where each niche is, every shape and size, the cloths' colours.
- **The Split Kiln:** the dead man's place (the atlas's own new site), his long draw-rake, shovel, riddle and bar under a low heap of
  lime by the working kiln's draw-hole, the oldest layers crusted, lumps and dust where each year's lime was thrown; and sea-shells in
  the chalk cut's faces (atlas). New: which side of the draw-hole, the tools, the shells' kinds and count.
- Edrin's bell in its frame with its tongue bound in felt, Rook's Stair's inspection board and chalk marks, and Coldbarrow's smithies'
  tools and gate words were already drawn; the lore gives none of them words beyond what is there.

### Props, seventh part: the Bell Road's rooms (sitting 110)

- **Halwen House:** the dining table's surviving half is still laid. Plates are set along it, each with the cleaner wood where its knife
  and fork lay and were taken: the atlas's "the dining table still laid for a last meal, the silver gone and the plates left", put on
  `halwen-house.md`'s table cut in half and wedged under the beam. One of the narrow cabinet's chipped cups holds hardened candle grease,
  with a spoon worn thin beside it. The remaining stair rail has USE BACK STAIR scratched on its underside. The room nobody claims has its
  door unlocked, with a latch and no lock, standing a hand's width open on the dark; nothing is drawn behind it, because what is inside is
  the owner's to decide.
- **The Last Gardens' storage shed:** a trestle where each sack is slit, probed and tied again. A slit sack lies with its grain spilled,
  with an iron probe and a sieve beside it, and the inspected sacks stand along the wall with a chalk stroke on each.
- **Darnel Cross's common room:** seven households' spaces either side of an aisle under the split beam, behind dark grey blankets hung
  in folds on cords and half drawn across their fronts. Each space has a pot and a bed-roll. The one shared hearth is at the aisle's east
  end, and the stair to the upper floor has boards nailed across it.
- **The Bell-Tender's House:** the roof drain's spout under the eave, choked with ash and moss, with the rods and hook Edrin cannot use
  leaning under it, and his father's stroke-book on a stool by the warm room's fire.
- New: how many places are laid; the trestle, the tools and the chalk strokes; the spaces' plan; the hearth's and the stair's places;
  where the book and the rods are.
- The drawing room and the garden office's swollen door are left as they were: the lore names nothing more in the drawing room, and the
  office's door has no wall of its own in the built wing.

### Props, eighth part: the highland edge's marks, the drovers' benches (sitting 111)

- **The Hewers' Cross (z1-23)** had not been drawn: the place-props rule looked for "stone cross" and its sheet says "the cross". It now
  stands where the road meets the hewers' old track (atlas). Its cold-light mark is worn into its face, three short strokes and a ring
  (the Z1 book, Q15), drawn pale enough to show in poor light.
- **The Charter Stones' first post:** the lead seal let into its top, stamped with the Crown's mark (site-z1-59-1).
- **Coldbarrow:** the best tools in the smithies' racks carry a glim-wright's mark, shown as a faint cold sheen where it is cut (atlas).
  The blood channels are now red-brown, as the atlas says they still are after thirty years.
- **Bellwether Yard's drovers' hall (Z3):** the three benches carry the drovers' marks and their dogs' names, cut by different knives
  (atlas). The names (Gyp, Ranter, Fly, Jess, Shep, Wisp, Floss, Corrie, Bess) and the marks are new; each name was checked against the
  lore.
- Already there and left as they were: the fortified store's troughs, stores and five beds, the fixed anvil, the working hoist and its
  chain, the slaughter quarter's roofs and hanging racks, the Warm Skeps' house marks, Wilmot's gatepost notches, and the gate's SOUTH.
- New: the mark's strokes and wear, which tools are marked, the seal's size, the dogs' names and the marks.

### Props, ninth part: the fen's rooms (sitting 112)

- **The toll house (z3-36, causeway-7):** the bar's lifting chain runs from the bar's end to a ring on the wall beside the gate. The
  toll table stands against the north wall with the Watch's salt measure (a crust of salt in it), a notched tally-stick and a dish.
  The hearth has a stone breast with soot up it, a smoke hood over the fire and the flue going up black: what the sheet says to look up.
  A stool stands by it with a blanket folded on it, for whoever sits up with the fire. Gnawed holes at the wall's foot by the nest are
  where the scratching is.
- **Saint Ebbe's (z3-33):** the targe hangs over the door (atlas). By the door inside are the pitch pot and seven tallow torches (the
  sheet), and the cleaner's broom (new). The swept floor has a season's dust at the walls' foot. The vestry press is locked with a
  hasp and padlock. The oil store holds three jars on a plank, with the rings where others stood. The bell-cote on the west gable is
  empty, with the iron bar the bell hung from (the bell is buried in the yard, S.1). Wilkin's grave has a carved wooden horse in place
  of a headstone, the wood gone grey and one foreleg broken short.
- **The Drowned Lantern:** its front steps go down into the water in front of the taproom, green-black where the water reaches (the
  atlas: "water lapping its front steps"). The brew-cellar has three old tuns standing in the black water, staves afloat, and eels'
  backs breaking the surface with a ring round each. The healer's needles lie in a cloth roll by the Watchhouse's rope.
- **The Warm Rows (the Burning Bank):** every room has a reed mat hung on its back wall (atlas: "hangings of reed matting"), sleeping
  mats on the floor with a blanket rolled at the head, a pot on three stones at the cooking hole's lip, peat-bricks stacked by the
  wall, and in every other room bog-oak bowls on a plank. A mat hangs rolled half up over each doorway. The matting is drawn by
  `reedMat()` in `game/js/words.js`.
- **Greymaw tracks on the hollow's rim (z3-52):** before this, no rule matched its sheet's words. The tracks now go round the rim in
  an arc of 26 prints, and none go in.
- **Already there and left as they were:** the taproom's bar, tally wall, fire and tables; the dry cellars' salt and rope; Moss Hythe's
  cut faces, bog-oak, stack, hut, sink with Amis's slane and the cutters' cairn; Bellwether Yard's pens with their gateposts numbered in
  strokes, the bell post and its empty yoke, the wash and the strays' fold; the Warm Rows' cooking holes and reed in the doorways.
- **Not in Z3:** the Nine Stakes is in Z4 (`data/areas/z4.json`), so its nine notched stakes wait for the Z4 pass.
- **New:** every count, place, shape and colour above that is not quoted from the atlas or a sheet. Also new: the broom, the tuns, the
  horse's look and its broken leg, the tracks' count and curve, and the weave of the matting.

### Props, tenth part: the Bell Road's small sites; door frames retired (sitting 113)

- **The sweep (Z1 and Z2).** Every place whose props were empty, only a way-mark or only a door frame was checked against what
  stands near it. Most are drawn by their own land or house (Marget's peat bank, the Warm Skeps, the Boiling Stone, the Slag Fall,
  the Warm Shieling, the Downhill Den, the Dropping Place, the Ponies' Shelf, Wilmot's Fold, Coldbarrow; Saint Vey's Fold, the Split
  Kiln, the Old Charcoal Lodge, the Last Gardens, the Bent Span, the Spiral Fold, Hollowmere Dam, Halwen House, Rook's Stair, the
  Bell-Tender's House, Darnel Cross). Others are hunters' grounds, where the beast is what stands, or views of distant places.
  Five small sites of the Bell Road (atlas 10-zones, "new small sites") had nothing drawn: only a black door frame stood for each.
- **The Wether Bield (z2-5):** a curved dry-stone windbreak open to the south, each stone its own size and tone. In its lee lie the
  bones of a flock close together, wool gone grey and flat in the grass, and a bell-wether's collar with its bell-strap empty.
- **The Lime Fall (z2-9):** the road white for a hundred paces and spilt onto the verge. The carrier's wagon is down on its broken
  axle, with one wheel off and lying flat and sacks still in the bed. Split sacks lie beside it, and the scrapings are small hollows
  where carriers knelt.
- **The Moth Barn (z2-19):** stone walls under a sound slate roof, its long side and door to the road. The tie-beams and the ridge are
  grey with ash-moths, wings shut, close as scales, and a few sit on the door's head outside.
- **The Carriers' Pit (z2-25):** the pit white with every spring's lime, with spoil heaped round its lip. The board of names on two
  posts faces the road, a line for every body (`pitBoard()` in `words.js`), in different hands, the oldest weathered faint. This
  spring's lime is heaped ready beside it with its sacks and a shovel.
- **The Last Coach (z2-31):** the road in a rock cutting. The coach lies on its side, roof to the rock, its upper wheels flat on
  their axles and its two door holes open to the sky. The timetable is pinned inside, face up under a door hole (`coachTimetable()`).
  The coach's two doors stand up round a cold hearth of road stones, and the horses' picked bones lie by the shafts.
- **Door frames retired** where the place's own builder already draws it: the Bell Road's towers (z1-24, z2-4, z2-8, z2-17, z2-26,
  z2-32, z2-38), the Hewers' Cross, the Stone Ruts, the Halwen Stones, the Roll Stone, the Spent Beacon, the Eel Weir, the cutters'
  banks, and the five sites above. The frames that stay mark plans not yet built: Low Harrow, Brackenreach, the venting slopes and
  the upper road's fork and edge, and Kell Tor's tarn.
- **Not yet drawn, for the next sitting:** Z1's venting slopes (the Bloom drifts east and west, the flower ground, the vent line,
  the edge of the venting slopes) and the Greystair fork, from `venting-slopes` and `upper-road`.
- **New:** every size, shape, count, colour and place above. Also new: the board's eighteen lines (names, what each was, the year)
  and the timetable's hours and its two lines about horses. Each name was checked against the lore. The timetable's stages are the
  Bell Road's own places in road order.

### Props, eleventh part: the venting slopes; the props pass closed for the built country (sitting 114)

- **The Bloom drifts (z1-6, z1-13):** still hollows with grey dust lying like snow, white threads in the soil, and the spores
  hanging still (they do not rise like the vents' steam). The miners' dead lie there, three in the east hollow and two in the west.
  Corpse-caps fruit from each body, and each has a brass tag on a thong at the neck: a stair of three steps over a number
  (`brassTag()` in `words.js`; the novel's Company tag). The numbers are new.
- **The flower ground (z1-7):** green turf in a grey season, in soft patches. Primroses lie low among their leaves, and coltsfoot
  stands on scaly stalks with no leaf yet. Steam curls off the warm stones, and bees are out a month early (atlas).
- **The vent line (z1-14):** seven cracks across the hill with sulphur and salt crusting their lips, a fumarole's low cone at every
  other crack, and steam. There is a pool hot enough to boil. On the warm rock above one crack, a row of slagskinks lie chins-up
  (the sheet's "small black lizards"; the bestiary: a row on a wall means a live flue behind it).
- **The edge of the venting slopes (z1-19):** the warm turf beginning at the road's edge, greener, with the first steam.
- **The Greystair fork (z1-5):** a fork stone with two arrows cut, one worn almost away, so you must know which arm is which.
- Each place's door frame is retired. A place that stands on its own way is now set off to the side that leaves the way fastest;
  a place off its way stays where the sheet puts it.
- **The props pass is closed for the built country.** The only frames left stand for plans not yet built: Low Harrow and
  Brackenreach (R) and Kell Tor's tarn (K). Next is the look pass, V2 (textures) first.
- **New:** every size, count, colour and place above, and the tags' numbers.

### The look pass, V2, first part: the ground by biome and wetness (sitting 115)

- **`game/js/ground.js` (new).** Each country paints four ground tiles in code, 512 pixels each, mipmapped and repeating
  without a seam (O22: nothing imported).
  - **The fen:** peat and dead grass laid flat by the wind; black wet peat with water standing grey in the cuts; grey ash
    lying in drifts; last year's reed broken and laid every way.
  - **The Bell Road:** sheep-turf over grey stone; grey stone breaking through as slabs and scree; grey ash and dust in the
    hollows; pale lime-white ground where lime has been spilt and trodden.
  - **The highland:** short grey turf; scree and grey stone; grey dust like snow; black cinder and slag, glassy where it caught
    the light.
- **Blended per vertex** by a weight on the ground mesh (`gmix`). In the fen it follows the wetness, which is drawn from the water
  level as before, with ash only in drifts and hollows and reed litter in patches and at the wet's edge. In the uplands, slope
  brings the stone through, hollows hold the ash, and the fourth tile follows its ground: lime within about 30 m of the kilns and
  the Lime Fall, cinder in patches and round the slag and the vents. The same weights lie on the far skirt and on the lands' finer
  patches.
- **No repeat to read.** The base tile is read twice, the second time larger and at a slant, and each tile is read only where it
  lies. The old vertex tints (hill-shade, wetness, the lands' own colours) still lie over the tiles.
- **Kept where they were:** every place, way, route and beat. `?flatground` shows the old single tile.
- **Cost, measured on the software GPU:**
  - four 512-pixel tiles in place of one 256-pixel tile, about 5.6 MB of texture with mipmaps;
  - ten render steps took 115 ms against 110 ms before;
  - an upland page loads in about 22 to 28 s here against 16 to 20 s, mostly working out the weights (kept on a 3 m lattice).
- **New:** every tile's colours, strokes and counts, every weight's threshold, and the lime and cinder reaches.

## Sitting 116: the look pass, V2, second part: stone and its weathering

- **Four stone faces painted in code at 256 px** (`game/js/stone.js`, new), each laid a stone at a time, wrapping without a seam:
  - **ashlar**, dressed stone in even courses with lit and shadowed arrises, tooled margins, pecked fields, a spalled corner here and
    there and thin lime joints: the towers, Halwen, the Roofed Mile, Coldbarrow;
  - **coursed**, squared stone in courses of mixed heights with pitched, bulging faces and rough arrises in wide dark joints: the
    Watchhouse, the toll house, Saint Ebbe's and the zone houses;
  - **dry**, flat-bedded stones laid close with no mortar, small dark voids and pinnings: the field walls, the folds and pens;
  - **rubble**, random stones in pale lime: the ruins, the stopped doors, the rough floors;
  - and one jointless dressed **face** for the quoins and jambs, which had been plain colour.
  The courses keep the old tiles' sizes, so every wall shows as many stones as before; the brightness was matched to the old tiles.
  The stone is mipmapped and filtered smoothly, and each canvas is sent to the graphics card once however many walls use it.
- **Weathering where the stone stands in the world**, added in the shader over every stone material: run-off streaks down the
  faces; a green stain and moss spreading from the joints on the weather side (the north-west, as the ash drifts lie) and on what is
  level; small orange and grey-green lichen crusts; ash lying on ledges, wall tops and lintels. Each country has its own amounts: the
  fen damp and mossy, the Bell Road with more lichen, the highland cold, with little moss and the most ash.
- **Inside stays clean.** The inner faces of roofed rooms, the partitions under a roof, the stone things inside a roofed house and
  the inner side of the gables grow nothing; the Crown's panel over the Watchhouse door is kept clean so its words read.
- **Soot.** A film of soot up the wall over the doors of a house that keeps a fire, and the heads of the chimney stacks black
  (the houses' chimneys, the lands' smoking houses, Coldbarrow's smithies).
- **Kept where they were:** every wall, door and solid. `?oldstone` shows the old tiles, `?noweather` the new stone without the
  weathering.
- **Cost, measured on the software GPU:** loading is unchanged within the run-to-run spread (about 11 s for the fen, 25 to 26 s
  for the Bell Road). Ten render steps close up at Darnel Cross took 81 to 125 ms against 75 to 86 ms before; at the Watchhouse
  they were within the spread. The measurements here vary a good deal from run to run.
- **New:** every colour, size, amount and threshold of the stone and the weathering, and where the soot lies.

## Sitting 117: the look pass, V2, third part: wood, roofs, iron and cloth

- **Painted in code at 256 px** (`game/js/surface.js`, new), each wrapping without a seam and keeping the old tile's scale and
  brightness, so every material that tints it keeps its colour:
  - **wood:** boards with dark late-wood lines, rays, knots that bend the grain, checks, butt joints and nails, silvered by the weather;
  - **roof boards:** narrower boards under a streaked skin of ash, for the houses' plank roofs;
  - **slate:** slates in courses, each its own shade, riven, the lap's shadow under every course, a slipped one showing the batten;
  - **thatch:** reed in courses, the cut butts ragged and shadowed along each course's foot, grey where it is old;
  - **turf** and **heather:** strands over soil, dead grass and dry flower among them;
  - **iron:** wrought and hammered, rust blooming and pitted;
  - **cloth:** a plain weave near white, worn and softly stained, so any colour laid over it stays that colour.
- **Weathering in each one's own measure** (`KIND_W` in `stone.js`): wood greys and takes little moss, roof boards take ash, slate
  takes lichen, thatch takes moss; turf and heather take only ash.
- **Roofs laid by where they lie** (`WORLD_UV`): slate, thatch, turf and heather are mapped along the eaves and down the slope in the
  shader, so a slate is a slate's size on any roof, whether a plane, a box or one of Coldbarrow's instanced roofs.
- **Kept where they were:** every roof, wall, door and solid. `?oldsurf` shows the old surfaces.
- **New:** every colour, size, amount and threshold.

## Sitting 118: the look pass, V3, the fires' light

- **A light for every fire, at the cost of four** (`game/js/firelight.js`, new). Every lit open fire on the sheets, the drovers' hall's
  fire, the doorway of every house that keeps a fire and of every land house that smokes is a source. The four nearest the eye are
  given a real light, flickering and falling off; the rest go dark but keep their glow. Every source lays a warm glow on the ground and,
  for a flame, a halo, both one draw for all of them, faint by day and strong at night. The sheets' fires had each carried a light of
  their own; they now share the four.
- **Already there, kept:** the sun and its shadows through the day, the hour's light and sky, ambient light by weather and hour, the haze
  thickening with the weather, and `post.js`'s ambient occlusion where things meet.
- **Kept where they were:** every fire, place, way and beat. `?oldlight` shows the old lights.
- **Cost:** within the run-to-run spread (ten render steps by the Outside Fire at night 107 to 119 ms against 103 to 155).
- **New:** every colour, power, reach and glow.

## Sitting 119: the look pass, V4, the weather on the ground

- **Wind** (`game/js/wxlook.js`, new): the reeds, sedges, tufts, the trees' twigs and the ferns bend in their vertex shaders, the tips
  most, each clump on its own beat with gusts running across the field down the wind. The wind comes from the north-west, as the
  drifts lie, backing and veering a little; strongest in the red wind, steady in sleet, light in ashfall, nearly still in the Calm.
- **Wet:** while sleet falls the ground, the stone, the roofs, the wood and the people darken, the weather side of a wall most, and
  water stands in the hollows, on the fen's wet ground and in the ways' ruts and dips, showing the sky and ruffled by the wind. After
  the sleet it dries: slowly in the frost, fast in the red wind. A scene opens on the weather as it already is.
- **Ash settling:** while ash falls it gathers on level ground, wall tops and roofs, and the wet and the wind take it off again.
- **Mist that lies low:** a height fog that fills the ground lower than where the party stands, drifting down the wind; thick in the
  miasma and at dawn, thin in ashfall, gone in the red wind, and thinned near the eye.
- **Already there, kept:** the six weathers following one another by the old rhyme every four to nine minutes, with their fog, light,
  sleet and cinder streaks, ash fall and the beasts and birds each keeps in or out.
- **Not done:** cloth that moves. The built country has almost no hanging cloth (the rags lie on the ground); it waits on V9's props.
- **Kept where they were:** every place, way and beat. `?oldwx` shows the weather as it was.
- **New:** every amount, rate, colour and threshold.

## Sitting 122: the look pass, V5, water

- **The ground's heights from above** (`game/js/water.js`, new): drawn once at load into a texture, so any water knows how deep it is at
  any point.
- **The fen's meres** keep their mirror (`post.js`) and now take the wind's ripples from `wxlook.js` (a mirror in the Calm, choppy in
  the red wind, so the water and the reeds agree), peat-brown in the shallows and black where deep, a dark scum line where they meet
  the bank, sleet rings while it falls, and the low sun's glitter dulled in sleet.
- **The upland waters** (Hollowmere and Rook's Stair's sump) had flat see-through planes. They now have a still-water material: the sky
  by the angle, the banks behind them shown dimly from the heights, ripples by the wind, grey-green by depth, the scum line, sleet rings.
- **The banks** (`ground.js`): wet and dark a hand or two above the water, with a scum line at it, along the fen's water and Hollowmere.
- **Not done:** the relief's rivers in Z2 and Z1 (14 crossings of the ways, each needing a ford or a bridge, and 12 places within 30 m).
  They wait for a sitting of their own.
- `?oldwater` shows the old. **Cost:** within the spread; loading about the same.
- **New:** every colour, depth, width and rate.

## Sitting 123: the look pass, V6, plants

- **A catalogue from the lore** (`data/plants/`, new): the 29 plants the lore names, each with the line it stands on; from them 325
  kinds (Z3 125, Z2 116, Z1 84) in their turns (ash-laden, dying, young, old, dead, frost-bitten, trampled), and 12 stands of kinds that
  grow together. See `data/plants/README.md`.
- **Drawn by rule** (`game/js/plants.js`, new): fifteen forms built in code (blades, reed, tussock, fern, heather, cushion, crust,
  caps, rosette, flower, sapling, snag, stump, log, shrub). Each spot takes a kind that fits its wetness and slope; growth comes in
  patches and clumps; nothing on the ways and their verges, the places, walls, yards or site floors. They sway with the weather's wind.
- **No bare stretch:** wherever a point lies more than about 30 s' walk (69 m) from a place or another stand, a stand is set. The
  share of each country within that reach went from 0.23 to 0.98 (Z3), 0.21 to 0.995 (Z2) and 0.25 to 0.86 (Z1; the rest is yards,
  sites and water).
- **The carpet near the eye:** within 42 m, small growth is scattered afresh on a 1.1 m grid as the party walks, and nothing close
  is drawn too small to read.
- **Cost:** 0.4 to 0.7 million plants per country in 160 m chunks, only those within 250 m shown; built in 1 to 2 s; loading 1 to 2 s
  longer; ten steps within the spread. `?oldplants` shows the old.
- **New:** every kind past the lore's names, every form, colour, height, wetness, thickness and stand.

## Sitting 124: the look pass, V7, small life and the signs of people

- **From the lore** (`data/life/`, new): 15 kinds, each from its bestiary entry's own ground or habitat line, drawn only in the
  countries and places it gives. The fen: gallows herons in flight, eels rising, mere-striders, moth-hawks, fogmidge clouds in still
  weather, weir-otters, tar-toads, ash-rats, lychflies, ash-moths at the fires. The Bell Road: ash-rats, lychflies, ash-moths,
  eave-bats at dusk, mothowls. The highland edge: those, with stack-cranes on Coldbarrow's roofs, ventlarks and vent-adders on the
  venting slopes. Each gets out of the party's way; none acts as a person (`game/js/life.js`, new).
- **The signs of people:** by each house that keeps a fire, a midden, its fuel (peat in the fen, split birch elsewhere), washing,
  a tool left out, a path worn to the nearest way and footprints in soft ground. Plants keep off the paths.
- **Between the places:** a small sight (a cairn, a peat stack, a fallen wall, bones, a cartwheel, a boundary stone, an eel trap, a
  shepherd's ring) wherever a point is more than 69 m from a place or a lived-in house: every country now within that reach.
- **Cost:** within the spread; built in 0.6 to 2.2 s. `?oldlife` shows the old.
- **New:** every form, size, colour, count, hour and placing; the cranes on roofs (the lore says cold chimneys).

## Sitting 125: the look pass, V8, structures

- **Each built place's state from its own lines** (`data/structures/`, new): the 27 plans of Z3, Z2 and Z1 searched in their sheets,
  their rooms' sheets, the lore and the area books for burned, ruined, fought over and patched, each with file and line. Ruined:
  the Watchhouse (fought over too), the Causeway's tower, the Drowned Lantern, the Last Gardens, Halwen House, the site at z1-18.
  Patched: Darnel Cross, Saint Vey's Fold. Kept where the sheets name people; the rest empty.
- **Drawn by rule** (`game/js/struct.js`, new): roofs re-cut to bend, their ridges sagging from a few centimetres to half a metre
  by state; holes with their battens showing; patches a shade off the roof's own colour; slipped slates; cracks down the bigger
  wall faces; scorch on fought-over and burned walls; rubble at the foot of ruined and empty walls; a coping course on any fold or
  pen wall under 1.3 m.
- **Cost:** within the spread; built in 0.1 to 1.2 s. `?oldstruct` shows the old.
- **Not done:** walls leaned or bent (that would move what the party walks against); nothing burned outright (no built plan's
  lines say so).
- **New:** every state read from a search, every amount of wear, the coping height.

## Sitting 126: the look pass, V9, more props

- **W13's timeout looked into:** at W13's end the software GPU takes about 0.5 s a frame (0.35 s without the plants, life and
  wear of sittings 123 to 125). One frame is far short of the 30 s the screenshot waited, so the game has no single slow frame
  there. The full run's last picture can still time out under load. The check's screenshot wait is raised to 90 s.
- **Props from what calls for them** (`data/props/`, new): things a place's sheet names that no earlier rule draws; each road's
  users' leavings, from the lore (the fen's peat-cutters, the Bell Road's carriers and lime trade, the upper road's hewers and
  miners) every 80 to 140 m; and the yards of the houses that keep a fire. Each is coloured by its country's makers' stuff from
  `data/things/` (`game/js/props.js`, new).
- **Counts:** 78 in the fen, 162 on the Bell Road, 92 on the highland edge, all merged into one draw a country.
- **Cost:** within the spread. `?oldprops` shows the old.
- **New:** every form, size, colour, count and placing.

## Sitting 127: the relief's rivers, their fords

- **Rivers in their own channels** (`data/rivers/`, `tools/gen_rivers.js`, `game/js/rivers.js`, all new). Z2's valley water, warm gorge and
  dam's water, and Z1's warm beck and fold beck, are each cut a channel from the relief's lines (sitting 101).
  - The level falls from the head and never rises.
  - The banks rise one in two and are let out into the land.
  - Running water is drawn in the channel: sitting 122's look, its ripples drawn out down the current, a little broken water where it runs fast.
  - The banks are drawn on a finer ground, a metre across and two along; the country's coarse ground is let down under it.
- **Kept as it stands:** the lands and 30 m round them, the Bent Span's gorge and the dam's valley (90 m), the Roofed Mile,
  35 m round every hunting ground, threshold, atlas place and great complex, and 14 m round every wayside and place. So no beat's
  ground moves, and W23 at the Bent Span is untouched. Where the ground is kept, the beck sinks and comes up again beyond.
- **The ways keep their height over the water**, but at a ford. Of the 17 crossings, 3 are fords (Z2's tracks r9 and r6, Z1's
  track r4): a broad, shallow crossing a hand deep, five stepping stones beside the track and four leaning stakes (the look of
  the lore's stake-marked ford in Z4). The other 14 lie in a land's plan, by the Bent Span or the dam, or by a place, and are kept
  as they stand; no road crossing is left to draw, so no bridge is drawn (its form is ready in rivers.js).
- **A river can be waded anywhere.** It does not slow the party, as before. Plants, small life and props keep out of it; a step in it
  splashes.
- **Cost:** loading about 3.5 s slower in Z2 and 1 to 3 s in Z1 (every height now asks after the rivers); the running frame within the spread.
  `?oldrivers` shows the old.
- **New:** every width, depth, level, bank, ford and look, and which crossings are kept.

## Sitting 128: Brackenreach, first pass

- **The town drawn** (`game/js/brackenreach.js`, `data/towns/`, new) at its plan's own scale, about 900 m end to end, from its
  plan, its nine sheets and the atlas: "A long ridge of three-storey timber-and-brick buildings above a grey spread of water with roofless
  warehouses standing in it. The bridge's stone piers march across the river with nothing on them but a single rope."
- **What is in it:** the toll post; 51 Upper Row houses (barricaded ground floors, 30 ladders, 22 smoking roofs); the square's pens,
  cross and locked well; 20 drowned stores; the tannery's pits, loft and chimneys; the wheelwright's failing shed; 5 piers and a
  rope; the Far Bank's workshops and ropewalk; the broken weir; running water. Its own ground puts the Row on a ridge and the Lower
  Market under the fen's water.
- **Honest note:** from the street the Row reads as one long dark wall; the still water reads pale from above; nobody lives in it yet;
  the Far Bank cannot be reached. All are in `docs/SHORTFALLS.md`.
- **Cost:** loading about 1.2 s longer; play within the spread. `?oldtown` shows the old.

## Sitting 129: the weather by the lore

- **No wheel** (O56): what comes next is drawn by weight from the lore's rhyme, and each spell is quick, a while, long or days, so
  the weather can hold a whole night and a day, or turn twice in an hour.
- **Seen before it comes:** the coming weather shows at a quarter strength as the cue is given, so the mist rises to the knee
  before the fog, the wind drops before the Calm, the sky reddens before a squall.
- **Heard:** the party names it as it sets in, by the lore's folk names; the nearest person answers. Before the squall they speak
  early, and before the Calm they sign.
- **The ground dries by what it is:** stone, roofs and the paved road in about 2 minutes, turf in 5, peat, mud and the hollows in
  15 (`uWetT` in `wxlook.js`, `ground.js`, `stone.js`).
- **Cost:** within the spread. `?oldwx` shows the old.

## Sitting 130: Brackenreach's Upper Row and its people

- **The fronts** (shortfall 1): brick ground floors; the upper floors jettied over the street on bressumers and joist ends; the
  black frame proud of the brick, stud by stud, with rails, braces and casements. The barricades stand out from the wall: bridge
  planking, planks nailed corner to corner, raking props, doors stood on end, cart beds tipped up, wheels. Washing under the upper
  windows; a bucket on a rope.
- **By the hour:** the ladders are down by day and drawn up across their landings through dusk, a quarter of the Row at a time,
  west to east; let down at dawn. The first floor's lamps are lit from late dusk to dawn, some with a head and shoulders against
  the light (the sheet: "lamps on the first floor at night"; "drawn up at night").
- **The people** (shortfall 2): ten of the town's people at their first-floor doors; Piers Ferrant by the cross by day and at the top
  of the ladders at dusk; Factor Lisle Gant over the Salt Trace's head and Hanna Teague at her ladder, by day.
- **Still water** (shortfall 5, in part): seen from above it gives back less sky and shows its dark body; at eye height it is as
  before. The far fen still takes the fog's pale. `?oldpale` shows the old.
- **Cost:** within the spread; the town builds no slower (one unit cube for every box).

## Sitting 131: Low Harrow's dry ways

- **The line** lies a hand's depth under the water, so the company walks it at a walk, single file, with deep water a pace either
  side and reed shelves and pools beyond. No track is drawn: the dry ways "look like nothing at all".
- **The stakes** mark it, either side by turns, their heads a hand above the water and notched; the old ways' black and furred,
  Edda's grey. A pale ring of water round each lets the line read from the play camera.
- **The junction's ring**, the few paces that hold, Edda's stake on its ground, the wade-oxen's bank; the Cold Passing's cold fire
  and yoke.
- **Kept:** the Causeway, the other ways and places, so every beat and route stands as it did. `?olddry` shows the old.
- **Cost:** within the spread.

## Sitting 132: walking on (play)

- **J** lists the places the company has passed, nearest first by the ways. One chosen, the three walk the ways to it at a walk,
  the hours passing and the weather turning as they do.
- **It stops** for a hunter coming on, a beat, a person by the way, the weather turning, a blocked way, or any key, and says why.
  On arriving it names the place.
- **The dry ways** only with Edda in the company.

## Sitting 133: the far water; loading time

- **Still water** gives back the banks and reeds, keeps its own dark body far off, and carries a little litter near the eye: a
  stick, broken reed, scum where it lies still. From above it no longer reads as paving. `?oldpale` shows the old.
- **Loading:** Z2 about 22 s (was 36), Z1 13 (was 23), Z3 12.6 (was 14.2) on this software GPU, the pictures the same to within
  one part in 255. `state.loadMs` says where the time goes; `?oldload` shows the old.

## Next, in order

1. The three refined: faces and hands closer to life, cloth that hangs and moves, each weapon drawn true to its catalogue row, the
   wounds the story gives them (Merrick's arm, Rafe's ribs and cheek, Edda's calf) shown, and the fall and the death made whole.
2. The people: done for every drawn look; still to come, faces and clothes told apart person by person from their entries.
3. The beasts, one at a time, each from the bestiary alone (the Greymaw, the goblin, the ork, the troll and the ogre done): the
   gallery-crawler, the boar, the slabfleece, the clapperhang, the fluecowl, the sinkbreath and the gravenback: all done by
   sitting 99. Next the deep polish (O53), with the free tools of O54 (light, CC0 MakeHuman bases and Blender bakes).
4. Props and buildings finished to the same standard, then the look pass (V) in 3D: light and shadow, weather that moves the
   grass and the cloth, water, and the deep polish.

## New, waiting on the owner

Every proportion, colour, shape and move of the three; their hair and faces (the lore gives Rafe lean, Merrick big and Edda's age,
not their faces); every plant and stone of the ground cover and how thick it grows (the 325 kinds and 12 stands of sitting 123); the far ridges.
