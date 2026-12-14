// The fight's rules, with nothing drawn. Runs the same in the page and under node (tools/play_fight.js).
// d20 against Armour Class, advantage, dice of damage: SRD 5.1 (see NOTICE.md). The acts are the party sheet's.
export function makeRng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mod = (score) => Math.floor((score - 10) / 2);

export class Fight {
  constructor(data, rng) {
    this.data = data; this.rng = rng || Math.random; this.time = 0; this.events = []; this.over = null; this.waiting = null;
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
  engaged() { return this.enemies.find((u) => !u.down && u.flank < 2); }     // the one ork that can reach the front in a passage
  flanker() { return this.enemies.find((u) => !u.down && u.flank >= 2); }
  acOf(u, ignoreShield) { let a = u.ac; if (u.shield && !u.shieldBroken && !u.shieldDown && !ignoreShield) a += u.shield; if (u.guard) a += 2; return a; }
  attack(from, to, o = {}) {
    let adv = !!o.adv || to.prone || to.counted; const dis = !!o.dis;
    let r = this.d(20); if (adv && !dis) r = Math.max(r, this.d(20)); if (dis && !adv) r = Math.min(r, this.d(20));
    const crit = r === 20, total = r + from.atk + (o.plus || 0), ac = this.acOf(to, o.ignoreShield);
    const hit = r !== 1 && (crit || total >= ac); let dmg = 0;
    if (hit) { dmg = this.roll(o.dmg || from.dmg, crit) + (o.extra ? this.roll(o.extra, crit) : 0); to.hp = Math.max(0, to.hp - dmg); }
    if (to.counted) to.counted = false; if (to.prone && hit) to.prone = false;
    this.emit({ t: 'attack', from: from.id, to: to.id, act: o.act, name: o.name, roll: r, total, ac, hit, crit, dmg, adv });
    if (hit && to.hp === 0) { to.down = true; to.gauge = 0; to.wind = null; this.emit({ t: 'down', id: to.id }); }
    return hit;
  }
  // what the player may choose for a hero whose gauge is full
  options(id) {
    const u = this.unit(id), eng = this.engaged(), fl = this.flanker(), out = [];
    const foes = this.enemies.filter((e) => !e.down);
    const reach = (e) => e === eng || e === fl;                                 // only these can be struck in a passage
    for (const a of u.acts) {
      let targets = [], why = '';
      if (a.id === 'thrust') { targets = foes.filter(reach); }
      if (a.id === 'guard' || a.id === 'set' || a.id === 'call') targets = [null];
      if (a.id === 'count') targets = foes;
      if (a.id === 'over') { const r = this.unit('rafe'); if (r.down) why = 'Rafe is down: nobody to strike over.'; else targets = eng ? [eng] : []; }
      if (a.id === 'hook') targets = foes.filter(reach);
      if (a.id === 'swing') targets = foes.filter(reach);
      if (!targets.length && !why) why = 'Nothing in reach.';
      out.push({ ...a, targets: targets.map((t) => t && t.id), why });
    }
    const j = this.data.joint; if (j && j.needs.every((n) => { const p = this.unit(n); return !p.down && p.gauge >= 100 && !p.wind; })) {
      const t = foes.filter((e) => reach(e) && e.shield && !e.shieldBroken); out.push({ ...j, joint: true, targets: t.map((e) => e.id), why: t.length ? '' : 'No shield in reach to hang on.' });
    }
    out.push({ id: 'hold', name: 'Hold', says: 'Wait, ready, for the others.', targets: [null], why: '' });
    return out;
  }
  act(id, actId, targetId) {
    const u = this.unit(id), t = targetId ? this.unit(targetId) : null; if (!u || u.down || u.gauge < 100) return false;
    this.waiting = null; u.guard = false; u.braced = false; u.held = false; const spend = () => { u.gauge = 0; };
    if (actId === 'hold') { u.held = true; this.emit({ t: 'say', id, text: u.name + ' holds, ready.' }); return true; }
    if (actId === 'thrust') { this.attack(u, t, { act: 'thrust', name: 'Thrust', plus: this.data.passage ? 2 : 0, extra: this.data.passage ? [1, 4, 0] : null }); spend(); }
    else if (actId === 'guard') { u.guard = true; this.emit({ t: 'say', id, text: 'Rafe sets his shield across the road.' }); spend(); }
    else if (actId === 'count') { t.counted = true; for (const e of this.enemies) if (!e.down) this.emit({ t: 'intent', id: e.id, text: this.intent(e) }); spend(); u.gauge = 35; }
    else if (actId === 'over') { this.attack(u, t, { act: 'over', name: 'Over the shoulder', ignoreShield: true }); spend(); }
    else if (actId === 'hook') {
      const hit = this.attack(u, t, { act: 'hook', name: 'Hook', dmg: [1, 4, 0] });
      if (hit && !t.down) { if (t.shield && !t.shieldBroken) { t.shieldDown = 2; this.emit({ t: 'say', id: t.id, text: 'The shield comes down.' }); } else { t.prone = true; t.gauge = Math.floor(t.gauge / 2); this.emit({ t: 'say', id: t.id, text: 'It goes down on one knee.' }); } }
      spend();
    }
    else if (actId === 'swing') { u.wind = t.id; u.gauge = 30; this.emit({ t: 'wind', id, to: t.id, text: 'Edda draws the maul back.' }); }
    else if (actId === 'set') { u.braced = true; this.emit({ t: 'say', id, text: 'Edda sets the stake in the road.' }); spend(); }
    else if (actId === 'call') { const f = this.enemies.find((e) => !e.down && e.flank >= 0); if (f) f.surprise = false; this.called = true; this.emit({ t: 'say', id, text: 'Edda calls it: behind, north side.' }); spend(); u.gauge = 30; }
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
    e.gauge = 0; if (e.shieldDown) e.shieldDown--; if (e.prone) { e.prone = false; this.emit({ t: 'say', id: e.id, text: 'It gets its feet under it.' }); return; }
    if (e.flank >= 0 && e.flank < 2) { e.flank++; if (e.flank === 1) this.emit({ t: 'flank', id: e.id, step: 1, text: 'The shield ork leaves the file and goes wide, north.' }); else { e.surprise = !this.called; this.emit({ t: 'flank', id: e.id, step: 2, text: e.surprise ? 'It is behind the rear rank.' : 'It comes round, and is met.' }); } return; }
    let target, o = { act: e.slashed ? 'chop' : 'slash', name: e.slashed ? 'Chop' : 'Slash', dmg: e.slashed ? e.chop : e.dmg };
    if (e.flank >= 2) { target = [...this.party].reverse().find((u) => !u.down); o.adv = e.surprise; e.surprise = false; }
    else { if (e !== this.engaged()) { this.emit({ t: 'say', id: e.id, text: 'It shoves at the back of the file.', quiet: true }); e.gauge = 40; return; } target = this.front(); }
    if (!target) return;
    if (target.braced) { target.braced = false; const dmg = this.roll([2, 6, 3]); e.hp = Math.max(0, e.hp - dmg); this.emit({ t: 'stake', from: target.id, to: e.id, dmg }); if (e.hp === 0) { e.down = true; this.emit({ t: 'down', id: e.id }); } this.check(); return; }
    const g = this.party.find((u) => u.guard && !u.down); if (g && g !== target) { this.emit({ t: 'say', id: g.id, text: 'Rafe takes it on the shield.', quiet: true }); target = g; }
    if (target.guard) target.guardedTurns++; else target.guardedTurns = 0;
    this.attack(e, target, o); e.slashed = !e.slashed;
    if (target.wind && !target.down && this.events[this.events.length - 1].hit) { /* a hit does not stop the swing */ }
    this.check();
  }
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
      if (u.gauge < 100) { u.gauge = Math.min(100, u.gauge + u.rate * dt); if (u.cough && u.gauge > 30 && u.gauge < 95 && this.rng() < u.cough * dt) { u.gauge = Math.max(0, u.gauge - 30); this.emit({ t: 'cough', id: u.id, text: 'Merrick coughs, and loses his breath.' }); } }
      if (u.gauge >= 100) {
        if (u.side === 'enemy') { this.enemyTurn(u); if (this.over) return null; }
        else if (u.wind) { const t = this.unit(u.wind), eng = this.engaged(), fl = this.flanker(); const tt = t && !t.down && (t === eng || t === fl) ? t : (eng || fl); u.wind = null; u.gauge = 0; if (tt) { const hit = this.attack(u, tt, { act: 'swing', name: 'The Long Swing', extra: [2, 6, 0] }); if (hit && tt.shield && !tt.shieldBroken) { tt.shieldBroken = true; this.emit({ t: 'say', id: tt.id, text: 'The shield splits.' }); } this.check(); if (this.over) return null; } }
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
