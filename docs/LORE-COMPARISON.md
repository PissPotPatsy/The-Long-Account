# Everything compared with the lore

Done 2026-12-14 at the owner's word ("compare everything with the lore"). What was compared: all 1,899 area sheets
(910 zone places, 989 rooms) and the two area books (Z3, Z4). What they were compared with: the 62 lore files under
`lore/` (the atlas, the people files, the bestiary and its additions, the acts, the canon rulings), the 257 accepted
floor plans, and the novel's party sheet.

The comparison can be run again: `node tools/check_lore.js` prints the counts below, and with `--write` it rewrites
`docs/lore-comparison-lines.md`.

## What kind of comparison this is

Most of it is done by a program: every name, number, hunter and quoted line is looked up in the lore. A program can
show that a sheet uses a name the lore does not have. It cannot show that a sheet uses the lore's words and still
says something the lore does not mean. For that, three things were read by eye: every person the lore gives a "find
them" line and a place on a sheet (43 entries), every "can be used" and "can be found" line that the program flagged (224 lines), and a
fixed random sample of 24 whole sheets set beside their source text. The other 1,875 sheets were not read whole a
second time.

## Results

| Check | Compared | Result |
|---|---|---|
| People named on a sheet | 123 of the index's 246 | All are in the index. Four were placed against their own lore entry and one family was misdescribed (corrected, below). |
| People placed though dead or gone | 123 | None, once Gil Rudd's place was marked winter only. |
| Seasons and hours | every plan sentence and "find them" line that names one | All agree, after last sitting's correction of Garth Collier. |
| Hunters | 588 lines | Every creature named is in the bestiary, its additions or the atlas; every band is in the bands. 42 lines name a hazard (the tide, the ice, a law), not a creature. |
| Proper names | every capitalised name on every sheet | One was not the lore's wording ("Citadel-built", for the atlas's "a Citadel ore cart"; corrected). |
| Numbers and dates | 629 on the sheets | Three were invented (corrected, below). Nine more differ only in how the sentence is cut, and were checked by eye. |
| Canon limits | every sheet and both books | No prophecy. No beast speaks, trades, builds, lights a fire or works magic. None of the three shut doors is opened. No closed-book rules, and nothing is called "D&D". Every "blessed" door is the atlas's own. |
| Wording | 5,408 sheet lines | 639 use a word their own place's text does not. In 615 the lore has the word elsewhere; 13 are SRD checks; 11 use a word that is in no lore file. All 639 are listed in `lore-comparison-lines.md`. |
| Book lines marked as the lore's | 9 | All word for word. |
| Book looks and wants | the 34 people in the two books | All word for word, after four were tightened. |
| Random sample, read whole | 24 sheets | No contradiction. Small additions only (for example "it can be gathered by anyone" at the Lime Fall). |

## Corrected

**On the area sheets**

- **Cress** was placed in the hall by day. Her entry says: at the copper in the yard, or at the Outside Fire with
  the coughers, who are kind to her. Moved.
- **Winna** was placed in the hall beside her pot. Her fate is unsettled; it is her two children who sit near the
  hearth, where Ottor lets them. Changed.
- **Joan Tallis** was placed "at her salt". Her entry says the tally room. Changed.
- **Ottor Blewitt** is at the Outside Fire every dusk (his entry). Added.
- **Piers Ferrant**: the atlas puts him in the livestock square; his entry puts him at the top of the Upper Row's
  ladders at dusk, when he pulls them up. The square is kept for the day and the ladders added for dusk.
- **Mother Hilde Brennock** was not named at the Steps. Her entry says the hospice, or the stair at dusk lighting
  the lamp. Added to both.
- **Gil Rudd** was placed at the door "always". He dies in chapter 17. Marked: in the winter until the longest
  night; dead by the thaw.
- **Edda Wray** was at the hall post "always". Changed to: until she is cut free.
- **The Hall of Forty** was given forty listeners eating. Forty is the hall's name; the atlas gives about two
  hundred listeners in all and no number for the hall. The number is removed.
- **The Causeway Pit's stone-sledge** "can be drawn by four": not in the lore. Removed.
- **The first bench pair** "a hundred paces on" from the parish cross: not in the lore. Removed.

**In the books**

- Z3: Merrick Thwaite was given "twenty-seven years on the wall". This check took it out because the people file gives
  no number. **That was wrong, and it was put back on 2026-12-14 at the owner's word ("fix the 27 years")**: the
  number is in the novel (chapter 22, and its approved inventions, now `lore/held-the-gate.md` section 2, ruled O29).
  The lore copy here had not yet had the novel's rulings; it has now (`lore/CANON.md` O29 to O31).
- Z3: Bryce was put on the roof with Dunn and Ansel. The record says only that he dies in the siege. Reworded.
- Z3 and Z4: four looks and wants made word for word (Joan Tallis, Winna's children, Nan Curlew; Harl's widow's
  "want" was the lore's hook, not a want, and is now given as that).

**In the people index** (`lore/people/README.md`)

- Gil Rudd and Sere were still marked Alive. Both die on the page under the owner's ruling N17 (chapters 17 and
  14). Their state now reads "Dies in the novel", as Lew Ashby's and Pim Haddow's already did. Osgar's row was
  changed the same way after the decisions below (L5), and one line of Hawise Scarth's entry in
  `lore/people/the-fen.md` (L3). Those are the only changes made to lore files.

## Where the lore disagrees with itself: decided

The owner left these to Claude ("ill let you decide what to do with the disagreements", 2026-12-13, 23:53). The
decisions are L1 to L9 in `docs/MASTER-PLAN.md`, and the owner can overrule any of them. In short:

1. **The Drowned Graves:** three stand, one per stone; four walk in chapter 5, and the fourth, with no stone, is
   laid down by the wind. Nothing stands there in the thaw.
2. **Piers Ferrant:** the square by day, the ladders at dusk. Both.
3. **Hawise Scarth's book:** where it is now is not written. The people file was brought into line.
4. **Winna's pot:** in the bone heap until chapter 4, in the hall after.
5. **Osgar:** dies in chapter 18. The index now says so.
6. **The house in chapters 1 and 2:** the sheets show it retaken; the goblin-held house is a road beat.

Three older questions were settled at the same time: the Kings' Barrows and Whitlow's wall do not disagree (L7);
the "look for the bear" line at Port Sable is replaced (L8); Part Two follows the Seal, and carries the winter's
choices as the player made them (L9).

## What the area sheets do not carry

- **Time.** A sheet shows a place as the atlas gives it, which is the winter's ground. What is different by the
  thaw is in each area book's "after the Seal" list, and only two books exist yet.
- **Everyone the lore names.** 53 living people in the index are on no sheet. Most are companions met on the road,
  households whose members a sheet gives only as a group (the Gutter Kin, the Halwen Remnant, the Benchwardens,
  Dunmere's first arrivals), or people with no fixed place. The area books name them as each zone is written, as
  the Z4 book did for Avice Stoke, Bet Oxlade, Eda and the Crooked Line.

## What is new on the sheets, by design

Light, sound and smell on every sheet; every difficulty number; every way of finding; and "what can be used" where
the lore names a thing and does not say what it is for. None of it is canon until ruled on. The 639 listed lines
are where a reader should look first: 11 use a word no lore file has (for example "chest-deep" for Low Harrow's
lanes, which the atlas only calls drowned).
