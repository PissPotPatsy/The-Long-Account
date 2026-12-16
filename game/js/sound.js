// The sound of the winter (sitting 120). Every sound is made here in code with the Web Audio API: oscillators, filtered
// noise, envelopes, and a room made from decaying noise. No sound file is loaded and nothing is copied from another game or
// story (O22). What a thing sounds like comes from the lore where the lore says: the orks make no calls and go silent all at
// once; the Greymaw's sign is a howl answered from two directions; the herons scream when anything is dying; the quarry-troll
// brings both fists down where the noise was; the gallery-crawler's claws click and it cries out at fire; a sleeping ogre's
// breath carries across a clearing; the slabfleece's fleece clacks like boards; the bells of the Bell Road are not rung, and
// only the Bell Pool's sounds on still nights, from under the water (lore/atlas/2-the-blackfen.md). Hearing follows the
// weather's own numbers (data/weather/fen.json): the miasma muffles, the red wind drowns, the Calm carries.
// Everything else (every pitch, length, loudness and how often) is new and the owner's to rule.
//
// The synths are plain functions of (ctx, out, t, options), so the same code plays in the game and renders offline for the
// checks and the listening file. `?nosound` turns it all off; M mutes; the volumes live in localStorage.

const KEY = 'long-account-sound-1';
export const NOSOUND = typeof location !== 'undefined' && /[?&]nosound\b/.test(location.search);
export function loadVolumes() { const d = { master: 0.8, sfx: 0.9, music: 0.7, mute: false }; try { return Object.assign(d, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return d; } }
export function saveVolumes(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* private window */ } }

// ---- the raw stuff: noise, kept one buffer per context
const NOISE = new WeakMap();
function noiseBufs(ctx) { let n = NOISE.get(ctx); if (n) return n; const len = ctx.sampleRate * 3, w = ctx.createBuffer(1, len, ctx.sampleRate), b = ctx.createBuffer(1, len, ctx.sampleRate), wd = w.getChannelData(0), bd = b.getChannelData(0);
  let s = 0x2f6b1d, last = 0; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  for (let i = 0; i < len; i++) { wd[i] = r(); last = (last + 0.02 * wd[i]) / 1.02; bd[i] = last * 3.5; }      // white, and brown for rumble
  n = { white: w, brown: b }; NOISE.set(ctx, n); return n; }
let seed = 7919; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;      // its own stream: nothing else in the game moves
const R = (a, b) => a + (b - a) * rnd();
function noise(ctx, t, dur, kind = 'white') { const s = ctx.createBufferSource(); s.buffer = noiseBufs(ctx)[kind]; s.loop = true; const off = R(0, 2.5); s.start(t, off); s.stop(t + dur + 0.05); return s; }
function gainEnv(ctx, t, a, hold, d, peak) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d); return g; }
function filt(ctx, type, f, q = 0.8) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function chain(...n) { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; }
function osc(ctx, t, dur, type, f0, f1, tf) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + (tf || dur)); o.start(t); o.stop(t + dur + 0.05); return o; }
// a burst of filtered noise
function burst(ctx, out, t, { f = 1000, q = 0.8, type = 'bandpass', a = 0.002, hold = 0, d = 0.08, peak = 0.5, kind = 'white', f1 }) {
  const n = noise(ctx, t, a + hold + d + 0.05, kind), b = filt(ctx, type, f, q), g = gainEnv(ctx, t, a, hold, d, peak); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + a + hold + d); chain(n, b, g, out); }
// a short tone that falls
function thump(ctx, out, t, { f = 90, f1 = 45, d = 0.12, peak = 0.6, type = 'sine' }) { const o = osc(ctx, t, d, type, f, f1, d), g = gainEnv(ctx, t, 0.003, 0, d, peak); chain(o, g, out); }

