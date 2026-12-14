// The sun's day (lore/CANON.md O8, approved 2026-11-12; lore/the-calendar.md "The sun's day, on the calendar"), ported
// from the first repository's js/sun3.js so both games keep the same sky. The sun crosses the sky. After the first day,
// of every twenty days about five are coal days (the dark disc all day), eleven are coin days (a pale disc behind the
// ash, grey daylight) and four have a clear noon, from about ten in the morning to half past two, when the sun burns
// through and things throw shadows. Which day is which is fixed by the day's number. Every sunrise and sunset shows the
// coal sun. By daylight the far haze is dun. A clear noon is not a Bright Hour, which is not made here.
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash(x, y, s) { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
// where the sun stands at an hour of the day (0..1): east at dawn, south and high at noon, west at dusk
export function at(tod) { const elev = Math.cos((tod - 0.5) * TAU); return { az: ((((tod - 0.25) * TAU) % TAU) + TAU) % TAU, el: Math.asin(clamp(elev, -1, 1)) * 0.74 }; }
// what kind of day it is: day 0 (the prologue's) is a coal day; after it, about five coal, eleven coin and four clear in twenty
export function kind(day) { if ((day | 0) === 0) return 'coal'; const h = hash(day | 0, 7, 303); return h < 0.25 ? 'coal' : h < 0.8 ? 'coin' : 'clear'; }
export function face(day, tod) {
  const s = at(tod), k = kind(day), low = 1 - smooth(0.10, 0.30, s.el), coal = k === 'coal' ? 1 : low;
  const noon = smooth(0.40, 0.44, tod) * (1 - smooth(0.58, 0.62, tod)), clear = k === 'clear' ? noon * (1 - coal) : 0, up = smooth(-0.05, 0.12, s.el);
  const high = smooth(0.15, 0.5, s.el), cloud = high * (coal * 0.92 + (1 - coal) * (0.80 - 0.74 * clear)), dark = high * (coal * 0.58 + (1 - coal) * 0.16 * (1 - clear));
  return { kind: k, az: s.az, el: s.el, coal, clear, up, cloud, dark };
}
// The parts of the day the area sheets' "when" lines name. Night is when the sun is under the ash; dawn and dusk are
// the hours either side when the coal sun is low (the sheets' dawn and dusk); day is the rest. The hour edges are this
// game's (new): dawn 5 to 7:30, dusk 16:30 to 19.
export function part(hour) { const h = ((hour % 24) + 24) % 24; return h >= 5 && h < 7.5 ? 'dawn' : h >= 7.5 && h < 16.5 ? 'day' : h >= 16.5 && h < 19 ? 'dusk' : 'night'; }
// does a sheet's "when" line hold at this part of the day? Lines that name no time (always, this winter, at any flame)
// hold at every hour; a line can name more than one part ("dawn, dusk").
export function holds(when, p) { const w = (when || '').toLowerCase(), named = ['dawn', 'day', 'dusk', 'night'].filter((q) => new RegExp('\\b' + q + '\\b').test(w)); return !named.length || named.includes(p); }
