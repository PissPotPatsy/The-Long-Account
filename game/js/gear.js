// Gear worn and wielded (G1; O45, O46, O47: the owner, 14 Dec 2026). Pure rules, no drawing: it reads the catalogue's own
// rows (data/things/catalogue.json, each on an SRD 5.1 weapon, armour or shield row, CC BY 4.0, see NOTICE.md) and
// data/rules/gear.json, and says what a person's gear makes of them: Armour Class and how it is made up, each attack
// with its die, its bonus and its properties, what they carry against what they can, and what the armour costs them.
// The open rules' own: armour's base, the Dexterity it allows, heavy armour's Strength and stealth, a shield's +2; a
// weapon's damage die and its properties (finesse, light, heavy, two-handed, versatile, reach, thrown, ammunition,
// loading); carrying capacity, Strength x 15 lb. New here, and waiting on the owner: the six slots, the belt weapon,
// the weight of a blow (gear.json "blows"), the push of a heavy swung weapon, and the pipe rule written from it.
export const LB_KG = 0.45359237, FT_M = 0.3;
export const SLOTS = ['main', 'off', 'armour', 'head', 'cloak', 'belt'];
const mod = (s) => Math.floor(((s || 10) - 10) / 2);

// the catalogue as one map, a lore row taking its rule from the row it names; the lore's own weight kept where it gives one
export function indexThings(catalogue, extra = {}) {
  const all = new Map(); for (const t of (catalogue && catalogue.things) || []) all.set(t.id, t);
  for (const [id, t] of all) if (t.rule && t.rule.same_rule_as && all.get(t.rule.same_rule_as)) { const b = all.get(t.rule.same_rule_as); all.set(id, { ...b, ...t, rule: b.rule, weight_kg: t.weight_kg != null ? t.weight_kg : b.weight_kg, base: b.base, look: t.look || b.look, ruleFrom: b.id }); }
  for (const [id, w] of Object.entries(extra)) if (all.get(id)) all.set(id, { ...all.get(id), weight_kg: w });
  return all;
}

// an SRD weapon row read into numbers
export function weaponOf(t) {
  if (!t || t.class !== 'weapon' || !t.rule || !t.rule.damage) return null; const r = t.rule, m = /(\d+)d(\d+)\s+(\w+)/.exec(r.damage || ''), p = (r.properties || '').toLowerCase();
  const rng = /range (\d+)\/(\d+)/.exec(p), vers = /versatile \((\d+)d(\d+)\)/.exec(p), ranged = /ranged/.test(r.group || '');
  if (!m && !/net/i.test(r.srd || '')) return null;
  return { srd: r.srd, group: r.group, die: m ? [+m[1], +m[2]] : [0, 0], type: m ? m[3] : 'none', finesse: /finesse/.test(p), light: /light/.test(p), heavy: /heavy/.test(p), twoHanded: /two-handed/.test(p), reach: /reach/.test(p),
    thrown: /thrown/.test(p), ammo: /ammunition/.test(p), loading: /loading/.test(p), vers: vers ? [+vers[1], +vers[2]] : null, range: rng ? [+rng[1] * FT_M, +rng[2] * FT_M] : null, ranged, simple: /simple/.test(r.group || ''), props: p };
}
// armour and shields
export function armourOf(t) {
  if (!t || !t.rule) return null; const r = t.rule;
  if (t.class === 'shield') return { shield: true, bonus: +(/\+(\d+)/.exec(r.armour_class || '+2') || [0, 2])[1] };
  if (t.class !== 'armour') return null; const m = /^(\d+)/.exec(r.armour_class || ''), cap = /max (\d+)/.exec(r.armour_class || ''), dex = /Dex/.test(r.armour_class || ''), str = /(\d+)/.exec(r.strength || '');
  return { base: m ? +m[1] : 10, dexCap: !dex ? 0 : cap ? +cap[1] : 99, str: str ? +str[1] : 0, stealthDis: /disadvantage/.test(r.stealth || ''), group: r.group };
}
// which slot a thing can go in
export function slotsFor(t, G) {
  if (!t) return []; if (t.class === 'weapon') return ['main', 'off', 'belt']; if (t.class === 'shield') return ['off']; if (t.class === 'armour') return ['armour'];
  if (t.class === 'garment') for (const [s, bases] of Object.entries((G && G.slot_bases) || {})) if (bases.includes(t.base)) return [s];
  return [];
}
export const kgOf = (t) => (t && t.weight_kg != null ? +t.weight_kg : t && t.weight_lb != null ? t.weight_lb * LB_KG : 0);

