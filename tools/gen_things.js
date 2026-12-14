#!/usr/bin/env node
// C1. Builds the catalogue of things by rule: every row of the open rules' weapon, armour and gear tables, made
// by each maker of the world who could make it, in that maker's own material, priced in that country's money.
// Output: data/things/catalogue.json and one readable page per class in data/things/.
// Rules footing: SRD 5.1 (see NOTICE.md). Weapon and armour rows checked against web copies of the SRD 5.1 tables on 2026-12-14; gear rows are from memory.
// Everything here is new work, approved by the owner (O39), except entries marked source "lore".
'use strict';
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'data', 'things');
fs.mkdirSync(OUT, { recursive: true });

// ---- money (the lore names the units; the rates between them are new) ----
const MONEY = {
  measure: { name: 'measure of salt', per_measure: 1, lore: 'Salt is the money of the Blackfen. A measure is the Watch\'s salt cup struck level.' },
  night: { name: 'night of oil', per_measure: 3, lore: 'Lamp oil is money everywhere a ship lands. The night: oil for one lamp, dusk to dawn.', new: 'Rate: one night is three measures (a flask of lamp oil is 3 measures at the Watchhouse).' },
  mark: { name: 'silver mark', per_measure: 10, lore: 'Silver is the money of the quays and Vauclere. The unit is the mark.', new: 'Rate: one mark is ten measures.' },
  none: { name: 'not counted', per_measure: null, lore: 'Slag-iron plate is not counted. It is inherited, hidden, killed for.' }
};

// ---- makers ----
// kind: made (still made), mended (kept going with salvaged iron), salvaged (older than the Smothering), heirloom.
const MAKERS = {
  fen: { tag: "A fen knot finishes it.", adj: 'Fen', land: 'the Blackfen', money: 'measure', kind: 'made', kf: 0.5, wf: 1.05, wear: 'poor',
    metal: 're-forged scrap iron', wood: 'bog-pine', hideOf: 'peat-boar hide', cloth: 'fen linen',
    look: 'The iron is re-forged scrap, grey and pitted, and no two pieces match.', touch: 'Whipped with eelskin where a hand goes.',
    lore: 'What is made is made from the fen: reed, peat, hide, fat, chalk, brine. Smiths re-forge scrap.' },
  watch: { tag: "A tower number is marked on it.", adj: 'Crown-issue', land: 'the Causeway Watch', money: 'measure', kind: 'salvaged', kf: 1.0, wf: 1.0, wear: 'ordinary',
    metal: 'Citadel steel', wood: 'seasoned ash', hideOf: 'oiled leather', cloth: 'issue linen',
    look: 'Citadel steel, tarnished, because oil went to the lamps first.', touch: 'A tower number is punched where the maker\'s mark would be.',
    lore: 'Forged in the Highland Citadels\' smithies before the Breaking and issued out of Wexhaven\'s armouries. After S.3 the Watch got no more.' },
  bell: { tag: "A bell-tender's tally is scratched on it.", adj: 'Bell Road', land: 'the Bell Road', money: 'measure', kind: 'mended', kf: 0.8, wf: 1.1, wear: 'poor',
    metal: 'bell-bronze', wood: 'belfry oak', hideOf: 'bell-rope hide', cloth: 'slabfleece felt',
    look: 'Bell-bronze, cast from a cracked bell: yellow where it is handled and green where it is not.', touch: 'It rings a little if it is struck.',
    lore: 'The bell-tenders keep the Road\'s bells. Slabfleece felt will not burn.', isNew: 'Bell-bronze as a working metal is new.' },
  citadel: { tag: "A Dunmarrow stamp is on it.", adj: 'Citadel', land: 'the Highland Citadels', money: 'none', kind: 'heirloom', kf: 6, wf: 1.15, wear: 'sturdy',
    metal: 'slag-iron', wood: 'pit-prop oak', hideOf: 'oiled leather', cloth: 'hewers\' wool',
    look: 'Slag-iron: dark, heavy and faintly greasy to the eye, and warm long after it leaves a fire.', touch: 'A Dunmarrow smith\'s stamp sits under the grip.',
    lore: 'Slag-iron holds what is put into it. No slag-iron has been forged since the Citadels fell, so every piece is an heirloom.' },
  seam: { tag: "It has no stamp.", adj: 'Black Seam', land: 'the Black Seam', money: 'none', kind: 'heirloom', kf: 10, wf: 1.2, wear: 'sturdy',
    metal: 'Black Seam slag-iron', wood: 'pit-prop oak', hideOf: 'oiled leather', cloth: 'hewers\' wool',
    look: 'Black Seam slag-iron, the richest ever found: black with no shine at all, and it holds a fire\'s heat until morning.', touch: 'No stamp. Nobody who owned one needed to be told.',
    lore: 'The Black Seam, the richest slag-iron ever found.' },
  downs: { tag: "It carries the grange's brand.", adj: 'Grange-hold', land: 'the Downs', money: 'measure', kind: 'mended', kf: 0.8, wf: 1.0, wear: 'ordinary',
    metal: 'mended iron', wood: 'down ash', hideOf: 'sheep hide', cloth: 'down wool',
    look: 'Farm iron, re-hafted more than once, kept bright by use.', touch: 'The grange\'s brand is burned into the haft.',
    lore: 'Each walled grange-hold sows rye in the thaw mud and hires wintermen to guard the granary.' },
  wrack: { tag: "Old ship's paint shows on it.", adj: 'Wrack Shore', land: 'the Wrack Shore', money: 'night', kind: 'mended', kf: 0.7, wf: 1.1, wear: 'poor',
    metal: 'ship\'s iron', wood: 'hull planking', hideOf: 'hull-seal hide', cloth: 'sailcloth',
    look: 'Made from a wreck: ship\'s iron and hull planking, with copper nails where a smith would have used rivets.', touch: 'Old paint shows in the grain.',
    lore: 'A few dozen wreckers to a cove, in huts roofed with hull planking, who say they only salvage.' },
  skerry: { tag: "An owner's boat-mark is cut in it.", adj: 'Skerry', land: 'the Skerries', money: 'night', kind: 'made', kf: 0.9, wf: 0.95, wear: 'ordinary',
    metal: 'boat iron', wood: 'driftwood and whalebone', hideOf: 'sealskin', cloth: 'oiled wool',
    look: 'Boat iron on whalebone and driftwood, black with rendered oil.', touch: 'An owner\'s boat-mark is cut in it.',
    lore: 'Forty-odd islands that live on whales, seals, cod and rendered oil.' },
  quay: { tag: "A counting-house stamp is on it.", adj: 'Quay-made', land: 'the Sable Shore', money: 'mark', kind: 'made', kf: 1.0, wf: 1.0, wear: 'ordinary',
    metal: 'quay steel', wood: 'southern ash', hideOf: 'dressed leather', cloth: 'quay broadcloth',
    look: 'Plain southern steel, well finished, with a counting-house\'s assay stamp.', touch: 'It was made to be sold, and looks it.',
    lore: 'Eleven walled ports, each ruled by its counting-houses.', isNew: 'That the quays forge their own steel is new.' },
  vauclere: { tag: "A cloth-town seal hangs from it.", adj: 'Vauclere', land: 'Vauclere', money: 'mark', kind: 'made', kf: 1.2, wf: 1.0, wear: 'ordinary',
    metal: 'river steel', wood: 'terrace walnut', hideOf: 'court leather', cloth: 'cloth-town wool',
    look: 'River-valley steel, blued, with more finish than it needs.', touch: 'The fittings are chased with vine leaves, from before the vines failed.',
    lore: 'A kingdom of river valleys, terraces and cloth towns.', isNew: 'Vauclere\'s arms trade is new.' },
  sephar: { tag: "A small sun disc is marked on it.", adj: 'Sephar', land: 'Sephar', money: 'night', kind: 'made', kf: 1.0, wf: 0.95, wear: 'ordinary',
    metal: 'canal bronze', wood: 'river reed and tamarisk', hideOf: 'river-cattle hide', cloth: 'white linen',
    look: 'Pale bronze, kept polished: in Sephar a dull blade is an insult to the light.', touch: 'A small sun disc is set where the hand closes.',
    lore: 'Canals, mud-brick cities and the faith of the Unconquered Day.', isNew: 'Sephar\'s bronze and its pricing in nights are new.' },
  weald: { tag: "The steading's mark is cut small on it.", adj: 'Weald', land: 'the Weald', money: 'measure', kind: 'made', kf: 0.6, wf: 1.0, wear: 'ordinary',
    metal: 'steading iron', wood: 'Weald oak', hideOf: 'lath-deer hide', cloth: 'steading wool',
    look: 'Good oak and a small careful amount of iron, blacked with pitch against the wet.', touch: 'The steading\'s mark is cut small near the end.',
    lore: 'Timber, pitch and charcoal. Free steadings answer to the Moot of Posts.', isNew: 'Pricing Weald goods in salt is new.' },
  hoar: { tag: "It is carved in a hand nobody south of the Scald can read.", adj: 'Hoarfolk', land: 'the Hoar', money: 'measure', kind: 'made', kf: 0.9, wf: 0.85, wear: 'poor',
    metal: 'bone and antler', wood: 'antler and driftwood', hideOf: 'sealskin', cloth: 'old reindeer hide',
    look: 'Bone, antler and sinew, with no metal in it anywhere.', touch: 'Carved along its length in a hand nobody south of the Scald can read.',
    lore: 'Skins and seal-oil lamps, traded for salt. The Hoarfolk share no words with anyone south of the Scald.' },
  halsing: { tag: "The Deeps Company's tally number is on it.", adj: 'Halsing', land: 'the White Deeps', money: 'mark', kind: 'made', kf: 0.9, wf: 1.1, wear: 'sturdy',
    metal: 'mine steel', wood: 'gallery pine', hideOf: 'salt-cured hide', cloth: 'miners\' canvas',
    look: 'Mine steel, short and thick, white at the edges with salt.', touch: 'The Deeps Company\'s tally number is stamped on it.',
    lore: 'The oldest rock-salt mines on the Round, under the mine town of Halsing.' }
};
const ALL = Object.keys(MAKERS);

