// Plays fights under game/js/tactics.js on a plain field with one rise, the party's turns by a simple mind, to check
// the open rules' turns run to an end and to measure them. usage: node tools/play_tactics.js [n]
import { Tactics, STONE } from '../game/js/tactics.js';
import fs from 'fs';
import { indexThings, thingsWithKit, kitAt, readGear, LB_KG } from '../game/js/gear.js';
const R = new URL('..', import.meta.url).pathname, sheets = JSON.parse(fs.readFileSync(R + 'data/rules/sheets.json')), slice = JSON.parse(fs.readFileSync(R + 'data/slice/causeway-fight.json'));
const MODE = process.argv[3] || '', HARD = MODE === 'troll';
const N = +process.argv[2] || 300, mk = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hill = (x, z) => Math.max(0, 3.2 - Math.hypot(x - 6, z + 8) * 0.35);      // a rise 3.2 m high, 8 m off
const field = { height: hill, canStand: () => true, cover: (ax, az, ay, bx, bz, by) => { let g = 0; for (let i = 1; i < 12; i++) { const t = i / 12; if (hill(ax + (bx - ax) * t, az + (bz - az) * t) > ay + (by - ay) * t - 0.2) g++; } return g >= 5 ? 5 : g ? 2 : 0; } };
const am = (s) => Math.floor((s - 10) / 2);
const W = JSON.parse(fs.readFileSync(R + 'data/rules/workings.json')), works = (id) => [W.the_three[id]['1'], W.the_three[id]['3']];
// G1 (sitting 96): the three fight in what they wear and wield at chapter 3 (data/rules/gear.json); gear mode gives Rafe a light crossbow and bolts
const GEAR = JSON.parse(fs.readFileSync(R + 'data/rules/gear.json')), THINGS = thingsWithKit(indexThings(JSON.parse(fs.readFileSync(R + 'data/things/catalogue.json'))), GEAR);
const gearOf = (id, extra) => { const s = sheets[id], K = kitAt(GEAR, id, 3); if (extra) extra(K); const g = readGear({ id, way: id === 'edda' ? 'strong' : 'drilled', str: s.abilities.str, dex: s.abilities.dex, con: s.abilities.con, prof: 2, ammo: K.ammo }, K, THINGS, GEAR);
  const ammo = {}; for (const [k, n] of Object.entries(K.ammo || {})) { const kd = (/-(bolts|arrows|bullets)$/.exec(k) || [])[1]; if (kd) ammo[kd] = (ammo[kd] || 0) + n; } return { ac: g.ac, shield: g.shield, attacks: g.attacks.map((a) => ({ ...a, twoHanded: a.twoHanded, gwfOk: false })), ammo }; };
