# Cutscenes (C, O58)

The story's great moments, rendered in the game's own scene. `list.json` and `docs/CUTSCENES.md` (written by `node tools/gen_cutscenes.js`) list every one in story order with what the book shows, what the game draws now and what the cutscene must hold. Each rendered one is a file here, played by `game/js/cutscene.js`.

A cutscene file:

- `id`, `title`, `beat` (the winter beat it belongs to; it plays once, when that beat is first staged, or where `plays` says the beat reaches its moment: `BEAT_SCENES` and `beatScene` in `region.js`), `zone`.
- `anchor`: the place it stands on, resolved by the region (`ANCHORS` in `region.js`); every position is metres from it, every height from the ground there.
- `inside` and `outside`: where the eye stands for shots inside or outside the anchor's house, so a room opens as it does to the party.
- `weather`: the weather while it plays.
- `actors`: `kind` (a figure kind), `at`, `face`, `yaw` (radians from +z, to face any way), `ready`, `kit` (what it carries, if not the game's), `moves` (`t`, `to`, `speed`, `yaw` to face where it ends) and `plays` (`t`, `anim`, `dur`, `hold`; or `kit` to change what it carries). The poses include the game's walk, attack, hurt and fall, and the cutscenes' own: `sit`, `sitbound` (hands behind a post), `kneel`, `nurse` (one forearm held), each with an `...up` to come out of it.
- `lights`: a lamp or a fire it is lit by (`at`, `color`, `power`, `reach`).
- A shot's `dim` (and `dim2` to move to) says how much of the day's light reaches it, 0 to 1, as in the dark of Halwen's service passage (sitting 140). An actor's `small` scales it (the boy).
- `shots`: `dur`, `eye` and `at` (and `eye2`, `at2` to move to), `inside`, `title`, and the `line` said under it.
- `from`: the lore its words and places stand on; `new`: what is new.

Played once and saved (`long-account-seen-1` in the browser); Escape, Space or Enter skips; the book's Seen tab plays it again; `?noscenes` skips them all.

| File | Beat | Moment |
|---|---|---|
| `tower-fell.json` | W0 | The night the tower fell (sitting 137) |
| `outside-fire.json` | W1 | They will not come into the firelight (sitting 138; plays when the two reach the fire's light) |
| `hall-post.json` | W2 | Edda at the hall post (sitting 138; plays when Edda is cut free) |
| `the-ward.json` | W3 | The ward (sitting 139; plays as W3 opens, for the ward is spoken then) |
| `lew-falls.json` | W3 | Then not the axe (sitting 139; plays when Lew's stand ends, once the company is out of any fight) |
| `lew-pyre.json` | W3 | The pyre, the end of the same moment (sitting 139; plays when the drain is done and the pyre is lit) |
| `the-boy.json`, `the-boy-wait.json` | W11 | A child nobody will name (sitting 140; plays when the stroke has been made, the first after Thrust, the second after Wait for the light; the card follows it) |
| `jude.json` | W13 | Jude Marle (sitting 141; plays when the terms have been read back twice, in place of his run at the trench; the beat goes on from where he lies) |
| `sere.json` | W14 | Find him, Watch (sitting 142; plays where Sere steps off the frame, seven tenths of the way down the lower track, through the whistle to Hesh's words; the beat goes on to the lodge with her gone) |
| `third-arch.json` | W15 | The thing in the roof (sitting 143; plays when the fight under the third arch is won, in place of the game's own climb into the roof; the card follows it; it is never seen whole) |
| `harne.json` | W16 | One stone (sitting 144; plays when the corridor fight is won: the two coming out back to back with Dack between them, Harne dead in the court, the masons walling it, Brother Coll Hathe carrying one stone; the card follows it) |
| `north-quiet.json` | W22 | The north road is going quiet (sitting 145; plays as W22 opens, in place of the game's own scene: Old Edrin at the road with his runner, the sentence, her going south with the staff over her shoulder, the road-pack of four coming down the road in silence, Edrin gone in to his fire; the card follows it) |
| `bent-span.json` | W23 | Edda calls the ground (sitting 145; plays when the bank goes with nobody on it, in place of the game's own fall: Edda's call and the company coming off the bank, the lip slumping into the warm gorge, the fallen tree going downstream with the rope tied to its crown, the pier standing, the three at the raw edge; when the bank keeps someone the game's own fall and card play) |
