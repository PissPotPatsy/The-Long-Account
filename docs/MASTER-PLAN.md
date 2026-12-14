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
- **Seventy-third sitting (M2 part six, first part): Z2's first winter beat, W10 "Lime", staged at the Split Kiln.** `data/rules/the-chalk-cut.json` and `.md`. `?story#z2` now starts the Bell Road's winter at the book's road W10 (novel chapter 10). **Rafe and Edda go up the chalk cut; Merrick waits in the yard**, kept back from the lime. The book's tell and counter are played through the troll's own hearing (the bestiary): **G** puts boots off (bare feet halve what a step carries), **T** throws a lump of chalk 9 m the way they last walked (heard within 16 m; a stone in the sump draws it only to the edge), and a person's sound at the sump's edge **leads it over into the lime water**, which burns it back up to its shelf, quiet for the rest of the beat (not killed: the atlas keeps it in the cut). A pound that lands within 2.1 m is both claws under its own block (kinds.json, SRD 5.1 Troll); there is no stand-up fight (tier IV, leave), and if either of the two is brought to nothing the try ends and starts again ("The cut keeps them"). **The book's cost** lands at the first catch near Rafe, or as it goes into the sump; the save gets four of Rafe's left ribs, and the Watch shield as spent with a note (the novel splits it in the hall in chapter 27, so the game keeps it in hand). **Found**: half a cart of lime, enough for one ground (state.limeCart; the fight lime is untouched). **The dog**: back in the yard a yellow Greymaw with one white foot comes to Merrick's hand, two notes sound from past the kiln with nobody seen, and it goes (a clue only; it stays a dog). New art: the Greymaw sheet in dun yellow with the near forefoot white (`greymaw-yellow`, 116 frames). The kilns now cut down to a stump while they stand between the camera and the party. The sump is drawn as milky lime water in a chalk rim, with rings when the troll thrashes. Checks: Z2 and Z3 routes 16/16 each, W0 to W3, the W10 play to its card and its losing try, the Lantern, the Bank, the index, play_fight 296 of 300, check_lore clean, check_hours agrees. **Not done:** W11 (The Last Gardens) is next, and stops on a ruling: the book's choice there has a second side ("Wait for the light": the knife, if it was meant for you) whose outcome the novel does not give. New and unruled: everything in the-chalk-cut marked new, and whether the dog the notes call off is the yellow one.
- **Seventy-fourth sitting (M2 part six, second part): W11 passed over, W12 "The culvert" staged under Halwen House.** `data/rules/the-culvert.json` and `.md`. **A beat not staged yet is passed over**, said so and not marked done, so the winter goes on: W11 (The Last Gardens) waits on the owner's ruling on its second choice, and the story goes from W10 to W12. The party is the staged beat's own. **W12** (novel chapter 12) starts at the stair's foot under Halwen's service yard: the cistern there is the Last Gardens' water (lore/halwen-house.md), and Sella Morn has stopped selling it because the level is falling (lore/the-last-gardens.md). Scraping sounds past the black water. At the culvert's mouth Merrick cannot fit, so he waits on the vault's ledge while Rafe and Edda go in. Two goblins (the nest rule) come along the pipe one at a time (the book's tell), and the fight is the file in a pipe a metre wide: the maul cannot be swung and no stake can be set (new). **Floor and Roof** (joint-acts.json, chapter 12) is now in the fight as a joint act of two. When Rafe and Edda are both ready in a pipe, Rafe thrusts from the floor and Edda rams the cudgel (the open rules' club, new) over his back past any shield, both with advantage, and nothing goes round them that round. To call it, hold Rafe until Edda is ready. The book's wounds are said at the first hit on each and written at the end however the fight fell (Rafe's cheek eye to ear, Edda's calf), with the finds (shared water points, white linen for Merrick's arm) and "learned: Floor and Roof". If both go down the beat starts again ("The culvert keeps them"). Below the ground the vault's side walls now cut down while they hide the party, and in a pipe everyone keeps to its middle line. Checks: Z2 and Z3 routes 16/16 each, W0 to W3, W10 and W12 each played to their cards and their losing tries, the Lantern, the Bank, the index, play_fight 296 of 300, check_lore clean, check_hours agrees. **Not done:** W13 (The Kin, the wired trench at night, with Jude Marle's death) is next; it needs the night and the Gutter Kin as foes, and is its own sitting. Still waiting on the owner: W11's second choice; whether the dog the notes call off in W10 is the yellow one.
- **Seventy-fifth sitting (M2 part six, third part): W13 and W14 stopped on undescribed deaths; W15 "The third arch" staged in the Roofed Mile.** `data/rules/the-third-arch.json` and `.md`. **W13 (The Kin) is not staged, by the sitting's rule:** the lore says only that Jude Marle, a hired road hand, was killed in the Kin's trench (held-the-gate.md). How he dies, who "the charging hand" is, and what "Rafe's welcome above the yard" means are not given, and the manuscript is not in the repo, the project or the connected Drive, so staging it would invent a death. **W14 (The approved load)** stops the same way on Sere's death, and it follows from W13's agreement. Both are passed over. **W15** (novel chapter 15; lore/roofed-mile-third-arch.md) uses the gallery-crawler of sitting 67, met at the atlas's third arch, counted 12.5 m in from the south mouth (new; the zone sheet's placing is already the owner's question). The company comes in at the south mouth carrying one sack of the Split Kiln's lime if the save holds the half cart (new). Grit sifts down and something drags overhead; under the arch Merrick coughs, and it drops beside him (the book's tell). In this beat lime in its face blinds it for two turns without ending the fight. **Lamp oil and fire** is a new act for Edda, offered after the lime: she breaks the lamp over it and strikes fire, and it goes up into the roof, burning. Nothing brings it below 1 hit point, so it is driven off, never killed and never named (the book). The book's cost is written however the blows fell: Merrick's back raked in four furrows, and the lamp as spent, so in the story Edda carries no light until a lamp is found again (W16's hewer's lamp). The finds are the road north open and, for Merrick's cough, the crust (N15). If the company falls the beat starts again ("The Mile keeps them"). Starting a beat now clears the last beat's cues and buttons. Checks: Z2 and Z3 routes 16/16 each, W0 to W3, W10, W12 and W15 each played to their cards and their losing tries, the Lantern, the Bank, the index, play_fight 296 of 300, check_lore clean, check_hours agrees. **Not done:** W16 (The Fold) stops the same way on the death of Harne, the priest's man, which is not described; W22 (The north road goes quiet) is a scene with no party (the road-pack south, Old Edrin's runner, a girl, with the sentence) and is next. Waiting on the owner: how Jude Marle, Sere and Harne die (or leave those deaths to be told, not played); W11's second choice; whether W10's dog is the yellow one.
- **Seventy-sixth sitting (M2 part six, fourth part): W22 "The north road goes quiet" staged as a scene with no party; W23 stopped.** `data/rules/the-north-road.json` and `.md`. **W22** (novel chapter 22 and the novel plan) plays at the Bell-Tender's House with the company not drawn, and the camera stands further back and higher (new). Old Edrin comes out to the road and gives his runner the sentence, "The north road is going quiet."; she runs south with it. The road-pack of sitting 68 comes south down the same stretch of road in silence ("Silence where there should be birds. Prints in the road, all one way."), and Edrin goes back in to his fire before it reaches the house (new). Nothing is fought. The card gives the sentence, and the save marks W22 done and writes the warning book's line. **Drawn:** Old Edrin's runner, a girl (held-the-gate.md, 21), as `folk-r`: a little shorter than the grown, a short lichen-green felted coat, a muffler, and the runner's staff with its hollow brass head slung behind her shoulder (Edrin's entry; the book's cutscene "The felt"); her look is new. **Old Edrin** as `folk-edrin`, with the bell-founder's leather bib and the white beard tucked into it (his entry). He is not stood in the country yet; for the scene he comes out and goes back in. **Fixed:** a figure marked small (children, the runner) is now smaller as a whole; before, only its width was narrowed. **W23 (Take nothing you cannot carry) is not staged, by the sitting's rule:** the book gives no tell for the Bent Span and does not say how the bank falls. It also gives the chapter's costs (Lew's axe; the rope; the handcart; the remnant's oil) for the Span and Coldbarrow together, without saying which fall at the Span. Checks: Z2 and Z3 routes 16/16 each, W0 to W3, W10, W12 and W15 to their cards and losing tries, W22 to its card, the Lantern, the Bank, the index, play_fight 296 of 300, check_lore clean, check_hours agrees. **Z2's winter beats now stand:** W10, W12, W15 and W22 staged; W11, W13, W14, W16 and W23 waiting on the owner. Next, unless the owner rules: Z2's thaw beats, or Z1's or Z7's winter beats in story order.
- **Seventy-seventh sitting (M2 people, first part): the people a house's own rooms name now stand in them, and the six of the Gutter Kin are drawn as themselves.** `game/js/art.js` gains seven folk looks: **Ossa Denn** (`folk-ossa`, a farrier's burned leather apron and a stub of charcoal), and the six Kin from `lore/gutter-kin-members.md`, each drawn by the one thing their entry gives a stranger's eye: **Hesh Split-Lip** (`folk-hesh`, the pale seam at the left of his mouth, the ear torn at the rim), **Sere** (`folk-sere`, on a stick for her hip), **Kett** (`folk-kett`, rag-wrapped feet), **Brik** (`folk-brik`, a carrying frame on his back), **Iss** (`folk-iss`, her blades in a cloth roll at the hip) and **Moth** (`folk-moth`, a flat board at her side). `game/js/region.js`: a house room with no hand-placed spot stands its people on its own floor, the first a little off the roof's ridge line so the beam does not hide them; a crowd (households, carriers) is stood as three; Old Edrin now stands in the bell-tender's house (bell-tender-3), the seven households in Darnel Cross's common room, the carriers in its stable yard by day, and Ossa Denn in the farrier's shed by day. The Kin stand at Halwen House's glasshouse range at night as six named people; Sere is not stood once the story has played W14. The Old Charcoal Lodge line ("five of the six, after the move") is held back like the "if" lines: no beat plays the move yet, and the atlas does not say which of the six is not there. **New, for the owner:** every colour and every drawn detail beyond the lore's own words (Sere's stick, Brik's frame, Iss's roll, Moth's board, Kett's wraps as rags, Ossa's apron); and **which of the six is not at the lodge**. Checks: routes 16/16 each, W0-W3, W10, W12, W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Seventy-eighth sitting (M2 people, second part): the book's cutscene "The felt", and the Bell Road's people drawn as themselves where the lore gives a look.** **The felt** (data/books/z2.json, both parts) plays once per save, the first time the company comes within 30 m of the Bell-Tender's House, or with `?scene=felt`. It is a scene with no party, as W22 is staged, told in the book's own four lines: the bronze bell in its timber frame in the yard, its tongue bound in felt; Old Edrin comes to it and checks the binding with his fingers; a runner on the road beside the yard is already going north with the staff over her shoulder; the bell does not ring. The card gives the four lines, and the country is given back as it was (`long-account-scenes-1`). **Drawn as themselves** (`art.js`), from their entries: Sabeth Rill (ink-stained cuffs, the surveyor's satchel, soft indoor shoes), Brother Coll Hathe (southern wool, clean boots) and the first of his hired escorts with the travelling desk on his back, Reuben Hesketh (the warden's oiled cape, sluice grease to the elbow), Luke Hesketh (the fisher's squint, a glass-pike spear always in reach), Sella Morn (the narrow measuring rod stained at several heights), Bren Tal (a strap over his shoulder, from the book's "The Gardens' gate") and Serjeant Oren Vale (the repaired mail shirt). Royce, Ivett and Arn Aske, Nera Halwen, Jessamy Hesketh and Aveline Croft have no look written and stay in the common folk looks. **Stood:** a sheet line naming a count ("two hired escorts", "four retainers") now stands that many; a person a plan's own room names is no longer stood a second time from the zone sheet's "see its sheet" line (Brother Coll had been stood twice); in a country plan a room with no named spot stands its people on that room's own floor, or at the plan's spot of the same name (Oren and his four in Halwen's hall, the Kin at the glasshouse range, where before they and Sabeth all stood on one point). **Held back:** Sabeth Rill, because Halwen's upper floor is not built to walk in. **New, for the owner:** every colour and drawn detail beyond the entries' words (the shape of the desk, the cape, the spear's barbed iron head, the rod's four stains); the felt's 30 m, once per save, the camera and its length. Checks: routes 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Seventy-ninth sitting (M2 scenes, first part): the Bell Road book's other three cutscenes, and the Halwen Stones built.** `region.js` now holds the book's four cutscenes in one table (`SCENES`): each plays once per save, the first time the company comes near its place, or with `?scene=felt|detour|gate|stones`. Each is told in the book's own lines, said in turn and gathered on its card, and gives the country back as it was. **The detour** (roofed-mile-9, z2-18) is a scene with no party. A carrier comes to the Roofed Mile's south mouth, pauses there and turns onto the sheep-track over the hill. The camera crosses to the valley side and looks low along the row of arches running up the hill. "Under the third arch, something." is only said: nothing is drawn there. The carrier walks on. **The Gardens' gate** (last-gardens-1; by day) has the company standing at the end of a queue of four at the Last Gardens' gate, each with an empty container (a pail or a jar). Bren Tal comes out through the gate with the strap over his shoulder and stops before them. **Possession** (site-z2-37-1) is a scene with no party. The camera walks the line of stones and ends on the fallen one. **The Halwen Stones are built** with the country: seven new-cut pale stones on the road's verge, 6 m apart, each with a cut panel and chalk strokes, and one lying on its face in the verge. The Halwen mark's design is not given anywhere in the lore, so the panel is left blank, and the chalk is a hand's strokes, not letters. **Fixed:** a cutscene's hidden lead now stands at the ground's own height, so the camera no longer drops below the hill. **New, for the owner:** the carrier's look and his pause at the mouth (the book does not say who is paid, so nobody is drawn taking it); the queue of four and their containers; the stones' count, spacing, size and colour, and which one lies fallen; every scene's camera, trigger distance and length. **Not reached:** the Z2 thaw road beats. Checks: routes 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees; each of the four scenes played to its card and saved.
- **Eightieth sitting (M2 thaw, first part): the Z2 thaw road beats all passed over with their reasons; the Bell Road's undrawn places drawn instead.** **Passed over, by the sitting's rule:** **T1** (Down from the ledge): the book has the Aske household ask its price at the Bent Span, but no price is given anywhere (the atlas says only "the household's prices (II)"), so paying or not cannot be played. **T2** (A surveyor on the upper road): where he is and who has seen him is not written (the book says so). **T3** (Halwen after the Kin): the "agreed points" where the Remnant and the Garden Hands share the water are not placed in any sheet, and the game has no thaw part yet (`PART` is the winter). **T4** (Five bowls): it waits on which of the six Kin is not at the lodge. **T5** (The felt, thaw): Old Edrin's explanation "at length" is one line in the lore, and "then perhaps once" is left open. **Drawn instead:** what seventeen Z2 place sheets name that nothing drew before, in `moreProps`. The places and what is drawn at each:
  - the dressed block in the road's ruts, its chalk nearly gone (z2-24);
  - the runners' message stone with its slot under it (z2-46);
  - the pack saddle thrown down, a strap mended in copper wire (z2-47);
  - the spoil heaps (z2-50);
  - the Benchwardens' boulder with its chalk tallies (z2-52);
  - the weep running down through the grass (z2-56);
  - the drovers' gateposts, one with its marks and one with nine marks one under another (z2-57, z2-66);
  - the old fold, with the fleece on its wire (z2-58);
  - the drover under his cloak, with his crook and his dog's bones (z2-60);
  - the carrier dead at the wall-gap, his strap not mended (z2-70);
  - the bench with words cut in it, and the spring (z2-63);
  - the Greystair Camp's three hut rings and six iron plates standing like small headstones (z2-64);
  - the Halwen Icehouse's mound and arch (z2-69);
  - the Low Barrow's mound and its cross (z2-73);
  - the field wall pushed over from uphill (z2-74);
  - the Stray Mark's spring and its stone with one mark (z2-75).
  The dead are drawn under a cloak, with no face. Naming or liming them is not played yet. **New, for the owner:** every shape, size, count and placing here, including the cross drawn as stone. Checks: routes 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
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