// ---- feet. Each ground its own, paced by the caller. `wet` (0 to 1) adds the squelch.
export const STEP_KINDS = ['peat', 'stone', 'boards', 'flags', 'turf', 'gravel', 'scree', 'splash'];
export function step(ctx, out, t, kind, { run = false, wet = 0, soft = 1 } = {}) { const k = (run ? 1.3 : 1) * soft;
  if (kind === 'peat') { burst(ctx, out, t, { f: 260, type: 'lowpass', d: 0.11, peak: 0.55 * k, kind: 'brown' }); burst(ctx, out, t + 0.01, { f: 700, q: 1.2, d: 0.05, peak: 0.12 * k }); }
  else if (kind === 'stone') { thump(ctx, out, t, { f: 130, f1: 70, d: 0.05, peak: 0.35 * k }); burst(ctx, out, t, { f: 3200, q: 1.4, d: 0.025, peak: 0.22 * k }); burst(ctx, out, t + 0.03, { f: 2400, q: 2, d: 0.02, peak: 0.08 * k }); }
  else if (kind === 'flags') { thump(ctx, out, t, { f: 115, f1: 60, d: 0.06, peak: 0.38 * k }); burst(ctx, out, t, { f: 2600, q: 1.2, d: 0.03, peak: 0.16 * k }); }
  else if (kind === 'boards') { thump(ctx, out, t, { f: 170, f1: 95, d: 0.09, peak: 0.42 * k }); burst(ctx, out, t, { f: 420, q: 6, d: 0.12, peak: 0.12 * k });
    if (rnd() < 0.12) { const o = osc(ctx, t + 0.05, 0.35, 'sawtooth', R(90, 120), R(130, 170)), b = filt(ctx, 'bandpass', 650, 9), g = gainEnv(ctx, t + 0.05, 0.05, 0.1, 0.2, 0.035); chain(o, b, g, out); } }      // a board that creaks
  else if (kind === 'turf') { burst(ctx, out, t, { f: 520, type: 'lowpass', d: 0.08, peak: 0.42 * k }); burst(ctx, out, t + 0.02, { f: 1800, q: 0.7, d: 0.04, peak: 0.05 * k }); }
  else if (kind === 'gravel' || kind === 'scree') { const n = kind === 'scree' ? 7 : 5; thump(ctx, out, t, { f: 100, f1: 55, d: 0.05, peak: 0.25 * k });
    for (let i = 0; i < n; i++) burst(ctx, out, t + R(0, 0.07), { f: R(2200, 5200), q: 3, d: R(0.01, 0.03), peak: R(0.05, 0.14) * k }); }      // stones shifting under the boot
  else if (kind === 'splash') { burst(ctx, out, t, { f: 1100, q: 0.9, a: 0.01, d: 0.22, peak: 0.4 * k, f1: 500 }); for (let i = 0; i < 3; i++) { const t1 = t + R(0.04, 0.16), o = osc(ctx, t1, 0.05, 'sine', R(500, 900), R(1200, 1800), 0.04), g = gainEnv(ctx, t1, 0.002, 0, 0.05, 0.05 * k); chain(o, g, out); } }
  if (wet > 0.15 && kind !== 'splash' && kind !== 'flags' && kind !== 'boards') { const t1 = t + 0.02, o = osc(ctx, t1, 0.07, 'sine', R(300, 420), R(180, 240)), b = filt(ctx, 'lowpass', 900), g = gainEnv(ctx, t1, 0.004, 0.01, 0.06, 0.18 * wet * k); chain(o, b, g, out); burst(ctx, out, t + 0.015, { f: 900, q: 1.4, d: 0.07, peak: 0.16 * wet * k }); }      // the wet suck under the boot
}

// ---- blows (gear.js's blowOf: wind, strike, stop, recoil, kg). The swing's air grows with the weapon's weight.
export function swing(ctx, out, t, B) { const kg = B ? B.kg : 1, dur = Math.max(0.08, (B ? B.strike : 0.08) + 0.06), n = noise(ctx, t, dur + 0.1), b = filt(ctx, 'bandpass', 400 + 120 * kg, 1.4), g = gainEnv(ctx, t, dur * 0.6, 0, dur * 0.7, 0.18 + 0.06 * Math.min(4, kg));
  b.frequency.exponentialRampToValueAtTime(1500 + 300 * Math.min(4, kg), t + dur * 0.7); chain(n, b, g, out); }
