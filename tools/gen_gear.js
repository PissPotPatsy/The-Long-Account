// Writes data/rules/gear.json and gear.md: G1, gear worn and wielded (O45, O46, O47: the owner, 14 Dec 2026). What the three
// carry through the winter, from the lore and the story's own finds and spends; the six slots; carrying; the weight of a blow;
// a heavy swung weapon's push; and the pipe rule. The numbers are the SRD 5.1's (CC BY 4.0, see NOTICE.md) through the
// catalogue's rows (data/things/catalogue.json); game/js/gear.js reads both. usage: node tools/gen_gear.js
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname, cat = JSON.parse(fs.readFileSync(R + 'data/things/catalogue.json')), byId = new Map(cat.things.map((t) => [t.id, t]));
const G = {
  made: 'tools/gen_gear.js', status: 'New to this game (G1, sitting 96), waiting on the owner, except where a line says the lore or the novel gives it. The numbers are the SRD 5.1\'s (CC BY 4.0, see NOTICE.md), read from each thing\'s own row in the catalogue.',
  slots: [
    { id: 'main', name: 'Right hand', holds: 'a weapon' },
    { id: 'off', name: 'Left hand', holds: 'a shield, or a weapon; nothing when the right hand holds a two-handed weapon' },
    { id: 'armour', name: 'Armour', holds: 'one coat of armour' },
    { id: 'head', name: 'Head', holds: 'a cap, hood, coif or helmet (no Armour Class of its own: O39)' },
    { id: 'cloak', name: 'Cloak', holds: 'a cloak, cape or mantle' },
    { id: 'belt', name: 'At the belt or across the back', holds: 'a weapon carried ready that is not heavy and not two-handed; it can be used without changing what is in the hands (new)' }],
  slot_bases: { head: ['hood', 'padded coif', 'hide cap', 'cap', 'kettle hat'], cloak: ['cloak', 'short cape', 'hide mantle', 'oiled cape'], belt: ['belt', 'sash'] },
  carrying: { rule: 'SRD 5.1: carrying capacity is Strength x 15 lb (here in kilograms). Over it, speed falls to 1.5 m (5 feet). Heavy armour whose Strength need is not met costs 3 m (10 feet) of speed. Armour that gives disadvantage on Stealth says so on the sheet.', applied: 'The speed costs are played in the turns. Stealth is shown on the sheet; no check in the game rolls it yet.' },
  the_three: {
    rafe: { kit: [
      { key: 'rafe-sword', thing: 'w-watch-longsword', from: 0, slot: 'main', as: 'point', name: "Rafe's sword", lore: 'Three feet long; three short strokes and a ring cut on it, the mark on the hewer\'s lamp (lore/held-the-gate.md).', look: 'A Crown arming sword three feet long, with a plain cross and the tower number punched below it. Three short strokes and a ring are cut by hand on the blade.' },
      { key: 'rafe-mail', thing: 'a-watch-ringmail', from: 0, slot: 'armour', name: 'His ringed coat', new: true, look: 'Heavy rings sewn flat to a leather coat, Crown issue, tarnished; the sheet\'s "ring mail".' },
      { key: 'rafe-shield', thing: 'lore-4', kg: 3.5, from: 0, until: 27, slot: 'off', as: 'shield', name: 'The Watch shield', lore: 'The round shield the Watch issued (lore/items-and-texts.md, 3.5 kg). The game keeps it in hand after W10; the novel splits it in the hall in chapter 27.' },
      { key: 'stott-knife', thing: 'w-watch-dagger', from: 9, slot: 'belt', name: "Stott's knife", lore: 'W8 finds it.', new: 'that Rafe carries it at his belt' },
      { key: 'w8-shield', thing: 'lore-4', kg: 3.5, from: 9, slot: 'pack', name: 'A Watch round shield', lore: 'W8 finds it.', new: 'that Rafe carries it' }] },
    merrick: { kit: [
      { key: 'merrick-bill', thing: 'w-watch-glaive', from: 0, until: 5, slot: 'main', as: 'bill', name: 'The bill', lore: 'The Watch\'s bill. Its shaft is spent at the Long Stable (W4).' },
      { key: 'merrick-bill-short', thing: 'w-watch-glaive', from: 5, slot: 'main', as: 'bill', name: 'The short re-hafted bill', lore: 'W5 finds it. It has its hook and has lost its spike (lore/held-the-gate.md).', new: 'that its rule stays a glaive with reach' },
      { key: 'merrick-scale', thing: 'a-citadel-scale', from: 0, until: 8, slot: 'armour', name: 'His scale coat', new: true, look: 'Small dark plates sewn overlapping on a leather coat; the sheet\'s "scale mail". Left at the Watchhouse when the Crown mail is his.' },
      { key: 'crown-mail', thing: 'lore-9', kg: 8.5, from: 8, until: 26, slot: 'armour', name: 'Crown mail', lore: 'Found in the ork pile at the gap (W7), kept "for whoever has the gap". Orange at every ring; nobody alive can draw the wire to mend it (lore/items-and-texts.md, 8.5 kg). He leaves it under a stone at the lower gate (26).' },
      { key: 'gale-helmet', thing: 'lore-7', kg: 1.4, from: 5, slot: 'pack', name: "T. Gale's helmet", lore: 'A Watch kettle hat scratched T. GALE, found in the ogre\'s heap at the Long Stable (W4; lore/items-and-texts.md, 1.4 kg).', new: 'that Merrick carries it, unworn' }] },
    edda: { kit: [
      { key: 'edda-stake', thing: 'w-fen-spear', from: 2, slot: 'belt', as: 'stake', name: 'The oak stake', lore: 'Set the stake (the novel, named in chapter 14); her stake is under the gate (29).', new: 'its look and that it rides across her back', look: 'A stake of split oak, hardened in the fire and sharpened to a point, as long as she is tall. The butt is worn smooth from the ground.' },
      { key: 'fence-maul', thing: 'w-fen-maul', from: 3, slot: 'main', as: 'maul', name: 'The fence-maul', lore: 'W3 finds it.', new: 'its look', look: 'A post-driver\'s maul: a heavy iron head on an ash haft gone black with hands.' },
      { key: 'lew-axe', thing: 'w-fen-handaxe', from: 4, until: 23, slot: 'pack', name: "Lew's axe", lore: 'W3 finds it; spent at the Bent Span and Coldbarrow (W23). His woodaxe, as a handaxe (sitting 57, by rule).', new: 'that Edda carries it' }] } },
  blows: { says: 'The weight of a blow (O46, new): each phase in seconds is a + b x the weapon\'s weight in kg. A reach weapon thrusts: its wind-up is 0.7 of that and its strike 1.2. A bow or crossbow is drawn in 0.5 s; a crossbow\'s recoil is its reload. The struck one is thrown back in the drawing by stagger metres (half again on a critical), and a swung weapon of 2.5 kg or more shakes the view.',
    wind: [0.08, 0.07], strike: [0.08, 0.012], stop: [0.03, 0.025], recoil: [0.15, 0.05], stagger: [0.12, 0.1], shakeKg: 2.5, reachWind: 0.7, rangedDraw: 0.5 },
  push: { says: 'A hit with a heavy weapon that is swung (heavy, no reach, not ranged: the maul, the greataxe, the greatsword) can throw the struck one back 1.5 m: a Strength save against 8 + the striker\'s proficiency + Strength modifier, or it is pushed straight away from the striker, if the ground behind is clear. Huge and larger are not moved. (New; the DC is the SRD\'s own formula for a save forced by a person.)', m: 1.5, notSizes: ['Huge', 'Gargantuan'] },
  pipe: 'In a pipe or a drain a heavy weapon without reach cannot be swung; a reach weapon is thrust (the bill over a shoulder). New; this replaces the earlier rule written for the maul alone.',
  styles_added: 'The SRD 5.1\'s other two fighting styles join the tree at levels 1 and 10 for the drilled: Archery (+2 to hit with a ranged weapon) and Two-Weapon Fighting (the off hand\'s blow adds the ability bonus). Defence (+1 AC) now counts only while armour is worn, as the SRD says.' };
