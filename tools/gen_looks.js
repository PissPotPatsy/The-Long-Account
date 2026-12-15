// Builds lore/people-additions/looks.md (the readable page) from data/looks/*.json (O52: every named person described, then drawn).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'data', 'looks'), order = ['z3', 'z4', 'z4b', 'z2', 'z1', 'z7', 'z5', 'z6', 'novel', 'others'];
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort((a, b) => (order.indexOf(a.slice(0, -5)) + 99) % 99 - (order.indexOf(b.slice(0, -5)) + 99) % 99);
const ZN = { z3: 'Z3, the Watchhouse and the Causeway', z2: 'Z2, the Bell Road', z1: 'Z1, the highland edge', z4: 'Z4, the Blackfen', z4b: 'Z4b, the Measures', novel: 'People of the novel', others: 'Others' };
let n = 0, out = ['# How they look', '', 'Written under **O52** (the owner, 2026-12-15, 01:07: "Come up with a full description of each character that doesn\'t have one add it to the story somewhere then render their faces and however else they look"). Every fact the lore gives is kept and named under each entry; everything else is Claude\'s, approved in advance by that ruling. The data the game draws from is `data/looks/`; this page is built from it by `tools/gen_looks.js`.', ''];
const all = {};
// what the description says they wear and carry, as colours and kinds the 3D builder draws (an explicit "wear" in the data wins)
const COL = [[/rust|red\b/, '#8f3d24'], [/madder/, '#7a3a30'], [/blue-grey/, '#4a5260'], [/blue|woad/, '#3b5070'], [/grey-green/, '#5e6650'], [/green/, '#4d6544'], [/oatmeal|undyed|white|pale/, '#b4a890'], [/ochre|yellow/, '#a97a2e'],
  [/black|soot/, '#2a2826'], [/dark/, '#3a3632'], [/grey|gray/, '#6b6e70'], [/brown|peat/, '#5a4634'], [/sackcloth|canvas/, '#8a7f66'], [/oiled|oilskin|waxed|tarred/, '#3c3a32'], [/sheepskin|fleece/, '#b8a888'],
  [/fur|fox/, '#8a5a34'], [/leather|hide|eelskin|kid/, '#5c4331'], [/plaid/, '#6a4a3a'], [/wool/, '#6b6f62']];
