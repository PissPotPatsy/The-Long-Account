# The workings, learned by levelling (O45), and played in a fight (O44)

*`data/rules/workings.json`, beside the approved eight in `data/things/crafts.json`. Played in `game/js/tactics.js` (`work`, `chill`, `letGo`) and `game/js/region.js` (the orders and the sheets). Checked by `node tools/play_tactics.js`.*

## The owner's word

O45: "yes all the party members need crafts that they can learn from leveling". This sets aside the lore's "never from levels". The lore's "two at most" is kept, so each of the three learns a working at level 1 and another at level 3 (new). One learned on the road, a long rest with someone willing, as the lore has it, counts toward the two. The canon limits stand: small, spoken, paid in warmth, and none does what the lore says no working does.

## Four new workings (new, waiting on the owner)

- **The hush.** A low word said at one beast within 6 m, the way a drover speaks to a dog that has forgotten itself.
  - The beast makes a Wisdom save against 8 + proficiency + Charisma.
  - On a failure it is frightened of the speaker until the end of its next turn: its attacks are at disadvantage, and it comes no nearer.
  - From clearly higher ground it saves at disadvantage; from clearly lower ground, with advantage (O44).
  - People are not touched by it.
- **The steady hand.** A word in the ear of a friend within 1.5 m, as a bonus action. It adds 1d4 to their next attack.
- **The footing.** Said to the ground under the speaker's feet, as a bonus action. Until their next turn they cannot be knocked down or moved.
- **The listening.** An ear to stone or water. For a minute the speaker hears through 3 m of stone or 9 m of water. It is not used in a fight.

## Who learns what

- **The three (new).**
  - Rafe: the hush, then Staunch.
  - Merrick: the steady hand, then cold light.
  - Edda: the footing, then the ward. The owner said yes to the ward for her.
- **Each walk's list** is in the JSON.

## In a fight

- Every working is spoken, so it is heard, and the rolls panel gives how far.
- Each costs one hit die (the chill). With none left, the speaker takes a level of exhaustion instead.
- The hit dice left are on the orders and the sheets, and they are kept between fights.
- What each does:
  - **Staunch** makes a dying friend stable, and the speaker cannot Dash again before a long rest.
  - **The ward** needs a doorway no wider than 3 m and a measure of salt. For twenty rounds no beast crosses the line.
  - **Cold light** is held in the off hand, so Rafe has no shield while he holds it.
  - **The hush**, **the steady hand** and **the footing** are as above.
- In 300 fights against four Greymaw:
  - the hush was tried 460 times and took 170;
  - the steady hand was spoken 533 times;
  - Staunch was spoken 4 times.
- Against a troll, Staunch was spoken 129 times.

## Not done yet

- **Hit dice back.** A night asleep by a fire is to give back one hit die each (new), but that is not wired to rest yet. Until it is, hit dice come back only when the save is cleared.
- **Exhaustion.** It is counted, but its effects are not played yet.
- **Outside a fight.** The workings are not yet used there: Kindle at a cold fire, the listening at a wall, and the stilling for stealth.
