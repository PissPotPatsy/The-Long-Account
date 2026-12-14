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
