# Area books

Batch B of `docs/MASTER-PLAN.md`. One book for each of the 28 zones, as data with a readable page:
`data/books/<zone>.json` and `data/books/<zone>.md`. Read `docs/STORY-CONSTRAINTS.md` first.

Everything in a book is **new work, not yet ruled on**, except what it quotes from `lore/`. The owner alone rules on
canon.

## The two parts

The owner's ruling (2026-12-13): the game plays both stories, in order.

- **winter**: Part One, the winter of S.30. The party is Rafe, Merrick and Edda (Aud as a guest). The zone's part of
  the main road follows the novel's chapters set in that zone.
- **thaw**: Part Two, a week into the thaw of S.30. A new company, starting from the ledge. The zone as the Seal
  left it.

Every beat, quest, shop and line is tagged `winter`, `thaw` or `both`.

## What a book holds

| Key | What it is | Rules |
|---|---|---|
| `lore` | The zone in one page | Only from `lore/` and the area sheets. No new history. |
| `after_the_seal` | What is different in the thaw | Only what the novel fixes (see the constraints note) or what follows plainly from it. Each line says which. |
| `people` | Each person: look, wants, what they know, what they sell, where they stand | Only people in `lore/people/` or the accepted additions. A new person is allowed only as a marked proposal with a reason. |
| `road` | The zone's part of the main road, as numbered beats | Winter beats cite the novel's chapter and carry its party, encounter, tell, counter, cost and finds from the party sheet. Thaw beats are new and say so. |
| `choices` | Player choices with two sides | Each names what is lost either way. The novel's own choice is marked as the one the book took. |
| `quests` | Side quests, at least one for each named place | A giver, a need, steps tied to real places and finds on the area sheets (`z3-12`, `watchhouse-4`), an outcome, and a reward left as a pointer (`reward: C2`) until batch C makes the things. |
| `shops` | Who sells what, for what | Stock by kind, prices in the country's own money as the lore gives it. No price is invented where the lore gives none: it is left as `price: not set`. |
| `lines` | What each person says | Short. In the place's own speech. Never a speech over the dead. Beasts have no lines. |
| `cutscenes` | Numbered beats | What is seen and heard, in order. No camera talk. |

## Limits that never bend

Only humans are people. Magic is small, spoken and costs warmth. No prophecy and no chosen one. The three doors stay
shut. Nothing beyond the breach is drawn. Every fight costs something. Nothing copies another game or story.

## Checks

A book is built by `node tools/gen_book.js <zone>` from the hand-written `data/books/<zone>.src.json`, which writes
`<zone>.json` and the readable `<zone>.md`. The build fails if a person, road beat, choice, quest step, shop, line or
cutscene names a place or room id that is not in `data/areas/`, or a person who is not in `data/people.json`,
`data/bands.json` or `lore/people/README.md`, or if anything lacks its `winter`, `thaw` or `both` tag. It does not
check the wording of a find: that is checked by reading the area sheet.

## Done