export function impact(ctx, out, t, { kg = 1, shield = false, crit = false, miss = false } = {}) { const k = (crit ? 1.35 : 1);
  if (miss) { burst(ctx, out, t, { f: 300, type: 'lowpass', d: 0.05, peak: 0.08 }); return; }
  thump(ctx, out, t, { f: 120 - Math.min(50, kg * 12), f1: 40, d: 0.14 + 0.03 * kg, peak: Math.min(0.9, (0.45 + 0.1 * kg) * k) });
  burst(ctx, out, t, { f: 1400 - Math.min(800, kg * 150), type: 'lowpass', d: 0.07 + 0.02 * kg, peak: 0.4 * k });
  if (shield) for (const [f, a] of [[420, 0.16], [1130, 0.1], [1890, 0.07], [2760, 0.04]]) { const o = osc(ctx, t, 0.4, 'sine', f * R(0.98, 1.02)), g = gainEnv(ctx, t, 0.002, 0, 0.35, a * k); chain(o, g, out); }      // wood and iron of a shield
}
export function body(ctx, out, t, { kg = 70 } = {}) { thump(ctx, out, t, { f: 80, f1: 38, d: 0.25, peak: 0.6 }); burst(ctx, out, t + 0.02, { f: 600, type: 'lowpass', d: 0.18, peak: 0.25, kind: 'brown' }); thump(ctx, out, t + 0.18, { f: 70, f1: 40, d: 0.12, peak: 0.25 }); }
export function bow(ctx, out, t) { const o = osc(ctx, t, 0.18, 'triangle', 220, 140, 0.12), g = gainEnv(ctx, t, 0.002, 0, 0.16, 0.3); chain(o, g, out); burst(ctx, out, t, { f: 2600, q: 2, d: 0.03, peak: 0.2 }); burst(ctx, out, t + 0.03, { f: 900, q: 1, a: 0.04, d: 0.25, peak: 0.08, f1: 2400 }); }
export function sling(ctx, out, t) { const n = noise(ctx, t, 0.7), b = filt(ctx, 'bandpass', 700, 3), g = ctx.createGain(), lfo = osc(ctx, t, 0.6, 'sine', 7, 13, 0.55), lg = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
  lg.gain.value = 0.12; lfo.connect(lg); lg.connect(g.gain); chain(n, b, g, out); burst(ctx, out, t + 0.58, { f: 3000, q: 1.5, d: 0.03, peak: 0.25 }); }      // the whirl, then the loose

