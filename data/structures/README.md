# Structures: wear and damage (V8, sitting 125)

Everything here is **new and unruled**, except the lines `lore.json` quotes from the sheets and the lore. Nothing in this
folder is canon until sleeves rules on it.

## The files

- `lore.json`: for each of the 27 built plans in Z3, Z2 and Z1 (houses, lands and sites), what its sheets, its rooms' sheets,
  the lore and the area books say of its state (burned, ruined, fought over, patched), each with the file and line or sheet id,
  and whether any of its sheets name people living there. Written by `tools/gen_struct.js`. Which state a line points to is the
  search's reading, for ruling.
- `catalogue.json`: the state each plan is drawn in and how much wear each state means. By rule: burned over ruined over fought
  over patched; with no such line, a plan whose sheets name people is kept, and the rest stand empty. A plan with two states
  takes the heavier wear of each.

## The states drawn

| State | Plans |
|---|---|
| Ruined | the Watchhouse (a ruined Crown waystation in CANON.md, and goblin-held before the party retook it, so fought too); the Causeway's tower (its top floor open to the sky); the Drowned Lantern (its upper floors open to the sky); the Last Gardens (ruined cottages used as stores); Halwen House (rooms open to the sky); the site at z1-18 |
| Patched | Darnel Cross (the split oak trunk propped with a cart-shaft); Saint Vey's Fold (repaired metal is its trade) |
| Kept | the plans whose sheets name people: Bellwether Yard, the Bell-Tender's House, the Charcoal Lodge, the Bent Span, Hollowmere Dam, Rook's Stair, Coldbarrow and others |
| Empty | the rest, among them the Corpseway and most of the highland edge's small sites |

## What the wear is

- **Roofs:** each roof is re-cut finely enough to bend, and its ridge sags in the middle, from a few centimetres on a kept house
  to half a metre on a ruin. Holes show their battens across them; patches of new slate, board or turf are a shade off the old
  roof's own colour; slipped slates lie askew on ruined and empty roofs.
- **Walls:** cracks run down the bigger faces; scorch climbs the walls of places that were burned or fought over; rubble lies
  at the foot of the walls of ruined, empty and fought-over places.
- **Folds and pens:** any dry-stone wall lower than 1.3 m gets a coping course of stones on edge, so a sheep will not clear it.
  The walls already stop the party; the course changes only how they look.

`?oldstruct` turns it all off.

## Not done

Walls are not leaned or bent, only marked: bending them would move what the party walks against. No building is burned
outright, because no built plan's lines say so. The Watchhouse's and Coldbarrow's walls were not raised: the drawn walls
already stand above head height, and the lore gives them no number.
