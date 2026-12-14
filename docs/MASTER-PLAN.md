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

## Where everything lives

| Thing | Where |
|---|---|
| The new game's repo | `PissPotPatsy/The-Long-Account`: `lore/` (copied from the old repo's `docs/worldbuilding/`), `design/floor-plans/` (the page's files), `data/` (items, quests, dialogue, as JSON), `game/` (the game), `docs/` (this plan) |
| The old repo (lore's first home, the earlier browser game) | `PissPotPatsy/Ashen-Wilds`, private. Pull requests 1 and 2 merged 2026-12-13 |
| The floor plans | Artifact https://claude.ai/artifact/6LNbcr1u9eQXDyB38uRqnk: 257 plans, 290 sheets, 1,901 key entries |
| Status of the map pass | Project doc `claude/map-design-status.md` |
| Creatures, people | Project docs `claude/bestiary-additions*.md`, `claude/bestiary-reed-jaw.md`, `claude/people-additions.md` |
| The novel and story work | Another session. Project docs `claude/novel-plan.md`, `claude/held-the-gate-rpg-sheet.md` and `claude/novel-inventions-for-ruling.md` (the last two appeared on 2026-12-13 and have not been read here yet), and the old repo's `docs/`. **Read before writing any main-story beat** |

## What is done (2026-12-13)

- The map: 28 zones, 257 places with floor plans and detail, 910 zone places, 120 hunting grounds (page version
  1797213466-7c02: 257 plans, 290 sheets, 1,901 key entries). All accepted but the 16 newest hunting grounds, whose
  places are new.
- 94 kinds of creature with full entries (the reed-jaw included). All accepted.
- 14 hostile bands and 69 named people. All accepted. **On the map** (A1, 2026-12-13): 16 hunting grounds for the
  bands on 13 zone sheets, each zone sheet lists its bands and people, and 14 place pages name their keeper. The
  index `lore/people/README.md` has 246 entries (169, the 8 atlas people it lacked, the 69). As data:
  `data/people.json`, `data/bands.json`.
- Area sheets (A2): **67 of 67 places on the Z3 zone sheet** (`data/areas/z3.json`: 78 things to find, 113 things
  to use, 48 lines of what hunts) and **94 of 94 rooms in Z3's 13 plans** (`data/areas/z3-rooms.json`: 133 things
  to find, 172 to use). **79 of 79 places on the Z4 zone sheet** (`data/areas/z4.json`) and **83 of 83 rooms in
  Z4's 18 plans** (`data/areas/z4-rooms.json`). **57 of 57 places on the Z4b zone sheet** (`data/areas/z4b.json`) and **59 of 59 rooms
  in Z4b's 16 plans** (`data/areas/z4b-rooms.json`). **80 of 80 places on the Z2 zone sheet** (`data/areas/z2.json`) and **133 of 133 rooms
  in Z2's 27 plans** (`data/areas/z2-rooms.json`). **67 of 67 places on the Z1 zone sheet** (`data/areas/z1.json`) and **58 of 58 rooms
  in Z1's 16 plans** (`data/areas/z1-rooms.json`). **81 of 81 places on the Z7 zone sheet** (`data/areas/z7.json`) and **132 of 132 rooms in
  Z7's 25 plans** (`data/areas/z7-rooms.json`; the Vault edge has no sheets, by rule). **48 of 48 places on the Z5 zone sheet**
  (`data/areas/z5.json`) and **66 of 66 rooms in Z5's 14 plans** (`data/areas/z5-rooms.json`). **50 of 50 places on the Z6 zone sheet**
  (`data/areas/z6.json`) and **44 of 44 rooms in Z6's 10 plans** (`data/areas/z6-rooms.json`). **43 of 43 places on the Z8a zone sheet**
  (`data/areas/z8a.json`) and **40 of 40 rooms in Z8a's 10 plans** (`data/areas/z8a-rooms.json`). **33 of 33 places on the Z8b zone sheet**
  (`data/areas/z8b.json`) and **34 of 34 rooms in Z8b's 10 plans** (`data/areas/z8b-rooms.json`). **37 of 37 places on the Z8c zone sheet**
  (`data/areas/z8c.json`) and **31 of 31 rooms in Z8c's 10 plans** (`data/areas/z8c-rooms.json`). **32 of 32 places on the Z8d zone sheet**
  (`data/areas/z8d.json`) and **34 of 34 rooms in Z8d's 10 plans** (`data/areas/z8d-rooms.json`). **Z8e to Z8i: 45 of 45 places and 25 of 25 rooms in
  5 plans** (`data/areas/z8e.json` to `z8i.json` and their `-rooms` files). **Z8j to Z8n: 39 of 39 places and 20 of 20 rooms
  in 4 plans.** New, not ruled on. The Round is complete.
  **Z9: 36 of 36 places and 27 of 27 rooms in 7 plans.**
  **Z12: 39 of 39 places and 25 of 25 rooms in 8 plans.**
  **Z13: 34 of 34 places and 27 of 27 rooms in 8 plans.**
  **Z14, Z10 and Z11: 43 of 43 places and 32 of 32 rooms in 9 plans.** Eight plans
  missed earlier were added at the same sitting (25 rooms: three Z3 sites, the lost towns' index, the Nailhouse, the
  King's Measures' index, the Long Marrow's index, the Slate Sea).
  **A2 is complete: 910 of 910 zone places and 989 rooms in 228 of 229 plans** (the 229th is `vault-edge`, which has
  no sheets by rule). 910 + 989 + its 2 entries = the page's 1,901 key entries.
- Five pictures of the look.

## The work, in order

**A. Finish the map's detail.**
- A1. **Done 2026-12-13.** The 14 bands and 69 people are on the zone sheets and the places' pages, and indexed
  with the 8 atlas people the index lacked.
- A2. An **area sheet** for each of the 257 places, as data: light, sound and smell; things that can be used
  (doors, levers, bells, hearths, thresholds); what can be found and how hard it is to find; who stands where at
  each time of day; what hunts and when. One zone per batch, in the order of the road below. Each zone is two
  batches: the places on its zone sheet, then the numbered rooms of its own plans (`data/areas/<zone>-rooms`).
  The format is in `data/areas/README.md`. **Z3, Z4, Z4b, Z2, Z1, Z7, Z5, Z6 and Z8a to Z8d done (zone sheets and rooms). **A2 is complete (2026-12-13): all 28 zones, zone sheets and rooms.**

**B. An area book for each of the 28 zones**: its lore in one page; its characters; its part of the main road; side
quests (at least one for each named place); shops with stock and prices; every person's lines; cutscenes as numbered
beats. Order of the road: Z3 the Watchhouse and the Causeway, Z4 the Blackfen, Z4b the Measures, Z2 the Bell Road,
Z1 the highland edge, Z7 the Citadels, Z5 the Downs, Z6 Wexhaven, then the Round (Z8a to Z8n), Z9, Z12, Z13, Z14,
Z10, Z11.

**C. Things.**
- C1. A catalogue built by rule from the world's own materials and makers (slag-iron, Black Seam iron, bell-bronze,
  peat-oak, lime, salt, felted wool, eelskin, sealskin, hide) on the open rules' weapon and armour tables:
  weapons, armour, shields, clothes for every part of the body, rings and neckwear, tools, lights. Aim: 1,500 or
  more, every one with a name, a look, a weight, a price in the right country's money and its rule.
- C2. Named things, written by hand: 150 or more, each tied to a place or a person.
- C3. Food, drink, physic, and what can be made from what (recipes), drawn from the bestiary's own lines (black
  honey, tar-toad milk, smoked edge-goose, candle-petrel).
