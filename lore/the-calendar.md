# The calendar of Orlen and the Round

*Written 2026-12-14 at the owner's request ("fill out a full calendar for the game"). **Approved in full as O36**
("I approve of all proposals", 2026-12-14, 01:14 Detroit time). Marks of **[new, O36]** show what this page added to
the lore before it; everything else is cited. The day-by-day almanac of the game's year is `data/almanac.json`,
built in the first repository (`PissPotPatsy/Ashen-Wilds`) by `node tools/lore/almanac.js --write` from the rules on
this page and copied here; nothing in the game loads it yet. Copied from that repository's
`docs/worldbuilding/the-calendar.md` on 2026-12-14.*

## What is already canon, and what this page adds

Already ruled, and kept exactly:

- **S-dating** counts years from the Breaking. S.0 is the year of the Smothering; the wall fell in its early spring,
  on the twelfth day of fire-setting (`the-kingdom-and-the-breaking.md`).
- **Four counts** for one year: S.30 is Year 411 of the Compact, the 21st of Ysabeau and L.30 of the Lessened Day
  (`the-round-and-the-long-account.md`, Calendars).
- **The year as the south counts it:** the thaw is four weeks, the short dim summer ten, the harvest four, and winter
  is the rest. Orlen itself still gets only the thaw (the same file, Part Two).
- **The sun's day** (O8): after the first day, of every twenty about five are coal days, eleven coin days and four
  have a clear noon, from about ten in the morning to half past two. Which is which is fixed by the day's number
  (`js/sun3.js` in the first repository).
- **The novel's winter** (O31): the tower fell in the autumn of S.29; *Held the Gate* is the winter of S.30, its
  longest night is lending night, and it ends at the thaw. The Long Account opens a week into that thaw (O11) and
  ends at the thaw of S.31.
- **The lean weeks**, **the grey mud**, the **ash-post** notched each spring, and the **Bright Hour** are lore.

This page adds the old year's months and its one kept night, the feast days, the moon, how the four counts turn, a
dated timeline of the novel and of the game's year, and how the game can use all of it.

## The old year: thirteen months and a kept night [new, O36]

The Kingdom of Orlen kept its year in **thirteen months of twenty-eight days**, four weeks to a month, and **one night
that belongs to no month**: the **kept night**, between the last day of Dark and the first of Raking. It is the longest
night of the year. The year turns on it. That is 365 days.

The S-count kept the old kingdom's year and only renumbered it, so an S-year opens on its kept night. That is why the
novel's winter belongs to S.30: its longest night opened S.30, and everything after it to the thaw is S.30.

| No. | Month | What the name meant | What it is now |
| --- | --- | --- | --- |
| 1 | **Raking** | The hearths were raked cold on the kept night and lit again | Midwinter |
| 2 | **Frost** | The deep of the winter | Still the deep of the winter |
| 3 | **Lambing** | The ewes dropped their lambs | The lean weeks: the salt meat gone, the ground shut |
| 4 | **Sowing** | The fields were sown | **The thaw breaks in its first days.** Four weeks of grey mud |
| 5 | **Peatcut** | Turves were cut and dried through the summer | Peat is cut in the thaw and dried indoors |
| 6 | **Shearing** | The drovers came down the Bell Road with the fleeces | The south's short summer; in the fen, the grey |
| 7 | **Bells** | Midsummer: the Bell Road rang its whole length | The south's harvest begins in its second half |
| 8 | **Hay** | Haymaking | **The fen's autumn**: the frost comes back to stay |
| 9 | **Harvest** | The grain was cut | Winter by every count. In S.0 the grey cloud stood nine days in this month |
| 10 | **Gleaning** | The fields were gleaned | Winter |
| 11 | **Salting** | Meat salted down for the winter | Winter; the salt measured out |
| 12 | **Fog** | The fen-breath months | Winter, and the worst of the green |
| 13 | **Dark** | The shortest days | Winter, ending at the kept night |

A date is written the way Margery writes it: *the 9th of Salting, S.29*, or in the book, *9 Salting S.29*. Months
are named, not numbered, in speech. Days of the week are not named in the fen; the book counts days from whatever
last mattered (*the ninth day*, *the fourth morning after the gap*), and the novel does the same.

**The names outlived their seasons.** That is the calendar's sorrow and the reason to keep it. Since the Smothering
there is hay in Hay only in the south, there has been no harvest worth the name in Harvest in thirty years, and the
fen's "autumn", the last weeks before the frost stays, now falls in the month the old year called Hay. Old people
say *Hay* and mean the cold coming. Children who never saw a hayfield say it too.

### The seasons, by both counts