// ---- beasts, from their entries alone. None speaks.
export function beast(ctx, out, t, kind, act = 'call') {
  if (kind === 'greymaw' || kind === 'greymaw-yellow' || kind === 'dog') {      // wild dogs
    if (act === 'howl') { const d = R(2.2, 3.0), o = osc(ctx, t, d, 'sawtooth', R(380, 430)), vib = osc(ctx, t, d, 'sine', 5.5), vg = ctx.createGain(), b = filt(ctx, 'bandpass', 900, 3), g = ctx.createGain(); vg.gain.value = 9; vib.connect(vg); vg.connect(o.frequency);
      o.frequency.setValueAtTime(R(380, 420), t); o.frequency.linearRampToValueAtTime(R(560, 620), t + d * 0.3); o.frequency.linearRampToValueAtTime(R(380, 440), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.4); g.gain.setValueAtTime(0.16, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d); chain(o, b, g, out); return; }
    if (act === 'hurt') { const o = osc(ctx, t, 0.22, 'sawtooth', 980, 560), b = filt(ctx, 'bandpass', 1300, 2), g = gainEnv(ctx, t, 0.005, 0.03, 0.17, 0.2); chain(o, b, g, out); return; }
    snarl(ctx, out, t, 95, 0.5, act === 'attack' ? 0.3 : 0.18); return; }
  if (kind === 'goblin') {      // quick feet and squabbling; thrown stones
    if (act === 'attack') { for (let i = 0; i < 4; i++) burst(ctx, out, t + i * 0.045, { f: R(1800, 3000), q: 2, d: 0.02, peak: 0.08 }); }
    for (let i = 0; i < 5; i++) { const t1 = t + R(0, 0.35), o = osc(ctx, t1, 0.07, 'square', R(700, 1100), R(500, 800)), b = filt(ctx, 'bandpass', 1500, 4), g = gainEnv(ctx, t1, 0.004, 0.01, 0.05, act === 'hurt' ? 0.08 : 0.04); chain(o, b, g, out); } return; }
  if (kind === 'ork') {      // no calls: the den goes quiet. Only their gear: shields and cleavers
    if (act === 'attack' || act === 'call') { for (const [f, a] of [[310, 0.08], [870, 0.05], [1460, 0.03]]) { const o = osc(ctx, t, 0.3, 'sine', f * R(0.97, 1.03)), g = gainEnv(ctx, t, 0.002, 0, 0.25, a); chain(o, g, out); } thump(ctx, out, t, { f: 90, f1: 50, d: 0.1, peak: 0.25 }); }
    return; }
  if (kind === 'boar') { if (act === 'hurt') { const o = osc(ctx, t, 0.4, 'sawtooth', 1300, 800), b = filt(ctx, 'bandpass', 1400, 1.5), g = gainEnv(ctx, t, 0.01, 0.1, 0.28, 0.16); chain(o, b, g, out); return; }
    for (let i = 0; i < (act === 'attack' ? 4 : 2); i++) { const t1 = t + i * 0.16, o = osc(ctx, t1, 0.12, 'sawtooth', R(70, 95), R(55, 70)), b = filt(ctx, 'lowpass', 600), g = gainEnv(ctx, t1, 0.01, 0.03, 0.09, 0.3); chain(o, b, g, out); burst(ctx, out, t1, { f: 500, q: 1, d: 0.1, peak: 0.1 }); } return; }
  if (kind === 'slabfleece') { for (let i = 0; i < 3; i++) { const t1 = t + i * R(0.08, 0.16); thump(ctx, out, t1, { f: 260, f1: 180, d: 0.05, peak: 0.22 }); burst(ctx, out, t1, { f: 900, q: 5, d: 0.04, peak: 0.1 }); } return; }      // fleece clacking like boards
  if (kind === 'gravenback') { for (let i = 0; i < 2; i++) { const t1 = t + i * 0.12; burst(ctx, out, t1, { f: 2100, q: 3, d: 0.02, peak: 0.25 }); thump(ctx, out, t1, { f: 160, f1: 90, d: 0.05, peak: 0.25 }); } snarl(ctx, out, t + 0.2, 60, 0.8, act === 'attack' ? 0.32 : 0.2); return; }      // jaw-clack and a low rumble (new)
  if (kind === 'crawler') { if (act === 'cry') { const o = osc(ctx, t, 0.7, 'sawtooth', 1700, 900), b = filt(ctx, 'bandpass', 2200, 2), g = gainEnv(ctx, t, 0.02, 0.2, 0.45, 0.18); chain(o, b, g, out); burst(ctx, out, t, { f: 3000, q: 1, d: 0.5, peak: 0.08 }); return; }
    for (let i = 0; i < 6; i++) burst(ctx, out, t + i * R(0.05, 0.09), { f: R(3500, 5000), q: 6, d: 0.012, peak: 0.12 });      // clicking claws
    const n = noise(ctx, t, 0.5), b = filt(ctx, 'bandpass', 1100, 3), g = ctx.createGain(), am = osc(ctx, t, 0.5, 'square', 9), ag = ctx.createGain(); g.gain.value = 0; ag.gain.value = 0.05; am.connect(ag); ag.connect(g.gain); chain(n, b, g, out); return; }      // and the wet nose
  if (kind === 'troll' || kind === 'quarry-troll') { for (let i = 0; i < 2; i++) { const t1 = t + i * 0.09; thump(ctx, out, t1, { f: 55, f1: 28, d: 0.4, peak: 0.85 }); burst(ctx, out, t1, { f: 380, type: 'lowpass', d: 0.4, peak: 0.4, kind: 'brown' }); } for (let i = 0; i < 6; i++) burst(ctx, out, t + R(0.05, 0.4), { f: R(2000, 4000), q: 2, d: 0.02, peak: 0.05 }); return; }      // both fists down
  if (kind === 'ogre') { const d = 1.6, n = noise(ctx, t, d * 2, 'brown'), b = filt(ctx, 'lowpass', 420, 0.7), g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + d * 0.8); g.gain.linearRampToValueAtTime(0.08, t + d); g.gain.linearRampToValueAtTime(0.42, t + d * 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + d * 2); chain(n, b, g, out);
    if (act === 'attack') thump(ctx, out, t + 0.2, { f: 60, f1: 30, d: 0.5, peak: 0.8 }); return; }      // breath, in and out
  if (kind === 'heron') { const o = osc(ctx, t, 0.6, 'sawtooth', 1150, 640, 0.55), am = osc(ctx, t, 0.6, 'square', 38), ag = ctx.createGain(), g = gainEnv(ctx, t, 0.01, 0.25, 0.3, 0.12), b = filt(ctx, 'bandpass', 1500, 1.2); ag.gain.value = 0.06; am.connect(ag); ag.connect(g.gain); chain(o, b, g, out); return; }      // the scream when anything is dying
  if (kind === 'rook' || kind === 'lych-rook') { for (let i = 0; i < 2; i++) { const t1 = t + i * 0.32, o = osc(ctx, t1, 0.2, 'sawtooth', 620, 480), b = filt(ctx, 'bandpass', 1200, 2.5), g = gainEnv(ctx, t1, 0.01, 0.05, 0.14, 0.1); chain(o, b, g, out); burst(ctx, out, t1, { f: 1600, q: 1.5, d: 0.15, peak: 0.05 }); } return; }
  if (kind === 'clapperhang') { for (const [f, a] of [[180, 0.2], [430, 0.08], [690, 0.05]]) { const o = osc(ctx, t, 0.6, 'sine', f), b = filt(ctx, 'lowpass', 700), g = gainEnv(ctx, t, 0.002, 0, 0.5, a); chain(o, b, g, out); } thump(ctx, out, t, { f: 90, f1: 45, d: 0.2, peak: 0.6 }); return; }      // a deadened bell as it drops
  // what the lore gives no sound: its weight on the ground only
  thump(ctx, out, t, { f: 85, f1: 45, d: 0.12, peak: act === 'attack' ? 0.35 : 0.2 }); }