// ---- the open rules' weapon table (SRD 5.1) ----
// [key, SRD name, class, cost gp, damage, weight lb, properties, world name, look, material class, makers]
const W = [
  ['club', 'Club', 'simple melee', 0.1, '1d4 bludgeoning', 2, 'light', 'cudgel', 'A short thick stick with the bark off.', 'wood', ALL],
  ['dagger', 'Dagger', 'simple melee', 2, '1d4 piercing', 1, 'finesse, light, thrown (range 20/60)', 'knife', 'A hand\'s length of edge on a plain grip.', 'metal', ALL],
  ['greatclub', 'Greatclub', 'simple melee', 0.2, '1d8 bludgeoning', 10, 'two-handed', 'great cudgel', 'A fence post\'s worth of timber, swung in both hands.', 'wood', ['fen', 'downs', 'wrack', 'weald', 'halsing', 'bell']],
  ['handaxe', 'Handaxe', 'simple melee', 5, '1d6 slashing', 2, 'light, thrown (range 20/60)', 'hatchet', 'A small axe for kindling, which will do for more.', 'metal', ['fen', 'watch', 'bell', 'citadel', 'downs', 'wrack', 'skerry', 'quay', 'vauclere', 'weald', 'hoar', 'halsing']],
  ['javelin', 'Javelin', 'simple melee', 0.5, '1d6 piercing', 2, 'thrown (range 30/120)', 'casting spear', 'A light spear balanced to be thrown.', 'haft', ['fen', 'watch', 'downs', 'wrack', 'skerry', 'quay', 'vauclere', 'sephar', 'weald', 'hoar']],
  ['lighthammer', 'Light hammer', 'simple melee', 2, '1d4 bludgeoning', 2, 'light, thrown (range 20/60)', 'hand hammer', 'A workman\'s hammer with a square face.', 'metal', ['fen', 'watch', 'bell', 'citadel', 'downs', 'wrack', 'quay', 'vauclere', 'weald', 'halsing']],
  ['mace', 'Mace', 'simple melee', 5, '1d6 bludgeoning', 4, '', 'mace', 'A flanged head on a short haft.', 'metal', ['watch', 'bell', 'citadel', 'seam', 'quay', 'vauclere', 'sephar', 'halsing']],
  ['quarterstaff', 'Quarterstaff', 'simple melee', 0.2, '1d6 bludgeoning', 4, 'versatile (1d8)', 'staff', 'A straight staff as tall as its owner.', 'wood', ALL.filter(m => m !== 'seam' && m !== 'citadel')],
  ['sickle', 'Sickle', 'simple melee', 1, '1d4 slashing', 2, 'light', 'reaping hook', 'A curved blade for cutting reed or rye.', 'metal', ['fen', 'bell', 'downs', 'quay', 'vauclere', 'sephar', 'weald']],
  ['spear', 'Spear', 'simple melee', 1, '1d6 piercing', 3, 'thrown (range 20/60), versatile (1d8)', 'lugged spear', 'A broad head with two lugs below it, to stop what it is in from coming up the shaft.', 'haft', ALL.filter(m => m !== 'seam')],
  ['lightcrossbow', 'Crossbow, light', 'simple ranged', 25, '1d8 piercing', 5, 'ammunition (range 80/320), loading, two-handed', 'latch crossbow', 'A light crossbow spanned by hand with a goat\'s-foot lever.', 'mech', ['watch', 'quay', 'vauclere', 'halsing', 'downs']],
  ['dart', 'Dart', 'simple ranged', 0.05, '1d4 piercing', 0.25, 'finesse, thrown (range 20/60)', 'throwing dart', 'A weighted point with a flight of feather or hide.', 'haft', ['fen', 'watch', 'quay', 'vauclere', 'sephar', 'hoar', 'skerry']],
  ['shortbow', 'Shortbow', 'simple ranged', 25, '1d6 piercing', 2, 'ammunition (range 80/320), two-handed', 'short bow', 'A hunting bow, short enough to use in reeds.', 'wood', ['fen', 'downs', 'quay', 'vauclere', 'sephar', 'weald', 'hoar', 'skerry']],
  ['sling', 'Sling', 'simple ranged', 0.1, '1d4 bludgeoning', 0, 'ammunition (range 30/120)', 'sling', 'Two cords and a cradle.', 'hide', ['fen', 'downs', 'wrack', 'sephar', 'weald', 'hoar', 'bell']],
  ['battleaxe', 'Battleaxe', 'martial melee', 10, '1d8 slashing', 4, 'versatile (1d10)', 'broadaxe', 'A broad single bit on a haft long enough for two hands.', 'metal', ['watch', 'citadel', 'seam', 'downs', 'quay', 'vauclere', 'weald', 'fen', 'halsing']],
  ['flail', 'Flail', 'martial melee', 10, '1d8 bludgeoning', 2, '', 'threshing flail', 'A swingle on a hinge, bound with iron.', 'metal', ['downs', 'watch', 'quay', 'vauclere', 'fen']],
  ['glaive', 'Glaive', 'martial melee', 20, '1d10 slashing', 6, 'heavy, reach, two-handed', 'glaive', 'A long single-edged blade on a pole.', 'haft', ['watch', 'downs', 'quay', 'vauclere', 'citadel', 'skerry']],
  ['greataxe', 'Greataxe', 'martial melee', 30, '1d12 slashing', 7, 'heavy, two-handed', 'long axe', 'A felling axe with the haft lengthened.', 'metal', ['watch', 'citadel', 'seam', 'quay', 'vauclere', 'weald', 'downs']],
  ['greatsword', 'Greatsword', 'martial melee', 50, '2d6 slashing', 6, 'heavy, two-handed', 'great sword', 'A sword for two hands, carried on the shoulder because nothing sheathes it.', 'metal', ['watch', 'citadel', 'seam', 'quay', 'vauclere']],
  ['halberd', 'Halberd', 'martial melee', 20, '1d10 slashing', 6, 'heavy, reach, two-handed', 'halberd', 'An axe blade, a spike and a hook on one pole.', 'haft', ['watch', 'citadel', 'downs', 'quay', 'vauclere']],
  ['lance', 'Lance', 'martial melee', 10, '1d12 piercing', 6, 'reach, special', 'lance', 'A long spear meant to be couched.', 'haft', ['watch', 'quay', 'vauclere', 'skerry']],
  ['longsword', 'Longsword', 'martial melee', 15, '1d8 slashing', 3, 'versatile (1d10)', 'arming sword', 'A straight double-edged sword with a plain cross.', 'metal', ['watch', 'citadel', 'seam', 'quay', 'vauclere']],
  ['maul', 'Maul', 'martial melee', 10, '2d6 bludgeoning', 10, 'heavy, two-handed', 'sledge', 'A quarry sledge.', 'metal', ['fen', 'watch', 'citadel', 'downs', 'quay', 'weald', 'halsing', 'bell']],
  ['morningstar', 'Morningstar', 'martial melee', 15, '1d8 piercing', 4, '', 'spiked mace', 'A mace head set with spikes.', 'metal', ['watch', 'bell', 'citadel', 'quay', 'vauclere', 'downs']],
  ['pike', 'Pike', 'martial melee', 5, '1d10 piercing', 18, 'heavy, reach, two-handed', 'pike', 'Three times a man\'s height of ash with a small point.', 'haft', ['watch', 'downs', 'quay', 'vauclere']],
  ['rapier', 'Rapier', 'martial melee', 25, '1d8 piercing', 2, 'finesse', 'thrusting sword', 'A narrow stiff blade made for the point.', 'metal', ['quay', 'vauclere', 'citadel']],
  ['scimitar', 'Scimitar', 'martial melee', 25, '1d6 slashing', 3, 'finesse, light', 'hanger', 'A short curved sword, good in a crowd or a boat.', 'metal', ['watch', 'wrack', 'quay', 'vauclere', 'sephar', 'citadel', 'skerry']],
  ['shortsword', 'Shortsword', 'martial melee', 10, '1d6 piercing', 2, 'finesse, light', 'short sword', 'A broad stabbing blade the length of a forearm.', 'metal', ['watch', 'citadel', 'seam', 'quay', 'vauclere', 'sephar', 'halsing']],
  ['trident', 'Trident', 'martial melee', 5, '1d6 piercing', 4, 'thrown (range 20/60), versatile (1d8)', 'eel spear', 'Three barbed tines on a pole.', 'haft', ['fen', 'wrack', 'skerry', 'quay', 'sephar']],
  ['warpick', 'War pick', 'martial melee', 5, '1d8 piercing', 2, '', 'pick', 'A hewer\'s pick with one beak.', 'metal', ['watch', 'citadel', 'seam', 'quay', 'halsing', 'bell']],
  ['warhammer', 'Warhammer', 'martial melee', 15, '1d8 bludgeoning', 2, 'versatile (1d10)', 'war hammer', 'A hammer face one side, a beak the other.', 'metal', ['watch', 'bell', 'citadel', 'seam', 'quay', 'vauclere', 'halsing']],
  ['whip', 'Whip', 'martial melee', 2, '1d4 slashing', 3, 'finesse, reach', 'lash', 'A plaited drover\'s lash.', 'hide', ['fen', 'downs', 'skerry', 'quay', 'sephar', 'vauclere']],
  ['blowgun', 'Blowgun', 'martial ranged', 10, '1 piercing', 1, 'ammunition (range 25/100), loading', 'blowpipe', 'A straight reed as long as an arm.', 'wood', ['fen', 'sephar']],
  ['handcrossbow', 'Crossbow, hand', 'martial ranged', 75, '1d6 piercing', 3, 'ammunition (range 30/120), light, loading', 'palm crossbow', 'A crossbow small enough for one hand.', 'mech', ['quay', 'vauclere']],
  ['heavycrossbow', 'Crossbow, heavy', 'martial ranged', 50, '1d10 piercing', 18, 'ammunition (range 100/400), heavy, loading, two-handed', 'winch crossbow', 'A wall crossbow spanned with a windlass.', 'mech', ['watch', 'quay', 'vauclere', 'citadel']],
  ['longbow', 'Longbow', 'martial ranged', 50, '1d8 piercing', 2, 'ammunition (range 150/600), heavy, two-handed', 'long bow', 'A bow as tall as its owner.', 'wood', ['watch', 'downs', 'quay', 'vauclere', 'weald']],
  ['net', 'Net', 'martial ranged', 1, 'none', 3, 'special, thrown (range 5/15)', 'casting net', 'A weighted round net.', 'hide', ['fen', 'wrack', 'skerry', 'quay', 'sephar', 'hoar']]
];
// a maker's own word for a row, where the world has one
const OWN = {
  skerry: { javelin: 'harpoon', lance: 'whale lance', glaive: 'flensing spade', dagger: 'flensing knife', trident: 'cod gaff' },
  hoar: { javelin: 'seal harpoon', dagger: 'bone knife', spear: 'ice spear', club: 'antler club' },
  halsing: { warpick: 'salt-hewer\'s pick', maul: 'gallery sledge' },
  citadel: { warpick: 'hewer\'s pick' }, seam: { warpick: 'hewer\'s pick' },
  wrack: { trident: 'boat gaff', scimitar: 'wrecker\'s hanger', club: 'belaying pin' },
  fen: { trident: 'eel spear', spear: 'boar-lugged spear', sickle: 'reed hook', dagger: 'eel knife' },
  downs: { sickle: 'rye hook', flail: 'threshing flail' },
  weald: { battleaxe: 'felling axe', handaxe: 'limbing hatchet', maul: 'splitting maul' },
  watch: { longsword: 'arming sword', spear: 'boar-lugged spear' },
  sephar: { scimitar: 'river sword', whip: 'canal lash' },
  bell: { mace: 'clapper mace', lighthammer: 'tuning hammer' }
};
function matWord(m, cls) { const k = MAKERS[m]; return cls === 'wood' ? k.wood : cls === 'hide' ? k.hideOf : k.metal; }
function price(gp, m) {
  const k = MAKERS[m];
  const meas = Math.max(0.5, Math.round(5 * Math.sqrt(gp) * k.kf * 2) / 2);
  if (k.money === 'none') return { amount: null, unit: 'not counted', says: 'Inherited, hidden, killed for. Never priced.', worth_in_measures: meas };
  const per = MONEY[k.money].per_measure;
  const amt = Math.max(0.05, Math.round(meas / per * 20) / 20);
  return { amount: amt, unit: MONEY[k.money].name, worth_in_measures: Math.round(amt * per * 2) / 2 };
}
const kg = lb => Math.round(lb * 0.4536 * 100) / 100;
const things = [];
const seen = new Set();
function add(t) { if (seen.has(t.id)) throw new Error('duplicate id ' + t.id); seen.add(t.id); things.push(t); }
const cap = s => s[0].toUpperCase() + s.slice(1);
const wearSays = { poor: 'Wears fast: mend it at every hearth.', ordinary: 'Wears as iron does.', sturdy: 'Wears slowly.' };

