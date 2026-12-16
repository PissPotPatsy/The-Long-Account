// Builds data/props/lore.json (what calls for each prop: the sheets' own words and the lore's lines) and data/props/catalogue.json
// (what the game draws, of which makers' materials, where; new). Run: node tools/gen_props.js. Sitting 126 (V9).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
const LORE = walk(path.join(ROOT, 'lore')).map((f) => ({ f: path.relative(ROOT, f), lines: fs.readFileSync(f, 'utf8').split('\n') }));
const trim = (s) => String(s).trim().replace(/\s+/g, ' ').replace(/\*\*/g, '').slice(0, 220);
const find = (rx, n = 3) => { const out = []; for (const { f, lines } of LORE) lines.forEach((l, i) => { if (out.length < n && rx.test(l)) out.push({ file: f, line: i + 1, text: trim(l) }); }); return out; };
// what the region's own prop rules already draw at a place (sittings 103 to 114): a sheet line one of them answers is not drawn again
const REGION = fs.readFileSync(path.join(ROOT, 'game/js/region.js'), 'utf8'), drawnBy = [...REGION.matchAll(/has\(\/((?:[^/\\]|\\.)+)\/\)/g)].map((m) => { try { return new RegExp(m[1], 'i'); } catch (e) { return null; } }).filter(Boolean);
// the kinds of prop, the words in a sheet that call for each, and how it is drawn (form)
const KINDS = [
  ['lantern', /\b(lanterns?|lamps?)\b/i, 'lantern'], ['salt', /\bsalt\b/i, 'sacks-salt'], ['lime', /\blime\b/i, 'sacks-lime'], ['rope', /\bropes?\b/i, 'rope'],
  ['pot', /\b(pots?|kettles?|bowls?)\b/i, 'pot'], ['planks', /\bplanks?\b/i, 'planks'], ['tools', /\b(tools?|a pick|the pick|spades?)\b/i, 'tools'], ['box', /\b(box|boxes|chests?|crates?)\b/i, 'crate'],
  ['hides', /\b(cured|raw|salted|stretched|dried) (hides?|skins?)\b|\b(hides?|skins?) (on|drying|stretched|stacked|hung)\b/i, 'hides'], ['basket', /\bbaskets?\b/i, 'basket'], ['wool', /\b(wool|fleece|felt)\b/i, 'bale'], ['table', /\btables?\b/i, 'bench'], ['wheel', /\bwheels?\b/i, 'wheel'], ['bones', /\bbones?\b/i, 'bones'],
];
const sheetsOf = (z) => [].concat(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/areas', z + '.json'), 'utf8')).sheets);
const owned = new Set(['z3', 'z2', 'z1'].flatMap((z) => { const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/regions', z + '.json'), 'utf8')); return [...(R.buildings || []), ...(R.lands || []), ...(R.sites || [])].map((b) => b.place); }));      /* a place with a plan of its own is drawn by that plan's builder */
const called = []; for (const z of ['z3', 'z2', 'z1']) for (const s of sheetsOf(z)) if (!owned.has(s.id)) for (const u of [...(s.use || []), ...(s.finds || []).map((f) => f.what)]) { const t = String(u); if (drawnBy.some((rx) => rx.test(t))) continue;
  if (/bone heap|lay down together|bell-wether|kettle hat/i.test(t)) continue;      /* drawn by their own places' rules already */
  for (const [kind, rx, form] of KINDS) if (rx.test(t)) { if (called.some((c) => c.place === s.id && c.kind === kind)) break; called.push({ zone: z, place: s.id, name: s.name, kind, form, words: trim(t) }); break; } }
// the roads' props, by country: what the lore says moves on each road and what it leaves
const ROADS = {
  z3: { who: 'the peat-cutters and the Watch', makers: ['fen', 'watch'], lore: find(/peat-cutters?|cutters' (huts|banks)|peat sledge/i), props: [['a peat sledge\'s spilled load', 'peat-spill'], ['a withy basket, dropped', 'basket'], ['a staked withy marking soft ground', 'stake'], ['a rotted eel trap', 'basket'], ['a coil of rope, left', 'rope']] },
  z2: { who: 'the road\'s carriers (the Cinder Factors) and the lime trade', makers: ['bell'], lore: [...find(/\bcarriers?\b/i, 4), ...find(/handcart/i, 2), ...find(/spilled lime|sacks of lime/i, 2)], props: [['a carrier\'s lime sacks, one split', 'sacks-lime'], ['a handcart left tipped forward on its shafts', 'cart'], ['a barrel dropped on its side', 'barrel'], ['a pack saddle thrown down', 'saddle'], ['a stake with a rag tied on, a carriers\' mark', 'stake']] },
  z1: { who: 'the hewers, miners and drovers of the upper road', makers: ['citadel', 'seam'], lore: [...find(/\bhewers?\b/i, 3), ...find(/\bminers?\b/i, 2)], props: [['a dropped pick', 'tools'], ['a coil of rope', 'rope'], ['a broken lantern', 'lantern'], ['three stones set as a waymark', 'cairn3'], ['a slag-iron bar, fallen from a load', 'ingot']] },
};
// what each country's makers work in (data/things/catalogue.json), so a prop is made of its own country's stuff
const things = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/things/catalogue.json'), 'utf8')).things, mats = {};
for (const z in ROADS) mats[z] = [...new Set(things.filter((t) => ROADS[z].makers.includes(t.maker)).map((t) => t.material))].filter(Boolean).slice(0, 12);
fs.mkdirSync(path.join(ROOT, 'data/props'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data/props/lore.json'), JSON.stringify({ made: 'tools/gen_props.js', status: 'The words here are the sheets\' and the lore\'s own, found by search. A sheet line the region\'s own prop rules already draw is left out.', sheet_called: called, roads: Object.fromEntries(Object.entries(ROADS).map(([z, r]) => [z, { who: r.who, lore: r.lore }])), materials: mats }, null, 1));
const YARD = { z3: ['barrel', 'sacks-peat', 'crate', 'bench', 'hides', 'basket', 'pot'], z2: ['barrel', 'sacks-lime', 'crate', 'bench', 'bale', 'pot', 'lantern'], z1: ['barrel', 'sacks-salt', 'crate', 'bench', 'bale', 'tools', 'lantern'] };
fs.writeFileSync(path.join(ROOT, 'data/props/catalogue.json'), JSON.stringify({ made: 'tools/gen_props.js', status: 'All new and unruled: every form, size, colour, count and placing.',
  called, roads: Object.fromEntries(Object.entries(ROADS).map(([z, r]) => [z, { who: r.who, props: r.props.map(([what, form]) => ({ what, form })), every_m: [80, 140] }])), yards: { per_house: [3, 6], by_zone: YARD }, materials: mats }, null, 1));
const n = {}; for (const c of called) n[c.zone] = (n[c.zone] || 0) + 1; console.log('sheet-called', called.length, JSON.stringify(n), '| already drawn rules', drawnBy.length, '| road lore', Object.values(ROADS).map((r) => r.lore.length).join(','));
