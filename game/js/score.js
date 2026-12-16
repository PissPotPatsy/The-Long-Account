// The score (sitting 121). Music made in code with the Web Audio API: a reed, bowed strings, plucked strings, a low drone,
// a skin drum, and a struck-metal colour used sparingly (the Bell Road's bells are not rung, so no bell is heard in the music).
// It is generative: short phrases built from each country's own cell, varied, with long rests between them, so it never loops.
// Nothing is copied: no tune, motif or chord move is taken from any game, film or song (O22). Every cell, mode choice, tempo
// and colour here is new and the owner's to rule. One thing is kept out on purpose: the whistler's "two notes" (novel,
// chapters 1, 9, 10) are a sign in the story that stays open, so the music never whistles two notes.
//
//   the fen (Z3)            D, aeolian; a reed over a low drone and bowed strings; slow, wet, close
//   the Bell Road (Z2)      A, dorian; plucked strings at a walking pace over bowed fifths; the bells silent
//   the highland edge (Z1)  E, aeolian, high and open; bowed harmonics, sparse plucks, now and then struck metal
// Night slows and darkens each; the weathers turn it (thin in ashfall, low and close in the miasma, high and sparse in the
// frost, driven in the red wind, almost nothing in the Calm, when everything is heard). A fight adds a drum and a low
// ostinato that rise with the threat, and fall away after. Each staged chapter has its own colour; a chapter's end has a close.

export const NOMUSIC = typeof location !== 'undefined' && /[?&](nomusic|nosound)\b/.test(location.search);
const MODES = { aeolian: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10] };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// the countries. cell: a short new figure in scale degrees (0 = the root) and beats; chords: degrees the drone moves among
export const THEMES = {
  fen: { root: 50, mode: 'aeolian', bpm: 50, lead: 'reed', pad: 'bowed', reg: 12, cell: [[4, 1.5], [3, 0.5], [2, 1], [0, 2], [-2, 1], [0, 3]], chords: [0, 5, 3, 0, 6, 4], rest: [5, 11], level: 1 },
  bell: { root: 45, mode: 'dorian', bpm: 66, lead: 'pluck', pad: 'bowed', reg: 12, cell: [[0, 1], [2, 1], [4, 0.5], [5, 0.5], [4, 1], [2, 1], [3, 2]], chords: [0, 4, 3, 0, 6, 3], rest: [4, 9], level: 0.95 },
  high: { root: 52, mode: 'aeolian', bpm: 56, lead: 'harm', pad: 'bowed', reg: 24, cell: [[4, 2], [7, 1], [6, 1], [4, 3], [1, 1], [2, 3]], chords: [0, 3, 0, 5, 4, 0], rest: [7, 15], level: 0.85, metal: 0.25 },
};
// the staged chapters' colours (new): mode, tempo, how sparse, a pulse or not, and which country's cell they turn
export const BEATS = {
  W0: { theme: 'fen', mode: 'phrygian', bpm: 84, pulse: 0.7, rest: [2, 4], dens: 0.9 },      // the Squall: the tower falling
  W1: { theme: 'fen', bpm: 46, pulse: 0.35, rest: [6, 10], dens: 0.5, low: true },            // the Outside Fire: paced to the fire
  W2: { theme: 'fen', mode: 'phrygian', bpm: 58, rest: [6, 12], dens: 0.5 },                 // the passage: waiting for a turned back
  W3: { theme: 'fen', mode: 'phrygian', bpm: 78, pulse: 0.6, rest: [2, 5], dens: 0.8 },      // the drain
  W10: { theme: 'bell', silent: true },                                                       // Lime: the troll hunts by sound; the music holds its breath
  W11: { theme: 'bell', bpm: 40, rest: [5, 9], dens: 0.8, grief: true },                     // the Last Gardens: the boy dies
  W12: { theme: 'bell', mode: 'phrygian', bpm: 60, rest: [5, 9], dens: 0.5, low: true },     // the culvert: tight and low
  W13: { theme: 'bell', mode: 'phrygian', bpm: 52, rest: [7, 13], dens: 0.4, high: true },   // the Kin's wires at night
  W14: { theme: 'bell', bpm: 64, pulse: 0.3, rest: [4, 8], dens: 0.7 },                      // the approved load: an escort's walk
  W15: { theme: 'bell', mode: 'phrygian', bpm: 44, rest: [8, 14], dens: 0.35, high: true, cluster: true },      // the third arch: the thing in the roof
  W16: { theme: 'bell', silent: true },                                                       // the Fold: the den goes quiet; so does the music
  W22: { theme: 'bell', bpm: 56, pulse: 0.25, rest: [8, 14], dens: 0.35, fading: true },     // the north road goes quiet
  W23: { theme: 'high', bpm: 80, pulse: 0.6, rest: [2, 5], dens: 0.8 },                      // the Bent Span's falling bank
};
let seed = 31337; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;      // its own stream
const R = (a, b) => a + (b - a) * rnd();
function env(ctx, t, a, hold, d, peak) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d); return g; }
function osc(ctx, t, end, type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(t); o.stop(end + 0.05); return o; }
function lp(ctx, f, q = 0.7) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; return b; }
let NZ = new WeakMap(); function noiseBuf(ctx) { let b = NZ.get(ctx); if (b) return b; b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = b.getChannelData(0); let s = 99991; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } NZ.set(ctx, b); return b; }