// weapons
for (const [key, srd, cls, gp, dmg, lb, props, wname, look, mc, makers] of W) for (const m of makers) {
  const k = MAKERS[m], own = (OWN[m] || {})[key] || wname;
  const bone = m === 'hoar';
  const wlb = Math.round(lb * k.wf * 100) / 100;
  add({ id: `w-${m}-${key}`, class: 'weapon', name: `${k.adj} ${own}`, base: wname, maker: m, land: k.land, made: k.kind,
    material: matWord(m, mc === 'haft' || mc === 'mech' ? 'metal' : mc) + (mc === 'haft' ? ' on ' + k.wood : mc === 'mech' ? ' and ' + k.wood : ''),
    look: `${look} ${mc === 'wood' ? cap(k.wood) + '.' : mc === 'hide' ? cap(k.hideOf) + '.' : k.look} ${k.touch}`,
    weight_lb: wlb, weight_kg: kg(wlb), price: price(gp, m),
    rule: { srd: srd, group: cls, damage: dmg, properties: props || 'none' },
    wear: bone ? 'poor' : k.wear, wear_says: bone ? 'Bone and antler: it breaks before it bends.' : wearSays[k.wear],
    takes_a_mark: (m === 'citadel' || m === 'seam') && mc === 'metal' && /slashing|piercing/.test(dmg), source: 'new' });
}
// marked blades: only slag-iron blades take a mark, and one blade takes one mark (lore)
const MARKS = {
  glim: ['Glim', 'Gives cold light along its length.', 'The blade is a dim light, which frees the other hand for a shield.', 'You are lit whenever it is drawn.', 'A pale blue line runs along the edge.'],
  keen: ['Keen', 'Bites through mail and hide.', 'Ignores part of armour and hide.', 'The blade wears twice as fast.', 'The edge is too thin to see end on.'],
  rime: ['Rime', 'Chills what it wounds, and slows it.', 'A wounded beast moves slower for a few seconds.', 'The wielder\'s own breath returns slower.', 'Frost stands on the flat in any weather.'],
  ember: ['Ember', 'Stays forge-hot: it sears a wound shut and burns spores at a touch.', 'Sears a bleed shut and burns spores at a touch.', 'It glows orange and cannot be sheathed while hot.', 'The steel shows dull orange a finger back from the edge.'],
  dull: ['Dull-voice', 'Rings softly, so a clang carries half as far.', 'A wall clang carries half as far.', 'The blade lodges more often.', 'Struck, it gives a sound like a hand on a table.']
};
for (const t of things.filter(t => t.takes_a_mark)) for (const [mk, [nm, does, play, catchh, mlook]] of Object.entries(MARKS)) {
  add({ ...t, id: `${t.id}-${mk}`, name: `${t.name}, ${nm}-marked`, look: `${t.look} ${mlook}`, takes_a_mark: false,
    mark: { name: nm, does, in_play: play, the_catch: catchh, holds: 'One landing. Renewed at the hearth fire by someone who knows its word.', source: 'lore' },
    rule: { ...t.rule, mark_footing: 'New. Rules for marks are written in D (data/rules).' }, price: { ...t.price, says: 'Every marked blade is an heirloom. The reavers hunt them.' } });
}

