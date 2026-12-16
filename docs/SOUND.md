# Sound (sitting 120)

Every sound in the game is made in code in `game/js/sound.js` with the Web Audio API, from oscillators, filtered noise,
envelopes and a room made of decaying noise. No sound file is loaded, and nothing is copied from any other game or story
(O22). The synths are plain functions of `(ctx, out, t, options)`, so the same code plays in the game and renders offline
for the checks and the listening file. Every pitch, length, loudness and rate is new and is the owner's to rule.

## What the lore decides

- **The orks make no calls** (bestiary: "Orks make no calls near the hills"; "the den goes quiet before you see it"). In a fight
  only their gear is heard: shields and cleavers.
- **The Greymaw** are wild dogs. Their sign is "a howl answered from two directions". At night and in the frost, on the open fen and
  the Bell Road, a far howl sometimes comes from one side and is answered from another. In a fight they snarl and yelp.
- **The Gallows Herons** scream when anything is dying. In the fen, when a fighter goes down and the herons are out, one screams.
- **The quarry-troll** brings both fists down on the spot. **The ogre**'s sleeping breath carries across a clearing.
- **The gallery-crawler**'s claws click, its nose is wet, and fire makes it cry out.
- **The slabfleece**'s fleece clacks like boards. **The goblins** are quick feet and squabbling. **The gravenback** has a jaw-clack
  and a low rumble (new: the lore gives it no sound).
- **The bells of the Bell Road are not rung.** Edrin's bell is wrapped, the chapels' bells were buried or left, and the clapperhang
  drops on whoever rings. The only bell heard is the Bell Pool's: "on still nights a bell sounds from under the water"
  (`lore/atlas/2-the-blackfen.md`). Below in the Burning Bank, in the Calm at night, it sounds now and then, low and muffled.
- **Hearing follows the weather's numbers** (`data/weather/fen.json`): ashfall 1, miasma 0.7, sleet 0.85, hoarfrost 1.25, the red
  wind 0.6, the Calm 1.6. They set how far a sound carries. The miasma and a roof also take the top off every sound.
- **The workings are spoken** (`data/things/crafts.json`): a breath drawn and given up, and a low hum as the warmth goes. No words.
- **The Burning Bank**: "Sound dies in the ash." Footsteps there are soft.

## What plays

| Where | What |
|---|---|
| Feet | Each of the three, paced to walking and running, by the ground underfoot: the fen's peat, the Causeway's stone, flags and boards indoors, the Bell Road's turf, the highland's scree, the uplands' gravel roads, water (wading). After sleet (sitting 119's wetness) a wet suck, and now and then a puddle. |
| The weather's bed | Ashfall: the hush of ash on everything. Miasma: a close, damp stillness and drips. Sleet: hiss and patter. Hoarfrost: ice ticking, a beam creaking in the cold. The red wind: a roar in gusts and cinders crackling. The Calm: almost nothing, so far sounds carry. Indoors the bed thins. |
| Fires | The nearest open fire breathes and crackles, louder as you near it, from its side. |
| Water | Lapping where a ring about the lead is water. |
| Doors, stairs | A door going in and out of a building; boards on a stair when the floor changes. |
| Fights | The swing's air grows with the weapon's weight (`gear.js`'s `blowOf`). The hit lands at the strike's time, with a shield giving iron and wood; a miss is only air. Bows twang; slings whirl and loose. The beasts by their entries. A body falling. |
| The rest | A level gained; the book's page; on the title page only the ash falling, very low. |

## Using it

- Sound wakes at the first key or click, as browsers require.
- **M** turns it off and on.
- The volumes (all, sounds, music) are on the title page under How to play, and are kept in this browser.
- `?nosound` gives none at all.

## Checks

- The listening tour is rendered offline in headless Chrome (`OfflineAudioContext`) from the game's own code: no NaN, a peak of
  0.82 (no clipping), and sound in every second where sound is due.
- With sound on, W15 played to the same end as without; its fight played 5 beast sounds, 3 swings and 5 hits, and the walk played
  39 footsteps.
- The cost of ten render steps with sound on and off is within the run-to-run spread on this software GPU.

## Not yet

- The people's voices: none. The game's words are read, not spoken.
- Beasts that have no fight of their own yet are heard only when they fight.

# The score (sitting 121)

`game/js/score.js`: music made in code with the Web Audio API, from a reed, bowed strings, plucked strings, a low drone, a skin
drum and a struck-metal colour used sparingly. It is generative: short phrases are built from each country's own cell and varied
(moved up or down the mode, reversed, mirrored, cut short, stretched), with long rests between them, so it never loops. The drone
breathes with the phrases and all but stops in the rests. Nothing is copied from any game, film or song (O22). Every cell, mode,
tempo, instrument and rate is new and is the owner's to rule.

| Country | Key and mode | Lead | Under it | Tempo |
|---|---|---|---|---|
| The fen (Z3) | D, aeolian | a reed | low drone, bowed strings | slow (50) |
| The Bell Road (Z2) | A, dorian | plucked strings | bowed fifths; no bells, because the lore rings none | walking (66) |
| The highland edge (Z1) | E, aeolian, high | bowed harmonics | sparse; now and then struck metal, a hammer on a wedge rather than a bell | 56 |

- **Night** is slower and darker, with longer rests.
- **The weathers turn it:** thin in ashfall; low and close in the miasma; high and sparse in the frost; driven in the red wind; and
  almost nothing in the Calm, because the Calm is when everything is heard.
- **A fight** adds a dry drum and a low ostinato that rise with the threat: a small pack, a big pack or a set fight, and a troll,
  ogre, gravenback or the roof-thing. It falls away after.
- **Each staged chapter** has its own colour (`BEATS` in `score.js`). Two are silent on purpose: Lime, where the troll hunts by sound,
  and the Fold, where the ork den goes quiet. The Last Gardens is lower and slower. The third arch has a wrong high cluster.
- **A chapter's end** has a slow close. **The title page** states the fen's cell once, then turns it.
- **Quieter** in a room; quieter still below in the Burning Bank.
- **Kept out on purpose:** no two-note whistle anywhere in the music. The whistler's two notes are a sign in the story (chapters 1, 9
  and 10) that stays open.
- The music volume is on the title page; M mutes everything; `?nomusic` turns only the music off.
- **Checks:** a four-minute tour rendered offline from the game's code (no NaN, peak 0.33); W15 played to the same end with music on;
  the cost of ten render steps is within the spread.
