# Canon sheet: the facts every Ashen Wilds file shares

**Status: PROPOSED** (2026-11-05, revised 2026-11-11), like everything in `docs/worldbuilding/`.
This sheet does not make anything canon by itself; the owner does. It exists so that this
repository's game (The Long Account, first person: owner decision O5), the retired isometric
Ashen Wilds game, the browser prototype (`Grim-Dark-Ashen-Wilds-`) and every lore file tell the
same story.

**Precedence.** (1) The owner's explicit decisions. (2) What the retired isometric game showed its
players, marked *(in game)* below: the README premise, item and background text, enemy doc
comments, banners. That game is no longer in this repository (O5; its code is on the branch
`archive/isometric-prototype`), and what it showed stands as lore. (3) This sheet. (4) The other
files in this folder. When a lower one disagrees with a higher one, the lower one is corrected.

**Where the files came from.** The 24 files listed in `README.md` under *Previously preserved*,
*Remaining conversation material* and *Bestiary* were copied unchanged from the browser
prototype's `docs/worldbuilding/` (its commit `7afd805`, 2026-11-05). The files listed under
*Godot additions* in `README.md` were written for this repository to fill the gaps the archive
left: the kingdom, the Breaking, the thirty years, Act I as it is built, the people of the Godot
game, the acts, and texts the game can show.

## Owner decisions (CONFIRMED)

