// Surfaces: the look pass, V2, third part (sitting 117; new, by rule). Wood, roof boards, slate, thatch, turf, heather, iron and cloth
// painted in code at 256 px, as stone.js paints the stone, each wrapping without a seam. Nothing here is imported; every colour, size
// and amount is new. Each keeps the old tile's scale (as many boards, slates or courses to a metre as before) and about its brightness,
// so every material that tints it keeps its colour.
//   wood       boards with their grain, knots, checks, nail holes and butt joints, silvered where the weather has had them
//   roofboard  narrower boards under a skin of ash, for the houses' plank roofs
//   slate      slates in courses, each a little different, the lap's shadow under every course, a slipped one here and there
//   thatch     reed laid in courses, the butts ragged along each course's foot, darker where it is old
//   turf       a turf roof: grass, dead grass and the soil showing
//   heather    a heather roof: woody stems, dark purple-brown, grey-green
//   iron       wrought iron, dark and hammered, rust blooming at its edges and in its pits
//   cloth      a plain weave, near white so whatever colours it keeps its colour, with wear and a few stains
// Wood, roof boards, slate and thatch take the weathering of stone.js, each in its own measure (KIND_W there); slate, thatch, turf and
// heather are laid by where they lie in the world (WORLD_UV there), so a slate is a slate's size on any roof.

import { rng, latt, fbmOf, courses, blockAt } from './stone.js';

const N = 256;
const clamp = (v) => Math.max(0, Math.min(255, v));

