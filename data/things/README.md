# Things (batch C)

Everything here is new work, approved by the owner (O39), except what is marked as the lore's.

| File | What | Built by | Count |
|---|---|---|---|
| `catalogue.json` and the pages `weapons.md`, `armour-and-shields.md`, `clothes.md`, `rings-and-neckwear.md`, `tools-and-lights.md`, `the-lores-own.md` | C1. Every row of the open rules' weapon, armour and gear tables, made by each of 14 makers who could make it, in that maker's material and that country's money. | `tools/gen_things.js` | 1,542 |
| `named.json`, `named.md`, from `named.src.txt` | C2. Named things, each a find on an accepted area sheet. | `tools/gen_named.js` | 155 |
| `provisions.json`, `provisions.md`, from `provisions.src.json` | C3. Food, drink, physic, kept beasts and recipes, checked against the bestiary. | `tools/gen_provisions.js` | 19 foods, 4 never-eats, 4 drinks, 9 physics, 4 kept beasts, 22 recipes |
| `crafts.json`, `crafts.md`, from `crafts.src.json` | C4. The eight workings, the five marks and the Old Crafts, in turns and feet. | `tools/gen_crafts.js` | 8, 5 and 6 |

## What the catalogue decides (all new, for the owner to rule on)

- **Rules.** Each weapon, armour and gear row carries the open rules' own figures (SRD 5.1, see `NOTICE.md`). The 37 weapon rows and the 13 armour rows were checked on 2026-12-14 against two web copies of the SRD 5.1 tables and agree (one copy gave the light hammer as 2 sp, the other as 2 gp; 2 gp is kept). The gear and tool rows were written from memory and are not yet checked.
- **Makers.** Fourteen: the fen, the Watch's Crown issue, the Bell Road, the Citadels, the Black Seam, the Downs' grange-holds, the Wrack Shore, the Skerries, the Sable Shore quays, Vauclere, Sephar, the Weald, the Hoarfolk and Halsing. A maker makes only what its country could: the Hoarfolk use no metal, the fen forges no swords, slag-iron is heirloom only.
- **New materials.** Bell-bronze as a working metal; quay steel, river steel, canal bronze and mine steel in the south. Peat-oak, which the plan named, is not used: the lore gives bog-pine.
- **Money.** The lore names the units. The rates are new: one night of oil is three measures of salt, one silver mark is ten. Slag-iron is not counted; each piece carries a worth for the game's sums and no price.
- **Prices.** Five measures times the square root of the open rules' gold price, times the maker's kind (made, mended, salvaged, heirloom). This lands near the lore's own table (sword 20, mail 40). The lore's 31 things keep the lore's own prices exactly.
- **Clothes** have no Armour Class of their own. The harness row sets it. A garment gives warmth 0 to 3, sheds wet or not, masks breath or not, and is quiet or loud: the terms of D4.
- **Marked blades.** Only slag-iron blades that cut or pierce take a mark, one each (lore). The catalogue lists each with each of the five marks.
- **Workings** are not the open rules' spells. Their costs are hit dice, then exhaustion.
- **The Old Crafts** are rules of places, not things anyone learns: the atlas says nobody alive can make them. The plan's line that listed them among the party's crafts is corrected by this.