const pu = (id, x, z) => { const s = sheets[id], b = slice.party.find((u) => u.id === id), G0 = gearOf(id, MODE === 'gear' && id === 'rafe' ? (K) => { K.pack.push(K.off); K.off = null; K.main = 'w-watch-lightcrossbow'; K.belt = 'rafe-sword'; K.ammo['k-watch-bolts'] = 20; } : null); return { workings: works(id), hd: 3, hdMax: 3, chaScore: s.abilities.cha, prof: 2, id, side: 'party', name: s.name, x, z, hp: b.hp, ac: G0.ac, shield: G0.shield, ammo: G0.ammo, size: 'Medium', speed: 9, dexScore: s.abilities.dex, strScore: s.abilities.str, level: 3, attacks: G0.attacks, athletics: am(s.abilities.str) + 2, critOn: id === 'edda' ? 20 : 19, secondWind: id !== 'edda', surge: id !== 'edda', rage: id === 'edda' ? { left: 2 } : null, recklessOk: id === 'edda', own: b.acts.map((a) => a.id) }; };
const troll = (i) => ({ beast: true, wisScore: 9, id: 't' + i, side: 'enemy', name: 'Troll', x: 12, z: 0, hp: 84, ac: 15, speed: 9, dexScore: 13, strScore: 18, multi: [{ id: 'bite', name: 'Bite', kind: 'melee', atk: 7, dmg: [1, 6, 4] }, { id: 'c1', name: 'Claw', kind: 'melee', atk: 7, dmg: [2, 6, 4] }, { id: 'c2', name: 'Claw', kind: 'melee', atk: 7, dmg: [2, 6, 4] }], attacks: [{ id: 'bite', name: 'Bite', kind: 'melee', atk: 7, dmg: [1, 6, 4] }] });
// T3 (sitting 93): the special fights. The Roofed Mile animal (its kinds.json block) fears lime and light; the old ram (the Slabfleece block, AC 14
// for the felt) charges, with one blind side. Half the ram's fights have a wall at the company's side.
const crawler = () => ({ beast: true, wisScore: 13, id: 'cr', side: 'enemy', name: 'The gallery-crawler', x: 9, z: 0, hp: 34, ac: 11, speed: 12, dexScore: 10, strScore: 19, fears: ['lime', 'light'], attacks: [{ id: 'claws', name: 'Forelegs and bite', kind: 'melee', atk: 5, dmg: [2, 6, 4] }] });
const ram = () => ({ beast: true, wisScore: 12, id: 'ram', side: 'enemy', name: 'The old ram', x: 0, z: -14, hp: 19, ac: 14, speed: 12, dexScore: 11, strScore: 17, pack: 'p', breaksAt: true, charge: true, blind: 'right', fleeText: 'The old ram breaks off and goes back to the flock.', attacks: [{ id: 'ram', name: 'Ram', kind: 'melee', atk: 5, dmg: [2, 4, 3] }] });
const dog = (i) => ({ beast: true, wisScore: 12, id: 'g' + i, side: 'enemy', name: 'Greymaw', x: 14 + i * 1.5, z: (i % 2) * 2, hp: 11, ac: 13, speed: 12, dexScore: 15, strScore: 12, pack: 'p', breaksAt: true, attacks: [{ id: 'bite', name: 'Bite', kind: 'melee', atk: 4, dmg: [2, 4, 2], type: 'piercing' }] });
let shots = 0, boltsLeft = 0, pushes = 0, pushTries = 0, chainsCalled = 0, chainLinks = 0, chainBroken = 0, limed = 0, litOff = 0, charges = 0, flattened = 0, blindSide = 0, crawlerGone = 0, hushed = 0, hushTried = 0, staunched = 0, steadied = 0, footings = 0, deathSaves = 0, stabilised = 0, won = 0, lost = 0, stuck = 0, rounds = 0, adv = 0, throws = 0;
for (let f = 0; f < N; f++) {
  let lime = 2, litOff_f = 0; const fld = { ...field, lime: () => lime, useLime: () => { lime--; } };
  const foes = HARD ? [troll(0)] : MODE === 'crawler' ? [crawler()] : MODE === 'ram' ? [ram()] : [0, 1, 2, 3].map(dog);
  const TR = MODE === 'tree' ? { rafe: { chain: ['start', 'ring'], stone: { atk: 2, dmg: 1, range: [9, 27] } }, merrick: { chain: ['close', 'ring'], gwf: true }, edda: { chain: ['close', 'range'], stone: { atk: 2, dmg: 1, range: [9, 27] } } } : {};      // K: the three as the tree test chooses them (sitting 95)
  const rng = mk(f * 7919 + 13), T = new Tactics({ units: [{ ...pu('rafe', 0, 0), ...TR.rafe }, { ...pu('merrick', -1.5, 0.8), ...TR.merrick }, { ...pu('edda', -1.5, -0.8), lamp: true, ...TR.edda }, ...foes], field: fld, extra: { walled: MODE === 'ram' && f % 2 === 0 }, packBreaks: MODE === 'ram' ? true : rng() < 0.75 }, rng);
  let guard = 0;
  while (!T.over && guard++ < 400) { const u = T.current(); if (!u) break;
    if (u.side === 'enemy') { T.ai(u); if (!T.over) T.endTurn(u.id); continue; }
    if (MODE === 'crawler') { const c = T.foes(u)[0]; if (c && f % 2 === 0 && u.id === 'edda' && !litOff_f && T.act(u.id, 'light', c.id) && (litOff_f = 1)) { litOff++; T.endTurn(u.id); continue; } if (c && f % 2 && T.dist(u, c) <= 4.5 && T.act(u.id, 'lime', c.id)) { limed++; T.endTurn(u.id); continue; } }
    if (MODE === 'tree' && (u.chain || []).includes('start')) { const c = T.nearest(u); if (c && T.act(u.id, 'mark', c.id)) chainsCalled++; }      // O49: the mark is a bonus action, once a fight
    if (u.id === 'edda' && u.rage && !u.rage.on && u.rage.left) T.act(u.id, 'rage');
    if (u.secondWind && u.hp < u.max / 2) T.act(u.id, 'second-wind');
    { const st = T.units.find((q) => q.side === 'party' && q.dying && T.dist(q, u) <= 1.5); if (st && u.workings.includes('Staunch') && T.work(u.id, 'Staunch', st.id)) { T.endTurn(u.id); continue; } }
    if (u.workings.includes('The steady hand')) { const q = T.units.find((q) => q.side === 'party' && q !== u && !q.dying && !q.down && T.dist(q, u) <= 1.5); if (q && T.work(u.id, 'The steady hand', q.id)) steadied++; }
    if (u.workings.includes('The footing') && T.work(u.id, 'The footing')) footings++;
    if (u.workings.includes('The hush') && f % 3 === 0) { const b = T.foes(u).find((q) => T.dist(u, q) <= 6); if (b) { hushTried++; if (T.work(u.id, 'The hush', b.id) && b.frightOf) hushed++; } }
    const fallen = T.units.find((q) => q.side === 'party' && q.dying && T.dist(q, u) < 6); if (fallen && !u.actionUsed) { const L = T.dist(u, fallen); if (L > 1.4) T.move(u.id, fallen.x + (u.x - fallen.x) / L * 1.2, fallen.z + (u.z - fallen.z) / L * 1.2); if (T.act(u.id, 'stabilize', fallen.id)) { T.endTurn(u.id); continue; } }
    if (MODE === 'gear' && u.id === 'rafe') { if (T.round === 0) T.move(u.id, 6, -8); const xb = u.attacks.find((q) => q.kind === 'ranged'), sw = u.attacks.find((q) => q.kind === 'melee'), near = T.foes(u).find((q) => T.canHit(u, q, sw)), far = T.foes(u).find((q) => T.canHit(u, q, xb));
      if (near) T.act(u.id, 'attack', near.id, { attack: sw.id }); else if (far && T.act(u.id, 'attack', far.id, { attack: xb.id })) shots++; else { const c = T.nearest(u); if (c) { const L = T.dist(u, c); T.move(u.id, u.x + (c.x - u.x) / L * Math.max(0, L - 1.2), u.z + (c.z - u.z) / L * Math.max(0, L - 1.2)); const v = T.foes(u).find((q) => T.canHit(u, q, sw)); if (v) T.act(u.id, 'attack', v.id, { attack: sw.id }); } }
      boltsLeft += 0; if (!T.over) T.endTurn(u.id); continue; }
    const t = T.nearest(u); if (!t) break; const a = u.attacks[0];
    if (f % 2 && u.id === 'rafe' && T.round === 0) { T.move(u.id, 6, -8); const s = STONE(u); if (T.canHit(u, t, s)) { T.act(u.id, 'throw', t.id); throws++; } T.endTurn(u.id); continue; }      // half the fights: Rafe takes the rise and throws
    if (T.dist(u, t) > a.reach_m) { const L = T.dist(u, t), w = L - a.reach_m + 0.3; T.move(u.id, u.x + (t.x - u.x) / L * w, u.z + (t.z - u.z) / L * w); }
    for (let k = 0; k < 2 && !T.over; k++) { const v = T.foes(u).find((q) => T.canHit(u, q, a)); if (v) T.act(u.id, 'attack', v.id, { attack: a.id, reckless: u.recklessOk && u.hp > u.max / 2 }); }
    if (!T.over) T.endTurn(u.id); }
  for (const e of T.events) { if (e.kind === 'death') deathSaves++; if (e.kind === 'medicine') stabilised++; if (e.t === 'work' && e.name === 'Staunch') staunched++; }
  for (const e of T.events) if (e.t === 'attack' && e.why.some((w) => /higher ground/.test(w))) adv++;
  for (const e of T.events) { if (/follows up/.test(e.text || '')) chainLinks++; if (e.t === 'shared') chainBroken++; }
  for (const e of T.events) { if (e.t === 'attack' && e.name === 'The charge') charges++; if (e.kind === 'save' && /prone/.test(e.text)) flattened++; if (e.t === 'attack' && e.why.some((w) => /blind side/.test(w))) blindSide++; if (e.t === 'flee' && e.id === 'cr') crawlerGone++; }
  for (const e of T.events) { if (e.t === 'push') pushes++; if (e.kind === 'save' && /against the weight/.test(e.text)) pushTries++; } if (MODE === 'gear') boltsLeft += (T.unit('rafe').ammo || {}).bolts || 0;
  if (!T.over) stuck++; else if (T.over.result === 'won') won++; else lost++; rounds += T.round + 1;
}
console.log(JSON.stringify({ fights: N, won, lost, stuck, avgRounds: +(rounds / N).toFixed(1), stonesThrown: throws, hushTried, hushed, staunched, steadied, footings, deathSaves, stabilised, rollsSwayedByHeight: adv, sharedTurns: chainBroken, ...(MODE === 'crawler' ? { limed, litOff, crawlerGone } : {}), ...(MODE === 'ram' ? { charges, flattened, blindSide } : {}), pushTries, pushes, ...(MODE === 'gear' ? { shots, boltsLeftAvg: +(boltsLeft / N).toFixed(1) } : {}), ...(MODE === 'tree' ? { marksCalled: chainsCalled, followUps: chainLinks } : {}) }));
if (stuck) process.exit(1);