// ---- armour (SRD 5.1) ----
const A = [
  ['padded', 'Padded', 'light', 5, '11 + Dex modifier', null, true, 8, 'quilted gambeson', 'Linen quilted over wool in long rows.', 'cloth', ['fen', 'watch', 'bell', 'downs', 'skerry', 'quay', 'vauclere', 'sephar', 'weald', 'hoar', 'halsing', 'wrack']],
  ['leather', 'Leather', 'light', 10, '11 + Dex modifier', null, false, 10, 'boiled jack', 'Hide boiled hard in wax and laced at the sides.', 'hide', ['fen', 'watch', 'downs', 'wrack', 'skerry', 'quay', 'vauclere', 'sephar', 'weald', 'halsing']],
  ['studded', 'Studded leather', 'light', 45, '12 + Dex modifier', null, false, 13, 'nailed jack', 'A leather jack set close with nail heads.', 'hide', ['downs', 'wrack', 'quay', 'vauclere', 'halsing', 'watch']],
  ['hide', 'Hide', 'medium', 10, '12 + Dex modifier (max 2)', null, false, 12, 'hide coat', 'Thick raw hide, hair left on, worn belted.', 'hide', ['fen', 'downs', 'wrack', 'skerry', 'weald', 'hoar', 'bell']],
  ['chainshirt', 'Chain shirt', 'medium', 50, '13 + Dex modifier (max 2)', null, false, 20, 'mail shirt', 'A short shirt of riveted rings.', 'metal', ['watch', 'quay', 'vauclere', 'halsing', 'citadel']],
  ['scale', 'Scale mail', 'medium', 50, '14 + Dex modifier (max 2)', null, true, 45, 'scale coat', 'Small plates sewn overlapping on a leather coat.', 'metal', ['bell', 'citadel', 'quay', 'vauclere', 'sephar']],
  ['breastplate', 'Breastplate', 'medium', 400, '14 + Dex modifier (max 2)', null, false, 20, 'breastplate', 'One fitted plate for the chest and one for the back.', 'metal', ['citadel', 'seam', 'quay', 'vauclere', 'sephar', 'bell']],
  ['halfplate', 'Half plate', 'medium', 750, '15 + Dex modifier (max 2)', null, true, 40, 'half harness', 'Plates for the body, arms and thighs, with nothing below the knee.', 'metal', ['citadel', 'quay', 'vauclere']],
  ['ringmail', 'Ring mail', 'heavy', 30, '14', null, true, 40, 'ringed coat', 'Heavy rings sewn flat to a leather coat.', 'metal', ['watch', 'downs', 'quay', 'fen']],
  ['chainmail', 'Chain mail', 'heavy', 75, '16', 13, true, 55, 'mail hauberk', 'Riveted mail to the knee, over a quilted coat.', 'metal', ['watch', 'quay', 'vauclere', 'citadel']],
  ['splint', 'Splint', 'heavy', 200, '17', 15, true, 60, 'splinted harness', 'Long narrow plates riveted to leather, with mail at the joints.', 'metal', ['citadel', 'quay', 'vauclere', 'watch']],
  ['plate', 'Plate', 'heavy', 1500, '18', 15, true, 65, 'full harness', 'Shaped plates over the whole body.', 'metal', ['citadel', 'seam', 'quay', 'vauclere']],
  ['shield', 'Shield', 'shield', 10, '+2', null, false, 6, 'targe', 'A round board faced with hide, with one grip and one strap.', 'wood', ALL.filter(m => m !== 'hoar' && m !== 'seam')]
];
for (const [key, srd, cls, gp, ac, str, stealth, lb, wname, look, mc, makers] of A) for (const m of makers) {
  const k = MAKERS[m];
  const cl = mc === 'cloth' ? k.cloth : mc === 'hide' ? k.hideOf : mc === 'wood' ? k.wood : k.metal;
  const wlb = Math.round(lb * k.wf);
  add({ id: `a-${m}-${key}`, class: key === 'shield' ? 'shield' : 'armour', name: `${k.adj} ${wname}`, base: wname, maker: m, land: k.land, made: k.kind, material: cl,
    look: `${look} ${mc === 'metal' ? k.look : cap(cl) + '.'} ${k.touch}`, weight_lb: wlb, weight_kg: kg(wlb), price: price(gp, m),
    rule: { srd, group: cls, armour_class: ac, strength: str ? 'Str ' + str : 'none', stealth: stealth ? 'disadvantage' : 'no penalty' },
    wear: k.wear, wear_says: wearSays[k.wear], holds_heat: m === 'citadel' || m === 'seam' ? 'Slag-iron: warmed at a fire, it stays warm for hours.' : undefined, source: 'new' });
}

