// Plays the Causeway test fight many times by rule, to see that it ends and how it tends to go.
// usage: node tools/play_fight.js [fights] [formation]     (reads data/slice/causeway-fight.json)
const fs = require('fs'), path = require('path');
(async () => {
  const { Fight, makeRng } = await import(path.join(__dirname, '..', 'game', 'js', 'fight.js'));
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'slice', 'causeway-fight.json'), 'utf8'));
  if (process.argv[3]) data.form = process.argv[3];   // file (default), wall, wedge or ring
  // usage: node tools/play_fight.js [fights] [formation] [level]: the party at a level, with its hit points, bonus and gains
  if (process.argv[4]) { const { Levels } = await import(path.join(__dirname, '..', 'game', 'js', 'levels.js')); const L = new Levels(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'rules', 'levels.json'))), JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'rules', 'walks.json'))).ways);
    const lv = +process.argv[4]; for (const id in L.who) { L.who[id].level = lv; } data.party = data.party.map((u) => { const g = L.grown(u.id); return { ...u, hp: u.hp + g.hp, atk: u.atk + g.atk, gains: L.gains(u.id) }; }); console.error('party at level', lv, JSON.stringify(data.party.map((u) => [u.id, u.hp, u.atk, u.gains]))); }
  const N = +process.argv[2] || 400; let won = 0, lost = 0, stuck = 0, time = 0, costs = 0, hangs = 0; let sample = null;
  for (let i = 0; i < N; i++) {
    const rng = makeRng(1000 + i), f = new Fight(data, rng); let guard = 0;
    while (!f.over && guard++ < 20000) {
      const id = f.tick(0.1); if (!id) continue;
      const ops = f.options(id).filter((o) => !o.why && o.targets.length); const pick = (a) => ops.find((o) => o.id === a);
      let o;
      const eddaBehind = f.flanker();
      if (pick('hang') && rng() < 0.9) { o = pick('hang'); hangs++; }
      else if (id === 'edda') o = (!f.called && f.enemies.some((e) => !e.down && e.flank === 1)) ? pick('call') : (eddaBehind && rng() < 0.5 ? pick('set') : pick('swing') || pick('set'));
      else if (id === 'merrick') o = (f.engaged() && f.engaged().shield && !f.engaged().shieldDown && !f.engaged().shieldBroken) ? pick('hook') : (pick('over') || pick('hook'));
      else o = rng() < 0.2 ? pick('guard') : (pick('thrust') || pick('guard'));
      if (!o) o = pick('hold');
      f.act(id, o.id, o.targets[Math.floor(rng() * o.targets.length)]);
    }
    if (!f.over) stuck++; else { if (f.over.result === 'won') { won++; if (!/Nobody/.test(f.over.costs[0])) costs++; } else lost++; time += f.time; }
    if (i === 0) sample = f.events.filter((e) => !e.quiet).map((e) => e.t === 'attack' ? `${e.time.toFixed(1)}s ${e.from} ${e.name} ${e.to}: ${e.roll}${e.adv ? 'a' : ''} -> ${e.total} vs ${e.ac} ${e.hit ? 'hit ' + e.dmg : 'miss'}` : `${e.time.toFixed(1)}s ${e.t} ${e.text || e.id || e.result || ''}`);
  }
  console.log(sample.join('\n'));
  console.log(JSON.stringify({ fights: N, won, lost, stuck, avgSeconds: +(time / (won + lost)).toFixed(1), wonWithACost: costs, hangs }));
})();
