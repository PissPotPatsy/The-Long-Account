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
const xs = [...places.map(p => p.at[0]), ...routes.flatMap(r => r.pts.map(p => p[0]))], ys = [...places.map(p => p.at[1]), ...routes.flatMap(r => r.pts.map(p => p[1]))];
const out = { made: 'tools/gen_region.js', zone, name: plan.name, scale: 'metres; one sheet unit is 16 m; a place stands at its own cell', ground: lv.ground,
  bounds: { x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)] }, routes, places,
  not_in_the_sheet: 'The zone sheet draws routes and places only. Water, reed and the lie of the ground are laid by rule in the game and are new.' };
fs.mkdirSync(path.join(R, 'data/regions'), { recursive: true });
fs.writeFileSync(path.join(R, 'data/regions', zone + '.json'), JSON.stringify(out));
const k = {}; for (const r of routes) k[r.kind] = (k[r.kind] || 0) + r.length;
console.log('region', zone, 'places', places.length, 'routes', routes.length, JSON.stringify(k), 'bounds', JSON.stringify(out.bounds), 'places more than 60 m from any route:', places.filter(p => p.off_route > 60).map(p => p.id + ':' + p.off_route).join(' ') || 'none');
