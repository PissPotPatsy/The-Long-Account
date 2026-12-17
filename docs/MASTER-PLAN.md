# The Long Account: master plan

Started 2026-12-13. This is the one page a new sitting reads first. It says what the owner asked for, what has been
decided, where everything lives, what is done, and what to do next. Update it at the end of every sitting.

## What the owner asked for (2026-12-13)

> keep working without stopping until the entire map and all of its locations are fully planned out with every
> single detail down to the smallest of details ... then I want each area to have its own lore, characters, quests,
> side quests shops, npcs, dialogue, cutscenes etc, The game needs hundreds or thousands of objects ... weapons,
> armor, spells, wearables ... craftables, food, potions etc.

> I want the game to visually look like the new final fantasy resonance, play like an updated Chrono trigger with
> updated mechanics while using dungeon and dragons 5th editions rules.

Also: use Unreal Engine or Blender on Claude's side if possible; use Hugging Face, GitHub and any useful site; use
and make skills; "I accept all proposals and I approve all rulings"; "this is the long account"; write more of the
story where the game needs it; make a new public repo for the game, separate from the old one as far as gameplay goes.

## Standing rules

1. The owner alone rules on canon. Every atlas fact is kept as written. New work is marked new until ruled on, but
   work does not wait for a ruling: the owner has said to keep going.
2. Canon limits: only humans are people; magic is small, spoken and costs warmth; no prophecy; the three doors stay
   shut (who made the Vaults, what the orks fled, why the Unnamed rise); nothing beyond the breach is drawn.
3. Everything looks unique to this game (O22). The models named above are for how it plays and how finely it is
   drawn. No design, name, character, interface or tune of either game is copied.
4. Check every beast against the bestiary and every person against `people/` before writing.
5. Only the fifth edition's open reference document (SRD 5.1, under CC BY 4.0) is used for rules, with its
   attribution line in the repo. Nothing from the closed books. The game is not called a "D&D" game anywhere.

## Decisions made under "full range" (the owner can overrule any of them)

- **Engine: the browser.** The owner cannot install Unreal or Blender, and Claude's workspace has two processor
  cores and no graphics card, so Unreal cannot run on either side. The game stays plain JavaScript with no build
  step, as The Long Account already is, drawn with three.js: pixel-art figures as upright cards in a lit
  three-dimensional scene, a high three-quarter camera, depth of field and bloom. Blender can run headless here to
  bake sprites from models; that is untried and is task G2.
- **Play.** A party of three on the field. Enemies are seen before they are met; there are no random fights and no
  separate battle screen. Each fighter has a gauge that fills by initiative (Dexterity), and acts when it is full.
  Where people stand matters: lines, rings and reach. Two or three party members can spend their turns together on
  a **joint act** when the right pair has learned it. Outside a fight the same rules run searches, locks, talk and
  travel.
- **Rules.** d20 tests against a difficulty or an Armour Class; advantage and disadvantage; six abilities;
  proficiency; saving throws; the open rules' conditions; hit dice. A short rest needs a fire. A long rest needs a
  kept threshold (a safe room). Cold is exhaustion.
- **Magic.** The open rules' spell lists are not used whole. The world's small crafts (kindle, the wind-knot,
  Holding, Staking, Keeping a threshold, carrying bells, cold light) are written as spoken acts that cost warmth:
  hit dice, then exhaustion. No craft throws fire or raises the dead.
- **Classes.** The eight background survivors the lore already has become the starting classes, each built on an
  open-rules class with the spellcasting taken out or swapped for crafts. To be written (D1).
- **Repo.** `PissPotPatsy/The-Long-Account`, created **private**: this session cannot create a public one. The
  owner makes it public in the repo's settings when ready. Commits there carry the account's no-reply address, not
  the owner's own, because the repo is meant to be public.

## The lore's disagreements, decided (2026-12-14; approved by the owner, O32)

The owner, asked about six places where the lore disagrees with itself: "ill let you decide what to do with the
disagreements" (2026-12-13, 23:53 Detroit time). These are Claude's decisions under that word. The owner can
overrule any of them. The rule used: an atlas fact as written wins; a detail marked "new" in a people file gives way
to it; where both can be true at different times, both are kept and the time is said.

