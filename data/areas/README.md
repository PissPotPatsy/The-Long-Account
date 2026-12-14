# Area sheets

One sheet for each place: what a company sees, hears and smells there, what it can use, what it can find and how
hard that is, who stands where and when, and what hunts and when. The game reads the JSON. The `.md` beside it is
the same thing to read.

**All of this is new work, not yet ruled on.** Each sheet starts from the place's accepted lines in the floor plans
and the atlas, and adds nothing to who is there: where an accepted place says "Nobody", nobody has been moved in.
Where a sheet would have had to invent a fact the lore does not give, it says the fact is not written.

## Files

| File | What |
|---|---|
| `<zone>.src.txt` | The source: one line a place, fields split by `~`. Edit this |
| `<zone>.json` | Built by `node tools/gen_areas.js <zone>`. Do not edit |
| `<zone>.md` | Built with it, to read |

## A sheet

| Field | Meaning |
|---|---|
| `id`, `zone`, `n`, `name`, `kind`, `cell` | From the zone table: the place's number, name, kind and cell on the zone's grid |
| `light` | What the light is, and how it changes through the day |
| `sound`, `smell` | What is heard and smelt. "as the zone" means the zone's own, below |
| `use` | Things a company can use, each "the thing: what it does". A number in brackets is a test's difficulty |
| `finds` | `what` can be found, `dc` the difficulty of finding it (10 easy, 15 moderate, 20 hard), `how`, and a `note` |
| `who` | `who` stands `where`, `when`. Only people the lore already puts here |
| `hunts` | `what` hunts here and `when`, with a `note` on how it behaves where the bestiary gives one |

Times: `dawn`, `day`, `dusk`, `night`, `always`, or a season.

## The zone's own light, sound and smell

**Z3, the Watchhouse and the Causeway.** A grey day under a dim red sun at noon; fog off the fen at dawn and dusk; at
night no light but what a company carries, and the red of the underburn in the east. Wind in the reeds, water
against the Causeway's bank, herons. Peat smoke, wet reed and marsh.

## Done, and not done

| Zone | Places on the zone sheet | Rooms of its own plans |
|---|---|---|
| Z3 | 67 of 67 | Not yet: the Watchhouse and its ground, Moss Hythe, Bellwether Yard, the Corpseway and its chapels, the Old Causeway and its tower, Low Harrow and the dry ways, the Drowned Lantern, Brackenreach, the Burning Bank, and the four new sites |
