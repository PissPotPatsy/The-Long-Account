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
// places the owner's rulings move (O41), each set a distance from one place toward another (new: the line is by rule)
const MOVES = { z2: [{ id: 'z2-14', from: 'z2-15', toward: 'z2-10', d: 12, why: 'O41: the atlas counts the third pier 12 m in from the south mouth' }, { id: 'z2-13', from: 'z2-15', toward: 'z2-10', d: 22, why: 'O41: the fifth pier 22 m in' }] };
for (const mv of MOVES[zone] || []) { const p = places.find((q) => q.id === mv.id), a = places.find((q) => q.id === mv.from).at, b = places.find((q) => q.id === mv.toward).at, l = Math.hypot(b[0] - a[0], b[1] - a[1]);      // the Roofed Mile runs straight between its two mouths, and is no route of the sheet's
  p.moved = { from: p.at, why: mv.why }; p.at = [Math.round((a[0] + (b[0] - a[0]) * mv.d / l) * 10) / 10, Math.round((a[1] + (b[1] - a[1]) * mv.d / l) * 10) / 10]; }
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
const BUILD = [
  { plan: 'watchhouse', level: 1, place: 'z3-11', room: 'watchhouse-5', yard: 'watchhouse-3', roof: true },
  // the toll house: the road runs through it, between two gates. Placed astride the road with its street on the road's
  // line. The gates are drawn 1 m wide, but the sheet's caption says carts passed under the arch and its street is 3 m,
  // so the arches are the street's width and 2.8 m high (new).
  { plan: 'causeway', level: 2, place: 'z3-36', room: 'causeway-7', astride: true, roof: true, door_h: 2.8, gateToStreet: true },
  // the Causeway tower, one room to a floor, drawn side by side: four floors of the same square, 3.4 m each (new). No
  // roof (the fabric: "the roof is gone"). The door is stopped with stone; the way in is the culvert's arch on the fen
  // side, half under water, drawn here as a low arch in the north wall at the stair's head (where, is new). The iron
  // door of the salt store is drawn without walls round the store; they are added on the store's edges (new).
  { plan: 'causeway', level: 1, place: 'z3-24', room: 'causeway-3', yard: 'causeway-2', roof: false, floorH: 3.4, floors: [[4, 8], [33, 8], [62, 8], [91, 8]], size: [24, 24],
    stair: [7.6, 11.6], waterGate: { at: [22, 8], w: 2.5, h: 3.2, room: 'causeway-4' },
    addWalls: [{ floor: 1, pts: [[36, 22], [46, 22], [46, 30], [36, 30], [36, 22]], w: 1.6 }],
    names: ['Ground floor: the guardroom', 'First floor: the armoury and the salt store', 'Second floor: the muster room', 'The top: the bell-loft beam'] },
  // Saint Ebbe's: one long stone box with the vestry and its oil store at the east end. The line between them and the
  // nave is not drawn, only the vestry's door in it; the wall is added along it (new).
  { plan: 'corpseway', level: 1, place: 'z3-33', room: 'corpseway-6', roof: true, addWalls: [{ floor: 0, pts: [[42, 12], [42, 24]], w: 1.6 }] },
  // the Bell-Tender's House (Z2, M2 part one). The sheet draws the road across its foot; on the zone sheet the road runs
  // north and south, so the sheet is laid a quarter turn (its north to the west, its east to the north), the house on
  // the road's west side just south of the junction, where the quarry branch going east is clear of it, and set 6 m
  // further west so the bell's frame stands on the verge where the road bends (new: the turn and the setting). The
  // chimney smokes; the chapel is a heap with its tower's stump; the bell sits low in its frame in the yard.
  { plan: 'bell-tender', level: 0, place: 'z2-20', room: 'bell-tender-3', yard: 'bell-tender-2', roof: true, turn: -1, anchor: [54, 34], shift: [-6, 0] },
  // Darnel Cross (Z2): the inn on its corner of the crossroads, as drawn, the sheet's crossing set on the Bell Road where
  // the drove road leaves it (new: the setting). Its wall height is not given; 3 m by the rule.
  { plan: 'darnel-cross', level: 0, place: 'z2-33', room: 'darnel-cross-2', yard: 'darnel-cross-4', roof: true, anchor: [29, 21] },
];
// a sheet laid a quarter turn (a turn, never a mirror): turn 1 puts its north to the east, turn -1 its north to the west
const turnPt = (L, t, q) => t === 1 ? [+(L.h - q[1]).toFixed(3), +q[0].toFixed(3)] : [+q[1].toFixed(3), +(L.w - q[0]).toFixed(3)];
function turnSheet(L, t) { const T = (q) => turnPt(L, t, q), TR = (r) => t === 1 ? [+(L.h - r[1] - r[3]).toFixed(3), r[0], r[3], r[2]] : [r[1], +(L.w - r[0] - r[2]).toFixed(3), r[3], r[2]];
  return { ...L, w: L.h, h: L.w, areas: (L.areas || []).map((a) => ({ ...a, ...(a.r ? { r: TR(a.r) } : {}), ...(a.lab ? { lab: T(a.lab) } : {}), ...(a.p ? { p: a.p.map(T) } : {}), ...(a.c ? { c: [...T(a.c), a.c[2]] } : {}) })),
    walls: (L.walls || []).map((w) => ({ ...w, pts: w.pts.map(T) })), doors: (L.doors || []).map((d) => ({ ...d, at: T(d.at), o: d.o === 'v' ? undefined : 'v' })),
    marks: (L.marks || []).map((m) => ({ ...m, ...(m.at ? { at: T(m.at) } : {}), ...(m.r ? { r: TR(m.r) } : {}) })), routes: (L.routes || []).map((r) => ({ ...r, pts: r.pts.map(T) })), text: (L.text || []).map((t) => ({ ...t, at: T(t.at) })), zones: (L.zones || []).map((q) => ({ ...q, at: T(q.at) })) }; }