// ---- the instruments
// a reed pipe: a soft triangle and a breath of noise at its pitch, with a slow vibrato that comes in late
function reed(ctx, out, t, f, dur, v, bright) { const end = t + dur + 0.6, o = osc(ctx, t, end, 'triangle', f), o2 = osc(ctx, t, end, 'sawtooth', f * 1.002), m = ctx.createGain(), mg = ctx.createGain(), vib = osc(ctx, t, end, 'sine', 4.6), vg = ctx.createGain();
  vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(dur, 0.9)); vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); mg.gain.value = 0.18;
  const n = ctx.createBufferSource(); n.buffer = noiseBuf(ctx); n.loop = true; n.start(t); n.stop(end); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 6; const ng = ctx.createGain(); ng.gain.value = 0.25;
  o.connect(m); o2.connect(mg); mg.connect(m); n.connect(bp); bp.connect(ng); ng.connect(m); const f1 = lp(ctx, 900 + 1800 * bright), g = env(ctx, t, 0.12, Math.max(0, dur - 0.12), 0.5, v * 0.22); m.connect(f1); f1.connect(g); g.connect(out); }
// bowed strings: three detuned saws, slow in and out
function bowed(ctx, out, t, f, dur, v, bright, a = 0.6) { const end = t + dur + 1.6, m = ctx.createGain(); m.gain.value = 0.33; for (const d of [0.997, 1, 1.004]) osc(ctx, t, end, 'sawtooth', f * d).connect(m);
  const f1 = lp(ctx, 500 + 1500 * bright, 0.5), g = env(ctx, t, a, Math.max(0, dur - a), 1.4, v * 0.16); m.connect(f1); f1.connect(g); g.connect(out); }
// plucked: a bright start that darkens fast
function pluck(ctx, out, t, f, dur, v, bright) { const end = t + 1.8, o = osc(ctx, t, end, 'sawtooth', f), o2 = osc(ctx, t, end, 'square', f * 0.5), m = ctx.createGain(), f1 = lp(ctx, 4000 * (0.4 + bright), 1.5);
  o.connect(m); o2.connect(m); f1.frequency.setValueAtTime(3000 * (0.4 + bright), t); f1.frequency.exponentialRampToValueAtTime(260, t + 0.6); const g = env(ctx, t, 0.004, 0.02, 1.4, v * 0.12); m.connect(f1); f1.connect(g); g.connect(out); }
