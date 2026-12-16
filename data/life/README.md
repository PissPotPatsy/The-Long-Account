# Small life and the signs of people (V7, sitting 124)

Everything here is **new and unruled**, except the kinds of creature themselves and the ground the lore gives each of them,
which `lore.json` quotes line by line. Nothing in this folder is canon until sleeves rules on it.

## The files

- `lore.json` — for each of the 15 kinds drawn: its bestiary entry (file and line), the entry's own lines on its look,
  measures, ground and sleep, the countries it is drawn in, and which zone sheets name it. Also the signs of people the
  sheets name (smoke, washing, dung, prints, tools, carts, cairns, graves, tracks), each with the sheet's words. Written by
  `tools/gen_life.js`.
- `catalogue.json` — how each kind is drawn (form, size, colour, how many, where, at what hour), the signs drawn by the
  houses that keep a fire, and the sights set between the places in each country. All new. Written by `tools/gen_life.js`.

## What lives where (each from its entry's ground or habitat line)

| Country | Kinds |
|---|---|
| Z3, the fen | gallows herons flying in ones by day (they go to ground in ashfall and a squall, as before); harrow eels as rings rising on still water at dusk and night; mere-striders on the water; moth-hawks over it; fogmidge clouds over wet ground in still weather; weir-otters where a sheet names otters; tar-toads at peat cuttings; ash-rats by the houses and stores; lychflies at pits and folds; ash-moths round the fires at night |
| Z2, the Bell Road | ash-rats; lychflies; ash-moths; eave-bats round towers and barns at dusk and night; mothowls near the houses that burn a light |
| Z1, the highland edge | ash-rats; lychflies; ash-moths; eave-bats; mothowls; stack-cranes standing on Coldbarrow's roofs (the lore puts them on its cold chimneys; none is drawn, so the roofs are new); ventlarks over the venting slopes; vent-adders on warm stone |

Every creature gets out of the party's way: birds rise, rats run and hide, toads hop, striders skate off, otters dive,
adders slide away. None speaks, trades, builds or does anything a person does. Herons and lych-rook flocks already drawn
by earlier sittings are kept as they were.

## The signs of people

By each house that keeps a fire (found from its chimney smoke, or from a plan that keeps a fire): a midden of ash, bones,
shells and broken crock; the fuel by the door (peat turves in the fen, split birch elsewhere); a line of washing; a spade,
bucket or stool left out; a path worn bare to the nearest way; footprints along the paths and in soft ground on the ways
near the houses. Plants do not grow on the worn paths.

## Between the places

Wherever a point lies more than 69 m (about 30 s' walk) from a place or a lived-in house, a small sight is set: in the fen
an old peat stack, a withy hurdle, a cairn, a rotted eel trap or a beast's bones; on the Bell Road a cairn, a run of fallen
wall, a sheep's bones, a broken cartwheel or a boundary stone; on the highland edge a cairn, a shepherd's ring of stones,
bones, a boundary stone or a fallen wall.

`?oldlife` turns it all off.

## Measures (16 Dec 2026)

| | Z3 | Z2 | Z1 |
|---|---|---|---|
| Creatures and clouds | 287 | 116 | 98 |
| Lived-in houses found | 3 | 16 | 6 |
| Middens, fuel, washing, tools | 3, 3, 3, 2 | 16, 13, 10, 10 | 6, 6, 5, 5 |
| Worn paths; footprints | 0; 0 | 2; 69 | 4; 50 |
| Sights between the places | 471 | 691 | 440 |
| Share of the country within 69 m of a place, a lived-in house or a sight (was) | 0.994 (0.234) | 1.0 (0.223) | 1.0 (0.251) |
| Build time | 0.6 s | 2.2 s | 0.7 s |

The fen has few lived-in houses drawn, so few signs; most of its life is on the water.
