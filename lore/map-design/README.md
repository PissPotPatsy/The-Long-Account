# The map design pass (2026-12-12 and 2026-12-13)

The whole map designed on paper: every location's floor plan, who is there, what it is for, its lore, and how it is
built, inside and out. The drawings are an Artifact, not in this repository:
https://claude.ai/artifact/6LNbcr1u9eQXDyB38uRqnk ("Ashen Wilds floor plans": 257 plans on 290 sheets, 1,885 key
entries at version 1797207147-b67e). This folder holds the written half that belongs with the atlas.

**Accepted by the owner on 2026-12-13**, in four rulings recorded in `../CANON.md` (O20 to O23). Nothing here changes
`../atlas/10-zones.md` or any file the game or its tests read.

| File | What it is |
|---|---|
| `zones-extra.md` | Sixteen new zones for the country that was off the map, in the format and under the rules of `../atlas/10-zones.md` (Z-R1 to Z-R8): twelve one-map landings (the eight Compact ports that had no zone, a Skerry, the Sunk Stair, the Hanging Tarns, the Kettle) and four full zones (Z9 the Wrack Shore, Z12 the Marrow Passes, Z13 the Weald, Z14 the Hoar), with a table of how they join |
| `zones-more.md` | "More places": 93 new small sites (ruins, ancient sites, hidden things) and 129 wayside rows added to the empty ground of the sixteen full-size zones. A section headed `## Z1+. More places` adds its rows, ways and sites to the zone that already exists; it changes none of that zone's own rows |
| `moresites.json` | The 93 sites in full: name, materials, colours, what you see, what it is for, the lore it stands on, who is there, and three parts each |
| `newsites.json` | The detail of the 50 small sites of `10-zones.md` (O16), as drawn |
| `zones-beasts.md` | Thirty-three hunting grounds for the bestiary additions that can kill, each set beside a place already on its zone. The creatures are accepted (O23), and where each is set down was accepted on 2026-12-13 (O28) |
| `entries.json` | A written entry for every smaller spot on every zone (518: thresholds, hunting grounds, wayside rows), keyed by zone and place number |

## Still to do, when the owner asks

- Fold `zones-extra.md` and `zones-more.md` into `../atlas/10-zones.md` and run `node tools/zones.js --check` on the
  result. Every new way was checked against the 156-cell rule with a separate check (all pass), not with that tool.
- Redraw the sketches in `../atlas/zones/` for the zones that gained places, and add sketches for the sixteen new ones.
- Carry the places' detail (materials, how built, inside and out, rooms) from the Artifact into the atlas chapters.
- Add the people named in atlas chapters 8 and 9 who are missing from `../people/README.md` (at least nine).

## Corrections the pass made to the drawings, from the atlas

The Old Causeway is about 60 miles (a sheet said twelve); the Hewers' Road about sixty (a sheet said thirty);
Pennick's ropewalk a third of a mile; Coldbarrow about half a mile across; Brackenreach's ropewalk four hundred paces;
on the Sable Shore the sea is north. The atlas's words were not changed in any of these: the drawings were.
