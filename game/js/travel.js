// Road travel that keeps walking (sitting 132; R, O41: "on a road or track the company can be set to keep walking to a chosen known
// place at a steady pace, the clock running, any hunter, beat or person able to stop it"). The ways are made a net: every route's
// points are its nodes, and where one way's end or bend touches another the two are joined. A journey is the shortest walk along the
// net from where the company stands to the way nearest the place chosen. Region.js walks it at a walk and stops it. Every distance
// here (the join, the snap) is new.
const JOIN = 4, SNAP = 3, REACH = 60;      /* metres: a way's end this near another way joins it; nodes this near are one; a loose end this near a way is walked across to it */

const proj = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); return { t, x: ax + dx * t, z: az + dz * t, d: Math.hypot(x - ax - dx * t, z - az - dz * t) }; };

export class TravelNet {
  // routes: [{ id, kind, pts: [[x, z], ...] }]
  constructor(routes) {
    this.nodes = []; this.edges = []; this.adj = [];
    const node = (x, z) => { for (let i = 0; i < this.nodes.length; i++) { const n = this.nodes[i]; if (Math.hypot(n[0] - x, n[1] - z) < SNAP) return i; } this.nodes.push([x, z]); this.adj.push([]); return this.nodes.length - 1; };
    const ends = routes.flatMap((r) => r.pts.map((p) => ({ p, r: r.id })));
    for (const r of routes) for (let i = 1; i < r.pts.length; i++) { const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], cuts = [{ t: 0, x: ax, z: az }, { t: 1, x: bx, z: bz }];
      for (const e of ends) { if (e.r === r.id) continue; const q = proj(e.p[0], e.p[1], ax, az, bx, bz); if (q.d < JOIN && q.t > 0.001 && q.t < 0.999) cuts.push(q); }      /* another way's end or bend on this stretch: a junction */
      cuts.sort((a, b) => a.t - b.t); for (let k = 1; k < cuts.length; k++) { const a = node(cuts[k - 1].x, cuts[k - 1].z), b = node(cuts[k].x, cuts[k].z); if (a === b) continue; this.link(a, b, r.id); } }
    // a way whose end joins nothing (the Corpseway leaving the Watchhouse's west edge, a track ending at a yard) is joined over the
    // ground to the nearest way within REACH, walked straight: the short way across that the company would take anyway
    this.cross = []; for (const r of routes) for (const p of [r.pts[0], r.pts[r.pts.length - 1]]) { const i = node(p[0], p[1]); if (this.adj[i].length > 1) continue;
      let best = null; for (const e of this.edges) { if (e.route === r.id || e.a === i || e.b === i) continue; const [ax, az] = this.nodes[e.a], [bx, bz] = this.nodes[e.b], q = proj(p[0], p[1], ax, az, bx, bz); if (q.d < REACH && (!best || q.d < best.d)) best = { ...q, e }; }
      if (!best) continue; const j = best.t < 0.02 ? best.e.a : best.t > 0.98 ? best.e.b : this.split(best.e, best.x, best.z); this.link(i, j, 'cross'); this.cross.push([r.id, Math.round(best.d)]); }
  }
  split(e, x, z) { const k = this.nodes.length; this.nodes.push([x, z]); this.adj.push([]); for (const end of [e.a, e.b]) this.adj[end] = this.adj[end].filter((q) => q.e !== e); this.edges.splice(this.edges.indexOf(e), 1); this.link(e.a, k, e.route); this.link(k, e.b, e.route); return k; }
  link(a, b, route) { const [ax, az] = this.nodes[a], [bx, bz] = this.nodes[b], d = Math.hypot(bx - ax, bz - az), e = { a, b, d, route }; this.edges.push(e); this.adj[a].push({ to: b, d, e }); this.adj[b].push({ to: a, d, e }); }
  // the nearest point on a way the company may walk (ok(route) says which)
  near(x, z, ok = () => true) { let best = null; for (const e of this.edges) { if (!ok(e.route)) continue; const [ax, az] = this.nodes[e.a], [bx, bz] = this.nodes[e.b], q = proj(x, z, ax, az, bx, bz); if (!best || q.d < best.d) best = { ...q, e }; } return best; }
  // the walk from (x0, z0) to the way nearest (x1, z1): { pts, m, off } or null
  path(x0, z0, x1, z1, ok = () => true) {
    const s = this.near(x0, z0, ok), g = this.near(x1, z1, ok); if (!s || !g) return null;
    if (s.e === g.e) { const pts = [[s.x, s.z], [g.x, g.z]]; return { pts, m: Math.hypot(g.x - s.x, g.z - s.z) + s.d, off: g.d }; }
    const N = this.nodes.length, S = N, G = N + 1, dist = new Float64Array(N + 2).fill(Infinity), prev = new Int32Array(N + 2).fill(-1), done = new Uint8Array(N + 2);
    const extra = (i) => { const out = []; if (i === s.e.a || i === s.e.b) out.push({ to: S, d: Math.hypot(this.nodes[i][0] - s.x, this.nodes[i][1] - s.z) }); if (i === g.e.a || i === g.e.b) out.push({ to: G, d: Math.hypot(this.nodes[i][0] - g.x, this.nodes[i][1] - g.z) }); return out; };
    const nbrs = (i) => i === S ? [s.e.a, s.e.b].map((to) => ({ to, d: Math.hypot(this.nodes[to][0] - s.x, this.nodes[to][1] - s.z) })) : i === G ? [] : [...this.adj[i].filter((q) => ok(q.e.route)), ...extra(i)];
    dist[S] = 0; for (;;) { let u = -1, du = Infinity; for (let i = 0; i < N + 2; i++) if (!done[i] && dist[i] < du) { du = dist[i]; u = i; } if (u < 0 || u === G) break; done[u] = 1;
      for (const q of nbrs(u)) if (du + q.d < dist[q.to]) { dist[q.to] = du + q.d; prev[q.to] = u; } }
    if (!isFinite(dist[G])) return null; const at = (i) => i === S ? [s.x, s.z] : i === G ? [g.x, g.z] : this.nodes[i], pts = []; for (let i = G; i >= 0; i = prev[i]) { pts.push(at(i)); if (i === S) break; }
    pts.reverse(); return { pts, m: dist[G] + s.d, off: g.d };
  }
}