// ---- clothes for every part of the body ----
// No garment has an Armour Class of its own: the harness row sets it. What a garment does is in D4's terms:
// warmth 0 to 3, whether it sheds wet, whether it masks the breath, whether it is quiet.
const G = [
  // [key, slot, name, look, material class, lb, gp, warmth, wet, mask, quiet]
  ['coif', 'head', 'padded coif', 'A quilted cap tied under the chin.', 'cloth', 0.5, 0.5, 1, 0, 0, 1],
  ['hood', 'head', 'hood', 'A deep hood with a short cape to the shoulders.', 'cloth', 0.5, 0.5, 1, 1, 0, 1],
  ['cap', 'head', 'cap', 'A close round cap.', 'cloth', 0.25, 0.2, 1, 0, 0, 1],
  ['furcap', 'head', 'hide cap', 'A cap of hide with the hair in and flaps for the ears.', 'hide', 0.75, 1, 2, 1, 0, 1],
  ['kettle', 'head', 'kettle hat', 'A wide-brimmed iron hat that sheds ash and whatever falls.', 'metal', 3, 8, 0, 1, 0, 0],
  ['mask', 'face', 'wet-cloth mask', 'A folded cloth tied over nose and mouth and kept wet.', 'cloth', 0.4, 0.2, 0, 0, 1, 1],
  ['scarf', 'face', 'scarf', 'A long strip wound twice round the face.', 'cloth', 0.3, 0.2, 1, 0, 0, 1],
  ['veil', 'face', 'ash veil', 'Loose-woven cloth hung from a hat brim, to keep ash from the eyes.', 'cloth', 0.2, 0.3, 0, 0, 1, 1],
  ['neckcloth', 'neck', 'neckcloth', 'A square of cloth knotted at the throat.', 'cloth', 0.2, 0.1, 1, 0, 0, 1],
  ['collar', 'neck', 'hide collar', 'A stiff standing collar of hide, buckled behind.', 'hide', 0.75, 1, 0, 0, 0, 1],
  ['cloak', 'shoulders', 'cloak', 'A heavy cloak to the calf with one clasp.', 'cloth', 4, 1, 2, 1, 0, 1],
  ['cape', 'shoulders', 'short cape', 'A cape to the elbow that leaves the arms free.', 'cloth', 1.5, 0.5, 1, 1, 0, 1],
  ['mantle', 'shoulders', 'hide mantle', 'A whole hide worn over both shoulders, hair out.', 'hide', 5, 2, 3, 1, 0, 1],
  ['oilcape', 'shoulders', 'oiled cape', 'Cloth soaked in oil or pitch until it sheds rain.', 'cloth', 2.5, 1, 1, 1, 0, 0],
  ['shirt', 'body', 'shirt', 'A long shirt, worn next to the skin.', 'cloth', 0.5, 0.5, 0, 0, 0, 1],
  ['tunic', 'body', 'tunic', 'A belted tunic to the knee.', 'cloth', 1.5, 0.5, 1, 0, 0, 1],
  ['smock', 'body', 'work smock', 'A loose smock, patched at the elbows.', 'cloth', 1.5, 0.3, 1, 0, 0, 1],
  ['coat', 'body', 'long coat', 'A lined coat to the shin with wooden toggles.', 'cloth', 4, 2, 2, 0, 0, 1],
  ['jerkin', 'body', 'hide jerkin', 'A sleeveless hide jerkin, laced in front.', 'hide', 3, 1, 1, 1, 0, 1],
  ['mittens', 'hands', 'mittens', 'Thick mittens on a cord through the sleeves.', 'cloth', 0.3, 0.2, 2, 0, 0, 1],
  ['gloves', 'hands', 'gloves', 'Five-fingered hide gloves.', 'hide', 0.4, 0.5, 1, 1, 0, 1],
  ['wraps', 'hands', 'hand wraps', 'Strips wound round the palm and wrist.', 'cloth', 0.1, 0.05, 0, 0, 0, 1],
  ['gauntlet', 'hands', 'gauntlets', 'Hide gloves backed with small plates.', 'metal', 2, 5, 0, 0, 0, 0],
  ['belt', 'waist', 'belt', 'A broad belt with a ring for a tool and a loop for a knife.', 'hide', 0.75, 0.5, 0, 0, 0, 1],
  ['sash', 'waist', 'sash', 'A long cloth wound three times round the waist.', 'cloth', 0.5, 0.3, 1, 0, 0, 1],
  ['apron', 'waist', 'apron', 'A hide apron from chest to knee.', 'hide', 2, 0.5, 0, 1, 0, 1],
  ['hose', 'legs', 'hose', 'Woollen hose tied to the belt.', 'cloth', 0.75, 0.5, 1, 0, 0, 1],
  ['breeches', 'legs', 'breeches', 'Loose breeches gathered below the knee.', 'cloth', 1, 0.5, 1, 0, 0, 1],
  ['leggings', 'legs', 'hide leggings', 'Hide leggings laced up the outside.', 'hide', 2, 1, 1, 1, 0, 1],
  ['lgreaves', 'legs', 'leather greaves', 'Boiled leather shaped to the shin.', 'hide', 1.5, 2.5, 0, 1, 0, 1],
  ['sgreaves', 'legs', 'splinted greaves', 'Iron strips riveted down a leather shin guard.', 'metal', 3, 8, 0, 1, 0, 0],
  ['shoes', 'feet', 'shoes', 'Turned shoes with a strap.', 'hide', 1, 0.5, 0, 0, 0, 1],
  ['boots', 'feet', 'boots', 'Boots to the calf, greased.', 'hide', 2.5, 1, 1, 1, 0, 1],
  ['waders', 'feet', 'thigh boots', 'Boots to the thigh, tied to the belt, for standing in water.', 'hide', 4, 2, 1, 1, 0, 0],
  ['clogs', 'feet', 'clogs', 'Wooden soles with a hide upper, loud on stone.', 'wood', 2, 0.2, 0, 1, 0, 0],
  ['footwraps', 'feet', 'foot wraps', 'Cloth wound from toe to knee under a shoe.', 'cloth', 0.3, 0.05, 1, 0, 0, 1]
];
const CLOTHIERS = ALL.filter(m => m !== 'seam');
for (const [key, slot, nm, look, mc, lb, gp, warmth, wet, mask, quiet] of G) for (const m of CLOTHIERS) {
  const k = MAKERS[m];
  if (mc === 'metal' && ['hoar', 'weald', 'skerry', 'wrack', 'sephar'].includes(m)) continue;
  if (m === 'citadel' && mc !== 'metal' && !['coif', 'hood', 'coat', 'gloves', 'boots', 'belt', 'apron', 'mask'].includes(key)) continue;
  if (m === 'hoar' && mc === 'cloth' && !['hood', 'cloak', 'coat', 'mittens', 'breeches', 'footwraps', 'tunic'].includes(key)) continue;
  const mat = mc === 'cloth' ? k.cloth : mc === 'hide' ? k.hideOf : mc === 'wood' ? k.wood : k.metal;
  const w2 = Math.min(3, warmth + ((m === 'hoar' || m === 'skerry') && warmth > 0 ? 1 : 0));
  const wlb = Math.round(lb * k.wf * 100) / 100;
  const felt = m === 'bell' && mc === 'cloth';
  add({ id: `g-${m}-${key}`, class: 'garment', slot, name: `${k.adj} ${nm}`, base: nm, maker: m, land: k.land, made: k.kind === 'heirloom' ? 'salvaged' : k.kind, material: mat,
    look: `${look} ${cap(mat)}${mc === 'metal' ? ': ' + k.look[0].toLowerCase() + k.look.slice(1) : '.'}`, weight_lb: wlb, weight_kg: kg(wlb),
    price: price(gp, m === 'citadel' ? 'watch' : m),
    rule: { armour_class: 'none of its own', warmth: w2, sheds_wet: !!wet, masks_breath: !!mask, quiet: !!quiet, will_not_burn: felt || undefined,
      footing: 'New. Warmth, wet and breath are the terms of D4 (rest, cold, light and dread).' }, source: 'new' });
}

// ---- rings and neckwear ----
const TRINKET_MAT = { fen: 'eel-bone', watch: 'issue brass', bell: 'bell-bronze', citadel: 'slag-iron', downs: 'ram\'s horn', wrack: 'ship\'s copper', skerry: 'whale ivory',
  quay: 'silver', vauclere: 'gilt silver', sephar: 'pale bronze', weald: 'oak and antler', hoar: 'carved antler', halsing: 'rock salt in pitch' };
const T = [
  ['ring', 'ring', 'ring', 'A plain band.', 0.02, 2], ['signet', 'ring', 'signet ring', 'A ring with a flat face cut to press in wax.', 0.03, 5],
  ['thumb', 'ring', 'thumb ring', 'A broad ring for the thumb, worn smooth by a bowstring or a rope.', 0.04, 2],
  ['token', 'neckwear', 'name-token', 'A tag on a cord, so the dead can be named.', 0.05, 0.1], ['cord', 'neckwear', 'needle-case on a cord', 'A small case on a neck cord, for the needle nobody can make now.', 0.1, 1],
  ['pendant', 'neckwear', 'pendant', 'A small weight on a thong, worn under the shirt.', 0.05, 2], ['torc', 'neckwear', 'neck ring', 'An open ring worn at the throat.', 0.3, 10],
  ['clasp', 'neckwear', 'cloak clasp', 'A pin and ring that hold a cloak shut.', 0.1, 1]
];
for (const [key, slot, nm, look, lb, gp] of T) for (const m of Object.keys(TRINKET_MAT)) {
  const k = MAKERS[m], mat = TRINKET_MAT[m];
  add({ id: `t-${m}-${key}`, class: slot === 'ring' ? 'ring' : 'neckwear', slot, name: `${k.adj} ${nm}`, base: nm, maker: m, land: k.land, made: k.kind, material: mat,
    look: `${look} ${cap(mat)}. ${k.tag}`, weight_lb: lb, weight_kg: kg(lb), price: price(gp, m),
    rule: { armour_class: 'none', footing: key === 'token' ? 'Brought to a kept threshold, it puts a name in the book (lore).' : key === 'signet' ? 'SRD 5.1 gear: Signet ring.' : 'No rule of its own. It says where the wearer is from.' }, source: key === 'token' || key === 'cord' ? 'lore' : 'new' });
}

