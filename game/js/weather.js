// The weather of the fen: six weathers that follow one another by the old rhyme, each with the lore's own numbers
// for sight, hearing, footing, torch and spores. Data: data/weather/fen.json. What is new there is marked new.
export async function loadWeather() { for (const p of ['../data/weather/fen.json', 'data/weather/fen.json']) { try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }
const NUM = ['sight', 'hearing', 'torch', 'fire', 'footing', 'spores'];
export class WeatherOld {
  constructor(data, rng, start) { this.d = data; this.rng = rng; this.id = start && data.weathers[start] ? start : 'ashfall'; this.from = this.id; this.k = 1; this.left = this.len(); this.cued = false; this.on = { change: () => {}, cue: () => {} }; }
  len() { const s = this.d.spell_seconds; return s.min + this.rng() * (s.max - s.min); }
  nextId() { const o = this.d.order, i = o.indexOf(this.id), skip = this.rng() < this.d.out_of_order.chance ? 2 : 1; return o[(i + skip) % o.length]; }
  set(id) { if (!this.d.weathers[id] || id === this.id) return; this.from = this.id; this.id = id; this.k = 0; this.left = this.len(); this.cued = false; this.coming = null; this.on.change(this.d.weathers[id], id); }
  tick(dt) { this.left -= dt; if (this.k < 1) this.k = Math.min(1, this.k + dt / this.d.spell_seconds.blend);
    if (!this.cued && this.left < this.d.spell_seconds.cue_before) { this.cued = true; this.coming = this.nextId(); this.on.cue(this.d.weathers[this.coming], this.coming); }
    if (this.left <= 0) this.set(this.coming || this.nextId()); }
  // the numbers now, blended from the last weather into this one
  now() { const a = this.d.weathers[this.from], b = this.d.weathers[this.id], o = { id: this.id, name: b.name, k: this.k }; for (const n of NUM) o[n] = a[n] + (b[n] - a[n]) * this.k; return o; }
  // how much of a named weather is in the air, 0 to 1, for drawing
  share(id) { return (this.id === id ? this.k : 0) + (this.from === id && this.id !== id ? 1 - this.k : 0); }
  get quiet() { return this.id === 'calm' && this.k > 0.5; }       // nobody speaks: everything is heard
  get deaf() { return this.id === 'squall' && this.k > 0.5; }      // nobody is heard
  get blind() { return this.id === 'miasma' && this.k > 0.5; }     // the rear rank cannot see the file
}

// O56 (sitting 129): the weather by the lore, not a wheel. data/weather/system.json gives what may follow what (the rhyme likeliest,
// any weather possible but itself), how long a spell holds (quick, a while, long, or days, each weather its own odds), the country's
// and the season's leanings, a cue before each change, and the story's weather at its beats. Time is the game's: the clock runs an
// hour a minute while walking, so a spell of days is an hour of play or more. A weather given in the address (?wx=) holds, for stills
// and the checks. New and unruled: every weight and length.
export async function loadWeatherSystem() { for (const p of ['../data/weather/system.json', 'data/weather/system.json']) { try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }
export class Weather {
  constructor(data, sys, rng, start, o = {}) { this.d = data; this.s = sys; this.rng = rng; this.country = o.country || 'fen'; this.season = o.season || 'winter'; this.rate = o.rate || 1 / 60;
    this.on = { change: () => {}, cue: () => {}, settled: () => {} }; this.pinned = !!(start && data.weathers[start]);
    const sv = !this.pinned && o.saved && data.weathers[o.saved.id] ? o.saved : null;
    this.id = this.pinned ? start : sv ? sv.id : this.pick('ashfall', true); this.from = this.id; this.k = 1; this.left = sv && sv.left > 0 ? sv.left : this.len(this.id); this.coming = null; this.cued = false; this.pre = 0; this.settled = true; this.log = [{ id: this.id, h: +this.left.toFixed(2) }]; }
  weights(id) { const f = this.s.follows[id] || {}, c = this.s.countries[this.country] || {}, se = this.s.seasons[this.season] || {}, out = {}; for (const w in f) out[w] = f[w] * (c[w] || 1) * (se[w] || 1); return out; }
  pick(from, any) { const W = any ? Object.fromEntries(Object.keys(this.d.weathers).map((w) => [w, ((this.s.countries[this.country] || {})[w] || 1) * ((this.s.seasons[this.season] || {})[w] || 1) * (w === 'ashfall' ? 3 : 1)])) : this.weights(from);
    let t = 0; for (const w in W) t += W[w]; let r = this.rng() * t; for (const w in W) { r -= W[w]; if (r <= 0) return w; } return Object.keys(W)[0]; }
  len(id, hold) { if (hold) return hold[0] + this.rng() * (hold[1] - hold[0]); const o = this.s.spells[id], K = this.s.kinds; let t = 0; for (const k in o) t += o[k]; let r = this.rng() * t, kind = 'while'; for (const k in o) { r -= o[k]; if (r <= 0) { kind = k; break; } }
    this.kind = kind; return K[kind][0] + this.rng() * (K[kind][1] - K[kind][0]); }
  // a beat's own weather, or a staged chapter's: it takes hold now and holds for the story's while
  set(id, hold) { if (!this.d.weathers[id]) return; if (id === this.id) { if (!this.pinned) this.left = Math.max(this.left, this.len(id, hold)); return; }
    this.from = this.id; this.id = id; this.k = 0; this.pre = 0; this.coming = null; this.cued = false; this.settled = false; if (!this.pinned) this.left = this.len(id, hold || [1.5, 4]); this.log.push({ id, h: +(this.left || 0).toFixed(2), set: true }); this.on.change(this.d.weathers[id], id); }
  story(beat) { const st = (this.s.story || []).find((q) => q.beat === beat); if (st) this.set(st.weather, st.hold); return !!st; }
  tick(dt) { const h = dt * this.rate, B = this.s.blend_hours, C = this.s.cue_hours;
    if (this.k < 1) { this.k = Math.min(1, this.k + h / B); if (this.k > 0.6 && !this.settled) { this.settled = true; this.on.settled(this.d.weathers[this.id], this.id); } }
    if (this.pinned) return; this.left -= h;
    if (!this.cued && this.left < C) { this.cued = true; this.coming = this.pick(this.id); this.on.cue(this.s.cues[this.coming] || this.d.weathers[this.coming], this.coming); }
    if (this.cued) this.pre = Math.min(0.25, 0.25 * (1 - Math.max(0, this.left) / C));      /* the coming weather shows a little before it comes: the visual cue */
    if (this.left <= 0) { const c = this.coming || this.pick(this.id); this.from = this.id; this.id = c; this.k = 0; this.pre = 0; this.coming = null; this.cued = false; this.settled = false; this.left = this.len(c); this.log.push({ id: c, h: +this.left.toFixed(2), kind: this.kind }); if (this.log.length > 40) this.log.shift(); this.on.change(this.d.weathers[c], c); } }
  now() { const a = this.d.weathers[this.from], b = this.d.weathers[this.id], o = { id: this.id, name: b.name, k: this.k }; for (const n of NUM) o[n] = a[n] + (b[n] - a[n]) * this.k; return o; }
  share(id) { const base = (this.id === id ? this.k : 0) + (this.from === id && this.id !== id ? 1 - this.k : 0); if (!this.pre || !this.coming) return base; return id === this.coming ? this.pre : base * (1 - this.pre); }
  save() { return { id: this.id, left: +this.left.toFixed(3), at: Date.now() }; }
  get quiet() { return this.id === 'calm' && this.k > 0.5; }
  get deaf() { return this.id === 'squall' && this.k > 0.5; }
  get blind() { return this.id === 'miasma' && this.k > 0.5; }
}
