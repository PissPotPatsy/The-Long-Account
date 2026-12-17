// Stone: the look pass, V2, second part (sitting 116; new, by rule). Four stone faces painted in code at 256 px, each a stone at a
// time, and a weathering that three.js adds over any of them where it lies in the world: moss and lichen on the weather side, run-off
// streaks down the faces, ash on what is level. Soot is laid as its own film over doors and on chimney heads (sootFilm, sootCrown).
// Nothing here is imported; every colour, size and amount is new.
//   ashlar   dressed stone in even courses, fine-tooled margins, thin lime joints: the towers, Halwen, the gallery, Coldbarrow
//   coursed  squared stone in courses of mixed heights, pitched faces, wide joints: the Watchhouse, the toll house, the houses
//   dry      dry stone, no mortar, flat stones with dark voids and pinnings: the field walls, the folds and pens
//   rubble   random rubble in lime: the ruins, the stopped doors, the rough floors
// The courses keep the old tiles' sizes, so every wall shows the same number of stones as before; only the grain is finer.

import * as THREE from '../vendor/three.module.js';
import { WXU, WX_OFF, UNI } from './wxlook.js';

const N = 256;
export const rng = (seed) => { let q = seed; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
// value noise on a lattice of `per` cells across the tile, so it wraps
export const latt = (seed, per) => { const r = rng(seed), v = new Float32Array(per * per); for (let i = 0; i < v.length; i++) v[i] = r(); return (x, y) => {
  const fx = x / N * per, fy = y / N * per, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const g = (i, j) => v[(((j % per) + per) % per) * per + (((i % per) + per) % per)];
  return (g(ix, iy) * (1 - sx) + g(ix + 1, iy) * sx) * (1 - sy) + (g(ix, iy + 1) * (1 - sx) + g(ix + 1, iy + 1) * sx) * sy; }; };
export const fbmOf = (seed) => { const o = [latt(seed, 8), latt(seed + 1, 16), latt(seed + 2, 32), latt(seed + 3, 64)]; return (x, y) => o[0](x, y) * 0.4 + o[1](x, y) * 0.3 + o[2](x, y) * 0.2 + o[3](x, y) * 0.1; };

// courses: rows of blocks, each block {x0, x1, y0, y1, c: colour, ...}. Heights come from `hs` (cycled) and fill the tile.
export function courses(r, hs, wMin, wMax, pal) { const rows = []; let y = 0, i = 0; while (y < N) { let h = hs[i++ % hs.length]; if (N - y - h < Math.min(...hs) * 0.6) h = N - y; rows.push({ y0: y, y1: y + h, blocks: [] }); y += h; }
  for (const row of rows) { const start = Math.floor(r() * wMax); let x = start; while (x < start + N) { let w = wMin + Math.floor(r() * (wMax - wMin)); if (start + N - (x + w) < wMin) w = start + N - x;
    const c = pal[Math.floor(r() * pal.length)], k = 0.88 + r() * 0.24; row.blocks.push({ x0: x, x1: x + w, y0: row.y0, y1: row.y1, c: [c[0] * k, c[1] * k * (0.99 + r() * 0.02), c[2] * k * (0.98 + r() * 0.04)], worn: r() < 0.3, spall: r() < 0.14 ? Math.floor(r() * 4) : -1, ph: r() * 6.28, stain: r() < 0.12 }); x += w; } row.start = start; }
  return rows; }
export const blockAt = (rows, x, y) => { for (const row of rows) if (y >= row.y0 && y < row.y1) { const xx = x < row.start ? x + N : x; for (const b of row.blocks) if (xx >= b.x0 && xx < b.x1) return [b, xx]; return [row.blocks[0], x]; } return [rows[0].blocks[0], x]; };

function paint(kind) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data;
  const put = (x, y, rgb) => { const o = (y * N + x) * 4; D[o] = Math.max(0, Math.min(255, rgb[0])); D[o + 1] = Math.max(0, Math.min(255, rgb[1])); D[o + 2] = Math.max(0, Math.min(255, rgb[2])); D[o + 3] = 255; };
  const seed = { ashlar: 1161, coursed: 2207, dry: 3331, rubble: 4409, face: 5501 }[kind], r = rng(seed), fbm = fbmOf(seed + 50), fine = latt(seed + 60, 128), grit = rng(seed + 70);
  if (kind === 'ashlar' || kind === 'coursed') {
    const ash = kind === 'ashlar', rows = ash ? courses(r, [64], 64, 124, [[190, 184, 171], [181, 176, 164], [199, 192, 179], [173, 168, 160], [186, 177, 162], [194, 190, 181]])
      : courses(r, [44, 38, 48, 40, 46, 40], 40, 98, [[112, 116, 119], [121, 123, 125], [104, 107, 112], [125, 123, 117], [108, 109, 106], [117, 112, 106]]);
    const mortar = ash ? [150, 146, 136] : [78, 76, 72], jw = ash ? 1.6 : 2.6;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [b, xx] = blockAt(rows, x, y), w = b.x1 - b.x0, h = b.y1 - b.y0, i = xx - b.x0, j = y - b.y0;
      const n = fbm(x, y), f = fine(x, y), sp = grit(), jit = ash ? 0 : (n - 0.5) * 3 + (f - 0.5) * 2.2, dl = i + jit, dr = w - 1 - i + jit, dt = j + jit, db = h - 1 - j + jit, d = Math.min(dl, dr, dt, db);
      if (d < jw) { const k = 0.72 + n * 0.3 + (sp - 0.5) * 0.25; put(x, y, mortar.map((v) => v * k)); continue; }      // the joint, recessed and dark at its lips
      let k = 0.9 + (n - 0.5) * (ash ? 0.18 : 0.3) + (f - 0.5) * (ash ? 0.08 : 0.14) + (sp - 0.5) * (ash ? 0.07 : 0.12);
      const u = i / w * 2 - 1, v = j / h * 2 - 1;
      if (ash) { const e = d - jw;      // a dressed face: a lit top and left arris, a shadowed bottom and right, a tooled margin, the field pecked
        if (e < 2) k *= (d === dt || d === dl) ? 1.14 : 0.8; else if (e < 9) k *= 1 + 0.045 * Math.sin((d === dt || d === db ? xx : y) * 2.1 + b.ph) - 0.01; else k *= 0.97 + (sp < 0.08 ? -0.09 : 0) + (sp > 0.96 ? 0.07 : 0);
        if (b.worn) k *= 1.04 - (u * u + v * v) * 0.06; }
      else { k *= 1 + 0.13 * (1 - Math.min(1, u * u * 0.7 + v * v)) - 0.07 * (u + v);      // a pitched face: it bulges, lit from above and the left
        if (d - jw < 2) k *= (d === dt || d === dl) ? 1.08 : 0.78; }
      if (b.spall >= 0) { const cx = b.spall & 1 ? w - 6 : 6, cy = b.spall & 2 ? h - 6 : 6, q = Math.hypot(i - cx, (j - cy) * 1.3); if (q < 5 + n * 9 + (f - 0.5) * 7) k *= 0.76 + (q / 15) * 0.14 + (sp - 0.5) * 0.08; }      // a corner spalled off
      if (b.stain) k *= 1 - 0.1 * Math.max(0, v) * (0.6 + f * 0.8);      // a darker foot to the stone where water sits
      put(x, y, b.c.map((ch) => ch * k)); }
    if (!ash) for (let q = 0; q < 0; q++) { const row = rows[Math.floor(r() * rows.length)], x0 = Math.floor(r() * N), y0 = r() < 0.5 ? row.y0 : row.y1 - 3; for (let j = 0; j < 3; j++) for (let i = 0; i < 4 + r() * 4; i++) put((x0 + Math.floor(i)) % N, (y0 + j + N) % N, [118, 116, 110].map((ch) => ch * (0.8 + r() * 0.3))); }      // pinnings in the wide joints
  } else if (kind === 'face') {      // one dressed face, no joints: the quoins and the jambs, each block carrying its own
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = fbm(x, y), f = fine(x, y), sp = grit(); let k = 0.93 + (n - 0.5) * 0.12 + (f - 0.5) * 0.08 + (sp - 0.5) * 0.06 + 0.012 * Math.sin((x + y) * 1.7 + n * 4);
      const e = Math.min(x, y, N - 1 - x, N - 1 - y); if (e < 6) k *= 0.95 + e * 0.008; put(x, y, [252, 248, 240].map((ch) => ch * k)); }
  } else if (kind === 'dry') {
    const rows = courses(r, [30, 22, 36, 26, 34, 24, 30, 28], 26, 74, [[177, 172, 161], [163, 158, 147], [189, 184, 170], [147, 143, 134], [174, 169, 163], [168, 156, 140]]), voidC = [46, 43, 39];
    for (const row of rows) for (const b of row.blocks) { b.p = 4 + r() * 5; b.ix = 0.6 + r() * 1.8; b.iy = 0.5 + r() * 1.4; b.ox = (r() - 0.5) * 2; b.tilt = (r() - 0.5) * 0.3; b.wedge = (r() - 0.5) * 0.5; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [b, xx] = blockAt(rows, x, y), w = b.x1 - b.x0, h = b.y1 - b.y0, n = fbm(x, y), f = fine(x, y), sp = grit();
      const u = ((xx - b.x0 - b.ox) / w * 2 - 1), v = ((y - b.y0) / h * 2 - 1) + u * b.tilt, ru = 1 - b.ix * 2 / w, rv = (1 - b.iy * 2 / h) * (1 + b.wedge * u), e = Math.pow(Math.abs(u / ru), b.p) + Math.pow(Math.abs(v / rv), b.p), edge = 1 - 0.35 * (n - 0.35) - 0.25 * (f - 0.5);
      if (e > edge) { put(x, y, voidC.map((ch) => ch * (0.75 + n * 0.4 + (sp - 0.5) * 0.2))); continue; }      // the voids between the stones, no mortar
      let k = 0.86 + (n - 0.5) * 0.3 + (f - 0.5) * 0.16 + (sp - 0.5) * 0.12; k *= 1.08 - 0.2 * Math.max(0, v) - 0.06 * u; if (e > edge * 0.72) k *= v < 0 ? 1.1 : 0.78;      // lit along the top, shadowed under
      put(x, y, b.c.map((ch) => ch * k)); }
    for (let q = 0; q < 46; q++) { const x0 = r() * N, y0 = r() * N, rad = 1.5 + r() * 2.5; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { if (Math.hypot(i, j * 1.4) > rad) continue; const xi = ((Math.round(x0 + i) % N) + N) % N, yi = ((Math.round(y0 + j) % N) + N) % N, o = (yi * N + xi) * 4; if (D[o] < 70) put(xi, yi, [128, 124, 116].map((ch) => ch * (0.8 + r() * 0.3))); } }      // small pinning stones wedged in the voids
  } else {      // rubble: random stones of every size in pale lime, the lime weathered back between them
    const pts = [], pal = [[76, 73, 68], [85, 81, 75], [67, 66, 63], [92, 87, 79], [72, 73, 73], [79, 74, 65]];
    for (let q = 0; q < 130; q++) pts.push([r() * N, r() * N, 0.84 + r() * 0.3, pal[Math.floor(r() * pal.length)]]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let d1 = 1e9, d2 = 1e9, b = null, bx = 0, by = 0;
      for (const p of pts) { let dx = x - p[0], dy = y - p[1]; if (dx > N / 2) dx -= N; else if (dx < -N / 2) dx += N; if (dy > N / 2) dy -= N; else if (dy < -N / 2) dy += N; const dd = Math.hypot(dx, dy * 1.3); if (dd < d1) { d2 = d1; d1 = dd; b = p; bx = dx; by = dy; } else if (dd < d2) d2 = dd; }
      const n = fbm(x, y), f = fine(x, y), sp = grit(), gap = d2 - d1;
      if (gap < 2.6 + n * 1.2) { put(x, y, [100, 95, 85].map((ch) => ch * (0.82 + n * 0.3 + (sp - 0.5) * 0.22))); continue; }
      let k = b[2] * (0.92 + (n - 0.5) * 0.22 + (f - 0.5) * 0.14 + (sp - 0.5) * 0.1) * (0.84 + 0.22 * Math.min(1, gap / 10)); if (gap < 5.6 + n * 2) k *= by < 0 ? 0.86 : 0.62; else if (gap < 9) k *= by < 0 ? 1.08 : 0.96;
      put(x, y, b[3].map((ch) => ch * k)); } }
  g.putImageData(im, 0, 0); c._stone = kind; c._fine = true; return c; }