const colOf = (t, dflt) => { for (const [re, c] of COL) if (re.test(t)) return c; return dflt; };
function derive(p) { const d = (p.dress || '').toLowerCase(), c = (p.carries || '').toLowerCase().replace(/tally sticks?|nothing[^.;]*|behind (her|his) ear/g, ''), w = { coat: null, under: null, legs: '#4a4640', apron: null, scarf: null, kerchief: null, cloak: null, mail: false, coatLen: null, bib: false, hood: false };
  for (const ph of d.split(/[,;.]| over | under | and /)) { const t = ph.trim(); if (!t) continue;
    if (/apron|bib|tabard/.test(t)) { w.apron = colOf(t, '#5c4331'); if (/bib/.test(t)) w.bib = true; continue; }
    if (/shawl|scarf|muffler|neckcloth|wrap/.test(t)) { w.scarf = w.scarf || colOf(t, '#6b6e70'); continue; }
    if (/kerchief|hood|cap\b|hat|cloth over the hair|hair/.test(t)) { w.kerchief = w.kerchief || colOf(t, '#5a4a3a'); if (/hood/.test(t)) w.hood = true; continue; }
    if (/cloak|cape|plaid/.test(t)) { w.cloak = w.cloak || colOf(t, '#444b52'); continue; }
    if (/mail|ringed/.test(t)) { w.mail = true; continue; }
    if (/breeches|leggings|gaiters|trousers|puttees|waders/.test(t)) { w.legs = colOf(t, w.legs); continue; }
    if (/coat|jacket|jerkin|smock|habit|dress|jack|surcoat|gown|vest|jersey|shirt|skirts|sacking|rags?\b|layers/.test(t)) { const col = colOf(t, '#6b6f62'); if (!w.coat) w.coat = col; else if (!w.under) w.under = col;
      if (/long|gown|habit|dress|skirts/.test(t)) w.coatLen = 0.98; else if (/short|cut clear/.test(t)) w.coatLen = 0.5; } }
  // undyed or unnamed cloth is drawn from the sheep's own shades and the common dyes, a different one for each person (sitting 100, new)
  const H = [...p.key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7), NAT = ['#6b6f62', '#7a6a52', '#5a5248', '#8a7f66', '#4e4a44', '#6a5a48', '#5e6650', '#7a5a40', '#4a5260', '#6e4a3a', '#5c5a4e', '#8a7a5a'];
  if (!w.coat || w.coat === '#6b6f62') w.coat = NAT[H % NAT.length];
  if (!w.under || w.under === w.coat) w.under = ['#b4a890', '#9a907a', '#7a7262', '#a89878'][(H >> 4) % 4];
  if (w.legs === '#4a4640') w.legs = ['#4a4640', '#3e3a34', '#57503f', '#45403a', '#5a4a3a'][(H >> 7) % 5];
  const kit = { right: null, left: null, back: null }, K = [[/\bswords?\b/, 'sword'], [/\b(spear|pike)s?\b/, 'spear'], [/\bcrossbow\b/, 'crossbow'], [/\b(great |short )?bow\b/, 'bow'], [/\b(knife|dagger|awl|chisel)s?\b/, 'dagger'], [/\baxe\b/, 'axe'], [/\b(maul|hammer|mallet)s?\b/, 'maul'],
    [/\b(crook|staff|stick|pole|rod|goad|probe|hook|club|cudgel)\b/, 'staff'], [/\bpail\b/, 'pail'], [/\b(jar|pot|tin|dish)\b/, 'jar'], [/\b(board|slate|ledger|book|case)\b/, 'board']];
  for (const [re, k] of K) if (re.test(c)) { if (!kit.right) kit.right = k; else if (!kit.left && k !== kit.right) kit.left = k; }
  if (/\bframe\b/.test(c)) kit.back = 'frame'; else if (/\b(satchel|bag)\b/.test(c)) kit.back = 'satchel'; else if (/\bdesk\b/.test(c)) kit.back = 'desk';
  if (/\b(shield|targe|buckler)\b/.test(c)) kit.left = 'shield'; if (kit.right === 'bow') { kit.back = kit.back || null; }
  const b = (p.build || '').toLowerCase(), thin = /thin|lean|slight|spare|wiry|underfed|frail|wasted|narrow|gaunt|small/.test(b) ? 0.87 : /big|heavy|broad|stout|powerful|stocky|square|bull|well-fed|solid|raw-boned|hard|wide/.test(b) ? 1.13 : /strong|sturdy|athletic|soldierly|weathered/.test(b) ? 1.05 : 1;
  return { ...w, kit, thin, stoop: /stoop|bent/.test(b) ? 0.25 : 0, mk: marksOf(p) }; }
