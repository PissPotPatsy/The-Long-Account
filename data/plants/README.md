# Plants (V6, sitting 123)

Everything here is **new and unruled** unless a line quotes the lore. Nothing in this folder is canon until sleeves rules on it.

## The files

- `lore.json` — what the lore itself says grows in the three countries: 29 named plants, each with the file, line and words it stands on, and the lore's lines on what grew back after the Smothering. A plant the lore never names is not here (bracken was dropped for that reason). Written by `tools/gen_plants.js`.
- `catalogue.json` — 325 kinds (Z3 125, Z2 116, Z1 84), built by rule from the lore's plants: each base plant in each country, then its turns (ash-laden, dying, young, old, dead, frost-bitten, trampled). Each kind has a form, a height range, colours, the wetness and slope it grows on and how thick it grows. 12 stands (rings, thickets, brakes and the like) say which kinds grow together. Every kind and stand is marked new. Written by `tools/gen_plants.js`.

## How the game draws them (`game/js/plants.js`)

- **Ground cover:** a jittered 4.4 m grid over each country, in patches, in clumps of 3 to 8 (a big form now and then, alone). Each spot takes a kind whose wetness and slope fit the ground there.
- **Stands:** wherever a point on a 20 m grid lies more than 69 m (about 30 s' walk) from a place or another stand, a stand is set that fits the ground. This is the plan's rule against empty stretches.
- **The carpet:** within 42 m of the eye, small growth is scattered afresh on a 1.1 m grid as the party walks, so the near ground is thick. Nothing close is drawn smaller than it would read (blades 0.5 m, tussocks 0.4 m).
- **Nothing grows** on roads and tracks and their verges, within 7 m of a place, on walls and solids, in the lands' yards or on a site's floor.
- `?oldplants` turns it all off.

## Measures (16 Dec 2026)

| | Z3 | Z2 | Z1 |
|---|---|---|---|
| Plants drawn | 433,775 | 709,340 | 382,246 |
| Stands set | 466 | 700 | 362 |
| Share of the country within 69 m of something, before | 0.229 | 0.209 | 0.251 |
| The same, after | 0.976 | 0.995 | 0.858 |
| Build time | 1.0 s | 1.9 s | 1.0 s |

Z1's share stays lower because its gaps fall on the lands' yards, the sites and the water, where nothing may grow.