// the weight of a blow (O46, new): the wind-up, the strike, the stop and the recoil, in seconds, from what the weapon weighs and
// what it is; and how far the struck one is thrown back in the drawing. The formula is gear.json's "blows".
export function blowOf(w, kg, G) {
  const B = (G && G.blows) || { wind: [0.08, 0.07], strike: [0.08, 0.012], stop: [0.03, 0.025], recoil: [0.15, 0.05], stagger: [0.12, 0.1], shakeKg: 2.5, reachWind: 0.7, rangedDraw: 0.5 };
  const k = Math.max(0.2, kg || 1), f = (a) => +(a[0] + a[1] * k).toFixed(3);
  let wind = f(B.wind), strike = f(B.strike), stop = f(B.stop), recoil = f(B.recoil);
  if (w && w.reach) { wind = +(wind * (B.reachWind || 0.7)).toFixed(3); strike = +(strike * 1.2).toFixed(3); }      // a thrust: less wind-up, a longer strike
  if (w && w.ranged) { wind = B.rangedDraw || 0.5; strike = 0.06; stop = 0.04; recoil = w.loading ? 0.6 : 0.2; }      // a draw, the loose, the reload
  return { wind, strike, stop, recoil, stagger: +(B.stagger[0] + B.stagger[1] * k).toFixed(2), shake: !!(w && !w.ranged && k >= (B.shakeKg || 2.5)), kg: +k.toFixed(2) };
}