const WIDTH = { road: 5.0, track: 1.8 };
const nearestWay = (p) => { let best = null; for (const r of routes) { if (r.kind === 'listen') continue; for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)), q = [a[0] + t * dx, a[1] + t * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!best || d < best.d) best = { d, q, kind: r.kind, route: r.id }; } } return best; };
const buildings = [];
for (const B of BUILD.filter((x) => places.some((p) => p.id === x.place))) {
  const P = window.PLANS.find((x) => x.id === B.plan), L = B.turn ? turnSheet(P.levels[B.level], B.turn) : P.levels[B.level], place = places.find((x) => x.id === B.place);
  const sq = /1 square = ([\d.]+) m/.exec(L.note || ''); const u = L.unit || (sq ? +sq[1] / (L.gridStep || 1) : 1);
  const fl = B.floors || [[0, 0]], f0 = fl[0];
  // the footprint: the first floor's box (a floored sheet), else the first wall drawn
  const box = B.floors ? [f0[0], f0[1], f0[0] + B.size[0], f0[1] + B.size[1]] : (() => { const o = L.walls[0].pts, xs = o.map((q) => q[0]), ys = o.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; })();
  const c0 = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  // which floor a drawn point belongs to, and that point brought onto the first floor's square
  const floorOf = (q) => { if (!B.floors) return 0; let k = 0; for (let i = 0; i < fl.length; i++) if (q[0] >= fl[i][0] - 0.01 && q[0] <= fl[i][0] + B.size[0] + 0.01) k = i; return k; };
  const M = (q, k) => { k = k === undefined ? floorOf(q) : k; const o = [fl[k][0] - f0[0], fl[k][1] - f0[1]]; return [+((q[0] - o[0] - c0[0]) * u).toFixed(3), +((q[1] - o[1] - c0[1]) * u).toFixed(3)]; };
  const fab = P.fabric || {}, built = fab['How it is built'] || '', wallH = +((/([\d.]+) m walls/.exec(built) || [0, 3])[1]), burned = /partitions? (were |was )?burned/i.test(built);
  const keyOf = (z) => P.key.find((k) => k.z === z) || {};
  const halfX = (box[2] - box[0]) * u / 2, halfZ = (box[3] - box[1]) * u / 2;
  const onBox = (a, b) => [a, b].every((q) => Math.abs(Math.abs(q[0]) - halfX) < 0.02 || Math.abs(Math.abs(q[1]) - halfZ) < 0.02) && (Math.abs(a[0] - b[0]) < 0.02 || Math.abs(a[1] - b[1]) < 0.02) && ((Math.abs(a[0] - b[0]) < 0.02 && Math.abs(Math.abs(a[0]) - halfX) < 0.02) || (Math.abs(a[1] - b[1]) < 0.02 && Math.abs(Math.abs(a[1]) - halfZ) < 0.02));
  const stoneAreas = (L.areas || []).filter((a) => a.z && a.r && /\bstone\b/i.test((keyOf(a.z).look || '') + ' ' + (keyOf(a.z).d || ''))).map((a) => a.r);
  const onEdge = (a, b, r) => { const [x, y, w, h] = r, inX = (v) => v >= x - 0.01 && v <= x + w + 0.01, inY = (v) => v >= y - 0.01 && v <= y + h + 0.01;
    if (Math.abs(a[1] - b[1]) < 0.01) return (Math.abs(a[1] - y) < 0.01 || Math.abs(a[1] - y - h) < 0.01) && inX(a[0]) && inX(b[0]);
    if (Math.abs(a[0] - b[0]) < 0.01) return (Math.abs(a[0] - x) < 0.01 || Math.abs(a[0] - x - w) < 0.01) && inY(a[1]) && inY(b[1]); return false; };
  const street = (L.areas || []).find((a) => a.k === 'street' && a.r);
  const doors = (L.doors || []).map((d) => { const k = floorOf(d.at), along = d.o === 'v' ? 'z' : 'x'; let w = d.w * u; if (B.gateToStreet && d.k === 'gate' && street) w = street.r[3] * u; return { at: M(d.at, k), floor: k, along, w: +w.toFixed(3), kind: d.k || 'open', outer: false }; });
  if (B.waterGate) doors.push({ at: M(B.waterGate.at, 0), floor: 0, along: 'x', w: +(B.waterGate.w * u).toFixed(3), h: +(B.waterGate.h * u * 0.4 / 0.4 * 0.4).toFixed(3), kind: 'water', outer: false, room: B.waterGate.room });
  const segs = [];
  const addSeg = (a, b, k, wpx, stone, outerHint) => { const A = M(a, k), Bq = M(b, k), outer = onBox(A, Bq); segs.push({ a: A, b: Bq, floor: k, thick: +Math.min(0.9, Math.max(0.2, (wpx || 2) * u * 0.5)).toFixed(3), h: B.floorH || wallH, outer, stands: outer || stone || !burned, stuff: outer || stone ? 'stone' : 'timber' }); };
  L.walls.forEach((wl) => { for (let i = 1; i < wl.pts.length; i++) { const a = wl.pts[i - 1], b = wl.pts[i], k = floorOf(a); addSeg(a, b, k, wl.w, stoneAreas.some((r) => onEdge(a, b, r))); } });
  for (const aw of B.addWalls || []) for (let i = 1; i < aw.pts.length; i++) { addSeg(aw.pts[i - 1], aw.pts[i], aw.floor, aw.w, true); segs[segs.length - 1].added = true; }      // in the floor's own sheet coordinates
  // a door on a wall's line marks that wall; an outer door is a way in
  for (const d of doors) for (const g of segs) { if (g.floor !== d.floor) continue; const [a, b] = [g.a, g.b]; const vert = Math.abs(a[0] - b[0]) < 0.01; if ((d.along === 'z') !== vert) continue;
    const on = vert ? Math.abs(d.at[0] - a[0]) < 0.05 && d.at[1] >= Math.min(a[1], b[1]) && d.at[1] <= Math.max(a[1], b[1]) : Math.abs(d.at[1] - a[1]) < 0.05 && d.at[0] >= Math.min(a[0], b[0]) && d.at[0] <= Math.max(a[0], b[0]);
    if (on && g.outer) d.outer = true; }
  // where it stands
  let at, mode, way = nearestWay(place.at);
  if (B.anchor) { const A = M(B.turn ? turnPt(P.levels[B.level], B.turn, B.anchor) : B.anchor, 0), sh = B.shift || [0, 0]; at = [+(way.q[0] - A[0] + sh[0]).toFixed(2), +(way.q[1] - A[1] + sh[1]).toFixed(2)]; mode = 'the sheet\'s ' + (B.turn ? 'junction' : 'crossing') + ' on the ' + way.kind + ', the sheet ' + (B.turn ? 'a quarter turn' : 'as drawn'); }
  else if (B.astride && street) {             // the street's middle on the way's line
    const sc = M([street.r[0] + street.r[2] / 2, street.r[1] + street.r[3] / 2], 0); at = [+(way.q[0] - sc[0]).toFixed(2), +(way.q[1] - sc[1]).toFixed(2)]; mode = 'astride its ' + way.kind; }
  else if (way.d > 40) { at = [place.at[0], place.at[1]]; mode = 'at its own cell, ' + Math.round(way.d) + ' m from any way'; }
  else { const main = doors.find((d) => d.outer && d.kind === 'door') || doors.find((d) => d.outer && d.floor === 0) || doors.find((d) => d.outer);
    const nOut = main.along === 'z' ? [Math.sign(main.at[0]) || -1, 0] : [0, Math.sign(main.at[1]) || 1], clear = (WIDTH[way.kind] || 2) / 2 + 3;
    const dw = [way.q[0] - nOut[0] * clear, way.q[1] - nOut[1] * clear]; at = [+(dw[0] - main.at[0]).toFixed(2), +(dw[1] - main.at[1]).toFixed(2)]; mode = 'its ' + main.kind + ' facing the ' + way.kind + ', 3 m clear'; }
  const area = (a, k) => a.r ? { rect: [M([a.r[0], a.r[1]], k), M([a.r[0] + a.r[2], a.r[1] + a.r[3]], k)] } : a.c ? { circle: [...M([a.c[0], a.c[1]], k), +(a.c[2] * u).toFixed(2)] } : a.p ? { poly: a.p.map((q) => M(q, k)) } : {};
  const ptFloor = (q) => floorOf(q);
  buildings.push({ plan: P.id, name: P.name, level: L.name, place: place.id, at, placed: mode, half: [halfX, halfZ], unit: u, wall_h: wallH, door_h: B.door_h || 1.9, roof: B.roof !== false, partitions_burned: burned,
    floors: fl.length, floor_h: B.floorH || wallH, floor_names: B.names || null, stair: B.stair ? M(B.stair, 0) : null, room: B.room, yard: B.yard || null, astride: !!B.astride,
    main_door: doors.find((d) => d.outer && d.kind === 'door') || null, faces: way.route,
    walls: segs, doors,
    areas: (L.areas || []).map((a) => { const q = a.r ? [a.r[0], a.r[1]] : a.c ? a.c : a.p ? a.p[0] : [0, 0], k = ptFloor(q); return { z: a.z || null, floor: k, room: a.z ? P.id + '-' + a.z : null, k: a.k, name: a.n || (a.z ? keyOf(a.z).n : null), ...area(a, k) }; }),
    turned: !!B.turn, outside: (L.areas || []).filter((a) => (a.k === 'ruin' || a.k === 'rock' || a.k === 'yard' || (a.k === 'room' && a.noz)) && a.r).map((a) => ({ k: a.k, z: a.z || null, cells: a.cells || null, ...area(a, 0) })),
    marks: (L.marks || []).map((m) => { const q = m.at || (m.r ? [m.r[0], m.r[1]] : [0, 0]), k = ptFloor(q); return { t: m.t, floor: k, label: m.label || null, s: m.s || 1, ...(m.at ? { at: M(m.at, k) } : {}), ...(m.r ? { rect: [M([m.r[0], m.r[1]], k), M([m.r[0] + m.r[2], m.r[1] + m.r[3]], k)] } : {}) }; }),
    text: (L.text || []).map((t) => ({ at: M(t.at), floor: ptFloor(t.at), s: t.s })),
    fabric: { materials: fab.Materials || '', built, inside: fab.Inside || '', outside: fab.Outside || '', colours: fab.Colours || '' },
    new_here: 'Set by rule (tools/gen_region.js) and new: where it stands, wall thickness, door and roof height, floor height, which inner walls are timber, walls added where a sheet draws a door but not its wall, and the tower\'s water gate.' });
}
// ---- sites (M1 part five): a great complex drawn on more than one sheet, with ground of its own and rooms below
// ground, written as the plan draws it, sheet by sheet, in metres from its place's own cell. What the plans do not say
// is set by rule here and marked new in the output:
//  - the place's cell is the middle of the sheet's ground outline;
//  - a lower sheet hangs under the first with the two stairs it draws over one another (the stair down on sheet 1, the
//    stair up on sheet 2), its floor 3.2 m below the ground and a sheet's own lower room 2.8 m below that;
//  - a round room drawn as a circle is a round tower; its lamp-room stands 11 m up;
//  - the spur drawn coming onto the ground runs back to the nearest road along the zone sheet's own line of sight to
//    the place (its listen line), awash, with two short stretches knee-deep.
const SITES = [{ plan: 'drowned-lantern', place: 'z3-41', below: { sheet: 1, depth: 3.2, deeper: { area: 7, depth: 6.0 } }, towerH: 11, spurFrom: 'r9', roofed: [3] }];
const sites = [];
for (const S of SITES.filter((x) => places.some((p) => p.id === x.place))) {
  const P = window.PLANS.find((x) => x.id === S.plan), place = places.find((x) => x.id === S.place), L0 = P.levels[0], L1 = P.levels[S.below.sheet];
  const unit = (L) => { const sq = /1 square = ([\d.]+) m/.exec(L.note || ''); return L.unit || (sq ? +sq[1] / (L.gridStep || 1) : 1); };
  const u0 = unit(L0), u1 = unit(L1), g = (L0.areas || []).find((a) => a.k === 'ground' && a.p);
  const c0 = g ? [g.p.reduce((s, q) => s + q[0], 0) / g.p.length, g.p.reduce((s, q) => s + q[1], 0) / g.p.length] : [L0.w / 2, L0.h / 2];
  const M0 = (q) => [+((q[0] - c0[0]) * u0).toFixed(2), +((q[1] - c0[1]) * u0).toFixed(2)];
  const sDown = (L0.stairs || [])[0], sUp = (L1.stairs || [])[0], mid = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
  const off = M0(mid(sDown.r)), up = mid(sUp.r), M1 = (q) => [+(off[0] + (q[0] - up[0]) * u1).toFixed(2), +(off[1] + (q[1] - up[1]) * u1).toFixed(2)];
  const keyOf = (z) => P.key.find((k) => k.z === z) || {};
  const sheet = (L, M, u) => ({ name: L.name, unit: u,
    areas: (L.areas || []).map((a) => ({ z: a.z || null, room: a.z ? P.id + '-' + a.z : null, k: a.k, name: a.z ? keyOf(a.z).n : null, cells: a.cells || null, ...(a.r ? { rect: [M([a.r[0], a.r[1]]), M([a.r[0] + a.r[2], a.r[1] + a.r[3]])] } : a.c ? { circle: [...M([a.c[0], a.c[1]]), +(a.c[2] * u).toFixed(2)] } : a.p ? { poly: a.p.map(M) } : {}) })),
    walls: (L.walls || []).map((w) => ({ pts: w.pts.map(M), thick: +Math.min(0.9, Math.max(0.2, (w.w || 2) * u * 0.5)).toFixed(2) })),
    doors: (L.doors || []).map((d) => ({ at: M(d.at), along: d.o === 'v' ? 'z' : 'x', w: +(d.w * u).toFixed(2), kind: d.k || 'door' })),
    stairs: (L.stairs || []).map((s) => ({ rect: [M([s.r[0], s.r[1]]), M([s.r[0] + s.r[2], s.r[1] + s.r[3]])], d: s.d })),
    marks: (L.marks || []).map((m) => ({ t: m.t, label: m.label || null, s: m.s || 1, ...(m.at ? { at: M(m.at) } : {}), ...(m.r ? { rect: [M([m.r[0], m.r[1]]), M([m.r[0] + m.r[2], m.r[1] + m.r[3]])] } : {}) })),
    routes: (L.routes || []).map((r) => ({ k: r.k, pts: r.pts.map(M) })), text: (L.text || []).map((t) => ({ at: M(t.at), s: t.s })) });
  const s0 = sheet(L0, M0, u0), s1 = sheet(L1, M1, u1);
  for (const zl of L0.zones || []) { const q = M0(zl.at), a = s0.areas.find((x) => !x.z && x.rect && q[0] >= x.rect[0][0] && q[0] <= x.rect[1][0] && q[1] >= x.rect[0][1] && q[1] <= x.rect[1][1]); if (a) Object.assign(a, { z: zl.z, room: P.id + '-' + zl.z, name: keyOf(zl.z).n }); }      // a room the sheet labels in its zone list rather than its areas
  // the spur: the zone sheet's line of sight to the place, from the road it leaves, onto the landing's own spur end
  const land = s0.routes.find((r) => r.k === 'road'), spurEnd = land ? [place.at[0] + land.pts[0][0], place.at[1] + land.pts[0][1]] : place.at;
  const ls = routes.find((r) => r.id === S.spurFrom), sp = ls ? ls.pts.slice(0, -1).concat([spurEnd]) : [spurEnd];
  const fab = P.fabric || {};
  sites.push({ plan: P.id, name: P.name, place: place.id, at: place.at, placed: 'the middle of its ground outline at its place\'s own cell (new)',
    ground: s0.areas.find((a) => a.k === 'ground').poly, levels: [{ y: 0, ...s0 }, { y: -S.below.depth, deeper: { area: S.below.deeper.area, y: -S.below.deeper.depth }, ...s1 }],
    tower: (() => { const c = s0.areas.find((a) => a.circle); return c ? { at: [c.circle[0], c.circle[1]], r: c.circle[2], room: c.room, lamp_y: S.towerH } : null; })(),
    roofed: S.roofed.map((z) => P.id + '-' + z), spur: { pts: sp, from: ls ? ls.id : null, awash: true, knee: [[0.35, 0.42], [0.7, 0.76]] },
    fabric: { materials: fab.Materials || '', built: fab['How it is built'] || '', inside: fab.Inside || '', outside: fab.Outside || '', colours: fab.Colours || '', ways: fab['Roads and ways'] || '' },
    new_here: 'Set by rule (tools/gen_region.js, SITES) and new: where the ground outline stands, how the cellar sheet hangs under the first, the cellars\' and the brew-cellar\'s depth, the tower\'s lamp-room height, and the spur\'s line, its being awash and its two knee-deep stretches.' });
}
// ---- lands (M1 part six): a plan drawn at the scale of the country (a square is 20 m or more), laid on the ground
// at its place, in metres from the place's own cell. What the plans do not say is set by rule here, and is new:
//  - the place's cell is the room its way leads into (its area's middle, else its label), the plan north-up;
//  - the scale is the plan's own unless that would bring another of the zone's places onto the plan's ground; then
//    the largest that keeps every other place, and every way that does not come to it, 10 m clear (the zone sheet already draws the country shorter than the
//    plans: Moss Hythe's track is seven miles in its key and 430 m on the sheet);
//  - a hut, a hall or a tank drawn as a box is a building at a house's size inside the box (a hut 6 m, a hall 24 m,
//    a tank 10 m, a fold 20 m on the long side, a stack 4 m across), with what is drawn in or by it scaled with it;
//  - a gate is 4 m at most; a street the key calls walled is a walled way 5 m wide along its length.
const LANDS = [{ plan: 'moss-hythe', place: 'z3-6' }, { plan: 'bellwether-yard', place: 'z3-17' },
  // Z2, the Bell Road (M2 part two): the country-scale plans that can be laid at their places at a walkable scale
  // (new: each turn and shift). Saint Vey's Fold, laid whole at its plan's own scale (its buildings are the hospice's own): "a long wall by the road with one gate", so the sheet is laid a
  // quarter turn to put its long gate wall beside the Bell Road where it runs north and south, the fold on the road's
  // west side, 3 m back. The Split Kiln stands east of the road and south of the track to Hollowmere, so neither runs through its cottages or its cut; the Last Gardens stand east of the road, clear of it, where the plan
  // would otherwise put the road through the cottages and the beds. The Bent Span's timbered lane is set on the road.
  { plan: 'saint-veys-fold', place: 'z2-7', turn: -1, shift: [-3, 0], whole: true }, { plan: 'split-kiln', place: 'z2-27', shift: [24, 20] }, { plan: 'charcoal-lodge', place: 'z2-40' },
  { plan: 'last-gardens', place: 'z2-41', shift: [34, 0] }, { plan: 'bent-span', place: 'z2-2', shift: [-20, 0] }, { plan: 'spiral-fold', place: 'z2-36' },
  // Hollowmere Dam (M2 part three): laid at the scale that keeps the zone's other places and ways off it, shifted so the
  // track from the Split Kiln comes onto the dam road at its west end rather than across the valley (new); its valley is cut by region.js
  { plan: 'hollowmere-dam', place: 'z2-30', shift: [66, 0] },
  // Halwen House and Rook's Stair (M2 part four), each from its first sheet; their second sheets are read by region.js
  // Halwen House's sheet 2 lies under its service yard, its stair under the water inspection point (the grate); Rook's
  // Stair's sheet 2 gives the benches' heights, and the pit is set clear of the quarry branch road on its south side,
  // a short track (new) going up from the road to its upper gate.
  // Z1, the highland edge (M3 part two): the small sites, each laid at its place from its own plan (new: placing as the generator lays it)
  { plan: 'site-z1-4', place: 'z1-4' }, { plan: 'site-z1-8', place: 'z1-8' }, { plan: 'site-z1-9', place: 'z1-9' }, { plan: 'site-z1-10', place: 'z1-10' }, { plan: 'site-z1-18', place: 'z1-18' },
  { plan: 'site-z1-25', place: 'z1-25' }, { plan: 'site-z1-27', place: 'z1-27' }, { plan: 'site-z1-28', place: 'z1-28' }, { plan: 'site-z1-39', place: 'z1-39' },
  // Coldbarrow: its place is the north gate (room 7), so the town is laid south of it, wholly in Z1 (z2-1 is its south road 'from Z1')
  { plan: 'coldbarrow', place: 'z1-30', anchor: 7, shift: [-72, -24], whole: true, through: true, inside: ['z1-31'], below: { sheet: 1, same: true, depth: 3, room: 5 } },
  { plan: 'halwen-house', place: 'z2-42', below: { sheet: 1, under: [86, 58], depth: 4.2 } }, { plan: 'rooks-stair', place: 'z2-22', shift: [30, 6], heights: 1, link: [48, 2] },
  // Z3 (V, R): Brackenreach laid whole at its plan's own 5 m to a unit, which is the atlas's size ("about half a mile from end to
  // end"; the ropewalk "four hundred paces"). The Salt Trace's mouth (z3-46) is taken off the town's street and set at its edge
  // (O41, LAND_MOVES); the tannery chimneys seen behind (z3-54) stand on the town's ground. The plan's track north labelled "the Salt
  // Trace south" is left out: by O41 the Trace leaves by the zone sheet's south-east road.
  { plan: 'brackenreach', place: 'z3-45', whole: true, inside: ['z3-46', 'z3-54'], dropRoutes: [3] }];
