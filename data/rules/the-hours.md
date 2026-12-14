# The hours

*The readable page of `the-hours.json`. New for the owner's ruling, except where it says the lore. Checked by
`node tools/check_hours.js`.*

## The sun's day (the lore, O8)

The sun crosses the sky. Day 0 is a coal day. After it, of every twenty days about five are **coal days** (the dark
disc all day), eleven are **coin days** (a pale disc behind the ash, grey daylight) and four have a **clear noon**,
from about ten in the morning to half past two. Which day is which is fixed by the day's number. Every sunrise and
sunset shows the coal sun. By daylight the far haze is dun.

`game/js/sun.js` has the same arc and the same hash as the first repository's `js/sun3.js`. Over the game's year,
8 Sowing S.30 to 14 Sowing S.31, it gives 84 coal, 205 coin and 83 clear days, the same counts as the almanac in
`lore/the-calendar.md`.

## The parts of the day (new)

| Part | Hours | What it looks like |
| --- | --- | --- |
| Dawn | 5:00 to 7:30 | The coal sun comes up out of the ash, red. |
| Day | 7:30 to 16:30 | Coin, coal or a clear noon, by the day's number. |
| Dusk | 16:30 to 19:00 | The coal sun goes down into the ash. |
| Night | 19:00 to 5:00 | The Quiet (the lore: it runs dusk to dawn). Outside a light, the open rules' darkness. |

## The clock (new)

`?hour=` starts the clock at that hour. It then runs an hour of the country to a minute of play, and pauses during
a fight. `?day=` gives the day's number. Without `?hour` the light is the one every scene was made under and nothing
is gated by the hour, so the story's beats play exactly as before.

## The light

The weather sets the light and the hour moves it, so a miasma stays green and a frost blue at every hour.

- **Dusk** is near the scenes' own look.
- **Night** closes the fog and darkens the ground to blue-black. Edda's lamp is worth about half as much again.
- **A coin day** is flat and grey. **A coal day** is a brown gloom. **A clear noon** is bright, with the sun through.

Still water takes the hour's sky.

## When lines

A sheet's *who* or *hunts* line that names dawn, day, dusk or night holds only then. A line that names no part of
the day (always, this winter, hard frosts) holds at every hour.

- A person stands only while their line holds.
- A hunting pack hunts only while its line holds *and* its weather lets it (the bestiary's weather table).

## Fires

The game knows every lit fire: whether a sheet or the party lit it, and whether it is **kept** (someone within four
metres) or **left** (nobody there). The party can light a cold ring that a sheet draws (F).

A lit fire is seen at ten times its light and smelled downwind for a mile (`the-cold-and-the-dark`). It holds a
hunting pack off, as the sheets' fires do.

## Three kinds the hour brings

**Lych-rook**: by day at the Carriers' Pit (z2-25). A sign.

- A flock of twenty-four (new; the lore gives twenty to two hundred) on the ground, all facing one way.
- Close on it and it gets up, beats off a little way and settles again, still all one way.
- On approach the party is told the lore's line: where rooks walk behind, Greymaw are behind the rooks.

**Peat-boar**: at dawn and dusk at the Low Barrow (z2-73) and Moss Hythe (z3-6). A fight under kinds.json (SRD 5.1
Boar).

- Two of them, rooting about their wallow.
- They are shy. Within fourteen metres they lift their heads and face the party. Within seven, cornered, they charge.
- In a cinder-squall they are out at any hour (the bestiary's weather table: driven out of burning reed).

**Fluecowl**: in the common room at Darnel Cross (darnel-cross-2, z2-33, z2-77) and in the toll house on the
Causeway (causeway-7, z3-36, z3-67), "when the fire is left". A sign, with its counters.

- After dark, if nobody sits up with the fire, it comes down the flue. Sitting up means the party stands within a
  few paces of the fire.
- Once it is down, the fire burns low and blue and gives no heat, and none of the smoke goes up.
- A pot-hook chain hung in the flue keeps it out for the night. Salt on the fire drives it off, fast (the sheet and
  the bestiary). The party carries no salt yet.
- Pulling it down is the fight under kinds.json: one at Darnel Cross took four people to drag. It waits for the
  hearth event at a rest.

New and for ruling: the sheets do not say who sits up at Darnel Cross or the toll house, so the game takes it that
nobody does. The
plan draws no hearth, so one is laid by rule against the common room's far end wall.