// ---- tools, gear and lights (SRD 5.1 adventuring gear and tools) ----
// [key, SRD name, world name, look, gp, lb, class, makers]
const SEA = ['wrack', 'skerry', 'quay'], NORTH = ['fen', 'watch', 'bell', 'downs'], SOUTH = ['quay', 'vauclere', 'sephar'], MOST = ALL.filter(m => m !== 'seam' && m !== 'citadel');
const GEAR = [
  ['backpack', 'Backpack', 'pack', 'A frame pack with two straps and a tump line.', 2, 5, 'tool', MOST],
  ['bedroll', 'Bedroll', 'bedroll', 'A blanket sewn into a hide cover.', 1, 7, 'tool', MOST],
  ['blanket', 'Blanket', 'blanket', 'A thick blanket with a stripe woven in.', 0.5, 3, 'tool', MOST],
  ['tackle', 'Block and tackle', 'block and tackle', 'Two blocks and a fall of rope.', 1, 5, 'tool', ['watch', 'bell', 'downs', 'wrack', 'skerry', 'quay', 'weald', 'halsing', 'citadel']],
  ['bucket', 'Bucket', 'bucket', 'A staved bucket with a rope handle.', 0.05, 2, 'tool', MOST],
  ['candle', 'Candle', 'tallow candle', 'A tallow dip, yellow and smoky.', 0.01, 0.1, 'light', MOST],
  ['chain', 'Chain (10 feet)', 'chain, ten feet', 'Ten feet of forged links.', 5, 10, 'tool', ['watch', 'bell', 'citadel', 'wrack', 'quay', 'halsing', 'downs']],
  ['chalk', 'Chalk (1 piece)', 'chalk', 'A lump of chalk.', 0.01, 0, 'tool', ['fen', 'bell', 'downs', 'quay', 'halsing', 'watch']],
  ['chest', 'Chest', 'chest', 'A plank chest with a lid and two rope handles.', 5, 25, 'tool', MOST],
  ['climb', "Climber's kit", 'climbing gear', 'Pegs, a waist line and a short axe.', 25, 12, 'tool', ['bell', 'citadel', 'downs', 'quay', 'halsing', 'weald', 'watch']],
  ['crowbar', 'Crowbar', 'crow', 'An iron bar with one end flattened.', 2, 5, 'tool', ['fen', 'watch', 'bell', 'citadel', 'downs', 'wrack', 'quay', 'halsing']],
  ['fishing', 'Fishing tackle', 'lines and hooks', 'Hooks, line, a float and a gaff head.', 1, 4, 'tool', ['fen', 'wrack', 'skerry', 'quay', 'sephar', 'hoar', 'weald']],
  ['flask', 'Flask or tankard', 'flask', 'A stoppered flask.', 0.02, 1, 'tool', MOST],
  ['grapple', 'Grappling hook', 'grapnel', 'Three hooks on one shank.', 2, 4, 'tool', ['watch', 'wrack', 'skerry', 'quay', 'citadel', 'halsing']],
  ['hammer', 'Hammer', 'hammer', 'A claw hammer.', 1, 3, 'tool', MOST.filter(m => m !== 'hoar')],
  ['healer', "Healer's kit", 'healer\'s roll', 'Clean rag, a needle, thread, splints and a stoppered pot, rolled in oilcloth.', 5, 3, 'tool', ['fen', 'watch', 'bell', 'downs', 'skerry', 'quay', 'vauclere', 'sephar', 'weald']],
  ['trap', 'Hunting trap', 'spring trap', 'Iron jaws on a chain.', 5, 25, 'tool', ['fen', 'downs', 'quay', 'weald', 'watch']],
  ['snare', 'Hunting trap', 'snare line', 'Cord nooses on pegs. Same rule as the spring trap, and no iron.', 5, 2, 'tool', ['hoar', 'weald', 'fen']],
  ['ink', 'Ink (1 ounce bottle)', 'ink', 'A horn of oak-gall ink.', 10, 0, 'tool', ['quay', 'vauclere', 'sephar', 'watch']],
  ['pen', 'Ink pen', 'pen', 'A cut quill.', 0.02, 0, 'tool', ['quay', 'vauclere', 'sephar', 'watch', 'fen']],
  ['pot', 'Pot, iron', 'cooking pot', 'A round-bellied pot on three feet. A pot is a household.', 2, 10, 'tool', ['watch', 'citadel', 'quay', 'vauclere', 'halsing']],
  ['ladder', 'Ladder (10-foot)', 'ladder', 'Ten feet of ladder, pegged.', 0.1, 25, 'tool', ['fen', 'bell', 'downs', 'wrack', 'quay', 'weald', 'halsing']],
  ['lamp', 'Lamp', 'oil lamp', 'An open lamp with a floating wick.', 0.5, 1, 'light', ['fen', 'watch', 'skerry', 'wrack', 'quay', 'vauclere', 'sephar', 'hoar', 'halsing']],
  ['bullseye', 'Lantern, bullseye', 'dark lantern', 'A lantern shut on three sides, throwing its light one way.', 10, 2, 'light', ['watch', 'quay', 'vauclere', 'halsing', 'citadel']],
  ['hooded', 'Lantern, hooded', 'horn lantern', 'A shuttered lantern with panes of scraped horn.', 5, 2, 'light', ['fen', 'watch', 'bell', 'downs', 'wrack', 'skerry', 'quay', 'vauclere', 'halsing']],
  ['lock', 'Lock', 'lock', 'An iron lock and its key.', 10, 1, 'tool', ['watch', 'citadel', 'quay', 'vauclere', 'halsing']],
  ['manacles', 'Manacles', 'irons', 'Wrist irons on a short chain.', 2, 6, 'tool', ['watch', 'quay', 'skerry', 'vauclere']],
  ['mess', 'Mess kit', 'bowl and spoon', 'A bowl, a cup and a spoon that nest.', 0.2, 1, 'tool', MOST],
  ['mirror', 'Mirror, steel', 'steel mirror', 'A polished plate the size of a palm.', 5, 0.5, 'tool', ['quay', 'vauclere', 'sephar', 'watch']],
  ['oil', 'Oil (flask)', 'flask of lamp oil', 'A stoppered flask of oil. Refuels lanterns.', 0.1, 1, 'light', ['fen', 'watch', 'wrack', 'skerry', 'quay', 'sephar', 'hoar']],
  ['paper', 'Paper (one sheet)', 'sheet of paper', 'One sheet. Nobody in the Blackfen makes it.', 0.2, 0, 'tool', ['quay', 'vauclere', 'sephar']],
  ['parchment', 'Parchment (one sheet)', 'skin sheet', 'A scraped skin, good for one writing and one scraping.', 0.1, 0, 'tool', ['fen', 'downs', 'bell', 'quay', 'vauclere', 'weald']],
  ['pick', "Pick, miner's", 'hewing pick', 'A two-beaked pick.', 2, 10, 'tool', ['watch', 'citadel', 'bell', 'quay', 'halsing', 'downs']],
  ['piton', 'Piton', 'rock peg', 'An iron peg with an eye.', 0.05, 0.25, 'tool', ['bell', 'citadel', 'quay', 'halsing', 'watch']],
  ['pole', 'Pole (10-foot)', 'punt pole', 'Ten feet of straight pole, shod at one end.', 0.05, 7, 'tool', ['fen', 'downs', 'wrack', 'skerry', 'quay', 'sephar', 'weald']],
  ['pouch', 'Pouch', 'pouch', 'A drawstring pouch.', 0.5, 1, 'tool', MOST],
  ['quiver', 'Quiver', 'quiver', 'A tube for shafts, with a lid against the wet.', 1, 1, 'tool', ['fen', 'watch', 'downs', 'quay', 'vauclere', 'sephar', 'weald', 'hoar']],
  ['rope', 'Rope, hempen (50 feet)', 'coil of rope', 'Fifty feet, three-strand. A coil is a season\'s work.', 1, 10, 'tool', MOST],
  ['line', 'Rope, silk (50 feet)', 'fine line', 'Fifty feet of thin strong line.', 10, 5, 'tool', ['skerry', 'quay', 'vauclere', 'sephar', 'hoar', 'wrack']],
  ['sack', 'Sack', 'sack', 'A sack with a tie.', 0.01, 0.5, 'tool', MOST],
  ['scale', "Scale, merchant's", 'salt scale', 'A beam, two pans and a set of weights.', 5, 3, 'tool', ['watch', 'downs', 'quay', 'vauclere', 'sephar', 'halsing', 'skerry']],
  ['wax', 'Sealing wax', 'sealing wax', 'A stick of red wax.', 0.5, 0, 'tool', ['quay', 'vauclere', 'sephar', 'watch']],
  ['shovel', 'Shovel', 'shovel', 'A wooden blade shod with metal.', 2, 5, 'tool', MOST.filter(m => m !== 'hoar')],
  ['whistle', 'Signal whistle', 'whistle', 'A bone whistle on a cord.', 0.05, 0, 'tool', ['fen', 'watch', 'downs', 'wrack', 'skerry', 'quay', 'hoar', 'weald', 'halsing']],
  ['soap', 'Soap', 'soap', 'A grey cake of fat and ash.', 0.02, 0, 'tool', MOST],
  ['spikes', 'Spikes, iron (10)', 'ten iron spikes', 'Ten forged spikes.', 1, 5, 'tool', ['watch', 'bell', 'citadel', 'downs', 'wrack', 'quay', 'halsing']],
  ['tent', 'Tent, two-person', 'two-man shelter', 'A ridge shelter for two, with its poles.', 2, 20, 'tool', ['watch', 'downs', 'skerry', 'quay', 'vauclere', 'sephar', 'weald', 'hoar']],
  ['tinder', 'Tinderbox', 'tinderbox', 'Steel, flint and char-cloth in a tin.', 0.5, 1, 'light', MOST.filter(m => m !== 'hoar')],
  ['firedrill', 'Tinderbox', 'fire drill', 'A bow, a spindle and a hearth board. Same rule as the tinderbox, and no steel.', 0.5, 1, 'light', ['hoar']],
  ['torch', 'Torch', 'pitch torch', 'Bog-pine or rag in pitch on a stick. Burns spores.', 0.01, 1, 'light', MOST],
  ['waterskin', 'Waterskin', 'waterskin', 'A stitched skin with a wooden stopper.', 0.2, 5, 'tool', MOST],
  ['whetstone', 'Whetstone', 'whetstone', 'A bar of quarry stone.', 0.01, 1, 'tool', MOST],
  ['arrows', 'Arrows (20)', 'sheaf of twenty arrows', 'Twenty fletched shafts.', 1, 1, 'ammunition', ['fen', 'watch', 'downs', 'quay', 'vauclere', 'sephar', 'weald', 'hoar', 'skerry']],
  ['bolts', 'Crossbow bolts (20)', 'twenty bolts', 'Twenty short quarrels.', 1, 1.5, 'ammunition', ['watch', 'quay', 'vauclere', 'halsing', 'downs', 'citadel']],
  ['bullets', 'Sling bullets (20)', 'twenty sling stones', 'Twenty shaped stones.', 0.04, 1.5, 'ammunition', ['fen', 'downs', 'wrack', 'sephar', 'weald', 'hoar', 'bell']],
  ['needles', 'Blowgun needles (50)', 'fifty blowpipe darts', 'Fifty slivers with a twist of down.', 1, 1, 'ammunition', ['fen', 'sephar']],
  ['carp', "Carpenter's tools", 'carpenter\'s tools', 'Saw, adze, auger, chisels and a line.', 8, 6, 'trade tools', ['fen', 'watch', 'bell', 'downs', 'wrack', 'skerry', 'quay', 'vauclere', 'weald', 'halsing']],
  ['cobb', "Cobbler's tools", 'cobbler\'s tools', 'A last, an awl, waxed thread and a knife.', 5, 5, 'trade tools', ['fen', 'downs', 'quay', 'vauclere', 'skerry', 'weald']],
  ['cook', "Cook's utensils", 'cook\'s irons', 'A pot-hook, a ladle, a knife and a griddle.', 1, 8, 'trade tools', MOST],
  ['leather', "Leatherworker's tools", 'tanner\'s tools', 'A scraper, punches, an awl and a mallet.', 5, 5, 'trade tools', ['fen', 'downs', 'wrack', 'skerry', 'quay', 'weald', 'hoar', 'sephar']],
  ['mason', "Mason's tools", 'mason\'s tools', 'A trowel, a hammer, chisels and a square.', 10, 8, 'trade tools', ['bell', 'citadel', 'downs', 'quay', 'vauclere', 'sephar', 'halsing', 'fen']],
  ['smith', "Smith's tools", 'smith\'s tools', 'Tongs, hammers, a hardy and a hand bellows.', 20, 8, 'trade tools', ['fen', 'watch', 'bell', 'citadel', 'downs', 'quay', 'vauclere', 'weald', 'halsing', 'skerry']],
  ['tinker', "Tinker's tools", 'tinker\'s tools', 'Shears, a soldering iron, wire and rivets.', 50, 10, 'trade tools', ['watch', 'bell', 'quay', 'vauclere', 'wrack']],
  ['weaver', "Weaver's tools", 'weaver\'s tools', 'A hand loom, shuttles and a carding comb.', 1, 5, 'trade tools', ['fen', 'downs', 'bell', 'quay', 'vauclere', 'sephar', 'weald', 'skerry']],
  ['carver', "Woodcarver's tools", 'carver\'s tools', 'Gouges, a knife and a small mallet.', 1, 5, 'trade tools', ['fen', 'downs', 'wrack', 'weald', 'hoar', 'quay', 'skerry']],
  ['navig', "Navigator's tools", 'pilot\'s tools', 'A lead line, a rutter and a sun-board.', 25, 2, 'trade tools', ['wrack', 'skerry', 'quay', 'sephar', 'watch']],
  ['picks', "Thieves' tools", 'lock picks', 'A file, picks, a small mirror and narrow shears.', 25, 1, 'trade tools', ['quay', 'vauclere', 'wrack', 'fen']],
  ['herb', 'Herbalism kit', 'physic bag', 'Pouches, a small knife, a mortar and clean cloth.', 5, 3, 'trade tools', ['fen', 'downs', 'bell', 'quay', 'vauclere', 'sephar', 'weald', 'hoar']],
  ['chart', "Cartographer's tools", 'surveyor\'s tools', 'A chain, pegs, a plumb and a drawing board.', 15, 6, 'trade tools', ['watch', 'fen', 'quay', 'vauclere', 'sephar', 'halsing']],
  ['brew', "Brewer's supplies", 'brewer\'s gear', 'A tun, a mash paddle and a strainer.', 20, 9, 'trade tools', ['downs', 'bell', 'quay', 'vauclere', 'weald', 'halsing']],
  ['potter', "Potter's tools", 'potter\'s tools', 'Ribs, a wire and a kick wheel\'s spindle.', 10, 3, 'trade tools', ['fen', 'downs', 'quay', 'vauclere', 'sephar']],
  ['callig', "Calligrapher's supplies", 'copyist\'s box', 'Pens, a ruling board, pounce and ink.', 10, 5, 'trade tools', ['watch', 'bell', 'quay', 'vauclere', 'sephar']],
  ['jewel', "Jeweler's tools", 'assay tools', 'Scales, a touchstone, files and a loupe of rock crystal.', 25, 2, 'trade tools', ['citadel', 'quay', 'vauclere', 'halsing', 'sephar']]
];
var GEARMAT = {"backpack": "cloth", "bedroll": "cloth", "blanket": "cloth", "sack": "cloth", "tent": "cloth", "pouch": "cloth", "healer": "cloth", "weaver": "cloth", "herb": "cloth", "waterskin": "hide", "quiver": "hide", "leather": "hide", "cobb": "hide", "snare": "hide", "line": "hide", "rope": "hide", "fishing": "hide", "bucket": "wood", "chest": "wood", "ladder": "wood", "pole": "wood", "torch": "wood", "firedrill": "wood", "carver": "wood", "arrows": "wood", "needles": "wood", "brew": "wood", "potter": "wood", "callig": "wood", "chart": "wood", "navig": "wood", "pen": "wood", "parchment": "wood", "paper": "wood", "candle": "wood", "soap": "wood", "wax": "wood", "ink": "wood", "chalk": "wood", "whetstone": "wood", "bullets": "wood", "whistle": "wood", "mess": "wood", "flask": "wood"};
var PLAIN = {"candle": "tallow", "soap": "fat and ash", "wax": "wax", "ink": "oak gall", "chalk": "chalk", "whetstone": "quarry stone", "bullets": "stone", "whistle": "bone", "paper": "rag paper", "parchment": "scraped skin", "pen": "quill", "oil": "oil", "flask": "horn and wood", "mess": "wood and horn"};
for (const [key, srd, nm, look, gp, lb, cls, makers] of GEAR) for (const m of makers) {
  const k = MAKERS[m];
  add({ id: `k-${m}-${key}`, class: cls, name: `${k.adj} ${nm}`, base: nm, maker: m, land: k.land, made: k.kind === 'heirloom' ? 'salvaged' : k.kind,
    material: PLAIN[key] || (GEARMAT[key] === 'cloth' ? k.cloth : GEARMAT[key] === 'hide' ? k.hideOf : GEARMAT[key] === 'wood' ? k.wood : k.metal), look: `${look} ${k.tag}`, weight_lb: Math.round(lb * k.wf * 100) / 100, weight_kg: kg(lb * k.wf),
    price: price(gp, m === 'citadel' ? 'watch' : m), rule: { srd, group: cls === 'trade tools' ? 'tools' : cls === 'ammunition' ? 'ammunition' : 'adventuring gear' }, source: 'new' });
}