function snarl(ctx, out, t, f, d, peak) { const o = osc(ctx, t, d, 'sawtooth', f, f * 0.8), n = noise(ctx, t, d), nb = filt(ctx, 'bandpass', 320, 1.5), am = osc(ctx, t, d, 'square', 27), ag = ctx.createGain(), mix = ctx.createGain(), b = filt(ctx, 'lowpass', 900), g = gainEnv(ctx, t, 0.05, d * 0.5, d * 0.4, peak);
  mix.gain.value = 0.5; ag.gain.value = 0.35; am.connect(ag); ag.connect(mix.gain); o.connect(b); n.connect(nb); b.connect(mix); nb.connect(mix); chain(mix, g, out); }

// ---- the workings are spoken: a breath drawn and let go, and the warmth going out of the one who speaks. No words.
export function working(ctx, out, t) { burst(ctx, out, t, { f: 1600, q: 0.7, a: 0.35, hold: 0.1, d: 0.3, peak: 0.12, f1: 900 }); burst(ctx, out, t + 0.8, { f: 700, q: 0.6, a: 0.05, hold: 0.2, d: 0.9, peak: 0.1, f1: 300 });
  for (const f of [146.8, 220.0]) { const o = osc(ctx, t + 0.75, 1.6, 'sine', f), g = gainEnv(ctx, t + 0.75, 0.3, 0.4, 0.9, 0.03); chain(o, g, out); } }
