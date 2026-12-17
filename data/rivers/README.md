# Rivers (sitting 127)

Everything here is **new and unruled**, except the words `lore.json` quotes from the lore. Nothing in this folder is canon
until sleeves rules on it.

## The files

- `catalogue.json`: the relief's rivers in the hill countries (Z2, Z1) and every place a way crosses one. For each crossing
  it gives what the game draws there, or why it draws nothing. Written by `tools/gen_rivers.js`.
- `lore.json`: what the lore says about fords, bridges and the Bent Span, found by search. Neither Z2 nor Z1 names a ford,
  bridge, culvert or span at any of these crossings. The only named span is the Bent Span (atlas), and its own plan draws it.

## The rivers

The lines are the relief's (`data/relief/`, sitting 101, new). The game cuts each one a channel and lays running water in it.

| River | Country | Width | Depth |
|---|---|---|---|
| the valley water | Z2 | 10 m | 1.6 m |
| the warm gorge | Z2 | 8 m | 2 m |
| the dam's water | Z2 | 6 m | 1.2 m |
| the warm beck | Z1 | 4 m | 1 m |
| the fold beck | Z1 | 5 m | 1.2 m |

- **The level** falls with the land from the river's head and never rises. Where the relief's line climbs under its own
  water, the level comes up 2 cm a pace, so no bank stands more than about 3.5 m over the water.
- **The banks** rise about one in two, and over their last 6 m they are let out into the land.
- **Kept as it stands** (no channel and no water):
  - inside a land's own plan and 30 m round it;
  - 90 m round the Bent Span's gorge and the Hollowmere dam's valley;
  - beside the Roofed Mile;
  - 35 m round a hunting ground, a threshold, an atlas place or a great complex (a fight's ground);
  - 14 m round a wayside or a place.

  The channel is let in over the next 16 to 20 m. Where the ground is kept, the beck sinks and comes up again beyond.
- **The ways keep their own height** over the water everywhere except at a ford. So every walk is as it was.

## The crossings

17 crossings in all; 3 are drawn and 14 are kept as they stand.

| Crossing | Way | Drawn |
|---|---|---|
| the valley water, 614,884 | Z2 track r9 | a ford |
| the valley water, 573,1965 | Z2 track r6 | a ford |
| the warm beck, 530,600 | Z1 track r4 | a ford |

**What a ford looks like:** the track goes down through the water over a broad, shallow crossing, about a hand's depth under it. Five
stepping stones lie beside the track for a dry foot, and four stakes mark it, leaning. The stakes take their look from
the lore's own stake-marked ford, in Z4.

**The road's crossings:** no road crossing is drawn. All three lie within the Bent Span's 90 m or 21 m from the Last
Coach. The bridge's form (one low stone arch, parapets the road's width) is ready in `game/js/rivers.js` for a crossing
the owner wants drawn.

## Questions for the owner

- Should any of the crossings kept as they stand (the Last Coach's, the Greymaw spillway's, the Quarry-troll ground's)
  get its ford or bridge?
- Should a beck be allowed through a place's ground?
