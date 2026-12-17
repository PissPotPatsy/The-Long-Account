# Towns (sitting 128)

`brackenreach.json` is what the game draws of Brackenreach (z3-45), quarter by quarter. It is written by `tools/gen_town.js` and
drawn by `game/js/brackenreach.js`.

- The words under `atlas`, `fabric` and each quarter's `sheet` are the lore's and the sheets' own: `lore/blackfen-roads-and-towns.md`,
  the floor plan's fabric (`design/floor-plans`) and `data/areas/z3-rooms.json` (brackenreach-1 to 9).
- Every number and every look under `draw` is **new and unruled**.

## What is drawn

The town is laid whole at its plan's own scale, about 900 m from end to end (the atlas: about half a mile). `tools/gen_region.js`
does the laying, which was begun on branch `v-r6`.

| Quarter | Drawn |
|---|---|
| The Causeway's end | the old toll post, empty: a stone hut with its door gone, the bar swung up and chained; a blank board on two posts |
| The Upper Row | 51 houses of three storeys, black timber and brown brick, on a ridge above the river. The ground floors are barricaded with planking, doors and cart wheels. 30 ladders reach the first-floor doors, and 22 roofs smoke |
| The livestock square | 11 empty pens with their gates open; the market cross (a squat shaft on three steps, its head cut with the old measures); the locked well under a chained board lid |
| The Lower Market | 20 roofless stone stores standing in the fen's water, their tops ragged, with planks laid store to store and the boat that is always bailed |
| The tannery quarter | 20 pits; the drying loft, brick below and open slats above; 3 chimneys, 14 m tall, seen from the Causeway |
| The wheelwright's yard | a big open shed, its roof broken and sagging and propped at one end; 5 stacks of seasoned timber |
| The bridge | 5 stone piers with cutwaters, the deck stripped (the atlas), and one rope sagging pier to pier |
| The Far Bank | a smithy and a cooperage open on the water; the ropewalk's long shed, 280 m and intact, dark at its door, with Greymaw tracks |
| The weir | dressed blocks across the stream, broken through in the middle, the water white through the gap |

## The ground

- The town's ground is its own (`townFloor` in `brackenreach.js`):
  - the terrace;
  - a ridge 2.6 m up under the Row and its street;
  - the square 1 m up;
  - the Lower Market's floors 0.7 m under the fen's water, so it can be waded as by plank and boat;
  - the river and the stream about 2 m deep, so they cannot be crossed on foot.
- It is let out to the terrace within 45 m of the land's edge.
- The river runs west into the fen and the stream south into the river. Both directions are new.

`?oldtown` leaves the town undrawn.

## Not done

See `docs/SHORTFALLS.md`, items 1 to 3.
