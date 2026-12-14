// The party talks: banter on the road, call-outs in a fight. Lines are in data/talk/party.json (new, except the
// lore's and the novel's own, which are marked). Words appear over the speaker. There is no sound yet.
const paths = ['../data/talk/party.json', 'data/talk/party.json'];
export async function loadTalk() { for (const p of paths) { try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }
export class Talk {
  // ctx: { lines, layer (an element), project(id) -> {x, y} in page pixels or null, rng }
  constructor(ctx) { this.c = ctx; this.q = []; this.live = []; this.t = 0; this.next = 9; this.used = new Set(); this.last = {}; this.log = []; }
  bubble(who, text, hold = 3.4) { const el = document.createElement('div'); el.className = 'say-b'; el.textContent = text; this.c.layer.append(el); this.live.push({ who, el, until: this.t + hold }); this.log.push(who + ': ' + text); if (this.log.length > 60) this.log.shift(); }
  speak(lines, gap = 2.6) { let at = this.t; for (const l of lines) { this.q.push({ at, who: l.who, say: l.say }); at += gap; } }
  here(id, say) { if (this.c.present && !this.c.present(id)) return false; if (say && this.c.present && this.c.names) for (const [k, n] of Object.entries(this.c.names)) if (!this.c.present(k) && [].concat(n).some((w) => say.includes(w))) return false; return true; }      // nobody speaks who is not there, and nobody speaks to them
  pick(list, tag) { const pool = list.map((x, i) => [x, i]).filter(([x]) => { const tg = Array.isArray(x) ? x[0].tag : x.tag; return (!tg || tg === tag) && (Array.isArray(x) ? x : [x]).every((l) => this.here(l.who, l.say)); }); if (!pool.length) return null; const fresh = pool.filter(([, i]) => !this.used.has(list === this.c.lines.walk ? 'w' + i : null)); const from = fresh.length ? fresh : pool; const [x, i] = from[Math.floor(this.c.rng() * from.length)]; if (list === this.c.lines.walk) { this.used.add('w' + i); if (this.used.size >= list.length) this.used.clear(); } return x; }
  // banter on the road: one exchange now and then while the party is moving, fitted to where it is
  walk(dt, moving, tag) { if (!moving) return; this.next -= dt; if (this.next > 0 || this.q.length || this.live.length) return; const ex = this.pick(this.c.lines.walk, tag) || this.pick(this.c.lines.walk); if (ex) this.speak(ex); this.next = 22 + this.c.rng() * 16; }
  // a call-out in a fight: at most one voice at a time for each kind of thing, so the line means something
  call(kind, opts = {}) { const list = this.c.lines.fight[kind]; if (!list) return false; if (this.last[kind] != null && this.t - this.last[kind] < (opts.every || 5)) return false; let pool = list.filter((l) => this.here(l.who, l.say) && (!opts.who || l.who === opts.who) && (!opts.not || l.who !== opts.not) && (!l.tag || l.tag === opts.tag)); if (!pool.length) pool = list.filter((l) => this.here(l.who, l.say) && (!opts.not || l.who !== opts.not) && (!l.tag || l.tag === opts.tag)); if (!pool.length) return false; const l = pool[Math.floor(this.c.rng() * pool.length)]; this.last[kind] = this.t; this.bubble(l.who, l.say, 2.8); return l; }
  frame(dt) { this.t += dt; while (this.q.length && this.q[0].at <= this.t) { const l = this.q.shift(); this.bubble(l.who, l.say); }
    for (let i = this.live.length - 1; i >= 0; i--) { const b = this.live[i]; if (this.t > b.until) { b.el.remove(); this.live.splice(i, 1); continue; } const p = this.c.project(b.who); if (!p) { b.el.hidden = true; continue; } b.el.hidden = false; b.el.style.left = p.x + 'px'; b.el.style.top = (p.y - 6 - 22 * this.live.filter((o, k) => o.who === b.who && k > i).length) + 'px'; b.el.style.opacity = String(Math.min(1, (b.until - this.t) * 2.5)); } }
}
export const TALK_CSS = '.say-b{position:fixed;transform:translate(-50%,-100%);max-width:280px;padding:3px 9px 4px;background:#d9d2bfee;color:#15161b;font:15px/1.25 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;border-left:3px solid #a8402c;box-shadow:0 3px 12px #000a;pointer-events:none;z-index:5}';
// what the party shouts in a fight: each call-out hangs on something that has just happened in the rules (shared by
// the Causeway scene and the country)
export function voiceFor(talk, fight, e) {
  if (!talk || !fight) return; const u = (id) => fight.unit(id), hero = (id) => u(id) && u(id).side === 'party';
  if (e.t === 'callout') talk.call(e.seen ? 'flank_seen' : 'flank_unseen', e.seen ? { who: e.id, every: 0 } : { every: 0 });
  else if (e.t === 'flank' && e.step === 2) talk.call('flank_arrives', { every: 0 });
  else if (e.t === 'wind') talk.call('wind', { who: e.id });
  else if (e.t === 'joint') talk.call('joint', { every: 0 });
  else if (e.t === 'form') talk.call('form', { every: 0 });
  else if (e.t === 'cough') talk.call('cough', { every: 12 });
  else if (e.t === 'stake') talk.call('stake', { who: 'edda', every: 0 });
  else if (e.t === 'say' && /shield|board/i.test(e.text || '') && hero(e.id)) talk.call('guard', { who: 'rafe' });
  else if (e.t === 'say' && /reads|counts|will do next/i.test(e.text || '')) talk.call('count', { who: 'rafe' });
  else if (e.t === 'down') { if (hero(e.id)) talk.call('ally_down', { not: e.id, every: 0 }); else talk.call('enemy_down', { every: 3 }); }
  else if (e.t === 'attack') { const a = u(e.from), b = u(e.to);
    if (a && a.side === 'party') { if (e.act === 'count' || /count/i.test(e.name || '')) talk.call('count', { who: 'rafe' }); else if (/hook/i.test(e.name || '') && e.hit) talk.call('hook', { who: 'merrick' }); else if (/swing/i.test(e.name || '') && e.hit) talk.call('swing_hit', { every: 4 }); else if (!e.hit) talk.call('miss', { who: e.from, every: 9 }); }
    else if (b && b.side === 'party' && e.hit && !b.down) talk.call(b.hp < b.max / 2 ? 'badly_hurt' : 'hit_taken', { who: e.to, every: 6 }); }
  else if (e.t === 'end' && e.result === 'won') talk.call('won', { every: 0 });
}
