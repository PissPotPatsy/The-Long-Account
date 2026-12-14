#!/usr/bin/env node
// M1. One frame for a whole zone, in metres, from the zone sheet's own data (design/floor-plans/data/zones.js).
// Scale: the sheet's note says 1 cell = 1 m, and a place's cell on the area sheet is 16 times its position on the
// zone sheet (z3-1: cell [400,10], sheet [25,0.63]), so one sheet unit is 16 m. A zone drawn on two sheets is one
// frame already: the second sheet's routes are the first's shifted by the sheet's width, so the first sheet's
// routes are used and the places' own cells give their positions. usage: node tools/gen_region.js z3
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), FP = path.join(R, 'design/floor-plans'), U = 16;
const zone = process.argv[2] || 'z3';
const window = { PLANS: [] };
for (const m of fs.readFileSync(path.join(FP, 'index.html'), 'utf8').matchAll(/<script src="(data\/[^"]+)"/g)) new Function('window', 'document', fs.readFileSync(path.join(FP, m[1]), 'utf8'))(window, {});
const plan = window.PLANS.find(p => p.id === 'zone-' + zone); if (!plan) { console.error('no zone sheet for ' + zone); process.exit(1); }
const sheets = JSON.parse(fs.readFileSync(path.join(R, 'data/areas', zone + '.json'))).sheets;
const ways = JSON.parse(fs.readFileSync(path.join(R, 'data/ways', zone + '.json')));
const lv = plan.levels[0];
const routes = lv.routes.map((r, i) => ({ id: 'r' + i, kind: r.k, pts: r.pts.map(p => [Math.round(p[0] * U * 10) / 10, Math.round(p[1] * U * 10) / 10]) }));
for (const r of routes) r.length = Math.round(r.pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - r.pts[i][0], p[1] - r.pts[i][1]), 0));
const places = sheets.map(s => { const w = ways.places[s.id] || {}; return { id: s.id, n: s.n, name: s.name, kind: s.kind, at: s.cell, into: w.into || null }; });
// how far each place stands from the nearest drawn route: a check on the frame, and a fact the game uses
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
for (const p of places) { let best = 1e9; for (const r of routes) for (let i = 1; i < r.pts.length; i++) best = Math.min(best, segDist(p.at, r.pts[i - 1], r.pts[i])); p.off_route = Math.round(best); }
// ---- buildings, from the floor plans' own data (M1 part two). A building is one level of a plan: its walls, doors,
// areas and marks, turned from drawing units to metres by the level's unit (or its note's "1 square = n m" over its
// grid step). What the plans do not say is set by rule here and is marked new in the output:
//  - where it stands: beside its place's nearest way, its outward door facing that way and 3 m clear of its edge;
//  - wall thickness: half the drawn stroke, between 0.2 and 0.9 m; height: the fabric's "n m walls", else 3 m;
//  - a door is 1.9 m high; the roof rises 1.4 m to a ridge along the longer side;
//  - an inner wall is timber unless it bounds an area whose key calls it stone; if the fabric says the partitions
//    burned, a timber wall stands only as a line of char on the floor.
const BUILD = [{ plan: 'watchhouse', level: 1, place: 'z3-11' }];
const WIDTH = { road: 5.0, track: 1.8 };
const nearestWay = (p) => { let best = null; for (const r of routes) { if (r.kind === 'listen') continue; for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)), q = [a[0] + t * dx, a[1] + t * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!best || d < best.d) best = { d, q, kind: r.kind, route: r.id }; } } return best; };
const buildings = [];
for (const B of BUILD) {
  const P = window.PLANS.find((x) => x.id === B.plan), L = P.levels[B.level], place = places.find((x) => x.id === B.place);
  const sq = /1 square = ([\d.]+) m/.exec(L.note || ''); const u = L.unit || (sq ? +sq[1] / (L.gridStep || 1) : 1);
  const outer = L.walls[0].pts, bx = outer.map((q) => q[0]), by = outer.map((q) => q[1]);
  const c0 = [(Math.min(...bx) + Math.max(...bx)) / 2, (Math.min(...by) + Math.max(...by)) / 2], M = (q) => [+((q[0] - c0[0]) * u).toFixed(3), +((q[1] - c0[1]) * u).toFixed(3)];
  const fab = P.fabric || {}, built = fab['How it is built'] || '', wallH = +((/([\d.]+) m walls/.exec(built) || [0, 3])[1]), burned = /partitions? (were |was )?burned/i.test(built);
  const keyOf = (z) => P.key.find((k) => k.z === z) || {};
  const stoneAreas = (L.areas || []).filter((a) => a.z && a.r && /\bstone\b/i.test((keyOf(a.z).look || '') + ' ' + (keyOf(a.z).d || ''))).map((a) => a.r);
  const onEdge = (a, b, r) => { const [x, y, w, h] = r, inX = (v) => v >= x - 0.01 && v <= x + w + 0.01, inY = (v) => v >= y - 0.01 && v <= y + h + 0.01;
    if (Math.abs(a[1] - b[1]) < 0.01) return (Math.abs(a[1] - y) < 0.01 || Math.abs(a[1] - y - h) < 0.01) && inX(a[0]) && inX(b[0]);
    if (Math.abs(a[0] - b[0]) < 0.01) return (Math.abs(a[0] - x) < 0.01 || Math.abs(a[0] - x - w) < 0.01) && inY(a[1]) && inY(b[1]); return false; };
  const doors = L.doors.map((d) => { const along = d.o === 'v' ? 'z' : 'x'; return { at: M(d.at), along, w: +(d.w * u).toFixed(3), kind: d.k, outer: false }; });
  const segs = [];
  L.walls.forEach((wl, wi) => { for (let i = 1; i < wl.pts.length; i++) { const a = wl.pts[i - 1], b = wl.pts[i];
    const outerWall = wi === 0, stone = outerWall || stoneAreas.some((r) => onEdge(a, b, r));
    segs.push({ a: M(a), b: M(b), thick: +Math.min(0.9, Math.max(0.2, (wl.w || 2) * u * 0.5)).toFixed(3), h: wallH, outer: outerWall, stands: stone || !burned, stuff: stone ? 'stone' : 'timber' }); } });
  // a door on a wall's line marks that wall; an outer door is the way in
  for (const d of doors) for (const g of segs) { const [a, b] = [g.a, g.b]; const vert = Math.abs(a[0] - b[0]) < 0.01; if ((d.along === 'z') !== vert) continue;
    const on = vert ? Math.abs(d.at[0] - a[0]) < 0.05 && d.at[1] >= Math.min(a[1], b[1]) && d.at[1] <= Math.max(a[1], b[1]) : Math.abs(d.at[1] - a[1]) < 0.05 && d.at[0] >= Math.min(a[0], b[0]) && d.at[0] <= Math.max(a[0], b[0]);
    if (on) { (g.doors = g.doors || []).push(d); if (g.outer) d.outer = true; } }
  const main = doors.find((d) => d.outer && d.kind === 'door') || doors.find((d) => d.outer);
  const halfX = (Math.max(...bx) - Math.min(...bx)) * u / 2, halfZ = (Math.max(...by) - Math.min(...by)) * u / 2;
  const nOut = main.along === 'z' ? [Math.sign(main.at[0]) || -1, 0] : [0, Math.sign(main.at[1]) || 1];
  const way = nearestWay(place.at), clear = (WIDTH[way.kind] || 2) / 2 + 3;
  const doorWorld = [way.q[0] - nOut[0] * clear, way.q[1] - nOut[1] * clear], at = [+(doorWorld[0] - main.at[0]).toFixed(2), +(doorWorld[1] - main.at[1]).toFixed(2)];
  const area = (a) => a.r ? { rect: [M([a.r[0], a.r[1]]), M([a.r[0] + a.r[2], a.r[1] + a.r[3]])] } : a.c ? { circle: [...M([a.c[0], a.c[1]]), +(a.c[2] * u).toFixed(2)] } : a.p ? { poly: a.p.map(M) } : {};
  buildings.push({ plan: P.id, name: P.name, level: L.name, place: place.id, at, half: [halfX, halfZ], unit: u, wall_h: wallH, door_h: 1.9, partitions_burned: burned,
    main_door: main, faces: way.route, walls: segs.map(({ a, b, thick, h, stands, stuff, outer }) => ({ a, b, thick, h, stands, stuff, outer })), doors,
    areas: (L.areas || []).map((a) => ({ z: a.z || null, room: a.z ? P.id + '-' + a.z : null, k: a.k, name: a.n || (a.z ? keyOf(a.z).n : null), ...area(a) })),
    marks: (L.marks || []).map((m) => ({ t: m.t, label: m.label || null, s: m.s || 1, ...(m.at ? { at: M(m.at) } : {}), ...(m.r ? { rect: [M([m.r[0], m.r[1]]), M([m.r[0] + m.r[2], m.r[1] + m.r[3]])] } : {}) })),
    text: (L.text || []).map((t) => ({ at: M(t.at), s: t.s })),
    fabric: { materials: fab.Materials || '', built, inside: fab.Inside || '', outside: fab.Outside || '', colours: fab.Colours || '' },
    new_here: 'Where it stands, wall thickness, door and roof height, and which inner walls are timber are set by rule (see tools/gen_region.js) and are new.' });
}
const xs = [...places.map(p => p.at[0]), ...routes.flatMap(r => r.pts.map(p => p[0]))], ys = [...places.map(p => p.at[1]), ...routes.flatMap(r => r.pts.map(p => p[1]))];
const out = { made: 'tools/gen_region.js', zone, name: plan.name, scale: 'metres; one sheet unit is 16 m; a place stands at its own cell', ground: lv.ground,
  bounds: { x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)] }, routes, places, buildings,
  not_in_the_sheet: 'The zone sheet draws routes and places only. Water, reed and the lie of the ground are laid by rule in the game and are new.' };
fs.mkdirSync(path.join(R, 'data/regions'), { recursive: true });
fs.writeFileSync(path.join(R, 'data/regions', zone + '.json'), JSON.stringify(out));
const k = {}; for (const r of routes) k[r.kind] = (k[r.kind] || 0) + r.length;
for (const b of buildings) console.log('building', b.plan, 'at', JSON.stringify(b.at), 'walls', b.walls.length, 'standing', b.walls.filter((w) => w.stands).length, 'doors', b.doors.length, 'marks', b.marks.length, 'main door', JSON.stringify(b.main_door));
console.log('region', zone, 'places', places.length, 'routes', routes.length, JSON.stringify(k), 'bounds', JSON.stringify(out.bounds), 'places more than 60 m from any route:', places.filter(p => p.off_route > 60).map(p => p.id + ':' + p.off_route).join(' ') || 'none');