function paint(kind) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data;
  const put = (x, y, rgb, a = 255) => { const o = (((y % N) + N) % N * N + (((x % N) + N) % N)) * 4; D[o] = clamp(rgb[0]); D[o + 1] = clamp(rgb[1]); D[o + 2] = clamp(rgb[2]); D[o + 3] = a; };
  const get = (x, y) => { const o = (((y % N) + N) % N * N + (((x % N) + N) % N)) * 4; return [D[o], D[o + 1], D[o + 2]]; };
  const seed = { wood: 6101, roofboard: 6211, slate: 6301, thatch: 6421, turf: 6551, heather: 6661, iron: 6771, cloth: 6881 }[kind];
  const r = rng(seed), fbm = fbmOf(seed + 10), fine = latt(seed + 20, 128), mid = latt(seed + 30, 32), sp = rng(seed + 40);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  if (kind === 'wood' || kind === 'roofboard') {
    const bh = kind === 'wood' ? 64 : 32, nb = N / bh, pal = [[90, 64, 43], [82, 59, 40], [96, 69, 46], [76, 56, 39], [87, 62, 42], [83, 62, 45]];
    const boards = []; for (let i = 0; i < nb; i++) boards.push({ c: pal[Math.floor(r() * pal.length)].map((v) => v * (0.9 + r() * 0.2)), ph: r() * 40, joint: r() < 0.55 ? Math.floor(r() * N) : -1, knots: Array.from({ length: Math.floor(r() * 3) }, () => [r() * N, 8 + r() * (bh - 16), 3 + r() * 5]), silver: 0.08 + r() * 0.28 });
    const ash = [150, 146, 138], grey = [84, 78, 71];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const bi = Math.floor(y / bh), b = boards[bi], j = y - bi * bh, n = fbm(x, y), f = fine(x, y), s = sp();
      if (j < 2) { put(x, y, [34, 28, 22].map((v) => v * (0.8 + n * 0.5))); continue; }      // the gap between boards
      if (b.joint >= 0 && Math.abs(((x - b.joint + N + N / 2) % N) - N / 2) < 1.2) { put(x, y, [40, 32, 26]); continue; }      // a butt joint
      let warp = 0; for (const [kx, ky, kr] of b.knots) { let dx = x - kx; if (dx > N / 2) dx -= N; else if (dx < -N / 2) dx += N; const dy = j - ky, d = Math.hypot(dx / 1.6, dy); if (d < kr * 4) warp += (kr * 4 - d) * Math.sign(dy || 1) * 0.6; }
      const ln = Math.pow(1 - Math.abs(Math.sin((j + warp + n * 16 + b.ph) * 0.62)), 7), fl = Math.sin((j + warp * 0.5 + n * 30) * 2.7 + x * 0.004) * 0.5 + 0.5, ray = Math.pow(1 - Math.abs(Math.sin((j * 0.4 + warp + n * 22) * 1.9)), 12);
      let k = 1.02 - ln * 0.38 - ray * 0.1 + (mid(x, bi * 61 + j * 0.2) - 0.5) * 0.12 + fl * 0.05 + (f - 0.5) * 0.12 + (s - 0.5) * 0.07;      // the grain: dark late-wood lines on the lighter early wood if (j < 4 || j > bh - 3) k *= 0.86;      // the arrises worn round
      let col = b.c.map((v) => v * k);
      for (const [kx, ky, kr] of b.knots) { let dx = x - kx; if (dx > N / 2) dx -= N; else if (dx < -N / 2) dx += N; const d = Math.hypot(dx / 1.4, j - ky); if (d < kr) col = col.map((v) => v * (0.55 + 0.25 * Math.sin(d * 2.2))); }
      if (mid(x * 0.3, y) > 0.82 && Math.abs(Math.sin((j + n * 9) * 0.5)) < 0.05) col = col.map((v) => v * 0.55);      // a check along the grain
      col = mix(col, grey, Math.max(0, Math.min(0.6, b.silver + (n - 0.5) * 0.5 + (j < 6 || j > bh - 6 ? 0.12 : 0))));      // silvered by the weather
      if (kind === "roofboard") col = mix(col, ash, Math.max(0, Math.min(0.55, (fbm(x + 77, y * 4) - 0.45) * 2.2)));      // the skin of ash
      put(x, y, col); }
    for (const b of boards) if (b.joint >= 0) for (const dy of [0.3, 0.7]) { const nx = b.joint + 5, ny = boards.indexOf(b) * bh + Math.round(bh * dy); for (let q = 0; q < 4; q++) put(nx + (q & 1), ny + (q >> 1), [36, 30, 26]); }      // nails at the joints
  } else if (kind === 'slate') {
    const rows = courses(r, [32], 26, 52, [[96, 99, 104], [88, 92, 98], [102, 104, 110], [86, 88, 90], [100, 100, 102], [106, 102, 96]]);
    for (const row of rows) for (const b of row.blocks) { b.slip = r() < 0.04; b.lift = r() * 3; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [b, xx] = blockAt(rows, x, y), i = xx - b.x0, j = y - b.y0, w = b.x1 - b.x0, h = b.y1 - b.y0, n = fbm(x, y), f = fine(x, y), s = sp();
      if (i < 1 || i > w - 2) { put(x, y, [26, 26, 28]); continue; }      // the gap between slates
      if (b.slip && j > h * 0.35) { put(x, y, [36, 32, 28].map((v) => v * (0.8 + n * 0.4))); continue; }      // a slipped slate shows the batten and the felt
      let k = 0.9 + (n - 0.5) * 0.2 + (f - 0.5) * 0.12 + (s - 0.5) * 0.08 + 0.03 * Math.sin((xx + y) * 0.6);      // riven, its grain a faint slant
      if (j < 5) k *= 0.62 + j * 0.06;      // the shadow under the lap of the course above
      if (j > h - 3) k *= 1.12;      // the tail's edge catching the light
      if (i < 3 || i > w - 4) k *= 0.88;
      put(x, y, b.c.map((v) => v * k)); }
  } else if (kind === 'thatch') {
    const ch = 42, pal = [[112, 96, 66], [104, 88, 60], [96, 84, 62], [118, 102, 70]];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const ci = Math.floor(y / ch + 0.0001), j = y - ci * ch, n = fbm(x, y), s = sp();
      const butt = 4 + 6 * mid(x, ci * 50), lane = Math.floor(x / 1.6 + n * 3), h = ((lane * 2654435761 + ci * 97) >>> 0) / 4294967296, rd = pal[Math.floor(h * pal.length)];
      if (j > ch - butt) { const e = (j - (ch - butt)) / butt; put(x, y, rd.map((v) => v * (0.5 + 0.25 * (1 - e) + (s - 0.5) * 0.15))); continue; }      // the cut butts at the course's foot, in shadow
      let k = 0.78 + 0.3 * (j / ch) + (h - 0.5) * 0.25 + (n - 0.5) * 0.3 + (s - 0.5) * 0.08;
      const col = mix(rd.map((v) => v * k), [78, 74, 66], Math.max(0, (n - 0.45) * 1.2));      // grey where it is old
      put(x, y, col); }
  } else if (kind === 'turf' || kind === 'heather') {
    const turf = kind === 'turf', soil = turf ? [48, 42, 33] : [62, 50, 46], pal = turf ? [[94, 106, 58], [112, 118, 66], [80, 90, 48], [140, 126, 78], [128, 114, 72]] : [[118, 90, 96], [102, 80, 82], [134, 106, 112], [112, 116, 88], [126, 106, 84]];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) put(x, y, soil.map((v) => v * (0.75 + fbm(x, y) * 0.5)));
    const strands = turf ? 5200 : 3400; for (let q = 0; q < strands; q++) { const x0 = r() * N, y0 = r() * N, L = (turf ? 6 : 4) + r() * (turf ? 12 : 8), a = -Math.PI / 2 + (r() - 0.5) * (turf ? 0.9 : 1.8), dead = mid(x0, y0) > (turf ? 0.62 : 0.7), col = pal[dead ? 3 + Math.floor(r() * 2) : Math.floor(r() * 3)], k0 = 0.75 + r() * 0.35;
      for (let t = 0; t < L; t++) { const px = Math.round(x0 + Math.cos(a) * t), py = Math.round(y0 + Math.sin(a) * t); put(px, py, col.map((v) => v * k0 * (0.8 + 0.3 * t / L))); if (!turf && r() < 0.18) put(px + 1, py, [120, 92, 108].map((v) => v * (0.8 + r() * 0.3))); } }      // heather's flower, dry and pale
  } else if (kind === 'iron') {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = fbm(x, y), f = fine(x, y), s = sp(), m = mid(x, y), ham = Math.abs(Math.sin(x * 0.21 + n * 6)) * Math.abs(Math.sin(y * 0.19 + n * 5));
      let col = [64, 62, 60].map((v) => v * (0.86 + ham * 0.16 + (f - 0.5) * 0.12 + (s - 0.5) * 0.1));      // wrought, hammered
      const rust = Math.max(0, Math.min(1, (n * 0.7 + m * 0.3 - 0.52) * 3.2)); if (rust > 0) col = mix(col, [118, 66, 34].map((v) => v * (0.75 + f * 0.4)), rust * 0.85);      // rust blooming
      if (s < 0.012) col = col.map((v) => v * 0.45);      // pits
      put(x, y, col); }
  } else if (kind === 'cloth') {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = fbm(x, y), f = fine(x, y), s = sp(), wv = ((x >> 1) + (y >> 1)) & 1, th = 0.93 + (wv ? 0.04 : -0.04) * (0.6 + 0.4 * Math.sin((wv ? y : x) * 1.6)), slub = mid(wv ? x * 0.2 : x * 4, wv ? y * 4 : y * 0.2);
      let k = th + (n - 0.5) * 0.08 + (f - 0.5) * 0.05 + (s - 0.5) * 0.05 + (slub - 0.5) * 0.06; k *= 1 - 0.1 * Math.max(0, Math.min(1, (fbm(x + 91, y + 37) - 0.6) * 5));      // worn and stained, softly
      put(x, y, [250, 246, 238].map((v) => v * k)); }
  }
  g.putImageData(im, 0, 0); c._fine = true; if (/^(wood|roofboard|slate|thatch|turf|heather)$/.test(kind)) c._stone = kind; return c; }

const cache = {};
export const surfTile = (kind) => cache[kind] || (cache[kind] = paint(kind));