const CAP = { room: 6, hall: 24, tank: 10, fold: 20, heap: 4 };
const lands = [];
for (const D of LANDS.filter((x) => places.some((p) => p.id === x.place))) {
  const P = window.PLANS.find((x) => x.id === D.plan), L = D.turn ? turnSheet(P.levels[D.level || 0], D.turn) : P.levels[D.level || 0], place = places.find((x) => x.id === D.place);
  const sq = /1 square = ([\d.]+) m/.exec(L.note || ''); const u = L.unit || (sq ? +sq[1] / (L.gridStep || 1) : 1);
  const keyOf = (z) => P.key.find((k) => k.z === z) || {}, into = D.anchor ? String(D.anchor) : place.into.to.replace(P.id + '-', '');      // a LANDS entry may name the room its place stands at (new)
  const midA = (a) => a.r ? [a.r[0] + a.r[2] / 2, a.r[1] + a.r[3] / 2] : a.c ? [a.c[0], a.c[1]] : [a.p.reduce((s, q) => s + q[0], 0) / a.p.length, a.p.reduce((s, q) => s + q[1], 0) / a.p.length];
  const ar = (L.areas || []).find((a) => String(a.z) === into), zl = (L.zones || []).find((q) => String(q.z) === into), anc = ar ? midA(ar) : zl.at;
  // the plan's own ground: everything but a band of reed or water the width of the sheet
  const band = (a) => /reed|water/.test(a.k) && a.r && a.r[2] >= L.w * 0.9, pts = [];
  for (const a of L.areas || []) { if (band(a)) continue; if (a.r) pts.push([a.r[0], a.r[1]], [a.r[0] + a.r[2], a.r[1] + a.r[3]]); else if (a.c) pts.push([a.c[0] - a.c[2], a.c[1] - a.c[2]], [a.c[0] + a.c[2], a.c[1] + a.c[2]]); else if (a.p) pts.push(...a.p); }
  for (const w of L.walls || []) pts.push(...w.pts); for (const m of L.marks || []) if (m.at) pts.push(m.at);
  const bb = [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))];
  // nor may a way of the zone sheet that does not come to this place run across it
  const segHitsBox = (a, b, B) => { for (let k = 0; k <= 40; k++) { const x = a[0] + (b[0] - a[0]) * k / 40, y = a[1] + (b[1] - a[1]) * k / 40; if (x > B[0] && x < B[2] && y > B[1] && y < B[3]) return true; } return false; };
  const others = routes.filter((r) => r.kind !== 'listen' && !r.pts.some((q) => Math.hypot(q[0] - place.at[0], q[1] - place.at[1]) < 1) && !(D.through && r.kind === 'road' && r.pts.some((q, i) => i && segHitsBox(r.pts[i - 1], q, [place.at[0] - 2, place.at[1] - 2, place.at[0] + 2, place.at[1] + 2]))));      // a town's own street may run through it (new)
  let s = 0; for (let t = u; t > 0.2; t = +(t - 0.05).toFixed(2)) { const m = 10 / t, B = [bb[0] - m, bb[1] - m, bb[2] + m, bb[3] + m], P2 = (q) => [(q[0] - place.at[0]) / t + anc[0], (q[1] - place.at[1]) / t + anc[1]];
    const ok = places.every((q) => { if (q.id === place.id || (D.inside || []).includes(q.id)) return true; const [x, y] = P2(q.at); return !(x > B[0] && x < B[2] && y > B[1] && y < B[3]); }) && others.every((r) => r.pts.every((q, i) => !i || !segHitsBox(P2(r.pts[i - 1]), P2(q), B))); if (ok) { s = t; break; } }
  const sh = D.shift || [0, 0], M = (q) => [+((q[0] - anc[0]) * s + sh[0]).toFixed(2), +((q[1] - anc[1]) * s + sh[1]).toFixed(2)];
  // buildings at a house's size: each box is shrunk about its middle, and what is drawn in or close by it with it
  const cap = (a) => { const t = (keyOf(a.z).n || '') + ' ' + (keyOf(a.z).d || ''); if (a.k === 'hall') return CAP.hall; if (a.k === 'room') return CAP.room; if (a.k === 'water' && /tank/.test(t)) return CAP.tank; if (a.k === 'yard' && a.r && /fold/i.test(t)) return CAP.fold; return 0; };
  // (a plan laid at under a metre and a half to its unit is already near a house's size: nothing in it is shrunk)
  const shrink = []; for (const a of L.areas || []) { const c = s < 1.5 || D.whole ? 0 : cap(a); if (!c || !a.r) continue; const long = Math.max(a.r[2], a.r[3]) * s; if (long > c) shrink.push({ r: a.r, k: c / long, mid: midA(a) }); }
  const near = (q, b) => q[0] > b.r[0] - b.r[2] / 2 && q[0] < b.r[0] + b.r[2] * 1.5 && q[1] > b.r[1] - b.r[3] / 2 && q[1] < b.r[1] + b.r[3] * 1.5;
  const S = (q) => { const b = shrink.find((x) => near(q, x)); return M(b ? [b.mid[0] + (q[0] - b.mid[0]) * b.k, b.mid[1] + (q[1] - b.mid[1]) * b.k] : q); };
  const rect = (r) => { const b = shrink.find((x) => x.r === r); return b ? [S([r[0], r[1]]), S([r[0] + r[2], r[1] + r[3]])] : [M([r[0], r[1]]), M([r[0] + r[2], r[1] + r[3]])]; };
  const fab = P.fabric || {}, walled = (z) => /walled/i.test((keyOf(z).d || '') + ' ' + (fab['Roads and ways'] || ''));
  lands.push({ plan: P.id, name: P.name, place: place.id, at: place.at, anchor: into, unit_plan: u, unit: s, scaled: s < u, turned: D.turn || 0, shifted: D.shift || null,
    bounds: [M([bb[0], bb[1]]), M([bb[2], bb[3]])],
    areas: (L.areas || []).map((a) => ({ z: a.z || null, room: a.z ? P.id + '-' + a.z : null, k: a.k, name: a.z ? keyOf(a.z).n : null, band: band(a), cells: a.cells || null, house: !!shrink.find((x) => x.r === a.r),
      walled: a.k === 'street' && !!a.z && walled(a.z),
      ...(a.r ? { rect: rect(a.r) } : a.c ? { circle: [...M([a.c[0], a.c[1]]), +(Math.min(a.c[2] * s, a.k === 'heap' ? CAP.heap / 2 : 1e9)).toFixed(2)] } : a.p ? { poly: a.p.map(M) } : {}) })),
    walls: (L.walls || []).map((w) => { const inner = !!shrink.find((x) => w.pts.every((q) => near(q, x))); return { pts: w.pts.map(inner ? S : M), inner }; }),      // a wall is shrunk with a building only when the whole of it is the building's
    doors: (L.doors || []).map((d) => ({ at: S(d.at), along: d.o === 'v' ? 'z' : 'x', w: +Math.min(4, d.w * s).toFixed(2), kind: d.k || 'door' })),
    marks: (L.marks || []).map((m) => ({ t: m.t, label: m.label || null, ...(m.at ? { at: S(m.at) } : {}), ...(m.r ? { rect: [S([m.r[0], m.r[1]]), S([m.r[0] + m.r[2], m.r[1] + m.r[3]])] } : {}) })),
    routes: (L.routes || []).filter((r, i) => !(D.dropRoutes || []).includes(i)).map((r) => ({ k: r.k, pts: r.pts.map(M) })),
    labels: (L.zones || []).map((q) => ({ z: q.z, room: P.id + '-' + q.z, at: M(q.at), name: keyOf(q.z).n })),
    fabric: { materials: fab.Materials || '', built: fab['How it is built'] || '', inside: fab.Inside || '', outside: fab.Outside || '', colours: fab.Colours || '', ways: fab['Roads and ways'] || '' },
    new_here: 'Set by rule (tools/gen_region.js, LANDS) and new: where the plan stands (the room its way leads into at its place\'s cell, north up), its scale' + (s < u ? ' (' + s + ' m to a unit where the plan draws ' + u + ', to keep the zone\'s other places and ways off it)' : '') + ', buildings, tanks, folds and stacks at a house\'s size inside their drawn boxes, gates 4 m at most, and the walled way.' });
  { const Ld = lands[lands.length - 1]; Object.defineProperty(Ld, 'mapPt', { value: M, enumerable: false });
    // a sheet below (Halwen House's service works): in metres from its stair, the stair set under a point of the first sheet
    if (D.below && D.below.same) { const L2 = P.levels[D.below.sheet];      // a second sheet drawn on the same grid as the first (Coldbarrow's drains under the town): laid with the land's own mapping
      Ld.below = { at: [0, 0], same: true, depth: D.below.depth, unit: s, name: L2.name, room: P.id + '-' + D.below.room,
        areas: (L2.areas || []).filter((a) => a.r).map((a) => ({ k: a.k, room: P.id + '-' + D.below.room, rect: [M([a.r[0], a.r[1]]), M([a.r[0] + a.r[2], a.r[1] + a.r[3]])] })),
        marks: (L2.marks || []).map((m) => ({ t: m.t, label: m.label || null, at: M(m.at) })), routes: (L2.routes || []).map((r) => ({ k: r.k, pts: r.pts.map(M) })), cap: L2.cap || '' }; }
    else if (D.below) { const L2 = P.levels[D.below.sheet], sq2 = /1 square = ([\d.]+) m/.exec(L2.note || ''), u2 = L2.unit || (sq2 ? +sq2[1] / (L2.gridStep || 1) : 1), st = (L2.stairs || [])[0], c2 = st ? [st.r[0] + st.r[2] / 2, st.r[1] + st.r[3] / 2] : [0, 0];
      const M2 = (q) => [+((q[0] - c2[0]) * u2).toFixed(2), +((q[1] - c2[1]) * u2).toFixed(2)], keyOf2 = (z) => P.key.find((k) => String(k.z) === String(z)) || {};
      Ld.below = { at: M(D.below.under), depth: D.below.depth, unit: u2, name: L2.name,
        areas: (L2.areas || []).map((a) => ({ z: a.z || null, room: a.z ? P.id + '-' + a.z : null, k: a.k, name: a.z ? keyOf2(a.z).n : null, ...(a.r ? { rect: [M2([a.r[0], a.r[1]]), M2([a.r[0] + a.r[2], a.r[1] + a.r[3]])] } : {}) })),
        walls: (L2.walls || []).map((w) => ({ pts: w.pts.map(M2), w: w.w || 2 })), stair: st ? { rect: [M2([st.r[0], st.r[1]]), M2([st.r[0] + st.r[2], st.r[1] + st.r[3]])] } : null,
        marks: (L2.marks || []).map((m) => ({ t: m.t, label: m.label || null, at: M2(m.at) })), routes: (L2.routes || []).map((r) => ({ k: r.k, pts: r.pts.map(M2) })), text: (L2.text || []).map((t) => ({ at: M2(t.at), s: t.s })), cap: L2.cap || '' }; }
    // heights a second sheet gives in words ("A, upper bench +8 m")
    if (D.heights) { const L2 = P.levels[D.heights], hs = {}; for (const t of L2.text || []) { const m = /^([A-Z]),.*?([+\u2212-]?\d+(?:\.\d+)?) m/.exec(t.s); if (m) hs[m[1]] = +m[2].replace('\u2212', '-'); } Ld.heights = hs; }
    // a short track from the nearest way up to a point of the plan (new)
    if (D.link) { const q = M(D.link), ab = [place.at[0] + q[0], place.at[1] + q[1]], w = nearestWay(ab); Ld.routes.push({ k: 'track', pts: [[+(w.q[0] - place.at[0]).toFixed(2), +(w.q[1] - place.at[1]).toFixed(2)], q], link: true }); } }
}
// a place the rulings set on a laid land (O41: Coldbarrow's south road, z1-31, moves to the town's open south side): at the end of the
// land's own road nearest the named room's label (new: the spot is by rule)
const LAND_MOVES = { z1: [{ id: 'z1-31', plan: 'coldbarrow', room: 1, why: "O41: Coldbarrow's south road stands at the town's open south side" }],
  z3: [{ id: 'z3-46', plan: 'brackenreach', planAt: [24, 64], why: "O41: the Salt Trace leaves by the zone sheet's south-east road, its mouth at the town's edge (the river terrace's lip south of the livestock square), not inside it" }] };
