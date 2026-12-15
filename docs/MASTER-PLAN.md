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
3b. **K, the tree and the chains (O46). Done (sitting 95).**
   - A great tree of skills for each walk, levels 1 to 20, built from the open rules' class features, subclasses, feat,
     skills and proficiencies, and from this world's own (new).
   - Chosen at each level-up on a screen of its own.
   - **Chains:** with the right skills, members standing close together, or any one of them with a ranged weapon, chain
     their attacks on the same foe. They are written as joint acts on the field.
   - Nothing of the closed books or any other game's own is copied (O22).
4. **G1, gear worn and wielded.**
   - Slots: both hands, armour, shield, head, cloak and belt.
   - An inventory (I) with weight and carrying capacity.
   - The sheets and the turns read the gear (O47): Armour Class from armour and shield, a Strength need and stealth disadvantage from heavy armour, attacks from each weapon's SRD
     properties (reach, finesse, heavy, two-handed, versatile, thrown, range, ammunition), and bows, slings and
     crossbows for the high ground.
   - Built from the 1,542-thing catalogue and the 155 named things.
   - **The weight of a blow (O46):** each weapon is felt as itself, by its SRD properties (heavy, light, two-handed,
     versatile, reach) and by how it is drawn: the wind-up, the strike, the hit's stop and the recoil, timed to the
     weapon, with the struck thrown back or staggered by its weight.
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
   - Brackenreach, begun on branch `v-r6`.
   - Low Harrow.
   - Road travel that keeps walking.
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
- **Eighty-first sitting (M3 begun): Z1 the highland edge, as one walkable country.** `node tools/gen_region.js z1` writes `data/regions/z1.json`: 67 places, 11 routes (2,018 m of road, 4,408 m of track). `region.html#z1` loads it as upland country, and all 11 routes walk end to end (now in the regular checks). **The climb:** the ground starts where the Bell Road ends (56 m, Coldbarrow) and climbs 70 m north to the rim's foot (`ZRISE` in `region.js`; new, because the lore gives no heights, only that the upper road is two days of climbing). **People** stand by their sheets (10 stood). Among them: Marget Sayle at her bothy, the Bloomery Company's carriers at the Greystair fork, the Company's gate-watch at Greystair's lower gate, and the Charter's Heirs. **Props:** the generic props draw where the sheets name them. They are the bothy's fire and stack, the look-outs, cairns and caches, the tenth tower's bell, steam out of the warm ground and the Charter Stones' post. Thirteen wayside places now draw what their sheets name:
  - the hewer half under the caps (z1-17);
  - the Company carrier with his heat-stones (z1-33);
  - the dead carrier with his frame (z1-58);
  - the dead pony with its load still roped on and gone through (z1-40);
  - the hewer's spare boots side by side on a wall (z1-41);
  - the slag lumps (z1-45);
  - the field wall something heavy went through (z1-46);
  - the split boulder and troll dung (z1-47);
  - the ogre's half-eaten kill (z1-50);
  - the ork's dropped cleaver (z1-53);
  - the salt-licked stones on the spoil (z1-54);
  - the Dropping Place's heap, with a cradle, a loom frame and stove plates (z1-27).
  The dead are drawn under cloaks, with no face. **Fixed:** "pack-straps" no longer matches the weir's "traps". **Left for the next sittings,** as lands, buildings or deeps: Z1's sixteen plans, which are the upper road, the venting slopes and the Bloom drifts, Kell Tor and its black tarn (17 rooms), Coldbarrow (8), and the twelve small sites (Marget's peat bank, the Warm Skeps, the Boiling Stone, the Slag Fall, the Warm Shieling, the Listeners' Cairn, the Downhill Den, the Dropping Place, the Ponies' Shelf, Wilmot's Fold, the Charter Stones and the Tower That Never Rang). Also left: the ledge and the bothy as Phase 1 built them; the warm ground drawn as its own (steam, still air in the hollows, the frost line); Z1's hunters (the walking bloom, the ogre, quarry-trolls, ork packs, goblins); and Z1's road beats. **New, for the owner:** the climb's figures; every prop's shape, size and count. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-second sitting (M3, second part): nine of Z1's twelve small sites laid as lands, each from its own plan and sheet.** `tools/gen_region.js` LANDS now lays Marget's peat bank (z1-4), the Warm Skeps (z1-8), the Boiling Stone (z1-9), the Slag Fall (z1-10), the Warm Shieling (z1-18), the Downhill Den (z1-25), the Dropping Place (z1-27), the Ponies' Shelf (z1-28) and Wilmot's Fold (z1-39). Each stands at its place, north up, at the plan's own scale; the Slag Fall is laid at 1.05 m a unit to keep the road off it. `region.js` has a new `buildZ1Site`, which draws what each sheet gives.
  - **The peat bank:** the cut's black face, a spade deep with its top cut square and turf on the moss above; the hump of turves under a roof of sods; the slane standing in the cut.
  - **The Warm Skeps:** eight straw domes patched with clay, each on a flat stone on three feet with a house mark cut in it, on a green strip where frost never lies.
  - **The Boiling Stone:** the wet slab over the vent, steaming; the iron pot chained to it on the side the plan marks; the hollow below, its air still under low mist that does not lift; the dead walker in it.
  - **The Slag Fall:** the black scarp; the grey fan of slag, 340 lumps with up to 60 dark lumps of slag-iron among them, and more slag-iron where the plan marks it. The goblins picking there wait for Z1's hunters.
  - **The Warm Shieling:** four low dry walls with no roof and a door gap on the downhill side; the crack across the floor with the hearth ring over it; the bench along the wall.
  - **The Downhill Den:** the gully's spoil; one low chamber in a spoil bank, its mouth facing downhill; the salt-licked heap; bones.
  - **The Dropping Place:** the cradle on its rockers and the loom frame, grey with ash; the stove plates half under it; the hewer's lamp on its side with its number tag. The heap that sitting 81 drew as a prop is gone; the land draws it from the plan.
  - **The Ponies' Shelf:** the cut back wall, with five iron rings leaded into it; pony bones under two of them; the carrier's horn on a nail.
  - **Wilmot's Fold:** the dry-stone ring with one gate, and the gatepost cut with notches.
  Each site's ground is tinted from its plan: the cut black, the slag grey, the ash pale, the warm strip green.
  **Not laid, waiting on the owner:**
  - **The Listeners' Cairn (z1-22).** A way crosses its plan's ground, so the generator scales it to nothing. It is left as the place it was.
  - **The Charter Stones (z1-59) and the Tower That Never Rang (z1-61).** Both came after the ways were drawn and have no way into them. The Charter Stones' nine posts stand "over a mile of moor", from a place on the zone's west edge. The Tower's sheet says 1 square = 10 m, which makes its stump 70 m across.
  **New, for the owner:** every size, count and colour above that the sheets do not give (the slab, the scarp's height, the hut's 5.2 × 4.2 m inside the drawn box, the gate's width, how many notches and bees are drawn, what lies with the walker, the lamp's brass tag). **Still left in Z1:** the frost line at z1-49; Kell Tor, Coldbarrow, the upper road, the venting slopes and the Bloom drifts; Z1's hunters and road beats. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-third sitting (M3, third part): Coldbarrow laid as a town at the atlas's size.** `tools/gen_region.js` LANDS lays the Coldbarrow plan at z1-30, the north gate, at the plan's own 5 m to a unit. That makes the town about half a mile across, as the atlas says: 784 m wide, running 656 m south of the gate. Three new LANDS options make this possible: `anchor` names the room a place stands at (here room 7, the gate); `through` lets a town's own street run through it; `inside` lets a place of its own stand within it. Z1's ground now runs south to hold the town. `region.js` draws it in `buildZ1Site`.
  - **The north wall:** walled on the north side only, as the sheet says, with an open south side. It is one instanced stone wall with its coping.
  - **The gate:** on the zone's road, two piers and a lintel. Inside, **SOUTH** is painted over it, and beneath that **TAKE NOTHING YOU CANNOT CARRY WHEN THE CART BREAKS**, worn.
  - **The warehouses:** four tall stone stores, each with a hoist beam and loading door high in its gable. The one at the plan's mark still has its chain hanging to the ground, with a crate.
  - **The lodging:** the plan's unnamed block is drawn as the town's lodging, which the lore lists among its buildings: four two-storey houses.
  - **The smithies' row:** a dozen forges standing cold, each with its chimney and a rack of marked tools. The fixed anvil stands in the open.
  - **The slaughter quarter:** four long low roofs on posts over the killing floors, the hanging racks with their hooks, the old blood channels to the grate, and the goblins' two nests.
  - **The fortified store:** walled and iron-shuttered, with a flat roof that lifts when you are inside. It holds the trough room with the door and the troughs, the stores, and the beds. **The storehouse remnant stands in it.**
  - **The street:** 56 frontage houses line both sides of the one street, with iron shutters on half their windows.
  The drains (the plan's sheet 2) are not built yet; they come with the deeps.
  **For the owner:** at the atlas's size the town runs 656 m south of its gate, but the zone sheet puts z1-31, "Coldbarrow's south road: on into Z2", 50 m south of the gate. It now stands on the town's street. Should it move to the open south side?
  **New, for the owner:**
  - every size, height, count and placing above that the sheets do not give;
  - which block of the store is which;
  - the lodging as the unnamed block;
  - the 56 frontage houses;
  - the paint's colour and wear.
  **Not reached:** the frost line at z1-49. Checks: routes z1 11/11 (the road through the town walks), z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-fourth sitting (M3, fourth part): Coldbarrow's drains below the town, and the frost line.** `tools/gen_region.js` lays the Coldbarrow plan's sheet 2 under the town on the town's own grid. This is a new LANDS option, `below.same`. The drains are drawn in `buildZ1Site` as the land's world below ground.
  - **The vaults:** six runs of brick vault, 2,292 m in all. Each has a wet dark channel down the middle and low ribs, and they run under the whole town to the stream. The plan's goblins' road runs along them.
  - **The ways down:** three grates. Two are the ones the town sheet draws, each joined by a short drain to the vault beside it. The third is the one the drains' sheet draws in the warehouses' yard. At each grate, Q goes down the iron rungs and E comes up, with grey light falling through.
  - **Inside:** the goblins' litter lies where the sheet marks their nests. At the outfall, grey daylight comes in over the stream.
  - **What changed for this:** `under` can now have several ways down and a floor that follows the ground above it, and Halwen's single stair still works as before.
  - **Not stood yet:** the drains' goblins (their sheet says "always"); they come with Z1's hunters.
  **The frost line (z1-49):** frost lies on one side and stops dead at a line across the slope; past it the turf is a shade greener. It is 2,600 rime patches, 140 m along the line and up to 32 m deep.
  **New, for the owner:**
  - the vaults' 1.6 m width and 1.5 m height, and their 3 m depth;
  - the two joining drains;
  - the lights;
  - which side of the line is warm (taken by rule as the side facing the middle of Z1's warm places, north-west);
  - the frost line's length, reach and look.
  **Still waiting on the owner:** z1-31's place, the Listeners' Cairn, the Charter Stones, and the Tower That Never Rang. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees; down a grate, along the drains to the outfall, and up again walked.
- **Eighty-fifth sitting (M3, fifth part): Z1's hunters, first part, the kinds already drawn.** Every Z1 hunts line was read: 30 zone places and 17 rooms.
  - **Goblins** stand by the general rule at seven places: the Dropping Place, the Iron Stair's foot, the goblins picking the Dropping Place over, the goblin's cache, the Tower That Never Rang (by night), the Slag Fall's pickings, and Coldbarrow's slaughter quarter.
  - **Counts from the sheets' own words:** a new rule, `huntCount`, reads "a dozen or so" as 12, "a pair" as 2, a number word as itself, and "a goblin" or "alone" as 1. Lines with no number keep the old rule (two, a pack four, a swarm five). So the Dropping Place's goblins are now a dozen, and a dozen were fought there to the end and won.
  - **Goblins in Coldbarrow's drains:** new. They stand below the town at the nest the drains' sheet marks, seen only below. Within 30 m along the vaults they come down the drain one behind another. The fight is the file in the vault, everyone on its middle line, as in Halwen's pipe. Fought and won (worth 100).
  - **Blind quarry-trolls:** now also stand at zone places with no country plan. One rests off the way at Quarry-troll ground (z1-26) and one on the high ground (z1-37), and they hunt by sound as on the Bell Road.
  - **Ork packs on the Greystair road (z1-5, z1-34):** two packs of four (new: the count and the ways they walk), one walking each way along the road nearest the place named for it, in silence. Their warning is the sheet's own words: "Ork packs on the Greystair road." "Ork packs, coming down" (z1-21) is a thaw line and waits for the thaw.
  - **Already standing from before:** the sinkbreath (z1-64) and the slabfleece (z1-65).
  **Not drawn yet,** each in the bestiary or its additions and waiting for its own sitting:
  - the walking bloom (the ledge, the Bloom drifts, the flower ground, the miner's dead);
  - vent-adders (Marget's peat bank, the warm crack);
  - pleatbacks (the Slag Fall);
  - the ogre (the lower slope, the half-eaten kill);
  - teal-guts (the west hollows);
  - marrowkites (the Iron Stair's foot).
  "Still air" (the Boiling Stone, the Warm Shieling, the sheep's hollow) is a danger of the place, not a beast, and is not played yet. **Fixed:** a comment had swallowed the check that stops a second ork pack on the same road. **New, for the owner:** the count rule; the drains' 30 m and their file; where near their places the two trolls rest; the ork packs' count and their two ways. Checks: routes z1 11/11 (hunters kept out), z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-sixth sitting (M3, sixth part): the Blackfen Ogre.**
  - **The plan trimmed:** sittings 73 to 80 moved to `docs/SITTINGS-73-80.md`.
  - **The drawing:** all 116 frames in `art.js`, from the bestiary alone:
    - long arms, short bowed legs, the body carried forward and on the far knuckles when it walks;
    - hairless folded grey hide crusted with ash and old mud;
    - the head low between the shoulders, so it turns its whole body;
    - a broad nose with wide nostrils and a small dull eye;
    - a stripped tree limb for a club;
    - the cloth hood and rag of the Vault-born.
    It is drawn near 2 m and shown at 3 m (the bestiary's 2.90 to 3.20). There is no tusk or horn, and nothing of anyone else's ogre.
  - **Where it stands:** at its feeding ground on Z1's lower slope (z1-16). There is a trampled clearing ringed by its bone heap, with the iron it hoards: pots, kettle hats, chain. The half-eaten kill (z1-50) is its sign, so the two sheets are the one beast.
  - **How it hunts:**
    - It sees movement within 30 m, hears a run within 25 m, and smells a lit fire within 120 m or a wounded party within 60 m, though not in still fog.
    - Noticed, it comes, and every four seconds it charges head-down along its line at 8.5 m/s over up to 11 m. It cannot steer.
    - It hits stone and reels for 2 s.
    - It gives up after 20 m and never follows into a doorway.
  - **In the fight:**
    - Below half its strength it grows faster and angrier, not weaker (+2 to hit, +4 Dexterity, new).
    - The Z1 book says "Do not kill it", so it is never brought below 1 hit point. At its last strength it breaks off and goes back to its heap.
    - Fought once to that end: it took Rafe once, Rafe carries a wound that stays, and it is worth 450.
  **New, for the owner:** every line and colour of the drawing; all the distances and times above; the rage's numbers; the heap and the hoard. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **O40 and O41 recorded** (2026-12-14, after the owner's message at 16:33): W10's dog is the yellow one; Claude's decisions on the Bent Span, the Kin at the lodge, the Halwen mark, the Roofed Mile, the gravenback and every map disagreement; the owner's direction for the game's look, written as **V, the look pass**, then the deep polish run. Put to the owner: what follows from W11's two sides, and how Jude Marle, Sere and Harne die.
- **Eighty-seventh sitting (V, batch R, first part): the rulings O40 and O41 applied.** Recorded in `data/rules/the-rulings-applied.md` and `.json`.
  - **W10's dog** is now written as the owner's ruling.
  - **The Halwen mark** (`halwenMark` in `region.js`) is an open hand, palm out, holding three ears of grain upright. It is cut in each Halwen Stone's panel, and raised over Halwen's inner doorway as the household emblem, its fingers chipped away.
  - **The Mile's due:** old heels of bread lie in the recess by the south mouth, and the carrier in "The detour" leaves a fresh one.
  - **The third and fifth piers' places** (z2-14, z2-13) stand 12 and 22 m in from the south mouth (`MOVES` in `gen_region.js`).
  - **The Kin at the lodge:** the lodge's "five of the six, after the move" line stands once the story has W14, without Sere; before that they are at the glasshouse range. Checked both ways.
  - **Halwen's records tower** is narrow, 5.2 m across, with a newel stair.
  - **Coldbarrow's south road (z1-31)** stands at the town's open south side (`LAND_MOVES`).
  - **Built** (`buildZ1Ruled`):
    - the Listeners' Cairn, beside the road, felt-bound;
    - the Charter Stones, nine posts 200 m apart north and south, the fourth pushed over by the Heirs, the ninth with no crown, pick uphill and crown downhill;
    - the Tower That Never Rang, at 1 m a square, with its yard, waiting bell, stump, nine steps, poles and ladder.
  - **The still camera** can now be set to a fixed eye and target (`view.eye` and `view.at`), for stills only.

  **New, for the owner:** every size, count, look and setting listed on the page. The Charter Stones' line is set so the fourth lies by the Heirs, which puts the sheet's first post 600 m south of its zone place.

  **Not reached:** W23 at the Bent Span; Brackenreach and Low Harrow laid as lands (the rulings take effect there); the gravenback; road travel that keeps walking. These are R's second part.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W15 (and their lost tries), W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees.
- **O42 recorded** (2026-12-14, the owner at 17:25: "I will let you decide how they die. proceed"). The three deaths are decided as they were proposed. Jude Marle dies at the throat-height wire, at a run, in the Kin's trench (W13). Sere steps off the Grey Lash's frame, wide of the file, and the dogs take her (W14). Harne goes first into the den against Rafe's word, and Dack's arm is broken bringing him out (W16). W11's two sides are still open.
- **Eighty-eighth sitting (V, batch R, second part): W23 at the Bent Span, and the Godot bake workshop with the gravenback.**
  - **W23 "Take nothing you cannot carry"** is staged (`data/rules/the-bent-span.md`).
    - The Askes take the toll in work: free the fallen tree.
    - The company ties its rope to the tree's crown and hauls from a stake on the bank.
    - The tell (O41): the turf splits along the gorge and water seeps up. Edda calls the ground.
    - The company has 7 s to get off the bank. Then the debris lets go, the bank slumps, and the tree goes downstream with the rope.
    - The rope is spent, and the way north is found. The handcart, Lew's axe and the oil wait for Coldbarrow.
    - Anyone still on the bank goes into the gorge, and the try starts again.
    - w23 and w23lost are in the regular checks.
  - **The Godot bake workshop** (the owner, 17:36: "install Godot here and use that"; Godot's job is an art workshop):
    - Godot 4.6.2 is installed here, its download checked against the official SHA-512, and it renders Forward+ on Vulkan through mesa's lavapipe.
    - `tools/bake/` is a Godot project that builds a creature from simple solids with its own poses and photographs the 116 frames from the side in the game's layout (1.5 cm to the pixel, 12° above, the game's light).
    - `post.py` gives the frames `art.js`'s look: five tones, the 2 by 2 dither and the dark outline.
    - The game loads the PNG from `game/art/baked/` (`loadBaked` in `art.js`). No build step: the PNG is committed.
    - One creature bakes in under a minute here.
  - **The gravenback** is the first figure baked, from O41's look (`tools/bake/creatures/gravenback.gd`).
    - It ranges out of the quarry at z2-51 on a slow round, faces the company within 15 m, and keeps 9 m off.
    - Its fight and its giving ground, on the lore's numbers, come next.
    - **New:** its size, proportions, plates, poses, the round and the distances.

  **Next:** W13, W14 and W16 (O42), the gravenback's fight, then Brackenreach and Low Harrow, then road travel that keeps walking. After that comes V1, with more of the art from the bake workshop.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W15, W23 (each with its lost try) and W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees.
- **O43 recorded** (the owner, 18:14): W11's side *Thrust at the shape* plays as the novel has it, and *Wait for the light* is still unruled. The gravenback is to have a larger head, with a very muscular jaw and large teeth.
- **Eighty-ninth sitting (V, batch R, third part): W13 "The Kin", and the gravenback's head.**
  - **W13** is staged (`data/rules/the-kin.md`).
    - At night the six Kin stand in the wired trench along the back of Halwen's glasshouse range. Jude Marle walks with the company.
    - The tell comes at 10 m: wires at ankle height, and nobody shouts.
    - F lets Edda read the wires. Going near the edge first springs the ankle wire, and the try starts again.
    - Hesh gives the terms, and Rafe reads them back twice. Jude runs at the trench in the dark, and the throat-height wire takes him (O42).
    - Kett charges, and Rafe takes him with Let it come: advantage, +5 against 11, for two eights and 3. Hesh calls him back.
    - Saved: Jude Marle and Rafe's welcome above the yard are spent, and the Kin agree to go if all six go.
    - w13 and w13lost are in the regular checks. The story tests for W15, W22 and W23 now begin after W13.
  - **The gravenback** was re-baked to O43:
    - a broad skull with a heavy brow;
    - jaw muscles bulging behind a small, deep-set eye;
    - a long, deep upper jaw and a heavy lower one;
    - large pale teeth, the front ones longest;
    - a thicker neck. The body is set back 16 cm so the head fits the frame.

  **Not reached:** W14 and W16. They are next, then the gravenback's fight, and then W11 once its second side is ruled.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W13, W15, W23 (each with its lost try) and W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees.
- **Ninetieth sitting (V, batch R, fourth part): W14 "The approved load", W16 "The Fold", and the gravenback's fight.**
  - **W14** is staged (`data/rules/the-approved-load.md`).
    - By day the Kin go down the lower track to the Old Charcoal Lodge, with Sere carried on the Grey Lash's frame.
    - Rauth Kell lifts the child's bundle, and the load is approved.
    - Six Greymaw pace the file in the birch. The company must keep to the frame: going 16 m wide starts the try again.
    - A dog comes in low at the frame, and Edda's Set (F) takes it. Without the stake the frame goes over.
    - Sere drops the load and steps off the frame, wide of the file, and the dogs take her before anyone reaches her (O42). Then the whistle, and Hesh at Rafe: "Find him, Watch."
    - Saved: Sere spent; the second Bright Hour and five reaching the lodge found; Set learned. The second Bright Hour's light is not drawn yet (V3).
    - Birch now stands along the whole lower track.
  - **W16** is staged (`data/rules/the-fold.md`).
    - In Saint Vey's Fold's court the den goes quiet, and Harne wants it cleared. Going in first starts the try again.
    - Refused, Harne goes in anyway and is killed in the corridor, and Dack goes in after him (O42).
    - In the corridor, whoever is not back to back is struck with advantage. **The Crab** (`fight.js`), Rafe and Merrick back to back, strikes both ways; two Crabs bring the two out without clearing the den.
    - The Fold's masons build a drystone wall 24 m long and 2.2 m high in front of the packed door, and Brother Coll carries one stone to it.
    - Saved: Harne and Dack's arm spent; the hewer's lamp with its wick cut and the court walled found; the Crab learned. The lamp gives Edda a light again after W15. Brother Coll stands with one escort after this.
  - **The gravenback's fight:** `kinds.json` now has a block for it, the lore's numbers on the SRD 5.1 Giant crocodile's footing (`tools/gen_kinds.js` takes the lore's own numbers over a footing's). Pressed within 5 m it fights, and it withdraws by the lore's rules: at 55, at 27, and giving ground after losing 22. One fight played: it withdrew.
  - **New, for the owner:** everything under "Rule, new" on the two pages; the gravenback's 5 m, its footing, its tier and its counter.

  **Not reached:** W11 (its second side waits on the owner); Brackenreach and Low Harrow laid as lands; the keep-walking road travel.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W13, W14, W15, W16, W23 (each with its lost try) and W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees. PR 122; game artifact version 1797294142-4b36.
- **O44 recorded** (the owner, 19:32): fights become the open rules' turns on an open field (initiative; speed, action, bonus action, reaction), with high ground for ranged blows and workings, the three's sheets, every roll on screen, actions and reactions, and the workings in a fight. This comes before everything else, as **T** (the turns): T1 the turns, the sheets and the rolls; T2 the workings and death in a fight; T3 the beats' fights, the joint acts and the formations moved over; then back to R (Brackenreach, begun on branch `v-r6`, then Low Harrow and the road travel that keeps walking).
- **Ninety-first sitting (T1): fights as the open rules' turns on an open field** (`data/rules/turns-on-the-field.md`).
  - **The rules** (`game/js/tactics.js`):
    - initiative;
    - movement by speed, with opportunity attacks;
    - the action, the bonus action and the reaction;
    - Attack, a thrown stone (the open rules' improvised weapon), Dash, Disengage, Dodge, Help (Count), Shove (Hook), a Readied stake (Set), Guard (the Protection style), Stabilise;
    - Second Wind, Action Surge, Rage and Reckless Attack;
    - critical hits, with 19 for the Champion;
    - cover from walls, the ground and bodies;
    - range;
    - high ground (O44: 2 m, new);
    - death saving throws.
  - **The sheets** (`data/rules/sheets.json`, P in the game): abilities on the standard set, saves, skills, Armour Class, hit points, attacks and each walk's gains. Where the slice's numbers differ, the sheet says so.
  - **On screen:** a rolls panel with every roll written out, the initiative order, a ring for movement and one for reach, and the turn's orders as buttons.
  - **Which fights:** every country hunter's fight now plays this way. The beats and the special fights keep the old way until T3.
  - `node tools/play_tactics.js 300` checks the rules. Against four Greymaw: 300 won, none stuck, the stone from the rise swayed by height 132 times. Against a troll: 35 won, 265 lost, 693 death saving throws.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W13, W14, W15, W16, W23 (each with its lost try) and W22; a country fight played to its end in the new turns (tac); lan, bank, index; play_fight 296/300; play_tactics 300/300, none stuck; check_lore 0; check_hours agrees.

  **New, for the owner:** everything marked new on the page, the ability scores on the sheets, and the slice's numbers that the open rules would set otherwise.
- **O45 and O46 recorded** (the owner, 19:59 and 20:02), and the road map to play written above (PR 125). O45: the party learns workings by levelling; a vast assortment of gear found, earned and bought; proper floors indoors; the road map worked to the end, then the game put in front of him. O46: every blow has its weapon's weight; a great tree of skills from all the open rules give and this world's own; chained attacks when members stand close or one has a ranged weapon.
- **Ninety-second sitting (road map step 2, T2): the workings** (`data/rules/workings.md`).
  - Each of the three learns a working at level 1 and one at level 3 (O45; "two at most" kept). At level 3: Rafe the hush and Staunch, Merrick the steady hand and cold light, Edda the footing and the ward.
  - Four new workings for ruling: the hush, the steady hand, the footing, the listening.
  - In the turns: Staunch, the ward (a doorway and salt), cold light (the off hand, no shield), the hush (a Wisdom save, swayed by height), the steady hand and the footing.
  - Each working costs a hit die; with none left, a level of exhaustion. Hit dice show on the orders and the sheets and are kept between fights.

  **Not done:** hit dice coming back with rest; exhaustion's effects; workings used outside a fight.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; every beat test with its lost try; tac; lan, bank, index; play_fight 296/300; play_tactics 299/300 (300 troll: 29), none stuck; check_lore 0; check_hours agrees.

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
