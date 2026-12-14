# The rulings applied (V, batch R, first part)

*This page records what the owner's rulings (O40) and Claude's decisions under them (O41) changed in the data and in the game, in sitting 87. Anything here not in O40, O41 or the lore is new and marked so. The data is in `the-rulings-applied.json`.*

## W10's dog (O40)
- **Ruling.** The dog the two notes call off at the Split Kiln is the yellow Greymaw with one white foot.
- **Changed.** `the-chalk-cut.md` and `.json` now give this as the owner's ruling, not a question. The game already played it so.

## The Halwen mark (O41)
- **Ruling.** An open hand, palm out, holding three ears of grain upright, cut as plain lines.
- **Drawn.** `halwenMark` in `game/js/region.js` draws the mark in two forms:
  - cut into a pale face as grooves, on the panel of each Halwen Stone (z2-37);
  - raised, as the household emblem over the inner doorway of Halwen House's hall, with its fingers chipped away (`lore/halwen-house.md`: "Someone has chipped away the fingers").
- **New.** These details are new:
  - the hand's proportions and the spread of its fingers;
  - the stalks rising between the fingers;
  - the creases of the palm;
  - the panel's size;
  - the emblem's size, 1.4 m square.

## The Roofed Mile (O41)
- **The Mile's due.** Carriers leave a heel of bread in the recess by the south mouth for whatever lives in the roof. That recess now holds four old heels, gone hard and grey-green, and crumbs.
  - In "The detour", the carrier now goes to the recess before he turns onto the sheep-track, and leaves a fresh heel there.
  - **New:** the count, the look, and that he leaves it in the scene.
- **The piers.** The zone sheet's places now stand at the atlas's count from the south mouth:
  - the third arch and the sheep (z2-14) at 12 m;
  - the fifth pier and the man beyond it (z2-13) at 22 m.
  - These had stood 70 and 150 m in. The sheep and the man were already drawn at 12 and 23 m.
  - The move is made by `MOVES` in `tools/gen_region.js`, along the straight line from the south mouth to the north mouth.

## The Kin at the lodge (O41)
- **Ruling.** Sere is the one of the six not at the Old Charcoal Lodge.
- **Played.**
  - The lodge's room sheet says "the Gutter Kin, five of the six, the lodge (after the move)". That line now stands once the story has W14, and Sere is not stood.
  - Until then, the Kin sleep at Halwen's glasshouse range by night.
  - **New:** that the move falls after W14.
- **Not yet.** W14 waits on the owner's word on how Sere dies. Until then the Kin are at the glasshouse range in play.

## Halwen House (O41)
- **The inner doorway** was already built by rule in sitting 65. The emblem now hangs over it as the lore says.
- **The records tower.** It is now drawn narrow, as the atlas says: 5.2 m across in place of the sheet's 9.6 m, kept against the door's side of the drawn circle.
  - Its stair winds round a newel, one tread missing near the top.
  - **New:** the width and the newel.

## Z1: Coldbarrow's south road, the Listeners' Cairn, the Charter Stones, the Tower That Never Rang (O41)
- **Coldbarrow's south road (z1-31).** It moves to the town's open south side, at the end of the town's own road nearest the plan's room 1, "The south road and the open south side". This is 2,136 m down the zone, where the sheet had it 50 m south of the north gate.
  - The move is made by `LAND_MOVES` in `tools/gen_region.js`.
  - **New:** the spot is set by rule.
- **The Listeners' Cairn (z1-22).** A waist-high pile of field stone, 2.6 m off the edge of the road that crosses its plan's ground.
  - Its top stone is bound in grey felt, tied round twice, and the felt is left folded under its edge.
  - **New:** the side, the distance, and the stones' count and size.
- **The Charter Stones (z1-59).** Nine squared gritstone posts, each a man's height, run north and south about 200 m apart, over a mile.
  - Each has black slag at its foot and orange lichen, a pick cut on its uphill face and a crown on its downhill face.
  - The fourth is pushed over beside its open pit, which holds slag and a wedge.
  - The ninth has no crown; its downhill face is dressed flat.
  - The line is set so that the fourth lies by the Charter's Heirs at their fallen post (z1-67), where the track from the Dropping Place meets the line. So the sheet's first post stands 600 m south of the zone sheet's place. The sheet is not to scale along the line.
  - **New:** that setting, the posts' size and the cuts' look.
- **The Tower That Never Rang (z1-61).** Drawn at 1 m a square from its sheet, turned so the masons' track comes in along the zone's track from Quarry-troll ground. It has:
  - the low yard wall, the lime pit gone hard, the banker stone and the heap of unused blocks;
  - the waiting bell standing on the turf under a rotten, holed canvas;
  - the stump: four walls to twice a man's height with the door arch turned, and nine steps up the inside that end in sky;
  - oak scaffold poles in their sockets and the ladder;
  - two blocks left on the track, and the sledge-way of worn turf.
  - **New:** the turn, the wall thickness, the arch's width, the stair's run, the bell's size, and where the lime pit and the heap lie.
  - Its knoll waits for the ground pass (V1).
- No door frame stands at these three places now: they are built.

## Not done in this sitting, and why
- **The Bent Span (W23).** O41 gives the tell, the fall and the rope. Staging the beat at the Span is its own work: the bank's split, its slump and the rope carried away all have to be played. It comes next.
- **Brackenreach and Low Harrow.** The rulings say which way the Salt Trace leaves and where the dry ways lie. They take effect when the two plans are laid as lands at the town and the drowned town. Neither is laid yet, and laying them is the next sitting's work.
- **The gravenback.** It still has to be drawn (116 frames) and set at Rook's Stair.
- **Road travel that keeps walking.** It has a sitting of its own.
