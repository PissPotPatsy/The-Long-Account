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

- 2026-12-13, first sitting: plan written; new repo created (private) and seeded with the lore and the floor plans.
- Second sitting: A1 done (people on the map and in the index; pull request 1).
- Third to twenty-fourth sittings: A2, the area sheets, zone by zone (pull requests 2 to 28). The owner on the old
  kinds' looks: "yes the look is good" (the goblin, ork, ogre and troll stand as they are). Noticed and left as
  written for the owner: the Kings' Barrows show eight name-stones standing while Whitlow's east wall holds four
  barrow-stones (decided 2026-12-14, L7).
- 2026-12-13, twenty-fifth sitting: the five story docs read. **The owner ruled that the game plays both stories in
  order: the winter of S.30 (the novel's road, with Rafe, Merrick and Edda), then the thaw.** Constraints note and
  area book format written. Next: the Z3 book.
- 2026-12-13, twenty-sixth sitting: `tools/gen_book.js` written (fails on any unknown place, room or person). **The
  first area book, Z3 the Watchhouse and the Causeway: 16 people, 20 road beats (15 winter, 5 thaw), 4 choices, 17
  side quests, 5 shops, 25 lines, 4 cutscenes.** Story constraints brought up to the finished second draft. Next: the
  Z4 book, the Blackfen.
- 2026-12-14, twenty-seventh sitting: **the Z4 book, the Blackfen.** The novel's road enters the zone once
  (chapter 19, the dry ways); the rest is side country in the winter and the thaw's open ground. Ten quests are the
  lore's own hooks. For the owner: the atlas says where Hawise Scarth's book is now is not written, and the people
  file puts it in her hut. Next: the Z4b book, the Measures.
- 2026-12-14, the owner asked: "compare everything with the lore". Done before the next book: `tools/check_lore.js`,
  `docs/LORE-COMPARISON.md` and the list of 639 lines to read. Each later book runs the checker before it ships.
  Next: the Z4b book, the Measures.
- 2026-12-14, the owner left the lore's disagreements to Claude ("ill let you decide what to do with the
  disagreements"). Nine decided (L1 to L9, above), applied to the sheets, both books, the people index and one people
  file. Next: the Z4b book, the Measures.
- 2026-12-14, twenty-eighth sitting: **the Z4b book, the Drowned Measures.** The novel does not come here, so the
  book is all thaw. Twelve of its lines and most of its quests are the lore's own (the Readers, the Cutwarden
  adventure, Valid When Issued, the Rootstone Witness). Three invented details on the Z4b sheets replaced. Next: the
  Z2 book, the Bell Road.
- 2026-12-14, 00:05, the owner: "update the lore copy. fix the 27 years. I approve of all. finish everything that
  needs to be done before we actually start working on the game itself". Done first (pull request 35): `lore/`
  brought up to the first repository's `main` after its pull request 3 (`CANON.md` O29 to O31, the new
  `lore/held-the-gate.md`, Dole's band about forty in `godot-people.md` and the atlas, `people/the-novel.md`,
  `README.md`); Merrick's twenty-seven years put back in the Z3 book (the comparison had removed them wrongly);
  "I approve of all" recorded as O32 (the sheets, the three books, L1 to L9). `docs/STORY-CONSTRAINTS.md` brought up
  to the rulings. The lore checker gives the same counts as before. Next: the Z2 book, the Bell Road, and on through
  B, C, D and E.
- 2026-12-14, twenty-ninth sitting: **the Z2 book, the Bell Road** (chapters 10 to 16, 22 and 23). Six people the
  novel and atlas name but the index lacks are carried in the book as `proposed_people` (the Askes, Madge Furlow,
  Jude Marle, Aldith, Harne, Dack). Merrick's "twenty-seven years on the wall" restored to the Z3 book: it is the
  novel's, approved. The owner (00:06): "proceed with everything from B to G"; the Hugging Face connector shows
  connected but does not work for him; try the Adobe connector at G. Next: the Z1 book, the highland edge.
- 2026-12-14, thirtieth sitting: **the Z1 book, the highland edge.** Coldbarrow (chapter 23) and the venting slopes
  (chapter 25) for the winter; for the thaw, The Long Account's own prologue on the ledge, as the lore sets it out
  step by step (the view, the errand, the way down, the asking, the carry, the look back). Next: the Z7 book, the
  Citadels (chapters 24 and 26 to 29).
- 2026-12-14, thirty-first sitting: **the Z7 book, the Citadels.** The novel's last road (24, 26 to 29) checked
  line by line against the party sheet and the novel record; the thaw keeps the gate shut and goes nowhere below it.
  Next: the Z5 book, the Salt Trace and the Downs.
- 2026-12-14, thirty-second sitting: **the Z5 book, the Salt Trace and the Downs.** Chapter 21 (Pim at the White
  Trees) is here, the White Trees being a room of the Salt Trace's plan; the thaw runs south between toll-posts, with
  the atlas's hooks (the name-stones, the fifth king, the levy rolls) as quests and choices. Next: the Z6 book, Wexhaven.
- 2026-12-14, thirty-third sitting: **the Z6 book, Wexhaven.** The novel does not come here, so it is all thaw: the
  lore's Act I (the stove, the reavers, the barrels and the witness) and the ending at Gytha's chair, with a quest
  for every accepted site. Next: the Round, Z8a.
- 2026-12-14, thirty-fourth sitting: **the Z8a book, Port Sable and the Sable Shore.** All thaw: the lore's Act I
  steps 4 and 5 (the crossing, the Forty) and Port Sable's part of Act II (the Exchange). Hulk Number Nine and the
  King's ship stay shut. Joran Tey and Bastien Holm (atlas, new) carried as proposed people. Noticed: the floor-plan
  page's key for z8a 42 still says "look for the bear" (L8 fixed the area sheet, not the page); left for a floor-plan
  pass. Next: Z8b Saint-Aumere and the Wendle.
- 2026-12-14, 00:53, the owner answered "what needs my ruling": "I approve of all" (O33, in `lore/CANON.md`). The Z2, Z1,
  Z7, Z5 and Z6 books are approved. Kell Tor stays shut, and so does the Halwen Icehouse's newer brick. Marget may be
  argued to stay in the vaults. The second listeners' entrance (chapter 26) is to go on the map. The six people the Z2
  book carried as proposed were already in the index (pull request 37); the book now names the Askes by their index
  rows. Next: add the listeners' entrance to the map (and the z8a 42 key line, L8), then Z8b.
