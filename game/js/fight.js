// The fight's rules, with nothing drawn. Runs the same in the page and under node (tools/play_fight.js).
// d20 against Armour Class, advantage, dice of damage: SRD 5.1 (see NOTICE.md). The acts are the party sheet's.
export function makeRng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mod = (score) => Math.floor((score - 10) / 2);

// Formations. How three people stand decides who can be reached, by how many, and from where. Each rests on the open
// rules: nobody moves through a hostile creature's space; the Help action gives an ally advantage on one attack;
// a creature with no enemy able to reach it cannot be attacked. Which numbers go with which shape is new.
export const FORMS = {
  file: { name: 'The File', says: 'One behind another. One enemy at a time; the rear can be taken from behind.', suits: 'A shield in front and reach behind it.', front: 1 },
  wall: { name: 'The Wall', says: 'Shoulder to shoulder across the road. Nobody gets round; two come at you at once.', suits: 'Heavy armour all along the line.', front: 2 },
  wedge: { name: 'The Wedge', says: 'One at the point, two at the shoulders. The point strikes with advantage and takes two at once.', suits: 'One strong striker with good armour.', front: 2 },
  ring: { name: 'The Ring', says: 'Two back to back and one between them. No rear to take; the one inside cannot be reached, and reaches only with a long weapon.', suits: 'Someone hurt, lightly armoured, or working a craft.', front: 1 }
};
export class Fight {
  constructor(data, rng) {
    this.data = data; this.packBreaks = data.enemies.some((e) => e.breaks) ? (rng || Math.random)() < 0.75 : false; this.form = FORMS[data.form] ? data.form : 'file'; this.rng = rng || Math.random; this.time = 0; this.events = []; this.over = null; this.waiting = null;
    const mk = (u, side, i) => ({ ...u, side, rank: i, max: u.hp, gauge: side === 'party' ? 40 + 20 * i * 0 + 15 * (2 - i) : 10 + 25 * (2 - i), rate: 100 / (5.2 - 0.45 * mod(u.dex)), down: false, guard: false, braced: false, wind: null, held: false,
      counted: false, prone: false, shieldDown: 0, shieldBroken: false, slashed: false, flank: side === 'enemy' && u.kind === 'shield' ? 0 : -1, surprise: false, guardedTurns: 0 });
    this.party = data.party.map((u, i) => mk(u, 'party', i)); this.enemies = data.enemies.map((u, i) => mk(u, 'enemy', i));
    this.units = [...this.party, ...this.enemies];
    this.emit({ t: 'tell', text: data.tell });
  }
  emit(e) { e.time = this.time; this.events.push(e); }
  unit(id) { return this.units.find((u) => u.id === id); }
  d(n) { return 1 + Math.floor(this.rng() * n); }
  roll([n, sides, plus], crit) { let s = plus; for (let i = 0; i < n * (crit ? 2 : 1); i++) s += this.d(sides); return s; }
  front() { return this.party.find((u) => !u.down); }                       // the standing hero nearest the enemy
  engaged() { return this.enemies.find((u) => !u.down && u.flank < 2); }     // the first ork that can reach the front
  engagedAll() { return this.enemies.filter((u) => !u.down && u.flank < 2 && u.flank !== 1).slice(0, FORMS[this.form].front); }   // one in a file or a ring, two against a wall or a wedge
  standing() { return this.party.filter((u) => !u.down); }
  inner() { const a = this.standing(); return this.form === 'ring' && a.length === 3 ? a[2] : null; }                   // the one inside the ring, while two stand round them
  setForm(f) { if (!FORMS[f] || f === this.form) return false; this.form = f; if (f === 'wall') for (const e of this.enemies) if (!e.down && e.flank === 1) { e.flank = 0; this.emit({ t: 'say', id: e.id, text: 'It finds no way round the wall, and comes back to the file.' }); } return true; }
  flanker() { return this.enemies.find((u) => !u.down && u.flank >= 2); }
  has(u, gain) { return !!(u && u.gains && u.gains.includes(gain)); }          // a gain of level 4 or 5 (data/rules/levels.json, each_their_own)
  // sides (new, sitting 71/72): only where a fight's data or a foe asks for them, so a fight without them plays as it
  // always has. Standing abreast (the Wall, the Wedge's shoulders) puts a man at a foe's side; in the File and the Ring
  // the front meets it head-on. A foe with one eye grown over (the slabfleece's old rams, the bestiary) is struck with
  // advantage from that side (kinds.json).
  sideOf(u) { const A = this.standing(), i = A.indexOf(u); if (this.form === 'wall') return i === 0 ? 'left' : i === 1 ? 'right' : 'rear'; if (this.form === 'wedge') return i === 0 ? 'front' : i === 1 ? 'left' : 'right'; return i === 0 ? 'front' : 'rear'; }
  acOf(u, ignoreShield) { let a = u.ac; if (u.shield && !u.shieldBroken && !u.shieldDown && !ignoreShield) a += u.shield; if (u.guard) a += 2; return a; }
  attack(from, to, o = {}) {
    let adv = !!o.adv || to.prone || to.counted; const dis = !!o.dis;
    if (to.blind && from.side === 'party' && this.sideOf(from) === to.blind) { adv = true; if (!this.blindSaid) { this.blindSaid = true; this.emit({ t: 'say', id: from.id, text: from.name + ' comes at it on its blind side.' }); } }
    let dis2 = dis; if (from.limeEyes) { dis2 = true; from.limeEyes = false; }
    let r = this.d(20); if (adv && !dis2) r = Math.max(r, this.d(20)); if (dis2 && !adv) r = Math.min(r, this.d(20));
    const crit = r === 20, total = r + from.atk + (o.plus || 0), ac = this.acOf(to, o.ignoreShield);
    const hit = r !== 1 && (crit || total >= ac); let dmg = 0;
    if (hit) { dmg = this.roll(o.dmg || from.dmg, crit) + (o.extra ? this.roll(o.extra, crit) : 0); to.hp = Math.max(to.noKill ? 1 : 0, to.hp - dmg); }      // a foe the book has driven off, not killed, is never brought below 1 (new)
    // the Blackfen Ogre (the bestiary): "an ogre wounded below about half its strength grows faster and angrier, not weaker"; and one the book
    // will not have killed (the Z1 book: "Do not kill it") breaks off at its last strength and goes back to its ground (new: how much faster
    // and angrier, and that it breaks off)
    if (hit && to.rage && !to.raged && to.hp > 0 && to.hp <= to.max / 2) { to.raged = true; to.atk += 2; to.dex += 4; this.emit({ t: 'say', id: to.id, text: 'Wounded, it grows faster and angrier, not weaker.' }); }
    // the gravenback (lore/rooks-stair-quarry-supplement.md, the retreat addendum; O41): at 55 or below a controlled withdrawal, at 27
    // or below it abandons everything and escapes; 22 lost between one of its turns and the next and it gives ground. No parting blows.
    if (hit && to.withdraw && !to.down && to.hp > 0) { const w = to.withdraw; to.lostSince = (to.lostSince || 0) + dmg;
      if (to.hp <= w.escape_at) { to.down = true; to.fled = true; to.gauge = 0; this.emit({ t: 'flee', id: to.id, text: 'It drops everything and goes for its way out, fast, and is gone.' }); }
      else if (to.hp <= w.controlled_at) { to.down = true; to.fled = true; to.gauge = 0; this.emit({ t: 'flee', id: to.id, text: 'It lets go, turns its body toward its way out and backs off, watching, until it is gone.' }); }
      else if (to.lostSince >= w.gives_ground_after && !to.givingGround) { to.givingGround = true; this.emit({ t: 'say', id: to.id, text: 'It gives ground, keeping the company in front of it.' }); } }
    if (hit && to.leaves && to.noKill && to.hp === 1 && !to.down) { to.down = true; to.fled = true; to.gauge = 0; this.emit({ t: 'flee', id: to.id, text: to.leaves }); }
    if (hit && to.side === 'enemy') to.struck = true;
    if (to.counted) to.counted = false; if (to.prone && hit) to.prone = false;
    this.emit({ t: 'attack', from: from.id, to: to.id, act: o.act, name: o.name, roll: r, total, ac, hit, crit, dmg, adv });
    if (hit && to.hp === 0) { to.down = true; to.gauge = 0; to.wind = null; this.emit({ t: 'down', id: to.id }); }
    // a pack that breaks (the lore's Greymaw: "most packs break off if one is badly hurt"): when one of it is down or
    // badly hurt, the rest of it runs, and the fight is over. Whether this pack is one that breaks was settled at the start.
    if (hit && to.side === 'enemy' && to.breaks && this.packBreaks && !this.broke && (to.down || to.hp <= to.max / 2)) { this.broke = true;
      for (const e of this.enemies) if (e.breaks && !e.down) { e.down = true; e.fled = true; e.gauge = 0; this.emit({ t: 'flee', id: e.id, text: `${e.name} breaks off and runs.` }); } }
    return hit;
  }
  // what the player may choose for a hero whose gauge is full
  options(id) {
    const u = this.unit(id), eng = this.engaged(), fl = this.flanker(), out = [];
    const foes = this.enemies.filter((e) => !e.down);
    const all = this.engagedAll(), reach = (e) => all.includes(e) || e === eng || e === fl, inside = this.inner() === u;   // only these can be struck
    for (const a of u.acts) {
      let targets = [], why = '';
      if (a.id === 'thrust') { targets = foes.filter(reach); }
      if (a.id === 'guard' || a.id === 'set' || a.id === 'call') targets = [null];
      if (a.id === 'count') targets = foes;
      if (a.id === 'over') { const r = this.unit('rafe'); if (r.down) why = 'Rafe is down: nobody to strike over.'; else targets = eng ? [eng] : []; }
      if (a.id === 'hook') targets = foes.filter(reach);
      if (a.id === 'swing') targets = foes.filter(reach);
      if (this.data.pipe && (a.id === 'swing' || a.id === 'set')) { targets = []; why = a.id === 'swing' ? 'No room to swing in a pipe.' : 'No road to set a stake in.'; }      // a pipe a metre wide (W12): the maul cannot be swung nor a stake set (new)
      if (inside && (a.id === 'thrust' || a.id === 'swing' || a.id === 'set' || a.id === 'guard')) { targets = []; why = 'Inside the ring: only a long weapon reaches out.'; }
      if (!targets.length && !why) why = 'Nothing in reach.';
      out.push({ ...a, targets: targets.map((t) => t && t.id), why });
    }
    const j = this.data.joint; if (j && j.id === 'crab') { if (j.needs.includes(id) && j.needs.every((n) => { const p = this.unit(n); return p && !p.down && p.gauge >= 100 && !p.wind; })) { const t = foes.filter((e) => reach(e) || e.flank >= 2); out.push({ ...j, joint: true, targets: t.map((e) => e.id), why: t.length ? '' : 'Nothing on them.' }); } }
    else if (j && j.id === 'floor') { if (j.needs.includes(id) && j.needs.every((n) => { const p = this.unit(n); return p && !p.down && p.gauge >= 100 && !p.wind; })) { const t = foes.filter(reach); out.push({ ...j, joint: true, targets: t.map((e) => e.id), why: t.length ? '' : 'Nothing coming along the pipe.' }); } }
    else if (j && j.needs.every((n) => { const p = this.unit(n); return !p.down && p.gauge >= 100 && !p.wind; })) {
      const t = foes.filter((e) => reach(e) && e.shield && !e.shieldBroken); out.push({ ...j, joint: true, targets: t.map((e) => e.id), why: t.length ? '' : 'No shield in reach to hang on.' });
    }
    // what the bestiary says drives a kind off (its counter): lime thrown, if the company carries it; a light held at it, by the one who carries the lamp
    const limed = foes.filter((e) => (e.fears || []).includes('lime')), lit = foes.filter((e) => (e.fears || []).includes('light') && !e.heldOff);
    if (limed.length) out.push({ id: 'lime', name: 'Throw lime', says: 'Split a sack across it. It burns the thrower too.', targets: (this.data.lime || 0) > 0 ? limed.map((e) => e.id) : [], why: (this.data.lime || 0) > 0 ? '' : 'No lime carried.' });
    const oiled = foes.filter((e) => this.data.oil && (e.fears || []).includes('light'));
    if (oiled.length && id === 'edda' && !this.data.lampGone) out.push({ id: 'oil', name: 'Lamp oil and fire', says: 'Break the lamp over it and strike fire. The lamp is gone after.', targets: oiled.filter((e) => e.limed).map((e) => e.id), why: oiled.some((e) => e.limed) ? '' : 'Lime first: it will not hold still for the fire.' });      // W15: the book's counter, quicklime in the face, then lamp oil and fire
    if (lit.length && id === 'edda' && !this.data.noLamp) out.push({ id: 'light', name: 'The lamp at it', says: 'Hold the light toward it. It will not come at a flame.', targets: lit.map((e) => e.id), why: '' });
    for (const k in FORMS) if (k !== this.form) out.push({ id: 'form:' + k, name: 'Call ' + FORMS[k].name, says: FORMS[k].says, form: true, targets: [null], why: '' });
    out.push({ id: 'hold', name: 'Hold', says: 'Wait, ready, for the others.', targets: [null], why: '' });
    return out;
  }
  act(id, actId, targetId) {
    const u = this.unit(id), t = targetId ? this.unit(targetId) : null; if (!u || u.down || u.gauge < 100) return false;
    this.waiting = null; u.guard = false; u.braced = false; u.held = false; u.crab = false; const spend = () => { u.gauge = 0; };
    if (u.prone) { u.prone = false; this.emit({ t: 'say', id, text: u.name + ' gets up.' }); }      // knocked flat (the charge): up again as they act
    if (actId.startsWith('form:')) { const k = actId.slice(5); if (!this.setForm(k)) return false; u.gauge = 0; this.emit({ t: 'form', id, form: k, text: u.name + ' calls ' + FORMS[k].name + '.' }); return true; }
    const point = this.form === 'wedge' && u === this.front() && this.standing().length > 1;                              // the shoulders Help the point
    if (actId === 'lime') { if (!t || (this.data.lime || 0) <= 0) return false; this.data.lime--; this.emit({ t: 'lime', id, to: t.id, left: this.data.lime, text: u.name + ' splits a sack of lime across it.' });
      u.limeEyes = true; spend(); this.emit({ t: 'say', id, text: 'The lime takes ' + u.name + ' in the eyes too.' });      // "It burns eyes and throats, the thrower's too" (items-and-texts): the thrower's next blow is at a disadvantage (new)
      if (t.limeHolds) { t.limed = true; t.heldOff = 2; this.emit({ t: 'say', id: t.id, text: 'Lime in its face. It reels back, coughing and blind, and gathers itself to come again.' }); this.check(); return true; }      // W15: lime alone does not end it (the book: then lamp oil and fire)
      t.down = true; t.fled = true; t.gauge = 0; this.emit({ t: 'flee', id: t.id, limed: true, text: 'Blinded, it backs off coughing, rubbing its muzzle on the paving, and goes home.' }); this.check(); return true; }
    if (actId === 'oil') { if (!t || !t.limed) return false; this.data.lampGone = true; spend(); this.emit({ t: 'lamp_gone', id, text: u.name + ' breaks the lamp over it and strikes fire.' });
      t.down = true; t.fled = true; t.gauge = 0; this.emit({ t: 'flee', id: t.id, oiled: true, text: 'It cries out, burning, and goes up into the roof.' }); this.check(); return true; }
    if (actId === 'light') { if (!t) return false; t.heldOff = 2; this.emit({ t: 'say', id, text: u.name + ' holds the lamp toward it. It cries out and gives ground.' }); spend(); return true; }
    if (actId === 'hold') { u.held = true; this.emit({ t: 'say', id, text: u.name + ' holds, ready.' }); return true; }
    if (actId === 'thrust') { const o = { act: 'thrust', name: 'Thrust', adv: point, plus: this.data.passage && this.form === 'file' ? 2 : 0, extra: this.data.passage && this.form === 'file' ? [1, 4, 0] : null }; this.attack(u, t, o);
      if (this.has(u, 'Two thrusts')) { const t2 = !t.down ? t : this.engaged(); if (t2 && !t2.down) this.attack(u, t2, { ...o, name: 'The second thrust' }); }      // Two thrusts (level 5)
      spend(); }
    else if (actId === 'guard') { u.guard = true; this.emit({ t: 'say', id, text: 'Rafe sets his shield across the road.' }); spend(); }
    else if (actId === 'count') { t.counted = true; for (const e of this.enemies) if (!e.down) this.emit({ t: 'intent', id: e.id, text: this.intent(e) }); spend(); u.gauge = 35; }
    else if (actId === 'over') { this.attack(u, t, { act: 'over', name: 'Over the shoulder', adv: point, ignoreShield: true }); spend(); }
    else if (actId === 'hook') {
      const hit = this.attack(u, t, { act: 'hook', name: 'Hook', adv: point || (this.has(u, 'Old hand') && t.shield && t.struck), dmg: [1, 4, 0] });      // Old hand (level 4): a shield already struck is hooked with advantage
      if (hit && !t.down) { if (t.shield && !t.shieldBroken) { t.shieldDown = 2; this.emit({ t: 'say', id: t.id, text: 'The shield comes down.' }); } else { t.prone = true; t.gauge = Math.floor(t.gauge / 2); this.emit({ t: 'say', id: t.id, text: 'It goes down on one knee.' }); } }
      if (hit && !t.down && this.has(u, 'Hook and strike')) this.attack(u, t, { act: 'over', name: 'Hook and strike', ignoreShield: true });      // level 5
      spend();
    }
    else if (actId === 'swing') { u.wind = t.id; u.gauge = 30; this.emit({ t: 'wind', id, to: t.id, text: 'Edda draws the maul back.' }); }
    else if (actId === 'set') { u.braced = true; this.emit({ t: 'say', id, text: 'Edda sets the stake in the road.' }); spend(); }
    else if (actId === 'call') { const f = this.enemies.find((e) => !e.down && e.flank >= 0); if (f) f.surprise = false; this.called = true; this.emit({ t: 'say', id, text: 'Edda calls it: behind, north side.' }); spend(); u.gauge = 30; }
    else if (actId === 'floor') {      // Floor and Roof (joint-acts.json, chapter 12): one takes what comes along the floor, one what comes over. The book: Rafe prone with the point, Edda ramming the cudgel over his back. Each has advantage; neither can be flanked this round
      const [a, b] = this.data.joint.needs.map((n) => this.unit(n)); this.emit({ t: 'joint', name: 'Floor and Roof', to: t.id, text: a.name + ' goes down flat with the point; ' + b.name + ' rams the cudgel over his back.' });
      this.attack(a, t, { act: 'thrust', name: 'The floor', adv: true });
      const t2 = !t.down ? t : this.engaged(); if (t2 && !t2.down) this.attack(b, t2, { act: 'over', name: 'The roof', adv: true, ignoreShield: true, dmg: this.data.joint.cudgel || [1, 4, 3] });      // the cudgel as the open rules' club, 1d4 (new)
      for (const p of [a, b]) { p.gauge = 0; p.held = false; p.guard = false; p.braced = false; p.floorRoof = true; } for (const e of this.enemies) if (e.flank >= 0 && e.flank < 2) e.flank = -1;
    }
    else if (actId === 'crab') {      // The Crab (joint-acts.json, chapter 16): Rafe and Merrick back to back, turning together. Each strikes what is on his own side; until they act again neither is taken from behind, and the pair gives ground together. W16 brings them out after the book's two (new)
      const [a, b] = this.data.joint.needs.map((n) => this.unit(n)); this.emit({ t: 'joint', name: 'The Crab', to: t.id, text: a.name + ' and ' + b.name + ' go back to back, and turn together.' });
      const front = this.engaged(), back = this.flanker(); if (front && !front.down) this.attack(a, front, { act: 'thrust', name: 'Thrust' }); const t2 = back && !back.down ? back : (this.engaged() || null); if (t2 && !t2.down) this.attack(b, t2, { act: 'hook', name: 'Hook', dmg: [1, 4, 0] });
      for (const p of [a, b]) { p.gauge = 0; p.held = false; p.guard = false; p.braced = false; p.crab = true; } for (const e of this.enemies) if (e.flank >= 2) e.surprise = false;
      this.crabs = (this.crabs || 0) + 1; if (this.data.joint.out && this.crabs >= this.data.joint.out && !this.enemies.every((e) => e.down)) { this.emit({ t: 'say', id: a.id, text: 'Back to back, a step at a time, they come out of the corridor with the two.' }); this.out = true; this.finish('won'); return true; }
    }
    else if (actId === 'hang') {
      const r = this.unit('rafe'), m = this.unit('merrick'), e = this.unit('edda');
      this.emit({ t: 'joint', name: 'The Hang', to: t.id }); t.shieldDown = 2;
      this.attack(m, t, { act: 'over', name: 'The bill', adv: true, ignoreShield: true });
      if (!t.down) this.attack(e, t, { act: 'swing', name: 'The maul', adv: true, ignoreShield: true, extra: [2, 6, 0] });
      for (const p of [r, m, e]) { p.gauge = 0; p.held = false; p.guard = false; p.braced = false; }
    } else return false;
    this.check(); return true;
  }
  intent(e) {
    if (e.flank >= 0 && e.flank < 2) return 'Going round behind, by the north edge.';
    if (e.flank >= 2) return e.surprise ? 'Behind you. It will come at the rear rank.' : 'Behind, and seen.';
    if (e !== this.engaged()) return 'Waiting its turn in the file.';
    const f = this.front(); if (f && f.guardedTurns >= 2 && e.shield) return 'It will bash the guard aside.';
    return e.slashed ? 'The chop, overhead.' : 'A slash, to open.';
  }
  enemyTurn(e) {
    e.gauge = 0; if (e.shieldDown) e.shieldDown--; if (e.pinned) { e.pinned = false; this.emit({ t: 'say', id: e.id, text: 'It tears itself off the stake.' }); return; }      // Driven home: it loses this turn
    if (e.prone) { e.prone = false; this.emit({ t: 'say', id: e.id, text: 'It gets its feet under it.' }); return; }
    e.lostSince = 0; if (e.givingGround) { e.givingGround = false; this.emit({ t: 'say', id: e.id, text: 'It backs off a length and turns to face them again.' }); return; }      // giving ground costs it this turn (the lore: it gives ground; new: one turn)
    if (e.heldOff) { e.heldOff--; this.emit({ t: 'say', id: e.id, text: 'It will not come at the lamp. It sidles along the piers, out of the light.' }); return; }      // held off by a light (the bestiary): it loses its turns while the lamp is on it
    if (e.flank >= 0 && e.flank < 2 && this.form !== 'wall') { e.flank++; if (e.flank === 1) { this.emit({ t: 'flank', id: e.id, step: 1, text: 'The shield ork leaves the file and goes wide, north.' });
      // a call-out (new): the rearmost of those behind the front who is not winding up a blow sees it go and shouts. The front is busy with what is in front of him. Nobody free, a squall or a miasma: nobody calls it, and Edda's Call is the remedy. A thing called out is not a surprise when it arrives.
      const rear = this.standing().slice(1).filter((u) => !u.wind).slice(-1)[0]; if (rear && !this.called && !this.data.deaf && !this.data.blind) { this.called = true; this.emit({ t: 'callout', id: rear.id, about: e.id, seen: true }); } else if (!this.called) this.emit({ t: 'callout', id: null, about: e.id, seen: false }); } else { e.surprise = !this.called; this.emit({ t: 'flank', id: e.id, step: 2, text: e.surprise ? 'It is behind the rear rank.' : 'It comes round, and is met.' }); } return; }
    let target, o = { act: e.slashed ? 'chop' : 'slash', name: e.blow || (e.slashed ? 'Chop' : 'Slash'), dmg: e.slashed ? e.chop : e.dmg };   // a beast's blow keeps its own name
    // the charge (SRD 5.1 Giant goat: a run and a ram, 2d4 more and a DC 13 Strength save or prone). The bestiary: a
    // ram charges a walker from above and behind. With a wall or a drop at the company's side it cannot come at their
    // backs, and meets the front, seen; with none it takes the rear rank with advantage (new). Strength is unwritten for
    // the three: +2 (new).
    if (e.charge && !e.charged) { e.charged = true; const A0 = this.standing(), walled = !!(this.data.sides && this.data.sides.wall), tgt = walled ? A0[0] : A0[A0.length - 1]; if (!tgt) return;
      this.emit({ t: 'say', id: e.id, text: walled ? 'It comes at the front, head down: the wall at their side leaves it no other way.' : 'It comes from behind, head down, at the rear rank.' });
      const hit = this.attack(e, tgt, { act: 'charge', name: 'The charge', adv: !walled, dmg: e.dmg, extra: [2, 4, 0] });
      if (hit && !tgt.down) { const sv = this.d(20) + 2; if (sv < 13) { tgt.prone = true; tgt.gauge = Math.floor(tgt.gauge / 2); this.emit({ t: 'say', id: tgt.id, text: tgt.name + ' is knocked flat.' }); } }
      this.check(); return; }
    const A = this.standing(), all = this.engagedAll();
    if (e.flank >= 2) { const guarded = this.form === 'wedge' || this.form === 'ring';                                  // the shoulders of a wedge and the back of a ring are watching
      target = this.form === 'ring' && A.length > 1 ? A[1] : A[A.length - 1]; o.adv = (e.surprise && !guarded) || (!!this.data.between && !!target && !target.crab); e.surprise = false; }      // between (W16): caught between front and back, whoever is not back to back is struck with advantage (new)
    else { if (!all.includes(e)) { this.emit({ t: 'say', id: e.id, text: 'It shoves at the back of the file.', quiet: true }); e.gauge = 40; return; } target = this.form === 'wall' ? (A[all.indexOf(e)] || A[0]) : this.front(); }
    if (!target) return;
    if (target.braced) { target.braced = false; const dmg = this.roll([2, 6, 3]); e.hp = Math.max(0, e.hp - dmg); this.emit({ t: 'stake', from: target.id, to: e.id, dmg }); if (e.hp === 0) { e.down = true; this.emit({ t: 'down', id: e.id }); } else if (this.has(target, 'Driven home')) { e.pinned = true; this.emit({ t: 'say', id: e.id, text: 'It hangs on the stake.' }); } this.check(); return; }
    const g = this.party.find((u) => u.guard && !u.down); if (g && g !== target && (this.form !== 'wall' || this.has(g, 'Board-wise'))) {      // the Guard covers the ranks behind; in the Wall they stand beside him, and only Board-wise (level 4) covers them
      this.emit({ t: 'say', id: g.id, text: 'Rafe takes it on the shield.', quiet: true }); target = g; }
    if (this.data.between && this.flanker() && !target.crab && !o.adv) o.adv = true;      // between (W16): one behind as well as one in front
    if (target.guard) target.guardedTurns++; else target.guardedTurns = 0;
    this.attack(e, target, o); e.slashed = !e.slashed;
    if (target.wind && !target.down && this.events[this.events.length - 1].hit) { /* a hit does not stop the swing */ }
    this.check();
  }
  // a guest (the party sheet: Lew Ashby in chapter 3, Gil Rudd in 17 ...) is not ordered: he strikes whatever is in
  // front of him, and an axe or a club reaches only from the front rank (or the line of a wall or a wedge)
  guestTurn(u) { u.gauge = 0; const A = this.standing(), i = A.indexOf(u), all = this.engagedAll(), t = i === 0 ? this.engaged() : (this.form === 'wall' || this.form === 'wedge') && i < FORMS[this.form].front ? all[i] || all[0] : null;
    if (!t) { this.emit({ t: 'say', id: u.id, text: u.name + ' holds, the ' + (u.weapon || 'weapon') + ' up.', quiet: true }); u.gauge = 40; return; }
    this.attack(u, t, { act: 'strike', name: u.blow || 'Strike' }); this.check(); }
  check() {
    if (this.over) return;
    if (this.enemies.every((e) => e.down)) this.finish('won'); else if (this.party.every((u) => u.down)) this.finish('lost');
  }
  finish(result) {
    const costs = result === 'won' ? this.party.filter((u) => u.down || u.hp < u.max / 2).map((u) => u.name + (u.down ? ' is carried off the road.' : ' carries a wound that stays.')) : [];
    this.over = { result, costs: costs.length ? costs : (result === 'won' ? ['Breath, and the light. Nobody is marked.'] : []), finds: result === 'won' ? this.data.finds : '' };
    this.emit({ t: 'end', ...this.over });
  }
  // advance the gauges; stops and returns the id of a hero who is ready and needs an order
  tick(dt) {
    if (this.over || this.waiting) return this.waiting;
    this.time += dt;
    for (const u of this.units) {
      if (u.down) continue;
      if (u.gauge < 100) { u.gauge = Math.min(100, u.gauge + u.rate * dt); if (u.cough && u.gauge > 30 && u.gauge < 95 && this.rng() < u.cough * dt) { u.gauge = Math.max(0, u.gauge - 30); this.emit({ t: 'cough', id: u.id, text: u.name + ' coughs, and loses his breath.' }); } }
      if (u.gauge >= 100) {
        if (u.side === 'enemy') { this.enemyTurn(u); if (this.over) return null; }
        else if (u.wind) { const t = this.unit(u.wind), eng = this.engaged(), fl = this.flanker(); const tt = t && !t.down && (this.engagedAll().includes(t) || t === eng || t === fl) ? t : (eng || fl); u.wind = null; u.gauge = 0; if (tt) { const hit = this.attack(u, tt, { act: 'swing', name: 'The Long Swing', extra: [2, 6, 0] }); if (hit && tt.shield && !tt.shieldBroken) { tt.shieldBroken = true; this.emit({ t: 'say', id: tt.id, text: 'The shield splits.' }); }
          if (hit && tt.down && this.has(u, 'The follow-through')) { const nx = this.engagedAll().find((e) => !e.down) || this.engaged() || this.flanker(); if (nx) this.attack(u, nx, { act: 'swing', name: 'The follow-through', extra: [2, 6, 0] }); }      // level 5
          this.check(); if (this.over) return null; } }
        else if (u.auto) { this.guestTurn(u); if (this.over) return null; }      // a guest who fights beside the party acts by himself
        else if (!u.held) { this.waiting = u.id; this.emit({ t: 'ready', id: u.id }); return u.id; }
      }
    }
    // if everyone standing is holding, the hold ends
    const ready = this.party.filter((u) => !u.down && u.gauge >= 100 && !u.wind);
    const busy = this.party.filter((u) => !u.down && (u.gauge < 100 || u.wind));
    if (ready.length && !busy.length && ready.every((u) => u.held)) { for (const u of ready) u.held = false; }
    return null;
  }
}