const cache = {};
export const stoneTile = (kind) => cache[kind] || (cache[kind] = paint(kind));
// a canvas made from a stone tile (drawn over it at full size) carries its kind and is filtered finely too
export const stoneLike = (cv, kind) => { cv._stone = kind; cv._fine = true; return cv; };

// ---- weathering, in the shader -------------------------------------------------------------------------------------------------
// uW: x moss, y lichen, z ash, per country (the fen is damp; the highland is cold and ash-grey). The weather comes from the north-west,
// as the drifts do (masonry.js). A face marked inside (the attribute wIn, 1) keeps its stone clean: roofed rooms grow nothing.
export const WEATHER = { value: new THREE.Vector3(0.8, 0.7, 0.7) };
// how much of each the surface takes, as a multiple of the country's: wood greys and takes little moss, slate takes lichen, thatch moss
const KV = (a, b, c) => ({ value: new THREE.Vector3(a, b, c) });
export const KIND_W = { stone: KV(1, 1, 1), wood: KV(0.12, 0.35, 0.6), roofboard: KV(0.35, 0.4, 0.45), slate: KV(0.8, 1.15, 0.9), thatch: KV(1.15, 0.12, 0.6), turf: KV(0, 0, 0.35), heather: KV(0, 0, 0.35) };
// roofs laid by where they lie, not by their faces' own UVs, so a slate is a slate's size on any roof however it was built: metres a tile
const WORLD_UV = { slate: 1.6, thatch: 2.0, turf: 2.4, heather: 2.4 };
export const WEATHER_BY_ZONE = { z3: [0.85, 0.6, 0.55], z2: [0.6, 0.8, 0.7], z1: [0.3, 0.9, 0.85] };
const NOISE = `
float wsH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float wsN(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(wsH(i), wsH(i + vec2(1.0, 0.0)), u.x), mix(wsH(i + vec2(0.0, 1.0)), wsH(i + vec2(1.0, 1.0)), u.x), u.y); }
float wsF(vec2 p) { return wsN(p) * 0.55 + wsN(p * 2.07 + 13.1) * 0.3 + wsN(p * 4.13 + 7.7) * 0.15; }
`;
export function weatherMaterial(m) {
  if (m.userData.weathered || !m.map || !m.map.image || !m.map.image._stone) return false; m.userData.weathered = true;
  m.defaultAttributeValues = Object.assign({}, m.defaultAttributeValues || {}, { wIn: [0] });
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, rd) => { if (prev) prev(sh, rd); sh.uniforms.uW = WEATHER; sh.uniforms.uK = KIND_W[m.map.image._stone] || KIND_W.stone; const per = WORLD_UV[m.map.image._stone];
    if (!WX_OFF) { for (const k in WXU) sh.uniforms[k] = WXU[k]; sh.fragmentShader = '#define WX_ON\n' + UNI + sh.fragmentShader; }
    sh.vertexShader = 'attribute float wIn;\nvarying vec3 vWsP;\nvarying vec3 vWsN;\nvarying float vWsIn;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wsq = vec4(transformed, 1.0); vec3 wsn = objectNormal;
      #ifdef USE_INSTANCING
        wsq = instanceMatrix * wsq; wsn = mat3(instanceMatrix) * wsn;
      #endif
      wsq = modelMatrix * wsq; vWsP = wsq.xyz; vWsN = normalize(mat3(modelMatrix) * wsn); vWsIn = wIn;`);
    if (per) { sh.uniforms.uPer = { value: per }; sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
      vec3 wn0 = normalize(vWsN); float wl = length(wn0.xz); vec2 wdir = wl > 0.05 ? wn0.xz / wl : vec2(0.0, 1.0);
      vec3 wsv = normalize(vec3(wdir.x * wn0.y, -wl, wdir.y * wn0.y) + vec3(0.0, 0.0, 1e-4));
      vec4 sampledDiffuseColor = texture2D(map, vec2(dot(vWsP.xz, vec2(-wdir.y, wdir.x)), dot(vWsP, wsv)) / uPer);      /* along the eaves and down the slope */
      diffuseColor *= sampledDiffuseColor;`); }
    sh.fragmentShader = 'uniform vec3 uW;\nuniform vec3 uK;\n' + (per ? 'uniform float uPer;\n' : '') + 'varying vec3 vWsP;\nvarying vec3 vWsN;\nvarying float vWsIn;\n' + NOISE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec3 W3 = uW * uK;
        vec3 n = normalize(vWsN); vec3 p = vWsP; float outs = 1.0 - clamp(vWsIn, 0.0, 1.0); if (!gl_FrontFacing) outs = 0.0;
        vec2 q = abs(n.y) > 0.7 ? p.xz : (abs(n.x) > abs(n.z) ? p.zy : p.xy);
        float side = 1.0 - smoothstep(0.55, 0.85, abs(n.y)), up = smoothstep(0.6, 0.92, n.y);
        if (outs > 0.01) {
          float wet = side * max(0.0, dot(normalize(n.xz + vec2(1e-4)), vec2(-0.7071, -0.7071)));      /* the weather side */
          float st = wsN(vec2(q.x * 6.0, p.y * 0.55));      /* run-off down the faces */
          diffuseColor.rgb *= (1.0 - side * outs * 0.14 * smoothstep(0.58, 0.85, st)) * mix(vec3(1.0), vec3(0.86, 0.98, 0.8), wet * W3.x * outs * 0.45);      /* and a green stain on the weather side */
          float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), joint = 1.0 - smoothstep(0.025, 0.09, lum), sp = wsN(q * 30.0);
          float ma = W3.x * outs * (wet * 0.9 + up * 0.6 + 0.08);
          if (ma > 0.02) { float m = wsN(q * 1.4 + 3.0) * 0.62 + wsN(q * 2.9 + 16.1) * 0.38 + joint * 0.14 + (sp - 0.5) * 0.1;
            float mk = smoothstep(0.8 - ma * 0.28, 0.82 - ma * 0.28, m);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.072, 0.02) * (0.6 + 0.8 * sp), mk * 0.92); }      /* moss, from the joints out */
          float la = W3.y * outs * (0.35 + wet * 0.45 + up * 0.35);
          if (la > 0.02) { float reg = wsN(q * 1.9 + 9.0); la *= smoothstep(0.35, 0.65, reg);
            float l = wsN(q * 15.0 + 17.0) * 0.6 + wsN(q * 38.0 + 3.0) * 0.4, lk = smoothstep(0.8, 0.82, l + la * 0.06) * min(1.0, la * 1.4);
            vec3 lc = mix(vec3(0.34, 0.15, 0.035), vec3(0.24, 0.25, 0.19), step(0.5, fract(reg * 7.0)));
            diffuseColor.rgb = mix(diffuseColor.rgb, lc * (0.8 + 0.4 * sp), clamp(lk, 0.0, 0.9)); }      /* lichen: small orange and grey-green crusts */
        }
        if (up > 0.01) { float ak = up * smoothstep(0.5, 0.7, wsF(q * 1.8 + 5.0) + W3.z * 0.12) * W3.z * (0.5 + 0.5 * outs);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.295, 0.275), ak * 0.7); }      /* ash lying on what is level */
        #ifdef WX_ON
        { float roof = smoothstep(0.42, 0.8, n.y) * outs, sa = uAshS * roof * smoothstep(0.66 - 0.32 * uAshS, 0.74 - 0.32 * uAshS, wsF(q * 1.3 + 21.0) + W3.z * 0.1);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.355, 0.335) * (1.0 - 0.4 * uWetT.x), sa * 0.6);      /* V4: ash settling while it falls, on wall tops and roofs */
          float wf = side * max(0.0, dot(normalize(n.xz + vec2(1e-4)), vec2(-0.7071, -0.7071)));
          diffuseColor.rgb *= 1.0 - uWetT.x * outs * (0.2 + 0.16 * wf + 0.12 * up); }      /* and wet: darker, the weather side most */
        #endif
      }`);
  };
  const key0 = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  m.customProgramCacheKey = () => key0() + (WX_OFF ? '|stoneW5|' : '|stoneW7|') + (WORLD_UV[m.map.image._stone] ? 'w' : ''); m.needsUpdate = true; return true; }
export function weatherScene(root) { let n = 0; root.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && weatherMaterial(m)) n++; }); return n; }

// mark every face of a box-like geometry that looks toward (cx, cz) in its parent's coordinates as inside. `mesh` gives the position
// and turn the geometry stands at in that parent. all: every face inside (a partition under a roof).
export function markInside(mesh, cx, cz, all = false) {
  const g = mesh.geometry, p = g.attributes.position, nn = g.attributes.normal, a = new Float32Array(p.count), cy = Math.cos(mesh.rotation.y), sy = Math.sin(mesh.rotation.y);
  for (let i = 0; i < p.count; i++) { const lx = nn.getX(i), lz = nn.getZ(i), ny = nn.getY(i), nx = lx * cy + lz * sy, nz = -lx * sy + lz * cy, px = mesh.position.x + p.getX(i) * cy + p.getZ(i) * sy, pz = mesh.position.z - p.getX(i) * sy + p.getZ(i) * cy;
    a[i] = all ? 1 : Math.abs(ny) > 0.5 ? 0 : (nx * (cx - px) + nz * (cz - pz) > 0 ? 1 : 0); }
  g.setAttribute('wIn', new THREE.BufferAttribute(a, 1)); }

// ---- soot ------------------------------------------------------------------------------------------------------------------------
let sootCv = null, crownCv = null, sootM = null, crownM = null;
const sootCanvas = () => sootCv || (sootCv = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'), r = rng(577), im = g.createImageData(128, 128), D = im.data, n = fbmOf(590);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = (x - 64) / 64, v = 1 - y / 128, wide = 0.42 + v * 0.5, a = Math.max(0, 1 - Math.abs(u) / wide) ** 1.4 * Math.max(0, 1 - v) ** 1.2 * (0.55 + 0.7 * n(x * 2, y)) * (0.8 + 0.4 * Math.abs(Math.sin(x * 0.37 + n(x, 0) * 6)));
    const o = (y * 128 + x) * 4; D[o] = 18; D[o + 1] = 15; D[o + 2] = 13; D[o + 3] = Math.min(235, a * 255 * (0.9 + r() * 0.2)); }
  g.putImageData(im, 0, 0); return c; })());
const crownCanvas = () => crownCv || (crownCv = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), r = rng(611), im = g.createImageData(64, 64), D = im.data, n = fbmOf(620);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = 1 - y / 64, a = Math.pow(v, 1.6) * (0.6 + 0.6 * n(x * 4, y * 2)) * (0.85 + 0.3 * Math.abs(Math.sin(x * 0.9 + n(x * 4, 0) * 5))); const o = (y * 64 + x) * 4; D[o] = 16; D[o + 1] = 14; D[o + 2] = 12; D[o + 3] = Math.min(240, a * 280 * (0.9 + r() * 0.2)); }
  g.putImageData(im, 0, 0); return c; })());
const filmMat = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); };
// a film of soot up a wall from a door head: w wide (the door's width and more), rising h; its foot centred at the local origin, facing +z
export function sootFilm(w, h = 1.5) { sootM = sootM || filmMat(sootCanvas()); const g = new THREE.PlaneGeometry(w + 0.7, h); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, sootM); m.renderOrder = 2; return m; }
// soot black round the head of a chimney stack s wide (square), its top at y = 0: four films hanging down the stack's faces
export function sootCrown(s, d = 0.9) { crownM = crownM || filmMat(crownCanvas()); const G = new THREE.Group();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, g = new THREE.PlaneGeometry(s + 0.02, d), m = new THREE.Mesh(g, crownM); m.position.set(Math.sin(a) * (s / 2 + 0.012), -d / 2, Math.cos(a) * (s / 2 + 0.012)); m.rotation.y = a; m.renderOrder = 2; G.add(m); }
  return G; }