- 2026-12-14, thirty-fifth sitting: **the listeners' second entrance on the map** (O33): Z7 place 82, The Listeners'
  Curtained Crack, at the foot of the scarp below Greystair, with its area sheet; the Z7 book's chapter 26 beat points
  to it. The z8a 42 key line now gives the hull-seal's own danger (L8). Page version 1797228271-0a42: 257 plans, 290
  sheets, 1,902 key entries, no page errors. The owner then ruled on Kell Tor (O34: they sealed something in, with the
  seven years of grain; some went down; signs only; opened late) and asked for the library and the deep levels to be
  worked out. Next: K, Kell Tor's inside; then Z8b.
- 2026-12-14, thirty-sixth sitting (on Fable 5.2, at the owner's switch): **K1, Kell Tor's inside, the design.** Every
  atlas fact kept; the sealed thing shown only by signs; nothing past the three walls seen, named or drawn. The design
  went to the owner as the project doc `claude/kell-tor-inside.md` with seven open questions. Next: K2, Kell Tor's
  floor plans, applying whatever the owner has answered; then Z8b.
- 2026-12-14, 01:19, the owner on Kell Tor: "the grain is sealed in with the thing. she went down. the two are alive. I
  approve of the rest" (O35). Design changed to fit: the granaries were emptied to the tenth level in S.1 and the house
  has lived on warm beds; the forty-one went down to where the grain is. Next: K2, the floor plans; then Z8b.
- 2026-12-14, 01:34, the owner: the calendar and the faiths copied in from the first repository (`lore/the-calendar.md`,
  `lore/the-faiths.md`, `data/almanac.json`), approved as O36. Lore only; nothing in the game changed.
- 2026-12-14, 01:25, the owner: "lets work on the causeway with the walking party and one fight so that we can settle what
  the game is going to look like". **F1 and F2, first draft, in `game/`** (on Fable 5.2): the Old Causeway in three.js
  with no build step (the library is in `game/vendor/`), every figure and texture drawn in code (`game/js/art.js`), the
  meres as true mirrors, depth of field, bloom and ashfall (`post.js`, `world.js`); Rafe, Merrick and Edda walk in file;
  one fight on the field against three of the pack under `game/js/fight.js` (d20 against Armour Class, gauges by
  Dexterity, the passage rule, the party sheet's acts, the Hang) with its numbers in `data/slice/causeway-fight.json`.
  `node tools/play_fight.js` plays it 400 times: 394 won, none stuck. A test, not chapter 7's staging; the look waits on
  the owner. K2 (Kell Tor's floor plans) and Z8b were put off for it and come next.
- 2026-12-14, 01:44, the owner on the Causeway scene: "The characters need way way more detail and the animations need a
  serious overhaul ... as close to realism as possible given the art style". Figures rebuilt in `game/js/art.js` on a
  jointed skeleton at 3 cm to the pixel (a person about sixty pixels, seven and a half heads), limbs tapered and
  shaded, 43 frames each: breathing, a guard stance, a 12-frame walk tied to distance walked, a 10-frame attack per
  weapon, recoil and a fall. Camera brought closer. Waits on the owner's eye.
- 2026-12-14, 01:51, the owner: "double the resolution. add blood. blood splatter, add a stagger effect when someone takes
  damage". Figures now drawn at 1.5 cm to the pixel (a person about 120 pixels tall) with a single-pixel pass for
  faces, hands, seams, boots and scars; 48 frames each. A blow that lands throws blood away from the striker, the
  road keeps the stains, the fallen pool; the struck one staggers (8 frames), gives ground and comes back, with a
  short hit-stop and shake. Stagger and blood are shown only and change nothing in the rules. New, unruled: ork
  blood is drawn a darker red (the lore gives no colour).
- 2026-12-14, 02:02, the owner: "when a character attacks an enemy they need to turn to face that enemy". An attacker
  now turns to its target and holds that facing through the blow; one out of reach closes with the target first,
  strikes, and goes back to its place in the line. Shown only; the rules are untouched.
- 2026-12-14, 02:04, the owner: the road needs debris true to where it is. No trees stand on the Causeway, so no
  leaves: ash drifts in the lee of stumps and markers, dead reed off the fen, loose stone shed from the bank and
  thick by the wall, two wheel tracks with mud and standing water, moss and sedge at the edges, fallen fence rails,
  cart chaff at the passing place. New, unruled: gnawed bones before the pack's wall.
- 2026-12-14, 02:05, the owner: work on the death animations, then better textures. Deaths are 14 frames: a person
  is struck, the knees go, they kneel, hang, and pitch over; an ork reels upright, goes over backward, strikes the
  road and lifts again before it settles; blood at the blow and where the body lands. Road, bank, wall stone and
  wood are redrawn stone by stone at the figures' fineness (lit and shadowed edges, grain, wear, cracks, moss and
  ash in the joints).
- 2026-12-14, thirty-seventh sitting (K2): Kell Tor's floor plans, from the approved design (O34, O35). Four new
  sheets in `design/floor-plans/data/kelltor.js`: the upper house, the Marne library, the pump shaft in section and
  level eight with the head of the Ninth Stair; the keepers' door added to Sheet 1; fifteen key entries and fifteen
  room sheets (in `z1-rooms`, where Kell Tor's rooms already were). Page: 257 plans, 294 sheets, 1,917 key entries, no
  page errors. Where each room sits inside the walls is new drawing. Nothing past the three walls is drawn.
  Next: the Z8b book.
- 2026-12-14, thirty-eighth sitting: **the Z8b book, Saint-Aumere and the Wendle.** All thaw: Saint-Aumere's part of
  the lore's Act II (Osbert's seal, the writ, the register hall) and the guest-house as one of the three wintering
  roofs; the Gleaners as a choice; a quest for every small site. Kept shut: what remains in the treasury vaults, what
  the Prior's uncle blessed in S.-1, who collects the tenth, whose the Hidden Clos is, who tends the nine barrels.
  Looks and wants the lore does not give were left out, not invented. Next: Z8c, Sephar.
- 2026-12-14, thirty-ninth sitting: **the Z8c book, Sephar.** All thaw: the scene the lore's Act II is built around
  (the Merewick receipt in the Guest's hands; the game never says whether he is Aldric IV) and the two-glasses side
  arc, with a quest for every small site. Kept shut: the walled passage under the oldest temple, what became of the
  Embassy's six ships, the sixth lamp, the fallen disc's face, who ordered the darker glass. Next: Z8d, Halsing.
- 2026-12-14, fortieth sitting: **the Z8d book, Halsing and the White Deeps.** All thaw: Halsing's part of Act II,
  the bunkhouses as a wintering roof, and Act III as the lore gives it (the eleven days, Marget before the Lodge, and
  the three endings that happen here as choices). Nothing past the Wall is seen, named or described. One correction:
  the Wall's room sheet and floor-plan key said fire-setting was planned for the thaw of S.32; the atlas says S.31,
  and both now say S.31. Next: Z8e.
- 2026-12-14, 02:41, the owner: "consult the 5th edition rules, I approve of everything else. work on the blood a bit
  more. add 10 more frames to everything so its smoother. run a full polish run audit and overhaul" (O37). The open
  rules give damage no stagger, so it stays shown only. Every movement has ten more frames (116 a figure) on a smooth
  curve through its key poses. Blood: a haze at the blow, drops that streak the way they flew, a second pulse from a
  deep wound, blood that darkens as it dries, the badly hurt dripping where they stand, pools that spread unevenly.
  Polish audit, fixed: the hit flash no longer turns a figure flat pink; a wind-up survives a stagger; bodies no
  longer fall on each other; ork arms thickened; loose stones rounded; stumps black; ash drifts toned down. Still
  rough: no sound, the tower, faces at this size.
- 2026-12-14, 02:46, the owner: "add formations to choose from that the party follows ... depending on what weapons,
  armor, spells and overall playstyle they prefer. Add in the mechanics that support this". Four formations, in the
  rules (`game/js/fight.js`, `FORMS`) and on the field: **the File** (one enemy at a time, the thrust's passage
  bonus, the rear can be taken from behind), **the Wall** (nobody gets round; two engage at once, each striking the
  one opposite), **the Wedge** (the point strikes with advantage, by the open rules' Help, and takes two at once; the
  shoulders are not surprised) and **the Ring** (two back to back, one inside who cannot be reached and reaches out
  only with a long weapon). Chosen on the road with Z X C V or the list, and the party walks in it; in a fight a
  formation is called as an order and costs that turn. `node tools/play_fight.js 300 <formation>`: File 295 won, Wall
  288, Wedge 289, Ring 201, none stuck (the script does not play the Ring well). Which numbers go with which shape is
  new and unruled. Not done: choosing who takes which place; formations for more than three or for ranged weapons.
- 2026-12-14, forty-first sitting (02:52, the owner: "proceed"): **the Z8e book, Gannet Quay.** A small zone: one port,
  two named people, 9 places and 5 rooms. 2 people, 4 road beats (all thaw), 3 choices, 7 quests. The atlas's hook, the
  night quay as a way round the Forty, is the road and the first choice. New, not ruled on. Next: Z8f.
- 2026-12-14, forty-second sitting (02:56, the owner: "proceed and do not stop until its all done and complete. I will
  answer questions when you are done"): **the rest of the Round, nine books in one pull request**: Z8f Kestle Head, Z8g
  Corvane, Z8h Lisk, Z8i Marlstow, Z8j Saltinge, Z8k Brineholt, Z8l Seaverne, Z8m a Skerry and its try-works, Z8n the
  Sunk Stair. Each is a small zone built on its atlas hook; counts in `data/books/README.md`. Five atlas people the index
  lacks are carried as proposed: Odile Brask, Helis Stroud, Annis Quill, Tobias Wren, Ilse Danner. Kept shut: where
  the Sunk Stair's ledges go; what lies west of Seaverne; whose names are on Annis's list. All new, not ruled on.
  Next: Z9, Z12, Z13, Z14, Z10, Z11; then C, D, E.
- 2026-12-14, forty-third sitting: **the last six books, and B is complete: 28 of 28.** Z9 the Wrack Shore and Gull's
  Throat (7 people, 12 quests), Z12 the Marrow Passes (5 people, 12 quests), Z13 the Weald (2 people, 13 quests; the
  lore's Act II side arc, the Swathe, is its road), Z14 the Hoar and the Bald Hills (3 people, 11 quests; the Hoarfolk
  are given no lines because they share no words with the south), Z10 the Hanging Tarns (1 person, 5 quests) and Z11
  the Kettle (nobody, 4 quests). No new names. Kept shut or unset: what is in the sea caves and the roof gallery; whose
  the tenth Borrowed Name is; who raised the Stone Men; whether the Kettle's basin and its twin were cut; what the tenth
  fish is for; the lantern under the ice. All new, not ruled on. Next: C, things.
- 2026-12-14, forty-fourth sitting: **C, things, all four parts.** C1 the catalogue, 1,542 things by rule
  (`tools/gen_things.js`): 37 weapon rows, 13 armour rows, 36 garments, 8 rings and neckwear and 73 gear and tool rows,
  each made by those of 14 makers who could make it; 110 marked slag-iron blades; the lore's 31 things at the lore's
  prices. Weapon and armour rows checked against web copies of the SRD 5.1. C2 155 named things, each a find on an
  accepted sheet (`tools/gen_named.js`). C3 food, drink, physic, kept beasts and 22 recipes, every beast checked
  against the bestiary. C4 the eight workings and five marks in turns, feet and hit dice. New and for ruling: the
  money rates (a night is 3 measures, a mark is 10), the price rule, bell-bronze and the southern metals, garments
  without Armour Class, every working's cost. Corrected: the Old Crafts (Holding, Carrying, Staking, thresholds) are
  rules of places, not party crafts, because the atlas says nobody alive can make them. Next: D, rules.
- 2026-12-14, forty-fifth sitting: **D, rules, all four parts.** D1 five ways of fighting and the lore's sixteen
  walks, levels 1 to 5, every kit checked against the catalogue (`tools/gen_rules.js`). D2 a rules block for 91
  kinds (46 that fight; the rest are signs and hazards) and the 14 bands (`tools/gen_kinds.js`); what the orks fled
  has none. D3 the novel's twelve drills as joint acts. D4 rest, cold, breath, light, noise and dread. Decided, for
  ruling: walks stand on ways, since the lore says no classes and the owner asked for the open rules; the troll does
  not regenerate; the Unnamed's touch takes warmth. Creature numbers are from memory of the SRD 5.1, unchecked.
  Balance is untried. Next: E, the story gathered act by act.
- 2026-12-14, forty-sixth sitting: **E, the story gathered.** `tools/gen_story.js` orders what the 28 books hold and
  adds nothing: Part One, 33 winter beats over all 31 chapters (prologue to 30) with 13 choices; Part Two, 130 thaw
  beats placed once each in the lore's acts (prologue 7, the walk south 23, Act I 8, Act II 45, side arcs and wilds
  38, Act III 8, the last scene 1) with 76 choices; 358 side quests counted. The five endings are the lore's,
  unchanged. Next: F, the game.
- 2026-12-14, forty-seventh sitting: **F3, the data loaders, and the book in the game.** `game/js/data.js` loads a
  zone's sheets and book, the catalogue, the named things and the rules by plain fetch, and holds the open rules'
  d20 test. `game/js/book.js` is the book: B opens it on where the party stands (Here, People, Quests, Trade,
  Found), F searches the place's finds, one try each, against the sheet's own difficulty. Checked headless on the
  Causeway: 170 sheets, 16 people, 17 quests, 5 shops, 1,542 things, 16 walks, 91 kinds and 12 joint acts loaded; a
  search rolled 10 + 2 against 10 and found "which marker you are at"; all five tabs looked at. The fight still
  plays to its end. **Not done: the game area by area.** Only the Old Causeway is a walkable place. Next: a place
  built from its sheet for each of the Watchhouse's rooms, then outward along the road.
- 2026-12-14, forty-seventh sitting, continued: **G1 tried with Adobe, and it cannot be done there.** Adobe's own
  guide for this session says making a picture from words is not available (only extending an existing picture is),
  and stock pictures would break O22. Canva's credits are spent and Hugging Face's image tools do not answer. No
  creature pictures were made. The way left open is the game's own painter (`game/js/art.js`), one creature at a
  time. The game page was published with the book (version 1797236854-41b3).
- 2026-12-14, 03:28, the owner: "I approve of all" (O38). Approved: the books Z8d to Z8n, seven atlas people now in
  the index, the formations. Not covered, since he had not yet been told of them: the last six books, C and D.
- 2026-12-14, forty-eighth sitting: **F4, a place built from its sheet.** `game/place.html#<zone>/<place id>` and
  `game/js/place.js` make a walkable room from any area sheet: floor and walls, a hearth where the sheet has a fire,
  the people the sheet puts there as named figures (four plain dresses added to `art.js`, new), E to speak (the
  book's own line if it has one), B and F for the book and the search, and a post at each end leading to the plan's
  room before and after. Looked at: the hall, the yard, the Outside Fire and the Drowned Graves (nobody, as its
  sheet says); in the hall a walk to Margery Reeve, her line, two searches found, and leaving east to the drain.
  Plain and new: the ground is guessed from the sheet's words, not taken from the floor plan; people stand in a row,
  not where the sheet says; the ways out follow room numbers, because no data says which room opens on which; rooms
  have no furniture. Next: real adjacency and props from the floor plans' data.
- 2026-12-14, forty-ninth sitting: **F5, true ways out, ground from the plans, and props.** `tools/gen_ways.js` reads
  the floor plans' own data into `data/ways/`: 1,004 rooms in 228 plans, 635 with ways (495 from the plans' own
  connection lists, 140 inferred from the nearest drawn rooms and marked so), and an index of every place id's zone.
  475 rooms are not drawn as numbered areas, so their ground is still guessed from the sheet's words and their ways
  have no side. `place.js` now takes a place id alone, puts each way out on the side the other room is drawn, takes
  floor and walls from the plan's word for the room, stands people at the hearth, door, post, board or book when the
  sheet says so, and draws plain props for door, board, book, post, stone, table, bench, bell, well and stump when
  the sheet's use lines name them. Looked at: the hall, the yard, the Naming Stone, the hard standing, the Drowned
  Lantern's taproom, the Causeway tower. Still plain: props are boxes; no enemies stand in places. Next: fights in
  places.
- 2026-12-14, 03:46, the owner asked what else is needed before the game can really start. Answer given: nothing in
  planning; what would hold the game back is his rulings on the six last books, C and D, the unchecked creature and
  gear numbers, pictures, and sound.
- 2026-12-14, fiftieth sitting: **F6, what hunts in a place stands there and can be fought.** `place.js` reads a
  sheet's hunts, finds the kind's block in `data/rules/kinds.json`, and stands it at the far end with its name and
  the bestiary's counter shown before it is met. Walking within reach starts a fight under `fight.js` with the
  kind's own armour class, hit points, attack and damage against the party's numbers from the Causeway slice; orders
  are buttons, the log is in words. Kinds that do not fight (the Unnamed at the Drowned Graves) are a line of text
  only. One small change to `fight.js`: a beast's blow keeps its own name; the Causeway fight plays as before (59 of
  60). Played headless to the end: the Blackfen Ogre at the Long Stable, three orks at the East Choke Point, two
  walking blooms at Withy Bottom, all won. Plain and new: every kind but the ork is a dark shape of the right size,
  not a drawing; nothing moves in the fight; counts (two for a plural, three for a pack) are guessed from the
  sheet's words; a third-level party beating the ogre says the numbers need tuning. Next: the open-country places.
- 2026-12-14, fifty-first sitting: **F7, open country and travel.** `tools/gen_ways.js` now also gives each of the
  911 zone places its four nearest places on the zone sheet (inferred from where they are drawn) and, for the 193 the
  floor plans map to a plan, the way in; every room of such a plan has the way back out. `place.js` opens a zone
  place as open country: ground by the zone's country (new), reed at the edges in the fen and on the shore, posts
  for the ways. In a fight the one who strikes now turns and steps in. Water beasts (harrow eels, the canal-whisker,
  the sluice-pike) are a line of warning, not a fight on dry ground. Looked at: Withy Bottom, a Watch cairn, the
  Roofed Mile's north mouth, Reedwake's cut, the crown seen from the road, the great ring on the Bald Hills; walked
  from Withy Bottom into its room and found the way back out; a fight played with ten blows shown. Plain: highland
  and ice ground is the paving tile tinted, which is wrong for open hills; travel is one place at a time with no
  days, food or weather. Next: check the creature and gear numbers against the SRD 5.1.
- 2026-12-14, 03:58, the owner: "take care of what's still thin. each area should be fully rendered do not skimp on
  details. everything needs to flow smoothly from one place to another as well. travel should be exactly that travel
  with roads and paths between areas. build and design the game like we are operating a AAA game company." He gave a
  Pixel Engine address and a key. **`docs/PRODUCTION.md` written: the standard from here.** The plates of sittings
  48 to 51 are scaffolding; the game is one continuous country per zone, built from the zone sheets' own roads,
  tracks and positions (`design/floor-plans/data/zones.js` holds them: routes, zones, ground, one cell to the
  metre), with interiors entered through their doors and nothing undrawn. First milestone: Z3 as one walkable
  country. The Pixel Engine key was tried once on the service's free balance check and refused ("Invalid or
  inactive API key"); it is not stored anywhere. The numbers check (creature and gear rows against the SRD 5.1) is
  put behind M1.
- 2026-12-14, fifty-second sitting (04:05, the owner: "proceed"): **M1 part one: Z3 is one walkable country.**
  `tools/gen_region.js` writes `data/regions/z3.json` from the zone sheet: 17 routes (2,469 m of road, 4,838 m of
  track) and 67 places in one frame in metres (one sheet unit is 16 m; a place stands at its own cell; 66 of 67
  places are within 60 m of a drawn route, z3-65 is 70 m off). `game/region.html` and `game/js/region.js` draw it at
  true scale with no cut: roads paved on a bank, tracks as worn earth, the ground falling away from the ways into
  mere with reed on the wet margins, each place's props and people at its position, its name coming up on approach,
  the book following the nearest place, Edda's lamp, walking, running and pressing to go. **Walked by script: all 16
  roads and tracks end to end, none stuck; the Causeway road is 1,908 m, about 14 minutes at a walk and 5 at a run.**
  Stills looked at: the Bell Road's foot, the hard standing, a Watch cairn, Withy Bottom, Moss Hythe, the band's
  boat, two points on the Causeway. Against the definition of done: done, one scene, every route walkable, every
  place at its position. NOT done: the plans' buildings and rooms (a door frame marks them), the hunters (left out
  until drawn), the road beats, ground variety beyond one mud tile tinted, the old Causeway scene's wall and fight
  folded in, frame time (the headless figure of 2 ms is not a true measure), sound. New and by rule, since the sheet
  draws only routes and places: where the water lies, the reed, the pace off the ways (55 in 100), the run (2.6
  times). The "listen" line on the sheet is not drawn. Next: M1 part two.
- **Fifty-third sitting (14 Dec, 04:13 to 04:19, the owner's words before M1 part two):** polish and four new systems. Water redrawn (broken reflections, ember sky at a low angle, glitter, rings); a fen ground drawn for the country, 20,000 reeds, 18,000 sedge, 700 drowned bog-pine snags thick along the ways, ash-moths at the lamp, herons only where a sheet names them and only in weathers that do not send them to ground. Party talk (`data/talk/`, `game/js/talk.js`): 24 road exchanges, 46 fight shouts, and the call-out rule. Weather (`data/weather/`, `game/js/weather.js`): the lore's six weathers, order, numbers and banners; spell length and haze are new. Open country: the party walks anywhere, wades to 0.75 m at 40 parts in 100, and only deep water stops it; 66 of 67 Z3 places can be reached over open ground without a road (z3-66 cannot). Levels (`data/rules/levels.json`, `game/js/levels.js`): SRD 5.1 experience, thresholds and proficiency, each of the three with their own skills and gains at 4 and 5. All new and unruled. Not done: the level 4 and 5 gains are not played by the fight; weather does not yet reach a fight from the country (no hunters there yet); precipitation is dots, not streaks; M1 part two (buildings, ground tiles in art.js, the Greymaw) is next.
- 2026-12-14, 04:30, the owner: "I approve of all" (O39). Approved: the six last books (all 28 now stand approved), batch C, batch D, batch E, `docs/PRODUCTION.md` and M1 part one's rules, and all of the fifty-third sitting. Not covered: Kell Tor's three open questions. Statuses in `data/things`, `data/rules`, `data/talk`, `data/weather` and their generators now say approved (O39). The creature and gear numbers stay to be checked against the SRD 5.1.
- **Fifty-fourth sitting (M1 part two):** **the Watchhouse stands in the country, built from its plan's own data** (`tools/gen_region.js` writes each building's walls, doors, areas and marks in metres; `region.js` builds them): an 8 m box of squared grey stone, 3.2 m walls, the one west door 1.35 m wide under a lintel, the stone passage 1.75 by 3.5 m with scars at blade height and the bricked clerk's hatch, the burned partitions as char lines on the flags, a dark plank roof under ash that lifts away inside while the near walls drop to the sill, the hearth on its plinth lit, the drain cover, the strong corner's chest, the loft stair's stub, the assize post with its ring, bedding rolled by day, the goblin nest, the nail shrine, the barter board, the ash-post's thirty notches, the door face-down by the step, the yard ditch and ash against every wall. Its people stand where their rooms' sheets say (Margery, Joan, Ottor, Winna's two children inside; Gil Rudd at the door; Cress at the copper). Walked by script from the yard through the door, down the passage, into the hall and out again with no cut; the book follows the room (yard, passage, hall) and the hall is dim but for the hearth. Where it stands (its door 3 m off the track), wall thickness, door and roof height, which inner walls were timber, and where each person stands in a room are set by rule and are new. **The Greymaw drawn** in `art.js` in the game's own hand (rangy, matted grey, the collar grown in, hackles when stalking) with all 116 frames (idle, stalking, a four-beat walk, the lunge and bite, the flinch, the fall), standing at the 13 Z3 places whose sheets say they hunt (28 dogs; a pack is four, otherwise two, new), only in ashfall, miasma and hoarfrost. They circle, close, are held off by a house or a lit fire, will not cross deep water, and a fight starts in the country under `fight.js` with the weather's deafness and blindness; three in four packs break off when one is badly hurt (the lore's line, new as a rule); the levels tally is paid at the end. **The six gains of levels 4 and 5 are played by the fight** (Board-wise, Two thrusts, Old hand, Hook and strike, Driven home, The follow-through); with it, the plain Guard now covers only the ranks behind, as its own words say, so in the Wall it no longer covers those beside Rafe. `node tools/play_fight.js 300 <form> [level]`: level 3 File 296, Wall 283 (was 288), Wedge 289, Ring 201; level 4 File 300, Wall 296, Wedge 298, Ring 263; level 5 all 300. **Sleet and cinders fall as streaks.** All 16 routes still walk end to end (in sleet, with no hunters out); the Causeway page loads with the book. Not done: the other Z3 buildings (only the Watchhouse is built; the rest still show door frames), the old Causeway wall and fight in the country, the road beats, ground tiles beyond the fen ground, any hunter but the Greymaw, the fight's display beyond turning, striking, flinching and falling. Next: M1 part three.
- **Fifty-fifth sitting (M1 part three):** **three more buildings from their plans' own data**, each walked and looked at. `tools/gen_region.js` now places a building astride its way, stands floors one on another, opens a water gate, and adds a wall where a sheet draws a door but not its wall (all marked new). **The toll house** (causeway sheet 3) stands across the Causeway: the road runs through it between two arches (the sheet's caption says carts passed under, so the arches take the street's 3 m and stand 2.8 m, new), the toll bar outside in plain iron-shod timber, the hearth lit, the goblin nest. **The Causeway tower** (sheet 2): four floors of 3.4 m (new), no roof, its top ragged; the door stopped with stone; the way in is the culvert's low arch on the fen side, half in water, at the stair's head (where, new); the guardroom with the Watch's dead and the grate over the culvert stair; the armoury racks and the salt store behind its iron door (its walls added, new); the muster room with the watch-board and the serjeant's partition and bed; the bell-loft beam across the open top; the spiral stair in the north-west corner (E up, Q down); the bell on its side in the yard. **Saint Ebbe's** (corpseway sheet 2): the nave lit only by the door and the lamp, the altar bare, the vestry and its press behind a partition (added, new), Wilkin's grave and the buried bell outside. The Drowned Lantern is not built (an island inn with a tower and two cellar levels; its own sitting). **The pack's wall at the East Choke Point** is in the country: tower rubble across the road with the one gap on the north side, the plunder pile, the three orks behind it, and the same fight as the Causeway scene (its slots and layout, the passage rule, the Hang, formations chosen with Z X C V on the road and called as orders in the fight), its own end card with the tally; the call-outs now live in `talk.js` and both scenes use them. **The road: a story state** (`region.html?story`; which beats are done and who walks, kept in the browser) and **W1 staged**: Rafe and Merrick on the south wet at dusk, the six Greymaw of the warning book's first entry pacing them while they move and closing if they stand, one taking Merrick's left forearm (the beat's cost), held off at the Outside Fire, the coughers' rule said; until W2, Edda stands tied at the hall post, as the hall's sheet says, and nobody speaks to her or of her lamp. W0 is passed over and said so (it needs the tower as it was the night it fell); W2 and W3 wait on the goblin being drawn. Fixed on the way: a walker following a route or a press now goes round walls instead of through them (and a route point under a wall is passed over); a killed beast no longer rises from a late flinch; sleet no longer falls indoors. Checks: all 16 routes walk end to end (with the den already fought); every building walked in and out; the den fight played to its card; W1 played to the fire; the Causeway page loads; `play_fight.js 300`: File 296, Wall 283, Wedge 289, Ring 201 (unchanged). Not done: the Drowned Lantern and Z3's country-scale plans (Moss Hythe's banks, Bellwether's pens, Low Harrow's roofs, Brackenreach, the Burning Bank, the cairns), W0, W2, W3, other kinds of hunter, sound. Next: M1 part four.
- **Fifty-sixth sitting (M1 part four, first part):** **the goblin drawn** in `art.js` from the bestiary alone, on the people's rig at their fineness, with all 116 frames: hunched and barefoot, long in the forearm and fingers, the large ear swept back and the other torn and folded, the large eye that shines back, grey-green skin with ash in it, a rag of stolen cloth, a stolen knife on a bone grip; its strike is a low dart in and away. **Goblins hunt in the country** where Z3's sheets put them (the toll house's nest, Bellwether Yard's strays' fold; the Watchhouse drain only once its salt is broken), only in ashfall (the bestiary: they hunt by ash-light and go to ground in sleet); they keep out of reach, close, and are fought in the country. The hunters now come from every sheet, zone places and rooms alike. **W2 staged** from the book and the warning book's second entry: while the house is held its people wait at the Outside Fire (the Watchhouse people file); one goblin in the yard by the door and one at the hall end of the passage (the warning book's two); the passage fight under the passage rule; the cost, a shiv through Rafe's left forearm; Edda cut free with the lore's own words, *I owe you. Lead on; I'll keep your back*; the drain found, not shut; the house retaken and its people back in. The story now moves from beat to beat in the game's own time. Fixed on the way: a line tied to a place (*In the passage, thrust*) is said only there; a killed goblin keeps falling to the ground. **Stopped here, as the sitting's rule says, at W3**: the drain is a set piece (a swarm by two ways at once, Margery's ward on the salt line, stone from the fallen lean-to to stop the drain from above, Edda driving the last stones, Lew Ashby's death) that needs Lew drawn with his own numbers and the lean-to placed, and it is the next sitting's first work. Not reached: W0, the Drowned Lantern, every place's own props and stills. Checks: all 16 routes walk end to end; W1 and W2 played through in `?story`; the den, the Greymaw and the toll house goblins fought to the end; the Watchhouse walked; the Causeway page loads; `play_fight.js 300` unchanged (File 296, Wall 283, Wedge 289, Ring 201).
- **Fifty-seventh sitting (M1 part four, second part):** **W3, the drain, staged** from the book, the warning book's third entry and the party sheet's chapter 3. Margery Reeve speaks the ward over a line of salt across the hearth drain (the first working; it costs her the chill), and at once goblins come out of the yard ditch: three get past Lew Ashby, who holds the ditch mouth with the refuge's woodaxe, and are fought in the passage or the yard. The salt line darkens as the ward is leaned on (the tell) and fails at the last, when three come up the drain into the hall. The counter: stone the drain from above, a stone each from the fallen lean-to, carried round to the hall; Edda drives the last stones. Then the swarm turns back along the culvert to the ditch, where Lew is: his last stand is played under the rules with his own numbers (`data/rules/guests.json`: the SRD Commoner with the woodaxe as a handaxe), from a roll in which he goes down, and the party finishes the rest over him. The cost (Lew Ashby, sixty pinches of salt, a cord of wood for his pyre) and the finds (the fence-maul to Edda, Lew's axe to Merrick) are written into the story state; his pyre burns in the yard that night and is a black ring after, and the game never brings him back. **Lew drawn** in `art.js` (thin and long-armed, the cloth over his mouth, the reed-cutter's hook, the woodaxe, all 116 frames); he stands at the Outside Fire's edge, three paces off, until W3. **Guests** fight beside the party unordered (`fight.js` `guestTurn`). **The Watchhouse yard by rule:** Lew's thatched lean-to by the woodpile and the fallen stone lean-to west of the track, the drain's mouth at the head of the yard ditch. **W0, the Squall, staged** from the book and the second draft's prologue: the tower as it was the night it fell (its door open, the dead not yet dead, Stott, Wace, Pinder and Lamb in it, Stott at the stair door), a cinder-squall, Rafe and Merrick holding the guardroom passage, Front and Second, under the passage rule; the sound in the squall Rafe does not know; more over the wall than two can hold; the retreat down the culvert stair and out by the arch; the card ends on *Was the order given?* The story now starts at W0 and plays W0, W1, W2 and W3 in order. New and by rule: how many come at each end and when, the ward's 150 seconds, six stones, where the lean-tos, the ditch mouth and the pyre stand, where the Watch stand in the tower, two orks in the passage and three after. Checks: all 16 routes walk end to end; W0, W1, W2 and W3 played through in `?story` (W3 both with the ward holding and failing); the den and a Greymaw pack fought to the end; the Causeway page loads with its book; `play_fight.js 300`: File 296, Wall 283, level 5 File 300. **Stopped at the Drowned Lantern**, by the sitting's rule: its plan needs what the game cannot yet build, and it is its own sitting. That means an island raised from the sheet's ground outline, with the old spur drowned between it and the Causeway, a round lantern tower with a lit lamp-room, the roofless yard and upper floors, and two levels of cellars below ground (dry vaults, then the flooded brew-cellar), at two scales. Not reached: every Z3 place's own props, people, finds and stills. Published as version 1797245601-f441.
- **Fifty-eighth sitting (M1 part five): the Drowned Lantern built from its plan's two sheets.** `tools/gen_region.js` now writes *sites*: a great complex drawn on more than one sheet, with ground of its own and rooms below it (`data/regions/z3.json` `sites`). `region.js` builds it. **The island** is raised from sheet 1's ground outline at z3-41's own cell, and the mere round it is deep (the fabric: everything else is water). **The old spur** runs back to the Causeway road along the zone sheet's line of sight to the place, past the band's boat at z3-40: the old road bed awash, with two knee-deep stretches, rising onto the road and onto the landing. **The landing** is a timber deck on posts over the water, with the band's boat moored below it. **The yard and the stables** are roofless, their walls broken down, with three stalls and the two hand-carts. **The taproom** is the only roofed room above ground: grey stone, a plank roof that lifts away inside, the bar, the tally wall of thousands of notches, the fire, three trestle tables, and the back room behind its door. **The upper floors** are open to the sky, ragged to two storeys, with the stair down. **The lantern tower** is round, at the corner, entered from the taproom; its stair climbs the inside of the wall to the lamp-room (E up, Q down), where the lamp burns in its glass. It is lit every night, and its glow shows through fog. **Below ground** are the dry cellars (four stone-vaulted bays; the Watch's salt in barrels and sacks, the Watchhouse's rope and the needles, the band's beds; rushlights), and the steps down through both walls to the flooded brew-cellar, black water waist-deep, where the party stands on the steps and does not wade (its sheet: eels). Going down hides the island, the water and the country above; the walls between the camera and the party drop to the sill. **The band, when it is home**, faces wrapped (a dress added in `art.js`): Corwen Dole behind the bar, Wynn Carrow, Cuddy, Osgar and Col Wray round the fire, and a lookout on the landing and two on the upper floors. New and by rule: the island's and the deck's heights, the wall heights, the three stalls, the tables, the tower's door and its lamp-room 11 m up, where the cellar sheet hangs under the first and how deep, the spur's line and depths, the deep mere round the island, where each of the band stands. Checks: walked by script from the yard into the taproom, the upper floors, down to the dry cellars and the brew-cellar's steps and back, up the tower to the lamp-room and down, out to the landing and along the spur to the Causeway road; all 16 routes walk end to end; W0 to W3 play through in `?story`; the Causeway page loads with its book; `play_fight.js 300`: File 296; `check_lore` exits 0. **Stopped after the Lantern**, by the sitting's rule: every Z3 place's own props, people and stills is a sitting of its own, and the SRD numbers check after it. Not done: the band is people standing, not yet a fight or a beat (that is chapter 18 and the thaw); the tower's light does not yet show from the Causeway, because the camera looks north and the island is to the south.
- **Fifty-ninth sitting (M1 part six, first part): every Z3 place's own props, by what its sheet names.** `region.js` `moreProps` draws each use line as the thing it names, beside its place, in place of the plain boxes where it can. That covers: look-outs (a rise and a standing stone); peat sledges (runners, slats and a load of cut peat; on its side at the Moss Hythe turning, a runner broken, the dead cutter and his slane beside one); cache stones under the cairns; Moss Hythe's turf hut and cut faces; the Long Stable's piers; the Delph and the Causeway Pit as stepped cuts; the doorstep box at the Outside Fire; the hurdle gate and the drove's walled track; Bellwether's oak post and empty yoke; the parish cross; the bench pairs, the warning cut in the second; the stake-heads going out into the water, and Edda's notched stake; the three drowned inns standing to their upper floors in the water with a plank to the road; the targe on its stake; the Roll Stone with its cut names; the Spent Beacon's fire-basket; the band's boat; the Eel Weir and its traps; dead trees for the herons; the last marker with its horn; Brackenreach's old toll post and the bridge's piers; smoke out of the moss over hot ground; the cutters' huts, faces and ladders; the fire-wells with their pegged rope rings; the Seed Clamp; the Grievance Stones; the Sunk Farm to its upper windows; the passing places' kerbs; the Leaning Team's bones and harness; and a notched way-mark where a way goes on. Fixed on the way: the Bell Road's name no longer puts a bell at its foot, nor the Eel Weir's boards a notice board, and a fire-well is not also a hearth. **A still of all 67 places looked at**, in six labelled sheets. Every shape is new and by rule. Checks: all 16 routes walk end to end; W0 to W3 play through; the Lantern walked; the Causeway page loads; `play_fight.js 300`: File 296; `check_lore` exits 0. **Stopped here, by the sitting's rule:** the country-scale plans the zone still shows only as door frames (Moss Hythe's banks, Bellwether's pens, Low Harrow's roofs, Brackenreach, the Burning Bank) need building as sites from their own plans, and people still stand in a ring round their place rather than at what their sheet names. Both are their own work, and so is the SRD numbers check after them.
- **Sixtieth sitting (M1 part six, second part): two country plans laid on the ground, people at what their sheets name, and the SRD numbers checked.** `tools/gen_region.js` now writes *lands*: a plan drawn at the scale of the country, laid at its place with the room its way leads into at the place's cell, north up, at the plan's own scale unless that would bring another of the zone's places, or a way that does not come to it, onto the plan's ground (then the largest scale that keeps them 10 m clear); buildings, tanks, folds and stacks stand at a house's size inside their drawn boxes. `region.js` builds them (`buildLand`) with ground of their own, rooms that follow the walker, and people. **Moss Hythe** (at 1.7 m to the plan's unit where it draws 4, so the Bell Road does not run across its banks): three cut banks cut down into the peat with their striped faces at the back, bog-oak in them and the old stacks gone grey on the lip; the turf hut with its fire and smoke; the last stack the size of a cottage, Brede at it; the sink, a skin of green-gold moss that will not bear, Amis's slane standing in it; the cutters' cairn with the newest turf on it; the moss between the banks drawn green-gold. **Bellwether Yard** (at the plan's own 5 m): the drove a walled green track with its trough; the two rings of chest-high turf-capped drystone, the great ring's twelve wedge pens, each with a hurdle gate into the sale pens and its gatepost cut with its number, a few hurdles left leaning; the alley from the drove gate to the sale pens; the bell post, oak gone silver, its iron yoke empty, the worn ground round it; the drovers' hall long and low, its hearth end thatched and its other end open to the sky with fallen rafters, three benches and the kist of salt, the hearth cold; the wash, a stone tank gone green, its steps and its pole; the strays' fold of hurdles where the turf gives out, a goblin nest past it. Where a way of the zone sheet crosses a wall, the wall is broken for it. **People stand at what their sheet names**, not in a ring: the coughers in the hollows round the Outside Fire, a traveller at the Naming Stone, the Bank folk at the cut faces and at a fire-well's lip, Moss Hythe's cutters on the verge where they pass, the Doleman's people by their boat; one the house or the inn holds is not stood again (Gil Rudd and Ottor were standing twice); in the winter nobody stands who comes only in summer (the drovers, Garth Collier and Tam). **The creature numbers checked** line by line against two web copies of the SRD 5.1 (Armour Class, hit points, hit dice, speed, abilities, challenge, every attack): three speeds were wrong and are corrected (the Priest 25 ft; the Black bear climbs 30 ft; the Crocodile swims 20 ft); the weapon and armour rows agree. **Not built, and why:** Brackenreach's plan cannot be laid at a walkable scale where the zone sheet stands it (the zone sheet puts the Salt Trace's mouth 78 m from the Causeway's end, inside where the town would stand, and the plan sends the Salt Trace north where the sheet sends it south-east): it needs the owner's word on which to move. Low Harrow's second sheet draws the dry ways, the stake-heads and the Cold Passing north of the Causeway; the zone sheet puts them south: the same. The Burning Bank is a world below ground two kilometres across, entered by a fire-well: its own sitting. The Roll Stone, the Spent Beacon and the Eel Weir already stand by their use lines, which draw what their small plans draw. Every shape, height and placement here is new and by rule. Checks: all 16 routes walk end to end; W0 to W3 play through; the Lantern walked; the Causeway page loads with its book; `play_fight.js 300 file`: 296; `check_lore` exits 0; both lands walked (the drove to the bell post through the alley and the gates; the track to the hut, the stack and the banks). Next: the Burning Bank below ground, then M2 (Z2, the Bell Road).
- **Sixty-first sitting (M1 part seven): the Burning Bank, below the ground.** `tools/gen_region.js` now writes *deeps*: a plan that lies under the ground, laid in metres from the shaft it draws, under its place's fire-well (`data/regions/z3.json` `deeps`). `region.js` builds it (`buildBank`). At z3-49's fire-well, Q goes down the cutters' ladder and E at its foot comes back up. Below, the country above is put away and only the deep, the party and Edda's lamp are drawn. **The Ash Halls:** soft grey ash that keeps every footprint, grey light let down through the root-mat, the fire-well's sides going up into the dark with the ladder in them. **The Warm Rows:** rooms cut into the cooled peat wall at the fire's edge, reed hung in every doorway, a cooking hole glowing in each floor, and the Bank folk and Ada Wellock among them (nine figures stand for about thirty). **The Black Wood:** bog-oak trunks, black, floor to roof. **The Sleepers:** brown as leather, hands folded, laid in the peat walls; one holds a small bronze bell. **The Red Seam:** the live face glowing and pulsing slowly as air reaches it, the floor cracked with fire, vents smoking. **The Steam Hollows:** hot black pools off the way, steam over them, grey light from a hole of sky. **The Trackway:** split oak laid on the old bog, going down and east. **The Bell Pool:** a round chamber where the planks run down into black water and go on under it, darker, and are lost. Nothing past what the plan draws is drawn, and the Trackway is given no end. Walls between the camera and the party drop to the sill. New and by rule: the scale (1.5 m to the plan's unit, where it draws 10), the depth (30 m), the floor falling 4.5 m from the halls to the pool, wall heights, where the pools lie, which Sleeper holds the bell, the fires lit, where the Bank folk sit; the Ash Halls' west end closed by the peat where the plan draws no wall. Not drawn: the ash-rats and the winter ork pack the Ash Halls' sheet names (neither kind is drawn yet); no heat or scalding as a rule. **M2 begun, the frame only:** `gen_region.js` now builds only the buildings, sites, lands and deeps of the zone it is run for, so `node tools/gen_region.js z2` writes `data/regions/z2.json` (80 places, 16 routes, 3,050 m of road and 7,023 m of track) and `region.html#z2` loads it. All 16 of Z2's routes walk end to end. It is still dressed as the fen: its own ground, buildings, people and story are M2's work. Checks: the Bank walked from the ladder's foot to the Bell Pool along the plan's way, and up the ladder again; all 16 Z3 routes walk end to end; W0 to W3 play through; the Lantern walked; the Causeway page loads with its book; `play_fight.js 300 file`: 296; `check_lore` exits 0. Next: M2, Z2 the Bell Road, built to the standard.
