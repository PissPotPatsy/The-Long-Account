// Builds data/weather/system.json: how the six weathers come and go in this game (O56, sitting 129), with the lore's own words beside
// each rule. The weathers and their numbers stay in data/weather/fen.json. Run: node tools/gen_weather.js.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
const LORE = walk(path.join(ROOT, 'lore')).map((f) => ({ f: path.relative(ROOT, f), lines: fs.readFileSync(f, 'utf8').split('\n') }));
const trim = (s) => String(s).trim().replace(/\s+/g, ' ').replace(/\*\*/g, '').slice(0, 240);
const find = (rx, n = 2) => { const out = []; for (const { f, lines } of LORE) lines.forEach((l, i) => { if (out.length < n && rx.test(l)) out.push({ file: f, line: i + 1, text: trim(l) }); }); return out; };
const W = ['ashfall', 'miasma', 'sleet', 'hoarfrost', 'squall', 'calm'];
const sys = {
  made: 'tools/gen_weather.js',
  status: 'Every quoted line is the lore\'s, found by search. Every number, weight, length, cue line that is not quoted, and every spoken line is new and unruled (O56 approves the direction).',
  owner: 'O56: "Do not put it on a cycle thats predictable and on a revolving door of weather. Use the lore and randomize it however you see fit. Some ends quick, some last awhile and some last for days."',
  // the rhyme is the lore's; the lore itself calls it "a rule of thumb, not a calendar" and says a weather "holds for hours or days"
  rhyme: { lore: [...find(/Fog follows ash, sleet follows fog/, 1), ...find(/rule of thumb, not a calendar/, 1), ...find(/holds for hours or days/, 1)],
    rule: 'The next weather is drawn by weight: the rhyme\'s next is likeliest, the ordinary ash next, and any other can come. A weather never follows itself.' },
  follows: {      /* weights for what comes after each weather (new) */
    ashfall: { miasma: 46, sleet: 18, hoarfrost: 12, squall: 12, calm: 12 },
    miasma: { sleet: 44, ashfall: 30, hoarfrost: 10, calm: 10, squall: 6 },
    sleet: { hoarfrost: 42, ashfall: 30, miasma: 14, squall: 8, calm: 6 },
    hoarfrost: { squall: 40, ashfall: 30, calm: 16, sleet: 8, miasma: 6 },
    squall: { calm: 46, ashfall: 34, sleet: 10, hoarfrost: 6, miasma: 4 },
    calm: { ashfall: 56, miasma: 14, hoarfrost: 12, sleet: 10, squall: 8 } },
  // how long a spell holds, in the game's hours (the clock runs an hour a minute while walking): four kinds, each weather its own odds
  kinds: { quick: [0.4, 1.5], while: [2, 8], long: [10, 24], days: [30, 72] },
  spells: { ashfall: { quick: 10, while: 45, long: 35, days: 10 }, miasma: { quick: 25, while: 50, long: 20, days: 5 }, sleet: { quick: 35, while: 45, long: 18, days: 2 },
    hoarfrost: { quick: 10, while: 30, long: 35, days: 25 }, squall: { quick: 50, while: 42, long: 8, days: 0 }, calm: { quick: 20, while: 35, long: 25, days: 20 } },
  spells_why: [...find(/A weather holds for hours or days|In the world a weather holds for hours or days/, 1), ...find(/settles over the mouth and does not lift/, 1)],
  blend_hours: 0.25, cue_hours: 0.35,
  // where: the uplands are not the fen; and the season
  countries: { fen: { miasma: 1.2, squall: 1.2 }, z2: { miasma: 0.6, squall: 0.8, hoarfrost: 1.2 }, z1: { miasma: 0.4, squall: 0.8, hoarfrost: 1.5, calm: 1.2 } },
  countries_why: [...find(/It rises off the marsh, not out of the sky/, 1), ...find(/comes down off the uplands it fans the underburn/, 1), ...find(/Quarry folk at\s*$|stone weather/, 1)],
  seasons: { winter: { hoarfrost: 1.4, sleet: 1.3, miasma: 0.8 }, thaw: { miasma: 1.4, sleet: 1.1, hoarfrost: 0.5 } },
  // the cue before each change: the lore's where it gives one, else new
  cues: {
    ashfall: { say: 'The flakes thicken.', source: 'new' },
    miasma: { say: 'A green-grey layer rises off the marsh, to the knee.', source: 'lore', lore: find(/first a green-grey layer to the\s*$|green-grey layer to the knee/, 1) },
    sleet: { say: 'The wind turns raw and wet.', source: 'new' },
    hoarfrost: { say: 'The ash stops. The sky begins to clear.', source: 'lore', lore: find(/\*\*What it is like\.\*\* The ash stops/, 1) },
    squall: { say: 'The ash tastes of iron, and the bank is breathing.', source: 'lore', lore: [...find(/ash tasting of iron means a squall/, 1), ...find(/the bank is\s*$|bank is \*\*breathing\*\*/, 1)] },
    calm: { say: 'The flakes fall straight down.', source: 'lore', lore: find(/ash falling straight down means/, 1) } },
  // the party, when one of them notices (new lines; the folk names and sayings in them are the lore's, named in 'uses')
  party: {
    ashfall: [[{ who: 'merrick', say: 'Grey weather again.' }, { who: 'edda', say: 'The sift. Sweep a roof while it lasts.' }], [{ who: 'rafe', say: 'The ordinary. Keep watching anyway.' }], [{ who: 'edda', say: 'The Keeper\'s blanket, the hedge-priests call it.' }, { who: 'merrick', say: 'The cleaners called it worse.' }]],
    miasma: [[{ who: 'edda', say: 'The green. Hand on the shoulder in front.' }, { who: 'rafe', say: 'Here.' }, { who: 'merrick', say: 'Still.' }], [{ who: 'merrick', say: 'Fen-breath. You can taste the pits in it.' }], [{ who: 'rafe', say: 'Short calls from here. Here, still, back.' }]],
    sleet: [[{ who: 'merrick', say: 'The grease. Feet wide.' }], [{ who: 'edda', say: 'Torch under the cloak. It\'s a torch-drowner.' }, { who: 'rafe', say: 'Count the fuel.' }], [{ who: 'rafe', say: 'Short steps. A cart goes to grease on this.' }]],
    hoarfrost: [[{ who: 'edda', say: 'The glass. Walk the verge, not the road.' }], [{ who: 'merrick', say: 'The ringing. Every step carries now.' }, { who: 'rafe', say: 'Then we choose our ground before we need it.' }], [{ who: 'rafe', say: 'Moon-frost. Do not run on it.' }]],
    squall: [[{ who: 'merrick', say: 'The bank\'s breathing. Red wind coming.' }], [{ who: 'edda', say: 'Underburn weather. Hand signs once it\'s on us.' }], [{ who: 'rafe', say: 'Fire-wind. Nobody will hear a thing in it, us or them.' }]],
    calm: [[{ who: 'rafe', say: '(a flat hand, held still)' }], [{ who: 'edda', say: '(a finger to her lips; then still)' }], [{ who: 'merrick', say: '(he sets his feet and does not move)' }]] },
  party_uses: { ashfall: 'grey weather, the sift, the Keeper\'s blanket (folk names)', miasma: 'the green, fen-breath (folk names); here, still, back (the fog calls)', sleet: 'the grease, the torch-drowner, a cart goes to grease (folk names)',
    hoarfrost: 'the glass, the ringing, moon-frost (folk names); walk the verges; do not run (the book)', squall: 'the bank is breathing, the red wind, underburn weather, fire-wind (folk names); hand signs', calm: 'nobody speaks: the Signs (data/talk/party.json); "When the wind stops, so do you."' },
  when_spoken: { squall: 'at the cue (nothing is heard once it is on)', calm: 'at the cue, as signs (nobody speaks in it)', other: 'when it has set in' },
  // people within earshot, the fen's and the road's folk (new lines; the folk names are the lore's)
  heard: {
    ashfall: ['Grey weather. Get the roof swept.', 'The sift again. Skim the water before it settles.'],
    miasma: ['The green\'s up. Rope up or stay in.', 'Tie the bell\'s tongue. Ring it once if someone\'s out.'],
    sleet: ['Grease on the road. Mind the carts.', 'Stores, now. The rats will be in.'],
    hoarfrost: ['Sacking on the boots. It\'s the glass out there.', 'Bright cold. Speak low.'],
    squall: ['Wet the thatch! Bucket by the door!', 'Red wind. Every flame out under straw.'],
    calm: ['(a hand raised, held still)', '(a child hushed with a hand)'] },
  // who is abroad (the bestiary's table): for the kinds the game draws as hunters, the weathers they are out in
  abroad: { greymaw: ['ashfall', 'miasma', 'hoarfrost'], goblin: ['ashfall'], boar: ['squall'] },
  abroad_lore: Object.fromEntries(W.map((w) => [w, null])),
  // drying: how fast the wet goes off each ground once the weather lets it (new), in seconds of play at the ordinary rate
  dry: { fast: { seconds: 120, ground: ['stone', 'dressed and dry walls', 'roofs', 'boards', 'scree and slopes', 'the paved road'] },
    mid: { seconds: 300, ground: ['turf', 'grass', 'wood and cloth', 'the paved road\'s ruts'] },
    slow: { seconds: 900, ground: ['peat', 'reed litter', 'the tracks\' mud', 'hollows', 'the fen\'s wet ground'] },
    by_weather: { squall: 4, ashfall: 1.8, calm: 1.2, miasma: 0.6, hoarfrost: 0.3, sleet: 0 } },
  dry_why: [...find(/Every roof is swept the moment it stops/, 1), ...find(/the dust is in the mud/, 1)],
  // the story's weather at its beats (the books' own words); a staged beat already setting its weather keeps doing so
  story: [
    { beat: 'W7', weather: 'squall', hold: [2, 4], book: 'The Causeway pack and its old leader, fought in a cinder-squall with salt as the lure. (Novel, chapter 7.)' },
    { beat: 'W20', weather: 'calm', hold: [6, 12], book: 'Forty orks cross the Causeway in a Dead Calm, going south. (Novel, chapter 20.)' }],
  story_thaw: [...find(/leaving at night in Dead Calms/, 1), ...find(/settles over the mouth and does not lift/, 1)]
};
const fen = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/weather/fen.json'), 'utf8'));
for (const w of W) sys.abroad_lore[w] = { out: fen.weathers[w].out, gone: fen.weathers[w].gone };
// a check: every weather has its follows, its spells, its cue, its lines
for (const w of W) for (const k of ['follows', 'spells', 'cues', 'party', 'heard']) if (!sys[k][w]) throw new Error(k + ' lacks ' + w);
for (const w of W) { const f = sys.follows[w]; if (f[w]) throw new Error(w + ' follows itself'); }
fs.writeFileSync(path.join(ROOT, 'data/weather/system.json'), JSON.stringify(sys, null, 1) + '\n');
const ev = (w) => { const s = sys.spells[w], t = s.quick + s.while + s.long + s.days, m = (k) => (sys.kinds[k][0] + sys.kinds[k][1]) / 2; return ((s.quick * m('quick') + s.while * m('while') + s.long * m('long') + s.days * m('days')) / t).toFixed(1); };
console.log('weathers', W.length, '| mean spell (game hours):', W.map((w) => w + ' ' + ev(w)).join(', '), '| lore lines', [sys.rhyme.lore, sys.spells_why, sys.countries_why, sys.dry_why, sys.story_thaw, ...W.map((w) => sys.cues[w].lore || [])].flat().length);
