# Party talk

`party.json` holds what the three say on the road and shout in a fight. Every line is new and waits on a ruling, except those marked `lore` (Edda's, from `lore/godot-people.md`) and `novel`. The engine is `game/js/talk.js`: words over the speaker, no sound yet.

- **On the road:** one exchange every 22 to 38 seconds while the party moves, chosen by where it is (on a way, off the ways, near a place). No exchange repeats until all have been said.
- **In a fight:** each shout hangs on something the rules have just done: a count, a guard, a hook that lands, a wind-up, a blow taken, someone down, the Hang, a change of formation, the cough.
- **The call-out (a new rule):** when an enemy leaves the file to go round, the rearmost of those behind the front who is not winding up a blow shouts it, and it is no surprise when it arrives. If nobody is free, or a cinder-squall or a miasma is on, nobody calls it; Edda's Call is then the remedy.
- **Weather:** nobody banters in a cinder-squall (nothing is heard) or in the Dead Calm (everything is).
