// Checks the hour (sitting 69): game/js/sun.js gives the calendar's year of coal, coin and clear days (CANON O8,
// lore/the-calendar.md), and its parts of the day are data/rules/the-hours.json's. Exit 1 on any difference.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
(async () => {
  const tmp = path.join(require('os').tmpdir(), 'sun-check.mjs'); fs.copyFileSync(path.join(root, 'game/js/sun.js'), tmp);
  const sun = await import(tmp), H = JSON.parse(fs.readFileSync(path.join(root, 'data/rules/the-hours.json'), 'utf8')); let bad = 0;
  const n = { coal: 0, coin: 0, clear: 0 }; for (let d = 0; d <= 371; d++) n[sun.kind(d)]++;
  for (const k of ['coal', 'coin', 'clear']) if (n[k] !== H.sun.year[k]) { bad++; console.log(`year: ${k} ${n[k]}, the calendar says ${H.sun.year[k]}`); }
  for (const p of H.parts) { const mid = p.from < p.to ? (p.from + p.to) / 2 : (p.from + p.to + 24) / 2 % 24; for (const h of [p.from, mid, (p.to + 23.99) % 24]) if (sun.part(h) !== p.part) { bad++; console.log(`hour ${h}: ${sun.part(h)}, the data says ${p.part}`); } }
  const f = sun.face(0, 0.5); if (f.kind !== 'coal' || f.coal !== 1) { bad++; console.log('day 0 is not a coal day'); }
  for (const [w, p, want] of [['night', 'night', true], ['night', 'day', false], ['dawn, dusk', 'dusk', true], ['always', 'night', true], ['when the fire is left', 'day', true]]) if (sun.holds(w, p) !== want) { bad++; console.log(`holds(${w}, ${p}) should be ${want}`); }
  console.log(`year: ${n.coal} coal, ${n.coin} coin, ${n.clear} clear; parts ${H.parts.length}; ${bad ? bad + ' differences' : 'all agree'}`); process.exit(bad ? 1 : 0);
})();