export function levelUp(ctx, out, t) { for (const [i, f] of [[0, 196], [1, 293.7], [2, 392]]) { const t1 = t + i * 0.18, o = osc(ctx, t1, 2.2, 'triangle', f), g = gainEnv(ctx, t1, 0.01, 0.05, 2.0, 0.09); chain(o, g, out); const o2 = osc(ctx, t1, 1.2, 'sine', f * 2.01), g2 = gainEnv(ctx, t1, 0.005, 0, 1.0, 0.03); chain(o2, g2, out); } }
export function page(ctx, out, t) { burst(ctx, out, t, { f: 2500, q: 0.6, a: 0.03, d: 0.18, peak: 0.12, f1: 5000 }); burst(ctx, out, t + 0.12, { f: 1200, type: 'lowpass', d: 0.06, peak: 0.08 }); }
export function door(ctx, out, t, { open = true } = {}) { const o = osc(ctx, t, 0.5, 'sawtooth', open ? 95 : 140, open ? 150 : 90, 0.45), b = filt(ctx, 'bandpass', 700, 10), g = gainEnv(ctx, t, 0.05, 0.25, 0.2, 0.06); chain(o, b, g, out);
  thump(ctx, out, t + (open ? 0.05 : 0.45), { f: 110, f1: 60, d: 0.15, peak: 0.4 }); burst(ctx, out, t + (open ? 0.05 : 0.45), { f: 600, type: 'lowpass', d: 0.1, peak: 0.15 }); }
export function stair(ctx, out, t) { step(ctx, out, t, 'boards', { soft: 1.1 }); step(ctx, out, t + 0.28, 'boards', { soft: 0.9 }); }
// a bell heard from under water: a Hob's Height bell (atlas). The partials are a bell's, not a tune's.
export function drownedBell(ctx, out, t, peak = 0.12) { const f0 = 92; for (const [r, a, d] of [[0.5, 0.5, 7], [1, 1, 6], [1.19, 0.5, 4.5], [1.5, 0.35, 4], [2, 0.3, 3], [2.5, 0.15, 2.4], [2.67, 0.12, 2]]) { const o = osc(ctx, t, d, 'sine', f0 * r), b = filt(ctx, 'lowpass', 420, 0.5), g = gainEnv(ctx, t, 0.01, 0.05, d, peak * a * 0.4); chain(o, b, g, out); } }

// ---- a room made in code: decaying noise, darker as it goes
export function roomImpulse(ctx, secs = 1.6, dark = 0.6) { const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const e = Math.pow(1 - i / n, 2.6), w = rnd() * 2 - 1; lp += (w - lp) * (1 - dark * i / n); d[i] = lp * e * (i < 40 ? i / 40 : 1); } } return b; }