for (const mv of LAND_MOVES[zone] || []) { const p = places.find((q) => q.id === mv.id), Ld = lands.find((l) => l.plan === mv.plan); if (!p || !Ld) continue;
  if (mv.planAt) { const q = Ld.mapPt(mv.planAt), from = p.at.slice(), to = [+(Ld.at[0] + q[0]).toFixed(1), +(Ld.at[1] + q[1]).toFixed(1)];      // a point of the plan itself (new); a way that ended at the place now ends there
    for (const r of routes) for (const pt of r.pts) if (Math.hypot(pt[0] - from[0], pt[1] - from[1]) < 0.5) { pt[0] = to[0]; pt[1] = to[1]; }
    for (const r of routes) r.length = Math.round(r.pts.slice(1).reduce((n, pt, i) => n + Math.hypot(pt[0] - r.pts[i][0], pt[1] - r.pts[i][1]), 0));
    p.moved = { from, why: mv.why }; p.at = to; p.off_route = 0; p.on_land = mv.plan; continue; }
  const lb = Ld.labels.find((q) => q.z === mv.room); if (!lb) continue;
  let best = null; for (const r of Ld.routes) for (const q of [r.pts[0], r.pts[r.pts.length - 1]]) { const d = Math.hypot(q[0] - lb.at[0], q[1] - lb.at[1]); if (!best || d < best.d) best = { d, q }; }
  p.moved = { from: p.at, why: mv.why }; p.at = [Ld.at[0] + best.q[0], Ld.at[1] + best.q[1]]; p.off_route = 0; p.on_land = mv.plan; }
