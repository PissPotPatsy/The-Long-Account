// Builds data/structures/lore.json (what the sheets, the lore and the books say of each built place's state, with their own lines)
// and data/structures/catalogue.json (the state each is drawn in, and how much wear that means: new). Run: node tools/gen_struct.js.
// Sitting 125 (V8).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
const TEXTS = [...walk(path.join(ROOT, 'lore')), ...['z3', 'z2', 'z1'].map((z) => path.join(ROOT, 'data/books', z + '.md'))].filter((f) => fs.existsSync(f)).map((f) => ({ f: path.relative(ROOT, f), lines: fs.readFileSync(f, 'utf8').split('\n') }));
const trim = (s) => s.trim().replace(/\s+/g, ' ').replace(/\*\*/g, '').slice(0, 260);
// what each state is called, in words that are about a building and not about a fire or a person
const STATE = {
  burned: /\b(burn(ed|t) (out|down|through)|burned (roof|beams?|rafters?|house|hall|door)|charred (beams?|rafters?|timbers?|door|posts?)|scorch(ed)? (walls?|stone|door|lintel|beams?)|gutted|fire-black(ened)?|roof (was )?burned)\b/i,
  ruined: /\b(roofless|open to the sky|fallen in|fell in|collapsed|caved in|tumbled|in ruins?|ruined|broken walls?|walls? (is |are )?broken|roof (has )?gone|half[- ]fallen)\b/i,
  fought: /\b(barricade[ds]?|loopholes?|arrow[- ]?slits?|siege|stormed|retaken|retook|held against|goblin-held|goblins (held|hold|took)|fought (at|in|over|for)|the fight (at|in|for))\b/i,
  patched: /\b(patch(ed|es|ing)?|mended|repaired|shored|propped|re-?roofed|new thatch|new slates?)\b/i,
};
const regions = ['z3', 'z2', 'z1'].map((z) => ({ z, R: JSON.parse(fs.readFileSync(path.join(ROOT, 'data/regions', z + '.json'), 'utf8')) }));
const sheets = new Map(); for (const z of ['z3', 'z2', 'z1']) for (const s of ['', '-rooms']) { try { for (const it of [].concat(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/areas', z + s + '.json'), 'utf8')).sheets)) sheets.set(it.id, it); } catch (e) { /* none */ } }
const sheetText = (it) => [it.light, it.sound, it.smell, JSON.stringify(it.use || []), JSON.stringify(it.finds || [])].join(' | ');
const plans = []; for (const { z, R } of regions) for (const b of [...(R.buildings || []).map((b) => ({ ...b, t: 'building' })), ...(R.lands || []).map((L) => ({ ...L, t: 'land' })), ...(R.sites || []).map((s) => ({ ...s, t: 'site' }))]) { if (!b.plan || plans.some((p) => p.plan === b.plan && p.z === z)) continue; plans.push({ z, plan: b.plan, place: b.place, t: b.t }); }
const lore = plans.map(({ z, plan, place, t }) => { const ps = sheets.get(place) || {}, name = ps.name || plan, rooms = [...sheets.values()].filter((s) => s.id.startsWith(plan + '-')), found = [];
  for (const it of [ps, ...rooms]) { if (!it.id) continue; const tx = sheetText(it); for (const k in STATE) { const m = tx.match(new RegExp('.{0,70}' + STATE[k].source + '.{0,50}', 'i')); if (m) found.push({ state: k, from: 'sheet ' + it.id, text: trim(m[0]) }); } }
  const nm = name.replace(/^The /, ''), esc = nm.replace(/[.*+?^${}()|[\]\\']/g, '.');      /* a lore line counts only when the state's word stands within a short clause of the place's own name, or in its own table row */
  if (nm.length > 5) for (const { f, lines } of TEXTS) lines.forEach((l, i) => { if (!l.includes(nm)) return; for (const k of ['burned', 'ruined', 'fought']) { const rx = new RegExp(esc + '[^.;]{0,90}' + STATE[k].source + '|' + STATE[k].source + '[^.;]{0,90}' + esc, 'i'); if ((l.trim().startsWith('|') ? STATE[k].test(l) : rx.test(l)) && found.filter((q) => !q.from.startsWith('sheet')).length < 6) found.push({ state: k, from: f + ':' + (i + 1), text: trim(l) }); } });
  const lived = [ps, ...rooms].some((it) => (it.who || []).length);
  return { zone: z, plan, kind: t, place: place || null, name, lived, found }; });
fs.mkdirSync(path.join(ROOT, 'data/structures'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data/structures/lore.json'), JSON.stringify({ made: 'tools/gen_struct.js', status: 'The lines here are the sheets\' and the lore\'s own, found by search; which state a line points to is the search\'s reading, for ruling.', plans: lore }, null, 1));
// the state each is drawn in, by rule (new): burned over ruined over fought over patched; then lived-in is kept, the rest stand empty
const ORDER = ['burned', 'ruined', 'fought', 'patched'];
const WEAR = { // sag of the ridge (m), share of roof missing, patches, cracks per wall, scorch, rubble heaps (all new)
  kept: { sag: [0.03, 0.08], holes: 0, slipped: 0.02, patches: 0.06, cracks: 0.25, scorch: 0, rubble: 0 },
  patched: { sag: [0.05, 0.12], holes: 0.01, slipped: 0.04, patches: 0.14, cracks: 0.35, scorch: 0, rubble: 0.2 },
  empty: { sag: [0.12, 0.3], holes: 0.05, slipped: 0.08, patches: 0.02, cracks: 0.55, scorch: 0, rubble: 0.5 },
  fought: { sag: [0.06, 0.16], holes: 0.04, slipped: 0.06, patches: 0.08, cracks: 0.6, scorch: 0.5, rubble: 1 },
  ruined: { sag: [0.25, 0.5], holes: 0.14, slipped: 0.12, patches: 0, cracks: 0.8, scorch: 0.1, rubble: 1.5 },
  burned: { sag: [0.2, 0.4], holes: 0.12, slipped: 0.1, patches: 0, cracks: 0.7, scorch: 1, rubble: 1.2 },
};
const drawn = lore.map((p) => { const st = ORDER.find((k) => p.found.some((q) => q.state === k)) || (p.lived ? 'kept' : 'empty'); const also = [...new Set(p.found.map((q) => q.state))].filter((k) => k !== st); return { zone: p.zone, plan: p.plan, place: p.place, name: p.name, state: st, also, because: st === 'kept' || st === 'empty' ? (p.lived ? 'its sheets name people living there' : 'its sheets name nobody living there') : p.found.find((q) => q.state === st).from }; });
fs.writeFileSync(path.join(ROOT, 'data/structures/catalogue.json'), JSON.stringify({ made: 'tools/gen_struct.js', status: 'All new and unruled: the states by rule from lore.json, and every amount of wear.', wear: WEAR, plans: drawn, walls: { pen_and_fold_min_m: 1.3, why: 'a dry-stone fold or pen low enough for a sheep to clear is raised with a coping course (new: the height)' } }, null, 1));
const n = {}; for (const d of drawn) n[d.state] = (n[d.state] || 0) + 1; console.log('plans', drawn.length, JSON.stringify(n)); for (const d of drawn.filter((q) => !['kept', 'empty'].includes(q.state))) console.log(' ', d.zone, d.plan, d.state, '<-', d.because);