// what someone's gear makes of them. who: { id, way: 'drilled'|'strong', str, dex, con, prof, ammo: {thingId: n} }. The fighting
// styles (Defence, Dueling, Archery, Two-Weapon Fighting) are the tree's, applied by its reader from the flags given here.
// kit: { main, off, armour, head, cloak, belt, pack: [ids] } each a thing id or null, with optional names (kit.names[id])
export function readGear(who, kit, things, G = {}) {
  const T = (id) => (id ? things.get(id) : null), name = (id) => (kit.names && kit.names[id]) || (T(id) && T(id).name) || id, as = (id) => (kit.as && kit.as[id]) || null;
  const arm = armourOf(T(kit.armour)), sh = T(kit.off) && T(kit.off).class === 'shield' ? armourOf(T(kit.off)) : null;
  const dm = mod(who.dex), sm = mod(who.str), cm = mod(who.con);
  // Armour Class (SRD 5.1): the armour's base and the Dexterity it allows; with none, 10 + Dexterity, or the strong-backed's
  // Unarmoured Defence (10 + Dexterity + Constitution); a shield +2; the Defence style +1 while wearing armour
  let ac, acText; if (arm) { const d = Math.min(dm, arm.dexCap); ac = arm.base + d; acText = `${name(kit.armour)} ${arm.base}${arm.dexCap ? ` + Dexterity ${d >= 0 ? '+' : '−'}${Math.abs(d)}${arm.dexCap < 99 ? ` (at most ${arm.dexCap})` : ''}` : ''}`; }
  else if (who.way === 'strong') { ac = 10 + dm + cm; acText = `Hard to kill (Unarmoured Defence): 10 + Dexterity ${dm >= 0 ? '+' : '−'}${Math.abs(dm)} + Constitution ${cm >= 0 ? '+' : '−'}${Math.abs(cm)}`; }
  else { ac = 10 + dm; acText = `no armour: 10 + Dexterity ${dm >= 0 ? '+' : '−'}${Math.abs(dm)}`; }
  if (sh) { ac += sh.bonus; acText += `; ${name(kit.off)} +${sh.bonus}`; }
  // weight carried, and what it costs
  const ids = [kit.main, kit.off, kit.armour, kit.head, kit.cloak, kit.belt, ...(kit.pack || [])].filter(Boolean), carried = ids.reduce((s, id) => s + kgOf(T(id)), 0) + Object.entries(who.ammo || {}).reduce((s, [id, n]) => s + kgOf(T(id)) * (n / 20), 0);
  const capacity = who.str * 15 * LB_KG, strShort = arm && arm.str && who.str < arm.str ? arm.str : 0;
  const speedLoss = (strShort ? 3 : 0), over = carried > capacity;
  // the attacks: the weapon in the right hand (two hands where the left is free and it is versatile), a light one in the left
  // (the open rules' two-weapon fighting: a bonus action, no ability bonus to its harm), the weapon at the belt, and a thrown one thrown
  const attacks = [], held = [kit.main, kit.off].filter((id) => T(id) && T(id).class === 'weapon');
  const mk = (id, slot, o = {}) => { const t = T(id), w = weaponOf(t); if (!w || !w.die[0]) return null; const ranged = w.ranged || o.throwIt, useDex = w.ranged || (w.finesse && dm > sm), m = useDex ? dm : sm;
    const twoHands = slot === 'main' && !T(kit.off), die = w.twoHanded ? w.die : twoHands && w.vers ? w.vers : w.die;
    const duelOk = !ranged && slot !== 'belt' && !w.twoHanded && !(twoHands && w.vers) && held.length === 1;      // the Dueling style's terms (SRD 5.1): one melee weapon in one hand, no other
    const plus = o.offhand ? Math.min(0, m) : m;
    const kg = kgOf(t), base = as(id) || id, swung = w.heavy && !w.reach && !w.ranged;
    return { id: o.throwIt ? base + '-thrown' : o.offhand ? base + '-off' : base, thing: id, name: `${name(id)}${o.throwIt ? ', thrown' : o.offhand ? ', off hand' : ''} (${w.srd.toLowerCase()})`, kind: w.ranged ? 'ranged' : o.throwIt ? 'thrown' : 'melee',
      atk: who.prof + m, dmg: [die[0], die[1], plus], type: w.type, reach: !ranged && w.reach ? 3 : 1.5, reach_m: !ranged && w.reach ? 3 : 1.5, range: ranged ? w.range : null,
      heavy: w.heavy, swung, light: w.light, finesse: w.finesse, twoHanded: w.twoHanded || (twoHands && !!w.vers), loading: w.loading, ammo: w.ammo ? ammoFor(w, who.ammo, things) : null, offhand: !!o.offhand, offMod: o.offhand ? m : 0, slot, kg, blow: blowOf(w, kg, G),
      props: w.props, duelOk, thrownWeapon: !!o.throwIt, str: !useDex, why: `${useDex ? 'Dexterity' : 'Strength'} ${m >= 0 ? '+' : '−'}${Math.abs(m)}, proficiency +${who.prof}` }; };
  const main = mk(kit.main, 'main'); if (main) attacks.push(main);
  const offW = weaponOf(T(kit.off)); if (offW && main && offW.light && main.light && !main.twoHanded) attacks.push(mk(kit.off, 'off', { offhand: true }));
  else if (offW && !main) { const a = mk(kit.off, 'off'); if (a) attacks.push(a); }
  const belt = mk(kit.belt, 'belt'); if (belt) attacks.push(belt);
  for (const a of attacks.slice()) { const w = weaponOf(T(a.thing)); if (w && w.thrown && !w.ranged && a.slot !== 'off') attacks.push(mk(a.thing, a.slot, { throwIt: true })); }
  return { ac, acText, attacks: attacks.filter(Boolean), carried: +carried.toFixed(2), capacity: +capacity.toFixed(1), over, speedLoss, strShort, stealthDis: !!(arm && arm.stealthDis), armour: kit.armour ? name(kit.armour) : null, armoured: !!arm, shield: sh ? sh.bonus : 0 };
}
// the ammunition a weapon takes: arrows for a bow, bolts for a crossbow, stones for a sling, needles for a blowgun
export function ammoKind(w) { const s = (w && w.srd || '').toLowerCase(); return /crossbow/.test(s) ? 'bolts' : /bow/.test(s) ? 'arrows' : /sling/.test(s) ? 'bullets' : /blowgun/.test(s) ? 'needles' : null; }
function ammoFor(w, ammo, things) { const k = ammoKind(w); let n = 0; for (const [id, c] of Object.entries(ammo || {})) if (id.endsWith('-' + k)) n += c; return { kind: k, n }; }