// the marks the 3D builder draws, read from the description's own words (sitting 100, the deep polish). Every mark here is one the entry names.
function marksOf(p) { const m = (p.marks || []).join(' ; ').toLowerCase(), all = [m, p.text, p.dress, p.carries].join(' ; ').toLowerCase(), k = {};
  const T = (re, t = m) => re.test(t);
  if (T(/no eyebrows|hairless brows/)) k.nobrows = 1; if (T(/nick through the left eyebrow/)) k.browNick = 1;
  if (T(/scar through the stubble on the jaw/)) k.jawScar = 1; if (T(/seam pulling the left side of his mouth/)) k.seam = 1;
  if (T(/torn at the rim|ear torn|nicked left ear|split ear/)) k.tornEar = 1; if (T(/scar on one cheek|salt scar/)) k.cheekScar = 1; if (T(/burn on one cheek/)) k.cheekBurn = 1;
  if (T(/scar across the bridge of the nose/)) k.noseScar = 1; if (T(/flattened nose/)) k.flatNose = 1; if (T(/burn below the lip/)) k.lipBurn = 1; if (T(/frost-scarred/)) k.frost = 1;
  if (T(/tattooed in rows of small dots/)) k.dots = 1; if (T(/tattooed lines on the chin/)) k.chinTat = 1; if (T(/spectacles/, all)) k.specs = 1;
  if (T(/one eye paler/)) k.oddEye = 1; if (T(/milk-white eyes/)) k.milkEyes = 1;
  if (T(/soot in the creases of the face|lamp-soot in the lines of her face|smoke-dark face|soot in the lines/)) k.grime = 'soot'; if (T(/stone dust in every line of the face/)) k.grime = 'dust'; if (T(/floured to the eyebrows/)) k.grime = 'flour';
  if (T(/wind-red|wind-reddened|red with wind|ruddy|flush|cough's colour|wind-chapped|wind-cut|windburn|burned brown by salt/) || T(/ruddy|red-faced|weathered red/, (p.text || '').toLowerCase())) k.ruddy = 1;
  if (T(/pale from the dark|pale as a root/)) k.pale = 1; if (T(/freckle/, all)) k.freckles = 1;
  k.hands = T(/ink/) ? '#2c2c3a' : T(/lime-white|lime-burned|lime burns|mortar|stone dust in the lines of the hands/) ? '#d6d2c6' : T(/soot-black|soot to the elbow|pitch-black|oil-dark|oil-slick|grease|tar on his hands/) ? '#2e2a24' : T(/red arms|red hands|wet-chapped|red, wet/) ? '#b0604a' : T(/earth under|soil in/) ? '#5a4634' : T(/burn|burned|scarred forearms|pitted forearms/) ? '#c08a78' : null;
  if (!k.hands) delete k.hands;
  const fg = m.match(/(two|three) fingers of the left hand gone/); if (fg) k.fingersGone = fg[1] === 'two' ? 2 : 3;
  if (T(/wooden leg below the right knee/)) k.peg = 'R';
  if (p.beard) k.beardLen = /long (\w+ )?beard|beard (to|down)|great beard|full beard/.test(all) ? 0.032 : /(clipped|short|trim|neat)\w* (\w+ )?beard|beard (clipped|kept|trimmed)|singed short/.test(all) ? 0.009 : 0.017;
  return k; }
for (const f of files) { const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), z = f.slice(0, -5); out.push(`## ${ZN[z] || z}`, '');
  for (const p of d.people) { n++; if (all[p.key]) throw new Error(`two people share the key ${p.key}: ${all[p.key].name} and ${p.name}`); all[p.key] = { ...p, wear: { ...derive(p), ...(p.wear || {}) } }; out.push(`### ${p.name}`, '', p.text, '', `- **Age, height, build:** about ${p.age}; ${p.h.toFixed(2)} m; ${p.build}.`, `- **Dress:** ${p.dress}`, `- **Carries:** ${p.carries}`);
    if (p.marks && p.marks.length) out.push(`- **Marks:** ${p.marks.join('; ')}.`); out.push(`- **Manner:** ${p.manner}`, `- **Voice:** ${p.voice}`, `- **From the lore:** ${p.from.replace(/^the lore: /, "")}.`, ''); } }
out.splice(4, 0, `**${n} people.**`, '');
fs.writeFileSync(path.join(__dirname, '..', 'lore', 'people-additions', 'looks.md'), out.join('\n'));
// the game's copy: a module the 3D builder imports (no build step: this file is committed as written)
fs.writeFileSync(path.join(__dirname, '..', 'game', 'js', 'people-looks.js'), '// Built by tools/gen_looks.js from data/looks/ (O52). Do not edit by hand.\nexport const PEOPLE = ' + JSON.stringify(all) + ';\n');
console.log(n + ' people');
