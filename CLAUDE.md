# Working in this repository

Read `docs/MASTER-PLAN.md` first. It is the plan, the state and the order of work.

- **The owner alone rules on canon.** `lore/CANON.md` holds the rulings. Keep every atlas fact as written. Mark new
  work as new until it is ruled on.
- **Canon limits.** Only humans are people. Magic is small, spoken and costs warmth. No prophecy. The three doors
  stay shut: who made the Vaults, what the orks fled, why the Unnamed rise. Nothing beyond the breach is drawn.
- **Everything looks unique to this game** (O22). Copy no design, name, character, interface or tune from any other
  game or story.
- **Rules:** only the SRD 5.1 (see `NOTICE.md`). Never the closed books. Never call this a "D&D" game.
- **Check before writing:** every beast against `lore/bestiary.md` and `lore/bestiary-additions/`; every person
  against `lore/people/` and `lore/people-additions/`.
- **Data first.** Things, quests, lines and scenes go in `data/` as JSON that loads, each with a readable page.
- **No build step.** The game is plain JavaScript that runs from a folder.
- **Commits** carry the account's no-reply address. Work on a branch, open a pull request, run the checks.
- **This repository only.** The first repository (`PissPotPatsy/Ashen-Wilds`) is read, not written, from here.