// check every row named is in the catalogue
for (const P of Object.values(G.the_three)) for (const e of P.kit) { const t = byId.get(e.thing); if (!t) throw new Error('no catalogue row ' + e.thing); }
fs.writeFileSync(R + 'data/rules/gear.json', JSON.stringify(G, null, 1) + '\n');
const row = (e) => { const t = byId.get(e.thing), r = t.rule.same_rule_as ? byId.get(t.rule.same_rule_as).rule : t.rule;
  return `| ${e.name} | ${e.slot === 'pack' ? 'carried' : G.slots.find((s) => s.id === e.slot).name.toLowerCase()} | chapter ${e.from}${e.until != null ? ` to ${e.until}` : ' on'} | ${r.srd || ''}${r.damage ? `, ${r.damage}` : ''}${r.properties ? ` (${r.properties})` : ''}${r.armour_class ? `, AC ${r.armour_class}` : ''} | ${e.kg != null ? e.kg : t.weight_kg} kg | ${e.lore || ''}${e.new ? ` New: ${e.new === true ? 'the whole line' : e.new}.` : ''} |`; };
const md = [`# Gear worn and wielded (G1)`, '', G.status, '', '## The slots', '', ...G.slots.map((s) => `- **${s.name}**: ${s.holds}.`), '', '## Carrying', '', G.carrying.rule, G.carrying.applied, '',
  '## What the three carry, by the story', '', 'A thing is theirs from the chapter given, and gone at the second if one is given. Outside the story, the kit is what it is at the furthest chapter played, or chapter 3 if none.', '',
  ...Object.entries(G.the_three).flatMap(([id, P]) => [`### ${id[0].toUpperCase() + id.slice(1)}`, '', '| Thing | Where | When | Rule | Weight | From |', '|---|---|---|---|---|---|', ...P.kit.map(row), '']),
  '## The weight of a blow', '', G.blows.says, '', '| Weapon | kg | Wind-up | Strike | Stop | Recoil | Thrown back |', '|---|---|---|---|---|---|---|',
  ...[['w-watch-dagger', 0], ['w-watch-longsword', 0], ['w-watch-glaive', 1], ['w-fen-maul', 0]].map(([id, reach]) => { const k = byId.get(id).weight_kg, f = (a) => a[0] + a[1] * k; let w = f(G.blows.wind), s = f(G.blows.strike); if (reach) { w *= 0.7; s *= 1.2; } return `| ${byId.get(id).rule.srd} | ${k} | ${w.toFixed(2)} s | ${s.toFixed(2)} s | ${f(G.blows.stop).toFixed(2)} s | ${f(G.blows.recoil).toFixed(2)} s | ${f(G.blows.stagger).toFixed(2)} m |`; }), '',
  '## The push', '', G.push.says, '', '## The pipe', '', G.pipe, '', '## Fighting styles', '', G.styles_added, ''];
fs.writeFileSync(R + 'data/rules/gear.md', md.join('\n'));
console.log('gear.json written:', Object.values(G.the_three).reduce((s, P) => s + P.kit.length, 0), 'kit lines');