| Weeks | The south (the Round) | The fen (Orlen) |
| --- | --- | --- |
| 1 Sowing to 28 Sowing | **Thaw**, four weeks | **Thaw**, the grey mud, and the floods |
| 1 Peatcut to 14 Bells | **Summer**, ten weeks, short and dim | **The grey**: no summer, only weeks that are not winter |
| 15 Bells to 14 Hay | **Harvest**, four weeks | The grey, then **autumn** from 1 Hay |
| 15 Hay to 28 Lambing | **Winter**, the rest of the year | **Winter** from 1 Harvest |

### The 9-week question, read in the calendar

The cover-to-cover read found that, by the day-counts in the text, the longest night falls about twenty-one weeks
after the tower fell "in autumn", some nine weeks too many by the old sun. The owner ruled it **left as written**
(O31). Nothing below changes a word of the novel.

The calendar gives the gap a reading of its own, approved with the rest (O36): **"autumn" in the fen names the
weather, not the months.** By the novel's own counts the squall falls on about **19 Hay, S.29**, which is inside the fen's
autumn as this page sets it out. Rafe and Merrick come in nine weeks later on about **26 Gleaning**, the fen's
early winter; the longest night is the kept night; the thaw breaks on **1 Sowing, S.30**. Every stated interval
holds, and the text is unchanged.

## The moon [new, O36]

The moon keeps its month of about twenty-nine and a half days, and the almanac counts it from one dark: **the kept
night of S.30 had no moon** ("The fen was dark. There was no moon": *Held the Gate*, chapter 17). That count puts a
full moon over the dry ways on the night of chapter 6, as the novel has it, and gives Corwen Dole's "the next dark of
the moon" a date: about **1 Frost, S.30**.

Under the ash the moon is seen less than it was. A clear moon on a hard frost is a fen word for danger and for luck
at once (the Hoarfrost weather, `the-smothering.md`). The dry ways want one (chapter 6).

## The sun's day, on the calendar

The game's day number decides the sun's face (O8, `js/sun3.js` in the first repository): day 0, the prologue's, is a coal day; after it, the
fixed hash gives about five coal, eleven coin and four clear days in twenty. The almanac runs the same hash over the
game's year, from **8 Sowing, S.30 (day 0)** to **14 Sowing, S.31 (day 371)**: 84 coal days, 205 coin days and 83
days with a clear noon.

**A clear noon is not a Bright Hour.** On a clear-noon day the pale coin burns through for a few hours and things
throw shadows. A **Bright Hour** is rarer and different: the ash is torn open, the sky is blue, everything has its
colour back, and it lasts about an hour. The novel has three in its winter, each after sleet or a north wind that
had beaten the ash out of the air (chapters 9, 14, 30). For the game: a Bright Hour can only come on a
clear-noon day that follows sleet, and it is rare enough that a player may see two in a year.

## The four counts, and when each turns [new, O36, where marked]

| Count | Kept by | Turns on | So S.30 is |
| --- | --- | --- | --- |
| **S-dating** | Orlen and the Greys | The kept night (lending night) | S.30 from the kept night that opens it |
| **Years of the Compact** | The quays | **Book-Day, 1 Sowing** [new, O36] | Year 411 runs from 1 Sowing S.30 to 28 Lambing S.31 |
| **Regnal years** | Vauclere | **Crowning Day, 9 Raking**: Ysabeau was crowned that day in S.10 [new, O36] | The 21st of Ysabeau runs from 9 Raking S.30 |
| **Years of the Lessened Day** | Sephar | **The Measuring, 1 Lambing**, when the register-priests read the river post [new, O36] | L.30 runs from 1 Lambing S.30 |

Every count agrees with the canon table for the whole of the game's year, from the thaw of S.30 onward. In the first
weeks of S.30 (Raking to Lambing) the quays still write Year 410 and Sephar still writes L.29. A receipt dated by
one count and read by another is a small puzzle the game can set, and a forger's mistake it can catch.

The Hoarfolk keep no count anyone south of the Scald can read. The Weald counts by posts, not years: a steading says
*the year of the third post* and means the years since its post was last raised. The Skerries count winters, like
the fen.

## The feast days

Each is kept by the faith or the people named. The faiths themselves are in `the-faiths.md`. Dates are [new, O36]
unless the custom is marked lore.