// ---- the beds: what the six weathers sound like, under everything. Loops of filtered noise, with small things scheduled on top.
export class Bed {
  constructor(ctx, out) { this.ctx = ctx; this.out = out; this.L = {}; this.next = {};
    const loop = (name, kind, chainOf) => { const s = ctx.createBufferSource(); s.buffer = noiseBufs(ctx)[kind]; s.loop = true; s.start(ctx.currentTime, R(0, 2)); const g = ctx.createGain(); g.gain.value = 0; const last = chainOf(s); last.connect(g); g.connect(out); this.L[name] = g; return { s, g }; };
    loop('ash', 'white', (s) => chain(s, filt(ctx, 'lowpass', 900, 0.5), filt(ctx, 'highpass', 120, 0.5)));      // the hush of ash falling on everything
    loop('damp', 'brown', (s) => chain(s, filt(ctx, 'lowpass', 260, 0.5)));      // the miasma's close, wet stillness
    loop('sleet', 'white', (s) => chain(s, filt(ctx, 'highpass', 3500, 0.7), filt(ctx, 'bandpass', 6500, 0.6)));
    const w = loop('wind', 'brown', (s) => { const b = filt(ctx, 'bandpass', 520, 0.9); this.windF = b; return chain(s, filt(ctx, 'lowpass', 1400, 0.5), b); });      // the red wind's roar
    loop('lap', 'brown', (s) => { const b = filt(ctx, 'lowpass', 520, 0.8); return chain(s, b); });      // water at the edge
    loop('fire', 'white', (s) => chain(s, filt(ctx, 'bandpass', 1400, 0.7)));      // the fires' breath, crackle on top
    this.firePan = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (this.firePan) { this.L.fire.disconnect(); this.L.fire.connect(this.firePan); this.firePan.connect(out); }
    this.mix = { ash: 0, damp: 0, sleet: 0, wind: 0, lap: 0, fire: 0, firePan: 0, frost: 0, cinder: 0, calm: 0, drip: 0 }; this.t = 0; }
  // sh(id): the six weathers' shares; o: { indoors, lap (0 to 1), fire (0 to 1), firePan, gust }
  update(dt, sh, o = {}) { const ctx = this.ctx, now = ctx.currentTime, inn = o.indoors ? 0.25 : 1; this.t += dt;
    const m = this.mix; m.ash = (0.05 + 0.12 * sh('ashfall') + 0.04 * sh('sleet')) * inn; m.damp = 0.22 * sh('miasma') * (o.indoors ? 0.5 : 1); m.sleet = 0.1 * sh('sleet') * inn;
    const gust = 0.65 + 0.35 * Math.sin(this.t * 0.7) * Math.sin(this.t * 0.23 + 1); m.wind = (0.45 * sh('squall') + 0.08 * sh('sleet') + 0.05 * sh('ashfall')) * gust * (o.indoors ? 0.3 : 1); m.lap = 0.2 * (o.lap || 0) * inn; m.fire = 0.08 * (o.fire || 0);
    for (const k of ['ash', 'damp', 'sleet', 'wind', 'lap', 'fire']) this.L[k].gain.setTargetAtTime(Math.max(0, m[k]), now, 0.4);
    if (this.windF) this.windF.frequency.setTargetAtTime(380 + 420 * gust, now, 0.3); if (this.firePan) this.firePan.pan.setTargetAtTime(o.firePan || 0, now, 0.2);
    // the small things, a few a second at most, each by its weather
    const ev = (key, rate, fn) => { if (rate <= 0) return; this.next[key] = (this.next[key] || 0) - dt; if (this.next[key] > 0) return; this.next[key] = -Math.log(1 - rnd() * 0.999) / rate; fn(now + 0.02); };
    ev('drip', 1.4 * sh('miasma') + 0.5 * sh('sleet') * (o.indoors ? 1 : 0.3), (t) => { const o2 = osc(ctx, t, 0.08, 'sine', R(1400, 2600), R(700, 1200), 0.05), g = gainEnv(ctx, t, 0.002, 0, 0.07, R(0.02, 0.05) * inn), b = filt(ctx, 'lowpass', 2500); chain(o2, b, g, this.out); });
    ev('patter', 9 * sh('sleet') * inn, (t) => burst(ctx, this.out, t, { f: R(3000, 6000), q: 2, d: 0.015, peak: R(0.01, 0.035) }));
    ev('frost', 0.5 * sh('hoarfrost') * inn, (t) => { if (rnd() < 0.7) burst(ctx, this.out, t, { f: R(4000, 7000), q: 8, d: 0.01, peak: 0.04 }); else { const o2 = osc(ctx, t, 0.6, 'sawtooth', R(70, 90), R(100, 130)), b = filt(ctx, 'bandpass', 420, 8), g = gainEnv(ctx, t, 0.1, 0.2, 0.3, 0.025); chain(o2, b, g, this.out); } });      // ice ticking; a beam creaking in the cold
    ev('cinder', 7 * sh('squall') * inn, (t) => burst(ctx, this.out, t, { f: R(1800, 5000), q: 1.5, d: R(0.008, 0.03), peak: R(0.02, 0.07) }));
    ev('crack', 3.5 * (o.fire || 0), (t) => burst(ctx, this.out, t, { f: R(1500, 4500), q: 1.2, d: R(0.006, 0.02), peak: R(0.04, 0.12) * (o.fire || 0) }));
  }
}

