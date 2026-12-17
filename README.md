# The Long Account

A party role-playing game set in the Ashen Wilds: a bleak, ash-covered world under a dim red sun, thirty years after
the Smothering. A company of three walks out from the Watchhouse at the thaw of S.30.

- **How it plays:** a party on the field, enemies seen before they are met, fights where you stand, and acts that two
  companions make together. Rules built on the fifth edition's open reference document.
- **How it looks:** a lit three-dimensional world, every figure, stone and plank drawn in code.
- **Where it runs:** a web browser. No installation.

**State: playable, and growing every sitting.** Three countries are built (the Watchhouse and the Causeway, the Bell Road, the
highland edge) with the winter's first chapters staged in them. The world is planned in full; the rest is built zone by zone.

## Play it

- **The live page:** https://claude.ai/artifact/9rKGgRs9YkjZt2ef5z36ww opens on the title page: Continue, Begin the winter,
  Chapters, Walk the country, How to play. It is updated at the end of every sitting.
- **From this repository on your own computer:** the game is plain files, but a browser will only load them from a web address,
  not straight from the disk. From the repository's top folder run `python -m http.server 8000` (or `py -m http.server 8000` on
  Windows) and open http://localhost:8000/game/ in your browser.
- **Saving:** the game saves in the browser at the end of every chapter (finished chapters, gear, skills, wounds, finds). Closing
  the window keeps it. A chapter left half-way starts again from its beginning. The save belongs to that browser on that computer.
- **Keys:** arrow keys or W A S D to walk (Shift to run), B the book, F search, J walk on to a place you know, E and Q stairs, Z X C V formation, P the sheets,
  I the gear, K the tree of skills.

## What is here

| Folder | What |
|---|---|
| [`docs/MASTER-PLAN.md`](docs/MASTER-PLAN.md) | What is being made, what is decided, what is done, what is next |
| [`lore/`](lore/) | The world bible: the canon rulings, the atlas, the bestiary, the people, the map design pass |
| [`design/floor-plans/`](design/floor-plans/) | A floor plan and full detail for each of 257 places. Open `index.html` |
| `data/` | Things, quests, lines and scenes, as data (being written) |
| [`game/`](game/) | The game: `index.html` the title page, `region.html` a country, `causeway.html` the first test scene |

## Counts (2026-12-13)

28 zones. 257 places with floor plans. 94 kinds of creature. 14 hostile bands. 238 entries for named people.

## Where this came from

The lore and the floor plans were copied on 2026-12-13 from the project's first repository, which also holds an
earlier browser game under the same title. This repository is the new game, and shares no gameplay code with it.

See [`NOTICE.md`](NOTICE.md) for the rules licence. No licence has been chosen yet for the game's own text, art and
code: until the owner chooses one, all rights are reserved.
