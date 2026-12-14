// Levels: what a fight is worth, who has grown, and what the way teaches at the new level. SRD 5.1 tables in
// data/rules/levels.json; the ways' gains in data/rules/walks.json. Kept between visits in the browser where it can be.
const KEY = 'long-account-levels-1';
export async function loadLevels() { const get = async (f) => { for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + f); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }; const [L, W] = await Promise.all([get('rules/levels.json'), get('rules/walks.json')]); return L && W ? new Levels(L, W.ways) : null; }
export class Levels {
  constructor(L, ways) { this.L = L; this.ways = ways; this.who = {}; for (const [id, p] of Object.entries(L.party)) this.who[id] = { way: p.way, con: p.con, base: p.level, level: p.level, xp: L.xp_for_level[p.level - 1] };
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) for (const id in s) if (this.who[id]) { this.who[id].xp = s[id]; this.who[id].level = this.levelFor(s[id]); } } catch (e) { /* no store: this visit only */ } }
  levelFor(xp) { let l = 1; while (l < 20 && xp >= this.L.xp_for_level[l]) l++; return l; }
  toNext(id) { const w = this.who[id]; return w.level >= 20 ? 0 : this.L.xp_for_level[w.level] - w.xp; }
  worth(challenges) { return challenges.reduce((s, c) => s + (this.L.xp_by_challenge[String(c)] || 0), 0); }
  hpPer(id) { const w = this.who[id], die = this.ways[w.way].hit_die; return ({ d6: 4, d8: 5, d10: 6, d12: 7 })[die] + w.con; }
  // what a level above the slice's own has added to the numbers a fight uses
  grown(id) { const w = this.who[id], P = this.L.proficiency; return { hp: (w.level - w.base) * this.hpPer(id), atk: P[w.level - 1] - P[w.base - 1], level: w.level }; }
  // the named gains each has earned by their level (data/rules/levels.json each_their_own)
  gains(id) { const w = this.who[id], own = ((this.L.each_their_own || {})[id] || {}).own || {}; return Object.entries(own).filter(([lv]) => w.level >= +lv).map(([, g]) => g.name); }
  award(total, ids) { const each = Math.floor(total / ids.length), ups = []; for (const id of ids) { const w = this.who[id]; if (!w) continue; w.xp += each; const nl = this.levelFor(w.xp); while (w.level < nl) { w.level++; ups.push({ id, level: w.level, hp: this.hpPer(id), learns: (this.ways[w.way].levels[String(w.level)] || []), own: ((this.L.each_their_own[id] || {}).own || {})[String(w.level)] || null, way: this.ways[w.way].name }); } }
    try { const s = {}; for (const id in this.who) s[id] = this.who[id].xp; localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* no store */ } return { total, each, ups }; }
  forget() { try { localStorage.removeItem(KEY); } catch (e) { /* none */ } for (const id in this.who) { const w = this.who[id]; w.level = w.base; w.xp = this.L.xp_for_level[w.base - 1]; } }
}