// ---- deeps (M1 part seven): a plan that lies under the ground, entered by a shaft from a place above (the Burning
// Bank, under the fire-well at z3-49). Laid in metres from the shaft the plan draws, under the place's own fire-well.
// New and by rule: the scale (1.5 m to the plan's unit, where it draws 10: at that scale the Warm Rows' rooms, cut 8
// units apart, are rooms of 12 m, and the way from the ladder to the Bell Pool is about 280 m); how far down it lies;
// how the floor falls from the halls to the pool; and which band of the sheet is the ground above, not the deep.
const DEEPS = [{ plan: 'burning-bank', place: 'z3-48', under: 'z3-49', unit: 1.5, y: -30, shaft: [30, 20] }];
const deeps = [];
for (const D of DEEPS.filter((x) => places.some((p) => p.id === x.place))) {
  const P = window.PLANS.find((x) => x.id === D.plan), L = P.levels[0], keyOf = (z) => P.key.find((k) => k.z === z) || {}, u = D.unit;
  const M = (q) => [+((q[0] - D.shaft[0]) * u).toFixed(2), +((q[1] - D.shaft[1]) * u).toFixed(2)];
  const above = (a) => a.r && a.r[2] >= L.w * 0.9;      // the band across the top of the sheet is the cutters' banks, on the ground above
  deeps.push({ plan: P.id, name: P.name, place: D.place, under: D.under, unit: u, unit_plan: 10, y: D.y,
    areas: (L.areas || []).filter((a) => !above(a)).map((a) => ({ z: a.z || null, room: a.z ? P.id + '-' + a.z : null, k: a.k, name: a.z ? keyOf(a.z).n : null,
      ...(a.r ? { rect: [M([a.r[0], a.r[1]]), M([a.r[0] + a.r[2], a.r[1] + a.r[3]])] } : a.c ? { circle: [...M([a.c[0], a.c[1]]), +(a.c[2] * u).toFixed(2)] } : a.p ? { poly: a.p.map(M) } : {}) })),
    walls: (L.walls || []).map((w) => ({ pts: w.pts.map(M), w: w.w })), doors: (L.doors || []).map((d) => ({ at: M(d.at), along: d.o === 'v' ? 'z' : 'x', w: +(d.w * u).toFixed(2) })),
    marks: (L.marks || []).filter((m) => m.at && m.at[1] > 14).map((m) => ({ t: m.t, at: M(m.at) })), routes: (L.routes || []).map((r) => ({ k: r.k, pts: r.pts.map(M) })),
    text: (L.text || []).map((t) => ({ at: M(t.at), s: t.s })),
    fabric: { inside: (P.fabric || {}).Inside || '', colours: (P.fabric || {}).Colours || '', ways: (P.fabric || {})['Roads and ways'] || '' },
    new_here: 'Set by rule (tools/gen_region.js, DEEPS) and new: the scale (1.5 m to the plan\'s unit), the depth, where the shaft stands under its place\'s fire-well, and the floor falling from the halls to the pool.' });
}
const xs = [...places.map(p => p.at[0]), ...routes.flatMap(r => r.pts.map(p => p[0])), ...lands.flatMap((l) => [l.at[0] + l.bounds[0][0] - 40, l.at[0] + l.bounds[1][0] + 40])], ys = [...places.map(p => p.at[1]), ...routes.flatMap(r => r.pts.map(p => p[1])), ...lands.flatMap((l) => [l.at[1] + l.bounds[0][1] - 40, l.at[1] + l.bounds[1][1] + 40])];
const out = { made: 'tools/gen_region.js', zone, name: plan.name, scale: 'metres; one sheet unit is 16 m; a place stands at its own cell', ground: lv.ground,
  bounds: { x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)] }, routes, places, buildings, sites, lands, deeps,
  not_in_the_sheet: 'The zone sheet draws routes and places only. Water, reed and the lie of the ground are laid by rule in the game and are new.' };
