# Ways

Built by `tools/gen_ways.js` from the floor plans' data. For each room: the kind of ground it is drawn on, where it sits on its sheet, and the rooms it opens on. A way is the floor plan's own where the key entry lists its connections; where it lists none, the two nearest drawn rooms on the same sheet are given and the room is marked `inferred`. The side (north, east, south, west) is worked out from where the two rooms are drawn. `index.json` gives the zone of every place and room id.

Each zone place also has its four nearest places on the zone sheet (inferred from where they are drawn) and, where the floor plans map it to a plan, the way in; each room of that plan has the way back out.

Counts: 911 zone places (193 with a way in to a plan), 228 plans, 1004 rooms, 635 with ways (140 inferred), 475 not drawn as a numbered area.
