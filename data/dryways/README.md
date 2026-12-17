# The dry ways (sitting 131)

`dry-ways.json` is what the game draws of Low Harrow's dry ways in Z3. It is written by `tools/gen_dryways.js` and drawn by
`game/js/dryways.js`. The drowned town itself (the plan's sheet 1) is Z4's and is not drawn here.

- The words under `lore` and each `why` are the atlas's and the sheets' own: `lore/atlas/2-the-blackfen.md`, `lore/atlas/10-zones.md`
  and `data/areas/z3.json`, `z3-rooms.json` (low-harrow-d1 to d5). The tool stops if any quoted line is not found word for word.
- Every number under `draw`, and every placing of a stake, a ring, a bank or the Cold Passing's fire, is **new**.
- O41: "Low Harrow's dry ways lie south of the Causeway, as the zone sheet has them". The two ways are the zone sheet's own routes,
  matched to the atlas's rows by their points: r10, the dry ways (690,705 to 690,1152), and r11, Edda's way (450,780 to 690,705).

## What is drawn

| Thing | Drawn |
|---|---|
| The line | A hand's depth under the water (3 cm), walked at a walk, single file; a pace either side it falls to deep water (about 1 m). No worn track is drawn: "The dry ways look like nothing at all: reed, and water, and here and there the grey head of a stake." |
| Either side | Reed shelves and pools out to 10 to 56 m from the line, the edge wandering; reed in clumps on the shelves |
| The stakes | 74, every 8 to 14 m, either side of the line by turns, their heads a hand above the water, each notched 1 to 4 times ("how deep, which way, how old"); on the old ways most black and furred, Edda's all grey; the water marked round each |
| The junction (z3-27) | A ring of 9 stakes round the few paces that hold, just above the water |
| Edda's stake (z3-53) | Its own ground, just above the water (its stake as before) |
| The wade-oxen's bank (z3-66) | Kept as a firm bank where it falls on the wet |
| The Cold Passing (z3-25) | On the Causeway as before; now Edda's fire of nine winters, cold, in its ring of stones, and the yoke lying where the oxen were left yoked |

Where a road, another track or another place stands, the ground is kept as it was, so the line comes back up onto the Causeway at
the Cold Passing ("where they come back up onto the Causeway") and the Drowned Graves stand as before. The door frames at z3-23,
z3-25, z3-26, z3-27 and z3-28 are gone; dryways.js draws them.

## Not done

- Low water: the sheets say Edda's line shows "only at low water". The fen has no tide in the game yet, so the line always shows.
- Fog that loses the line, and the stake-hand on the roster the atlas asks for: the line can be walked by anyone for now.
- The harrow eels in the deep either side are not drawn as hunters.

`?olddry` leaves the ways drawn as tracks on dry ground, as before.