| Zone | Book |
|---|---|
| Z3 the Watchhouse and the Causeway | done: 16 people, 20 road beats, 4 choices, 17 quests, 5 shops, 25 lines, 4 cutscenes |
| Z4 the Blackfen | done: 18 people, 6 road beats (1 winter, 5 thaw), 4 choices, 31 quests, 9 shops, 20 lines, 4 cutscenes |
| Z4b the Drowned Measures | done: 18 people, 4 road beats (all thaw: the novel does not come here), 4 choices, 21 quests, 5 shops, 19 lines, 4 cutscenes |
| Z2 the Bell Road | done: 37 people, 14 road beats (9 winter, 5 thaw), 5 choices, 33 quests, 10 shops, 18 lines, 4 cutscenes |
| Z1 the highland edge | done: 6 people, 9 road beats (2 winter, 7 thaw: the game's prologue on the ledge), 4 choices, 18 quests, 3 shops, 7 lines, 4 cutscenes |
| Z7 the Citadels | done: 12 people, 9 road beats (5 winter: chapters 24, 26 to 29; 4 thaw), 4 choices, 23 quests, 3 shops, 9 lines, 4 cutscenes |
| Z5 the Salt Trace and the Downs | done: 9 people, 5 road beats (1 winter: chapter 21; 4 thaw), 4 choices, 20 quests, 3 shops, 9 lines, 4 cutscenes |
| Z6 Wexhaven and the Burned Quay | done: 10 people, 6 road beats (all thaw: Act I), 4 choices, 16 quests, 3 shops, 7 lines, 4 cutscenes |
| Z8a Port Sable and the Sable Shore | done: 10 people, 5 road beats (all thaw), 3 choices, 15 quests, 4 shops, 6 lines, 4 cutscenes |
| Z8b Saint-Aumere and the Wendle | done: 9 people, 6 road beats (all thaw), 4 choices, 18 quests, 4 shops, 9 lines, 4 cutscenes |
| Z8c Sephar | done: 7 people, 6 road beats (all thaw), 4 choices, 18 quests, 3 shops, 8 lines, 4 cutscenes |
| Z8d Halsing and the White Deeps | done: 7 people, 8 road beats (all thaw), 5 choices, 16 quests, 3 shops, 9 lines, 4 cutscenes |
| Z8e Gannet Quay | done: 2 people, 4 road beats (all thaw), 3 choices, 7 quests, 3 shops, 4 lines, 4 cutscenes |
| Z8f Kestle Head | done: 2 people, 4 road beats (all thaw), 3 choices, 7 quests, 2 shops, 4 lines, 4 cutscenes |
| Z8g Corvane | done: 1 people, 3 road beats (all thaw), 2 choices, 6 quests, 3 shops, 2 lines, 4 cutscenes |
| Z8h Lisk | done: 1 people, 3 road beats (all thaw), 2 choices, 7 quests, 2 shops, 2 lines, 4 cutscenes |
| Z8i Marlstow | done: 1 people, 4 road beats (all thaw), 1 choices, 5 quests, 2 shops, 2 lines, 4 cutscenes |
| Z8j Saltinge | done: 1 people, 3 road beats (all thaw), 2 choices, 4 quests, 2 shops, 2 lines, 4 cutscenes |
| Z8k Brineholt | done: 2 people, 4 road beats (all thaw), 3 choices, 6 quests, 3 shops, 3 lines, 4 cutscenes |
| Z8l Seaverne | done: 1 people, 3 road beats (all thaw), 2 choices, 6 quests, 1 shops, 2 lines, 4 cutscenes |
| Z8m a Skerry and its try-works | done: 3 people, 4 road beats (all thaw), 3 choices, 5 quests, 3 shops, 5 lines, 4 cutscenes |
| Z8n the Sunk Stair | done: 0 people, 3 road beats (all thaw), 1 choices, 2 quests, 0 shops, 0 lines, 4 cutscenes |
| Z9 the Wrack Shore and Gull's Throat | done: 7 people, 5 road beats (all thaw), 4 choices, 12 quests, 3 shops, 5 lines, 4 cutscenes |
| Z12 the Marrow Passes | done: 5 people, 5 road beats (all thaw), 3 choices, 12 quests, 2 shops, 4 lines, 4 cutscenes |
| Z13 the Weald | done: 2 people, 5 road beats (all thaw), 3 choices, 13 quests, 2 shops, 2 lines, 4 cutscenes |
| Z14 the Hoar and the Bald Hills | done: 3 people, 5 road beats (all thaw), 3 choices, 11 quests, 2 shops, 2 lines, 4 cutscenes |
| Z10 the Hanging Tarns | done: 1 people, 5 road beats (all thaw), 3 choices, 5 quests, 1 shops, 1 lines, 2 cutscenes |
| Z11 the Kettle | done: 0 people, 5 road beats (all thaw), 2 choices, 4 quests, 0 shops, 0 lines, 2 cutscenes |