| # | Decision | Date |
|---|---|---|
| **O1** | **Only humans are people. Everything else is an animal, a lizard, a fish or a monster.** Goblins, orks, ogres, trolls and every other creature have no language, names, culture, faith, bargains or society. They can be cunning, can use stolen tools and weapons and can hunt in packs, but they are beasts. Every companion, faction, quest-giver and playable background is human. | 2026-11-05 |
| **O2** | **The names the Godot additions invented are kept**: the Kingdom of Orlen, Wexhaven, slag-iron, the five Highland Citadels (the Slagcrown, Greystair, Dunmarrow, Hob's Height, Kell Tor), the Slag-Lords, the Black Seam, Slag-Lord Cerrin Vane, the Breaking and S-dating, the Flight South, King Aldric IV, the Causeway Watch. | 2026-11-05 |
| **O3** | **The wider-world decisions D1 to D11 in `the-round-and-the-long-account.md` are approved.** The follow-up game is titled The Long Account. Its look is first person, low-resolution 3D with painted people. The royal fleet is found in pieces in the south and the King is never proven; fact 8 stays true as what the Blackfen knows. There is a second wall, at the White Deeps, which adds evidence and settles nothing. Marget Sayle (one of the four who came back from the survey), Edith Brode (Ancel Brode's granddaughter) and Prior Lambert Strand (Abbot Hamon Strand's nephew) exist. The Collectors are agents of the Exchange at Port Sable, and the priests claiming southern appointment are sent from Vauclere. The game is for up to four players. People are drawn and beasts are modelled. Microphones as noise in a Dead Calm are optional and off by default. Whether the cough is catching is left open. The game opens with a prologue on Orlen's highland edge (D11). Everything else in that file stays proposed. | 2026-11-11 |
| **O4** | **Small magic exists.** Minor spells of varying uses and powers, and runes and magic on weapons, are part of the world (D12 in `the-round-and-the-long-account.md`). This amends the tone rule below, which used to read "no spells, no glowing runes". As proposed in that file: spoken *workings* and *marks* cut into slag-iron; every one is small, is heard, and costs the one who speaks it; anyone can learn one and nobody is chosen; only people work them (O1); none feeds anyone, clears a lung, raises the dead or shows the future. **Prophecy stays out**, and the three unsettled questions (who made the Vaults, what the orks fled, why the Unnamed rise) stay unsettled. The retired isometric game showed no magic; see *Reading the older files* below for why the older files never mention it. | 2026-11-11 |
| **O5** | **The isometric Ashen Wilds game is retired, and this repository's game is The Long Account** (D13 in `the-round-and-the-long-account.md`): first person, in the look of the Shattered Octave build and the owner's key painting. The old game's code, assets, tests, tools and production records are removed from `main` and kept on the branch `archive/isometric-prototype`. **All of the lore is kept**, and is read in line with O3 and O4 as set out under *Reading the older files* below. | 2026-11-11 |
| **O6** | **Everything proposed for the ledge, the bothy and their people is approved** ("all proposed is greenlit"): items P1 to P16 and P18 to P26 in `ROADMAP.md`. As hard facts: it is the first week of the thaw of S.30 (S.31 until O11 moved it); **six** went through the breach with Ebba Cray and four came back; the Slagcrown is named for the spoil heaps that stood round its pitheads "like a crown", and it lies due west of Orlen's highland edge, a day and a half on foot; the highland edge builds in field stone laid dry under turf and heather, one low room, one door, no window on the weather side, an open hearth with no chimney; Marget Sayle is called the Receipt-Wife to her face and heard of the south's digging from a reaver who thought her deaf; the game's rain is this world's Sleet and its snow is Hoarfrost; the glim mark is a small pale-blue sign near a blade's guard; the game's mark is the coal sun. **P17 (that the coal sun hangs still) was not approved:** the sun moves. | 2026-11-12 |
| **O7** | **The walking bloom hunts on the highland edge.** It is the thing that hunts by sound in the game's first place. (A walking bloom is not a beast: it is a body. `the-smothering.md`.) | 2026-11-12 |
| **O8** | **The sun's day is approved** ("yes the days are perfect"): items P27 to P32 in `ROADMAP.md`. The sun crosses the sky. After the first day, of every twenty days about five are coal days (the dark disc all day), eleven are coin days (a pale disc behind the ash, grey daylight) and four have a clear noon, from about ten in the morning to half past two, when the sun burns through and things throw shadows. Which day is which is fixed by the day's number. Every sunset and sunrise shows the coal sun. By daylight the far haze is dun. | 2026-11-12 |
| **O9** | **Beasts are modelled** (D8 stands; ruled against the build brief's "one painted picture" for creatures), on condition that they look far better than the first sketches. The walking bloom is modelled too, though it is a body and not a beast. Living people stay painted. | 2026-11-12 |
| **O10** | **All proposals are accepted, across the board** ("I accept all proposals across the board"), 2026-11-19. This approves: the proposals of Phases 4 to 8 in `ROADMAP.md` (P33 to P70); the warning book of S.30 (`the-warning-book-s30.md`); every placement on the Chart of the Round; the whole atlas, now in `atlas/`, with its scale (`atlas/1-scale-and-distances.md`: the pace table, Orlen at about 250 miles each way, the scarp at about 60, the Bell Road at 96, the Causeway at 60, the walk south taking the whole thaw, built places at true size and open country at one tenth); the novel's proposals N1 to N20 (Rafe Sedley and Merrick Thwaite are canon); the rulings rows of the roadmap sheet; and the fill-in the owner asked for the same day, a full entry for every person and place (`people/`, `atlas/9-the-wilds-between.md` and the expanded atlas entries). Lines marked *(new)* record where something came from. **Not settled by O10**, because they are questions rather than proposals: Q2 and Q4 below, the opening view, the novel's date knot and title, and whether Rafe Sedley is the deserter on The Long Account's ledge. | 2026-11-19 |
| **O11** | **The open questions, ruled** ("lets go with D ... I will go with your recommendations"), 2026-11-19. **Mara Venn and Harl (Q2):** the faction bible is lost (it is in no branch or history of Ashen-Wilds or Grim-Dark-Ashen-Wilds-, and in no saved chat); its road-carrier Mara Venn and its elderly Harl the Toll-Keeper are retired with it, and the Merewick Mara Venn and Harl are the only ones. **Odo Starke's route:** the three came up from the south fen, by the Watchhouse, because the Corpseway to Saint Orra's Steps starts at its parish end; they died in the autumn of S.29. **The opening view:** a look is the Slagcrown held near the middle of a player's view for about two seconds, added up; every player needs their own, alone or in company. **The dates:** the tower fell in the autumn of S.29; the novel is the winter of S.30; *The Long Account* opens in the first week of the thaw of S.30, a week after the novel ends, and its last scene is the thaw of S.31 (this moves O6's "thaw of S.31"; the calendars move with it: Year 411 of the Compact, the 21st of Ysabeau, L.30). **The novel's title:** *Held the Gate*. **Rafe Sedley** is not the deserter on the ledge: at the thaw he is at the Watchhouse with the muster book; the ledge's old deserter is another Watch man, and Watch issue swords carried glim marks. | 2026-11-19 |
| **O12** | **Two questions from the lore review, ruled** ("the book does carry his name. keep it as fact"), 2026-11-21. **The warning book's entry 30** carries Rafe Sedley's name: *Sealed. We do not know against what. R. Sedley*, with M. Reeve's fair copy under it, in the game as in the novel, though the game's player is not Rafe. **The Kings' Barrows:** it is fact, and not only what Whitlow Grange believes, that the Unnamed have walked at the fifth barrow since robbers carried off its name-stones in S.12. That is what happened at one grave; why the Unnamed rise stays unsettled. The same day the owner accepted the review's corrections (pull request 58): Citadel work is two centuries old, not three, since the Citadels date from about S.-200. | 2026-11-21 |
| **O13** | **The Flash roadmap's proposals are approved** ("I accept all proposals"), 2026-11-23. This approves P71 to P86 and the ten first cards, and confirms O11's opening look as the prologue's first beat: the Slagcrown held near the middle of the view for about two seconds, added up, alone or in company, before any prompt. The look is built as Phase 11 (`js/opening11.js`); its co-op half waits for the two-player phase. | 2026-11-23 |
| **O14** | **Start with torches** ("start with torches the lanterns should be findable or buyable"), 2026-11-23. Every traveller starts with the kit's Pitch Torch; a horn lantern is found or bought. Built as Phase 38. Then ("she will give it to you. I approve of the rest"): Marget Sayle gives you her lantern, and P-T2 to P-T5 are approved. |
| **O15** | **The world's scale: the hybrid** ("I like the hybrid idea a lot lets go with that ... I do not want to be on the small side. I approve"), 2026-11-23. The atlas stays the true map. Each region (the Bell Road country, the Blackfen, the Downs, the Citadels, and so on) is built as one dense walkable zone of roughly a square mile, its places drawn closer together than the atlas's miles; the long hauls between regions (the Salt Trace, the sea) are travelled on the Chart. Something to see, find or fight about every 30 to 60 seconds of walking. More places may be added; the world should not be on the small side. The zone sizes and the squeeze ratio are to be proposed for a ruling. |
| **O16** | **The zones are approved** ("i approve"), 2026-11-24: ZP1 to ZP30 in `ROADMAP.md`, as written in `atlas/10-zones.md` (pull request 68). Eleven zones: the highland edge and the ledge (1,536 x 1,536), the Bell Road country (1,536 x 2,688), the Watchhouse and the Causeway (2,688 x 1,152), the Blackfen's drowned middle, west and south (2,304 x 1,536), the Drowned Measures as their own zone a day off Rook's Stair (1,536 x 1,536), the Salt Trace and the Downs, Wexhaven and the Burned Quay, and four landfalls of the Round (1,536 x 1,536 each), and the Citadels and the north (3,072 x 1,536). Zones are built as connected maps of at most 384 x 384 until the renderer streams; great complexes stand at true size in their own maps; leaving a zone by another threshold books its road's atlas days, so the walk south stays 28 days; the Roofed Mile is drawn at a third of its length and Milebank at half; the carrying line is counted from the fen; the fifty new small sites, the wayside kinds, the Chart units and the four Chart distances the atlas did not give are canon. **Wexhaven** takes the standard zone size; the city's own extent inside it stays unset. |
| **O17** | **One map's size and how a region is built** ("I approve"; then "everything that was done and proposed last night in all 5 chats I approve of"), 2026-11-24, approving E1 and E2 of `docs/engine-limits.md` (pull request 67). E1: the largest single map is 384 x 384 cells, 512 x 512 at most. E2: each O15 region is built for now as connected maps of at most 384 x 384, joined at natural thresholds (a pass, a gate, a stair, a bridge); streaming the map in chunks inside the renderer becomes a numbered phase, after which a region can be one map. A coarser cell is not used (a person is one cell tall). Measured on a software GPU only: re-run `tools/limits.js` on real hardware when that phase is planned. |
| **O18** | **Last night's other proposals are approved** ("everything that was done and proposed last night in all 5 chats I approve of"; then "yes" to the answers below), 2026-11-24. This approves: Marget Sayle's line when she gives you her lantern, *"Take the lantern. A torch shows you to everything on that shelf."* (Phase 38, pull request 66); the prologue's end card and its words (Phase 39, pull request 69); P39-1, the Account opens with X (A walks); P39-2, with Marget on your arm E acts on a door, the bar or another person, and lets her go only when she or nothing is in front; the walking bloom keeps its chase during the carry, as built: it hears you and may follow you up the ramp; and the lore pipeline's LP1 to LP11 (`docs/pipeline.md`, pull request 70). Where an LP asked a question: LP3, the gazetteer's 133 stay the list of places; LP6, a place with none of the atlas's six kinds is left without one; LP7, the ledge and the bothy get atlas entries; LP8, the Bloom Quarters are two places, Port Sable's and Marlstow's lower town. |
| **O19** | **The highland edge is to be an open world, without ridges between its maps** ("eventaully I do not want the ridges hence the open world I want. everything else is fine"), 2026-11-24, on Phase 40 (pull request 73). P40-1, P40-2, P40-4, P40-5 and P40-6 in `ROADMAP.md` are approved: the two maps' names, the stand-in ground, the gap down from the ledge and the cleft in its crag, the carter keeping up, and the notch's words. P40-3, the band of rock along every map edge with its cuts and notches, stands only until it can go: a zone is to be walked as one open country, with nothing between its squares. That needs the renderer to stream a zone in chunks (E2 under O17), which becomes the way to build zones. |
| **O20** | **The map design pass is accepted** ("I accept proposals and proceed"; "I accept all, proceed"; "I accept all"), 2026-12-13. Every location on the map has a floor plan and its detail (materials, how it is built, inside and out, colours, roads and ways, rooms) in the Artifact "Ashen Wilds floor plans"; the written half is in `map-design/`. Accepted with it: sixteen new zones for the country that was off the map (`map-design/zones-extra.md`), a written entry for every smaller spot, and the drawings' corrections from the atlas. Three questions the drawings raised were left to Claude ("I will let you decide what that means"): the Last Gardens' apple tree is on the south-facing wall, the Dry Table has two boards by the door and the correction board apart, and the Trackway's planks run into the Bell Pool as far as anyone has followed them. Wexhaven's zone squeezes the city about one to three (decided by Claude at the owner's word; the owner can overrule). |
| **O21** | **No empty country: more ruins, ancient sites and hidden things** ("spread out the locations more so that there are not huge swaths of land empty or add in more ruins, ancient sites, hidden mysteries etc. Follow what we have in the story and the lore Bible"; then "I approve"), 2026-12-13. Ninety-three new small sites and 129 wayside rows are added to the sixteen full-size zones (`map-design/zones-more.md`, `map-design/moresites.json`). No accepted place was moved. No named person was added. Four cairn spurs leave the rim or the Cairn Line into the Scald and end at their sites; the Scald is still crossed only by the Cairn Line. |
| **O22** | **Everything looks unique to this game** ("everything in this game should look unique to this game, never design anything that looks like something else from another game or story"), 2026-12-13. A standing rule for every design from this date. Whether it reaches back to the goblin, ork, ogre and troll of `bestiary.md` has not been ruled. |
| **O23** | **Sixty-seven new creatures are accepted** ("add many many many more of each including insects"; "come up with detailed depictions for each as well as their temperaments, full lore and details"; then "i approve of all, keep all"), 2026-12-13: 6 monsters, 13 animals, 12 birds, 9 lizards and other cold-blooded things, 10 fish, 17 insects and small things, in `bestiary-additions/`. O1 holds for all of them. `bestiary.md` and its seventeen-row table are unchanged. Nothing lives in the White Deeps; the three shut doors stay shut. |
| **O24** | **The reed-jaw is a lizard** ("the reed jaw is a lizard"), 2026-12-13. The lore names it and leaves it undescribed. A full body, beyond the atlas's own lines, was proposed in `bestiary-additions/reed-jaw.md` and accepted the same day (O28). Lizards and other cold-blooded things: 2 before the bestiary additions, 11 with them. |
| **O25** | **The repository's home is `PissPotPatsy/Ashen-Wilds`** ("pisspotpatsy is the new home"), 2026-12-13. The whole history and all 58 branches were pushed there from `dribblejerp-KlunkDunker/Ashen-Wilds`, which is no longer written to. The tag `playtest` (commit 9e649bf) was not carried by the session that moved it; the commit is on the branches. The Pages address and the Pages workflow still name the old home. |
| **O26** | **People are to be added** ("yes add people"), 2026-12-13. Fourteen hostile bands and 69 named people were proposed in `people-additions/` and accepted the same day (O28). `people/README.md` is not yet updated. |
| **O27** | **How the game plays, looks and is ruled** ("i want to create a game that plays like Chrono trigger but has updated graphics like the new final fantasy resonance game, plays like Chrono trigger and uses dungeons and dragons 5th edition rules"), 2026-12-13. Read with O22 as: the play (a party on the field, fights where you stand, no separate battle screen) and the fidelity (pixel-art figures in a lit three-dimensional world) are the models, and no design of either game is copied. Only the fifth edition's open reference document may be used. The owner then ruled: "this is the long account" (O28). |
| **O28** | **Everything proposed to this date is accepted, and the game is The Long Account** ("I accept all proposals and I approve all rulings. this is the long account."), 2026-12-13. Accepted with it: the 14 hostile bands and 69 named people of `people-additions/`; the reed-jaw's full entry in `bestiary-additions/reed-jaw.md`; the 33 hunting grounds of `map-design/zones-beasts.md`. The owner also asked for: every area to have its own lore, characters, quests, side quests, shops, people, dialogue and cutscenes; hundreds or thousands of things to wear, wield, make, eat and drink; more of the story written where the game needs it; and a new public repository for the game, separate from this one as far as gameplay goes. The plan for that work is the project doc `claude/long-account-master-plan.md`. |
| **O29** | **The first draft of *Held the Gate* is approved** ("I approve of all"), 2026-12-13, 21:59 Detroit time. The novel's first draft (thirty chapters, about 161,000 words), everything it invented, all ten of its departures from the approved beats (its length; the listeners' second way in at the foot of the scarp; the order of events in chapter 27; the knock without the Roofed Mile comparison; Rafe seeing the breach; Gil's bench; the Bright Hour at evening; Rafe saying "Look at that"; the muster lines and Margery's note under them; Merrick's refrain), and the party and encounter sheet for the turn-based, party-based game. The new people, places and things are listed in `held-the-gate.md`, sections 1 to 5. The manuscript is in the Claude Doc "Ashen Wilds: the novel (the winter of S.30)", not in this repository. | 2026-12-13 |
| **O30** | **The audit's five proposals are approved** ("I accept all proposals. Lets bring the action, mystery, pacing, emotions and game fit up to 10/10"), 2026-12-13, 22:24. A prologue, "The Squall" (the night the tower fell); the old grey-jawed ork with the white eye and the lord's long shield as a recurring enemy and the last fight (chapter 29); a plain cause for the bright blade (chapter 26); the named drills as the party's joint acts (Front and Second, Let it come, the Crab, the Long Swing, Set, Floor and Roof, the Calls, the Hang, Under water, the Signs); and the second-draft guide as the book's voice. The owner set the feel in his own words: "deadly and dreadful maybe with a glimmer of hope at the edges", "both deadly and beautiful", with Dark Souls and Elden Ring as the feel to aim at. O22 governs: their craft is taken, never a name, place, creature or line. | 2026-12-13 |
| **O31** | **The second draft of *Held the Gate* and everything it invented are approved** ("approve all"), 2026-12-13, 23:54, after a cover-to-cover read. The second draft (a prologue and thirty chapters, about 175,400 words) is the novel's text of record. Approved with it: every particular in `held-the-gate.md` section 6 (the old ork's sightings and its death under the gate, where at the last it looks up; the whistler's trail of clues, unnamed, and Hesh's question entered in the warning book as "Not answered"; Aud as Edric Voss's granddaughter and Ysolt alive under the hill, wearing tag 412; the bright blade as bright as the word is loud, and the listeners' small chill for each lintel; the gate released in two steps, props then key; eight listeners haul and four refuse; the smaller additions) and four points from the read: **Corwen Dole's band was about forty at the start of the winter of S.30** and twenty-six at its thaw, having buried nine; Ysolt has gone to the shaft head at every change of shift since she was sixteen; Merrick's bill lost its spike, not its hook; and the calendar is left as the text has it. The band's size overrides the "about a dozen" in `godot-people.md` §3 and in the atlas's Drowned Lantern entry; both are corrected and marked. Told of those two older lines, the owner confirmed it at 23:59 ("keep his band to forty"). The party's workings in the novel stay three; the three shut doors stay shut. | 2026-12-13 |
| **O32** | **Everything waiting is approved** ("I approve of all"), 2026-12-14, 00:05 Detroit time, in this repository's work. This approves: the area sheets of batch A2 (all 1,899: 910 zone places and 989 rooms) with everything they add (light, sound and smell, difficulty numbers, ways of finding, what can be used, who stands where and when, what hunts); the sixteen newest hunting grounds and their places; the first three area books, Z3 (the Watchhouse and the Causeway), Z4 (the Blackfen) and Z4b (the Drowned Measures), with their thaw beats, choices, side quests, shops, lines marked new, cutscenes, and the open points they list (among them: chapter 19's white stake set at the first junction of the dry ways; the traveller on the bench and Avice Stoke as one person; the company entering the Measures by the quarry branch from Rook's Stair); Claude's nine decisions on where the lore disagrees with itself, L1 to L9 in `docs/MASTER-PLAN.md`; and the corrections of the lore comparison (`docs/LORE-COMPARISON.md`). The owner asked in the same message that everything before the game itself be finished: the area books, things, rules and the story gathered act by act (batches B to E). | 2026-12-14 |
| **O33** | **The next five area books are approved, with the owner's answers** ("I approve of all"), 2026-12-14, 00:53 Detroit time, answering the list "what needs my ruling". This approves the area books Z2 (the Bell Road), Z1 (the highland edge), Z7 (the Citadels), Z5 (the Salt Trace and the Downs) and Z6 (Wexhaven and the Burned Quay), with their thaw beats, choices, side quests, shops, lines marked new and cutscenes. With it: **Kell Tor stays shut**, as the books keep it ("if the books keep it shut then keep it shut"); the owner asked what going inside would mean, and that remains his ruling to make. **The Halwen Icehouse's newer brick stays unopened**: the owner is not sure what is under it. **Marget Sayle may be argued for**: in Act I the player can argue to leave her in the vaults at Wexhaven. **The second listeners' entrance** of the novel's chapter 26 (a crack hung with three leather curtains beside a shut iron postern, at the foot of the scarp) is to be added to the map. **The novel's and atlas's people** carried in the Z2 book as proposed (the Askes, Madge Furlow, Jude Marle, Aldith, Harne, Dack) belong in the people index, where they now are. The Z8a book (Port Sable), written after the list, is not covered. | 2026-12-14 |
| **O34** | **Kell Tor: what is inside** (the owner, 2026-12-14, 01:00 and 01:05 Detroit time). Of the atlas's four sayings, the true one: **they sealed something in**, with the seven years of grain ("they sealed something inside with 7 years of grain"). **Some of the Marnes went down** into the deep levels and did not come back; some kept the gate. **The sealed thing is shown only by its signs**: marks, sounds, the Marnes' own warnings, never the thing itself. **The company gets in late in the game.** The owner asked for the library and the deep levels to be worked out; that work is new until he rules on it. The three shut doors stay shut: the library and the deep levels answer neither what the orks fled nor who made the Vaults. Kell Tor stays shut in the novel and in every book until the late opening. | 2026-12-14 |
| **O35** | **Kell Tor's inside is approved, with three answers** (the owner, 2026-12-14, 01:19 Detroit time: "the grain is sealed in with the thing. she went down. the two are alive. I approve of the rest"). **The seven years of grain are sealed in with the thing.** **Ysmay Marne went down.** **The two keepers, Godith Marne and Emmot Holl, are alive when the company comes.** The rest of the design in `data/places/kell-tor.md` is approved as written: the seal of water held at the Mark; the Reserve and the Lift; the gate's hands; the library, its wall books, the Hanging Walls, the plan chest and the sealed rolls; ten levels, the lowest two drowned, with three walled galleries on the tenth; the Lodges' station on the eighth; the five orders; the forty-one who went down in S.18 and the six who kept the gate; the signs, each with a plain cause; the people; the ways in, with bread on the step recommended; the choices; the letter; the numbers. Nobody goes below the Staff. What follows from the first answer (where the grain lies, what the house ate, the entry 'paid', the seven years before the first Draw) is listed in that page under 'New since the ruling' and waits on the owner. | 2026-12-14 |
| **O36** | **The calendar and the faiths are approved** ("I approve of all proposals"), 2026-12-14, 01:14 Detroit time. Everything proposed in `the-calendar.md` and `the-faiths.md` is canon: the thirteen months of twenty-eight days (Raking, Frost, Lambing, Sowing, Peatcut, Shearing, Bells, Hay, Harvest, Gleaning, Salting, Fog, Dark) and the kept night, which is lending night and opens the S-year; the fen's autumn as the month of Hay, which reads the novel's nine-week gap with no change to the text; the moon counted from the dark of the kept night of S.30; Book-Day (1 Sowing), Crowning Day (9 Raking) and the Measuring (1 Lambing) as the turning days of the other three counts; every feast day and its date, with Saint Ebbe's and Saint Leof's days lost; a Bright Hour only on a clear-noon day after sleet; the game's day 0 on 8 Sowing S.30. The Five Keepings, the faceless Keeper and the Kept Hand; the offices; the six branches of the Keeping and what each says broke the covenant; the listeners' customs; the Tally's notaries and open accounts; the Weald's Post-Raising; Sephar's Garden of Hours, the Lessened Day's reading and the two registers; Boat-law's First Share; the proposed cells of the workings table; and the game's uses (oath forms in the Account, standing with each side, the quest seeds, the words). Vauclere's own faith stays open, as proposed. The pages are `the-calendar.md` and `the-faiths.md`, and the almanac is `data/almanac.json`. (Recorded first in the Ashen-Wilds repository's copy of this sheet, as O34, and renumbered O36 on 2026-12-14 so that the two sheets agree.) | 2026-12-14 |
| **O37** | **"consult the 5th edition rules, I approve of everything else"** (the owner, 2026-12-14, 02:41 Detroit time), answering the list then waiting on him. **Approved:** the Z8a, Z8b and Z8c area books with what each listed as new; the five lines in Kell Tor's design marked new since O35; ork blood drawn a darker red than human blood; the gnawed bones before the pack's wall on the Causeway. **On a stagger costing anything in a fight: the rules decide.** The open rules (SRD 5.1) give damage no stagger: a creature that is hit loses hit points and nothing else, unless a named effect says otherwise. So the stagger in the game is shown only. The nearest rule the SRD has, a Constitution save to keep concentration when damaged (DC 10 or half the damage), applies to spells and is not borrowed for wind-ups. Not covered, because written after he spoke: the Z8d book. Still open: the three questions at the foot of Kell Tor's design. |
| **O38** | **"I approve of all"** (the owner, 2026-12-14, 03:28 Detroit time), answering what had been put to him by then. Approved: the area books Z8d, Z8e, Z8f, Z8g, Z8h, Z8i, Z8j, Z8k, Z8l, Z8m and Z8n; the atlas people the index lacked, now indexed (Joran Tey, Bastien Holm, Odile Brask, Helis Stroud, Annis Quill, Tobias Wren, Ilse Danner); the four formations and their numbers. **Not covered,** because it was written in the same run and had not yet been reported to him: the books Z9, Z12, Z13, Z14, Z10 and Z11; batch C (things: the money rates, the price rule, the new metals, the workings' costs); batch D (rules: walks on ways, the kinds' footings, ash-lung, the wound that stays). |
| **O39** | **"I approve of all"** (the owner, 2026-12-14, 04:30 Detroit time), answering what had been put to him by then. Approved: the area books Z9, Z12, Z13, Z14, Z10 and Z11 (so all 28 books stand approved); batch C, things (the money rates, a night of oil at 3 measures of salt and a silver mark at 10; the price rule; bell-bronze and the southern metals; clothes with no Armour Class of their own; every working's cost in hit dice; the correction that the Old Crafts are rules of places, not party crafts); batch D, rules (walks standing on five ways of fighting; the 91 kinds' blocks and the 14 bands; the troll that does not regenerate; the Unnamed's touch taking warmth; ash-lung's stages; the wound that stays; the twelve joint acts; rest, cold, breath, light, noise and dread); batch E, the story gathered; `docs/PRODUCTION.md` and the Watchhouse zone as one country with its rules by rule (where water lies, the reed, 55 in 100 off the ways, the run at 2.6); and the fifty-third sitting: every line of party talk, the call-out rule, the weather engine (spell length, the cue, haze for sight), wading and open country, and levels with each of the three's own skills and the six named gains (Board-wise, Two thrusts, Old hand, Hook and strike, Driven home, The follow-through). **Not covered:** Kell Tor's three open questions, which ask for answers rather than approval; anything built after 04:25 that day. **Kept as a duty, not changed by the approval:** the creature and gear numbers were written from memory of the SRD 5.1; where a check against the SRD finds one wrong, it is corrected to the SRD. |
| **O40** | **The owner's answers and direction** (2026-12-14, 16:33 Detroit time). **W10's dog is the yellow one:** the yellow Greymaw with one white foot that comes to Merrick's hand at the Split Kiln is the dog the two notes call off. **Left to Claude:** the Bent Span (W23), which of the Gutter Kin is not at the lodge, the Halwen mark's design, the Roofed Mile, the gravenback, and every map disagreement (O41). **Asked for, not yet ruled:** what follows from W11's two sides, and a proposal for how Jude Marle, Sere and Harne die. **Direction for the game's look, to be done and then followed by a massive, deep polish run:** a large map but never a chore to cross; every texture to be redone (all fall short); every area, unless a sheet says otherwise, to have more flora, fauna and signs of life, a dread-filled world that is still lived in; a real lighting system, a real weather system and depth; buildings and structures less perfect, with pieces broken off and cracks where a place has seen fighting; walls filled out and made higher where the game calls for it, so they protect; water that shows reflections; hills and uneven ground; no great swaths of empty dead ground; hundreds of new plants and trees, placed where the story and the lore say they still grow; more assets. The detail of Skyrim, Oblivion, Morrowind, Diablo 4 and Path of Exile is the measure of how finely and how fully the world is filled; O22 stands, so nothing of theirs is copied. |
| **O41** | **Claude's decisions under O40** (2026-12-14). **The Bent Span (W23):** the tell is the bank's turf splitting in a line along the gorge with water seeping through the cracks before it moves; the fallen tree's debris lets go against the pier and the upstream bank slumps into the gorge; Edda calls the ground. Of the chapter's costs **the rope is lost at the Span**, tied to the fallen tree and carried away with the bank; **the handcart, Lew's axe and the remnant's oil fall at Coldbarrow**, where the cart stops because nothing on wheels goes up the upper road. **The Gutter Kin:** the one not at the Old Charcoal Lodge is **Sere**, who dies on the lower track in W14; the book's own "five reach the lodge" agrees. **The Halwen mark:** from the emblem over Halwen's inner doorway, **an open hand, palm out, holding three ears of grain upright**, cut as plain lines a mason can cut in an afternoon. **The Roofed Mile:** the carrier in "The detour" **pays the Mile**: carriers leave a heel of bread in the recess by the south mouth for whatever lives in the roof, a carriers' custom that works only as far as anyone can tell; and the atlas's count of the piers stands (the third and fifth piers 12 and 22 m in from the south mouth); the zone sheet's places move to them. **The gravenback:** the lore's own numbers stand (110 hit points, Armour Class 14, attack +8 for 2d8+4, 9 m, saves +6) on an SRD 5.1 footing for everything else; its look is a long, low, heavy animal on four thick legs with two short grasping forelimbs folded under the chest, a small head on a long jaw, grey-brown hide and a ridge of grooved pale horn plates down its back, the "graven" back; it withdraws by the lore's own rules. **The map disagreements:** Brackenreach's Salt Trace leaves by the zone sheet's south-east road, its mouth set at the town's edge, not inside it; Low Harrow's dry ways lie south of the Causeway, as the zone sheet has them; Halwen House gets the inner doorway the atlas needs, and its records tower is drawn narrow, as the atlas says; Coldbarrow's south road (z1-31) moves to the town's open south side; the Listeners' Cairn stands beside the way that crosses its ground; the Charter Stones' nine posts run north and south through their place, about 200 m apart, over a mile; the Tower That Never Rang is drawn at 1 m a square; the frost line's warm side is the north-west. **A large map that is not a chore:** each zone stays at its true scale and its ground is filled so no stretch is empty; on a road or track the company can be set to keep walking to a chosen known place at a steady pace, the clock running, any hunter, beat or person able to stop it. |
| **O42** | **The three deaths, left to Claude** (the owner, 2026-12-14, 17:25 Detroit time: "I will let you decide how they die. proceed"). Claude's decisions, as proposed to him: **Jude Marle (W13)** is the hired road hand who runs at the Kin's trench in the dark and meets the wire set at throat height; he dies there, and it is why Edda's reading of the wires and the terms read aloud twice are the counter. **Sere (W14)** drops the load and steps off the Grey Lash's frame on the lower track, running wide of the file; the dogs take her before anyone reaches her, and only then does the whistle sound and Hesh charge Rafe ("Find him, Watch."). **Harne (W16)**, Brother Coll's escort, goes first into the ork den in Saint Vey's Fold's rear range against Rafe's word and is killed in its corridor; Dack's arm is broken bringing him out. **Still open:** what follows from W11's two sides ("Wait for the light"). |
| **O43** | **W11's first side, and the gravenback's head** (the owner, 2026-12-14, 18:14 Detroit time). **W11:** "if rafe kills him then that goes into the game just as it is in the book": the side *Thrust at the shape* plays as the novel has it (Rafe kills the starving boy in old livery whom nobody will name; clean linen; the Gardens' gate). The other side, *Wait for the light*, is not yet ruled. **The gravenback:** "the idea itself is good. It needs a larger head with a very muscular jaw and large teeth." |

The archive was revised to fit O1 on the same day; see *Archive material revised for O1* below.

## Reading the older files after O3, O4 and O5 (2026-11-11)

Every file in this folder is kept. None was rewritten wholesale; each file tied to the retired game
carries a dated note at its head, and these rules say how all of them now read.

- **"In game", "the Godot game" and "the Godot build"** mean the retired isometric game. Its
  places, people, creatures, items, weathers and texts stand as lore.
- **Its numbers are reference, not rules.** Metres of hearing, seconds, kilograms, collision sizes,
  key bindings, test counts and paths under `scripts/` describe the retired build. The Long Account
  starts from them and is free to change them. The files and tools those paths name are on the
  archive branch.
- **"Needs:" lines and "Godot integration" notes** are design notes for the retired build. They bind
  nothing now.
- **The winter of S.30 stands as a story.** Acts I to III (the Watchhouse, the Bell Road, the
  Citadels) are kept as what may have happened that winter. The Long Account opens at the thaw that
  ends it and assumes none of its choices or endings: not whether the Causeway is open, not what
  was done at the mouth of the Vaults.
- **Small magic (O4).** No older file shows a working, because the Keeping's register-keepers did
  not write them down and the trades that kept most of them died with the Citadels
  (`the-round-and-the-long-account.md`, *Small magic*). Where an older file rules that one
  particular thing is not magical (a survey plate, a troll's hide, a rescue, a guarantee), that
  ruling stands: O4 adds small workings and marked blades, it does not make those things magical.
  The naming that lays an Unnamed to rest is a working; why a name works stays unsettled (fact
  18a). The Keeping's own line, that the naming is a debt owed to the dead and not a charm, stands
  as the Keeping's view. No beast works magic (O1).
- **The wider world (O3).** "The south", the Collectors, the priests claiming southern appointment
  and the question of where the fleet went read with `the-round-and-the-long-account.md`. What the
  Blackfen knows is unchanged: nobody there knows where the fleet went.
- **The unsettled questions stay unsettled:** who made the Vaults, what the orks fled, why the
  Unnamed rise.

---

## Tone

- **Grim and grounded.** Mud, cold, hunger, debt, small mercies. No chosen ones. Magic is small
  and costs something (O4): minor workings and marked weapons, nothing grand.
  **No prophecy is coming** *(in game)*.
- **Uncertainty is a rule, not a gap.** The archive's habit: say what happened, say what you do not
  know, write down the dead. Lore files separate *what we know* from *what people guess*.
  Beyond a known small working (O4), anything uncanny has, or could have, a plain cause.
- **Only people are people (O1).** Creatures are animals, lizards, fish and monsters: they hunt,
  scavenge, nest, flee and feed, and they are never reasoned with. The moral weight of the story
  sits with humans: what they owe each other, and what they do to each other. The worst choices in
  the Blackfen are made by people.
- **Obligation is the theme.** Who owes whom, after the ones who were owed protection were left
  behind: lords, priests, the Crown, the Watch, a household, a friend.
- **Plain words** and old English-flavoured names. **In-game text** uses plain ASCII punctuation
  (straight quotes, hyphens; no arrows or symbols). The rule began because the browser build had no
  system fonts, and The Long Account keeps it for its ledger panel.

## The hard facts

### The world before

1. **The Kingdom of Orlen**: a cold northern realm of fen, moor and highland, ruled from
   **Wexhaven** on the south coast. *(Godot addition: the archive names no kingdom.)*
2. Its wealth was **slag-iron**, a dark, heavy ore that holds heat for hours once fired, mined and
   smelted by the **Highland Citadels** *(in game)*: fortified mining houses under hereditary
   **Slag-Lords**, five in all: **the Slagcrown** (the greatest), **Greystair**, **Dunmarrow**,
   **Hob's Height** and **Kell Tor**. *(Godot addition.)*
3. The faith was **the Keeping** *(archive)*: the world is held apart from the dark by obligations
   kept; the distant god is the Keeper. Its senior priests **blessed the slag-iron expeditions**
   as stewardship. Its southern hierarchy left with the Crown; the local faithful, penitents,
   listeners and smaller movements remain (`keeping-and-merewick.md`).

### The Breaking and the Smothering

4. **The Deep-Seam Vaults** *(in game)*: worked chambers below the Slagcrown's deepest workings,
   reached by following **the Black Seam**, the richest slag-iron ever found. The stonework was
   not human. **Who made the Vaults is not known**, and lore files must not settle it.
5. **The Breaking (S.0)**: the Vaults were broken open on the order of the Slag-Lord **Cerrin
   Vane**. Within the year the north vented ash, and summer did not come back: **the Smothering**
   *(in game)*. Years are counted from it: **S.0**, **S.1** ... The game's present is **the winter
   of S.30** ("thirty years into the Smothering", *in game*).
6. What came up *(in game)*: **ash-spores**, **goblins** (swarms of small scavenging beasts, which the
   first winter called hordes), **ork war-clans fleeing something deeper** (packs of large, armed,
   drilled beasts: "war-clan" is the first winter's word for a pack), and the large things: ogres,
   the quarry-troll's kind. All of them are animals and monsters (O1).
7. **What the orks fled stays unexplained** *(archive, by design)*. They fled it as animals flee a
   fire, and never went back down. The listeners (a human movement) call it *the Hush*, Citadel
   miners said *the Tenant*, fen folk say *below*. Lore files may add evidence and guesses, never
   an answer.
8. **The Flight South (S.3)**: King **Aldric IV**, the court, the treasuries, the archives and the
   Keeping's senior clergy sailed from Wexhaven with the royal fleet, promising relief. The harbour
   and every remaining ship were burned behind them *(in game: "the kings fled south and burned
   the ships")*. Whether the burning was ordered is disputed. Nobody knows where the fleet went.
9. **Spring** still comes, barely: a few grey weeks of thaw when the ash turns to mud and the fen
   floods. Everyone tries to last until spring *(in game)*. Some say the ash is thinning. No one can
   prove it.

### The Blackfen

10. **The Blackfen** *(in game)*: the great marsh of Orlen's middle north, once a working landscape
    of grain, stone, peat, livestock and roads *(archive)*. Low, cold and wet, it outlasted the
    rest of the north, and the stragglers, deserters and peasants ended up there *(in game)*.
11. **Roads** *(archive)*: the **Old Causeway** (raised road across the wet, with a toll house half
    way and an ork-held choke point), the **Bell Road** (north to the uplands below the Citadels),
    the **Salt Trace** (south, the trade routes) and the **Corpseway** (to the hospice at Saint
    Orra's Steps).
12. **Places** *(archive)*: Reedwake, the Nailhouse, Bellwether Yard, the Nine Stakes, Brackenreach,
    Merewick, Rook's Stair, Low Harrow, and along the Bell Road the Last Gardens, Halwen House,
    Darnel Cross, the Split Kiln, the Bell-Tender's House, Saint Vey's Fold, the Bent Span,
    Coldbarrow, and **the Roofed Mile**, an avalanche gallery now occupied by an unidentified
    animal, which carriers call the gallery-crawler *(in game: one waits on the wall of the Roofed
    Gallery in the yard's south-west corner; lime and fire are its counters)*.
13. **The Wayfarer's Watchhouse** *(in game)*: a ruined Crown waystation at the Causeway's fen end,
    the survivors' refuge and hearth. It keeps the **warning book** (`bestiary.md`) and argues
    every winter about whom to admit. Its doorway is 1.35 m and stays that way, because of the
    ogre.
14. **The Causeway Watch**: the Crown's road garrison, left without pay or orders in S.3, which kept
    the Old Causeway for twenty-six years. **The Causeway tower fell to an ork pack last
    autumn, S.29**; the Watch Deserter *(in game)* held it until they didn't. The pack now holds
    the choke point *(in game)*. *(Godot addition.)*

### Life, death and money

15. **Salt** is the money *(Salt Ration, in game; archive: copying paper bought with salt)*; prices
    are in **measures**. Orks crave salt like cattle at a lick: they raid salt stores and hoard it, and a dead ork often
    has some in its gut or its plunder.
16. **Lime the dead or meet them** *(archive)*. The ash-spores fruit in the unburied dead as
    **corpse-caps**; lime and fire stop them. The Split Kiln's lime is worth as much for graves as
    for chimneys. Fire works but costs fuel nobody has.
17. **Ash-lung (the Coughing)** *(archive)*: the grey cough, the crust, silence, the bloom.
    **"Ashbound"** is the fen's word for whatever came up with the ash and whatever the ash has
    taken: (1) the Vault-born beasts, goblins, orks, ogres and trolls *(in game: "the enemies are
    the Ashbound")*; and (2) as a verdict on people, anyone who has stopped answering: the
    far-gone sick in the silent stage of ash-lung, the starving and lost, and **bands who take the
    name**, deserters and raiders in grey rags, who took Edda and left her bound in the Watchhouse
    *(archive + in game)*. Calling a person Ashbound is still a verdict, and the warning book
    records who said it. *(Revised for O1.)*
17a. **Why the beasts wear rags and hoods** *(in game: hooded, ragged, grey-skinned)*: the
    Vault-born strip cloth from the dead and drag it over themselves, the way some animals dress in
    what they find. Survivors guess it is against the light, or the cold, or to smell of people.
    Nobody knows; it is habit, not dress.
18. **The Ash-Spore Husk** *(in game)* reconciles with ash-lung this way: in a few of the sick the
    bloom roots **before the body has finished dying**, so the caps fruit in a body that still
    walks. Every wound puffs spores and death bursts the whole crop at once. Carriers call them
    **walking blooms** or husks. Fire burns spores *(in game)*; still air keeps a cloud hanging,
    wind and sleet clear it *(in game)*. *(Godot addition.)*

18a. **The Unnamed** *(in game, the Drowned Graves in the yard's south-east corner)*: the drowned
    dead of a burial ground put into the wet ground in the Smothering without their names, against
    the Keeping's custom of speaking a corpse's name into its mouth *(archive)*. They walk. Cut one
    down and it rises whole again; it lies down for good only when someone kneels at its grave and
    speaks a name. They are monsters, not people (O1): they do not speak, plead or remember. **Why
    they rise is not known**, and lore files must not settle it: the Keeping says an unnamed body
    has no rest; healers suspect the bloom, which does not explain why a name works; carriers say
    any name will do, which the faithful deny. The Unwriters (a human movement, renamed from the
    archive's "the Unnamed") erased names and graves, and some blame them for the walking dead.

### The Godot game's people

19. **Edda** *(in game)*: a survivor the band calling itself Ashbound left bound in the Watchhouse;
    cut free, she throws in with you. Not the Merewick **Eda** (who dried pages); the names are
    unrelated unless the owner says otherwise.
20. The **eight backgrounds** *(in game)* are walks of life the archive already knows: Watch
    deserters, Cinder Factors (road carriers), chapel cleaners, peat-cutters, the Gutter-kin
    (human road waifs: see Q1), hedge-priests, fen healers, causeway carters. All human (O1). See
    `godot-people.md`.

## Open questions this sheet does not settle

| # | Question | Options |
|---|---|---|
| Q1 | ~~The Gutter-kin background~~ **Settled by O1:** the Gutter-kin are human road waifs, children who sheltered under the Roofed Mile and lived by taking what wasn't watched; the Godot card stands. The archive's Gutter Kin were revised into the same kind of human household. | Settled |
| Q2 | ~~Mara Venn and Harl name conflicts~~ | **Settled by O11:** the Merewick Mara Venn and Harl are the only ones. |
| Q3 | ~~The kingdom's name, Wexhaven, the Citadels' names, Aldric IV, Cerrin Vane~~ | **Settled by O2:** kept |
| Q4 | ~~Whether the archive's "faction bible" and "Reedwake chapter" still exist~~ | **Settled by O11:** searched for on 2026-11-19 in every branch and commit of both repositories and in saved chats, and not found; treated as lost. If either turns up, it is read against O11, not over it. |

## Archive material revised for O1 (2026-11-05)

The copied archive files were revised in place to fit O1; each revised file says so in its
status line. The originals, as copied from the browser prototype, are in git history at commit
`fd60061`.

| File | What changed |
|---|---|
| `bestiary.md` | Goblins: "a beast, not a people", swarming nest scavengers that hoard bright scraps; no bargains, kin or names. Orks: a ranked pack carrying stolen shields and cleavers, dens with one way in, a salt craving, an animal silence; no households, trading stones, elders or craft. The ogre hoards iron like a magpie. Ashbound: fact 17's two senses; ash-lung is human. Walking blooms added. Measures, senses, habitats, temperaments and the Godot numbers unchanged. |
| `gutter-kin.md`, `gutter-kin-members.md`, `hesh-challenges-oren.md`, `hesh-challenge-aftermath.md` | **The Gutter Kin are a human household of road waifs**: children who sheltered under the Roofed Mile, took what wasn't watched, and chose each other as kin. "Gutter" is others' slur; to the Remnant they are squatters and thieves. Every name (Hesh, Sere, Kett, Brik, Iss, Moth), custom, quarrel and dialogue beat kept. |
| `glasshouse-clearing.md`, `glasshouse-clearing-complications.md`, `rauth-glasshouse-inspection.md`, `remnant-goods-interception.md`, `gutter-remnant-relationship-web.md`, `grey-lash-relationship-web.md`, `halwen-house-occupation-factions.md` | The clearing stays a negotiated evacuation, now between people; cross-species distrust became class prejudice, past thefts and fear of the cough. Names, beats and diagram nodes unchanged. |
| `garden-hands.md`, `halwen-house.md` | The goblins in the glasshouse range became the human Gutter Kin. |
| `bell-road-locations.md` | Saint Vey's Fold: an ork den in the rear range, walled off with dressed stone by the Fold's people, who live beside it; no ork families or trading stone. The orks still will not den under timber, unexplained. |
| Everything else | Unchanged: no passage broke O1. |

## Name register

**In game** (the retired isometric game)**:** the Smothering · the Highland Citadels · the Deep-Seam Vaults · the Blackfen · the
Blackfen Outskirts · the Wayfarer's Watchhouse · the Old Causeway · the Roofed Mile · the Spore
Hollow · the Old Quarry · the North-West Feeding Ground · Goblin Scavenger · Ork Vanguard ·
Blackfen Ogre · Blind Quarry-Troll · Ash-Spore Husk · the Unnamed · the Drowned Graves · Edda · the eight backgrounds · the six
weathers (Ashfall, Miasma fog, Sleet, Cinder-squall, Hoarfrost, the Dead Calm) · every item in
`scripts/data/item_database.gd`.

**Archive:** see the files themselves; above all the Keeping, the Keeper, the listeners, the
Hush, the Tenant, the Tithe, the Last Hearth, the Unwriters, the four roads and the places in fact
12, Garden Hands, Halwen Remnant, Grey Lash, ash-lung, corpse-caps, the
gallery-crawler, the warning book.

**Godot additions (this sheet):** Orlen · Wexhaven · slag-iron · the Slagcrown, Greystair,
Dunmarrow, Hob's Height, Kell Tor · Slag-Lords · the Black Seam · Cerrin Vane · the Breaking ·
S-dating · the Flight South · Aldric IV · the Causeway Watch · walking blooms. Files written for
this repository list their own new names at the end.

**Wider world (O3):** see the *New names* list at the end of `the-round-and-the-long-account.md`.