- **L1. The Drowned Graves.** Three Unnamed stand there, one per stone (atlas). In chapter 5 four walk (party
  sheet): the atlas's three, whom Rafe names, as the chapter's title says, and one with no stone here and so no name
  to say, whom the west wind lays down (the sheet's tell: they stand until a name is said or a wind comes). Once
  named they are only bodies, so in the thaw nothing stands at the Graves.
- **L2. Piers Ferrant.** In the livestock square by day (atlas); at the top of the Upper Row's ladders at dusk,
  when he pulls them up (his entry). Both.
- **L3. Hawise Scarth's book.** Where it is now is not written (atlas). The people file's "in her hut", marked new
  there, is set aside, and the file now says so.
- **L4. Winna's pot.** In the ogre's bone heap at the Long Stable until chapter 4; in the hall after (the plan's
  line). Both sheets now carry it with its time. The quest is winter only.
- **L5. Osgar.** Dies in chapter 18, drowned by Edda in the Drowned Lantern's brew-cellar (the novel docs). Ruling
  N17's list of deaths is not complete (it does not name Jude Marle or Osgar), so it does not count against him.
  The index now reads "Dies in the novel", and the taproom sheet has him there in the winter until chapter 18.
- **L6. The house in chapters 1 and 2.** The area sheets show the Watchhouse retaken, as it stands from chapter 3
  to the thaw. The goblin-held house is a road beat (the Z3 book, W2), not a sheet.
- **L7. The Kings' Barrows and Whitlow's wall.** No disagreement on reading the atlas: eight barrows keep their
  name-stone at the door, and the fifth's name-stones (plural in the atlas) were carried off. The four in Whitlow's
  east wall (the plan) are all the fifth barrow's.
- **L8. "Look for the bear" at Port Sable.** The bestiary's line about hull-seals is general; no hoar-bear is set
  on the Sable Shore. The sheet now gives the hull-seal's own danger instead.
- **L9. Part Two and the Seal.** The Seal is fact (O12 puts entry 30 in the warning book), so Part Two follows it.
  The older ruling that The Long Account "assumes none of [the winter's] choices or endings" is kept for the
  choices: the thaw carries each choice of Part One as the player made it, and assumes none.

## Where everything lives

| Thing | Where |
|---|---|
| The new game's repo | `PissPotPatsy/The-Long-Account`: `lore/` (copied from the old repo's `docs/worldbuilding/`), `design/floor-plans/` (the page's files), `data/` (items, quests, dialogue, as JSON), `game/` (the game), `docs/` (this plan) |
| The old repo (lore's first home, the earlier browser game) | `PissPotPatsy/Ashen-Wilds`, private. Pull requests 1 and 2 merged 2026-12-13 |
| The floor plans | Artifact https://claude.ai/artifact/6LNbcr1u9eQXDyB38uRqnk: 257 plans, 294 sheets, 1,917 key entries |
| Status of the map pass | Project doc `claude/map-design-status.md` |
| Creatures, people | Project docs `claude/bestiary-additions*.md`, `claude/bestiary-reed-jaw.md`, `claude/people-additions.md` |
| The novel and story work | Another session. Project docs `claude/novel-plan.md`, `claude/held-the-gate-rpg-sheet.md`, `claude/novel-inventions-for-ruling.md`, `claude/novel-audit-2026-12-13.md`, `claude/novel-second-draft-guide.md`. The second draft is finished and approved (O29 to O31, 2026-12-13); what it established is `lore/held-the-gate.md`, and what the books must hold to is in `docs/STORY-CONSTRAINTS.md` |

## What is done (2026-12-13)

- The map: 28 zones, 257 places with floor plans and detail, 911 zone places, 120 hunting grounds (page version
  1797228271-0a42: 257 plans, 290 sheets, 1,902 key entries). All accepted (the 16 newest hunting grounds under O32,
  2026-12-14).
- 94 kinds of creature with full entries (the reed-jaw included). All accepted.
- 14 hostile bands and 69 named people. All accepted. **On the map** (A1, 2026-12-13): 16 hunting grounds for the
  bands on 13 zone sheets, each zone sheet lists its bands and people, and 14 place pages name their keeper. The
  index `lore/people/README.md` has 246 entries (169, the 8 atlas people it lacked, the 69). As data:
  `data/people.json`, `data/bands.json`.
- **Area sheets (A2): complete, 2026-12-13.** All 911 zone places and 1,004 rooms in 228 of 229 plans have a sheet
  (`data/areas/`; the 229th plan is `vault-edge`, which has none by rule). 911 + 1,004 + its 2 entries = the page's
  1,917 key entries. The table of zones and what was kept shut is in `data/areas/README.md`. Approved (O32, 2026-12-14).
- **Story constraints read and written down** (`docs/STORY-CONSTRAINTS.md`), and the area book format set
  (`data/books/README.md`).
- **Area books (B): 28 of 28, complete (2026-12-14)**, built by `tools/gen_book.js` and checked by `tools/check_lore.js`. Z3: 16 people,
  20 road beats, 17 side quests. Z4: 18 people, 6 road beats, 31 side quests. Z4b: 18 people, 4 road beats (all
  thaw), 21 side quests. Z2 the Bell Road: 37 people, 14 road beats (9 winter: chapters 10 to 16, 22 and 23; 5
  thaw), 5 choices, 33 side quests, 10 shops, 18 lines, 4 cutscenes. Z1 the highland edge: 6 people, 9 road beats (2
  winter: chapters 23 and 25; 7 thaw: the game's own prologue on the ledge, from the lore), 18 side quests. Z7 the
  Citadels: 12 people, 9 road beats (5 winter: chapters 24 and 26 to 29; 4 thaw), 4 choices, 23 side quests. Z5 the Salt Trace and the Downs:
  9 people, 5 road beats (1 winter: chapter 21, Pim at the White Trees; 4 thaw), 4 choices, 20 side quests. Z6 Wexhaven: 10 people,
  6 road beats (all thaw: the lore's Act I, the Burned Quay, and the last scene at Gytha's chair), 4 choices, 16 side
  quests. Z8a Port Sable: 10 people, 5 road beats (all thaw: the crossing, the Forty, the Exchange), 3 choices,
  15 side quests. Full counts in `data/books/README.md`. Approved: Z3, Z4, Z4b (O32);
  Z2, Z1, Z7, Z5, Z6 (O33); Z8a, Z8b, Z8c (O37). Z8a: approved. Z8b Saint-Aumere and the Wendle: 9 people, 6 road beats (all
  thaw: the Orlen Court's seal and writ, the register hall, the guest-house as a wintering roof), 4 choices, 18 side
  quests. New, not ruled on. Z8c Sephar: 7 people, 6 road beats (all thaw: cold light at the landing, noon on a temple
  roof, the Garden of Hours, the two glasses), 4 choices, 18 side quests. New, not ruled on. Z8d Halsing and the White
  Deeps: 7 people, 8 road beats (all thaw: the steward's numbers, the Lodge's door, down to the Wall, the turn, the
  eleven days, Marget before the Lodge), 5 choices (three are the lore's endings), 16 side quests. New, not ruled on.
- **Kell Tor's inside (K1), the design, 2026-12-14:** `data/places/kell-tor.json` and `.md`, built by
  `tools/gen_place.js`. A seal of water held at a mark, kept by walkers on the treadwheels, fed by the seven years of
  grain; the library (wall books, the Hanging Walls, the plan chest, the sealed rolls); ten levels, the lowest two
  drowned; eight signs, each with a plain cause; five people (four new names); three ways in; seven open questions.
  Approved (O35, 2026-12-14) with three answers: the grain is sealed in with the thing, on the tenth level in a dry
  stope beside the walls; Ysmay went down; the two keepers are alive. Five lines that follow from the first answer are
  listed in the page as new.
- **Compared with the lore, 2026-12-14** (`docs/LORE-COMPARISON.md`; run again with `node tools/check_lore.js`):
  all 1,899 sheets and both books. Eleven corrections on the sheets, three in the books, two rows of the people
  index; six places where the lore disagrees with itself are listed for the owner.
- Five pictures of the look.

## The work, in order

**A. Finish the map's detail.**
- A1. **Done 2026-12-13.** The 14 bands and 69 people are on the zone sheets and the places' pages, and indexed
  with the 8 atlas people the index lacked.
- A2. An **area sheet** for each of the 257 places, as data: light, sound and smell; things that can be used
  (doors, levers, bells, hearths, thresholds); what can be found and how hard it is to find; who stands where at
  each time of day; what hunts and when. One zone per batch, in the order of the road below. Each zone is two
  batches: the places on its zone sheet, then the numbered rooms of its own plans (`data/areas/<zone>-rooms`).
  The format is in `data/areas/README.md`. **A2 is complete (2026-12-13): all 28 zones, zone sheets and rooms.**

**B. An area book for each of the 28 zones** (format: `data/books/README.md`): its lore in one page; what is
different after the Seal; its people; its part of the main road for the winter and for the thaw; player choices;
side quests (at least one for each named place); shops with stock and prices; every person's lines; cutscenes as
numbered beats. Before each book, read the zone's own lore files (for Z3: `lore/people/the-watchhouse.md`,
`lore/act-one-the-outskirts.md`, `lore/items-and-texts.md`). Order of the road: Z3 the Watchhouse and the Causeway, Z4 the Blackfen, Z4b the Measures, Z2 the Bell Road,
Z1 the highland edge, Z7 the Citadels, Z5 the Downs, Z6 Wexhaven, then the Round (Z8a to Z8n), Z9, Z12, Z13, Z14,
Z10, Z11.

**K. Kell Tor's inside (the owner's ask, O34, 2026-12-14).** The Marnes sealed something in, with the seven years
of grain; some of them went down into the deep levels; the sealed thing shows only its signs; the company gets in late
in the game. Work out the library and the deep levels (and the rest the old plans name: the gate, the assay house,
the granaries, the pump houses, the beacon tower) as a written design and floor plans, keeping the three shut doors
shut. Taken before Z8b, because the owner asked for it.

**C. Things. Done 2026-12-14** (`data/things/README.md`): 1,542 catalogue things, 155 named, 58 provisions and 22 recipes, 8 workings, 5 marks. All new, not ruled on.
- C1. A catalogue built by rule from the world's own materials and makers (slag-iron, Black Seam iron, bell-bronze,
  peat-oak, lime, salt, felted wool, eelskin, sealskin, hide) on the open rules' weapon and armour tables:
  weapons, armour, shields, clothes for every part of the body, rings and neckwear, tools, lights. Aim: 1,500 or
  more, every one with a name, a look, a weight, a price in the right country's money and its rule.
- C2. Named things, written by hand: 150 or more, each tied to a place or a person.
- C3. Food, drink, physic, and what can be made from what (recipes), drawn from the bestiary's own lines (black
  honey, tar-toad milk, smoked edge-goose, candle-petrel).
- C4. The crafts, as the game's "spells".

**D. Rules. Done 2026-12-14** (`data/rules/README.md`). D1 classes and backgrounds. D2 a stat block for each of the 94 kinds and the 14 bands. D3 joint acts.
D4 rest, cold, light and dread.

**E. Story. Gathered 2026-12-14** in `docs/STORY.md` and `data/story.json` by `tools/gen_story.js`. The game plays both stories in order (owner, 2026-12-13): Part One is the winter of S.30, the novel's
road; Part Two is the thaw. `docs/STORY-CONSTRAINTS.md` holds what may not be contradicted. The main road is
written zone by zone in the area books and gathered here act by act afterwards.

**F. The game.** F1 one scene in the new look (the Old Causeway) with a party that walks. F2 one fight on the field
under the rules. F3 data loaders for C and B. Then area by area.

**G. Pictures and art.** G1 the remaining 91 creature pictures, when a generator is available. G2 try Blender
headless for sprite baking. G3 the Forge loop for creature models, one at a time.

**V. The look pass (the owner's direction, O40, 2026-12-14 16:33), then the deep polish.** Done in order, one batch a sitting, on the
three zones already built (Z3, Z2, Z1) before any new zone is built, so every later zone is built to it from the start. Each batch is
checked by stills from the same camera spots before and after. The detail of Skyrim, Oblivion, Morrowind, Diablo 4 and Path of Exile
is the measure of how full and how finely made the world is; O22 stands, so nothing of theirs is copied.
- **R. Apply the rulings first** (O40, O41): W10's dog; the Bent Span's tell, bank and rope; the Kin at the lodge; the Halwen mark on
  the stones and the emblem; the Roofed Mile's bread at the mouth and its piers at 12 and 22 m; the gravenback drawn and set at Rook's
  Stair; Brackenreach, Low Harrow, Halwen's doorway and narrow tower; z1-31, the Listeners' Cairn, the Charter Stones and the Tower that
  Never Rang laid; the keep-walking road travel. W11's sides and the three deaths wait on the owner's word on the proposals put to him.
- **V1. Ground and relief.** Hills and uneven ground everywhere, as each zone's lore gives it: no flat sheets. Real relief at three scales
  (the land's swells, banks and hollows, stones and ruts), the roads cut into the slope and worn into the ground.
  - **Handed to this chat by the owner (2026-12-15, 00:39: "tell the game chat to pick it up").** V1's ground is designed and
    merged (pull request 129): `data/relief/` holds every zone's anchors and forms with their reasons, its rivers, lakes, sea and fen
    water, and the height of every place; `game/js/relief.js` gives `RELIEF.compile(zone).height(x, y)` and `.water(x, y)` for any
    point, in the zone sheet's metres (`data/relief/README.md` says how; `tools/gen_relief.js` shows how a zone is compiled). To do,
    in Z3, Z2 and Z1: draw each country's ground from `relief.js` in place of its own ground (the roads' grading, the 3D filling and
    the land past the edge (O48) sit on top of it and must follow it); put the water at `water(x, y)`; stand every place, beat and
    fight spot on the new ground, and move any that lands in water or on a face it should not; then the routes (z1 11/11, z2 and z3
    16/16), every beat test and its lost try, and stills from the same camera spots before and after. The new ground is higher and
    steeper than the old in Z1 and Z2 (Z1 about 148 to 314 m, Z2 16 to 150 m in its road, the fen 0 to 16 m), and its eight walked
    seams meet at one height. Pictures: `docs/relief/` and https://claude.ai/artifact/W5cKSnggPfc2wZFypzzu3X. Nothing in it is
    ruled on.
  - **Where V1 stands (sittings 102 and 103).** Z2 and Z1 take the design's broad lie (sitting 102). Z3 keeps its own water level
    and the Causeway's: the design's Causeway bank (3.4 m) is the fen's datum, ground the design puts higher rises with it and dries as it
    climbs, and the Long Stable keeps its reeds and water as the atlas has them, the design's rise set aside along a wet arm from Withy
    Bottom (sitting 103). **The relief's rivers and lakes are left for V5**: in Z2 and Z1 they would cross the ways at 14 places (9 in Z2,
    5 in Z1), each needing a ford or a bridge, and come within 30 m of 12 places, among them the Bent Span's gorge (W23), Hollowmere's
    spillway, Wilmot's Fold, a sinkbreath's dry ditch and the Greymaw's lower track; the design's channels are also softened out by the
    game's 12 m grid, so each needs its own cut. Hollowmere itself is already drawn by the dam. **Done in sitting 127:** each river cut its own channel with running water; of 17 crossings, 3 drawn as fords, the rest kept as they stand by their lands and places (`data/rivers/`).
- **V2. Textures.** Every texture redone at a finer grain: ground by biome and wetness, stone (dressed, dry, rubble), wood, slate, thatch,
  turf, cloth, iron. Grime, soot, moss, lichen and ash where they belong.
- **V3. Lighting and depth.** A real lighting system: the sun and its shadows through the day, light that falls off, fires and lamps
  that cast their own light and shadow, ambient light by weather and hour, and depth (distance haze, layered far ground, occlusion
  where things meet).
- **V4. Weather.** The six weathers as a real system: wind that moves the plants and the cloth, rain and sleet that wet the ground and
  make puddles, ash that settles, fog that lies in the hollows, and weather that changes over a day.
- **V5. Water.** Reflections of the sky, the banks and what stands near, broken by ripples and wind, with depth colour and shore wetness.
- **V6. Plants.** First gather every plant and tree the lore names, and what the Smothering left alive where. Then build a catalogue
  of several hundred species by rule from those and from each country's ground: trees, shrubs, grasses, sedges, mosses, lichens,
  fungi, flowers, dead and dying growth. Each has a look, a size and where it grows, and is drawn and placed only where it still grows.
- **V7. Fauna and signs of life.** Small life everywhere the lore allows (birds, insects, rats, frogs, fish rising), and the signs of
  people: smoke, paths worn in the grass, washing, middens, carts, tools left out, lit windows, footprints, graves.
- **V8. Structures.** No building too perfect: weathering, sagging, patched roofs, and broken pieces, cracks, scorch and rubble
  where a place has seen fighting. Walls filled out and raised to a height that keeps something out wherever they are meant to.
- **V9. More assets.** Props by the hundred from the world's own makers and materials, placed where the sheets and the lore call for them.
- **P. The deep polish run.** Every zone walked end to end, every place looked at, every seam, error and slow frame fixed, and the
  game measured on a laptop's budget throughout.

## The road map to play (O44, O45: the owner, 2026-12-14, 19:32 and 19:59)

The owner: "set up a road map and proceed until its complete then pull up the game so that I can play it". Worked in this
order, one or more sittings each. Each step is done when its checks pass, it is merged and published, and its line is
written under "Sittings". The look pass (V) and the polish (P) below stay as written and follow step 9.

1. **T1, fights as the open rules' turns. Done (sitting 91).**
2. **T2, the workings.** Every one of the three learns workings by levelling as well as from people on the road (O45).
   - A table of which working each walk can learn at which level, written for this world. It keeps the canon limits:
     small, spoken, costs warmth, no fire thrown, nobody raised.
   - The eight workings of `data/things/crafts.json`, and any new ones the table needs, played in a fight and out of
     one, by their own costs in hit dice.
   - Hit dice and warmth on the sheets.
   - The three's first workings at their present level.
3. **T3, the story's fights on the new turns. Done (sittings 93 and 94)**, but for W1's and W14's own packs and Lew's last stand, which stay on the old fight.
   - The swarm fights, the Causeway gap, the drains and every beat's fight move over.
   - The joint acts (Floor and Roof, the Crab, the Hang) become acts of two or three standing where the lore puts them.
   - The formations become where the three stand when a fight begins.
   - The beats' own counters (lime, the lamp, oil, salt, Let it come) keep working.
   - The special fights move over too: the gallery-crawler, the fluecowl, the clapperhang, the slabfleece.
3b. **K, the tree and the chains (O46). Done (sitting 95); the chains made over by O49 (sitting 96): shared turns, openings and follow-ups, no free strikes.**
   - A great tree of skills for each walk, levels 1 to 20, built from the open rules' class features, subclasses, feat,
     skills and proficiencies, and from this world's own (new).
   - Chosen at each level-up on a screen of its own.
   - **Chains:** with the right skills, members standing close together, or any one of them with a ranged weapon, chain
     their attacks on the same foe. They are written as joint acts on the field.
   - Nothing of the closed books or any other game's own is copied (O22).
4. **G1, gear worn and wielded. Done (sitting 96).**
   - Slots: both hands, armour, shield, head, cloak and belt.
   - An inventory (I) with weight and carrying capacity.
   - The sheets and the turns read the gear (O47): Armour Class from armour and shield, a Strength need and stealth disadvantage from heavy armour, attacks from each weapon's SRD
     properties (reach, finesse, heavy, two-handed, versatile, thrown, range, ammunition), and bows, slings and
     crossbows for the high ground.
   - Built from the 1,542-thing catalogue and the 155 named things.
   - **The weight of a blow (O46):** each weapon is felt as itself, by its SRD properties (heavy, light, two-handed,
     versatile, reach) and by how it is drawn: the wind-up, the strike, the hit's stop and the recoil, timed to the
     weapon, with the struck thrown back or staggered by its weight.
4b. **3D, everyone and everything (O48, O51: the owner, 22:05: "spend as much time working on all the 3D assets that you possibly can. I want this too look really really good").** Taken next, before G2, and given most of the time from here.
   - No empty black in any view (O48, 21:59): the sky, the far country and the land's edges always drawn, on the Bell Road first.
   - Every person and beast a real 3D model, rigged and animated in the browser, in place of the flat drawn figures: the three first, then the people, then the beasts. Built in the Godot workshop (`tools/bake/`) or in three.js from the game's own shapes, never imported from elsewhere (O22), and checked from the game's own camera.
   - The weight of a blow (O46) carried into the 3D animation: the wind-up, strike, stop and recoil per weapon, and each weapon drawn as itself in the hand.
   - **Every named person described and drawn (O52):** a full description (looks, face, build, dress, age, manner) for each named person who has none, written into `lore/people-additions/looks.md`, then each rendered in 3D from it, face first. Taken after the beasts.
   - **A deep polish over every person and beast (O53)** once all are in 3D; then on down the road map.
   - **Free ways to a better look (O54), in Claude's order:** the light (contact shadows, ambient occlusion, haze, a grade per country, edge smoothing, finer code-made textures) in the O53 polish and the V look pass; CC0 MakeHuman bases and Blender bakes for the people's faces and bodies, each reshaped from its description; a desktop build (Electron or Tauri) after Play; a Godot port after Play, not before.
   - The ground (V1; the owner, 15 Dec 00:39, through the chat that designed it: "tell the game chat to pick it up"): taken after the beasts and before the props and buildings, because they stand on it. What it takes is under V1.
   - Props and buildings finished to the same standard, then the look pass (V) in 3D. **Props and buildings done for the built country, Z1 to Z3 (sittings 103 to 114); the look pass is next, V2 first.**
4c. **Companions (O50).** The thaw's roster of six to ten, found and recruited, from the five ways and new ways built on more SRD 5.1 classes with their spells taken out (the workings stay the only magic); in the winter the lore's own people fight beside the three for a beat as guests. Who they are is left to Claude (O52); the owner is told what was chosen.
5. **G2, gear found, earned and bought.**
   - Searches (F) find what each place's sheet holds.
   - Hunters and beats leave or reward what the lore gives.
   - The area books' shops sell at their own prices in each country's money, and buy back.
   - A purse, and the books' rewards paid out.
6. **F, floors.** Every building's inside gets a proper floor: flagstones, boards on joists, beaten earth, matting,
   hearthstones, worn ways, wet cellar stone, and upper floors that read as floors.
6b. **W, the writing (O47).** Every line the game speaks rewritten to the owner's standard: the cards, the cutscenes,
   the party's talk on the road and in a fight, the people's lines, the warning book. Each scene is held to the novel and
   the lore, and each is written so the player feels what the three feel (grief, anger, the small happiness of a fire, a
   meal, a joke kept between them). New lines are marked new. It is done zone by zone, Z3 first, and the scenes are
   looked at in play.
7. **R, the rest of the rulings.**
   - Brackenreach, begun on branch `v-r6`. **First pass drawn (sitting 128); finishing it is in `docs/SHORTFALLS.md`.**
   - Low Harrow. **Its dry ways laid in Z3 (sitting 131); the drowned town is Z4's.**
   - Road travel that keeps walking. **Done (sitting 132).**
   - W11, ruled (O47): the boy dies, stabbed, as in the novel, whichever way the player meets it. **Done (sitting 93).**
8. **S, one way into the game.**
   - A title page that starts the winter from W0 and plays through every built zone in story order, with saving and
     continuing.
   - The sheets, the inventory, the book and the map reachable from it.
9. **Play.** A full pass from W0 to the last built beat, played by script and looked at, the page published, and the
   game put in front of the owner with how to play it. Then V and P continue.

## Each sitting

1. Read this page and the last sitting's note at its foot.
2. Take the next unfinished batch. Check the lore before writing. Write it as data in the repo, with a readable page.
3. Run the checks: names against the lore, JSON loads, counts, the page check if the floor plans changed.
4. Commit to a branch in `The-Long-Account`, open a pull request, merge it (the owner has said to keep going).
5. Run `node tools/check_lore.js` and read what it flags. Update the counts here and write one line under "Sittings".

## Waiting on the owner

- Make `PissPotPatsy/The-Long-Account` public (the owner, 2026-12-13: "I will make the repo public later").
- Picture-making: the Canva credits are spent. The Hugging Face connector from Claude's directory runs with its
  Spaces tools off ("gradio=none"); the owner has been told how to add it as a custom connector
  (`https://huggingface.co/mcp?login`) and add an image Space at huggingface.co/settings/mcp.
- The old repo's published page and `playtest` tag (see the status note).

## Sittings

- Sittings 1 to 51 (2026-12-13 to 14: the map's detail, the 28 books, Kell Tor, things, rules, the story gathered, and the first game scenes) are in `docs/SITTINGS-1-51.md`.
- Sittings 52 to 60 (2026-12-14: M1, Z3 the Watchhouse and the Causeway, built as one walkable country with its buildings, the Greymaw, the goblin, W0 to W3, the Drowned Lantern, every place's props, the first lands, the SRD numbers checked, and the owner's O39 approval at 04:30) are in `docs/SITTINGS-52-60.md`.
- Sittings 61 to 72 (2026-12-14: the Burning Bank below the ground; M2, Z2 the Bell Road built as one country, with its towers, houses and lands, the Roofed Mile, Hollowmere Dam, Halwen House and Rook's Stair; its hunters, among them the quarry-troll, the gallery-crawler with lime and the lamp, the Bell Road's orks, the peat-boar, lych-rooks and fluecowl, the sinkbreath, the clapperhang, slabfleece and glass-pike; the hour of the day, fires, rest and the hearth event, salt; and sides in the fight) are in `docs/SITTINGS-61-72.md`.
- Sittings 73 to 80 (2026-12-14: Z2's winter beats W10 "Lime", W12 "The culvert", W15 "The third arch" and W22 "The north road goes quiet" staged, W11, W13, W14, W16 and W23 passed over for the owner's rulings; the people of the houses and the Gutter Kin drawn; the Bell Road's four cutscenes and the Halwen Stones; the thaw beats passed over and seventeen places drawn) are in `docs/SITTINGS-73-80.md`.
- Sittings 81 to 92 (2026-12-14: M3, Z1 the highland edge built as one country with its small sites, Coldbarrow, its drains and the frost line, its hunters and the Blackfen Ogre; O40 to O43 and the rulings applied; W23, W13, W14 and W16 staged; the Godot bake workshop and the gravenback; O44, fights as the open rules' turns (T1); O45 to O47 and the road map to play; the workings (T2)) are in `docs/SITTINGS-81-92.md`.

- **Sitting 93 (2026-12-14, Detroit evening): W11 "The Last Gardens", staged as ruled (O43, O47).** `data/rules/the-service-passage.json` and `.md`.
  - Rafe alone goes down the stair under the grate in Halwen's service yard. Past the stair's foot the dark is nearly whole.
  - 8.5 m along the passage, bare feet come fast, and a low shape stops an arm's length off. The book's choice: *Thrust at the shape* or *Wait for the light*.
  - Thrust: the point goes in to the guard. Wait: the shape pulls at his laces, a knife comes up between them, and the point is in before he has decided anything; the knife was for the laces. Either way the boy dies (O47).
  - The grate's grey comes back and the camera comes close: a boy, an old Halwen livery coat cut for a grown man that was never his, bare feet, a table knife. He wanted the boots. Then the card (the book's cost and finds) and the Gardens' gate: Bren Tal looks at Rafe's boots first, "Not one of ours", the gate opens for the Watch, clean linen.
  - Saved: the finds, and the beat's weight (who, what, which side) for the writing pass. The boy is drawn (new): a faded madder livery coat hanging below the knee, a button gone, bare feet, smaller than the grown.
  - The later beats' tests now count W11 among the done.
  - **New, waiting on the owner:** everything under rule in the page, among it every line not the book's own and Bren Tal's words.
  - **Checks:** routes z1 11/11, z2 and z3 16/16 each; W11 both sides to the gate; every beat test with its lost try; tac; lan, bank, index; play_fight 296/300; play_tactics 299/300 (300 troll: 29), none stuck; check_lore 0; check_hours agrees.

- **Sitting 93, second part: T3 begun, the special fights on the open rules' turns.** `game/js/tactics.js`, `data/rules/turns-on-the-field.md`.
  - The gallery-crawler, the fluecowl, the clapperhang and the slabfleece now fight on the field, with initiative and every roll shown, like the country's other hunters.
  - **Throw lime** (an action, within 4.5 m): the crawler goes home; where a beat says lime only holds it, it is Blinded for two of its turns. The thrower's next blow is at disadvantage.
  - **The lamp at it** (Edda, within 6 m): two of its turns lost sidling out of the light. **Lamp oil and fire** after the lime, where the beat gives it.
  - **The old ram's blind side** (its right as it faces): blows from there have advantage. **The charge** (SRD 5.1 Giant goat): it runs round the others at the farthest, from behind, unless a wall or a drop is at the company's side; 2d4 more and a Strength save against 13 or prone, now rolled with each one's own Strength.
  - Each breaks off with its own line: up the rope, up the flue, back to the flock.
  - A beast now finds its way round whoever stands in the line (new).
  - **Not yet:** the story's beat fights, the Causeway gap and the drains (still the old fight); the joint acts and the formations as places on the field.
  - **Checks:** as above, and tacsp (the crawler limed in the country; the ram's charge from behind and a blow on its blind side); play_tactics 300 crawler 300/300 (limed 140, lamp 138), 300 ram 300/300 (charges 195, knocked flat 74, blind-side blows 87); 300 299, 300 troll 29.

- **Sitting 94 (T3, second part): the story's fights on the open rules' turns.** `game/js/tactics.js`, `game/js/region.js` (`tacBeat`), `data/rules/turns-on-the-field.md`.
  - On the turns now: W0's guardroom passage, W2's yard and passage, W3's yard, hall and ditch, the Causeway gap, Coldbarrow's drains, W12's pipe, W15's third arch and W16's corridor. Each keeps its own end: the book's costs, the cards, and a lost fight starting the beat again.
  - **Where they stand:** the three begin in the chosen formation's places (in a pipe or a drain, one behind another); foes where they stand, or in front if far off. Narrow ground is as narrow as its walls, so in a pipe only the front strikes and the bill reaches over a shoulder.
  - **Joint acts on the field** (new: one's action, the others' reactions): Floor and Roof (Rafe flat with the point, Edda's cudgel over his back, both with advantage); the Crab (Rafe and Merrick back to back, each strikes his own side, neither caught between; two bring W16's men out); the Hang (Rafe drags a shield down for two of its turns; the bill and the maul with advantage). Learned acts carry on to later fights.
  - **Caught between** (W16): a foe in reach in front and another behind gives advantage. In a pipe the maul cannot be swung and no stake set.
  - **Still on the old fight:** W1's and W14's Greymaw (each beat's own pack) and Lew's last stand (a staged fight of his alone). Guests do not yet stand on the field.
  - **Checks:** routes z1 11/11, z2 and z3 16/16 each; every beat test played on the new turns (W0, W2, W3, W12 with Floor and Roof twice, W15 limed then oil and fire, W16 with two Crabs, and the lost tries of W12, W15 and W16 starting their beats again); new: den (the Causeway gap, the Hang played) and drains (Coldbarrow's vault, won); tac, tacsp; play_tactics 299/300, troll 29, crawler 300, ram 300; play_fight 296/300 (the old fight, kept for W1, W14 and Lew); check_lore 0; check_hours agrees.

- **Sitting 95 (K): the tree of skills and the chains (O46).** `tools/gen_tree.js` writes `data/rules/tree.json` and `.md`; read by `game/js/region.js` (the tree, K, and the sheets) and `game/js/tactics.js`.
  - **The tree:** for the drilled (Rafe, Merrick) and the strong-backed (Edda), levels 1 to 20, 169 nodes. At each level the SRD 5.1 gives its own (Second Wind, Action Surge, Improved and Superior Critical, Extra Attack to four blows, Indomitable, Remarkable Athlete, Survivor; Rage, Reckless Attack, Danger Sense, Frenzy, Fast Movement, Feral Instinct, Brutal Critical, Relentless and Persistent Rage, Retaliation, Indomitable Might, Primal Champion), renamed in this world's words, and one choice is made: an ability gain or the feat Grappler where the SRD gives one, a fighting style where it gives one, each one's own gain at 4 (O39), and otherwise this world's own talents and chains (new). Levels 1 to 3 are already chosen for the three (new).
  - **The screen:** K opens it, and it opens by itself when a level is reached; a choice is a button, kept in the browser. The sheets (P) and the hint name it.
  - **In the turns:** the choices change the numbers (Strength, Constitution, Armour Class, speed, initiative, critical range, extra blows, hit points) and add acts: Grapple (the close hold), Frenzy, Retaliation, Relentless Rage, Survivor, Indomitable on death saves, Holding fast, the last word, Driven home, Old hand, Great Weapon Fighting, Dueling, a better thrown stone.
  - **Chains** (new): Call the mark starts one; Close in behind (within 1.6 m of the caller) and Loose on the turn (a stone from anywhere in range) join it with their reactions; a miss breaks it; Each blow on the last gives each link after a hit advantage and 1d6 more. Every roll is shown.
  - **Checks:** routes z1 11/11, z2 and z3 16/16 each; every beat test and its lost try; den, drains, tac, tacsp; new: tree (three level up to 5, choose, a chain played on Greymaw); play_tactics 300 tree 299/300 (1,046 chains called, 94 ringed links, 151 broken), 299/300, troll 29, crawler 300, ram 300; play_fight 296/300; check_lore 0; check_hours agrees.
  - **New, waiting on the owner:** every talent and chain, the names given to the SRD's features, and the three's choices at levels 1 to 3.

- **Sitting 96 (15 Dec 2026, early): G1, gear worn and wielded; the chains made over (O49); O48 to O51 recorded.** `data/rules/gear.json` and `.md` (`tools/gen_gear.js`), `game/js/gear.js`, `game/js/tactics.js`, `game/js/region.js`.
  - **Six slots** (right hand, left hand, armour, head, cloak, belt or back) and the gear screen (I): what each wears and carries, its weight against what they can carry (Strength x 15 lb), take off, wear, give to another. The kit follows the story's own finds and spends to the chapter reached: Rafe's sword, ringed coat and the Watch shield; Merrick's bill, then the short re-hafted bill (W5), his scale coat, then Crown mail (W7, 8.5 kg as the lore gives it); Edda's oak stake and, from W3, the fence-maul; Stott's knife, a spare Watch shield, T. Gale's helmet and Lew's axe where the beats find them.
  - **The sheets and the turns read the gear**: Armour Class from armour, Dexterity and shield (Edda's is now the open rules' 11); each weapon's die and its SRD properties; bows, crossbows and slings by Dexterity at their own ranges, with the high ground; ammunition spent and half found again; loading; thrown weapons picked up after; two-weapon fighting; heavy armour's Strength and speed. Two fighting styles join the tree (Archery, Two-Weapon Fighting); Defence counts only in armour.
  - **The weight of a blow** (O46): each blow's wind-up, strike, stop and recoil timed to its weapon's weight, the struck thrown back by it, the view shaken by the heaviest; a heavy swung weapon's hit can throw the struck back 1.5 m on a failed Strength save (new). In a pipe a heavy weapon without reach cannot be swung.
  - **The chains made over (O49)**: the three share one turn when they stand next to each other in the order, acting in any order; a foe knocked down, thrown back, held, blinded, its shield dragged down, counted or marked is opened, and the others follow up once a turn for a small edge (1d4, or advantage). Call the mark is a bonus action, once a fight. The free reaction strikes are gone: 300 marks and 220 follow-ups in 300 fights, against 1,046 chains before.
  - **O48 to O51** recorded in `lore/CANON.md`: no black space; everyone and everything in 3D; chains as that game has them, not overplayed; companions of several classes (the thaw's roster; winter guests; the five ways and new ways without spells); the order: gear, chains, then 3D. The road map gains 4b (3D) and 4c (companions).
  - **Checks:** routes z1 11/11, z2 and z3 16/16; every beat test and its lost try; den, drains, tac, tacsp, tree; new: gear (equip, the sheet changes, a fight with a crossbow: five shots, two bolts found again); play_tactics 299/300, troll 24, crawler 300, ram 300, tree 299 (300 marks, 220 follow-ups), new gear mode 297 (462 shots, pushes 54); play_fight 296/300; check_lore 0; check_hours agrees.
  - **New, waiting on the owner:** everything in `gear.md`; the push and its DC; the blows' timing; shared turns, openings and the follow-ups' sizes; the three's starting kit where the lore does not give it.

- **Sitting 96, second part: 4b begun, the three in 3D, the ground filled, no black (O48).** `game/js/body.js`, `game/js/cover.js`, `game/three.html`, `docs/THREE-D.md`.
  - **Rafe, Merrick and Edda are 3D figures** in the country, the fights and the beats: a skeleton of nineteen bones, a skin swept along it and bound to it, clothes over it (Rafe's ringed coat and the Watch's grey cloak swinging behind a walk; Merrick's scale coat and the scarf over his mouth; Edda's wool coat, apron and kerchief), a head modelled from its profile, hands, boots. They hold what the gear gives them (the sword and the targe, the bill, the maul with the stake at her back), the left hand reaching for a two-handed haft by itself. Idle with breath, ready, walk, run, attack shaped by the weapon (a swing, a thrust, a cut, an aim), hurt and fall; each blow timed to its weapon's weight. `three.html` shows them turning, with every move. `?flat` keeps the drawn figures.
  - **The ground filled** in 3D around the company, square by square and the same each visit: moor-grass clumps, short grass, heather, dead bracken, rushes in the wet, stones and scree, moss; sedge, rush and peat in the fen. Nothing on a way, in a land, in a house or in deep water.
  - **No black (O48):** the haze is the background, and the land goes on 1.5 km past every country's edge, into far ridges in the hills and low wet ground in the fen.
  - **Checks:** routes z1 11/11, z2 and z3 16/16; every beat test and its lost try; den (the Hang played), drains, tac, tacsp, tree, gear, lan, bank, index; play_tactics as before; play_fight 296/300; check_lore 0; check_hours agrees.
  - **Next (4b):** the three refined (faces, hands, cloth, wounds, the fall); the folk on one body with many looks, then the named people; the beasts one at a time, the Greymaw first.

- **Sitting 96, third part: the Greymaw in 3D.** `game/js/beast.js`: a four-footed skeleton of twenty-one bones, swept skin, the bestiary's look (a hound gone rangy, the matted grey coat, one torn ear, the collar grown into the neck; the yellow dog with the near forefoot white), walk and trot, the stalk, the lunge and bite with the jaw opening, hurt, and the fall. In every country and fight where the Greymaw hunts. The people's fall now lies on the ground. **Checks:** run in full, as above. **Next (4b):** the three refined; the folk; the goblin and the ork.

- **Sitting 97 (15 Dec 2026, early): 4b, the three refined and the folk in 3D.** `game/js/body.js`, `game/three.html` (`?folk` shows ten of the folk), `docs/THREE-D.md`.
  - **Faces sculpted** for every body: skull, jaw and chin, brow, sockets, nose, cheekbones, lips, skin warmed and shadowed, a short beard's shadow, eyes with iris, pupil and lids, brows, ears, hair with its own line; fuller shoulders and neck.
  - **The folk in 3D:** every drawn folk figure made a body from its own colours and marks (art.js's table, from their entries), with what they carry: Old Edrin's beard and bib, the runner's staff, Sere's stick, Brik's frame, Sella's rod, Luke's spear, Oren's mail, the queue's pails and jars, W11's boy, Lew Ashby's axe. Heights, builds and hair are new where an entry gives none.
  - **Lighter:** figures off the screen are not drawn and each head is three draws (a crowd of 3D folk had lost the page's drawing in the software check).
  - **Checks:** the full run, as before.
- **Sitting 97, second part: the goblin and the ork in 3D; the fen's reeds and sedge in 3D.** `game/js/body.js` (goblin and ork looks, their own heads, the stoop), `game/js/region.js` (reeds and sedge as 3D clumps; an ork's shield taken off when it is split), `game/js/cover.js`. The drawn figures stay behind `?flat`. **Checks:** the full run.
- 2026-12-14, 20:13, the owner: "look at the entire map and every place in that map and come up with an elevation for everything ... hills, cliffs, rivers, lakes etc." and "visually show me everything". **The lie of the land** (`data/relief/`, new, not ruled on): every zone's ground designed from the lore (`tools/relief_spec.js`: 252 forms, each with its reason), 34 rivers, channels and coombes, 18 lakes, meres, tarns and ponds, the sea and the fen's water, and a height for all 911 places; the eight walked seams meet at one height. `game/js/relief.js` computes it for the game too. Pictures in `docs/relief/` and on one page: https://claude.ai/artifact/W5cKSnggPfc2wZFypzzu3X. Not yet in the game: Z1 to Z3 still draw their old ground; using `relief.js` there is V1's work.
- 2026-12-15, 00:39, the owner: "tell the game chat to pick it up": the lie of the land goes into the game here, as V1 (see V1 above for what it takes). The chat that made the ground leaves the game to this one.
- **Sitting 97, third part: the quarry-troll and the ogre in 3D; the highland's depth of field mended.** `game/js/body.js` (troll and ogre looks and heads, crust textures, the two-fist pound, big-frame controls), `game/js/region.js` (bodies built at the bestiary's height are not scaled again; the focus measured to the party's own ground), `game/three.html` (`?big`, `?solo=`). **Checks:** the full run.
- **Sitting 97, fourth part: the gallery-crawler in 3D (first pass).** `game/js/beast.js` (the crawler from the bestiary's witnessed traits; the builder's new controls), `game/three.html` (`?solo=` takes beasts). **Checks:** the full run.
- 2026-12-15, 01:07 and 01:08, the owner: O52 (the proposals approved; the rest, the companions and V1's timing, left to Claude; every named person described and drawn) and O53 (a deep polish on every person and beast when all are done, then on down the list). In `lore/CANON.md` and 4b above.
- **Sitting 98: the peat-boar in 3D; the beasts' leg tops tucked in; O52 and O53 recorded.** `game/js/beast.js`, `lore/CANON.md`, `docs/THREE-D.md`. **Checks:** the full run.
- **Sitting 98, second part: the slabfleece in 3D; the first 59 people described (O52).** `game/js/beast.js`; `data/looks/z3.json`, `z2.json`, `z1.json` (every person of the three built zones: age, height, build, skin, hair, eyes, face, dress, what they carry, marks, manner, voice, and which facts are the lore's), `tools/gen_looks.js` builds `lore/people-additions/looks.md` and `game/js/people-looks.js`. **Checks:** the full run; check_lore 0.
- **Sitting 98, third part: the gravenback in 3D (O43's head); 18 more people described (O52).** `game/js/beast.js`; `data/looks/novel.json` (Osgar, Cuddy, Wynn Carrow, Pim Haddow, Dunstan Kerr, Nessa Lowde, Ned Parr, Aldith, Jude Marle, Harne, Dack, Tansy, Bryce, Hob Carr, the widow Sayer, Ansel, Dunn, Edric Voss); Tobin Crane's stove-plate from the novel added. 77 people described in all. **Checks:** the full run.
- **Sitting 98, fourth part: the lych-rook in 3D; one draw per material; 40 more people described (O52).** `game/js/beast.js`, `game/js/body.js`, `game/js/region.js` (a flying bird's lift reaches its pose); `data/looks/z4.json` (18) and `z4b.json` (22). 117 people described in all. **Checks:** the full run.
- **Sitting 98, fifth part: the clapperhang and the fluecowl in 3D; Z7's people described (O52).** `game/js/beast.js`, `game/js/region.js`; `data/looks/z7.json` (9); Tobin Crane's age and forearms corrected from Z7's book. 126 people described in all. **Checks:** the full run.
- **Sitting 98, sixth part: the described people drawn as themselves (O52, first pass); Z5, Z6 and Z8a described.** `tools/gen_looks.js`, `game/js/people-looks.js`, `game/js/body.js` (people from the looks; seven hair styles; face width and cheek; a person's shawl round the shoulders), `game/js/region.js` (a described person drawn as `person-<key>`, the Kin too; their drawn stand-in is a plain folk sheet), `game/three.html` (`?people=`); `data/looks/z5.json` (7), `z6.json` (7), `z8a.json` (10). 150 people described in all. **Checks:** the full run (a first run caught the drawn stand-in missing).
- 2026-12-15, 03:32, the owner: O54 (Claude's four free ways to a better look agreed, to be taken in Claude's order: better light in the three.js game; CC0 MakeHuman bases and Blender bakes for the people; a desktop build after Play; a Godot port after Play). In `lore/CANON.md` and 4b.
- **Sitting 99: the sinkbreath's mound in 3D; every other living person described (O52).** `game/js/region.js` (`setSinks`, `sinkStep`); `data/looks/z8b.json` to `z8m.json`, `z9.json`, `z10.json`, `z12.json`, `z13.json`, `z14.json` (52 people of the far zones) and `others.json` (23 living people in no book: the five Act companions of `godot-people.md`, Brackenreach's Factor and widow, Garran Wold, Tam, the Bent Span's Arn, Ivett and Gilda, and the eleven first arrivals at Dunmere, drawn as on their arrival night; how long ago that was is for the owner to settle). Petrok Nance's age set back to the additions' forty-five. `tools/gen_looks.js` now refuses two people with one key. 225 people described in `lore/people-additions/looks.md`. Not described: the long dead, names on rolls, Lady Maudren Halwen (nobody on the road has seen her), Ysmay Marne (behind Kell Tor's gate). **Checks:** the full run (routes 11/16/16; pt 299 of 300; pf 296; hours agree; lore 0), and each built zone loaded again after the looks grew.
- **Sitting 100: the deep polish (O53), first part: real faces, hair and marks, with O54's free tools.** `tools/bake_head.py` cuts MakeHuman's CC0 base head and the targets that shape a face into `game/js/head-mesh.js` (credited in `NOTICE.md`); `game/js/body.js` shapes it per person (sex and age, the entry's face numbers, a dozen more from the name), paints each face's own map (lines of age, weather, freckles, scars, burns, tattoos, soot), and draws the marks the entries name (missing brows, the paler eye, spectacles, stained hands, lost fingers, Gil Rudd's peg), each hair style's own shape and beards along the jaw; `tools/gen_looks.js` reads the marks from each description and gives undyed cloth a different natural shade per person. The same head serves the three and the folk. **Checks:** the full run.
- **Sitting 100, second part: shoulders and hands.** `game/js/body.js`: sloped, rounded shoulders; arms and coat sleeves started inside them; a rounder trunk; flat hands with a thumb. **Checks:** the full run.
- **Sitting 100, third part: the light (O54), first part.** `game/js/post.js` (ambient occlusion from the depth, edge smoothing, a grade per country after the tone), `game/js/region.js` (each country's grade; `?noao`, `?nograde`). **Checks:** the full run; stills of Z3, Z2 and Z1 before and after from the same spot.
- **Sitting 101: the sun's shadows (O54).** `game/js/region.js` (a shadow map following the party; the sun's share of the light raised, the sky's lowered; `?noshadow`), `game/js/post.js` (drawn for the world, not the mirror), `game/js/cover.js` (stones and shrubs cast). **Checks:** the full run; stills of Z3, Z2 and Z1 before and after.
- **Sitting 101, second part: coats, and every limb the right way out.** `game/js/body.js`: parts swept downward now face out (they had been inside out); wool coats with sleeves to the wrist; skirts by the description's length, gowns flaring. **Checks:** the full run.
- **A correction to the three's descriptions.** Sitting 98 gave Rafe a wound in the ribs and cheek, Merrick one in the arm and Edda one in the calf as "the story's wounds"; the novel's own are Merrick's eel bite in the calf in chapter 6 (`lore/held-the-gate.md`) and Edda's thigh in chapter 27 (`docs/STORY-CONSTRAINTS.md`), and none is named for Rafe. `data/looks/z3.json` now says so.
- **Sitting 101, third part: the novel's wounds, bound.** `game/js/body.js` (`wound`), `game/js/region.js` (Merrick's calf from chapter 6, Edda's thigh from 27). **Checks:** the full run.
- **Sitting 102: the beasts the right way out.** `game/js/beast.js`: every swept part's walls and caps turned to face out (they had been inside out, as the bodies were). Each beast looked at from the side and three-quarter. **Checks:** the full run; front-only against double-sided renders of every beast.
- **Sitting 102, second part: V1 begun, the uplands on the lie of the land.** `game/region.html` (loads `relief.js`), `game/js/region.js` (`loadRelief`, `reliefGrid`, `upLow0` from the design's softened heights; `?oldground`). Z2 and Z1 stand at the design's heights; the fen and the relief's water are next. **Checks:** the full run; oblique stills old and new at z2-2, z2-20 and z1-20.

- **Sitting 103: V1, the fen on the lie of the land.** `game/js/region.js` (`fenLift`, `fenLiftF`, `FEN_LOW`; the relief loaded for the fen too). The design's Causeway bank (3.4 m) is the fen's own datum: the water, the Causeway, the drowned inns, the Drowned Lantern and the south keep their levels; ground the design raises (the Watchhouse's rise, Moss Hythe, the burning moss, up to the Bell Road's foot) rises with it and holds no standing wet once it climbs; houses, lands, ways and the Burning Bank take the same lift. The atlas's reeds and water at the Long Stable are kept along a wet arm from Withy Bottom (new: its line and width). The relief's rivers and lakes in the uplands are left for V5 (see V1). **Checks:** the full run; stills of the fen old and new from the same spots.
- **Sitting 103, second part: buildings, first part: masonry.** `game/js/masonry.js` (new), `game/js/region.js` (`buildHouse`). Every wall darkens with damp at its foot and, open to the sky, pales at its head, a piece at a time in its own tone; the outer walls stand on a plinth course, with dressed quoins laid long and short at the corners; ash lies drifted against the walls, deepest on the north-west (the atlas's "ash drifts against every wall", of the Watchhouse; elsewhere new). The towers and the lands' own buildings are next. **Checks:** the full run; close stills of the Watchhouse, the Causeway tower, the toll house and Saint Ebbe's.
- **Sitting 104: buildings, second part: masonry everywhere, roofs, doors.** `game/js/masonry.js` (`dress`, `roofPanel`, per-stone tones), `game/js/region.js` (`buildTowers`, `buildUpLand`, `buildLand`, `buildHouse`; `__region.ground`). The Bell Road's towers (shaft and chapel), the upland lands' houses (the warden's house, the Bent Span's shelter, the lodge and the rest), the fen's drovers' hall and turf hut take the damp foot, plain dressed quoins (each block its own tone) and ash drifted against their walls; roofs have a ridge, eaves boards, a little sag and mended patches; the zone houses' outer doors have a lintel stone, dressed jambs and a threshold slab, which go down with the near walls when the camera cuts them. Each builder has its own dice for this, so nothing else moves. New by rule: every size and colour. **Checks:** the full run; close stills of eight buildings in Z3 and Z2.
- **Sitting 104, second part: props, first part: the Watchhouse's door.** `game/js/region.js` (`barterBoard`, `buildHouse`). The barter board carries its own words chalked on dark planks, as `lore/items-and-texts.md` 23 writes them, readable at the door; the nail shrine by the doorway (`lore/the-faiths.md`: a nail for an open door; take one and you owe one) is drawn as bent nails driven into the joints beside the door and a ledge of loose nails (new: where on the wall, and how many); the fen roofs' mended patches toned to the roof. **Checks:** the full run; close stills of the door.
- **Sitting 105: props, second part: the Watchhouse's words and hall.** `game/js/region.js` (`carvedTex`, `decal`, `buildHouse`). The atlas's words cut where it puts them: THE CROWN DID NOT under the lintel, 1.35. DO NOT WIDEN. in the inside jamb, and the nail shrine's A NAIL FOR AN OPEN DOOR. TAKE ONE AND YOU OWE ONE on a board over the nails; the ash-post's thirty notches with one year missing; the hearth on its plinth given a fireback black with soot, soot up the wall and a kerb of stones; the tally room's nail holes and the paler stone where the salt bin stood (atlas). New: where each is laid, which year is missing, the fireback, soot and kerb. **Checks:** the full run; close stills of the door.
- **Sitting 106: props, third part: the Watchhouse's yard.** `game/js/region.js` (`namingStone`, `namesTex`, `gallowsPost`, `outsideFire`, `causewayMarker`, the drain's mouth in `buildHouse`). The Naming Stone is the flat stone the dead were laid on (act one), on footing stones, its top worn smooth and paler than its sides, old names scratched past reading and the three new this autumn, HAL, Mab and WREN, in three hands (`lore/held-the-gate.md`); the gallows stump is the tall gallows post, a squared oak post with a rotted top, the mortise where the arm went and an iron staple; the Outside Fire has its ring of dark stone and seven sleeping hollows lying out from the fire, so none is across another's line to the dark, and the doorstep due of one rag and one stick in its low box (atlas); the leaning Causeway marker at the yard's south-east edge with OLD CAUSEWAY, TOLL HOUSE AHEAD - WATCHHOUSE BEHIND (`lore/items-and-texts.md`); the drain's mouth, a crawl wide, into the yard ditch. Each stands at the spot its place already used, so nobody moved. New: every shape and size, the hands the names are cut in, the hollows' count, the marker's place. **Checks:** the full run; close stills.
- **Sitting 107: props, fourth part: the Watch's words on the fen's north edge.** `game/js/region.js` (`fenWords`, `buildHouse`). Every short text `lore/items-and-texts.md` 4.2 gives the Watchhouse's ground is now cut or painted where it says: the lintel's WAYFARER'S WATCHHOUSE / CROWN OF ORLEN / KEEP THE DOOR. KEEP THE ROAD. on a panel over the door, THE CROWN DID NOT. scratched underneath, later and deeper; the inner wall tally on the north wall by the supply chest, thirty notches in rows of five and a thirty-first scratched and not finished, with ONE FOR EACH WINTER. CUT IT WHEN THE THAW COMES.; KEEP THE LAST COAL on the hearthstone; the choke-point wall's CAUSEWAY WATCH / HELD S.3 - S.29 / NO RELIEF CAME. WE HELD IT ANYWAY. on a stretch of the Watch's road wall by the Fen Gate; the Spore Hollow board at Withy Bottom's east edge; LEAVE on the feeding-ground stake under its cow skull at the Long Stable. The Bell Road's words were put off to sitting 108 for these. New: the panel, the road wall's stretch, where each stands. **Checks:** the full run; close stills of each.
- **Sitting 108: props, fifth part: the Bell Road's words, and the Roofed Mile mended.** `game/js/words.js` (new), `game/js/region.js`. The Roofed Mile's travellers' walls carry readable cuts in four recesses by z2-11: the atlas's boat, hand, a family's children with their ages and cart, with names and dates all new (the older by the quays' years of the Compact, the later by S.). Mending found on the way: the gallery's walls, arches and vault had every piece laid a quarter-turn out, so the recesses stood edge-on, and the coarse ground sloped up through the arcade from the hill; both are put right. Halwen's Chapel of the Kept Hand: the carved hand over its door redrawn, the fingers polished pale, the flame chipped (atlas; `lore/halwen-house-private-chapel.md`); inside, that file's covenant recess and memorial wall in its own words (that file calls itself proposed lore). Darnel Cross's sign, the yellow sheaf and the white horse with its head gone to the weather, and Ossa Denn's charcoal dates on the split beam from S.24. Saint Vey's painted sky drawn to the ceiling's own shape. The Roofed Mile board's copy nailed up inside the Watchhouse (items-and-texts 4.2). Coldbarrow's gate words were already drawn in an earlier sitting. New: every name, date and line on the travellers' walls, the initials on the memorial wall, the years after S.24, the board's place on the wall, every shape and colour. **Checks:** the full run; close stills of each.
- **Sitting 109: props, sixth part: the chapel's figures, the kiln's dead man.** `game/js/region.js` (`keptHandChapel`, the Split Kiln), `game/js/words.js` (`shellChalk`). Halwen's Chapel of the Kept Hand, inside, from `lore/halwen-house-private-chapel.md` (which calls itself proposed lore): five carved figures in shallow niches with their faces covered by tied cloth strips (Saint Edras behind the altar, his closed hand raised round a flame; the woman with the water vessel; the watcher with the shuttered lamp; the kneeling soldier; the child holding an adult's empty glove); the rail sawn away but for the gate's two uprights and the pale scar; the family's kneelers; the altar's worn corners, empty lamp hollow and broken-and-mended base; the pins, bead, folded cloth, cup handle and bent nails behind it, one nail wrapped in pale thread. The Split Kiln's dead man's place (atlas): his tools under a low heap of each year's lime by the working kiln's draw-hole; sea-shells in the chalk cut (atlas). Edrin's bell, Rook's Stair's board and chalk marks and Coldbarrow's racks and gate were already drawn. New: the niches' places, every shape and colour, the tools, the shells. **Checks:** the full run; close stills of each.
- **Sitting 110: props, seventh part: the Bell Road's rooms.** `game/js/region.js` (`laidHalf`, `darnelRoom`, `gardenShed`, `bellTender`). Halwen's dining table: its surviving half still laid, the plates left and the silver gone. This puts the atlas's laid table on `halwen-house.md`'s halved one (the two files disagree; the atlas's words are kept and both read true this way). Also a cup of candle grease and a spoon worn thin in the cabinet, USE BACK STAIR under the remaining stair rail (`halwen-house.md`), and the room nobody claims with its unlocked door standing a hand's width open and nothing drawn behind it (the owner's to decide). The Last Gardens' storage shed: the inspection trestle, a slit sack, a probe, a sieve and the chalked sacks. Darnel Cross's common room: seven households behind grey blankets on lines, a pot and a bed-roll in each space, the one hearth and the nailed stair. The Bell-Tender's choked roof drain with the tools Edrin cannot use, and his father's stroke-book by the fire. New: every count, place and shape. **Checks:** the full run; close stills of each.
- **Sitting 111: props, eighth part: the highland edge's marks, the drovers' benches.** `game/js/region.js`, `game/js/words.js` (`benchCuts`, `coldMark`). The Hewers' Cross had never been drawn (its sheet says "the cross", the rule looked for "stone cross"); it now stands with its cold-light mark worn into its face, three short strokes and a ring (the Z1 book, Q15). The Charter Stones' first post has its lead seal stamped with the Crown's mark (site-z1-59-1). Coldbarrow's best rack tools carry a glim-wright's mark (atlas), and its blood channels are red-brown. Bellwether Yard's hall benches carry the drovers' marks and their dogs' names (atlas). Coldbarrow's store, beds, troughs, anvil, hoist and chain, racks and roofs were already drawn. New: the dogs' names and marks, the mark's wear, which tools, the seal's size. **Checks:** the full run; close stills of each.
- **Sitting 112: props, ninth part: the fen's rooms.** `game/js/region.js` (`tollHouse`, `ebbeChapel`, `woodenHorse`, `lanternMore`, `warmRows`, a Greymaw-tracks rule), `game/js/words.js` (`reedMat`). The toll house: the bar's lifting chain, the toll table with the Watch's salt measure and tally-stick, the hearth's breast, hood and black flue (what its sheet says to look up), a stool for whoever sits up with the fire, and gnawed holes where the scratching is. Saint Ebbe's: the targe over the door, pitch and tallow torches by it, the vestry press locked, three jars in the oil store, the empty bell-cote, and Wilkin's wooden horse in place of a headstone (atlas). The Drowned Lantern: front steps into the water, old tuns and eels in the brew-cellar, the healer's needles. The Warm Rows: reed matting hung and laid, pots at the cooking holes, peat-bricks, bog-oak bowls. Greymaw tracks round the hollow's rim (z3-52), which no rule had drawn. Already drawn and left alone: Moss Hythe, Bellwether Yard's numbered gateposts and empty yoke, the taproom. The Nine Stakes is in Z4, so it waits for that pass. New: every count, place and shape not quoted, the broom, the tuns, the horse's look, the tracks' curve, the weave. **Checks:** the full run; close stills of each.
- **Sitting 113: props, tenth part: the Bell Road's small sites; door frames retired.** `game/js/region.js` (`buildBellSites`), `game/js/words.js` (`pitBoard`, `coachTimetable`). Z1 and Z2 were swept for places with nothing of their own drawn; most are drawn by their own land or house, or are hunters' grounds or views. Five of the Bell Road's small sites (atlas 10-zones) had only a black door frame and are now drawn. The Wether Bield: a curved dry-stone windbreak, a flock's bones in its lee, a bell-wether's collar with its strap empty. The Lime Fall: the road white for a hundred paces, the wagon down on its broken axle, split sacks, the scrapings. The Moth Barn: stone walls under a sound roof, the beams grey with ash-moths. The Carriers' Pit: the pit white with lime, the board of names facing the road (eighteen lines, new), the spring's lime heaped ready. The Last Coach: on its side in a rock cutting, its doors stood up round a hearth of road stones, the horses' bones by the shafts, the timetable pinned inside (the stages are the road's own places; the hours are new). Door frames retired where a place's own builder already draws it (the towers, the Hewers' Cross, the Stone Ruts, the Halwen Stones, the Roll Stone, the Spent Beacon, the Eel Weir, the cutters' banks). Next: Z1's venting slopes and the Greystair fork, which still stand as frames. New: every size, shape, count and place, the board's names and the hours. **Checks:** the full run; close stills of each.
- **Sitting 114: props, eleventh part: the venting slopes; the props pass closed.** `game/js/region.js` (`buildVentSlopes`), `game/js/words.js` (`brassTag`). The Bloom drifts (z1-6, z1-13): grey dust lying like snow, white threads in the soil, the spores hanging still, and the miners' dead under corpse-caps with their brass tags (a stair of three steps over a number; the numbers are new). The flower ground (z1-7): green turf, primroses and coltsfoot, steam off the stones, bees out early (atlas). The vent line (z1-14): seven crusted cracks, fumaroles, a pool hot enough to boil, and a row of slagskinks on the warm rock above one crack (the sheet's small black lizards). The edge of the venting slopes (z1-19) and the Greystair fork stone (z1-5), its arrows worn. Their door frames are retired. The props pass is closed for the built country: only Low Harrow, Brackenreach (R) and Kell Tor's tarn (K) still stand as frames. Next: the look pass, V2 textures. New: every size, count, colour and place. **Checks:** the full run; close stills of each.
- **Sitting 115: the look pass, V2, first part: the ground by biome and wetness.** `game/js/ground.js` (new: four code-painted tiles per country and a blending Lambert material), `game/js/region.js` (`gmixAt`; the ground, the far skirt and the lands' patches carry the weights). The fen: peat and dead grass, black wet peat with standing water, ash in drifts and hollows, reed litter. The Bell Road: sheep-turf, grey stone breaking through on slopes, ash and dust in hollows, lime-white ground by the kilns and the Lime Fall. The highland: grey turf, scree, grey dust like snow, black cinder round the slag and vents. Every place, way and beat is where it was; `?flatground` shows the old tile. Measured: ten render steps 115 ms against 110; an upland page loads some 6 to 8 s slower on the software GPU. New: every colour, stroke, count and threshold. **Checks:** the full run; before and after stills from the same nine spots.
- **Sitting 116: the look pass, V2, second part: stone and its weathering.** `game/js/stone.js` (new: four stone faces painted in code at 256 px, ashlar, coursed, dry and rubble, and a jointless face for quoins and jambs; a weathering shader; soot films), `game/js/region.js` (every stone tile drawn from stone.js; the fine stone mipmapped and uploaded once; roofed rooms' inner faces kept clean; soot over the doors of houses with a fire and on chimney heads). Moss spreads from the joints on the weather side and on what is level, with small orange and grey-green lichen, run-off streaks and ash on ledges, in amounts set per country. Every wall, door and solid is where it was; `?oldstone` and `?noweather` show the old. Measured: loading unchanged within the spread; ten close render steps at Darnel Cross 81 to 125 ms against 75 to 86. New: every colour, size, amount and threshold. **Checks:** the full run; before and after stills from the same twelve spots.
- **Paused and resumed.** The owner paused work at 18:07 on 15 December ("when your task is done put a pause on future work for right now") and resumed it at 07:02 on 16 December ("go").
- **O55 (the owner, 16 Dec, 04:26): Godot, and the phones.** "I want to use Godot because it will give us the best results ... I also want it to run on my and my brothers phones when it is complete." Both phones are Android; the move to Godot starts after the game is playable (Play, step 9); while the Godot version is built, the browser version is frozen for reference. And at 04:31: "for right now I want it too look as damn good as possible", and to play it on his PC as well.
- **Sitting 117: the look pass, V2, third part: wood, roofs, iron and cloth; and S begun, a way into the game.** `game/js/surface.js` (new: wood, roof boards, slate, thatch, turf, heather, iron and cloth painted in code at 256 px), `game/js/stone.js` (each surface weathers in its own measure; slate, thatch, turf and heather laid by where they lie in the world, so a slate is a slate's size on any roof, Coldbarrow's instanced roofs included), `game/js/region.js` (every wood tile, the houses' roof boards, the lands' slate, turf and heather roofs, the drovers' hall's and Lew's thatch, the Moth Barn's slate, and the iron of the toll house, the chapel, the Warm Rows, the props and the towers drawn from them; `?oldsurf` shows the old). **S begun (the owner, 07:33: "update the repo with a playable game so I can play as we work"):** `game/index.html` is now the title page (Continue, Begin the winter, Chapters, Walk the country, How to play, and forgetting a save), over a picture the game drew; the first test scene moved to `game/causeway.html`; in story mode, when a country's staged chapters are done a link leads on to the country where the winter goes on, and when the built winter ends it says so (`STORY_ZONE` in region.js). The README says how to play. New: every colour, size and amount. **Checks:** the full run; before and after stills from the same spots.
- **Sitting 118: the look pass, V3, lighting: the fires' light.** `game/js/firelight.js` (new: every open fire and every lit doorway a source; only the four nearest the eye are given a real light, which flickers and falls off, and every source, near or far, lays a warm glow on the ground and a halo round its flame, both growing with the dark), `game/js/region.js` (the sheets' lit fires and the drovers' hall's fire moved from their own lights onto it; a glow at the door of every house that keeps a fire and every land house that smokes; `?oldlight` for the old). What V3 asked for that was already there is kept: the sun and its shadows through the day, the hour's light, ambient light and sky by weather and hour, the haze thickening with the weather, and the ambient occlusion of `post.js`. Measured: ten render steps by the Outside Fire at night 107 to 119 ms against 103 to 155 (within the spread); loading unchanged. New: every colour, power and reach. **Checks:** the full run; stills by day and night from the same spots.


- **Sitting 119: the look pass, V4, the weather on the ground.** `game/js/wxlook.js` (new): the wind sways the reeds, sedges, tufts, twigs and ferns from the north-west, strongest in the red wind; sleet wets the ground, stone, wood, roofs and people, which dry after it (slowly in the frost, fast in the wind); water stands in the hollows, on the fen's wet ground and in the ways' ruts, showing the sky; ash settles on level ground, wall tops and roofs and is washed and blown off; a mist lies low below where the party stands, thick in the miasma and at dawn. `ground.js` and `stone.js` carry the wet and the ash; `region.js` drives them from the six weathers, which already followed one another every few minutes. Not done: moving cloth (almost none is hung yet; V9). `?oldwx` shows the old. Cost within the spread. New: every amount, rate, colour and threshold. **Checks:** the full run; stills in sleet and ashfall from the same spots in all three countries.

- **The owner, 16 Dec, 08:57: "when you get a chance work on soundfx and a full music score for what we have so far. Use the story and the Bible to guide it."** Taken next, before V5: sound effects and a full score, made in code from the lore and the story, nothing copied or imported (O22).

- **Sitting 120: sound effects (the owner, 08:57).** `game/js/sound.js` (new): every sound made in code with the Web Audio API; nothing loaded, nothing copied (O22). Feet by the ground under each of the three, and wet after sleet; each weather's bed (ash's hush, the miasma's damp and drips, sleet's hiss and patter, the frost's ticks and creaks, the red wind's roar and cinders, the Calm's near-silence); the nearest fire; water lapping; doors and stairs; fights (the swing's air by weapon weight, the hit at the strike, shields, bows, slings, a body falling); the beasts by their entries (the orks make no calls; the Greymaw's howl answered from two directions; the herons' scream at a death in the fen); the workings' breath with no words; the level-up and the book's page; the title page's quiet. Hearing follows the weathers' own numbers; the miasma and a roof muffle. The Bell Road's bells are not rung; only the Bell Pool's sounds, under the water, on still nights in the Bank. M mutes; the volumes are on the title page; `?nosound`. `docs/SOUND.md`. New: every pitch, length, loudness and rate.

- **Sitting 121: the score.** `game/js/score.js` (new): generative music made in code (a reed, bowed and plucked strings, a drone, a skin drum, struck metal sparingly), nothing copied (O22). A theme for each country (the fen: D aeolian, a reed; the Bell Road: A dorian, plucked, no bells; the highland edge: E aeolian, high harmonics), turned by night and by each weather (nearly silent in the Calm); a fight's drum and ostinato rising with the threat and falling after; a colour for each staged chapter (Lime and the Fold silent on purpose); a close at a chapter's end; the title page's statement; quieter indoors and in the Bank. No two-note whistle anywhere, since the whistler stays open. `?nomusic`. `docs/SOUND.md`. New: every cell, mode, tempo, instrument and rate.

- **Sitting 122: the look pass, V5, water.** `game/js/water.js` (new): the ground's heights drawn once from above, so water knows its depth. The fen's meres keep their mirror and take the wind's ripples (a mirror in the Calm, choppy in the red wind), peat-brown shallows and black depths, a scum line at the bank, sleet rings. Hollowmere and Rook's Stair's sump get a still-water material (the sky by the angle, the banks shown dimly from the heights, ripples, grey-green by depth, scum, rings). The banks darken wet above the waterline (`ground.js`). Not done: the relief's rivers in Z2 and Z1 with their fords and bridges (their own sitting). `?oldwater`. New: every colour, depth, width and rate.
- **Sitting 123: the look pass, V6, plants.** `data/plants/` (new): `lore.json` (the 29 plants the lore names, each with its line) and `catalogue.json` (325 kinds, Z3 125, Z2 116, Z1 84, and 12 stands, all new), by `tools/gen_plants.js`. `game/js/plants.js` (new): fifteen forms built in code, placed by rule where each grows, in patches and clumps, swaying with the wind; nothing on the ways, verges, places, walls, yards or site floors. Stands set wherever a point lies more than 69 m (about 30 s' walk) from a place or another stand: the share of each country within that reach went from 0.23 to 0.98 (Z3), 0.21 to 0.995 (Z2), 0.25 to 0.86 (Z1). A carpet of small growth within 42 m of the eye. 434k, 709k and 382k plants; built in 1 to 2 s; loading 1 to 2 s longer; ten steps within the spread. `?oldplants`. New: every kind past the lore's names, every form, colour, height and stand.
- **Sitting 124: the look pass, V7, small life and the signs of people.** `data/life/` (new): `lore.json` (15 kinds from their bestiary entries, each with its ground line; the signs of people the sheets name) and `catalogue.json` (how each is drawn; all new). `game/js/life.js` (new): the fen's herons in flight, eels rising, striders, moth-hawks, midges in still weather, otters, toads; ash-rats, lychflies and ash-moths everywhere; eave-bats and mothowls on the uplands; stack-cranes on Coldbarrow's roofs, ventlarks and vent-adders on the venting slopes; all getting out of the party's way. By each house that keeps a fire: a midden, fuel, washing, tools, a worn path and footprints. Small sights between the places (cairns, peat stacks, fallen walls, bones, cartwheels, boundary stones, eel traps, shepherds' rings): every country now within 69 m of something. 287, 116 and 98 creatures; built in 0.6 to 2.2 s; cost within the spread. `?oldlife`. New: every form, size, colour, count and placing.
- **Sitting 125: the look pass, V8, structures.** `data/structures/` (new): `lore.json` (the 27 built plans' states from their sheets, rooms, the lore and the books, each with its line) and `catalogue.json` (the state each is drawn in and the wear it means; all new). Ruined: the Watchhouse (fought over too), the Causeway's tower, the Drowned Lantern, the Last Gardens, Halwen House, z1-18; patched: Darnel Cross, Saint Vey's Fold; kept where people live; the rest empty. `game/js/struct.js` (new): sagging ridges, holes with battens, patches in the roof's own palette, slipped slates, cracks, scorch, rubble, and a coping course on any fold or pen wall under 1.3 m. Cost within the spread. `?oldstruct`. Not done: walls leaned (it would move what the party walks against). New: every state's reading and every amount.
- **Sitting 126: the look pass, V9, more props; the look pass done.** W13's timeout looked into: at its end the software GPU takes about 0.5 s a frame (0.35 s without sittings 123 to 125's work), so the game has no single slow frame there; the check's screenshot wait is raised to 90 s. `data/props/` (new): `lore.json` (what calls for each prop: the sheets' own words, the lore's lines on each road's users, each country's makers' materials) and `catalogue.json` (all new). `game/js/props.js` (new): 78 props in the fen, 162 on the Bell Road, 92 on the highland edge, sheet-named things no rule drew, the roads' lost loads, carriers' gear and marks, and the lived-in yards, in one draw a country. Cost within the spread. `?oldprops`. New: every form, size, colour, count and placing.
- **Sitting 127: the relief's rivers and their fords.** `data/rivers/` (new, by `tools/gen_rivers.js`): the five rivers of Z2 and Z1 from the relief, and all 17 crossings of a way, each with what is drawn there or why nothing is. `game/js/rivers.js` (new): each river cut its own channel with running water (sitting 122's look carried downstream) and a finer ground along its banks. Kept as they stand: the lands, the Bent Span's gorge and the dam's valley (90 m), the Roofed Mile, and the ground round every place (35 m round a fight's ground, 14 m round a wayside), so no beat's ground moves. 3 fords drawn (Z2 tracks r9 and r6, Z1 track r4): a broad, shallow crossing, stepping stones and leaning stakes. No bridge: every road crossing lies by the Bent Span or the Last Coach. The ways keep their height elsewhere; a river can be waded anywhere. Loading 1 to 3.5 s slower, running cost within the spread; `?oldrivers`. All new and unruled. Next: R (Brackenreach on v-r6, Low Harrow, road travel that keeps walking).
- **Sitting 128: R, Brackenreach drawn (first pass); O56; the list of what fell short.** Branch `v-r6`'s laying of the town finished on a fresh branch (`tools/gen_region.js`: the town whole at its plan's own scale, about 900 m; the Salt Trace's mouth at its edge, O41). `data/towns/brackenreach.json` (new, by `tools/gen_town.js`): the atlas's and sheets' words beside every number. `game/js/brackenreach.js` (new): the town's own ground (a ridge under the Upper Row, the Lower Market's floors under the fen's water, the river and stream too deep to wade), the toll post, 51 three-storey timber-and-brick houses with barricaded ground floors, 30 ladders and 22 smoking roofs, the square's 11 pens, market cross and locked well, 20 roofless stores in water with planks and the boat, the tannery's 20 pits, loft and three chimneys, the wheelwright's failing shed and timber, the bridge's 5 piers and one rope, the Far Bank's smithy, cooperage and 280 m ropewalk with Greymaw tracks, the broken weir, and running water on the river and stream. Loading about 1.2 s longer; play within the spread; `?oldtown`. Low Harrow and road travel not reached. **O56** (the owner, 20:26): the weather reworked to the lore (no cycle; spells from minutes to days; the story's weather; cues; the party and people noticing; the bestiary's weather deciding who is abroad; water drying by its ground), then a list of everything that fell short worked through (`docs/SHORTFALLS.md`), and every proposal approved. All new and unruled. Next: sitting 129, the weather.
- **Sitting 129: the weather by the lore (O56).** `data/weather/system.json` (new, by `tools/gen_weather.js`, the lore's lines beside each rule) and `game/js/weather.js` (a new engine; the old kept for `?oldwx`): no wheel. What follows is drawn by weight (the rhyme likeliest, the ordinary ash next, any other possible, never itself), each spell quick, a while, long or days by each weather's odds (mean spells from about 4 game hours for the squall to 20 for the frost), leaning by country (less fog on the uplands, more frost and Calm on the highland edge) and season; a cue before each change, four from the lore, with the coming weather showing a little; the party speaking as it sets in (at the cue before a squall; signs before the Calm), the nearest person within earshot answering; the bestiary's table as data deciding which hunters stand and shown after each change; the story's weather at its beats (W7 squall, W20 Calm); the wet drying by its ground (stone about 2 minutes, turf 5, peat and mud 15, faster in wind, slower in frost); the weather saved between visits; a weather in the address holds. Cost within the spread. All new and unruled. Next: shortfalls 1 and 2, Brackenreach finished.
- **Sitting 130: Brackenreach finished, its Row and its people (shortfalls 1 and 2; 5 in part).** `game/js/brackenreach.js` and `data/towns/brackenreach.json` (quarter 2, by `tools/gen_town.js`): the Upper Row's 49 houses rebuilt. Brick ground floors; the first and second floors jettied out over the street (0.55 m and 0.4 m) on bressumers and joist ends; the black frame standing proud of the brick, stud by stud with rails and braces; casements with mullions and sills. The ground floors' barricades stand out from the wall: bridge planking across, planks nailed corner to corner, raking props, doors stood on end, cart beds tipped on their tails, wheels. Washing under the upper windows (17 houses), a bucket on a rope off a beam (9). The sheet's "lamps on the first floor at night": 100 lit casements, two in four with a head and shoulders against the lamp, a soft halo round each, lit from late dusk to dawn. The sheet's "drawn up at night": 39 ladders down by day, drawn up across their landings at dusk a quarter of the Row at a time, west to east, as Piers Ferrant goes along; let down at dawn. People: the town's people at ten first-floor doors (about ninety live there; one in nine shown, new); Piers Ferrant by the market cross by day and at the top of the first ladder at dusk (a person the sheets put in two places at two hours now stands in both); Factor Lisle Gant at the first floor over the Salt Trace's head and Hanna Teague at her ladder's top, by day, where their entries put them (which houses and hours are new). Still water seen from above gives back less sky and shows its dark body (shortfall 5, in part; `?oldpale` for the old). A box now costs one unit cube, so the town builds no slower. Cost within the spread. All new and unruled. Next: shortfall 4, Low Harrow's dry ways.
- **Sitting 131: R, Low Harrow's dry ways laid (shortfall 4); O57.** `data/dryways/dry-ways.json` (new, by `tools/gen_dryways.js`, the atlas's and sheets' words beside each rule, checked word for word) and `game/js/dryways.js` (new): the zone sheet's two ways south of the Causeway (r10 the dry ways, r11 Edda's way; O41) laid in the fen's ground. The line a hand's depth under the water, walked at a walk, single file, deep water a pace either side, reed shelves and pools beyond with a wandering edge; no worn track ("The dry ways look like nothing at all"). 74 stakes either side of the line by turns, their heads a hand above the water and notched; most of the old ways' black and furred, Edda's grey; the water marked round each so the line reads from above. A ring of 9 stakes round the few paces that hold at the junction; Edda's stake on its own ground; the wade-oxen's bank kept firm. The Cold Passing: Edda's cold fire and the yoke. The door frames retired. Ground near the Causeway, other ways and other places kept as it was, so nothing a beat stands on moves; every route walks. Cost within the spread. Not done: low water, fog losing the line, the stake-hand the atlas asks for, the eels. **O57** (the owner, 23:02): "I approve of all." All new and unruled. Next: shortfall 15, road travel that keeps walking.
- **Sitting 132: R, road travel that keeps walking (shortfall 15; O41).** `game/js/travel.js` (new): the ways made a net, every route's points its nodes, a way's end or bend touching another joined to it, and a loose end (the Corpseway at the Watchhouse's west edge, the Causeway's west end) joined over the ground to the nearest way within 60 m; every place in Z3, Z2 and Z1 reachable. In `region.js`: J lists the known places (each place whose name has come up as the company passed, kept in the browser), the ten nearest by the ways with their distance; one chosen, the company walks the shortest way there at a walk, the clock and the weather running. It stops, and says why, for a hunter coming on, a beat beginning, a person by the way, the weather turning, a way blocked, or any key; on arriving it names the place and how far it lies off the way. The dry ways only with Edda in the company ("only with a stake-hand on the roster"). A check of its own (`travel`, in the full run): the Watchhouse to the toll house and back, the dry ways to the junction, a key stopping it, the stake-hand refused. Cost within the spread. What stops it and how near is new. Next: shortfall 5's rest (the far fen's pale water), then 13 (loading time).
