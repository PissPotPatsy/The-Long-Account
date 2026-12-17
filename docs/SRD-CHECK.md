# The rules' numbers read against the SRD 5.1 (shortfall 16, sitting 143)

The gear rows and the creature numbers were written from memory of the SRD 5.1 and never checked (shortfall 16). In
sitting 143 every one was read against a machine copy of the SRD 5.1's own tables: the 2014 (SRD 5.1) data of the
open `5e-bits/5e-database` repository, commit `a6212beb4b278917c2cff41c2b04c4ef4f3e0d6f`
(`src/2014/en/5e-SRD-Monsters.json` and `5e-SRD-Equipment.json`). The copy was read, not kept: nothing of it is in
this repository.

## What was compared

- **Weapons** (`tools/gen_things.js`, the table `W`): all 37 rows, by cost, damage, weight and properties (finesse,
  light, heavy, reach, two-handed, thrown and its range, ammunition and its range, loading, the versatile die).
- **Armour** (the table `A`): all 13 rows, by cost, Armour Class and the Dexterity cap, the Strength need, stealth
  disadvantage and weight.
- **Creatures** (`data/rules/kinds.json`): the 57 kinds whose footing names an SRD 5.1 creature, by Armour Class, hit
  points, hit dice, speed, the six abilities, challenge, and every attack's bonus and damage.
- **Bands**: the 27 blocks of the 14 bands, by Armour Class, hit points, challenge and every attack's bonus and damage.

## What was found

- **Weapons and armour: every row agrees.** The light hammer is 2 gp, as kept in sitting 47.
- **Creatures: every number agrees**, but for what was left out or set over the footing on purpose:
  - **The gravenback** keeps the lore's own numbers over the giant crocodile's (O41): 110 hit points, one bite at +8
    for 2d8+4, no tail and no grapple. Its `differs` line already said so.
  - **The ork and the Blackfen Ogre** were missing the footing's javelins. Their `differs` lines now say they throw
    none (`data/rules/kinds.src.txt`): the lore arms the ork with stolen human gear, a cleaver and a shield, and gives
    neither a thrown weapon.
- **Bands: every number agrees**, but the thug's and the veteran's heavy crossbow (the footing's ranged attack) are left
  out of the Dumb Company, the Unhired, the Sledge-men, the Quiet Hands and the Oil-men. They are left out on purpose:
  no sheet or book gives those bands crossbows. New, for ruling.
- The 35 kinds whose footing is "None" are signs and hazards with no numbers to check.

## Not checked here

The traits' wording was read by eye only, not word for word. Balance is untried. Where the lore's numbers stand over
the footing's, the lore's are kept.