// the kit a person stands in at a point in the story: gear.json's "the_three" read up to a chapter
export function kitAt(G, id, chapter) {
  const K = { main: null, off: null, armour: null, head: null, cloak: null, belt: null, pack: [], names: {}, as: {}, looks: {}, ammo: {} }, P = G.the_three[id]; if (!P) return K;
  for (const e of P.kit) { if (e.from > chapter || (e.until != null && e.until <= chapter)) continue; const key = e.key || e.thing;
    if (e.name) K.names[key] = e.name; if (e.as) K.as[key] = e.as; if (e.look) K.looks[key] = e.look;
    if (e.ammo) { K.ammo[e.thing] = (K.ammo[e.thing] || 0) + e.ammo; continue; }
    if (e.slot === 'pack') K.pack.push(key); else { if (K[e.slot]) K.pack.push(K[e.slot]); K[e.slot] = key; } }
  return K;
}
// a kit key may be a catalogue id or a named one of the_three's ("rafe-sword": its own name and look, on a catalogue row)
export function thingsWithKit(things, G) { const m = new Map(things); for (const P of Object.values(G.the_three || {})) for (const e of P.kit) if (e.key && things.get(e.thing)) m.set(e.key, { ...things.get(e.thing), id: e.key, name: e.name || things.get(e.thing).name, look: e.look || things.get(e.thing).look, weight_kg: e.kg != null ? e.kg : kgOf(things.get(e.thing)), lore: e.lore || null, new: !!e.new });
  return m; }

// can this go in that slot, and what comes out to make room
export function canWear(kit, slot, t, things) {
  if (!t) return { ok: false, why: 'Nothing to wear.' }; const w = weaponOf(t);
  if (slot === 'off' && w && w.twoHanded) return { ok: false, why: 'It takes both hands.' };
  if (slot === 'belt' && w && (w.twoHanded || w.heavy)) return { ok: false, why: 'Too long for the belt.' };
  if (slot === 'main' && w && w.twoHanded) return { ok: true, out: kit.off ? [kit.off] : [] };
  if (slot === 'off') { const m = weaponOf(things.get(kit.main)); if (m && m.twoHanded) return { ok: true, out: [kit.main] }; }
  return { ok: true, out: [] };
}
export function wear(kit, slot, key, things) {
  const t = things.get(key), c = canWear(kit, slot, t, things); if (!c.ok) return c; const K = { ...kit, pack: kit.pack.slice() };
  const i = K.pack.indexOf(key); if (i >= 0) K.pack.splice(i, 1); for (const s of SLOTS) if (K[s] === key) K[s] = null;
  for (const o of c.out) { for (const s of SLOTS) if (K[s] === o) K[s] = null; K.pack.push(o); }
  if (K[slot]) K.pack.push(K[slot]); K[slot] = key; return { ok: true, kit: K, out: c.out };
}
export function takeOff(kit, slot) { if (!kit[slot]) return kit; const K = { ...kit, pack: kit.pack.slice() }; K.pack.push(K[slot]); K[slot] = null; return K; }
