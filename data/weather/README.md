# Weather

`fen.json` holds the six weathers of the fen. The weathers, the order they follow, every number in the table and every banner are the lore's (`lore/the-smothering.md`, `lore/bestiary.md`). What this game adds is marked `new` in the file and waits on a ruling: how long a spell lasts, the cue before a change, haze for sight, and what weather does to talk and call-outs.

| Weather | Sight (m) | Hearing | Torch | Footing | Spore clouds |
| --- | --- | --- | --- | --- | --- |
| Ashfall | 24 | x1.0 | x1.0 | 100% | x1.0 |
| Miasma fog | 7 | x0.7 | x1.0 | 100% | x1.3 |
| Sleet | 14 | x0.85 | x1.8 | 85% | x0.6 |
| Hoarfrost | 32 | x1.25 | x1.2 | 80% | x0.9 |
| Cinder-squall | 9 | x0.6 | x1.4 | 95% | x0.4 |
| Dead Calm | 40 | x1.6 | x0.8 | 100% | x1.6 |

The engine is `game/js/weather.js`. The five weathers of the wider Round (sea-fret, the pack, red noon, Brand-wind, still heat) are not built.

## How the weather comes and goes (O56, sitting 129)

The owner's word (O56): "Do not put it on a cycle thats predictable and on a revolving door of weather. Use the lore and randomize
it however you see fit. Some ends quick, some last awhile and some last for days."

`system.json` holds how the weather changes. `tools/gen_weather.js` writes it, setting the lore's lines (found by search) beside each
rule. Every weight, length and spoken line is **new**.

- **What follows what.** The lore's rhyme ("Fog follows ash, sleet follows fog, frost follows sleet...") is "a rule of thumb, not
  a calendar". So the rhyme's next weather is the likeliest, the ordinary ash comes next most often, and any other weather can come. A
  weather never follows itself.
- **How long a spell holds.** The lore: "a weather holds for hours or days". A spell is one of four lengths, each weather with its
  own odds:
  - quick: under 1.5 hours;
  - a while: 2 to 8 hours;
  - long: 10 to 24 hours;
  - days: 30 to 72 hours.

  The clock runs an hour a minute while walking, so a spell of days is an hour of play or more. Squalls are mostly short. The Calm
  and the Hoarfrost are likeliest to hold for days.
- **Where and when.** The fog "rises off the marsh", so the uplands see less of it. The highland edge sees more frost and more of
  the Calm (quarry folk's "stone weather"). The winter leans to frost and sleet, the thaw to fog.
- **The cue.** Before each change, the cue line is shown and the coming weather shows a little, a quarter strength, as it nears.
  The lore gives four of the cues:
  - a green-grey layer to the knee before fog;
  - the ash stopping before frost;
  - ash tasting of iron and the bank breathing before a squall;
  - ash falling straight down before the Calm.

  Two are new: the flakes thickening before ash, and a raw, wet wind before sleet.
- **Who says what.**
  - The party speaks when a weather sets in, using the lore's folk names: grey weather, the sift, the green, fen-breath, the
    grease, the torch-drowner, the glass, the ringing, moon-frost, the red wind, underburn weather.
  - Before a squall they speak at the cue, because nothing is heard once it is on.
  - Before the Calm they make signs, because nobody speaks in it.
  - The nearest person within about 22 m answers in a line of their own.
  - Every line is new.
- **Who is abroad.** The bestiary's table, "Weather and the bestiary", decides which hunters stand in the country:
  - Greymaw in ashfall, fog and frost;
  - goblins in ashfall;
  - the peat-boar in the squall.

  After each change, the table's own words for who comes out and who goes to ground are shown.
- **The story's weather.** A beat whose book gives its weather takes it as the beat begins: W7 in a cinder-squall, W20 in a Dead
  Calm. Staged chapters that set their own weather keep doing so.
- **Drying by the ground.** After the wet stops, each ground dries at its own pace, faster in wind and slower in frost:
  - stone, walls, roofs, boards and the paved road dry in about 2 minutes;
  - turf, wood and cloth, and the road's ruts, in about 5;
  - peat, the tracks' mud, reed litter and hollows in about 15.
- **Saved.** The weather and how long it has left are kept in the browser between visits.
- **For the checks and for stills,** a weather given in the address (`?wx=sleet`) holds and does not change.
- `?oldwx` keeps the old cycle, with none of sitting 119's marks.
