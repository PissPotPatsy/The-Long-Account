# Rules (batch D)

All of this is new work, approved by the owner (O39), standing on the open rules (SRD 5.1, see `NOTICE.md`). The world's own
names, kinds, walks and drills are the lore's and the novel's.

| File | What | Built by | Count |
|---|---|---|---|
| `walks.json`, `walks.md` | D1. Five ways of fighting (each an open-rules class with its spells taken out), and the lore's sixteen walks, each with its knack, flaw, kit and working. Levels 1 to 5. | `tools/gen_rules.js` | 5 and 16 |
| `kinds.json`, `kinds.md`, from `kinds.src.txt` | D2. A rules block for every kind in the bestiary and every band. | `tools/gen_kinds.js` | 91 kinds (46 that fight), 14 bands |
| `joint-acts.json`, `joint-acts.md` | D3. The novel's twelve named drills as joint acts. | `tools/gen_rules.js` | 12 |
| `the-cold-and-the-dark.json`, `.md` | D4. Rest, cold, breath, light, noise and dread. | `tools/gen_rules.js` | |
| `guests.json`, `guests.md` | Guests who fight beside the party once, not ordered (Lew Ashby so far). New, not ruled on. | by hand | 1 |
| `the-chalk-cut.json`, `.md` | The winter's beat W10 (Lime) at the Split Kiln: bare feet, stones, the lime sump, the troll's catch, the book's cost, the yellow dog. New, not ruled on. | by hand (sitting 73) | 1 beat |
| `the-service-passage.json`, `.md` | The winter's beat W11 (The Last Gardens) in Halwen's service passage: Rafe alone in the dark, the choice the book asks for, the boy stabbed whichever way it is met (O47), Bren Tal at the Gardens' gate. New, not ruled on, beyond the book and O43 and O47. | by hand (sitting 93) | 1 beat |
| `tree.json`, `.md` | K, the tree of skills (O46): for the drilled and the strong-backed, levels 1 to 20, what the SRD 5.1 gives at each level and one choice at each (ability gains and the feat Grappler where the SRD gives them, fighting styles, each one's own gain at 4, and this world's own talents and chains); the chains as joint acts on the field. New, waiting on the owner. | `tools/gen_tree.js` (sitting 95) | 169 nodes, 2 walks |
| `gear.json`, `.md` | G1, gear worn and wielded (O45, O46, O47): the six slots, carrying (Strength x 15 lb), what the three carry through the winter by the story's own finds and spends, the weight of a blow (wind-up, strike, stop, recoil and stagger from each weapon's weight), a heavy swung weapon's push, and the pipe rule. Read with `data/things/catalogue.json` by `game/js/gear.js`. New, waiting on the owner. |
| `the-culvert.json`, `.md` | The winter's beat W12 (The culvert) under Halwen House: the pipe, Floor and Roof as a joint act of two, the book's cost; passing over a beat not staged yet. New, not ruled on. | by hand (sitting 74) | 1 beat |
| `the-third-arch.json`, `.md` | The winter's beat W15 (The third arch) in the Roofed Mile: lime that holds, lamp oil and fire, driven off not killed, the lamp gone; why W13 and W14 are passed over. New, not ruled on. | by hand (sitting 75) | 1 beat |
| `the-north-road.json`, `.md` | The winter's beat W22 (The north road goes quiet): a scene with no party at the Bell-Tender's House; Old Edrin and his runner drawn; why W23 waits. New, not ruled on. | by hand (sitting 76) | 1 beat |

## What these decide (for the owner to rule on)

- **Classes.** The lore says "there are no classes"; the owner asked for the open rules. So a person is a **walk** (the lore's background: a knack, a flaw, a kit) standing on one of five **ways of fighting**: Drilled (Fighter), Quick (Rogue), Strong-backed (Barbarian), Road-wise (Ranger without spells), Steadying (Bard without spells). No way has a spell. A walk starts with at most the workings the lore gives it.
- **The count of kinds.** The plan said 94. The bestiary's own tally is 93. This batch writes 91 blocks: every kind the lore gives, less the two that repeat (the ork pack and the walking bloom of the wider world are the fen's own), and **what the orks fled has no block**, by design.
- **Footings.** Each kind names one open-rules creature for its numbers only. It keeps the bestiary's look, ways and counter. Two changes matter: the Blind Quarry-Troll does not knit its wounds, and the Unnamed's touch takes a hit die (warmth), not Strength.
- **Checked.** The creature numbers were checked line by line in sitting 60 (2026-12-14) against two web copies of the SRD 5.1 (Armour Class, hit points, hit dice, speed, the six abilities, challenge, every attack's bonus and damage); three speeds were wrong and are corrected (the Priest 25 ft; the Black bear climbs 30 ft; the Crocodile swims 20 ft). The 37 weapon and 13 armour rows of the catalogue were checked again the same way and agree.
- **Cold** is the open rules' extreme cold, graded 0 to 4 against a cover of 0 to 3 from garments.
- **Ash-lung** has five stages and never gets better.
- **A wound that stays** lowers the hit point maximum by the person's level until a long rest with a healer's roll.
- **Balance is untried.** Nothing here has been played beyond the Causeway test fight.