// a high bowed harmonic: two sines a twelfth apart, breathy
function harm(ctx, out, t, f, dur, v) { const end = t + dur + 1.2; for (const [r, a] of [[1, 1], [3, 0.25]]) { const g = env(ctx, t, 0.4, Math.max(0, dur - 0.4), 1.0, v * 0.08 * a); osc(ctx, t, end, 'sine', f * r).connect(g); g.connect(out); } }
// struck metal: inharmonic, short, used sparingly (a hammer on a hewer's wedge, not a bell)
function metal(ctx, out, t, f, v) { for (const [r, a, d] of [[1, 1, 1.6], [2.76, 0.4, 0.9], [5.4, 0.2, 0.5], [8.9, 0.08, 0.3]]) { const g = env(ctx, t, 0.002, 0, d, v * 0.05 * a); osc(ctx, t, t + d, 'sine', f * r).connect(g); g.connect(out); } }
// a skin drum, low and dry
function drum(ctx, out, t, v, f = 62) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.8, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); o.start(t); o.stop(t + 0.6); const g = env(ctx, t, 0.003, 0.02, 0.45, v * 0.5); o.connect(g); g.connect(out);
  const n = ctx.createBufferSource(); n.buffer = noiseBuf(ctx); n.start(t); n.stop(t + 0.1); const f1 = lp(ctx, 900), ng = env(ctx, t, 0.002, 0, 0.06, v * 0.12); n.connect(f1); f1.connect(ng); ng.connect(out); }
const LEADS = { reed, pluck, harm, bowed };

// a long room for the music, made in code
function hall(ctx, secs = 3.2) { const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate); let s = 4242; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; l += ((s / 1073741823.5 - 1) - l) * (0.5 - 0.42 * i / n); d[i] = l * Math.pow(1 - i / n, 3) * (i < 300 ? i / 300 : 1); } } return b; }