// ---- the game's sound: buses, the listener, and what calls it
export class Sound {
  constructor() { this.v = loadVolumes(); this.on = false; this.ctx = null; this.where = null; this.hearing = 1; this.indoors = false; }
  start() { if (NOSOUND || this.ctx) return this.ctx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    const ctx = this.ctx = new AC(); this.master = ctx.createGain(); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; chain(this.master, comp, ctx.destination);
    this.sfx = ctx.createGain(); this.muffle = filt(ctx, 'lowpass', 18000, 0.5); chain(this.sfx, this.muffle, this.master);
    this.room = ctx.createConvolver(); this.room.buffer = roomImpulse(ctx, 1.8, 0.65); this.roomSend = ctx.createGain(); this.roomSend.gain.value = 0.12; chain(this.muffle, this.roomSend, this.room, this.master);
    this.bedBus = ctx.createGain(); this.bedBus.connect(this.master); this.music = ctx.createGain(); this.music.connect(this.master);
    this.bed = new Bed(ctx, this.bedBus); this.apply(); this.on = true; return ctx; }
  apply() { if (!this.ctx) return; const v = this.v, m = v.mute ? 0 : v.master, now = this.ctx.currentTime; this.master.gain.setTargetAtTime(m, now, 0.05); this.sfx.gain.setTargetAtTime(v.sfx, now, 0.05); this.bedBus.gain.setTargetAtTime(v.sfx, now, 0.05); this.music.gain.setTargetAtTime(v.music, now, 0.05); }
  set(k, x) { this.v[k] = x; saveVolumes(this.v); this.apply(); }
  toggleMute() { this.set('mute', !this.v.mute); return this.v.mute; }
  // the weather's ears: hearing (fen.json) widens or narrows how far things carry; the miasma and a roof take the top off
  ears(hearing, indoors, miasma) { this.hearing = hearing; this.indoors = indoors; if (!this.ctx) return; const now = this.ctx.currentTime;
    this.muffle.frequency.setTargetAtTime(Math.max(1800, 18000 - 14000 * miasma - (indoors ? 6000 : 0)), now, 0.3); this.roomSend.gain.setTargetAtTime(indoors ? 0.3 : 0.1 + 0.08 * miasma, now, 0.3); }
  // where a thing is: its loudness by distance (the weather's hearing sets the reach) and its side
  out(x, z, ref = 9) { if (!this.on) return null; const ctx = this.ctx; let g = 1, pan = 0; if (x != null && this.where) { const w = this.where(x, z); const r = ref * this.hearing; g = 1 / (1 + Math.pow(w.d / r, 2)); pan = w.pan; }
    if (g < 0.01) return null; const gn = ctx.createGain(); gn.gain.value = g; let last = gn; if (ctx.createStereoPanner && pan) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); gn.connect(p); last = p; } last.connect(this.sfx); setTimeout(() => { try { gn.disconnect(); last.disconnect(); } catch (e) { /* gone */ } }, 9000); return gn; }
  play(fn, x, z, ref, ...args) { const o = this.out(x, z, ref); if (!o) return; fn(this.ctx, o, this.ctx.currentTime + 0.01, ...args); }
}
