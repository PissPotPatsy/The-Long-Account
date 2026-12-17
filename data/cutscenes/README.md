# Cutscenes (C, O58)

The story's great moments, rendered in the game's own scene. `list.json` and `docs/CUTSCENES.md` (written by `node tools/gen_cutscenes.js`) list every one in story order with what the book shows, what the game draws now and what the cutscene must hold. Each rendered one is a file here, played by `game/js/cutscene.js`.

A cutscene file:

- `id`, `title`, `beat` (the winter beat it opens; it plays once, when that beat is first staged), `zone`.
- `anchor`: the place it stands on, resolved by the region (`ANCHORS` in `region.js`); every position is metres from it, every height from the ground there.
- `inside` and `outside`: where the eye stands for shots inside or outside the anchor's house, so a room opens as it does to the party.
- `weather`: the weather while it plays.
- `actors`: `kind` (a figure kind), `at`, `face`, `moves` (`t`, `to`, `speed`) and `plays` (`t`, `anim`, `dur`).
- `lights`: a lamp or a fire it is lit by (`at`, `color`, `power`, `reach`).
- `shots`: `dur`, `eye` and `at` (and `eye2`, `at2` to move to), `inside`, `title`, and the `line` said under it.
- `from`: the lore its words and places stand on; `new`: what is new.

Played once and saved (`long-account-seen-1` in the browser); Escape, Space or Enter skips; the book's Seen tab plays it again; `?noscenes` skips them all.

| File | Beat | Moment |
|---|---|---|
| `tower-fell.json` | W0 | The night the tower fell (sitting 137) |