export class Score {
  constructor(ctx, out) { this.ctx = ctx; this.out = out; const m = this.main = ctx.createGain(); m.gain.value = 0; const wet = ctx.createConvolver(); wet.buffer = hall(ctx); const wg = ctx.createGain(); wg.gain.value = 0.35; const dry = ctx.createGain(); dry.gain.value = 0.8;
    this.bus = ctx.createGain(); this.bus.connect(dry); this.bus.connect(wet); wet.connect(wg); dry.connect(m); wg.connect(m); m.connect(out);
    this.pulseBus = ctx.createGain(); this.pulseBus.gain.value = 0; this.pulseBus.connect(m);
    this.s = { theme: 'fen', night: false, wx: 'ashfall', indoors: 0, fight: 0, beat: null, title: false }; this.nextPhrase = ctx.currentTime + 1.5; this.nextPulse = ctx.currentTime + 1; this.chord = 0; this.drone = null; this.pk = 0; this.key = ''; this.phraseN = 0; }
  // what is going on now: theme (fen | bell | high), night, the weather's id, indoors (0, 1 a room, 2 the Bank), fight threat (0 to 3), the staged beat's id, the title page
  set(o) { Object.assign(this.s, o); }
  prof() { const s = this.s, B = s.beat && BEATS[s.beat], T = THEMES[(B && B.theme) || s.theme] || THEMES.fen;
    const p = { T, mode: (B && B.mode) || T.mode, bpm: (B && B.bpm) || T.bpm, rest: (B && B.rest) || T.rest, dens: B && B.dens != null ? B.dens : 0.85, reg: 0, bright: 0.6, lead: 1, pad: 1, drone: 1, pulse: (B && B.pulse) || 0, level: T.level, metal: T.metal || 0, silent: !!(B && B.silent), B };
    if (!B && !s.title) { const w = s.wx;
      if (w === 'ashfall') { p.dens *= 0.75; p.pad *= 0.6; }
      else if (w === 'miasma') { p.reg -= 12; p.bright *= 0.45; p.rest = [p.rest[0] * 1.1, p.rest[1] * 1.2]; }
      else if (w === 'sleet') { p.bright *= 0.8; p.pad *= 0.8; }
      else if (w === 'hoarfrost') { p.reg += 12; p.dens *= 0.55; p.pad *= 0.35; p.rest = [p.rest[0] * 1.7, p.rest[1] * 1.9]; p.metal *= 1.5; }
      else if (w === 'squall') { p.pulse = Math.max(p.pulse, 0.45); p.bpm *= 1.25; p.rest = [p.rest[0] * 0.5, p.rest[1] * 0.6]; p.bright *= 1.2; }
      else if (w === 'calm') { p.dens *= 0.22; p.pad = 0; p.drone *= 0.35; p.rest = [p.rest[0] * 2.8, p.rest[1] * 3]; p.level *= 0.6; } }      // the Calm: everything is heard, so the music nearly stops
    if (s.night && !B) { p.bpm *= 0.85; p.bright *= 0.7; p.lead *= 0.75; p.drone *= 1.25; p.rest = [p.rest[0] * 1.3, p.rest[1] * 1.4]; }
    if (B && B.low) p.reg -= 12; if (B && B.high) p.reg += 12;
    if (s.fight > 0 && !(B && B.silent)) { p.pulse = Math.max(p.pulse, 0.45 + 0.18 * s.fight); p.bpm = Math.max(p.bpm, 70 + 12 * s.fight); p.mode = s.fight >= 2 ? 'phrygian' : p.mode; p.rest = [1.5, 3.5]; p.dens = 0.9; p.lead = 0.8; p.pad = 1; p.bright = 0.75; }
    if (s.indoors) { p.level *= s.indoors > 1 ? 0.45 : 0.7; p.bright *= 0.75; }
    if (s.title) { p.bpm = 46; p.rest = [4, 8]; p.dens = 1; p.pulse = 0; }
    return p; }
  deg(p, d, oct = 0) { const sc = MODES[p.mode], n = sc.length, o = Math.floor(d / n), i = ((d % n) + n) % n; return p.T.root + p.reg + oct + 12 * o + sc[i]; }
  // the drone: two tones a fifth apart under the chord's root, crossfaded on each change
  droneTo(p, t, root) { const ctx = this.ctx, lvl = 0.05 * p.drone * (p.silent ? 0 : 1); if (this.drone) { const d = this.drone; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.linearRampToValueAtTime(0.0001, t + 4); for (const o of d.os) o.stop(t + 4.2); this.drone = null; }
    if (lvl <= 0) return; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(lvl, t + 4); const f1 = lp(ctx, 380 + 400 * p.bright, 0.5); f1.connect(g); g.connect(this.bus); this.droneLvl = lvl;
    const os = [[0, 'sawtooth', 0.5], [7, 'sine', 0.8], [-12, 'sine', 0.9]].map(([iv, ty, a]) => { const o = osc(this.ctx, t, t + 600, ty, hz(root - 12 + iv)); const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(f1); return o; }); this.drone = { g, os }; }
  // one phrase: the country's cell, turned (moved up or down the mode, reversed, stretched, or cut short), the lead over a bowed swell
  phrase(p, t) { const ctx = this.ctx, beat = 60 / p.bpm, cell = p.T.cell, kind = rnd(); let notes = cell.map(([d, b]) => [d, b]);
    const shift = [0, 0, 1, -1, 2, -2, 4][Math.floor(rnd() * 7)]; notes = notes.map(([d, b]) => [d + shift, b]);
    if (kind < 0.2) notes.reverse(); else if (kind < 0.35) notes = notes.map(([d, b]) => [-d + 2 * shift, b]); else if (kind < 0.5) notes = notes.slice(0, 2 + Math.floor(rnd() * 3)); else if (kind < 0.6) notes = notes.map(([d, b]) => [d, b * 1.5]);
    if (p.B && p.B.grief) notes = notes.map(([d, b]) => [d - 1, b * 1.6]);      // W11: lower, slower
    if (this.s.title && this.phraseN === 0) notes = cell.map(([d, b]) => [d, b]);      // the title states the fen's cell once as it is
    let x = t; const lead = LEADS[p.T.lead] || reed, v = (p.T.lead === 'harm' ? 1.5 : p.T.lead === 'pluck' ? 1.15 : 0.85) * p.lead * p.level;
    for (const [d, b] of notes) { const dur = b * beat; let m = this.deg(p, d, 12); while (m > 86) m -= 12; while (m < 48) m += 12; if (rnd() > 0.06) lead(this.ctx, this.bus, x, hz(m), dur * 0.95, v * R(0.85, 1), p.bright); x += dur; }      /* kept in a singing range */
    const len = x - t; if (p.pad > 0.05) { const root = this.deg(p, this.chord, 0); for (const iv of [0, 7, rnd() < 0.5 ? 3 : 10]) bowed(ctx, this.bus, t, hz(root + iv), len + beat, 0.5 * p.pad * p.level, p.bright * 0.8, 1.2); }
    if (p.B && p.B.cluster) for (const iv of [0, 1]) harm(ctx, this.bus, t + beat, hz(this.deg(p, 4, 24) + iv), len, 0.5);      // W15: something wrong in the roof
    if (p.metal > 0 && rnd() < p.metal) metal(ctx, this.bus, x + R(0.5, 2), hz(this.deg(p, [0, 4, 7][Math.floor(rnd() * 3)], 24)), 0.5 * p.level);
    this.phraseN++; return len; }
  // a chapter's end: a slow close, the bowed chord swelling under the cell's last two notes falling home
  close(t) { const p = this.prof(), ctx = this.ctx; this.nextPhrase = Math.max(this.nextPhrase, t + 9); const root = this.deg(p, 0, 0); for (const iv of [0, 7, 14, 15]) bowed(ctx, this.bus, t, hz(root + iv), 4.5, 0.6 * p.level, 0.6, 1.5);
    const lead = LEADS[p.T.lead] || reed, c = p.T.cell; [[c[c.length - 2][0], 1.2], [c[c.length - 1][0], 1.4], [0, 3.2]].reduce((x, [d, dur]) => { lead(ctx, this.bus, x, hz(this.deg(p, d, 12)), dur, 0.7 * p.level, 0.6); return x + dur; }, t + 0.8); }
  // called often (every frame, or every 100 ms offline): schedules what is due in the next half second, and moves the levels
  update() { const ctx = this.ctx, now = ctx.currentTime, p = this.prof(), key = (p.B ? p.B : '') + '|' + (p.B ? this.s.beat : this.s.theme) + '|' + p.mode;
    const mg = p.silent ? 0.0001 : 0.55 * p.level; if (Math.abs(mg - (this.mg || -1)) > 0.005) { this.mg = mg; this.main.gain.setTargetAtTime(mg, now, p.silent ? 1.2 : 2.5); }      /* moved only when it changes */
    this.pk += ((p.silent ? 0 : p.pulse) - this.pk) * 0.05; const pg = this.pk * 0.9 * p.level; if (Math.abs(pg - (this.pg || -1)) > 0.01) { this.pg = pg; this.pulseBus.gain.setTargetAtTime(pg, now, 0.8); }
    if (key !== this.key) { this.key = key; this.chord = 0; this.droneTo(p, now + 0.05, this.deg(p, 0)); this.nextPhrase = Math.min(this.nextPhrase, now + 2.5); }
    if (!this.drone && !p.silent && p.drone > 0) this.droneTo(p, now + 0.05, this.deg(p, this.chord));
    while (this.nextPhrase < now + 0.5) { const t = Math.max(now + 0.05, this.nextPhrase); if (p.silent) { this.nextPhrase = t + 4; break; }
      const ch = p.T.chords[Math.floor(rnd() * p.T.chords.length)]; if (ch !== this.chord && rnd() < 0.6) { this.chord = ch; this.droneTo(p, t, this.deg(p, ch)); }
      const len = rnd() < p.dens ? this.phrase(p, t) : 0; this.nextPhrase = t + len + R(p.rest[0], p.rest[1]);
      if (this.drone) { const g = this.drone.g.gain, L = this.droneLvl || 0.05; g.setTargetAtTime(len ? L : L * 0.15, t, 1.2); g.setTargetAtTime(L * 0.15, t + len + 1.5, 2.5); } }      /* the drone breathes with the phrases and all but stops in the rests: silence is used */
    // the pulse: a dry drum on the beat, a low ostinato on the mode's root and fifth, louder as the threat grows
    if (this.pk > 0.03) while (this.nextPulse < now + 0.5) { const t = Math.max(now + 0.02, this.nextPulse), beat = 60 / p.bpm, n = this.pn = ((this.pn || 0) + 1) % 8;
      drum(ctx, this.pulseBus, t, n % 4 === 0 ? 1 : n % 2 === 0 ? 0.55 : 0.3); if (n % 2 === 0) pluck(ctx, this.pulseBus, t, hz(this.deg(p, n === 6 ? 4 : n === 4 && this.s.fight >= 2 ? 1 : 0, -12)), beat, 0.9, 0.35); this.nextPulse = t + beat / 2; }
    else this.nextPulse = now + 0.2; }
}
