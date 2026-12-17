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
const mod = (s) => Math.floor(((s || 10) - 10) / 2), low = (t) => t.name.replace(/^The /, 'the ');      // a name inside a sentence
const fmtDice = (d) => `${d[0]}d${d[1]}${d[2] ? (d[2] > 0 ? '+' + d[2] : d[2]) : ''}`;
export class Tactics {
  constructor(data, rng) {
    this.rng = rng || Math.random; this.field = data.field; this.extra = data.extra || {}; this.events = []; this.round = 0; this.over = null; this.turnIx = -1;
    this.units = data.units.map((u) => ({ reactionUsed: false, prone: false, dodging: false, conditions: [], uses: {}, ...u, max: u.max || u.hp }));
    for (const u of this.units) { if (u.thing) { u.init = -99; u.initRoll = 0; continue; } const r1 = this.d(20), r = u.initAdv ? Math.max(r1, this.d(20)) : r1, m = mod(u.dexScore || u.dex); u.init = r + m + (u.initPlus || 0); u.initRoll = r; this.emit({ t: 'roll', kind: 'initiative', from: u.id, text: `${u.name}: initiative d20 ${r} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} (Dexterity) = ${u.init}` }); }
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
      this.turnIx++; if (this.turnIx >= this.order.length) { this.turnIx = 0; this.round++; for (const w of this.wards || []) w.left--; this.emit({ t: 'round', n: this.round + 1 }); }
      const u = this.current(); if (u.down || u.stable || u.thing) continue;      /* a thing to keep (W14's frame) has no turn */
      if (u.dying) { this.deathSave(u); if (this.over) return null; continue; }      // the open rules' death saving throw, on the dying one's own turn
      this.begin(u);
      // O49: party members next to each other in the order share one turn, and act in any order (the way that game does it)
      this.group = null; if (u.side === 'party' && this.shared !== false) { const g = [u.id]; for (let j = this.turnIx + 1; j < this.order.length; j++) { const v = this.unit(this.order[j]); if (v.side !== 'party') break; if (v.down || v.stable || v.thing) continue; if (v.dying) { this.deathSave(v); if (this.over) return null; continue; } this.begin(v); g.push(v.id); }
        if (g.length > 1) { this.group = g; this.groupEnd = Math.max(...g.map((id) => this.order.indexOf(id))); this.emit({ t: 'shared', ids: g.slice(), text: `${g.map((id) => this.unit(id).name).join(' and ')} stand next to each other in the order: one turn between them, in any order.` }); } }
      return u;
    }
    return null;
  }
  begin(u) {
      u.moveLeft = u.speed; u.actionUsed = false; u.bonusUsed = false; u.reactionUsed = false; u.dodging = false; u.disengaged = false; u.dashed = false; u.attacksLeft = 0; u.attackedLight = false; u.readied = u.readied && u.readied.keep ? u.readied : null; u.helped = u.helped || null; u.reckless = false; u.footing = false;
      if (u.rage && u.rage.on) { u.rage.rounds = (u.rage.rounds || 0) + 1; if (!u.rage.hit && u.rage.rounds > 1 && !u.persistent) { u.rage.on = false; this.emit({ t: 'say', id: u.id, text: `${u.name} lets the anger go: she struck nothing and was struck by nothing.` }); if (u.frenzied) { u.frenzied = false; u.exhaustion = (u.exhaustion || 0) + 1; this.emit({ t: 'say', id: u.id, text: `The frenzy leaves ${u.name} spent: a level of exhaustion (${u.exhaustion}).` }); } } u.rage && (u.rage.hit = false); }
      if (u.surgeLeft) u.surgeLeft = 0;
      for (const v of this.units) if (v.crabBy === u.id) { v.crab = false; v.crabBy = null; }
      u.turnAt = [u.x, u.z]; if (u.pinned) { u.pinned = false; u.moveLeft = 0; this.emit({ t: 'say', id: u.id, text: `${u.name} hangs on the stake and cannot move this turn.` }); }
      if (u.grappledBy) { const g = this.unit(u.grappledBy); if (!g || g.down || g.dying || this.dist(g, u) > 1.65) u.grappledBy = null; else u.moveLeft = 0; }
      if (u.survivor && u.hp > 0 && u.hp <= u.max / 2) { const g = 5 + mod(u.conScore); u.hp = Math.min(u.max, u.hp + g); this.emit({ t: 'roll', kind: 'heal', from: u.id, text: `${u.name} is hard to finish (Survivor): ${g} hit points back.` }); }      // the Crab holds until the one who called it acts again
      if (u.shieldLow > 0 && --u.shieldLow === 0) { u.ac += u.shieldVal || 0; this.emit({ t: 'say', id: u.id, text: `${u.name} gets the shield up again.` }); }
      for (const v of this.units) if (v.opened && v.opened.by === u.id) v.opened = null;      // an opening lasts until the one who made it acts again
      u.followUsed = false; this.emit({ t: 'turn', id: u.id, side: u.side, round: this.round + 1 });
      if (u.prone && !u.down) { u.prone = false; u.moveLeft = Math.max(0, u.moveLeft - u.speed / 2); this.emit({ t: 'say', id: u.id, text: `${u.name} gets up: half the turn's movement.` }); }
  }
  // the open rules: at 0 hit points one of the party falls unconscious and is dying; each turn a death saving throw,
  // 10 or more a success, three successes and they are stable, three failures and they die; a 1 counts two failures,
  // a 20 brings them back with 1 hit point
  deathSave(u) { let r = this.d(20), text, re = ''; if (r < 10 && (u.indomitable || 0) > (u.indUsed || 0)) { u.indUsed = (u.indUsed || 0) + 1; const r2 = this.d(20); re = ` (not to be put down: ${r}, rolled again)`; r = r2; }
    if (r === 20) { u.dying = false; u.hp = 1; u.prone = true; u.deathS = u.deathF = 0; text = `${u.name}: death saving throw, d20 20: back, with 1 hit point.`; }
    else { if (r >= 10) u.deathS++; else u.deathF += r === 1 ? 2 : 1; text = `${u.name}: death saving throw${re}, d20 ${r}: ${r >= 10 ? 'a success' : r === 1 ? 'two failures' : 'a failure'} (${u.deathS} of 3 successes, ${Math.min(3, u.deathF)} of 3 failures).`;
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
      if (u.beast && this.crossesWard(u.x, u.z, nx, nz)) { this.emit({ t: 'say', id: u.id, text: `${u.name} comes to the salt line and will not cross it.` }); break; }
      if (u.frightOf) { const f = this.unit(u.frightOf); if (f && Math.hypot(f.x - nx, f.z - nz) < Math.hypot(f.x - u.x, f.z - u.z) - 0.01) break; }      // frightened: it will not come nearer
      const before = this.foes(u).filter((f) => !f.reactionUsed && this.dist(f, u) <= this.reachOf(f) + 0.05);
      const ox = u.x, oz = u.z; u.x = nx; u.z = nz; u.moveLeft -= s - went; went = s; u.fx = dx; u.fz = dz;
      if (!u.disengaged) for (const f of before) if (this.dist(f, u) > this.reachOf(f) + 0.05 && !f.reactionUsed && !f.down && !f.prone) {      // left its reach
        f.reactionUsed = true; this.emit({ t: 'say', id: f.id, text: `${u.name} leaves ${f.name}'s reach: an opportunity attack (its reaction).` });
        this.attack(f, u, this.mainAttack(f), { reaction: true, fromAt: [ox, oz] }); if (u.down || this.over) return true; }
      // a foe Readied to strike what comes into its reach (Edda's Set)
      for (const f of this.foes(u)) if (f.readied && !f.reactionUsed && this.dist(f, u) <= this.reachOf(f) + 0.05) { f.reactionUsed = true; const rd = f.readied; f.readied = null; this.emit({ t: 'say', id: f.id, text: `${u.name} comes onto ${f.name}'s ${rd.name}: the readied blow (her reaction).` }); const hitS = this.attack(f, u, rd.attack, { reaction: true }); if (hitS && u.stakeFlees && !u.down && !this.over) { this.flee(u, u.stakeFlees); this.check(); return true; } if (hitS && f.drivenHome && !u.down) { u.pinned = true; u.moveLeft = 0; this.emit({ t: 'say', id: f.id, text: `Driven home: ${u.name} hangs on the stake.` }); return true; } if (u.down || this.over) return true; }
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
    if (a.limeEyes && !o.reaction) dis.push(`lime in ${a.name}'s eyes too`);
    if (t.blinded) adv.push(`${t.name} is blinded`); if (a.blinded) dis.push(`${a.name} is blinded`);
    if (t.blind && !ranged && this.onBlindSide(a, t)) adv.push(`on ${t.name}'s blind side`);
    if (a.grappler && t.grappledBy === a.id) adv.push(`${a.name} has ${t.name} in the close hold`);
    if (this.extra.between && !ranged && t.side === 'party' && !t.crab && this.caughtBetween(a, t)) adv.push(`${t.name} is caught between front and back`);
    if (a.frightOf) dis.push(`${a.name} is frightened (the hush)`);
    // Rafe's Guard (the Protection style, his drill of the shield): a foe striking someone within 1.5 m of him has disadvantage
    if (!o.reaction) { const g = this.units.find((g) => g.side === t.side && g !== t && !g.down && g.guard && !g.reactionUsed && this.dist(g, t) <= REACH + 0.05);
      if (g && !ranged) { g.reactionUsed = true; dis.push(`${g.name}'s shield across (Guard, his reaction)`); } }
    return { adv, dis, mode: adv.length && !dis.length ? 'adv' : dis.length && !adv.length ? 'dis' : 'plain' };
  }
  attack(a, t, atk, o = {}) {
    if (!atk || !t || t.down || this.over) return false;
    const d = this.dist(a, t), ranged = atk.kind !== 'melee';
    if (!ranged && d > (atk.reach || REACH) + 0.05) return false; if (ranged && atk.range && d > atk.range[1]) return false;
    const fu = a.side === 'party' && t.opened && t.opened.by !== a.id && !a.followUsed && !o.reaction && (a.chain || []).length ? this.followUp(a, t, atk) : null;
    if (fu) { a.followUsed = true; if (fu.adv) o = { ...o, extraAdv: o.extraAdv || fu.adv }; if (fu.dice) o = { ...o, extraDice: o.extraDice || fu.dice }; this.follows = (this.follows || 0) + 1; this.emit({ t: 'say', id: a.id, text: `${a.name} follows up ${this.unit(t.opened.by).name}'s opening (${t.opened.how}): ${fu.what}.` }); }
    const sw = this.sway(a, t, atk, o), r1 = this.d(20), r2 = sw.mode === 'plain' ? null : this.d(20), r = sw.mode === 'adv' ? Math.max(r1, r2) : sw.mode === 'dis' ? Math.min(r1, r2) : r1;
    const cover = ranged ? this.coverOf(a, t) : 0, held = t.holdAc && t.turnAt && Math.hypot(t.x - t.turnAt[0], t.z - t.turnAt[1]) < 0.3 ? t.holdAc : 0, ac = t.ac + cover + held; let bonus = atk.atk, steadyRoll = 0; if (a.steady && !o.reaction) { steadyRoll = this.d(4); a.steady = false; } const total = r + bonus + steadyRoll;
    const critOn = a.critOn || 20, crit = r >= critOn, hit = r !== 1 && (crit || total >= ac);
    if (t.helpedBy && t.helpedBy.side === a.side) t.helpedBy = null; if (a.limeEyes && !o.reaction) a.limeEyes = false; if (a.side === 'enemy') { const L = this.dist(a, t) || 1; a.fx = (t.x - a.x) / L; a.fz = (t.z - a.z) / L; }
    let dmg = 0, dice = [], plus = 0;
    if (hit) { const n = atk.dmg[0] * (crit ? 2 : 1) + (crit && !ranged && a.brutal ? a.brutal : 0); for (let i = 0; i < n; i++) { let r0 = this.d(atk.dmg[1]); if (a.gwf && atk.twoHanded && !ranged && r0 <= 2) r0 = this.d(atk.dmg[1]); dice.push(r0); } if (o.extraDice) for (let i = 0; i < o.extraDice[0] * (crit ? 2 : 1); i++) dice.push(this.d(o.extraDice[1])); plus = atk.dmg[2] || 0;
      if (a.rage && a.rage.on && !ranged && atk.str !== false) { plus += 2; a.rage.hit = true; }
      dmg = Math.max(0, dice.reduce((s, x) => s + x, 0) + plus);
      if (t.rage && t.rage.on && /slash|pierc|bludg/.test(atk.type || 'bludgeoning')) { dmg = Math.floor(dmg / 2); t.rage.hit = true; }
      t.hp = Math.max(t.noKill ? 1 : 0, t.hp - dmg); }
    const why = [...sw.adv.map((x) => '+ ' + x), ...sw.dis.map((x) => '− ' + x)];
    this.emit({ t: 'attack', from: a.id, to: t.id, name: atk.name, ranged, roll: r, rolls: r2 == null ? [r1] : [r1, r2], mode: sw.mode, why, bonus, total, ac: t.ac, cover, hit, crit, dice, plus, dmg, dmgText: fmtDice(atk.dmg), reaction: !!o.reaction, blow: atk.blow || null, swung: !!atk.swung,
      text: `${a.name}, ${atk.name}, at ${t.name}: d20 ${r2 == null ? r : `${r1} and ${r2}, ${sw.mode === 'adv' ? 'the better' : 'the worse'} ${r}`} + ${bonus}${steadyRoll ? ` + d4 ${steadyRoll} (the steady hand)` : ''} = ${total} against AC ${t.ac}${cover ? ` + ${cover} cover` : ''} (${ac}): ${crit ? 'a critical hit' : hit ? 'a hit' : 'a miss'}${hit ? `, ${dice.join(' + ')}${plus ? ` + ${plus}` : ''} = ${dmg} damage` : ''}.${why.length ? ' ' + why.join('; ') + '.' : ''}` });
    if (hit) { t.struck = true; this.afterHit(t, dmg, a, atk); if (!ranged && atk.swung && !t.down) this.push(a, t, atk); }
    this.check(); return hit;
  }
  afterHit(t, dmg, a, atk) {
    if (t.hp === 0 && t.side === 'party' && t.relentless && t.rage && t.rage.on && !t.dying) { const dc = 10 + 5 * (t.relentUsed || 0), r = this.d(20), m = mod(t.conScore), ok = r + m >= dc; t.relentUsed = (t.relentUsed || 0) + 1; if (ok) t.hp = 1; this.emit({ t: 'roll', kind: 'save', from: t.id, text: `${t.name}: not done yet (Relentless Rage), Constitution save d20 ${r} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} = ${r + m} against ${dc}: ${ok ? 'she stands, at 1' : 'she goes down'}.` }); }
    if (a && t.retaliate && t.hp > 0 && !t.reactionUsed && atk && atk.kind === 'melee' && this.dist(a, t) <= REACH + 0.05 && !a.down) { t.reactionUsed = true; this.emit({ t: 'say', id: t.id, text: `${t.name} pays it back (Retaliation, her reaction).` }); this.attack(t, a, this.mainAttack(t), { reaction: true }); }
    if (t.withdraw && !t.down && t.hp > 0) { const w = t.withdraw; t.lostSince = (t.lostSince || 0) + dmg;      // the gravenback's own rules (the lore)
      if (t.hp <= w.escape_at) { this.flee(t, 'It drops everything and goes for its way out, fast, and is gone.'); return; }
      if (t.hp <= w.controlled_at) { this.flee(t, 'It lets go, turns its body toward its way out and backs off, watching, until it is gone.'); return; }
      if (t.lostSince >= w.gives_ground_after && !t.givingGround) { t.givingGround = true; this.emit({ t: 'say', id: t.id, text: 'It gives ground, keeping the company in front of it.' }); } }
    if (t.rageAt && !t.raged && t.hp > 0 && t.hp <= t.max / 2) { t.raged = true; t.attacks = t.attacks.map((a) => ({ ...a, atk: a.atk + 2 })); t.dexScore = (t.dexScore || 10) + 4; this.emit({ t: 'say', id: t.id, text: 'Wounded, it grows faster and angrier, not weaker.' }); }
    if (t.leaves && t.noKill && t.hp === 1) { this.flee(t, t.leaves); return; }
    if (t.hp === 0 && !t.down && !t.dying) { if (t.side === 'party' && !t.dead && !t.noDying) { t.dying = true; t.prone = true; t.deathS = 0; t.deathF = 0; t.readied = null; t.guard = false; if (t.rage) t.rage.on = false; this.emit({ t: 'down', id: t.id, dying: true, text: `${t.name} falls, unconscious and dying.` }); } else { t.down = true; this.emit({ t: 'down', id: t.id, text: t.downText || `${t.name} is down.` }); if (t.losesAll) { this.finish('lost'); return; } for (const v of this.units) if (v.side !== t.side && v.lastWord && !v.lastWordUsed && !v.down && !v.dying && this.dist(v, t) <= REACH + 0.05) { v.lastWordUsed = true; const g = v.level || 1; v.hp = Math.min(v.max, v.hp + g); this.emit({ t: 'roll', kind: 'heal', from: v.id, text: `${v.name} has the last word: ${g} hit points back.` }); } } }
    if (t.breaksAt && t.side === 'enemy' && !t.down && t.hp <= t.max / 2 && this.packBreaks) this.breakPack(t);
    if (t.side === 'enemy' && t.down && this.packBreaks) this.breakPack(t);
  }
  breakPack(t) { const rest = this.units.filter((u) => u.side === 'enemy' && u.pack === t.pack && !u.down); if (!rest.length) return; if (rest.length > 1 || !rest[0].fleeText) this.emit({ t: 'say', id: t.id, text: 'The pack breaks off.' }); for (const u of rest) this.flee(u, null); }
  flee(t, text) { t.down = true; t.fled = true; this.emit({ t: 'flee', id: t.id, text: text || t.fleeText || `${t.name} runs.` }); }
  // a way to stand within reach of t: straight, or round whoever is in the line by one turn (new). Behind t, away from its fellows, if asked.
  clearLine(u, ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 0.5)); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (!this.field.canStand(x, z) || this.units.some((v) => v !== u && !v.down && Math.hypot(v.x - x, v.z - z) < 0.7)) return false; } return true; }
  wayTo(u, t, behind) { const r = Math.max(0.6, this.reachOf(u) - 0.2), mates = this.units.filter((v) => v.side === t.side && v !== t && !v.down), cx = mates.length ? mates.reduce((s, v) => s + v.x, 0) / mates.length : u.x, cz = mates.length ? mates.reduce((s, v) => s + v.z, 0) / mates.length : u.z; let best = null;
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = t.x + Math.cos(a) * r, pz = t.z + Math.sin(a) * r, back = behind ? ((px - t.x) * (t.x - cx) + (pz - t.z) * (t.z - cz)) : 0, pen = back < 0 ? 3 : 0;
      const legs = [[[px, pz]]]; const mx = (u.x + px) / 2, mz = (u.z + pz) / 2, L = Math.hypot(px - u.x, pz - u.z) || 1, nx = -(pz - u.z) / L, nz = (px - u.x) / L; for (const o of [2, -2, 3.5, -3.5]) legs.push([[mx + nx * o, mz + nz * o], [px, pz]]);
      for (const w of legs) { let ax = u.x, az = u.z, len = 0, ok = true; for (const [x, z] of w) { if (!this.clearLine(u, ax, az, x, z)) { ok = false; break; } len += Math.hypot(x - ax, z - az); ax = x; az = z; } if (!ok || len > u.moveLeft + 0.01) continue; const sc = len + pen; if (!best || sc < best.sc) best = { sc, w }; } }
    return best ? best.w : null; }
  // between (W16, new): one of the party with a foe in reach in front and another behind (more than 120 degrees apart) is struck with advantage, unless back to back (the Crab)
  caughtBetween(a, t) { const ax = a.x - t.x, az = a.z - t.z, La = Math.hypot(ax, az) || 1; return this.foes(t).some((f) => f !== a && this.dist(f, t) <= this.reachOf(f) + 0.05 && ((f.x - t.x) * ax + (f.z - t.z) * az) / ((this.dist(f, t) || 1) * La) < -0.5); }
  // who can take up a chain on t that u started: each of the company with a chain skill and a reaction left, in the order of the turns
  links(u, t) { return this.order.map((id) => this.unit(id)).filter((v) => v && v !== u && v.side === u.side && !v.down && !v.dying && !v.reactionUsed && (v.chain || []).length && (((v.chain.includes('close')) && this.dist(v, u) <= 1.65 && this.canHit(v, t, this.mainAttack(v))) || (v.chain.includes('range') && this.canHit(v, t, this.loose(v, t))))); }
  // a ranged blow someone can loose at t: a bow, crossbow or sling with shot left, else a thrown stone
  loose(v, t) { const r = (v.attacks || []).find((a) => a.kind === 'ranged' && this.hasShot(v, a) && this.canHit(v, t, a)); return r || STONE(v); }
  hasShot(u, a) { return !a.ammo || ((u.ammo || {})[a.ammo.kind] || 0) > 0; }
  // which way a creature faces: the way it last moved or struck, else toward the nearest of the other side
  facing(t) { if (t.fx != null) return [t.fx, t.fz]; const n = this.nearest(t); if (!n) return [1, 0]; const L = this.dist(t, n) || 1; return [(n.x - t.x) / L, (n.z - t.z) / L]; }
  // a blind side (the slabfleece's old ram, one horn grown over its right eye; which eye is new): the side to its right or left as it faces (x east, z south)
  onBlindSide(a, t) { const [fx, fz] = this.facing(t), rx = -fz, rz = fx, k = ((a.x - t.x) * rx + (a.z - t.z) * rz) / (this.dist(a, t) || 1); return t.blind === 'right' ? k > 0.3 : k < -0.3; }
  // the action
  act(id, kind, targetId, extra = {}) {
    const u = this.unit(id); if (!u || u !== this.current() || this.over) return false; const t = targetId ? this.unit(targetId) : null;
    const needsAction = !['second-wind', 'rage', 'surge', 'offhand', 'mark'].includes(kind);
    if (needsAction && u.actionUsed && !(kind === 'attack' && u.attacksLeft > 0)) return false;
    if (kind === 'attack' || kind === 'throw') { const atk = kind === 'throw' ? STONE(u) : (u.attacks.find((a) => a.id === extra.attack) || this.mainAttack(u)); if (!t || !this.canHit(u, t, atk)) return false;
      if (!u.actionUsed) { u.actionUsed = true; u.attacksLeft = (u.extraAttacks || 0); } else u.attacksLeft--;
      if (extra.reckless && u.recklessOk) { u.reckless = true; }
      if (atk.ammo) this.spendShot(u, atk); if (atk.light && atk.kind === 'melee' && !atk.offhand) u.attackedLight = true;
      this.attack(u, t, atk); if (kind === 'throw' || atk.loading) u.attacksLeft = 0; if (atk.thrownWeapon) this.throwAway(u, atk); return true; }
    // the open rules' two-weapon fighting: after the Attack action with a light weapon in the right hand, a bonus action blow with the light one in the left
    if (kind === 'offhand') { const atk = (u.attacks || []).find((a) => a.offhand); if (!atk || u.bonusUsed || !u.attackedLight || !t || !this.canHit(u, t, atk)) return false; u.bonusUsed = true; this.attack(u, t, atk); return true; }
    if (kind === 'dash') { if (u.noDash) return false; u.actionUsed = true; u.moveLeft += u.speed; this.emit({ t: 'say', id, text: `${u.name} Dashes: ${u.speed.toFixed(1)} m more to move.` }); return true; }
    if (kind === 'disengage') { u.actionUsed = true; u.disengaged = true; this.emit({ t: 'say', id, text: `${u.name} Disengages: moving draws no opportunity attack this turn.` }); return true; }
    if (kind === 'dodge') { u.actionUsed = true; u.dodging = true; this.emit({ t: 'say', id, text: `${u.name} Dodges: attacks at ${u.name} are at disadvantage until the next turn.` }); return true; }
    if (kind === 'help') { if (!t || this.dist(u, t) > REACH + 0.05) return false; u.actionUsed = true; t.helpedBy = u; this.open(t, u, 'counted'); this.emit({ t: 'say', id, text: `${u.name} Counts it (the Help action): the next blow at ${t.name} by the company has advantage.` }); return true; }
    if (kind === 'stabilize') { if (!t || !t.dying || this.dist(u, t) > REACH + 0.05) return false; u.actionUsed = true; const r = this.d(20), m = mod(u.wisScore), ok = r + m >= 10; if (ok) { t.dying = false; t.stable = true; }
      this.emit({ t: 'roll', kind: 'medicine', from: id, to: t.id, text: `${u.name} stabilises ${t.name}: Wisdom (Medicine) d20 ${r} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} = ${r + m} against 10: ${ok ? `${t.name} is stable` : 'not yet'}.` }); return true; }
    if (kind === 'guard') { u.actionUsed = true; u.guard = true; this.emit({ t: 'say', id, text: `${u.name} sets the shield (Guard): one blow at someone beside him is made at disadvantage, his reaction.` }); return true; }
    if (kind === 'shove') { const atk = this.mainAttack(u); if (!t || this.dist(u, t) > (atk.reach || REACH) + 0.05) return false; u.actionUsed = true;
      const a = u.hookAdv && t.shieldVal && t.struck ? Math.max(this.d(20), this.d(20)) : this.d(20), b = this.d(20), ma = u.athletics || 0, mb = Math.max(t.athletics || mod(t.strScore), t.acrobatics || mod(t.dexScore || t.dex)), ok = a + ma >= b + mb;
      if (ok && t.footing) this.emit({ t: 'say', id: t.id, text: `${t.name}'s footing holds: the ground keeps her.` }); if (ok && !t.footing) { t.prone = true; this.open(t, u, 'knocked down'); }
      this.emit({ t: 'roll', kind: 'shove', from: id, to: t.id, text: `${u.name} Hooks (a Shove): Athletics d20 ${a} + ${ma} = ${a + ma} against ${t.name}'s d20 ${b} + ${mb} = ${b + mb}: ${ok ? `${t.name} goes down, prone` : 'it keeps its feet'}.` }); this.check(); return true; }
    if (kind === 'set') { if (this.extra.pipe) return false; u.actionUsed = true; u.readied = { name: 'stake', attack: u.attacks.find((a) => a.id === 'stake') || this.mainAttack(u) }; this.emit({ t: 'say', id, text: `${u.name} sets the stake (a Readied attack): the first thing to come into her reach runs onto it.` }); return true; }
    if (kind === 'second-wind') { if (u.bonusUsed || !u.secondWind || u.uses.secondWind) return false; u.bonusUsed = true; u.uses.secondWind = 1; const r = this.d(10), g = r + u.level; u.hp = Math.min(u.max, u.hp + g); this.emit({ t: 'roll', kind: 'heal', from: id, text: `${u.name} gets his breath (Second Wind, a bonus action): d10 ${r} + ${u.level} = ${g} hit points back.` }); return true; }
    if (kind === 'rage') { if (u.bonusUsed || !u.rage || u.rage.on || (u.rage.left || 0) <= 0) return false; u.bonusUsed = true; u.rage.on = true; u.rage.left--; u.rage.rounds = 0; u.rage.hit = true; this.emit({ t: 'say', id, text: `${u.name} puts her back into it (Rage, a bonus action): +2 to her blows, and cuts, stabs and blows do her half harm.` }); return true; }
    if (kind === 'surge') { if (!u.surge || u.uses.surge || !u.actionUsed) return false; u.uses.surge = 1; u.actionUsed = false; u.attacksLeft = 0; this.emit({ t: 'say', id, text: `${u.name}: the second effort (Action Surge). One more action this turn.` }); return true; }
    // the tree's acts (K, O46; data/rules/tree.json). Grapple (the SRD's, for the feat Grappler): Athletics against its Athletics or
    // Acrobatics; held, it cannot move while he stays within 1.5 m. Frenzy (the Berserker's): one more blow as a bonus action while raging.
    if (kind === 'grapple') { if (!u.grappler || !t || this.dist(u, t) > REACH + 0.05) return false; u.actionUsed = true; const a = this.d(20), b = this.d(20), ma = u.athletics || 0, mb = Math.max(t.athletics || mod(t.strScore), t.acrobatics || mod(t.dexScore || t.dex)), ok = a + ma >= b + mb; if (ok) { t.grappledBy = u.id; t.moveLeft = 0; this.open(t, u, 'held'); }
      this.emit({ t: 'roll', kind: 'grapple', from: id, to: t.id, text: `${u.name} takes hold (a Grapple): Athletics d20 ${a} + ${ma} = ${a + ma} against ${t.name}'s d20 ${b} + ${mb} = ${b + mb}: ${ok ? `${t.name} is held` : 'it twists free'}.` }); return true; }
    if (kind === 'frenzy') { if (!u.frenzy || !u.rage || !u.rage.on || u.bonusUsed || !t || !this.canHit(u, t, this.mainAttack(u))) return false; u.bonusUsed = true; u.frenzied = true; this.emit({ t: 'say', id, text: `${u.name} is past caring (Frenzy, a bonus action).` }); this.attack(u, t, this.mainAttack(u)); return true; }
    // a chain (O46, new; tree.json chains): the one who calls the mark strikes; while the chain holds, each of the company with a chain
    // skill and a reaction strikes the same foe in turn, close in behind (within 1.6 m of the caller, the foe in reach) or from afar with a
    // stone. A link that misses breaks it. Each blow on the last: a link after a hit strikes with advantage, and its own hit does 1d6 more.
    // Call the mark (O49, new): a bonus action, once a fight; the foe named, within 18 m and seen, is open to the company's follow-ups
    if (kind === 'mark') { if (!(u.chain || []).includes('start') || u.bonusUsed || u.uses.mark || !t || t.down || this.dist(u, t) > 18) return false; u.bonusUsed = true; u.uses.mark = 1; this.marks = (this.marks || 0) + 1; this.open(t, u, 'the mark called');
      this.emit({ t: 'joint', name: 'The mark', id, to: t.id, text: `${u.name} calls the mark: ${t.name}. The company can follow up on it until his next turn.` }); return true; }
    // the joint acts (joint-acts.json), as acts of two or three standing where the lore puts them. The one who calls it spends the
    // action; the others strike with their reactions (new). Floor and Roof: Rafe flat with the point, Edda over his back with the
    // cudgel (the open rules' club, 1d4), both with advantage. The Crab: Rafe and Merrick back to back, each strikes what is on his own
    // side, and until Rafe acts again neither is caught between. The Hang: Rafe hangs on a shield's rim, the shield is down for two of its
    // turns, and the bill and the maul come in with advantage (the maul with 2d6 more, as the old fight had it).
    if (kind === 'floor') { const e = this.unit('edda'); if (u.id !== 'rafe' || !t || !this.canHit(u, t, this.mainAttack(u)) || !e || e.down || e.dying || e.reactionUsed || this.dist(e, u) > 1.65 || this.dist(e, t) > 3.05) return false;
      u.actionUsed = true; e.reactionUsed = true; this.joints = (this.joints || 0) + 1; this.emit({ t: 'joint', name: 'Floor and Roof', id, to: t.id, text: `Floor and Roof: ${u.name} goes down flat with the point; ${e.name} rams the cudgel over his back.` });
      this.attack(u, t, { ...this.mainAttack(u), name: 'The floor' }, { extraAdv: 'from the floor, under its guard' }); if (!t.down && !this.over) this.attack(e, t, { id: 'cudgel', name: 'The roof (the cudgel)', kind: 'melee', atk: (e.attacks[0] || {}).atk || 5, dmg: [1, 4, 3], reach: 3.05, type: 'bludgeoning' }, { extraAdv: 'over his back', reaction: false }); return true; }
    if (kind === 'crab') { const m = this.unit(u.id === 'rafe' ? 'merrick' : 'rafe'); if (!['rafe', 'merrick'].includes(u.id) || !m || m.down || m.dying || m.reactionUsed || this.dist(m, u) > 1.65) return false;
      const mine = this.foes(u).filter((f) => this.canHit(u, f, this.mainAttack(u))), theirs = this.foes(m).filter((f) => this.canHit(m, f, this.mainAttack(m))); if (!mine.length && !theirs.length) return false;
      u.actionUsed = true; m.reactionUsed = true; for (const p of [u, m]) { p.crab = true; p.crabBy = u.id; } this.crabs = (this.crabs || 0) + 1; this.joints = (this.joints || 0) + 1;
      this.emit({ t: 'joint', name: 'The Crab', id, text: `The Crab: ${u.name} and ${m.name} go back to back, and turn together.` });
      const a = mine.sort((p, q) => p.hp - q.hp)[0]; if (a) this.attack(u, a, this.mainAttack(u)); const b = theirs.filter((f) => f !== a && !f.down).sort((p, q) => p.hp - q.hp)[0] || (a && !a.down && this.canHit(m, a, this.mainAttack(m)) ? a : null); if (b && !this.over) this.attack(m, b, this.mainAttack(m));
      if (!this.over && this.extra.crabOut && this.crabs >= this.extra.crabOut && this.foes(u).length) { this.emit({ t: 'say', id, text: 'Back to back, a step at a time, they come out of the corridor with the two.' }); this.out = true; this.finish('won'); } return true; }
    if (kind === 'hang') { const mates = ['merrick', 'edda'].map((k) => this.unit(k)).filter((v) => v && !v.down && !v.dying && !v.reactionUsed && this.canHit(v, t, this.mainAttack(v))); if (u.id !== 'rafe' || !t || !t.shieldVal || t.shieldLow || !this.canHit(u, t, this.mainAttack(u)) || !mates.length) return false;
      u.actionUsed = true; t.ac -= t.shieldVal; t.shieldLow = 2; this.open(t, u, 'its shield dragged down'); this.joints = (this.joints || 0) + 1; this.emit({ t: 'joint', name: 'The Hang', id, to: t.id, text: `The Hang: ${u.name} hangs on the rim of ${low(t)}'s shield and drags it down.` });
      for (const v of mates) { if (t.down || this.over) break; v.reactionUsed = true; const atk = this.mainAttack(v); this.attack(v, t, atk, { extraAdv: 'the shield is down (the Hang)', extraDice: v.id === 'edda' ? [2, 6, 0] : null }); } return true; }
    // what the bestiary says drives a kind off (its counter), as actions on the field. New: the reach of each, and what
    // each does in the open rules' terms (the lime as the Blinded condition; the light as being held off, its turns lost)
    if (kind === 'lime') { if (!t || !(t.fears || []).includes('lime') || !this.field.lime || this.field.lime() <= 0 || this.dist(u, t) > 4.55) return false; u.actionUsed = true; this.field.useLime(); u.limeEyes = true;
      this.emit({ t: 'lime', id, to: t.id, left: this.field.lime(), text: `${u.name} splits a sack of lime across ${low(t)}. The lime takes ${u.name} in the eyes too: the next blow is at disadvantage.` });
      if (t.limeHolds) { t.limed = true; t.blinded = 3; this.open(t, u, 'blinded'); /* counted down at the start of each of its turns: blind through two of them */ this.emit({ t: 'say', id: t.id, text: `Lime in its face. It reels back, coughing and blind (Blinded, two of its turns), and gathers itself to come again.` }); }
      else this.flee(t, 'Blinded, it backs off coughing, rubbing its muzzle on the paving, and goes home.');
      this.check(); return true; }
    if (kind === 'light') { if (!t || !u.lamp || this.extra.lampGone || !(t.fears || []).includes('light') || this.dist(u, t) > 6.05) return false; u.actionUsed = true; t.heldOff = 2;
      this.emit({ t: 'say', id, text: `${u.name} holds the lamp toward ${low(t)}. It cries out and gives ground: it will not come at a flame (two of its turns).` }); return true; }
    if (kind === 'oil') { if (!t || !u.lamp || !this.extra.oil || this.extra.lampGone || !t.limed || this.dist(u, t) > 3.05) return false; u.actionUsed = true; this.extra.lampGone = true;
      this.emit({ t: 'lamp_gone', id, text: `${u.name} breaks the lamp over it and strikes fire.` }); this.flee(t, 'It cries out, burning, and goes up into the roof.'); this.check(); return true; }
    return false;
  }
  // the chill (the lore): a working is paid in hit dice; with none left, a level of exhaustion
  chill(u, what) { if ((u.hd || 0) > 0) { u.hd--; this.emit({ t: 'say', id: u.id, text: `${what} chills ${u.name}: one hit die spent (${u.hd} of ${u.hdMax} left).` }); } else { u.exhaustion = (u.exhaustion || 0) + 1; this.emit({ t: 'say', id: u.id, text: `${what} chills ${u.name}, who has no hit dice left: a level of exhaustion (${u.exhaustion}).` }); } }
  workDC(u) { return 8 + (u.prof || 2) + mod(u.chaScore); }
  // the workings in a fight (data/rules/workings.json, data/things/crafts.json): spoken, so heard; paid in warmth
  work(id, name, targetId) {
    const u = this.unit(id); if (!u || u !== this.current() || this.over || !(u.workings || []).includes(name)) return false; const t = targetId ? this.unit(targetId) : null;
    const heard = { 'The hush': 6, 'The steady hand': 1.5, 'The footing': 3, Staunch: 6, 'The ward': 7.5, 'Cold light': 3 }[name] || 3;
    if (name === 'The steady hand' || name === 'The footing') { if (u.bonusUsed) return false;
      if (name === 'The steady hand') { if (!t || t.side !== u.side || t === u || this.dist(u, t) > REACH + 0.05) return false; t.steady = true; }
      else { u.footing = true; }
      u.bonusUsed = true; this.emit({ t: 'work', id, name, to: t && t.id, text: name === 'The footing' ? `${u.name} speaks the footing to the ground (a bonus action): not knocked down or moved until the next turn. Heard at ${heard} m.` : `${u.name} speaks the steady hand into ${t.name}'s ear (a bonus action): 1d4 on the next attack. Heard at ${heard} m.` }); this.chill(u, name); return true; }
    if (u.actionUsed) return false;
    if (name === 'Staunch') { if (!t || !t.dying || this.dist(u, t) > REACH + 0.05) return false; u.actionUsed = true; t.dying = false; t.stable = true; u.noDash = true; this.emit({ t: 'work', id, name, to: t.id, text: `${u.name} speaks Staunch over ${t.name}: the bleeding stops, and ${t.name} is stable. Heard at ${heard} m. ${u.name} cannot Dash again before a long rest.` }); this.chill(u, name); return true; }
    if (name === 'The hush') { if (!t || t.side === u.side || !t.beast || this.dist(u, t) > 6.05) return false; u.actionUsed = true;
      const dh = this.height(u) - this.height(t), md = dh >= HIGH ? 'dis' : dh <= -HIGH ? 'adv' : 'plain', r1 = this.d(20), r2 = md === 'plain' ? null : this.d(20), r = md === 'dis' ? Math.min(r1, r2) : md === 'adv' ? Math.max(r1, r2) : r1, sv = t.wisSave != null ? t.wisSave : mod(t.wisScore), dc = this.workDC(u), ok = r + sv >= dc;
      if (!ok) { t.frightOf = u.id; t.frightLeft = 1; }
      this.emit({ t: 'work', id, name, to: t.id, text: `${u.name} says the hush at ${t.name}: its Wisdom save d20 ${r2 == null ? r : `${r1} and ${r2}, ${md === 'dis' ? 'the worse' : 'the better'} ${r}`} ${sv >= 0 ? '+' : '−'} ${Math.abs(sv)} = ${r + sv} against ${dc}${md === 'dis' ? ' (from higher ground)' : md === 'adv' ? ' (from lower ground)' : ''}: ${ok ? 'it shakes it off' : `it is frightened of ${u.name} until the end of its next turn`}. Heard at ${heard} m.` }); this.chill(u, name); return true; }
    if (name === 'The ward') { const door = this.field.doorAt && this.field.doorAt(u.x, u.z); if (!door || !(this.field.salt && this.field.salt() > 0)) return false; u.actionUsed = true; this.field.useSalt && this.field.useSalt(); (this.wards = this.wards || []).push({ a: door.a, b: door.b, left: 20 });
      this.emit({ t: 'work', id, name, text: `${u.name} speaks the ward over a line of salt across the doorway: for twenty rounds no beast crosses it. People can. Heard at ${heard} m.` }); this.chill(u, name); return true; }
    if (name === 'Cold light') { if (u.holding) return false; u.actionUsed = true; u.holding = 'Cold light'; if (u.shield) { u.ac -= u.shield; u.shieldDown = true; }
      this.emit({ t: 'work', id, name, text: `${u.name} raises cold light in the left hand: dim blue light for 6 m, and no shield while it is held. Heard at ${heard} m.` }); this.chill(u, name); return true; }
    return false; }
  letGo(id) { const u = this.unit(id); if (!u || !u.holding) return false; this.emit({ t: 'say', id, text: `${u.name} lets the ${u.holding.toLowerCase()} go.` }); u.holding = null; if (u.shieldDown) { u.ac += u.shield; u.shieldDown = false; } return true; }
  // does a step from a to b cross a ward's line? (two segments crossing)
  crossesWard(ax, az, bx, bz) { for (const w of this.wards || []) { if (w.left <= 0) continue; const [cx, cz] = w.a, [dx, dz] = w.b, d = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(d) < 1e-9) continue; const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / d, s2 = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / d; if (t >= 0 && t <= 1 && s2 >= 0 && s2 <= 1) return true; } return false; }
  // what a follow-up gives (the tree's chain skills, O49, new): Close in behind +1d4 to a blow in reach; Loose on the turn +1d4 to a
  // ranged or thrown one; Each blow on the last, advantage. Once a turn, and only on a foe a companion opened.
  followUp(a, t, atk) { const C = a.chain || [], ranged = atk.kind !== 'melee', what = [], r = {};
    if ((C.includes('close') && !ranged) || (C.includes('range') && ranged)) { r.dice = [1, 4, 0]; what.push('1d4 more'); }
    if (C.includes('ring')) { r.adv = `following up ${this.unit(t.opened.by).name}'s opening`; what.push('advantage'); }
    if (!what.length) return null; r.what = what.join(' and '); return r; }
  open(t, u, how) { if (!t || t.down || u.side !== 'party') return; t.opened = { by: u.id, how }; this.emit({ t: 'opened', id: t.id, by: u.id, how }); }
  spendShot(u, atk) { const k = atk.ammo.kind; u.ammo = u.ammo || {}; u.ammo[k] = Math.max(0, (u.ammo[k] || 0) - 1); u.spent = u.spent || {}; u.spent[k] = (u.spent[k] || 0) + 1; }
  // a weapon thrown lies where it fell until the fight is over (new: it is picked up after)
  throwAway(u, atk) { u.attacks = (u.attacks || []).filter((a) => a.thing !== atk.thing); u.thrown = (u.thrown || []).concat([atk.thing]); this.emit({ t: 'say', id: u.id, text: `${atk.name.split(',')[0]} lies out there now; it is picked up when the fight is over.` }); }
  // the weight of a blow (O46, gear.json "push", new): a heavy swung weapon's hit throws the struck one back 1.5 m on a failed Strength save
  push(a, t, atk) { if (!atk.swung || t.hp <= 0 || t.down || /Huge|Gargantuan/.test(t.size || '')) return; const dc = 8 + (a.prof || 2) + mod(a.strScore), r = this.d(20), m = mod(t.strScore), ok = r + m >= dc;
    const L = this.dist(a, t) || 1, dx = (t.x - a.x) / L, dz = (t.z - a.z) / L, nx = t.x + dx * 1.5, nz = t.z + dz * 1.5;
    let clear = !ok; for (let i = 1; clear && i <= 3; i++) if (!this.field.canStand(t.x + dx * 0.5 * i, t.z + dz * 0.5 * i)) clear = false;
    if (clear && this.units.some((v) => v !== t && !v.down && Math.hypot(v.x - nx, v.z - nz) < 0.7)) clear = false;
    this.emit({ t: 'roll', kind: 'save', from: t.id, text: `${t.name} against the weight of ${low(atk).replace(/ \(.*\)/, '')}: Strength save d20 ${r} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} = ${r + m} against ${dc}: ${ok ? 'it holds its ground' : clear ? 'thrown back 1.5 m' : 'it reels, but there is no room behind it'}.` });
    if (clear) { const fx = t.x, fz = t.z; t.x = nx; t.z = nz; this.open(t, a, 'thrown back'); this.emit({ t: 'push', id: t.id, from: a.id, at: [fx, fz], to: [nx, nz] }); } }
  canHit(u, t, atk) { if (!t || t.down) return false; if (this.extra.pipe && (atk.swung || (atk.swung == null && atk.heavy))) return false; if (atk.ammo && !this.hasShot(u, atk)) return false; const d = this.dist(u, t); return atk.kind === 'melee' ? d <= (atk.reach || REACH) + 0.05 : d <= (atk.range ? atk.range[1] : 18); }
  endTurn(id) { const u = this.unit(id); if (!u || u !== this.current()) return false; if (u.frightOf) { u.frightLeft--; if (u.frightLeft < 0 || u.frightLeft === 0) { u.frightOf = null; } } u.footing = u.footingKeep ? u.footing : u.footing; if (u.givingGround) u.givingGround = false; this.emit({ t: 'end-turn', id }); if (this.safeNow(u)) return true;
    if (this.group && this.group.includes(id)) { this.group = this.group.filter((g) => g !== id && !this.unit(g).down && !this.unit(g).dying); if (this.group.length) { this.turnIx = this.order.indexOf(this.group[0]); this.emit({ t: 'turn', id: this.group[0], side: 'party', round: this.round + 1, shared: true }); return true; } this.group = null; this.turnIx = this.groupEnd; }
    this.next(); return true; }
  // W1 (new): the fire's light. When a turn of the company ends with every one of them standing inside it, the pack holds off
  safeNow(u) { const S = this.extra.safe; if (!S || u.side !== 'party' || this.over) return false; const p = this.live('party').filter((q) => !q.thing); if (!p.length || p.some((q) => Math.hypot(q.x - S.x, q.z - S.z) > S.r)) return false;
    for (const e of this.live('enemy')) { e.down = true; e.fled = true; } this.emit({ t: 'say', id: u.id, text: S.text }); this.finish('won'); return true; }
  // the shared turn: act with another of those who share it
  select(id) { if (!this.group || !this.group.includes(id) || this.over) return false; this.turnIx = this.order.indexOf(id); this.emit({ t: 'select', id }); return true; }
  sharing() { return this.group ? this.group.slice() : []; }
  check() {
    if (this.over) return;
    const pe = this.live('enemy'), pp = this.live('party');
    if (!pe.length) this.finish('won'); else if (!pp.length) this.finish('lost');
  }
  finish(result) { this.over = { result, costs: result === 'won' ? this.units.filter((u) => u.side === 'party' && !u.thing && (u.down || u.dying || u.stable || u.hp < u.max / 2)).map((u) => u.name + (u.dead ? ' is dead.' : u.dying || u.stable || u.down ? ' is carried off, unconscious.' : ' carries a wound that stays.')) : [] }; this.emit({ t: 'end', ...this.over }); }
  // the enemies' turns: a mind for each kind of fighter (new). A thing that strikes from afar keeps its distance and
  // looks for higher ground; one that bites or cuts closes on the nearest, or the weakest it can reach this turn.
  ai(u) {
    if (u.heldOff > 0) { u.heldOff--; const l = this.foes(u).find((f) => f.lamp) || this.nearest(u); if (l) { const L = this.dist(u, l) || 1; this.move(u.id, u.x + (u.x - l.x) / L * u.speed * 0.5, u.z + (u.z - l.z) / L * u.speed * 0.5); } this.emit({ t: 'say', id: u.id, text: 'It will not come at the lamp. It sidles away, out of the light.' }); return; }
    if (u.blinded > 0) u.blinded--;      // the lime: its blows are at disadvantage, blows at it with advantage, while it lasts
    // the charge (SRD 5.1 Giant goat: moving at least 20 feet straight at a target and hitting with the ram, 2d4 more, and a DC 13
    // Strength saving throw or knocked prone). The bestiary: a ram charges a walker from above and behind. With a wall or a drop at the
    // company's side it cannot come at their backs and meets the nearest, seen; with neither it takes the farthest from behind, with advantage (new).
    if (u.charge && !u.charged) { u.charged = true; const fs = this.foes(u).sort((a, b) => this.dist(u, a) - this.dist(u, b)), walled = !!this.extra.walled, tgt = walled ? fs[0] : fs[fs.length - 1];
      if (tgt) { const x0 = u.x, z0 = u.z; u.moveLeft += u.speed; const way = this.wayTo(u, tgt, !walled); if (way) for (const [x, z] of way) { this.move(u.id, x, z); if (u.down || this.over) return; }      // it runs (a Dash) at the one it chose, round the others if it must
        const ran = Math.hypot(u.x - x0, u.z - z0); this.emit({ t: 'say', id: u.id, text: walled ? 'It comes at the nearest, head down: the wall at their side leaves it no other way.' : `It comes round, head down, at ${tgt.name} from behind.` });
        if (u.down || this.over) return; if (this.dist(u, tgt) > this.reachOf(u) + 0.05) { /* the way was not straight: it closes as any beast does, with what run it has left */ } else { const full = ran >= 6 || !!u.runUp, hit = this.attack(u, tgt, { ...this.mainAttack(u), name: full ? 'The charge' : this.mainAttack(u).name }, { extraDice: full ? [2, 4, 0] : null, extraAdv: walled ? null : 'from behind, unseen' });
          if (full && hit && !tgt.down && !tgt.dying) { const r = this.d(20), m = mod(tgt.strScore), sv = r + m; if (tgt.footing) this.emit({ t: 'say', id: tgt.id, text: `${tgt.name}'s footing holds: the ground keeps her.` }); else { if (sv < 13) tgt.prone = true; this.emit({ t: 'roll', kind: 'save', from: tgt.id, text: `${tgt.name}: Strength saving throw d20 ${r} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} = ${sv} against 13: ${sv < 13 ? 'knocked flat, prone' : 'keeps the feet'}.` }); } } return; } } }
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
    if (u.goesFor) { const g = this.unit(u.goesFor); if (g && !g.down && !g.dying) t = g; }      /* W14: the dog that comes in low goes for the frame, not the company (new) */
    if (this.dist(u, t) > this.reachOf(u)) { const L = this.dist(u, t), want = Math.max(0, L - this.reachOf(u) + 0.2); this.move(u.id, u.x + (t.x - u.x) / L * want, u.z + (t.z - u.z) / L * want);
      if (this.dist(u, t) > this.reachOf(u) + 0.05 && u.moveLeft > 0.5) for (let k = 1; k <= 6; k++) { const a = Math.atan2(t.z - u.z, t.x - u.x) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, s = Math.min(u.moveLeft, L); if (this.move(u.id, u.x + Math.cos(a) * s, u.z + Math.sin(a) * s)) break; } }
    if (u.down || this.over) return;
    t = this.foes(u).filter((f) => this.dist(u, f) <= this.reachOf(u) + 0.05).sort((a, b) => (b.id === u.goesFor) - (a.id === u.goesFor) || a.hp - b.hp)[0]; if (!t) return;
    for (const a of (u.multi || [atk])) { if (t.down || this.over) break; this.attack(u, t, a); }
  }
  nearest(u) { return this.foes(u).sort((a, b) => this.dist(u, a) - this.dist(u, b))[0]; }
}
// a stone thrown: the open rules' improvised weapon, 1d4, range 20/60 feet; no proficiency
export const STONE = (u) => { const b = u.stone || { atk: 0, dmg: 0 }; return { id: 'stone', name: 'A thrown stone', kind: 'thrown', atk: mod(u.strScore) + b.atk, dmg: [1, 4, mod(u.strScore) + b.dmg], range: b.range || [20 * M_PER_FT, 60 * M_PER_FT], type: 'bludgeoning' }; };      // the tree's A stone in the hand (new) betters it
export const abilityMod = mod;
