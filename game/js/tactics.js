// Fights as turns on an open field (O44, the owner, 14 Dec 2026): the open rules' (SRD 5.1, CC BY 4.0, see NOTICE.md)
// initiative, movement by speed, the action, the bonus action and the reaction, opportunity attacks, cover, range, the
// prone and dodging; and this game's own high ground (new, O44): a ranged attack or a working from clearly higher
// ground (2 m or more, new) is made with advantage, one made up at clearly higher ground with disadvantage.
// Every roll is written out in full as an event, so the player sees the die, each bonus and what it was against.
// Pure rules: no drawing. The host gives the field: its height, what blocks a step, and what stands in a line.
// New and by rule here, and waiting on the owner: everything not in the SRD's own words. Among it: 2 m for high
// ground; how cover is read from the ground and from walls; a thrown stone as the open rules' improvised weapon
// (1d4, 20/60 ft); the three's own turns put on SRD footings (Guard as the Protection style, Count as Help, Hook as
// Shove, Set as a Readied attack); opportunity attacks made for the player without asking; and the enemies' minds.
export const M_PER_FT = 0.3, REACH = 1.5, HIGH = 2.0;
const mod = (s) => Math.floor(((s || 10) - 10) / 2);
const fmtDice = (d) => `${d[0]}d${d[1]}${d[2] ? (d[2] > 0 ? '+' + d[2] : d[2]) : ''}`;
export class Tactics {
  constructor(data, rng) {
    this.rng = rng || Math.random; this.field = data.field; this.events = []; this.round = 0; this.over = null; this.turnIx = -1;
    this.units = data.units.map((u) => ({ reactionUsed: false, prone: false, dodging: false, conditions: [], uses: {}, ...u, max: u.max || u.hp }));
    for (const u of this.units) { const r = this.d(20), m = mod(u.dexScore || u.dex); u.init = r + m + (u.initPlus || 0); u.initRoll = r; this.emit({ t: 'roll', kind: 'initiative', from: u.id, text: `${u.name}: initiative d20 ${r} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} (Dexterity) = ${u.init}` }); }
    this.order = this.units.slice().sort((a, b) => b.init - a.init || (b.dexScore || b.dex) - (a.dexScore || a.dex)).map((u) => u.id);
    this.next();
  }
  d(n) { return 1 + Math.floor(this.rng() * n); }
  emit(e) { this.events.push(e); }
  unit(id) { return this.units.find((u) => u.id === id); }
  live(side) { return this.units.filter((u) => u.side === side && !u.down && !u.dying && !u.stable); }
  foes(u) { return this.units.filter((v) => v.side !== u.side && !v.down && !v.dying && !v.stable); }
  current() { return this.turnIx >= 0 ? this.unit(this.order[this.turnIx]) : null; }
  dist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
  height(u) { return this.field.height(u.x, u.z); }
  // whose turn next: the round turns over when the order runs out
  next() {
    if (this.over) return null;
    for (let k = 0; k < this.order.length; k++) {
      this.turnIx++; if (this.turnIx >= this.order.length) { this.turnIx = 0; this.round++; this.emit({ t: 'round', n: this.round + 1 }); }
      const u = this.current(); if (u.down || u.stable) continue;
      if (u.dying) { this.deathSave(u); if (this.over) return null; continue; }      // the open rules' death saving throw, on the dying one's own turn
      u.moveLeft = u.speed; u.actionUsed = false; u.bonusUsed = false; u.reactionUsed = false; u.dodging = false; u.disengaged = false; u.dashed = false; u.attacksLeft = 0; u.readied = u.readied && u.readied.keep ? u.readied : null; u.helped = u.helped || null; u.reckless = false;
      if (u.rage && u.rage.on) { u.rage.rounds = (u.rage.rounds || 0) + 1; if (!u.rage.hit && u.rage.rounds > 1) { u.rage.on = false; this.emit({ t: 'say', id: u.id, text: `${u.name} lets the anger go: she struck nothing and was struck by nothing.` }); } u.rage && (u.rage.hit = false); }
      if (u.surgeLeft) u.surgeLeft = 0;
      this.emit({ t: 'turn', id: u.id, side: u.side, round: this.round + 1 });
      if (u.prone && !u.down) { u.prone = false; u.moveLeft = Math.max(0, u.moveLeft - u.speed / 2); this.emit({ t: 'say', id: u.id, text: `${u.name} gets up: half the turn's movement.` }); }
      return u;
    }
    return null;
  }
  // the open rules: at 0 hit points one of the party falls unconscious and is dying; each turn a death saving throw,
  // 10 or more a success, three successes and they are stable, three failures and they die; a 1 counts two failures,
  // a 20 brings them back with 1 hit point
  deathSave(u) { const r = this.d(20); let text;
    if (r === 20) { u.dying = false; u.hp = 1; u.prone = true; u.deathS = u.deathF = 0; text = `${u.name}: death saving throw, d20 20: back, with 1 hit point.`; }
    else { if (r >= 10) u.deathS++; else u.deathF += r === 1 ? 2 : 1; text = `${u.name}: death saving throw, d20 ${r}: ${r >= 10 ? 'a success' : r === 1 ? 'two failures' : 'a failure'} (${u.deathS} of 3 successes, ${Math.min(3, u.deathF)} of 3 failures).`;
      if (u.deathF >= 3) { u.dying = false; u.dead = true; u.down = true; text += ` ${u.name} is dead.`; } else if (u.deathS >= 3) { u.dying = false; u.stable = true; text += ` ${u.name} is stable.`; } }
    this.emit({ t: 'roll', kind: 'death', from: u.id, text }); this.check(); }
  // a move in a straight line, a half metre at a time: it stops where the ground stops it, and it draws an
  // opportunity attack from any foe whose reach it leaves (unless it Disengaged)
  move(id, x, z) {
    const u = this.unit(id); if (!u || u !== this.current() || u.down || this.over) return false;
    const L = Math.hypot(x - u.x, z - u.z), can = Math.min(L, u.moveLeft); if (can < 0.05) return false;
    const n = Math.ceil(can / 0.5), dx = (x - u.x) / L, dz = (z - u.z) / L; let went = 0;
    for (let i = 1; i <= n; i++) { const s = Math.min(can, i * 0.5), nx = u.x + dx * (s - went), nz = u.z + dz * (s - went);
      if (!this.field.canStand(nx, nz) || this.units.some((v) => v !== u && !v.down && Math.hypot(v.x - nx, v.z - nz) < 0.7)) break;
      const before = this.foes(u).filter((f) => !f.reactionUsed && this.dist(f, u) <= this.reachOf(f) + 0.05);
      const ox = u.x, oz = u.z; u.x = nx; u.z = nz; u.moveLeft -= s - went; went = s;
      if (!u.disengaged) for (const f of before) if (this.dist(f, u) > this.reachOf(f) + 0.05 && !f.reactionUsed && !f.down && !f.prone) {      // left its reach
        f.reactionUsed = true; this.emit({ t: 'say', id: f.id, text: `${u.name} leaves ${f.name}'s reach: an opportunity attack (its reaction).` });
        this.attack(f, u, this.mainAttack(f), { reaction: true, fromAt: [ox, oz] }); if (u.down || this.over) return true; }
      // a foe Readied to strike what comes into its reach (Edda's Set)
      for (const f of this.foes(u)) if (f.readied && !f.reactionUsed && this.dist(f, u) <= this.reachOf(f) + 0.05) { f.reactionUsed = true; const rd = f.readied; f.readied = null; this.emit({ t: 'say', id: f.id, text: `${u.name} comes onto ${f.name}'s ${rd.name}: the readied blow (her reaction).` }); this.attack(f, u, rd.attack, { reaction: true }); if (u.down || this.over) return true; }
    }
    this.emit({ t: 'move', id, x: u.x, z: u.z, left: u.moveLeft }); return went > 0;
  }
  reachOf(u) { const a = this.mainAttack(u); return a && a.kind === 'melee' ? (a.reach || REACH) : REACH; }
  mainAttack(u) { return (u.attacks || []).find((a) => a.kind === 'melee') || (u.attacks || [])[0]; }
  // what stands between: the field's own cover (a wall, the lip of a rise) and any other creature on the line (half cover)
  coverOf(a, b) { let c = this.field.cover(a.x, a.z, this.height(a) + 1.4, b.x, b.z, this.height(b) + 1.0);
    for (const v of this.units) { if (v === a || v === b || v.down) continue; const L = this.dist(a, b), t = ((v.x - a.x) * (b.x - a.x) + (v.z - a.z) * (b.z - a.z)) / (L * L || 1); if (t <= 0.05 || t >= 0.95) continue; const px = a.x + (b.x - a.x) * t, pz = a.z + (b.z - a.z) * t; if (Math.hypot(v.x - px, v.z - pz) < 0.5) c = Math.max(c, 2); }
    return c; }
  // everything that makes a roll better or worse, each with its reason, as the open rules count them: any advantage
  // and any disadvantage cancel to a plain roll
  sway(a, t, atk, o = {}) {
    const adv = [], dis = [], d = this.dist(a, t), ranged = atk.kind !== 'melee';
    if (t.dodging && !o.reaction) dis.push(`${t.name} is Dodging`);
    if (t.prone) (d <= REACH + 0.05 && !ranged ? adv : dis).push(`${t.name} is prone`);
    if (a.prone) dis.push(`${a.name} is prone`);
    if (ranged) { if (atk.range && d > atk.range[0]) dis.push('beyond its normal range');
      if (this.foes(a).some((f) => !f.prone && this.dist(f, a) <= REACH + 0.05)) dis.push(`a foe within reach of ${a.name}`);
      const dh = this.height(a) - this.height(t); if (dh >= HIGH) adv.push(`from higher ground (${dh.toFixed(1)} m above)`); else if (dh <= -HIGH) dis.push(`up at higher ground (${(-dh).toFixed(1)} m above)`); }
    if (t.helpedBy && t.helpedBy.side === a.side) { adv.push(`${t.helpedBy.name}'s Help`); }
    if (a.reckless && !ranged) adv.push('the heavy blow (Reckless Attack)');
    if (t.reckless) adv.push(`${t.name} struck recklessly`);
    if (o.extraAdv) adv.push(o.extraAdv);
    // Rafe's Guard (the Protection style, his drill of the shield): a foe striking someone within 1.5 m of him has disadvantage
    if (!o.reaction) { const g = this.units.find((g) => g.side === t.side && g !== t && !g.down && g.guard && !g.reactionUsed && this.dist(g, t) <= REACH + 0.05);
      if (g && !ranged) { g.reactionUsed = true; dis.push(`${g.name}'s shield across (Guard, his reaction)`); } }
    return { adv, dis, mode: adv.length && !dis.length ? 'adv' : dis.length && !adv.length ? 'dis' : 'plain' };
  }
  attack(a, t, atk, o = {}) {
    if (!atk || !t || t.down || this.over) return false;
    const d = this.dist(a, t), ranged = atk.kind !== 'melee';
    if (!ranged && d > (atk.reach || REACH) + 0.05) return false; if (ranged && atk.range && d > atk.range[1]) return false;
    const sw = this.sway(a, t, atk, o), r1 = this.d(20), r2 = sw.mode === 'plain' ? null : this.d(20), r = sw.mode === 'adv' ? Math.max(r1, r2) : sw.mode === 'dis' ? Math.min(r1, r2) : r1;
    const cover = ranged ? this.coverOf(a, t) : 0, ac = t.ac + cover, bonus = atk.atk, total = r + bonus;
    const critOn = a.critOn || 20, crit = r >= critOn, hit = r !== 1 && (crit || total >= ac);
    if (t.helpedBy && t.helpedBy.side === a.side) t.helpedBy = null;
    let dmg = 0, dice = [], plus = 0;
    if (hit) { const n = atk.dmg[0] * (crit ? 2 : 1); for (let i = 0; i < n; i++) dice.push(this.d(atk.dmg[1])); plus = atk.dmg[2] || 0;
      if (a.rage && a.rage.on && !ranged && atk.str !== false) { plus += 2; a.rage.hit = true; }
      dmg = Math.max(0, dice.reduce((s, x) => s + x, 0) + plus);
      if (t.rage && t.rage.on && /slash|pierc|bludg/.test(atk.type || 'bludgeoning')) { dmg = Math.floor(dmg / 2); t.rage.hit = true; }
      t.hp = Math.max(t.noKill ? 1 : 0, t.hp - dmg); }
    const why = [...sw.adv.map((x) => '+ ' + x), ...sw.dis.map((x) => '− ' + x)];
    this.emit({ t: 'attack', from: a.id, to: t.id, name: atk.name, ranged, roll: r, rolls: r2 == null ? [r1] : [r1, r2], mode: sw.mode, why, bonus, total, ac: t.ac, cover, hit, crit, dice, plus, dmg, dmgText: fmtDice(atk.dmg), reaction: !!o.reaction,
      text: `${a.name}, ${atk.name}, at ${t.name}: d20 ${r2 == null ? r : `${r1} and ${r2}, ${sw.mode === 'adv' ? 'the better' : 'the worse'} ${r}`} + ${bonus} = ${total} against AC ${t.ac}${cover ? ` + ${cover} cover` : ''} (${ac}): ${crit ? 'a critical hit' : hit ? 'a hit' : 'a miss'}${hit ? `, ${dice.join(' + ')}${plus ? ` + ${plus}` : ''} = ${dmg} damage` : ''}.${why.length ? ' ' + why.join('; ') + '.' : ''}` });
    if (hit) this.afterHit(t, dmg);
    this.check(); return hit;
  }
  afterHit(t, dmg) {
    if (t.withdraw && !t.down && t.hp > 0) { const w = t.withdraw; t.lostSince = (t.lostSince || 0) + dmg;      // the gravenback's own rules (the lore)
      if (t.hp <= w.escape_at) { this.flee(t, 'It drops everything and goes for its way out, fast, and is gone.'); return; }
      if (t.hp <= w.controlled_at) { this.flee(t, 'It lets go, turns its body toward its way out and backs off, watching, until it is gone.'); return; }
      if (t.lostSince >= w.gives_ground_after && !t.givingGround) { t.givingGround = true; this.emit({ t: 'say', id: t.id, text: 'It gives ground, keeping the company in front of it.' }); } }
    if (t.rageAt && !t.raged && t.hp > 0 && t.hp <= t.max / 2) { t.raged = true; t.attacks = t.attacks.map((a) => ({ ...a, atk: a.atk + 2 })); t.dexScore = (t.dexScore || 10) + 4; this.emit({ t: 'say', id: t.id, text: 'Wounded, it grows faster and angrier, not weaker.' }); }
    if (t.leaves && t.noKill && t.hp === 1) { this.flee(t, t.leaves); return; }
    if (t.hp === 0 && !t.down && !t.dying) { if (t.side === 'party' && !t.dead) { t.dying = true; t.prone = true; t.deathS = 0; t.deathF = 0; t.readied = null; t.guard = false; if (t.rage) t.rage.on = false; this.emit({ t: 'down', id: t.id, dying: true, text: `${t.name} falls, unconscious and dying.` }); } else { t.down = true; this.emit({ t: 'down', id: t.id, text: `${t.name} is down.` }); } }
    if (t.breaksAt && t.side === 'enemy' && !t.down && t.hp <= t.max / 2 && this.packBreaks) this.breakPack(t);
    if (t.side === 'enemy' && t.down && this.packBreaks) this.breakPack(t);
  }
  breakPack(t) { const rest = this.units.filter((u) => u.side === 'enemy' && u.pack === t.pack && !u.down); if (!rest.length) return; this.emit({ t: 'say', id: t.id, text: 'The pack breaks off.' }); for (const u of rest) this.flee(u, null); }
  flee(t, text) { t.down = true; t.fled = true; this.emit({ t: 'flee', id: t.id, text: text || `${t.name} runs.` }); }
  // the action
  act(id, kind, targetId, extra = {}) {
    const u = this.unit(id); if (!u || u !== this.current() || this.over) return false; const t = targetId ? this.unit(targetId) : null;
    const needsAction = !['second-wind', 'rage', 'surge'].includes(kind);
    if (needsAction && u.actionUsed && !(kind === 'attack' && u.attacksLeft > 0)) return false;
    if (kind === 'attack' || kind === 'throw') { const atk = kind === 'throw' ? STONE(u) : (u.attacks.find((a) => a.id === extra.attack) || this.mainAttack(u)); if (!t || !this.canHit(u, t, atk)) return false;
      if (!u.actionUsed) { u.actionUsed = true; u.attacksLeft = (u.extraAttacks || 0); } else u.attacksLeft--;
      if (extra.reckless && u.recklessOk) { u.reckless = true; }
      this.attack(u, t, atk); if (kind === 'throw') u.attacksLeft = 0; return true; }
    if (kind === 'dash') { u.actionUsed = true; u.moveLeft += u.speed; this.emit({ t: 'say', id, text: `${u.name} Dashes: ${u.speed.toFixed(1)} m more to move.` }); return true; }
    if (kind === 'disengage') { u.actionUsed = true; u.disengaged = true; this.emit({ t: 'say', id, text: `${u.name} Disengages: moving draws no opportunity attack this turn.` }); return true; }
    if (kind === 'dodge') { u.actionUsed = true; u.dodging = true; this.emit({ t: 'say', id, text: `${u.name} Dodges: attacks at ${u.name} are at disadvantage until the next turn.` }); return true; }
    if (kind === 'help') { if (!t || this.dist(u, t) > REACH + 0.05) return false; u.actionUsed = true; t.helpedBy = u; this.emit({ t: 'say', id, text: `${u.name} Counts it (the Help action): the next blow at ${t.name} by the company has advantage.` }); return true; }
    if (kind === 'stabilize') { if (!t || !t.dying || this.dist(u, t) > REACH + 0.05) return false; u.actionUsed = true; const r = this.d(20), m = mod(u.wisScore), ok = r + m >= 10; if (ok) { t.dying = false; t.stable = true; }
      this.emit({ t: 'roll', kind: 'medicine', from: id, to: t.id, text: `${u.name} stabilises ${t.name}: Wisdom (Medicine) d20 ${r} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} = ${r + m} against 10: ${ok ? `${t.name} is stable` : 'not yet'}.` }); return true; }
    if (kind === 'guard') { u.actionUsed = true; u.guard = true; this.emit({ t: 'say', id, text: `${u.name} sets the shield (Guard): one blow at someone beside him is made at disadvantage, his reaction.` }); return true; }
    if (kind === 'shove') { const atk = this.mainAttack(u); if (!t || this.dist(u, t) > (atk.reach || REACH) + 0.05) return false; u.actionUsed = true;
      const a = this.d(20), b = this.d(20), ma = u.athletics || 0, mb = Math.max(t.athletics || mod(t.strScore), t.acrobatics || mod(t.dexScore || t.dex)), ok = a + ma >= b + mb;
      if (ok) t.prone = true;
      this.emit({ t: 'roll', kind: 'shove', from: id, to: t.id, text: `${u.name} Hooks (a Shove): Athletics d20 ${a} + ${ma} = ${a + ma} against ${t.name}'s d20 ${b} + ${mb} = ${b + mb}: ${ok ? `${t.name} goes down, prone` : 'it keeps its feet'}.` }); this.check(); return true; }
    if (kind === 'set') { u.actionUsed = true; u.readied = { name: 'stake', attack: u.attacks.find((a) => a.id === 'stake') || this.mainAttack(u) }; this.emit({ t: 'say', id, text: `${u.name} sets the stake (a Readied attack): the first thing to come into her reach runs onto it.` }); return true; }
    if (kind === 'second-wind') { if (u.bonusUsed || !u.secondWind || u.uses.secondWind) return false; u.bonusUsed = true; u.uses.secondWind = 1; const r = this.d(10), g = r + u.level; u.hp = Math.min(u.max, u.hp + g); this.emit({ t: 'roll', kind: 'heal', from: id, text: `${u.name} gets his breath (Second Wind, a bonus action): d10 ${r} + ${u.level} = ${g} hit points back.` }); return true; }
    if (kind === 'rage') { if (u.bonusUsed || !u.rage || u.rage.on || (u.rage.left || 0) <= 0) return false; u.bonusUsed = true; u.rage.on = true; u.rage.left--; u.rage.rounds = 0; u.rage.hit = true; this.emit({ t: 'say', id, text: `${u.name} puts her back into it (Rage, a bonus action): +2 to her blows, and cuts, stabs and blows do her half harm.` }); return true; }
    if (kind === 'surge') { if (!u.surge || u.uses.surge || !u.actionUsed) return false; u.uses.surge = 1; u.actionUsed = false; u.attacksLeft = 0; this.emit({ t: 'say', id, text: `${u.name}: the second effort (Action Surge). One more action this turn.` }); return true; }
    return false;
  }
  canHit(u, t, atk) { if (!t || t.down) return false; const d = this.dist(u, t); return atk.kind === 'melee' ? d <= (atk.reach || REACH) + 0.05 : d <= (atk.range ? atk.range[1] : 18); }
  endTurn(id) { const u = this.unit(id); if (!u || u !== this.current()) return false; if (u.givingGround) u.givingGround = false; this.emit({ t: 'end-turn', id }); this.next(); return true; }
  check() {
    if (this.over) return;
    const pe = this.live('enemy'), pp = this.live('party');
    if (!pe.length) this.finish('won'); else if (!pp.length) this.finish('lost');
  }
  finish(result) { this.over = { result, costs: result === 'won' ? this.units.filter((u) => u.side === 'party' && (u.down || u.dying || u.stable || u.hp < u.max / 2)).map((u) => u.name + (u.dead ? ' is dead.' : u.dying || u.stable || u.down ? ' is carried off, unconscious.' : ' carries a wound that stays.')) : [] }; this.emit({ t: 'end', ...this.over }); }
  // the enemies' turns: a mind for each kind of fighter (new). A thing that strikes from afar keeps its distance and
  // looks for higher ground; one that bites or cuts closes on the nearest, or the weakest it can reach this turn.
  ai(u) {
    if (u.givingGround) { u.givingGround = false; const t = this.nearest(u); if (t) { const L = this.dist(u, t) || 1; this.move(u.id, u.x + (u.x - t.x) / L * u.speed * 0.5, u.z + (u.z - t.z) / L * u.speed * 0.5); } this.emit({ t: 'say', id: u.id, text: 'It backs off a length and turns to face them again.' }); return; }
    const atk = this.mainAttack(u), ranged = atk && atk.kind !== 'melee';
    if (ranged) { let t = this.nearest(u); if (!t) return;
      const close = this.foes(u).some((f) => this.dist(f, u) <= REACH + 0.05); if (close) { const L = this.dist(u, t) || 1; u.disengaged = true; this.move(u.id, u.x + (u.x - t.x) / L * u.speed, u.z + (u.z - t.z) / L * u.speed); }
      else { let best = null; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, x = u.x + Math.cos(a) * u.speed * 0.9, z = u.z + Math.sin(a) * u.speed * 0.9; if (!this.field.canStand(x, z)) continue; const dd = Math.hypot(x - t.x, z - t.z); if (dd > atk.range[0] || dd < 3) continue; const sc = this.field.height(x, z) - Math.max(0, dd - atk.range[0] * 0.6) * 0.05; if (!best || sc > best.sc) best = { x, z, sc }; }
        if (best && best.sc > this.height(u) + 0.5) this.move(u.id, best.x, best.z); }
      t = this.nearest(u); if (t && this.canHit(u, t, atk)) for (const a of u.attacks.filter((x) => x.kind !== 'melee').slice(0, 1)) this.attack(u, t, a);
      return; }
    const cands = this.foes(u).map((t) => ({ t, d: this.dist(u, t) })).sort((a, b) => (a.d - b.d) || (a.t.hp - b.t.hp));
    let t = (cands.find((c) => c.d <= this.reachOf(u) + u.speed && c.t.hp <= 10) || cands[0] || {}).t; if (!t) return;
    if (this.dist(u, t) > this.reachOf(u)) { const L = this.dist(u, t), want = Math.max(0, L - this.reachOf(u) + 0.2); this.move(u.id, u.x + (t.x - u.x) / L * want, u.z + (t.z - u.z) / L * want);
      if (this.dist(u, t) > this.reachOf(u) + 0.05 && u.moveLeft > 0.5) for (let k = 1; k <= 6; k++) { const a = Math.atan2(t.z - u.z, t.x - u.x) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, s = Math.min(u.moveLeft, L); if (this.move(u.id, u.x + Math.cos(a) * s, u.z + Math.sin(a) * s)) break; } }
    if (u.down || this.over) return;
    t = this.foes(u).filter((f) => this.dist(u, f) <= this.reachOf(u) + 0.05).sort((a, b) => a.hp - b.hp)[0]; if (!t) return;
    for (const a of (u.multi || [atk])) { if (t.down || this.over) break; this.attack(u, t, a); }
  }
  nearest(u) { return this.foes(u).sort((a, b) => this.dist(u, a) - this.dist(u, b))[0]; }
}
// a stone thrown: the open rules' improvised weapon, 1d4, range 20/60 feet; no proficiency
export const STONE = (u) => ({ id: 'stone', name: 'A thrown stone', kind: 'thrown', atk: mod(u.strScore), dmg: [1, 4, mod(u.strScore)], range: [20 * M_PER_FT, 60 * M_PER_FT], type: 'bludgeoning' });
export const abilityMod = mod;
