# The Long Account: sittings 81 to 92

Moved here from `docs/MASTER-PLAN.md` on 2026-12-15 (sitting 96) to keep the plan short enough to read in one go. Nothing is changed.

- **Eighty-first sitting (M3 begun): Z1 the highland edge, as one walkable country.** `node tools/gen_region.js z1` writes `data/regions/z1.json`: 67 places, 11 routes (2,018 m of road, 4,408 m of track). `region.html#z1` loads it as upland country, and all 11 routes walk end to end (now in the regular checks). **The climb:** the ground starts where the Bell Road ends (56 m, Coldbarrow) and climbs 70 m north to the rim's foot (`ZRISE` in `region.js`; new, because the lore gives no heights, only that the upper road is two days of climbing). **People** stand by their sheets (10 stood). Among them: Marget Sayle at her bothy, the Bloomery Company's carriers at the Greystair fork, the Company's gate-watch at Greystair's lower gate, and the Charter's Heirs. **Props:** the generic props draw where the sheets name them. They are the bothy's fire and stack, the look-outs, cairns and caches, the tenth tower's bell, steam out of the warm ground and the Charter Stones' post. Thirteen wayside places now draw what their sheets name:
  - the hewer half under the caps (z1-17);
  - the Company carrier with his heat-stones (z1-33);
  - the dead carrier with his frame (z1-58);
  - the dead pony with its load still roped on and gone through (z1-40);
  - the hewer's spare boots side by side on a wall (z1-41);
  - the slag lumps (z1-45);
  - the field wall something heavy went through (z1-46);
  - the split boulder and troll dung (z1-47);
  - the ogre's half-eaten kill (z1-50);
  - the ork's dropped cleaver (z1-53);
  - the salt-licked stones on the spoil (z1-54);
  - the Dropping Place's heap, with a cradle, a loom frame and stove plates (z1-27).
  The dead are drawn under cloaks, with no face. **Fixed:** "pack-straps" no longer matches the weir's "traps". **Left for the next sittings,** as lands, buildings or deeps: Z1's sixteen plans, which are the upper road, the venting slopes and the Bloom drifts, Kell Tor and its black tarn (17 rooms), Coldbarrow (8), and the twelve small sites (Marget's peat bank, the Warm Skeps, the Boiling Stone, the Slag Fall, the Warm Shieling, the Listeners' Cairn, the Downhill Den, the Dropping Place, the Ponies' Shelf, Wilmot's Fold, the Charter Stones and the Tower That Never Rang). Also left: the ledge and the bothy as Phase 1 built them; the warm ground drawn as its own (steam, still air in the hollows, the frost line); Z1's hunters (the walking bloom, the ogre, quarry-trolls, ork packs, goblins); and Z1's road beats. **New, for the owner:** the climb's figures; every prop's shape, size and count. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-second sitting (M3, second part): nine of Z1's twelve small sites laid as lands, each from its own plan and sheet.** `tools/gen_region.js` LANDS now lays Marget's peat bank (z1-4), the Warm Skeps (z1-8), the Boiling Stone (z1-9), the Slag Fall (z1-10), the Warm Shieling (z1-18), the Downhill Den (z1-25), the Dropping Place (z1-27), the Ponies' Shelf (z1-28) and Wilmot's Fold (z1-39). Each stands at its place, north up, at the plan's own scale; the Slag Fall is laid at 1.05 m a unit to keep the road off it. `region.js` has a new `buildZ1Site`, which draws what each sheet gives.
  - **The peat bank:** the cut's black face, a spade deep with its top cut square and turf on the moss above; the hump of turves under a roof of sods; the slane standing in the cut.
  - **The Warm Skeps:** eight straw domes patched with clay, each on a flat stone on three feet with a house mark cut in it, on a green strip where frost never lies.
  - **The Boiling Stone:** the wet slab over the vent, steaming; the iron pot chained to it on the side the plan marks; the hollow below, its air still under low mist that does not lift; the dead walker in it.
  - **The Slag Fall:** the black scarp; the grey fan of slag, 340 lumps with up to 60 dark lumps of slag-iron among them, and more slag-iron where the plan marks it. The goblins picking there wait for Z1's hunters.
  - **The Warm Shieling:** four low dry walls with no roof and a door gap on the downhill side; the crack across the floor with the hearth ring over it; the bench along the wall.
  - **The Downhill Den:** the gully's spoil; one low chamber in a spoil bank, its mouth facing downhill; the salt-licked heap; bones.
  - **The Dropping Place:** the cradle on its rockers and the loom frame, grey with ash; the stove plates half under it; the hewer's lamp on its side with its number tag. The heap that sitting 81 drew as a prop is gone; the land draws it from the plan.
  - **The Ponies' Shelf:** the cut back wall, with five iron rings leaded into it; pony bones under two of them; the carrier's horn on a nail.
  - **Wilmot's Fold:** the dry-stone ring with one gate, and the gatepost cut with notches.
  Each site's ground is tinted from its plan: the cut black, the slag grey, the ash pale, the warm strip green.
  **Not laid, waiting on the owner:**
  - **The Listeners' Cairn (z1-22).** A way crosses its plan's ground, so the generator scales it to nothing. It is left as the place it was.
  - **The Charter Stones (z1-59) and the Tower That Never Rang (z1-61).** Both came after the ways were drawn and have no way into them. The Charter Stones' nine posts stand "over a mile of moor", from a place on the zone's west edge. The Tower's sheet says 1 square = 10 m, which makes its stump 70 m across.
  **New, for the owner:** every size, count and colour above that the sheets do not give (the slab, the scarp's height, the hut's 5.2 × 4.2 m inside the drawn box, the gate's width, how many notches and bees are drawn, what lies with the walker, the lamp's brass tag). **Still left in Z1:** the frost line at z1-49; Kell Tor, Coldbarrow, the upper road, the venting slopes and the Bloom drifts; Z1's hunters and road beats. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-third sitting (M3, third part): Coldbarrow laid as a town at the atlas's size.** `tools/gen_region.js` LANDS lays the Coldbarrow plan at z1-30, the north gate, at the plan's own 5 m to a unit. That makes the town about half a mile across, as the atlas says: 784 m wide, running 656 m south of the gate. Three new LANDS options make this possible: `anchor` names the room a place stands at (here room 7, the gate); `through` lets a town's own street run through it; `inside` lets a place of its own stand within it. Z1's ground now runs south to hold the town. `region.js` draws it in `buildZ1Site`.
  - **The north wall:** walled on the north side only, as the sheet says, with an open south side. It is one instanced stone wall with its coping.
  - **The gate:** on the zone's road, two piers and a lintel. Inside, **SOUTH** is painted over it, and beneath that **TAKE NOTHING YOU CANNOT CARRY WHEN THE CART BREAKS**, worn.
  - **The warehouses:** four tall stone stores, each with a hoist beam and loading door high in its gable. The one at the plan's mark still has its chain hanging to the ground, with a crate.
  - **The lodging:** the plan's unnamed block is drawn as the town's lodging, which the lore lists among its buildings: four two-storey houses.
  - **The smithies' row:** a dozen forges standing cold, each with its chimney and a rack of marked tools. The fixed anvil stands in the open.
  - **The slaughter quarter:** four long low roofs on posts over the killing floors, the hanging racks with their hooks, the old blood channels to the grate, and the goblins' two nests.
  - **The fortified store:** walled and iron-shuttered, with a flat roof that lifts when you are inside. It holds the trough room with the door and the troughs, the stores, and the beds. **The storehouse remnant stands in it.**
  - **The street:** 56 frontage houses line both sides of the one street, with iron shutters on half their windows.
  The drains (the plan's sheet 2) are not built yet; they come with the deeps.
  **For the owner:** at the atlas's size the town runs 656 m south of its gate, but the zone sheet puts z1-31, "Coldbarrow's south road: on into Z2", 50 m south of the gate. It now stands on the town's street. Should it move to the open south side?
  **New, for the owner:**
  - every size, height, count and placing above that the sheets do not give;
  - which block of the store is which;
  - the lodging as the unnamed block;
  - the 56 frontage houses;
  - the paint's colour and wear.
  **Not reached:** the frost line at z1-49. Checks: routes z1 11/11 (the road through the town walks), z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-fourth sitting (M3, fourth part): Coldbarrow's drains below the town, and the frost line.** `tools/gen_region.js` lays the Coldbarrow plan's sheet 2 under the town on the town's own grid. This is a new LANDS option, `below.same`. The drains are drawn in `buildZ1Site` as the land's world below ground.
  - **The vaults:** six runs of brick vault, 2,292 m in all. Each has a wet dark channel down the middle and low ribs, and they run under the whole town to the stream. The plan's goblins' road runs along them.
  - **The ways down:** three grates. Two are the ones the town sheet draws, each joined by a short drain to the vault beside it. The third is the one the drains' sheet draws in the warehouses' yard. At each grate, Q goes down the iron rungs and E comes up, with grey light falling through.
  - **Inside:** the goblins' litter lies where the sheet marks their nests. At the outfall, grey daylight comes in over the stream.
  - **What changed for this:** `under` can now have several ways down and a floor that follows the ground above it, and Halwen's single stair still works as before.
  - **Not stood yet:** the drains' goblins (their sheet says "always"); they come with Z1's hunters.
  **The frost line (z1-49):** frost lies on one side and stops dead at a line across the slope; past it the turf is a shade greener. It is 2,600 rime patches, 140 m along the line and up to 32 m deep.
  **New, for the owner:**
  - the vaults' 1.6 m width and 1.5 m height, and their 3 m depth;
  - the two joining drains;
  - the lights;
  - which side of the line is warm (taken by rule as the side facing the middle of Z1's warm places, north-west);
  - the frost line's length, reach and look.
  **Still waiting on the owner:** z1-31's place, the Listeners' Cairn, the Charter Stones, and the Tower That Never Rang. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees; down a grate, along the drains to the outfall, and up again walked.
- **Eighty-fifth sitting (M3, fifth part): Z1's hunters, first part, the kinds already drawn.** Every Z1 hunts line was read: 30 zone places and 17 rooms.
  - **Goblins** stand by the general rule at seven places: the Dropping Place, the Iron Stair's foot, the goblins picking the Dropping Place over, the goblin's cache, the Tower That Never Rang (by night), the Slag Fall's pickings, and Coldbarrow's slaughter quarter.
  - **Counts from the sheets' own words:** a new rule, `huntCount`, reads "a dozen or so" as 12, "a pair" as 2, a number word as itself, and "a goblin" or "alone" as 1. Lines with no number keep the old rule (two, a pack four, a swarm five). So the Dropping Place's goblins are now a dozen, and a dozen were fought there to the end and won.
  - **Goblins in Coldbarrow's drains:** new. They stand below the town at the nest the drains' sheet marks, seen only below. Within 30 m along the vaults they come down the drain one behind another. The fight is the file in the vault, everyone on its middle line, as in Halwen's pipe. Fought and won (worth 100).
  - **Blind quarry-trolls:** now also stand at zone places with no country plan. One rests off the way at Quarry-troll ground (z1-26) and one on the high ground (z1-37), and they hunt by sound as on the Bell Road.
  - **Ork packs on the Greystair road (z1-5, z1-34):** two packs of four (new: the count and the ways they walk), one walking each way along the road nearest the place named for it, in silence. Their warning is the sheet's own words: "Ork packs on the Greystair road." "Ork packs, coming down" (z1-21) is a thaw line and waits for the thaw.
  - **Already standing from before:** the sinkbreath (z1-64) and the slabfleece (z1-65).
  **Not drawn yet,** each in the bestiary or its additions and waiting for its own sitting:
  - the walking bloom (the ledge, the Bloom drifts, the flower ground, the miner's dead);
  - vent-adders (Marget's peat bank, the warm crack);
  - pleatbacks (the Slag Fall);
  - the ogre (the lower slope, the half-eaten kill);
  - teal-guts (the west hollows);
  - marrowkites (the Iron Stair's foot).
  "Still air" (the Boiling Stone, the Warm Shieling, the sheep's hollow) is a danger of the place, not a beast, and is not played yet. **Fixed:** a comment had swallowed the check that stops a second ork pack on the same road. **New, for the owner:** the count rule; the drains' 30 m and their file; where near their places the two trolls rest; the ork packs' count and their two ways. Checks: routes z1 11/11 (hunters kept out), z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **Eighty-sixth sitting (M3, sixth part): the Blackfen Ogre.**
  - **The plan trimmed:** sittings 73 to 80 moved to `docs/SITTINGS-73-80.md`.
  - **The drawing:** all 116 frames in `art.js`, from the bestiary alone:
    - long arms, short bowed legs, the body carried forward and on the far knuckles when it walks;
    - hairless folded grey hide crusted with ash and old mud;
    - the head low between the shoulders, so it turns its whole body;
    - a broad nose with wide nostrils and a small dull eye;
    - a stripped tree limb for a club;
    - the cloth hood and rag of the Vault-born.
    It is drawn near 2 m and shown at 3 m (the bestiary's 2.90 to 3.20). There is no tusk or horn, and nothing of anyone else's ogre.
  - **Where it stands:** at its feeding ground on Z1's lower slope (z1-16). There is a trampled clearing ringed by its bone heap, with the iron it hoards: pots, kettle hats, chain. The half-eaten kill (z1-50) is its sign, so the two sheets are the one beast.
  - **How it hunts:**
    - It sees movement within 30 m, hears a run within 25 m, and smells a lit fire within 120 m or a wounded party within 60 m, though not in still fog.
    - Noticed, it comes, and every four seconds it charges head-down along its line at 8.5 m/s over up to 11 m. It cannot steer.
    - It hits stone and reels for 2 s.
    - It gives up after 20 m and never follows into a doorway.
  - **In the fight:**
    - Below half its strength it grows faster and angrier, not weaker (+2 to hit, +4 Dexterity, new).
    - The Z1 book says "Do not kill it", so it is never brought below 1 hit point. At its last strength it breaks off and goes back to its heap.
    - Fought once to that end: it took Rafe once, Rafe carries a wound that stays, and it is worth 450.
  **New, for the owner:** every line and colour of the drawing; all the distances and times above; the rage's numbers; the heap and the hoard. Checks: routes z1 11/11, z2 and z3 16/16 each, W0-W3, W10, W12 and W15 (and their lost tries), W22, lan, bank, index, play_fight 296/300, check_lore 0, check_hours agrees.
- **O40 and O41 recorded** (2026-12-14, after the owner's message at 16:33): W10's dog is the yellow one; Claude's decisions on the Bent Span, the Kin at the lodge, the Halwen mark, the Roofed Mile, the gravenback and every map disagreement; the owner's direction for the game's look, written as **V, the look pass**, then the deep polish run. Put to the owner: what follows from W11's two sides, and how Jude Marle, Sere and Harne die.
- **Eighty-seventh sitting (V, batch R, first part): the rulings O40 and O41 applied.** Recorded in `data/rules/the-rulings-applied.md` and `.json`.
  - **W10's dog** is now written as the owner's ruling.
  - **The Halwen mark** (`halwenMark` in `region.js`) is an open hand, palm out, holding three ears of grain upright. It is cut in each Halwen Stone's panel, and raised over Halwen's inner doorway as the household emblem, its fingers chipped away.
  - **The Mile's due:** old heels of bread lie in the recess by the south mouth, and the carrier in "The detour" leaves a fresh one.
  - **The third and fifth piers' places** (z2-14, z2-13) stand 12 and 22 m in from the south mouth (`MOVES` in `gen_region.js`).
  - **The Kin at the lodge:** the lodge's "five of the six, after the move" line stands once the story has W14, without Sere; before that they are at the glasshouse range. Checked both ways.
  - **Halwen's records tower** is narrow, 5.2 m across, with a newel stair.
  - **Coldbarrow's south road (z1-31)** stands at the town's open south side (`LAND_MOVES`).
  - **Built** (`buildZ1Ruled`):
    - the Listeners' Cairn, beside the road, felt-bound;
    - the Charter Stones, nine posts 200 m apart north and south, the fourth pushed over by the Heirs, the ninth with no crown, pick uphill and crown downhill;
    - the Tower That Never Rang, at 1 m a square, with its yard, waiting bell, stump, nine steps, poles and ladder.
  - **The still camera** can now be set to a fixed eye and target (`view.eye` and `view.at`), for stills only.

  **New, for the owner:** every size, count, look and setting listed on the page. The Charter Stones' line is set so the fourth lies by the Heirs, which puts the sheet's first post 600 m south of its zone place.

  **Not reached:** W23 at the Bent Span; Brackenreach and Low Harrow laid as lands (the rulings take effect there); the gravenback; road travel that keeps walking. These are R's second part.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W15 (and their lost tries), W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees.
- **O42 recorded** (2026-12-14, the owner at 17:25: "I will let you decide how they die. proceed"). The three deaths are decided as they were proposed. Jude Marle dies at the throat-height wire, at a run, in the Kin's trench (W13). Sere steps off the Grey Lash's frame, wide of the file, and the dogs take her (W14). Harne goes first into the den against Rafe's word, and Dack's arm is broken bringing him out (W16). W11's two sides are still open.
- **Eighty-eighth sitting (V, batch R, second part): W23 at the Bent Span, and the Godot bake workshop with the gravenback.**
  - **W23 "Take nothing you cannot carry"** is staged (`data/rules/the-bent-span.md`).
    - The Askes take the toll in work: free the fallen tree.
    - The company ties its rope to the tree's crown and hauls from a stake on the bank.
    - The tell (O41): the turf splits along the gorge and water seeps up. Edda calls the ground.
    - The company has 7 s to get off the bank. Then the debris lets go, the bank slumps, and the tree goes downstream with the rope.
    - The rope is spent, and the way north is found. The handcart, Lew's axe and the oil wait for Coldbarrow.
    - Anyone still on the bank goes into the gorge, and the try starts again.
    - w23 and w23lost are in the regular checks.
  - **The Godot bake workshop** (the owner, 17:36: "install Godot here and use that"; Godot's job is an art workshop):
    - Godot 4.6.2 is installed here, its download checked against the official SHA-512, and it renders Forward+ on Vulkan through mesa's lavapipe.
    - `tools/bake/` is a Godot project that builds a creature from simple solids with its own poses and photographs the 116 frames from the side in the game's layout (1.5 cm to the pixel, 12° above, the game's light).
    - `post.py` gives the frames `art.js`'s look: five tones, the 2 by 2 dither and the dark outline.
    - The game loads the PNG from `game/art/baked/` (`loadBaked` in `art.js`). No build step: the PNG is committed.
    - One creature bakes in under a minute here.
  - **The gravenback** is the first figure baked, from O41's look (`tools/bake/creatures/gravenback.gd`).
    - It ranges out of the quarry at z2-51 on a slow round, faces the company within 15 m, and keeps 9 m off.
    - Its fight and its giving ground, on the lore's numbers, come next.
    - **New:** its size, proportions, plates, poses, the round and the distances.

  **Next:** W13, W14 and W16 (O42), the gravenback's fight, then Brackenreach and Low Harrow, then road travel that keeps walking. After that comes V1, with more of the art from the bake workshop.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W15, W23 (each with its lost try) and W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees.
- **O43 recorded** (the owner, 18:14): W11's side *Thrust at the shape* plays as the novel has it, and *Wait for the light* is still unruled. The gravenback is to have a larger head, with a very muscular jaw and large teeth.
- **Eighty-ninth sitting (V, batch R, third part): W13 "The Kin", and the gravenback's head.**
  - **W13** is staged (`data/rules/the-kin.md`).
    - At night the six Kin stand in the wired trench along the back of Halwen's glasshouse range. Jude Marle walks with the company.
    - The tell comes at 10 m: wires at ankle height, and nobody shouts.
    - F lets Edda read the wires. Going near the edge first springs the ankle wire, and the try starts again.
    - Hesh gives the terms, and Rafe reads them back twice. Jude runs at the trench in the dark, and the throat-height wire takes him (O42).
    - Kett charges, and Rafe takes him with Let it come: advantage, +5 against 11, for two eights and 3. Hesh calls him back.
    - Saved: Jude Marle and Rafe's welcome above the yard are spent, and the Kin agree to go if all six go.
    - w13 and w13lost are in the regular checks. The story tests for W15, W22 and W23 now begin after W13.
  - **The gravenback** was re-baked to O43:
    - a broad skull with a heavy brow;
    - jaw muscles bulging behind a small, deep-set eye;
    - a long, deep upper jaw and a heavy lower one;
    - large pale teeth, the front ones longest;
    - a thicker neck. The body is set back 16 cm so the head fits the frame.

  **Not reached:** W14 and W16. They are next, then the gravenback's fight, and then W11 once its second side is ruled.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W13, W15, W23 (each with its lost try) and W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees.
- **Ninetieth sitting (V, batch R, fourth part): W14 "The approved load", W16 "The Fold", and the gravenback's fight.**
  - **W14** is staged (`data/rules/the-approved-load.md`).
    - By day the Kin go down the lower track to the Old Charcoal Lodge, with Sere carried on the Grey Lash's frame.
    - Rauth Kell lifts the child's bundle, and the load is approved.
    - Six Greymaw pace the file in the birch. The company must keep to the frame: going 16 m wide starts the try again.
    - A dog comes in low at the frame, and Edda's Set (F) takes it. Without the stake the frame goes over.
    - Sere drops the load and steps off the frame, wide of the file, and the dogs take her before anyone reaches her (O42). Then the whistle, and Hesh at Rafe: "Find him, Watch."
    - Saved: Sere spent; the second Bright Hour and five reaching the lodge found; Set learned. The second Bright Hour's light is not drawn yet (V3).
    - Birch now stands along the whole lower track.
  - **W16** is staged (`data/rules/the-fold.md`).
    - In Saint Vey's Fold's court the den goes quiet, and Harne wants it cleared. Going in first starts the try again.
    - Refused, Harne goes in anyway and is killed in the corridor, and Dack goes in after him (O42).
    - In the corridor, whoever is not back to back is struck with advantage. **The Crab** (`fight.js`), Rafe and Merrick back to back, strikes both ways; two Crabs bring the two out without clearing the den.
    - The Fold's masons build a drystone wall 24 m long and 2.2 m high in front of the packed door, and Brother Coll carries one stone to it.
    - Saved: Harne and Dack's arm spent; the hewer's lamp with its wick cut and the court walled found; the Crab learned. The lamp gives Edda a light again after W15. Brother Coll stands with one escort after this.
  - **The gravenback's fight:** `kinds.json` now has a block for it, the lore's numbers on the SRD 5.1 Giant crocodile's footing (`tools/gen_kinds.js` takes the lore's own numbers over a footing's). Pressed within 5 m it fights, and it withdraws by the lore's rules: at 55, at 27, and giving ground after losing 22. One fight played: it withdrew.
  - **New, for the owner:** everything under "Rule, new" on the two pages; the gravenback's 5 m, its footing, its tier and its counter.

  **Not reached:** W11 (its second side waits on the owner); Brackenreach and Low Harrow laid as lands; the keep-walking road travel.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W13, W14, W15, W16, W23 (each with its lost try) and W22; lan, bank, index; play_fight 296/300; check_lore 0; check_hours agrees. PR 122; game artifact version 1797294142-4b36.
- **O44 recorded** (the owner, 19:32): fights become the open rules' turns on an open field (initiative; speed, action, bonus action, reaction), with high ground for ranged blows and workings, the three's sheets, every roll on screen, actions and reactions, and the workings in a fight. This comes before everything else, as **T** (the turns): T1 the turns, the sheets and the rolls; T2 the workings and death in a fight; T3 the beats' fights, the joint acts and the formations moved over; then back to R (Brackenreach, begun on branch `v-r6`, then Low Harrow and the road travel that keeps walking).
- **Ninety-first sitting (T1): fights as the open rules' turns on an open field** (`data/rules/turns-on-the-field.md`).
  - **The rules** (`game/js/tactics.js`):
    - initiative;
    - movement by speed, with opportunity attacks;
    - the action, the bonus action and the reaction;
    - Attack, a thrown stone (the open rules' improvised weapon), Dash, Disengage, Dodge, Help (Count), Shove (Hook), a Readied stake (Set), Guard (the Protection style), Stabilise;
    - Second Wind, Action Surge, Rage and Reckless Attack;
    - critical hits, with 19 for the Champion;
    - cover from walls, the ground and bodies;
    - range;
    - high ground (O44: 2 m, new);
    - death saving throws.
  - **The sheets** (`data/rules/sheets.json`, P in the game): abilities on the standard set, saves, skills, Armour Class, hit points, attacks and each walk's gains. Where the slice's numbers differ, the sheet says so.
  - **On screen:** a rolls panel with every roll written out, the initiative order, a ring for movement and one for reach, and the turn's orders as buttons.
  - **Which fights:** every country hunter's fight now plays this way. The beats and the special fights keep the old way until T3.
  - `node tools/play_tactics.js 300` checks the rules. Against four Greymaw: 300 won, none stuck, the stone from the rise swayed by height 132 times. Against a troll: 35 won, 265 lost, 693 death saving throws.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; W0–W3, W10, W12, W13, W14, W15, W16, W23 (each with its lost try) and W22; a country fight played to its end in the new turns (tac); lan, bank, index; play_fight 296/300; play_tactics 300/300, none stuck; check_lore 0; check_hours agrees.

  **New, for the owner:** everything marked new on the page, the ability scores on the sheets, and the slice's numbers that the open rules would set otherwise.
- **O45 and O46 recorded** (the owner, 19:59 and 20:02), and the road map to play written above (PR 125). O45: the party learns workings by levelling; a vast assortment of gear found, earned and bought; proper floors indoors; the road map worked to the end, then the game put in front of him. O46: every blow has its weapon's weight; a great tree of skills from all the open rules give and this world's own; chained attacks when members stand close or one has a ranged weapon.
- **Ninety-second sitting (road map step 2, T2): the workings** (`data/rules/workings.md`).
  - Each of the three learns a working at level 1 and one at level 3 (O45; "two at most" kept). At level 3: Rafe the hush and Staunch, Merrick the steady hand and cold light, Edda the footing and the ward.
  - Four new workings for ruling: the hush, the steady hand, the footing, the listening.
  - In the turns: Staunch, the ward (a doorway and salt), cold light (the off hand, no shield), the hush (a Wisdom save, swayed by height), the steady hand and the footing.
  - Each working costs a hit die; with none left, a level of exhaustion. Hit dice show on the orders and the sheets and are kept between fights.

  **Not done:** hit dice coming back with rest; exhaustion's effects; workings used outside a fight.

  **Checks:** routes z1 11/11, z2 and z3 16/16 each; every beat test with its lost try; tac; lan, bank, index; play_fight 296/300; play_tactics 299/300 (300 troll: 29), none stuck; check_lore 0; check_hours agrees.