- C4. The crafts, as the game's "spells".

**D. Rules.** D1 classes and backgrounds. D2 a stat block for each of the 94 kinds and the 14 bands. D3 joint acts.
D4 rest, cold, light and dread.

**E. Story.** Read what the other session has. Then the game's main road from the thaw of S.30, act by act, tied to
the area books. Nothing here may contradict the novel *Held the Gate*.

**F. The game.** F1 one scene in the new look (the Old Causeway) with a party that walks. F2 one fight on the field
under the rules. F3 data loaders for C and B. Then area by area.

**G. Pictures and art.** G1 the remaining 91 creature pictures, when a generator is available. G2 try Blender
headless for sprite baking. G3 the Forge loop for creature models, one at a time.

## Each sitting

1. Read this page and the last sitting's note at its foot.
2. Take the next unfinished batch. Check the lore before writing. Write it as data in the repo, with a readable page.
3. Run the checks: names against the lore, JSON loads, counts, the page check if the floor plans changed.
4. Commit to a branch in `The-Long-Account`, open a pull request, merge it (the owner has said to keep going).
5. Update the counts here and write one line under "Sittings".

## Waiting on the owner

- Make `PissPotPatsy/The-Long-Account` public (the owner, 2026-12-13: "I will make the repo public later").
- Picture-making: the Canva credits are spent. The Hugging Face connector from Claude's directory runs with its
  Spaces tools off ("gradio=none"); the owner has been told how to add it as a custom connector
  (`https://huggingface.co/mcp?login`) and add an image Space at huggingface.co/settings/mcp.
- The other session's story work now shows in the project docs (`claude/held-the-gate-rpg-sheet.md`,
  `claude/novel-inventions-for-ruling.md`). Say if there is more elsewhere.
- The old repo's published page and `playtest` tag (see the status note).

## Sittings