// ---- the lore's own things, exactly as the lore gives them ----
const LORE = [
  ['Tarnished Arming Sword', 'weapon', 1.4, 20, 'Crown issue, Citadel steel, older than the Smothering. The tower number under the cross is all the pay it had.', 'w-watch-longsword'],
  ['Boar-Lugged Spear', 'weapon', null, 8, 'The head is 5 measures.', 'w-fen-spear'],
  ["Woodsman's Broadaxe", 'weapon', null, 10, '', 'w-fen-battleaxe'],
  ['Wooden Targe', 'shield', null, 6, 'The rim is 4 measures.', 'a-fen-shield'],
  ['Pitch Torch', 'light', null, 2, '', 'k-fen-torch'],
  ['Padded Coif', 'garment', null, 3, '', 'g-fen-coif'],
  ['Kettle Hat', 'garment', null, 12, '', 'g-watch-kettle'],
  ['Quilted Gambeson', 'armour', null, 15, '', 'a-fen-padded'],
  ['Rusted Mail Hauberk', 'armour', null, 40, 'Never sold in living memory.', 'a-watch-chainmail'],
  ['Leather Greaves', 'garment', null, 5, '', 'g-fen-lgreaves'],
  ['Splinted Greaves', 'garment', null, 9, '', 'g-watch-sgreaves'],
  ['Clean Rag Bandage', 'physic', null, 1, 'More in a bad week.', null],
  ['Iron Scrap', 'material', null, 0.5, 'A handful. Two for a measure.', null],
  ['Salt Ration', 'money', 0.4, 1, 'One measure sewn into oiled cloth. The unit.', null],
  ['Seasoned Timber', 'material', null, 1, 'A length. 2 in deep winter.', null],
  ['Flask of Lamp Oil', 'light', null, 3, 'Scarce when the Salt Trace floods.', 'k-fen-oil'],
  ['Cast-Iron Cooking Pot', 'tool', null, 30, 'A pot is a household.', 'k-watch-pot'],
  ['Sack of Lime', 'material', 2.0, 2, 'At the kiln; 4 at the Watchhouse. Lime the dead or meet them.', null],
  ['Steel Needle and Thread', 'tool', 0.05, 4, 'Nobody can make one now.', null],
  ['Wet-Cloth Mask', 'garment', 0.2, null, 'Halves the choke while it stays wet.', 'g-fen-mask'],
  ['Horn Lantern', 'light', 1.2, null, 'A shuttered lantern: less light than the torch, and burns half as fast.', 'k-fen-hooded'],
  ['Fire-Rag', 'light', 0.3, null, 'An oil-soaked rag. Made at the fire from a bandage and lamp oil.', null],
  ['Bell-Tongue Felt', 'material', 0.3, null, 'The felt Old Edrin wraps his bell\'s tongue with. Wrapped round mail, it quiets it.', null],
  ['Bog-Pine Splints', 'light', 0.4, null, 'Feeds a torch.', null],
  ['Whetstone', 'tool', 0.4, null, 'Quarry stone.', 'k-fen-whetstone'],
  ['Coil of Rope', 'tool', 1.0, null, 'The good rope.', 'k-fen-rope'],
  ['Skin of Boiled Water', 'provision', 1.0, null, 'Made at the fire only once the Cooking Pot is home.', null],
  ['Warning-Book Page', 'text', 0.01, null, 'Returned to the book, its text joins the book at the fire.', null],
  ['Name-Token', 'neckwear', 0.02, null, 'A lead tag or notched wooden token a carrier wears so the dead can be named.', 't-fen-token'],
  ['Goblin Shiv', 'weapon', 0.4, null, 'A broken knife or a sharpened nail on a rag grip. Taken from the dead: goblins make nothing.', null],
  ['Sack of Rotten Grain', 'material', 3.0, null, 'Worthless as food. Relief grain from before the Flight.', null]
];
LORE.forEach(([name, cls, kgv, meas, says, same], i) => {
  if (same && !seen.has(same)) throw new Error('lore thing points at a missing row: ' + same);
  add({ id: `lore-${i + 1}`, class: cls, name, maker: 'lore', land: 'the Blackfen', look: says, weight_kg: kgv, price: meas == null ? { amount: null, unit: 'not set in the lore' } : { amount: meas, unit: 'measure of salt', worth_in_measures: meas },
    rule: same ? { same_rule_as: same } : { footing: 'From lore/items-and-texts.md. Its rule is written in D.' }, same_kind_as: same || undefined, source: i < 17 ? 'lore' : 'lore, proposed there' });
});

