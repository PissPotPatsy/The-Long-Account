// The relief's rivers (sitting 127, left from V1 and V5): each river of data/relief/ given its own cut channel and running water,
// and at every crossing of a way a bridge (a road) or a stake-marked ford (a track). The ways keep their own height, so every walk
// stays as it was; the channel is cut only away from the ways, the lands, the dam, the Roofed Mile and the places. Every width,
// depth, level, bridge and ford here is new; the stake-marked ford takes its look from the lore's own (Z4's "a stake-marked ford,
// its stakes leaning", lore/map-design). ?oldrivers turns it all off.
import * as THREE from '../vendor/three.module.js';
import { WATERU, WATER_GLSL } from './water.js';
import { WXU, WX_NOISE } from './wxlook.js';

export const OLDRIVERS = typeof location !== 'undefined' && /[?&]oldrivers\b/.test(location.search);
const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// o: { rivers (the compiled relief's), cat (data/rivers' zone: its crossings), base(x, z) → the ground with no channel, keep(x, z) → 1
//      where the channel may be cut, 0 where it may not (a land, the dam, a place a beat stands on), roadHalf, trackHalf, segs }
export async function loadRivers() { for (const b of ['../data/', 'data/']) { try { const r = await fetch(b + 'rivers/catalogue.json'); if (r.ok) return await r.json(); } catch (e) { /* the next */ } } return null; }
export function prepRivers(o) {
  const t0 = performance.now(), runs = [], CELL = 10, grid = new Map(), key = (i, j) => i * 100003 + j;
  for (const f of o.rivers) { if (f.dry) continue; const P = f.pts || []; if (P.length < 2) continue; const half = f.w / 2, depth = Math.max(0.6, f.d), pts = [];
    for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2)); for (let k = i === 1 ? 0 : 1; k <= n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    // the level falls with the land from the head and never rises; where the relief's line climbs under its own water it is let up
    // two centimetres a pace, so no bank stands more than about three and a half metres over the water (new)
    const lv = [], kk = []; let s = 1e9; for (const [x, z] of pts) { const g = o.base(x, z) - 0.9 - depth * 0.2; s = Math.min(s, g); if (g - s > 3.5) s = Math.min(g - 3.5, s + 0.04); lv.push(s); kk.push(o.keep(x, z)); }
    runs.push({ name: f.name, half, depth, pts, lv, kk }); }
  runs.forEach((r, ri) => r.pts.forEach(([x, z], k) => { const g = key(Math.floor(x / CELL), Math.floor(z / CELL)); let a = grid.get(g); if (!a) grid.set(g, a = []); a.push([ri, k]); }));
  const REACH = 16;
  const nearest = (x, z) => { let bd = 1e9, br = null, bk = 0; const i0 = Math.floor((x - REACH) / CELL), i1 = Math.floor((x + REACH) / CELL), j0 = Math.floor((z - REACH) / CELL), j1 = Math.floor((z + REACH) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = grid.get(key(i, j)); if (!a) continue; for (const [ri, k] of a) { const p = runs[ri].pts[k], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; br = ri; bk = k; } } }
    return br === null ? null : { r: runs[br], k: bk, d: Math.sqrt(bd) }; };
  // the channel's cross-section: a bed below the level within the river's half-width, banks rising at about one in two beyond it,
  // let out to the ground over the last six metres of its reach
  const profile = (q) => { const { r, k, d } = q, L = r.lv[k]; return d < r.half ? L - r.depth * (1 - (d / r.half) ** 2) : L + 0.35 + (d - r.half) * 0.55; };
  // a ford: the track let down to a hand's depth under the water and the channel's bed raised to it, over the river's width and eight
  // metres either side along the track (new); fords are filled in below, once the crossings are known
  const fords = [];
  const fordAt = (x, z) => { for (const c of fords) { const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) > c.half + 20 || Math.abs(dz) > c.half + 20) continue; const s = Math.abs(dx * c.wx + dz * c.wz), a = Math.abs(dx * c.wz - dz * c.wx), k = (1 - sstep(c.half + 2, c.half + 12, s)) * (1 - sstep(4, 13, a)); if (k > 0) return { k, bed: c.level - 0.12 + 0.12 * Math.max(0, a - 1.5) + 0.05 * Math.max(0, s - c.half) }; } return null; };      /* a broad, shallow crossing, the track in its middle */
  function cut(x, z, h, w) { const q = nearest(x, z); if (!q || q.d > REACH) return h; const kp = q.r.kk[q.k]; if (kp <= 0) return h; const f = fords.length ? fordAt(x, z) : null; let p = profile(q); if (f) p = Math.max(p, f.bed); if (p >= h) return h;
    const hw = (w.kind === 'road' ? o.roadHalf : o.trackHalf) + 1.2, pw = Math.max(w.d < hw ? 0 : sstep(hw, hw + 7, w.d), f ? f.k : 0); if (pw <= 0) return h;      /* the way keeps its height over the water, but at a ford */
    return h + (p - h) * kp * pw * (1 - sstep(REACH - 6, REACH, q.d)); }
  const ford = (x, z, h) => { if (!fords.length) return h; const f = fordAt(x, z); return f && f.bed < h ? h + (f.bed - h) * f.k : h; };
  // the water is drawn where the channel is cut whole; where a land or a place stops it, the beck sinks (new)
  const water = []; for (const r of runs) { let cur = null; r.pts.forEach((p, k) => { if (r.kk[k] > 0.95) { if (!cur) water.push(cur = { r, k0: k, k1: k }); cur.k1 = k; } else cur = null; }); }
  // the crossings data/rivers/ draws, matched to where each run meets its way
  const crossings = []; for (const c of (o.cat && o.cat.crossings) || []) { if (c.draws !== 'bridge' && c.draws !== 'ford') continue; const q = nearest(c.at[0], c.at[1]); if (!q) continue;
    let best = null, bd = 1e9; for (const g of o.segs) { const dx = g.bx - g.ax, dz = g.bz - g.az, t = Math.max(0, Math.min(1, ((c.at[0] - g.ax) * dx + (c.at[1] - g.az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(c.at[0] - g.ax - t * dx, c.at[1] - g.az - t * dz); if (d < bd) { bd = d; best = { x: g.ax + t * dx, z: g.az + t * dz, g }; } }
    if (!best || bd > 6 || q.r.kk[q.k] < 0.95) continue;      /* none where a land or a place keeps the ground as it stands */ const gl = Math.hypot(best.g.bx - best.g.ax, best.g.bz - best.g.az) || 1, a = q.r.pts[Math.max(0, q.k - 1)], b = q.r.pts[Math.min(q.r.pts.length - 1, q.k + 1)];
    crossings.push({ x: best.x, z: best.z, kind: c.draws, name: c.name, river: c.river, half: q.r.half, level: q.r.lv[q.k], wx: (best.g.bx - best.g.ax) / gl, wz: (best.g.bz - best.g.az) / gl, rx: b[0] - a[0], rz: b[1] - a[1] }); }
  for (const c of crossings) if (c.kind === 'ford') fords.push(c);
  for (const sp of water) for (let k = sp.k0; k <= sp.k1; k++) (sp.r.wk || (sp.r.wk = new Uint8Array(sp.r.pts.length)))[k] = 1;
  // the water's level where a point lies in it, else none; and how far the country's coarse ground is let down under the fine (region.js)
  const wet = (x, z) => { const q = nearest(x, z); return q && q.r.wk && q.r.wk[q.k] && q.d < q.r.half + 0.3 ? q.r.lv[q.k] : -1e9; };
  const sink = (x, z) => { const q = nearest(x, z); return !q || q.r.kk[q.k] <= 0 ? 0 : 2.5 * (1 - sstep(REACH - 5, REACH, q.d)); };
  return { runs, water, crossings, cut, ford, wet, sink, REACH, ms: Math.round(performance.now() - t0), on: true };
}

// the water, the bridges and the fords, once the ground is laid
// running water, sitting 122's look carried downstream: its level is its own height; the ripples run with the current (the 'flow'
// attribute, metres a second, along the river) and a little with the wind; white broken water where it runs fast or shallow (new)
export function runningWater() {
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uDeep: { value: new THREE.Vector3(0.03, 0.045, 0.042) }, uShallow: { value: new THREE.Vector3(0.07, 0.08, 0.065) }, uBank: { value: new THREE.Vector3(0.035, 0.038, 0.032) } }]);
  for (const k in WATERU) u[k] = WATERU[k]; u.uWind = WXU.uWind; u.uWxT = WXU.uWxT;
  const m = new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 flow; varying vec3 vW; varying vec3 vF;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vF = flow; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uWxT; uniform vec3 uDeep, uShallow, uBank, uWind; uniform vec3 skyLo, skyHi; varying vec3 vW; varying vec3 vF;
      ${WATER_GLSL}${WX_NOISE}
      #include <fog_pars_fragment>
      void main(){ vec3 V = normalize(cameraPosition - vW); float t = uWxT, sp = length(vF.xy), edge = vF.z;
        vec2 d = sp > 1e-3 ? vF.xy / sp : vec2(0.0, 1.0), sd = vec2(-d.y, d.x), q = vW.xz, lq = vec2(dot(q, sd), dot(q, d));      /* along and across the stream */
        vec2 adv = vec2(0.0, -t * sp) - vec2(dot(uWind.xy, sd), dot(uWind.xy, d)) * t * 0.3 * uWind.z;
        float a = wxN(vec2(lq.x * 1.4, lq.y * 0.5) + adv) - 0.5, b = wxN(vec2(lq.x * 3.1, lq.y * 1.2) + adv * 1.6 + 4.0) - 0.5, c = wxN(vec2(lq.x * 7.0, lq.y * 3.0) + adv * 2.4 + 9.0) - 0.5;      /* ripples drawn out down the current */
        float amp = 0.12 + 0.25 * sp + 0.3 * uWind.z; vec3 N = normalize(vec3((a + b * 0.6 + c * 0.3) * amp, 1.0, (b - a * 0.4 + c * 0.3) * amp));
        float fres = 0.04 + 0.96 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
        vec3 sky = mix(skyLo, skyHi, clamp(1.0 - V.y * 1.4, 0.0, 1.0)) * (0.9 + 0.2 * a) * 0.5;
        vec2 dir = normalize(vW.xz - cameraPosition.xz + vec2(1e-4)); float bk = 0.0;      /* the banks given back, read from the heights */
        for (int i = 1; i <= 4; i++) { float k = float(i * i) * 1.5; float h = wHgt(vW.xz + dir * k + N.xz * 1.0); if (h > -50.0) bk = max(bk, clamp((h - vW.y) / (k * 0.4), 0.0, 1.0)); }
        vec3 refl = mix(sky, uBank, bk * 0.9);
        float dep = mix(0.1, 1.6, smoothstep(0.0, 0.85, 1.0 - edge));      /* shallow at the edges, deep in the run */
        vec3 body = mix(uShallow, uDeep, smoothstep(0.05, 1.6, dep));
        vec3 col = mix(body, refl, clamp(fres * 1.1 + 0.1, 0.0, 0.8));
        float white = smoothstep(0.8, 0.97, wxN(vec2(lq.x * 2.2, lq.y * 0.8) + adv * 1.3 + 17.0) * 0.9 + 0.08 * sp - 0.5 * (1.0 - edge)) * (0.12 + 0.15 * sp);      /* broken water, most at the edges and where it runs fast */
        col = mix(col, vec3(0.42, 0.44, 0.42), clamp(white, 0.0, 0.3));
        col += vec3(0.07, 0.075, 0.08) * wRings(q, t) * uSleet;
        gl_FragColor = vec4(col, mix(0.55, 0.95, smoothstep(0.0, 0.5, 1.0 - edge)));
        #include <fog_fragment>
      }` });
  m.userData.water = true; return m; }
export function drawRivers(riv, o) {
  const { root, height, rng } = o, G = new THREE.Group(); G.name = 'rivers'; root.add(G);
  const wm = runningWater(); let wverts = 0;
  for (const sp of riv.water) { const r = sp.r; if (sp.k1 - sp.k0 < 3) continue; const P = [], F = [], I = [], NC = 5, fall = Math.max(0, r.lv[sp.k0] - r.lv[sp.k1]), len = (sp.k1 - sp.k0) * 2, speed = 0.5 + Math.min(1.6, fall / Math.max(20, len) * 40);
    for (let k = sp.k0; k <= sp.k1; k++) { const a = r.pts[Math.max(0, k - 1)], b = r.pts[Math.min(r.pts.length - 1, k + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      const w = r.half + 0.5, y = r.lv[k], end = Math.min(1, (k - sp.k0) / 6, (sp.k1 - k) / 6);      /* the water thins out where the beck sinks */
      for (let c = 0; c < NC; c++) { const o = (c / (NC - 1) * 2 - 1) * w * (0.4 + 0.6 * end); P.push(r.pts[k][0] - dz * o, y, r.pts[k][1] + dx * o); F.push(dx * speed, dz * speed, Math.abs(o) / w); }
      if (k > sp.k0) { const q0 = (k - sp.k0 - 1) * NC, q1 = q0 + NC; for (let c = 0; c < NC - 1; c++) I.push(q0 + c, q1 + c, q0 + c + 1, q0 + c + 1, q1 + c, q1 + c + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(F, 3)); g.setIndex(I); wverts += P.length / 3;
    const mesh = new THREE.Mesh(g, wm); mesh.renderOrder = 1; mesh.frustumCulled = true; g.computeBoundingSphere(); mesh.userData.rivers = true; G.add(mesh); }
  // bridges and fords
  const stoneM = new THREE.MeshLambertMaterial({ color: 0x8a857a }), darkM = new THREE.MeshLambertMaterial({ color: 0x2e2a26 }), woodM = new THREE.MeshLambertMaterial({ color: 0x5e4e3a });
  const box = (w, h, d, m, x, y, z, ry, rx = 0, rz = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.order = 'YXZ'; b.rotation.set(rx, ry, rz); b.castShadow = true; b.receiveShadow = true; G.add(b); return b; };
  let bridges = 0, fords = 0;
  for (const c of riv.crossings) { const ry = Math.atan2(c.wx, c.wz), y = height(c.x, c.z), span = c.half * 2 + 3;
    if (c.kind === 'bridge') { for (const s of [-1, 1]) { const px = c.x + c.wz * s * 3.1, pz = c.z - c.wx * s * 3.1; box(0.45, 0.8, span, stoneM, px, y + 0.4, pz, ry); box(0.55, 0.1, span + 0.1, stoneM, px, y + 0.85, pz, ry); }      /* parapets along the road over the water */
      for (const e of [-1, 1]) { const ex = c.x + c.wx * e * (span / 2 + 0.3), ez = c.z + c.wz * e * (span / 2 + 0.3); for (const s of [-1, 1]) box(0.7, 1.1, 0.7, stoneM, ex + c.wz * s * 3.1, y + 0.45, ez - c.wx * s * 3.1, ry); }      /* end piers */
      for (const s of [-1, 1]) { const fx = c.x + c.wz * s * 3.4, fz = c.z - c.wx * s * 3.4, top = y - 0.2, lv = c.level; if (top - lv > 0.4) { box(span, top - lv, 0.6, stoneM, fx, (top + lv) / 2, fz, ry + Math.PI / 2); box(c.half * 1.6, Math.min(1.4, top - lv - 0.1), 0.65, darkM, fx, lv + Math.min(1.4, top - lv - 0.1) / 2, fz, ry + Math.PI / 2); } }      /* the arch's face, its dark opening over the water */
      bridges++; }
    else { const fy = y;
      for (let k = -2; k <= 2; k++) { const sx = c.x + c.wx * k * 0.9 + c.wz * 1.5 + (rng() - 0.5) * 0.3, sz = c.z + c.wz * k * 0.9 - c.wx * 1.5 + (rng() - 0.5) * 0.3;      /* beside the track, for a dry foot */ const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneM); st.scale.set(1.2, 0.45, 1); st.position.set(sx, Math.max(height(sx, sz), c.level - 0.1) + 0.05, sz); G.add(st); }      /* stepping stones */
      for (const e of [-1, 1]) for (const s of [-1, 1]) { const x = c.x + c.wx * e * (span / 2) + c.wz * s * 1.6, z = c.z + c.wz * e * (span / 2) - c.wx * s * 1.6; box(0.07, 1.3, 0.07, woodM, x, height(x, z) + 0.55, z, 0, (rng() - 0.5) * 0.35, (rng() - 0.5) * 0.35); }      /* the stakes that mark it, leaning */
      fords++; } }
  G.traverse((m) => { if (m.isMesh) m.userData.rivers = true; });
  return { group: G, bridges, fords, wverts, hide(on) { G.visible = !on; } };
}