| Date | Day | Kept by | What is done |
| --- | --- | --- | --- |
| **The kept night** | **Lending night** (lore: chapter 17) | The Keeping everywhere in Orlen; the Greys; the Keeping in Exile | The longest night. Every hearth within a day's walk is raked cold at dusk and lit again from one house's fire; to refuse a coal is worse than to refuse bread; the door stands open and the house stands at the fire. The year's dead are named aloud (at Crake Ford, one voice says fifty-one names: lore). |
| 9 Raking | **Crowning Day** | Vauclere | The regnal year turns. The Keeping in Exile keeps a vigil for the Queen and does not keep one for Orlen. |
| 1 Lambing | **The Measuring** | Sephar | The register-priests read the river post at the old flood mark. The flood has failed since S.1. The Lessened Day's year turns. |
| 14 Lambing | **Saint Edras's day**, *Storehouse Day* | The Keeping; the Last Gardens behind covered faces | In the lean weeks the stores are opened and counted aloud before the whole house, and the seed is set apart where everyone can see it. Edras held open a burning storehouse door (lore). |
| 28 Lambing | **Closing Day** | The Tally | Every account on the quays is squared, sold or written off. Dying in debt is the one sin, so the old settle first, and the Exchange is busiest on the day before. |
| 1 Sowing | **Book-Day** | The Compact of Quays | New books opened; the Compact's year turns. |
| Movable: the first mud | **Ash-post Day** (lore) | The Watchhouse | The doorpost is notched at the height of the winter's deepest drift. |
| 12 Sowing | **The Twelfth** | The hewers' families, the listeners, the Greys; never the hierarchy | The wall fell at the Slagcrown on this day in S.0. Kept by not working and by silence from noon to dusk. The hierarchy keeps no day for it, which is itself a statement. |
| Movable: the thaw | **Post-Raising** | The Weald | Names recut; a new post raised where the oak has rotted. |
| Movable: the ice going out | **The First Share** | The Skerries | The first catch after the ice is given back to the sea whole. |
| 7 Shearing | **Saint Vey's day** | The Keeping; drovers; Saint Vey's Fold | Any roof must take in a drover and one beast for the night. |
| 14 Bells | **The Carrying**, now **the Silent Carrying** | The Bell Road; since the Smothering, the listeners | Midsummer. The eleven chapel towers rang one message the length of the road in an afternoon. Since the Breaking nobody rings it; the listeners renew the felt on every bell they hold. |
| 14 Bells | **The Unconquered Day**, now **the Lessened Day** | Sephar | At noon the register-priests measure the shadows in the Garden of Hours and write in the Debt of Light what the sun is owed this year. |
| Movable: the fen's autumn | **The Sheaf** | Fen houses that still grow rye | The first sheaf, or the first bundle of reedroot, hung over the lintel. |
| 1 Salting | **Salting Day** | Fen houses; the Watchhouse | The winter's salt measured out before the house, a pinch counted aloud for each (Joan Tallis's count is lore). |
| 1 Fog | **Saint Orra's night** | The Keeping; the Steps; the west fen | The Candle on the Steps is doubled and the year's names are read in the Register Hall. Boats steer by it all night. |
| Movable | **The Bright Hour** (lore) | Everyone, without being asked | Work stops and the house goes out. Children are shown their shadows. |

**Saint Ebbe's and Saint Leof's days are not known.** The registers that held them went south or drowned. The fair
copies at Saint Ebbe's would give Ebbe's day (`people/the-watchhouse.md`), and the curate's book in the nailed chapel
at Crake Ford would give Leof's. Both are finds, not facts.

## *Held the Gate*, dated [new, O36: a reading of the approved text]

By the novel's day-count (its day 1 is the morning Rafe and Merrick come in; its longest night is day 88). The
chapter days are the read's own, approximate where it said so.

| Novel day | Chapter | Date | Moon | What happens |
| --- | --- | --- | --- | --- |
| about -62 | Prologue | 19 Hay, S.29 | waning | The squall; the Causeway tower falls |
| 1 | 1 | 26 Gleaning, S.29 | dark | In off the south wet, nine weeks later |
| 2 to 3 | 2 to 3 | 27 to 28 Gleaning | | The house retaken; the ward; Lew Ashby |
| 10 to 11 | 4 to 5 | 7 to 8 Salting | | Winna's pot; the naming |
| 13 | 6 | 10 Salting | full | The dry ways, under a moon |
| 23 | 7 | 20 Salting | | The gap |
| 27 | 8 | 24 Salting | | The tower |
| about 34 | 9 | 3 Fog | | The road opens; the first Bright Hour |
| about 40 | 10 | 9 Fog | | The Split Kiln |
| about 60 | 11 | 1 Dark | dark | The Last Gardens |
| about 70 | 14 to 15 | 11 Dark | | The second Bright Hour; the Roofed Mile |
| about 80 | 16 | 21 Dark | | Saint Vey's Fold |
| 88 | 17 | **The kept night, S.30** | dark | Lending night |
| about 95 | 18 to 19 | 7 Raking | | The Drowned Lantern; the letters |
| about 110 | 20 to 21 | 22 Raking | | The Dead Calm crossing; Pim |
| about 128 | 22 to 23 | 12 Frost | | The siege; the north road |
| about 139 | 24 to 25 | 23 Frost | | Greystair; the venting slopes |
| about 144 | 26 to 29 | 28 Frost to 1 Lambing | | Under the hill; the Weight Gate |
| to about 168 | 30 | to 24 Lambing | | Twenty-three days under the hill |
| 173 | 30 | **1 Sowing, S.30** | | The thaw; the third Bright Hour at the Watchhouse |