// ---- write ----
const counts = {};
for (const t of things) counts[t.class] = (counts[t.class] || 0) + 1;
const byMaker = {};
for (const t of things) byMaker[t.maker] = (byMaker[t.maker] || 0) + 1;
fs.writeFileSync(path.join(OUT, 'catalogue.json'), JSON.stringify({ made: 'tools/gen_things.js', status: 'New work, approved by the owner (O39), except entries whose source is "lore".', count: things.length, counts, by_maker: byMaker, money: MONEY, makers: MAKERS, things }, null, 1));
const fmtP = p => p.amount == null ? p.unit : `${p.amount} ${p.unit}${p.amount === 1 ? '' : p.unit.startsWith('night') ? '' : ''}`;
const groups = { weapon: 'weapons', armour: 'armour-and-shields', shield: 'armour-and-shields', garment: 'clothes', ring: 'rings-and-neckwear', neckwear: 'rings-and-neckwear', tool: 'tools-and-lights', light: 'tools-and-lights', 'trade tools': 'tools-and-lights', ammunition: 'tools-and-lights' };
const pages = {};
for (const t of things) { const g = t.maker === 'lore' ? 'the-lores-own' : groups[t.class] || 'tools-and-lights'; (pages[g] = pages[g] || []).push(t); }
for (const [g, list] of Object.entries(pages)) {
  let md = `# Things: ${g.replace(/-/g, ' ')}\n\nBuilt by \`tools/gen_things.js\`. ${list.length} things. New work, approved by the owner (O39), except where the source is the lore.\n\n| Thing | From | Made of | Weight | Price | Rule | Look |\n|---|---|---|---|---|---|---|\n`;
  for (const t of list) {
    const r = t.rule || {};
    const rule = r.srd ? `${r.srd}${r.damage ? ': ' + r.damage + (r.properties && r.properties !== 'none' ? '; ' + r.properties : '') : ''}${r.armour_class ? ': AC ' + r.armour_class + (r.stealth === 'disadvantage' ? '; stealth disadvantage' : '') + (r.strength && r.strength !== 'none' ? '; ' + r.strength : '') : ''}` : r.warmth != null ? `warmth ${r.warmth}${r.sheds_wet ? ', sheds wet' : ''}${r.masks_breath ? ', masks breath' : ''}${r.quiet ? '' : ', loud'}` : r.same_rule_as ? 'as ' + r.same_rule_as : (r.footing || '');
    md += `| ${t.name} | ${t.land} | ${t.material || ''} | ${t.weight_kg != null ? t.weight_kg + ' kg' : 'not given'} | ${fmtP(t.price)} | ${rule}${t.mark ? '; mark: ' + t.mark.in_play + ' Catch: ' + t.mark.the_catch : ''} | ${t.look} |\n`;
  }
  fs.writeFileSync(path.join(OUT, g + '.md'), md);
}
console.log('things', things.length, JSON.stringify(counts));
console.log('by maker', JSON.stringify(byMaker));