- 2026-12-13: plan written; new repo created (private) and seeded with the lore and the floor plans.
- 2026-12-13, second sitting: A1 done (people on the map and in the index). Next: A2 for Z3.
- 2026-12-13, third sitting: A2 for Z3's zone sheet done (67 sheets). Next: A2 for the rooms of Z3's plans, then Z4.
- 2026-12-13, fourth sitting: A2 for the 94 rooms of Z3's 13 plans done. Next: A2 for Z4's zone sheet, then its rooms.
- 2026-12-13, fifth sitting: A2 for Z4's zone sheet done (79 sheets). Next: the rooms of Z4's plans, then Z4b.
- 2026-12-13, sixth sitting: A2 for the 83 rooms of Z4's 18 plans done. Next: Z4b's zone sheet, then its rooms.
- 2026-12-13, seventh sitting: A2 for Z4b's zone sheet done (57 sheets). Next: the rooms of Z4b's plans, then Z2.
- 2026-12-13, eighth sitting: A2 for the 59 rooms of Z4b's 16 plans done. Next: Z2's zone sheet, then its rooms.
- 2026-12-13, ninth sitting: A2 for Z2's zone sheet done (80 sheets). Next: the rooms of Z2's plans (a large set: split in two if over 90), then Z1.
- 2026-12-13, tenth sitting: A2 for 88 rooms in 21 of Z2's plans done. Next: Z2's six large plans (same src file), then Z1.
- 2026-12-13, eleventh sitting: A2 for the 45 rooms of Z2's six large plans done (Z2 complete). Next: Z1's zone sheet.
- 2026-12-13, twelfth sitting: A2 for Z1's zone sheet done (67 sheets). Next: the rooms of Z1's plans, then Z7.
- 2026-12-13, thirteenth sitting: A2 for the 58 rooms of Z1's 16 plans done. Next: Z7's zone sheet (two batches if large).
- 2026-12-13, fourteenth sitting: A2 for Z7's zone sheet done (81 sheets). Next: Z7's rooms in two batches (the Citadels and the Deep, then the wilds and small sites), then Z5.
- 2026-12-13, fifteenth sitting: A2 for 69 rooms of the four Citadels and the Deep done. Next: Z7's wilds and small sites (same src file), then Z5.
- 2026-12-13, sixteenth sitting: A2 for the other 63 rooms of Z7 done (Z7 complete: 132 rooms in 25 plans). Next: Z5's zone sheet.
- 2026-12-13, seventeenth sitting: A2 for Z5's zone sheet done (48 sheets). The owner on the old kinds' looks: "yes the look is good" (the goblin, ork, ogre and troll stand as they are). Next: Z5's rooms, then Z6.
- 2026-12-13, eighteenth sitting: A2 for the 66 rooms of Z5's 14 plans done. Noticed: the Kings' Barrows show eight name-stones standing and one barrow without, while Whitlow's east wall holds four barrow-stones; left as written, for the owner. Next: Z6's zone sheet.
- 2026-12-13, nineteenth sitting: A2 for Z6 done, zone sheet (50) and rooms (44 in 10 plans) in one pull request. Next: the Round, Z8a first.
- 2026-12-13, twentieth sitting: A2 for Z8a done, zone sheet (43) and rooms (40 in 10 plans). Next: Z8b.
- 2026-12-13, twentieth sitting, continued: A2 for Z8b done, zone sheet (33) and rooms (34 in 10 plans). Next: Z8c.
- 2026-12-13, twenty-first sitting: A2 for Z8c done, zone sheet (37) and rooms (31 in 10 plans). Next: Z8d.
- 2026-12-13, twenty-first sitting, continued: A2 for Z8d done, zone sheet (32) and rooms (34 in 10 plans). Next: Z8e to Z8n.
- 2026-12-13, twenty-second sitting: A2 for Z8e to Z8i done (five ports: 45 places, 25 rooms). Next: Z8j to Z8n.
- 2026-12-13, twenty-second sitting, continued: A2 for Z8j to Z8n done (39 places, 20 rooms). The Round is complete. Next: Z9.
- 2026-12-13, twenty-third sitting: A2 for Z9 done (36 places, 27 rooms in 7 plans). The Oil-men stand at Z9's coves, not on the Skerry sheet. Next: Z12.
- 2026-12-13, twenty-third sitting, continued: A2 for Z12 done (39 places, 25 rooms in 8 plans). Next: Z13.
- 2026-12-13, twenty-third sitting, continued: A2 for Z13 done (34 places, 27 rooms in 8 plans). Next: Z14.
- 2026-12-13, twenty-fourth sitting: A2 for Z14, Z10 and Z11 done, and eight plans missed earlier given their sheets. **A2 is complete: 910 zone places, 989 rooms.** Next: batch B, the area books, starting with reading `claude/novel-plan.md` and the four unread story docs, then the Z3 book.