Read this way, the gate is struck in the lean weeks and Rafe comes home on the first mud. No scene needs a date, and
none is given one in the text.

## The game's year, dated [new, O36]

The game opens on **8 Sowing, S.30**, day 0, a week into the thaw (O11). Its acts, as
`the-round-and-the-long-account.md` lays them out, fall like this:

| Game days | Dates | Season | Act |
| --- | --- | --- | --- |
| 0 to 20 | 8 to 28 Sowing, S.30 | Thaw | Prologue and **Act I** (the thaw: Wexhaven, the Burned Quay, the Forty) |
| 4 | 12 Sowing | Thaw | **The Twelfth**: thirty years to the day since the wall fell |
| 21 to 118 | 1 Peatcut to 14 Hay | Summer, then harvest | **Act II**, in any order (the three courts) |
| 90 | 14 Bells | Midsummer | The Lessened Day in Sephar; the Silent Carrying in the north |
| 91 to 118 | 15 Bells to 14 Hay | Harvest | The seam at the White Deeps meets the wall |
| 119 | 15 Hay | Winter begins | **Wintering**: the company must have chosen its roof |
| 189 | 1 Salting | Winter | Salting Day |
| 217 | 1 Fog | Winter | Saint Orra's night |
| 273 | The kept night, S.31 | Winter | Lending night: the year turns to S.31 |
| 282 | 9 Raking, S.31 | Winter | Crowning Day at Saint-Aumere |
| 343 | 14 Lambing | The lean weeks | Storehouse Day |
| 357 | 28 Lambing | The lean weeks | Closing Day on the quays |
| 358 | **1 Sowing, S.31** | Thaw | **Fire-setting begins** at Halsing (Act III's clock) |
| 369 | 12 Sowing, S.31 | Thaw | **The Twelfth.** If the Company keeps the Slagcrown's eleven days to the day, its wall falls on the anniversary of the first one |

The last line is not prophecy. The Deeps Company's engineers planned "for the same" eleven days
(`the-round-and-the-long-account.md`, Act III) and start at the thaw because the Slagcrown did. The game can let a
player notice the date, and let the Company's steward say she had not.

## How the game can use the calendar [new, O36]

- **A date on everything.** The book's entries, the Account and every letter carry the day's date in the fen's form.
  A player who reads the almanac learns that the year is shorter than they think.
- **The sun and the moon are already fixed** by the day's number. A night task that needs a moon (the dry ways, a
  frost crossing) can only be done near the full; a raid that needs no moon waits for the dark. Both are in the
  almanac, so the game can show *three nights to the full* on the Chart.
- **Feasts change what people will do.** On lending night any fen door is open and no one may refuse a coal; on
  Saint Vey's day a roof must take a drover; on Closing Day a southern factor will sell a debt cheap rather than die
  holding it; on the Twelfth no hewer will work, and a Company that demands it loses its Lodge. Each is a rule a
  player can learn and use.
- **The counts are a puzzle.** A receipt dated *Year 410, Peatcut* cannot be from the thaw of S.30, because the
  Compact's year had already turned on Book-Day. Gytha Marrin knows this. So does a forger who has done his homework.
- **Seasons move the map.** The almanac's `round` and `orlen` fields say what the weather may be: grey mud and floods
  in the thaw, the Forty in the summer, ice in the northern waters in winter.
- **Movable days are triggers, not dates.** Ash-post Day is the first day the ground gives under a boot; a Bright
  Hour is a rare clear noon after sleet. The game decides them by weather, as the fen does.

## Sayings [new, O36]

All plain ASCII and short enough for a banner.

1. Hay is the cold coming.
2. The month keeps its name; the weather keeps its own counsel.
3. Count from the last thing that mattered.
4. Lend the coal; it comes back.
5. No moon, no dry way.
6. Closing Day comes for the old first.
7. The Twelfth is kept with the hands still.

## Ruled (O36)

All eight points below were approved together ("I approve of all proposals"):

1. The thirteen months of twenty-eight days and the kept night; their names.
2. That an S-year opens on its kept night (which makes the novel's winter S.30's).
3. The fen's "autumn" as the month of Hay, and with it the reading of the 9-week question.
4. The moon's count from the kept night of S.30.
5. The turning days of the other three counts: Book-Day, Crowning Day, the Measuring.
6. Every feast day and its date; that Ebbe's and Leof's days are lost.
7. That a Bright Hour comes only on a clear-noon day after sleet.
8. The game's dates: day 0 on 8 Sowing S.30, and the Twelfth falling on day 4 and on the Company's day of breaking.