fs.mkdirSync(path.join(R, 'data/regions'), { recursive: true });
fs.writeFileSync(path.join(R, 'data/regions', zone + '.json'), JSON.stringify(out));
for (const s of sites) console.log('site', s.plan, s.place, 'ground', s.ground.length, 'levels', s.levels.map((l) => l.walls.length + ' walls ' + l.marks.length + ' marks').join(' / '), 'tower', JSON.stringify(s.tower), 'spur', s.spur.pts.length);
for (const d of deeps) console.log('deep', d.plan, 'under', d.under, 'areas', d.areas.length, 'walls', d.walls.length, 'doors', d.doors.length, 'marks', d.marks.length, 'routes', d.routes.map((r) => r.k).join(','));
for (const l of lands) console.log('land', l.plan, l.place, 'unit', l.unit, '(plan ' + l.unit_plan + ')', 'bounds', JSON.stringify(l.bounds), 'areas', l.areas.length, 'houses', l.areas.filter((a) => a.house).map((a) => a.name + ' ' + JSON.stringify(a.rect)).join('; '), 'walls', l.walls.length, 'marks', l.marks.length);
const k = {}; for (const r of routes) k[r.kind] = (k[r.kind] || 0) + r.length;
for (const b of buildings) console.log('building', b.plan, b.place, 'at', JSON.stringify(b.at), '(' + b.placed + ')', 'half', JSON.stringify(b.half), 'floors', b.floors, 'walls', b.walls.length, 'outer', b.walls.filter((w) => w.outer).length, 'standing', b.walls.filter((w) => w.stands).length, 'doors', b.doors.map((d) => d.kind + (d.outer ? '*' : '') + '@' + d.floor).join(' '), 'marks', b.marks.length);
console.log('region', zone, 'places', places.length, 'routes', routes.length, JSON.stringify(k), 'bounds', JSON.stringify(out.bounds), 'places more than 60 m from any route:', places.filter(p => p.off_route > 60).map(p => p.id + ':' + p.off_route).join(' ') || 'none');
