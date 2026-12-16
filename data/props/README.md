# Props (V9, sitting 126)

Everything here is **new and unruled**, except the words `lore.json` quotes from the sheets and the lore. Nothing in this
folder is canon until sleeves rules on it.

## The files

- `lore.json`: what calls for each prop.
  - The zone sheets' own words (use and finds) that name a thing no earlier prop rule draws. A place with a plan of its own is
    left to that plan's builder.
  - The lore's lines on who uses each country's roads: the fen's peat-cutters, the Bell Road's carriers and lime trade, the
    upper road's hewers and miners.
  - The materials each country's makers work in, from `data/things/catalogue.json`.
  - Written by `tools/gen_props.js`.
- `catalogue.json`: what the game draws and where. All new.

## What is drawn

| | Z3, the fen | Z2, the Bell Road | Z1, the highland edge |
|---|---|---|---|
| Named by a place's sheet | 5 | 10 | 10 |
| By the roads, every 80 to 140 m | 62 | 81 | 59 |
| In the yards of houses that keep a fire | 11 | 71 | 23 |
| In all | 78 | 162 | 92 |

- **What a sheet names:** lanterns, salt, lime, rope, pots, planks, tools, boxes, baskets, wool and felt, a table, a wheel, bones.
  For example, the lantern peg, a load of lamp oil still aboard, the felt left for whoever needs it, and a coil of rope.
- **The roads:**
  - In the fen: a peat sledge's spilled load, dropped baskets, a staked withy marking soft ground, a rotted eel trap, rope.
  - On the Bell Road: the carriers' lime sacks (one split), a handcart left tipped forward on its shafts, a dropped barrel, a pack saddle
    thrown down, a stake with a rag tied on.
  - On the upper road: a dropped pick, rope, a broken lantern, three stones set as a waymark, a slag-iron bar fallen from a
    load.
- **The yards:** barrels, sacks (peat in the fen, lime on the Bell Road, salt on the highland edge), crates, benches, bales of
  felt and wool, hides on a frame, baskets, pots, lanterns and tools.
- **Materials:** each is coloured by its own country's makers' stuff. The fen uses bog-pine and peat-boar hide. The Bell Road
  uses belfry oak, bell-bronze and slabfleece felt. The highland edge uses pit-prop oak and slag-iron.

`?oldprops` turns it all off.

## Not done

Rooms are not touched: their furnishing was done from their sheets in sittings 108 to 112. Props are not yet things to pick
up or search; that waits for G2 (gear found, earned and bought).
