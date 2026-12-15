# Fights as turns on an open field (O44)

*Played in `game/js/tactics.js` (the rules) and `game/js/region.js` (the field, the orders, the rolls panel and the sheets). Checked by `node tools/play_tactics.js 300` (and `300 troll`). The three's sheets are `data/rules/sheets.json`. On the open rules, SRD 5.1 (CC BY 4.0, see `NOTICE.md`). Everything not in the SRD's own words is new and waits on the owner.*

## The owner's word (O44, 14 Dec, 19:32)

The party moves about the field to gain advantage, and takes high ground for ranged blows and workings. The open rules' turns replace the timed gauge. Four things are shown first: the three's sheets; every roll on screen; actions, bonus actions, reactions, opportunity attacks, cover and range; and the workings used in a fight.

## What plays now (the first part)

- **Initiative.** Each fighter rolls d20 plus their Dexterity modifier, and turns go in that order, round after round.
- **A turn.**
  - The fighter moves up to their speed: 9 m (30 feet) for the three, and each kind's own SRD speed.
  - They take one action, one bonus action, and keep one reaction for the round.
  - On the player's turn, press the ground inside the pale ring to move. Buttons give the action and bonus action, and End turn passes. The red ring shows the fighter's reach.
- **Actions.**
  - Attack with each attack the sheet gives, within its reach. Merrick's bill reaches 3 m.
  - Throw a stone: the open rules' improvised weapon, 1d4 plus Strength, at 6 m normal and 18 m long range.
  - Dash, Disengage and Dodge.
  - Count (the Help action): the next blow at that foe has advantage.
  - Guard (Rafe): the Protection style. One blow at someone beside him is made with disadvantage, and it uses his reaction.
  - Hook (Merrick): a Shove at the bill's reach. Athletics against the foe's Athletics or Acrobatics; if it wins, the foe goes down prone.
  - Set the stake (Edda): a Readied attack. The first thing to come into her reach runs onto it.
  - Stabilise a dying friend: Wisdom (Medicine) against 10.
- **Bonus actions.**
  - Getting your breath (Second Wind, the Drilled): d10 plus level back, once.
  - Putting your back into it (Rage, the Strong-backed): +2 to her blows, and half harm from cuts, stabs and blows.
  - The second effort (Action Surge) gives one more action.
  - The heavy blow (Reckless Attack) is chosen with Edda's attack.
- **Reactions.**
  - Opportunity attacks: whoever leaves a foe's reach without Disengaging is struck. They are made for the player without asking (new).
  - Rafe's Guard, and Edda's readied stake.
- **Advantage and disadvantage.** Any of each cancels to a plain roll. Each reason is written beside the roll:
  - a Dodging target;
  - a prone target (advantage close, disadvantage at range);
  - a ranged attack beyond normal range, or with a foe in reach of the thrower;
  - Help;
  - Reckless Attack;
  - Guard.
- **High ground (new, O44).** A ranged attack or a working from 2 m or more above the target has advantage. One made 2 m or more up at the target has disadvantage.
- **Cover (new: how it is read).** Along a ranged line, a wall or the lip of a rise gives half cover (+2 AC). If two fifths or more of the line is blocked, it gives three-quarters cover (+5). Another creature on the line gives half cover.
- **Critical hits.** A 20 doubles the damage dice. For the Drilled at level 3, so does a 19 (the practised blow).
- **At 0 hit points** one of the party falls unconscious and makes the open rules' death saving throws:
  - 10 or more is a success; three successes and they are stable;
  - three failures and they die;
  - a 1 counts as two failures, and a 20 brings them back with 1 hit point.
  - The enemies' minds do not strike the fallen (new).
- **Every roll on screen.** The rolls panel shows initiative, every attack (both dice when there is advantage or disadvantage, the bonus, the Armour Class and any cover, hit or miss, each damage die), every Shove, every death saving throw and every Medicine check.
- **The sheets (P).** Abilities, modifiers, saves, skills, Armour Class, hit points, hit dice, speed, initiative, attacks and what each walk gives, for all three. Where the slice's numbers and the open rules disagree, the sheet says so (Merrick's and Edda's hit points, Edda's Armour Class).
- **The enemies' minds (new).**
  - One that bites or cuts closes on the nearest foe, or the weakest it can reach that turn.
  - One that strikes from afar keeps its distance and looks for higher ground. None of the kinds in the game yet has a ranged attack.
  - The lore's own ways still hold: the gravenback withdraws, the ogre grows angrier and breaks off, and most Greymaw packs break when one is badly hurt.

## Which fights play this way

Every fight with what hunts in the country: Greymaw, goblins, orks on the road and in their den, the quarry-trolls, the ogre, the gravenback, the peat-boar and the sinkbreath. Since sitting 93 (T3, first part), the special fights too: the gallery-crawler, the fluecowl, the clapperhang and the slabfleece.

Still played the old way until they are moved over: the story's beats (W0 to W23), the Causeway gap and Coldbarrow's drains.

## The special fights on the field (T3, first part; new, by rule)

- **Throw lime** (an action, at a kind the bestiary says fears it, within 4.5 m, one sack of what is carried). The thrower's next blow is at disadvantage: lime burns the thrower's eyes too. The gallery-crawler goes home. Where a beat says lime only holds it (W15), it is Blinded for two of its turns instead: its blows at disadvantage, blows at it with advantage.
- **The lamp at it** (an action, by whoever carries the lamp, Edda, within 6 m, at a kind that fears light). It loses its next two turns sidling out of the light.
- **Lamp oil and fire** (W15 only, after the lime, within 3 m). The lamp is gone; it goes up into the roof, burning.
- **A blind side.** Blows at the old ram from its right side, as it faces, have advantage. It faces the way it last moved or struck.
- **The charge** (SRD 5.1 Giant goat). On its first turn the ram runs (a Dash) at the nearest if a wall or a drop is at the company's side, and otherwise round the others at the farthest, from behind and with advantage. If it ran 6 m (20 feet), or came out of the run it began in the country, the ram does 2d4 more and the one it hits makes a Strength saving throw against 13 or is knocked prone. Edda's footing keeps her up.
- **Breaking off.** The clapperhang goes back up its rope, the fluecowl up the flue and the old ram back to the flock, each with its own line, when it breaks as a pack does.

## Not done yet

- **The workings in a fight.** None of the three knows one in the lore (`levels.json`), so the first that can be shown needs a companion who has one, or the party learning one. That is the owner's call.
- **The joint acts and the formations** as places on the field: Floor and Roof, the Crab, the Hang, the File, the Wall, the Wedge and the Ring.
- **The beats' fights**, moved over one at a time with their own counters.
