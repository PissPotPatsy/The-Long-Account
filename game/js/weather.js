// The weather of the fen: six weathers that follow one another by the old rhyme, each with the lore's own numbers
// for sight, hearing, footing, torch and spores. Data: data/weather/fen.json. What is new there is marked new.
export async function loadWeather() { for (const p of ['../data/weather/fen.json', 'data/weather/fen.json']) { try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) { /* next */ } } return null; }
const NUM = ['sight', 'hearing', 'torch', 'fire', 'footing', 'spores'];
export class Weather {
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
