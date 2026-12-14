// Builds data/sites2.js: one small plan for each site in tools/moresites.json (the ruins, ancient sites and hidden things
// added to the zones' empty ground on 2026-12-13). Every one is a proposal waiting for the owner.
// Each site gives a drawing template, its materials, colours, what you see, what it is for, the lore it stands on, who is there,
// and three numbered parts: 1 the way in, 2 the main thing, 3 the hidden or odd thing.
// Usage: node gen_sites2.js moresites.json > data/sites2.js
const fs = require('fs');
const DRAW = require('./draw_sites2.js'); // one hand-made drawing per site, keyed by name; the templates below are the fallback
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ZN = { z1: 'Z1 the highland edge', z2: 'Z2 the Bell Road country', z3: 'Z3 the Watchhouse and the Causeway', z4: 'Z4 the Blackfen', z4b: 'Z4b the Drowned Measures', z5: 'Z5 the Salt Trace and the Downs', z6: 'Z6 Wexhaven', z7: 'Z7 the Citadels and the north', z8a: 'Z8a Port Sable', z8b: 'Z8b Saint-Aumere', z8c: 'Z8c Sephar', z8d: 'Z8d Halsing', z9: 'Z9 the Wrack Shore', z12: 'Z12 the Marrow Passes', z13: 'Z13 the Weald', z14: 'Z14 the Hoar' };
const STYLE = { z1: ['highland'], z2: ['bellroad'], z3: ['fen'], z4: ['fen'], z4b: ['measures'], z5: ['downs'], z6: ['wexhaven'], z7: ['north'], z8a: ['sable'], z8b: ['vauclere'], z8c: ['sephar'], z8d: ['halsing'], z9: ['wrack'], z12: ['north'], z13: ['weald'], z14: ['north'] };
const GROUND = { z1: 'grass', z2: 'grass', z3: 'grass', z4: 'reed', z4b: 'water', z5: 'grass', z6: 'grass', z7: 'cinder', z8a: 'ash', z8b: 'grass', z8c: 'ash', z8d: 'rock', z9: 'grass', z12: 'rock', z13: 'grass', z14: 'snow' };
const circle = (cx, cy, r, n, t) => Array.from({ length: n }, (_, i) => ({ t: t || 'stone', at: [+(cx + r * Math.cos(i * 2 * Math.PI / n)).toFixed(1), +(cy + r * Math.sin(i * 2 * Math.PI / n) * 0.8).toFixed(1)], s: .8 }));
const IN = [{ k: 'track', pts: [[0, 33], [11, 28], [21, 22]] }];
const T = {
  ring: () => ({ marks: circle(30, 17, 10, 11), zones: [{ z: 1, at: [11, 28] }, { z: 2, at: [30, 7] }, { z: 3, at: [30, 17] }], routes: IN }),
  ruin: () => ({ areas: [{ z: 2, k: 'ruin', r: [20, 9, 24, 15], lab: [27, 18] }, { z: 3, k: 'room', r: [34, 11, 8, 8], lab: [38, 15] }], walls: [{ pts: [[20, 24], [20, 9], [44, 9], [44, 19]], w: 2.4 }], doors: [{ at: [26, 24], o: 'h', w: 2, k: 'open' }], zones: [{ z: 1, at: [11, 28] }], routes: [{ k: 'track', pts: [[0, 33], [11, 28], [26, 25]] }] }),
  mound: () => ({ areas: [{ z: 2, k: 'heap', e: [29, 17, 11, 7] }], marks: [{ t: 'stone', at: [43, 16] }], zones: [{ z: 3, at: [46, 12] }, { z: 1, at: [11, 28] }], routes: IN }),
  cave: () => ({ areas: [{ k: 'rock', r: [0, 0, 60, 14], noz: true }, { z: 3, k: 'unknown', r: [23, 2, 14, 9], lab: [30, 6.5] }], doors: [{ at: [30, 14], o: 'h', w: 3, k: 'open' }], zones: [{ z: 2, at: [36, 16.5] }, { z: 1, at: [20, 27] }], routes: [{ k: 'track', pts: [[0, 33], [20, 27], [30, 15]] }] }),
  pool: () => ({ areas: [{ z: 2, k: 'water', e: [30, 17, 10, 6] }], marks: [{ t: 'stone', at: [44, 14] }], zones: [{ z: 3, at: [47, 10.5] }, { z: 1, at: [11, 28] }], routes: IN }),
  row: () => ({ marks: Array.from({ length: 9 }, (_, i) => ({ t: 'stone', at: [12 + i * 4.5, 18], s: .8 })), zones: [{ z: 1, at: [12, 12] }, { z: 2, at: [30, 12] }, { z: 3, at: [48, 12] }], routes: [{ k: 'track', pts: [[0, 31], [12, 23], [48, 23]] }] }),
  graves: () => ({ marks: [].concat(...[14, 18, 22].map((y) => Array.from({ length: 8 }, (_, i) => ({ t: 'grave', at: [20 + i * 3.4, y], s: .7 })))), zones: [{ z: 1, at: [10, 28] }, { z: 2, at: [32, 9] }, { z: 3, at: [51, 22] }], routes: [{ k: 'track', pts: [[0, 33], [10, 28], [18, 22]] }] }),
  trees: () => ({ marks: [[18, 9], [25, 14], [31, 8], [36, 19], [42, 12], [24, 22], [47, 21], [39, 26], [30, 27], [51, 8]].map((p) => ({ t: 'deadtree', at: p, s: .9 })).concat([{ t: 'stone', at: [45, 15] }]), zones: [{ z: 1, at: [10, 28] }, { z: 2, at: [30, 16] }, { z: 3, at: [48, 16] }], routes: [{ k: 'track', pts: [[0, 33], [10, 28], [20, 20]] }] }),
  tower: () => ({ areas: [{ z: 2, k: 'yard', r: [21, 8, 18, 16], lab: [26, 20] }], marks: [{ t: 'tower', at: [33, 14], s: 1.2 }], zones: [{ z: 1, at: [11, 28] }, { z: 3, at: [37.5, 10] }], routes: IN }),
  shaft: () => ({ areas: [{ z: 2, k: 'heap', c: [23, 17, 6] }], marks: [{ t: 'shaft', at: [37, 15], s: 1.2 }], zones: [{ z: 3, at: [41.5, 12] }, { z: 1, at: [10, 28] }], routes: [{ k: 'track', pts: [[0, 33], [10, 28], [18, 21]] }] }),
  field: () => ({ areas: [{ z: 2, k: 'unknown', e: [31, 15, 20, 10] }], zones: [{ z: 1, at: [8, 30] }, { z: 3, at: [39, 11] }], routes: [{ k: 'track', pts: [[0, 34], [8, 30], [14, 24]] }] }),
  wreck: () => ({ areas: [{ z: 2, k: 'deck', e: [30, 17, 9, 3.5] }], marks: [{ t: 'boat', at: [30, 17], s: 1.6 }], zones: [{ z: 3, at: [38, 22] }, { z: 1, at: [11, 28] }], routes: IN }),
  well: () => ({ areas: [{ z: 2, k: 'ruin', r: [18, 10, 16, 12], lab: [26, 16] }], marks: [{ t: 'well', at: [42, 18], s: 1.2 }], zones: [{ z: 3, at: [46, 14.5] }, { z: 1, at: [11, 28] }], routes: [{ k: 'track', pts: [[0, 33], [11, 28], [22, 23]] }] })
};
const out = [];
Object.keys(src).forEach((zid) => src[zid].forEach((s) => {
  if (!T[s.tmpl]) throw new Error('no template ' + s.tmpl + ' for ' + s.name);
  const dr = DRAW[s.name] ? DRAW[s.name]() : null;
  const own = dr ? { areas: dr.a || [], marks: dr.m || [], walls: dr.w || [], doors: dr.d || [], zones: dr.z || [], routes: dr.r || [] } : T[s.tmpl]();
  const lv = Object.assign({ name: 'Sheet 1 · ' + s.name, note: (dr && dr.note) || (dr ? '1 square = 10 m' : '1 square = 10 m · a sketch of the parts, not a survey'), w: 60, h: 36, gridStep: 5, bar: 5, ground: (dr && dr.g) || GROUND[zid] || 'ash', areas: [], marks: [], walls: [], doors: [], stairs: [], text: [{ at: [1.2, 2.6], s: 'from ' + s.from.replace(/^(A|An|The) /, (m) => m.toLowerCase()), sz: 10, soft: true, a: 'start' }], cap: '' }, own);
  if (dr && dr.t) lv.text = lv.text.concat(dr.t);
  out.push({ id: 'site-' + zid + '-' + s.n, region: 'sites', name: s.name, alias: 'new small site ruin ancient hidden ' + zid + ' ' + s.parts.map((p) => p[0]).join(' '), unit: 2, style: STYLE[zid],
    line: 'New small site · ' + ZN[zid] + ', place ' + s.n + ' · cell ' + s.x + ', ' + s.y + ' · accepted by the owner 2026-12-13; not yet in the atlas', accepted: '2026-12-13',
    glance: s.d, levels: [lv],
    key: s.parts.map((p, i) => ({ z: i + 1, n: p[0], d: p[1], in: p[2], dz: '', h: i === 1 })),
    fabric: { 'Materials': s.m, 'Outside': s.d, 'Colours': s.col },
    design: ['Who is here: ' + s.who, 'What it is for: ' + s.use, 'The lore behind it: ' + s.why] });
}));
process.stdout.write('// Generated by gen_sites2.js from tools/moresites.json. Do not edit by hand.\n(function(){ const P = window.PLANS;\n' + out.map((p) => 'P.push(' + JSON.stringify(p) + ');').join('\n') + '\n})();\n');
process.stderr.write(out.length + ' site plans\n');
