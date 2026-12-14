# Production plan

Written 2026-12-14 on the owner's word (03:58): "take care of what's still thin. each area should be fully rendered
do not skimp on details. everything needs to flow smoothly from one place to another as well. travel should be
exactly that travel with roads and paths between areas. build and design the game like we are operating a AAA game
company."

This page is how the game is built from here. `docs/MASTER-PLAN.md` stays the record; this is the standard.

## What changes

The rooms-on-plates built in sittings 48 to 51 were scaffolding: they proved the data loads and the rules run. They
are not the game. The game is **one continuous country per zone**, walked without a cut, with the places standing in
it where the zone sheet draws them and the roads and tracks between them drawn where the sheet draws them.

## Pillars (each scene must pass all five)

1. **No cut.** Walking from one place to the next is walking. Interiors open off the country through their doors.
   A load, where one is unavoidable (between zones), happens on a road, in motion, and is not seen as a stop.
2. **The sheet is the ground truth.** Every road, track, water, wall and place is where the zone sheet and the
   floor plan put it, at their scale. Nothing is placed by guess where the data gives a position.
3. **Everything is drawn.** No stand-in shapes ship. A creature, a prop or a person that is not yet drawn in the
   game's own hand is not in the scene.
4. **The lore's light, sound and smell.** Each place's sheet gives them; each place shows the first and, when sound
   exists, plays the second.
5. **Unique to this game** (O22), and nothing beyond the breach drawn.

## Departments, and what each owes

| Department | Owes | Source of truth |
|---|---|---|
| World | The continuous region of each zone: terrain, water, roads and tracks, place footprints, thresholds between zones | `design/floor-plans/data/zones.js` (routes, zones, ground), the floor plans (areas, levels), `data/ways/` |
| Environment art | Ground tiles per country, walls and roofs per fabric, props for every word the sheets' use lines name, weather | The plans' `fabric` (materials, how it is built, colours), the area sheets |
| Character art | Every named person's own look where the lore gives one; townsfolk by country; all 46 fighting kinds drawn and moving | `lore/people/`, `lore/bestiary*`, `data/rules/kinds.json` |
| Systems | Travel (time, food, cold, light, noise), fights in the country, the book, trade, rest, workings, save | `data/rules/`, `data/things/` |
| Story | Each road beat staged where it happens, in order, both parts | `data/story.json`, the area books |
| Audio | Footfall by ground, weather, fire, the fen; no music on the Ground (rule of dread 6) | the sheets' sound lines |
| QA | A scripted walk of every road end to end; a still of every place looked at; no page errors; frame time measured | `tools/` |

## Definition of done, for one zone

- The whole zone sheet is one walkable scene; every route on the sheet can be walked end to end by script.
- Every place on the sheet stands at its position with its own props, people and finds; none is a blank plate.
- Every plan's rooms are entered through a door from the country and left the same way.
- Everything that hunts there is drawn, moves, and is seen before it is met.
- The zone's road beats play in place.
- A scripted walk of every route passes; a still of every place has been looked at; frame time is under 33 ms on
  the test machine at 1280 by 720.

## Milestones

1. **M1, the vertical slice: Z3, the Watchhouse and the Causeway.** One continuous country from the foot of the
   Bell Road to the east end of the Causeway, to the definition of done above. The existing Causeway scene becomes
   part of it.
2. **M2, the pipeline proved on a second country: Z2, the Bell Road.** Upland ground, towers, the Roofed Mile.
3. **M3, the winter playable end to end** (chapters 0 to 30) across Z3, Z4, Z2, Z1, Z7, Z5.
4. **M4, the thaw's Orlen**, then the sea and the Round, zone by zone.
5. **M5, polish and sound.**

## Honest limits

- One builder, a browser engine, two processor cores and no graphics card on the build side. "AAA" here is the
  standard the work is held to (nothing placed by guess, nothing undrawn, every road tested), not the head count.
- Pictures from words: Canva, Hugging Face and Adobe do not work here. The owner's Pixel Engine key was tried on
  2026-12-14 and the service answered "Invalid or inactive API key". Until a working key or connector exists, all
  art is drawn in code.
- No sound exists yet.
