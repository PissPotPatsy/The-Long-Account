// Every picture in the scene is drawn here, pixel by pixel, when the page loads. No image files.
// A figure is a small grid of colours; an ink outline is laid round it afterwards.
export const INK = '#15161b';
export const PAL = {
  skin: ['#8a5a44', '#c08a68', '#dcae8c'], steel: ['#5b646c', '#9aa5ad', '#d5dde0'], wood: ['#3c2a1f', '#6a4a33', '#8d6a49'],
  watch: ['#3b4147', '#5d666d', '#828c92'], cloak: ['#2c3136', '#474e55', '#636c73'], boot: ['#1f1b1a', '#3a302b', '#52443b'],
  rust: ['#5a2418', '#8c3a22', '#b5532f'], jack: ['#3d3528', '#62563f', '#84765a'], ochre: ['#6b4a1c', '#a3762c', '#c99a45'],
  apron: ['#33261d', '#57402f', '#755a44'], wool: ['#4a4d45', '#6d7164', '#8f9383'], iron: ['#24272b', '#3d4248', '#5e666d'],
  hide: ['#3f3a33', '#5f574c', '#7d7466'], ork: ['#4b4a44', '#6f6c62', '#8f8b7e'], tooth: ['#b9b39f', '#e4dfcd', '#f4f0e2'],
  hair: ['#1d1713', '#35271e', '#4a3729'], grey: ['#55585a', '#84888a', '#aeb2b3'], reed: ['#2e3327', '#575c3f', '#8b8a5a'],
  heron: ['#4d545a', '#868f95', '#c2c9cc']
};

class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.d[y * this.w + x] = c; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  box(x, y, w, h, r) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let c = r[1]; if (w > 2 && i === 0 || h > 3 && j === 0) c = r[2]; if (w > 2 && i === w - 1 || h > 3 && j === h - 1) c = r[0]; this.set(x + i, y + j, c); } }
  flat(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  line(x0, y0, x1, y1, c, thick) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; this.set(x, y, c); if (thick) this.set(x + 1, y, c); } }
  disc(cx, cy, r, ramp) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, x + y < -r * 0.7 ? ramp[2] : x + y > r * 0.8 ? ramp[0] : ramp[1]); }
  outline(c = INK) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push(y * this.w + x); for (const i of add) this.d[i] = c; }
  paint(ctx, ox, oy) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = this.d[y * this.w + x]; if (c) { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, 1, 1); } } }
  lying() { const g = new Grid(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = this.get(x, y); if (c) g.set(y - (this.h - this.w) + 1, this.h - 2 - Math.round((x - this.w / 2) * 0.8 + 5), c); } return g; }
}

// ---------------------------------------------------------------------------------------------------------
// Figures. Each is a jointed body seen from the side, a little turned to the viewer, at 3 cm to the pixel:
// a person stands about sixty pixels, seven and a half heads tall. Limbs are tapered and shaded from the
// upper left. Every frame of every movement is posed from the joints, so a walk is a real walk.
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgb = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function ramp(mid, warm = 0.1) { const m = hex(mid), sh = [18, 22, 34], li = [255, 232, 200]; return [rgb(mix(m.map((v) => v * 0.42), sh, 0.25)), rgb(mix(m.map((v) => v * 0.68), sh, 0.12)), mid, rgb(mix(m.map((v) => v * 1.22), li, warm)), rgb(mix(m.map((v) => v * 1.45), li, warm * 2))]; }
const darker = (r) => [r[0], r[0], r[1], r[2], r[3]];
const R = { skin: ramp('#b9835f'), skinPale: ramp('#c79a78'), hairDark: ramp('#3a2a20'), hairGrey: ramp('#8b8d8c'), watch: ramp('#59626a'), cloak: ramp('#444b52'), leather: ramp('#5c4331'), boot: ramp('#3a2e27'), steel: ramp('#9ea8ae', 0.02), wood: ramp('#6e4e36'),
  jack: ramp('#6b5f45'), rust: ramp('#8f3d24'), wool: ramp('#6b6f62'), ochre: ramp('#a97a2e'), apron: ramp('#5a4332'), iron: ramp('#454a50', 0.02), ork: ramp('#737066'), orkOld: ramp('#868379'), hide: ramp('#584f43'), tooth: ramp('#d9d3bf'), brass: ramp('#b08a3a'), linen: ramp('#a8a08c') };
const LX = -0.62, LY = -0.78;
function tone(r, s) { return s > 0.55 ? r[4] : s > 0.12 ? r[3] : s > -0.38 ? r[2] : s > -0.78 ? r[1] : r[0]; }
Grid.prototype.cap = function (x0, y0, r0, x1, y1, r1, rmp) {
  const minx = Math.floor(Math.min(x0 - r0, x1 - r1)), maxx = Math.ceil(Math.max(x0 + r0, x1 + r1)), miny = Math.floor(Math.min(y0 - r0, y1 - r1)), maxy = Math.ceil(Math.max(y0 + r0, y1 + r1));
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) { let t = ((x - x0) * dx + (y - y0) * dy) / L2; t = Math.max(0, Math.min(1, t)); const cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, ox = x - cx, oy = y - cy, d = Math.hypot(ox, oy); if (d <= r + 0.15) this.set(x, y, tone(rmp, (ox * LX + oy * LY) / (r + 0.5) + this.dz(x, y))); }
};
Grid.prototype.ell = function (cx, cy, rx, ry, rmp) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const ox = (x - cx) / rx, oy = (y - cy) / ry; if (ox * ox + oy * oy <= 1.05) this.set(x, y, tone(rmp, ox * LX + oy * LY + this.dz(x, y))); } };
Grid.prototype.poly = function (pts, rmp, shadeX) { let miny = 1e9, maxy = -1e9, minx = 1e9, maxx = -1e9; for (const p of pts) { miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); }
  for (let y = Math.floor(miny); y <= Math.ceil(maxy); y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) { const u = (x - xs[k]) / Math.max(1, xs[k + 1] - xs[k]), v = (y - miny) / Math.max(1, maxy - miny); this.set(x, y, tone(rmp, (shadeX ? 0.5 - u * 1.3 - v * 0.25 + Math.sin(x * (this.fine ? 0.45 : 0.9)) * 0.12 : 0.3 - v * 0.9) + this.dz(x, y))); } } };
const HEXC = {}; Grid.prototype.blit = function (ctx, ox, oy) { const im = ctx.createImageData(this.w, this.h), d = im.data; for (let i = 0; i < this.d.length; i++) { const c = this.d[i]; if (!c) continue; const v = HEXC[c] || (HEXC[c] = hex(c)); d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255; } ctx.putImageData(im, ox, oy); };
Grid.prototype.softOutline = function () { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push(y * this.w + x); for (const i of add) this.d[i] = '#101116'; };

// The fine grid: figures are drawn at twice the old fineness (1.5 cm to the pixel). The body is laid in with the
// same strokes, scaled; then a second pass works at the single pixel: eyes, knuckles, seams, edges, scars.
const DITH = [-0.1, 0.035, 0.1, -0.035];
Grid.prototype.dz = function (x, y) { return this.fine ? DITH[(x & 1) + (y & 1) * 2] : 0; };
class Fine extends Grid {
  constructor(w, h) { super(w * 2, h * 2); this.fine = true; }
  cap(a, b, c, d, e, f, r) { Grid.prototype.cap.call(this, a * 2 + 0.5, b * 2 + 0.5, c * 2, d * 2 + 0.5, e * 2 + 0.5, f * 2, r); }
  ell(a, b, c, d, r) { Grid.prototype.ell.call(this, a * 2 + 0.5, b * 2 + 0.5, c * 2, d * 2, r); }
  poly(pts, r, sx) { Grid.prototype.poly.call(this, pts.map((q) => [q[0] * 2, q[1] * 2]), r, sx); }
  s2(x, y, c) { const X = Math.round(x * 2), Y = Math.round(y * 2); this.set(X, Y, c); this.set(X + 1, Y, c); this.set(X, Y + 1, c); this.set(X + 1, Y + 1, c); }
  f2(x, y, w, h, c) { this.flat(x * 2, y * 2, w * 2, h * 2, c); }
  g2(x, y) { return this.get(Math.round(x) * 2, Math.round(y) * 2); }
  l2(x0, y0, x1, y1, c, thick) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 0.5) * 2; for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * 2), Y = Math.round((y0 + (y1 - y0) * i / n) * 2); for (let a = 0; a < (thick ? 4 : 2); a++) for (let b = 0; b < 2; b++) this.set(X + a, Y + b, c); } }
  // single-pixel work, only ever on top of what is already drawn
  ink(x, y, c) { const X = Math.round(x * 2), Y = Math.round(y * 2); if (this.get(X, Y)) this.set(X, Y, c); }
  dot(x, y, c) { this.set(Math.round(x * 2), Math.round(y * 2), c); }
  hair(x0, y0, x1, y1, c, free) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 0.5) * 2; for (let i = 0; i <= n; i++) (free ? this.dot : this.ink).call(this, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
}

const BODY = {
  rafe: { s: 1, thigh: 15, shin: 15, torso: 17, neck: 2.2, upper: 10, fore: 9, rT: [5.0, 4.0], rThigh: [3.3, 2.6], rShin: [2.4, 1.8], rArm: [2.3, 1.8], rFore: [1.8, 1.5], head: [3.9, 4.6] },
  merrick: { s: 1.07, thigh: 15.5, shin: 15.5, torso: 18.5, neck: 2, upper: 11, fore: 9.5, rT: [6.6, 5.6], rThigh: [4.0, 3.1], rShin: [2.9, 2.2], rArm: [3.0, 2.3], rFore: [2.3, 1.9], head: [4.3, 4.9] },
  edda: { s: 0.95, thigh: 14, shin: 14, torso: 16.5, neck: 2, upper: 9.5, fore: 8.5, rT: [5.4, 5.0], rThigh: [3.6, 2.8], rShin: [2.6, 2.0], rArm: [2.6, 2.1], rFore: [2.1, 1.7], head: [3.9, 4.5] },
  lew: { s: 1.03, thigh: 15.5, shin: 15.5, torso: 17, neck: 2.4, upper: 11.6, fore: 10.6, rT: [4.3, 3.5], rThigh: [2.9, 2.2], rShin: [2.1, 1.6], rArm: [2.0, 1.6], rFore: [1.6, 1.3], head: [3.8, 4.6] },      // Lew Ashby: thin and long-armed (the Watchhouse people file)
  goblin: { s: 0.8, thigh: 10.5, shin: 11, torso: 12.5, neck: 1.6, upper: 9.5, fore: 10.5, rT: [3.4, 2.6], rThigh: [2.2, 1.5], rShin: [1.5, 1.1], rArm: [1.45, 1.05], rFore: [1.15, 0.85], head: [3.9, 3.9] },
  ork: { s: 1, thigh: 15, shin: 15, torso: 21, neck: 0.5, upper: 14, fore: 13, rT: [8.2, 6.6], rThigh: [4.8, 3.6], rShin: [3.3, 2.5], rArm: [4.7, 3.6], rFore: [3.7, 3.1], head: [5.2, 5.4] }
};
const at = (p, len, a) => [p[0] + len * Math.sin(a), p[1] + len * Math.cos(a)];

// forward kinematics: angles are measured from straight down, positive toward the way the figure faces (+x)
function joints(B, p, W, H) {
  const gx = W / 2 - 2, gy = H - 5; let pel = [gx, gy - (B.thigh + B.shin + 3)];
  const leg = (hip, knee) => { const h = [pel[0], pel[1] + 1], k = at(h, B.thigh, hip), a = at(k, B.shin, hip - knee), toe = [a[0] + 5 * Math.cos(Math.min(0.5, Math.max(-0.5, (hip - knee) * 0.5))), a[1] + 2 - 2.2 * Math.sin(Math.max(0, knee - hip) * 0.6)]; return { h, k, a, toe }; };
  let N = leg(p.hipN, p.kneeN), F = leg(p.hipF, p.kneeF);
  const drop = gy - 2 - Math.max(N.a[1], F.a[1], N.k[1] - 1, F.k[1] - 1) + (p.crouch || 0); pel = [pel[0], pel[1] + drop]; N = leg(p.hipN, p.kneeN); F = leg(p.hipF, p.kneeF);
  const lean = p.lean || 0, chest = [pel[0] + (B.torso + (p.breath || 0)) * Math.sin(lean), pel[1] - (B.torso + (p.breath || 0)) * Math.cos(lean)];
  const neck = [chest[0] + B.neck * Math.sin(lean + (p.head || 0)), chest[1] - B.neck * Math.cos(lean)], hd = [neck[0] + (B.head[1] - 0.5) * Math.sin(lean * 0.6 + (p.head || 0)) + 0.6, neck[1] - (B.head[1] - 0.5)];
  const arm = (sh, el, back) => { const s = [chest[0] + (back ? 1.2 : -1.2), chest[1] + 2.2], e = at(s, B.upper, sh), hnd = at(e, B.fore, sh + el); return { s, e, hnd }; };
  const J = { pel, chest, neck, hd, N, F, aN: arm(p.shN, p.elN, false), aF: arm(p.shF, p.elF, true), gx, gy };
  if (p.fall) { const a = -p.fall * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), ox = gx, oy = gy - 1, sx = p.fall * 31; const rot = (q) => { const x = q[0] - ox, y = q[1] - oy; q[0] = ox + x * c - y * s + sx; q[1] = oy + x * s + y * c - p.fall * 3; }; const walk = (o) => { for (const k in o) { const v = o[k]; if (Array.isArray(v)) rot(v); else if (v && typeof v === 'object') walk(v); } }; walk(J); J.rot = a; }
  return J;
}

function drawLeg(g, B, L, pants, far) { const rp = far ? darker(pants) : pants, rb = far ? darker(R.boot) : R.boot; g.cap(L.h[0], L.h[1], B.rThigh[0], L.k[0], L.k[1], B.rThigh[1], rp); g.cap(L.k[0], L.k[1], B.rShin[0], L.a[0], L.a[1], B.rShin[1], rp);
  const mx = L.k[0] + (L.a[0] - L.k[0]) * 0.45, my = L.k[1] + (L.a[1] - L.k[1]) * 0.45; g.cap(mx, my, B.rShin[0] + 0.3, L.a[0], L.a[1], B.rShin[1] + 0.5, rb); g.cap(L.a[0], L.a[1] + 0.8, 1.9, L.toe[0], L.toe[1], 1.5, rb);
  const d = dirOf(L.k, L.a), n = [d[1], -d[0]]; g.hair(L.k[0] - n[0] * 2, L.k[1] - n[1] * 2, L.k[0] + n[0] * 1.5, L.k[1] + n[1] * 1.5 + 0.5, rp[0]); g.hair(L.h[0] + d[0] * 3 + n[0] * 1.5, L.h[1] + 4, L.k[0] + n[0] * 1.2, L.k[1] - 2, rp[3]);
  g.hair(mx - n[0] * 3.2, my - n[1] * 3.2, mx + n[0] * 3.2, my + n[1] * 3.2, rb[4]); g.hair(mx - n[0] * 3.2 + d[0] * 0.5, my - n[1] * 3.2 + d[1] * 0.5, mx + n[0] * 3.2 + d[0] * 0.5, my + n[1] * 3.2 + d[1] * 0.5, rb[0]);
  for (let i = 1; i < 5; i++) g.ink(mx + (L.a[0] - mx) * i / 5 + n[0] * 1.6, my + (L.a[1] - my) * i / 5 + n[1] * 1.6, rb[i % 2 ? 4 : 0]);
  g.hair(L.a[0] - 2, L.a[1] + 2.5, L.toe[0] + 1, L.toe[1] + 1.5, '#0c0c10'); g.ink(L.toe[0], L.toe[1] - 0.5, rb[4]); }
function drawArm(g, B, A, sleeve, far, bare) { const rs = far ? darker(sleeve) : sleeve, sk = far ? darker(bare || R.skin) : (bare || R.skin); g.cap(A.s[0], A.s[1], B.rArm[0], A.e[0], A.e[1], B.rArm[1], rs); g.cap(A.e[0], A.e[1], B.rFore[0], A.hnd[0], A.hnd[1], B.rFore[1], rs); g.ell(A.hnd[0], A.hnd[1], 1.7, 1.7, sk);
  const d = dirOf(A.e, A.hnd), n = [d[1], -d[0]], w = B.rFore[1] + 0.3; g.hair(A.e[0] - n[0] * 1.6, A.e[1] - n[1] * 1.6, A.e[0] + n[0] * 0.6, A.e[1] + n[1] * 0.6, rs[0]); g.hair(A.s[0] + 1, A.s[1] + 2.5, A.e[0] + 0.5, A.e[1] - 2, rs[3]);
  const c = [A.hnd[0] - d[0] * 2, A.hnd[1] - d[1] * 2]; g.hair(c[0] - n[0] * w, c[1] - n[1] * w, c[0] + n[0] * w, c[1] + n[1] * w, bare ? sk[0] : rs[4]); g.hair(c[0] - n[0] * w + d[0] * 0.5, c[1] - n[1] * w + d[1] * 0.5, c[0] + n[0] * w + d[0] * 0.5, c[1] + n[1] * w + d[1] * 0.5, rs[0]);
  for (let i = -1; i <= 1; i++) g.ink(A.hnd[0] + d[0] * 1 + n[0] * i * 0.9, A.hnd[1] + d[1] * 1 + n[1] * i * 0.9, sk[i ? 1 : 0]); g.ink(A.hnd[0] - n[0] * 1.2, A.hnd[1] - n[1] * 1.2, sk[4]); g.ink(A.hnd[0] + d[0] * 1.6, A.hnd[1] + d[1] * 1.6, sk[3]);
  if (bare) { g.hair(A.s[0] - 1, A.s[1] + 3, A.e[0] - 1.5, A.e[1] - 3, sk[1]); for (let i = -1; i <= 1; i++) g.dot(A.hnd[0] + d[0] * 2.4 + n[0] * i, A.hnd[1] + d[1] * 2.4 + n[1] * i, '#2a2622'); } }
function drawHead(g, B, J, o) {
  const [hx, hy] = J.hd, [rx, ry] = B.head, sk = o.skin || R.skin; g.cap(J.neck[0], J.neck[1] + 1, 2.1, hx - 0.5, hy + 2, 2.1, darker(sk)); g.ell(hx, hy, rx, ry, sk); g.ell(hx + 0.8, hy + 2.6, rx - 1.1, ry - 2.4, sk);
  { const fx = hx + rx, D = '#16161b';                                                                              // the face, at the single pixel
    g.dot(fx + 0.5, hy + 0.5, sk[3]); g.dot(fx + 0.5, hy + 1, sk[2]); g.dot(fx + 1, hy + 1, sk[2]); g.dot(fx + 0.5, hy + 1.5, sk[1]); g.ink(fx - 0.5, hy + 1.5, sk[0]);   // nose and nostril
    g.hair(fx - 3.5, hy - 2, fx - 0.5, hy - 1.5, o.hair[0]); g.hair(fx - 3.5, hy - 1.5, fx - 2, hy - 1.5, o.hair[1]);                                        // brow
    g.hair(fx - 3, hy - 1, fx - 1, hy - 1, sk[0]); g.ink(fx - 2.5, hy - 0.5, '#d6cfbf'); g.ink(fx - 2, hy - 0.5, D); g.ink(fx - 1.5, hy - 0.5, '#bfb8a8'); g.hair(fx - 3, hy, fx - 1.5, hy, sk[1]);   // lid, eye, the hollow under it
    g.hair(fx - 4, hy + 1.5, fx - 3.5, hy + 2.5, sk[1]); g.ink(fx - 3, hy + 0.5, sk[3]); g.ink(fx - 2.5, hy + 1, sk[3]);                                    // cheek
    g.hair(fx - 2.5, hy + 2.5, fx - 0.5, hy + 2.5, sk[0]); g.ink(fx - 1.5, hy + 3, sk[3]); g.ink(fx - 0.5, hy + 2, sk[1]);                                    // mouth
    g.hair(fx - 1.5, hy + ry - 0.5, hx - 0.5, hy + 3.5, sk[1]); g.hair(hx - 1, hy + 4, hx + 0.5, hy + 5, sk[0]);                                           // jaw, the shadow under it
    g.hair(hx - 1.5, hy, hx - 1.5, hy + 1.5, sk[1]); g.ink(hx - 1, hy + 0.5, sk[3]); g.ink(hx - 1, hy + 1, sk[3]); }              // ear
  if (o.stubble) for (let i = 0; i < 12; i++) { const a = (i * 7919 % 97) / 97, b = (i * 104729 % 89) / 89; g.ink(hx + rx - 1 - a * 3.6, hy + 3 + b * 1.4, sk[1]); }
  // hair: over the crown and down the back of the skull
  for (let y = -ry; y <= (o.long ? 2.2 : 0.2); y++) for (let x = -rx - 0.4; x <= rx; x++) { const inSkull = (x * x) / ((rx + 0.5) * (rx + 0.5)) + (y * y) / ((ry + 0.5) * (ry + 0.5)) <= 1.05; if (inSkull && (y < -ry * 0.42 || x < -rx * 0.25 + y * 0.15)) g.s2(hx + x, hy + y, tone(o.hair, -x / rx * 0.5 - y / ry * 0.7 - 0.2)); }
  for (let i = 0; i < 7; i++) { const a = -rx + 0.6 + i * (rx * 1.5 / 7); g.hair(hx + a, hy - ry + 0.4 + Math.abs(a) * 0.12, hx + a - 1.2, hy - ry + 2.4 + (o.long ? 2 : 0.4), o.hair[i % 2 ? 3 : 0]); }
  if (o.scarf) { g.cap(hx - rx + 0.5, hy + 2.4, 2.3, hx + rx - 0.2, hy + 2.8, 2.2, o.scarf); g.cap(hx - rx, hy + 3, 1.6, hx - rx - 3 - (o.sway || 0), hy + 8, 1.1, darker(o.scarf)); for (let i = 0; i < 5; i++) g.hair(hx - rx + 1 + i * 1.5, hy + 1.4 + (i % 2) * 0.5, hx - rx + 1.6 + i * 1.5, hy + 4.2, o.scarf[i % 2 ? 1 : 3]); }
  if (o.mouth) { const fx = hx + rx; g.poly([[fx - 3.2, hy + 1.3], [fx + 0.6, hy + 1.1], [fx + 0.4, hy + 3.6], [fx - 1.2, hy + 4.8], [hx - 0.8, hy + 4.4], [hx - 1.2, hy + 1.6]], o.mouth, true); g.hair(fx - 3.2, hy + 1.3, fx + 0.6, hy + 1.1, o.mouth[4]); g.hair(hx - 1.2, hy + 1.6, hx - 2.6, hy + 2.6, o.mouth[1]); g.hair(hx - 2.6, hy + 2.6, hx - 3.4, hy + 4.6, o.mouth[0], true); g.hair(fx - 2.5, hy + 2.6, fx - 0.5, hy + 2.4, o.mouth[1]); }      // a cloth over his mouth, washed daily
  if (o.thin) { g.hair(hx + rx - 3.5, hy + 0.6, hx + rx - 2.5, hy + 1.6, sk[0]); g.ink(hx + rx - 3, hy - 0.2, sk[0]); }      // the cough has hollowed him under the eye
  if (o.kerchief) { for (let y = -ry - 0.6; y <= 1; y++) for (let x = -rx - 0.8; x <= rx - 1; x++) if ((x * x) / ((rx + 0.9) * (rx + 0.9)) + (y * y) / ((ry + 0.9) * (ry + 0.9)) <= 1.05 && (y < -ry * 0.25 || x < -rx * 0.1)) g.s2(hx + x, hy + y, tone(o.kerchief, -x / rx * 0.5 - y / ry * 0.7)); g.cap(hx - rx - 0.5, hy + 1, 1.3, hx - rx - 2.2, hy + 4.5, 0.8, darker(o.kerchief)); }
}
const dirOf = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
function blade(g, hand, ang, len, w, rmp, guard) { const tip = at(hand, len, ang), base = at(hand, 2.2, ang); g.cap(hand[0], hand[1], 0.9, at(hand, -2.5, ang)[0], at(hand, -2.5, ang)[1], 0.9, R.wood); if (guard) { const n = [Math.cos(ang), -Math.sin(ang)]; g.l2(base[0] - n[0] * 2.2, base[1] - n[1] * 2.2, base[0] + n[0] * 2.2, base[1] + n[1] * 2.2, R.brass[2]); } g.cap(base[0], base[1], w, tip[0], tip[1], 0.5, rmp); const n2 = [Math.cos(ang), -Math.sin(ang)]; g.hair(base[0] - n2[0] * 0.5, base[1] - n2[1] * 0.5, tip[0], tip[1], rmp[4]); g.hair(base[0] + n2[0] * 0.5, base[1] + n2[1] * 0.5, at(hand, len * 0.7, ang)[0] + n2[0] * 0.5, at(hand, len * 0.7, ang)[1] + n2[1] * 0.5, rmp[1]); const pm = at(hand, -3, ang); g.ell(pm[0], pm[1], 0.9, 0.9, R.brass); }
function pole(g, h1, ang, below, above, head) { const b = at(h1, below, ang + Math.PI), t = at(h1, above, ang); g.l2(b[0], b[1], t[0], t[1], R.wood[2], true); g.l2(b[0], b[1], t[0], t[1], R.wood[3]); head(t, ang); }

// The people of a place (new): the same body in four plain dresses, with nothing in the hand.
let FOLK = null, BARE = false;
const FOLKS = () => ({ a: { cloth: R.jack, pants: R.hide, head: { hair: R.hairGrey } }, b: { cloth: R.cloak, pants: R.wool, head: { hair: R.hairDark, kerchief: R.rust, skin: R.skinPale } }, c: { cloth: R.watch, pants: R.cloak, head: { hair: R.hairGrey, stubble: true } }, d: { cloth: R.hide, pants: R.wool, head: { hair: R.hairDark, skin: R.skinPale } }, e: { cloth: R.hide, pants: R.cloak, head: { hair: R.hairDark, mouth: ramp('#5f5a50') } },
  r: { cloth: ramp('#5e6248', 0.04), pants: ramp('#4a4038'), head: { hair: ramp('#6b4a30'), scarf: ramp('#8a7448'), skin: R.skinPale }, staff: true },
  edrin: { cloth: R.wool, pants: ramp('#4f4a42'), head: { hair: ramp('#cfccc4', 0.02), skin: R.skin }, bib: true, beard: true },
  ossa: { cloth: R.jack, pants: R.wool, head: { hair: ramp('#4a3424'), skin: R.skin }, apron: true, charcoal: true },
  // the Gutter Kin, six beneath the workbench (lore/gutter-kin-members.md): road waifs grown, in layered rag and salvage. Each is drawn by the one thing their entry gives a stranger's eye (new: colours, and how each is drawn)
  hesh: { cloth: ramp('#3f3b34'), pants: ramp('#38342e'), head: { hair: ramp('#2c241e'), skin: R.skinPale }, seam: true, tornEar: true },      // narrow underfed face, ear torn at the rim, a pale seam pulling the left of his mouth
  sere: { cloth: ramp('#6a5846'), pants: ramp('#4a4038'), head: { hair: ramp('#9a958c'), kerchief: ramp('#5a4a3a'), skin: R.skin }, crutch: true },      // the elder; her injured hip: she stands on a stick (new)
  kett: { cloth: ramp('#4c5044'), pants: ramp('#3e3c36'), head: { hair: ramp('#5a4430'), skin: R.skinPale }, wraps: true },      // lean, meticulous about his feet: rag-wrapped feet
  brik: { cloth: ramp('#5a4836'), pants: ramp('#433a30'), head: { hair: ramp('#3a2c22'), skin: R.skin }, pack: true },      // the carrier: heavy in the chest and shoulders; a carrying frame on his back (new)
  iss: { cloth: ramp('#45403c'), pants: ramp('#3a3533'), head: { hair: ramp('#1e1a18'), scarf: ramp('#6a5c4a'), skin: R.skinPale }, roll: true },      // the cutter: her blades wrapped apart in a cloth roll at the hip
  moth: { cloth: ramp('#5a5a4e'), pants: ramp('#46443c'), head: { hair: ramp('#6b5038'), kerchief: ramp('#7a6a50'), skin: R.skin }, board: true },
  // people of the Bell Road whose entries give a look (lore/people/the-bell-road-and-the-measures.md, lore/people-additions/README.md, lore/the-last-gardens.md, lore/halwen-house-occupation-factions.md, and the Z2 book); every colour, and how each detail is drawn, is new
  sabeth: { cloth: ramp('#3e4048'), pants: ramp('#38363a'), head: { hair: ramp('#4a3a2e'), skin: R.skinPale }, inkCuffs: true, satchel: true, softShoes: true },      // Sabeth Rill: ink-stained cuffs, a surveyor's satchel, soft indoor shoes
  coll: { cloth: ramp('#8c7c62', 0.03), pants: ramp('#6a5e4c'), head: { hair: ramp('#5a4634'), skin: R.skinPale }, cleanBoots: true },      // Brother Coll Hathe: southern wool, clean boots
  desk: { cloth: R.jack, pants: R.hide, head: { hair: R.hairDark }, desk: true },      // one of his hired escorts, with the travelling desk on his back
  reuben: { cloth: ramp('#4a4a40'), pants: R.wool, head: { hair: ramp('#5e4632'), skin: R.skin }, cape: true, grease: true },      // Reuben Hesketh: a warden's oiled cape too short in the arm, sluice grease to the elbow
  luke: { cloth: ramp('#566056'), pants: ramp('#48443c'), head: { hair: ramp('#7a5a3a'), skin: R.skin }, squint: true, spear: true },      // Luke Hesketh: a fisher's eye-squint, a glass-pike spear always in reach
  sella: { cloth: ramp('#5a5046'), pants: R.wool, head: { hair: ramp('#5a4a3c'), kerchief: ramp('#6e6a5a'), skin: R.skin }, rod: true },      // Sella Morn: a narrow measuring rod stained at several heights
  boy: { cloth: ramp('#5c3c36', 0.05), pants: ramp('#4a423a'), head: { hair: ramp('#3e3024'), skin: R.skinPale, thin: true }, livery: true, bare: true, knife: true },      // W11's boy (novel, chapter 11): an old Halwen livery coat cut for a grown man, never his; starving; a table knife. The coat's faded madder, its tarnished buttons, the bare feet and how the coat hangs are new
  bren: { cloth: R.jack, pants: R.hide, head: { hair: ramp('#4a3626'), skin: R.skin }, strap: true },      // Bren Tal: a strap over his shoulder (the book's 'The Gardens' gate')
  oren: { cloth: ramp('#4a4844'), pants: R.wool, head: { hair: ramp('#3a3028'), skin: R.skin }, mail: true },
  // the common people of a cutscene (new): a carrier with a pack, and the Last Gardens' queue with their empty containers
  carrier: { cloth: R.jack, pants: R.hide, head: { hair: R.hairDark, skin: R.skin }, pack: true },
  qa: { cloth: R.cloak, pants: R.wool, head: { hair: R.hairGrey, kerchief: R.rust, skin: R.skinPale }, pot: 'jar' },
  qb: { cloth: ramp('#5a5244'), pants: R.hide, head: { hair: R.hairDark, skin: R.skin }, pot: 'pail' },
  qc: { cloth: R.wool, pants: ramp('#4a443c'), head: { hair: ramp('#6b4a30'), scarf: ramp('#7a6a50'), skin: R.skinPale }, pot: 'jar' } });      // Serjeant Oren Vale: a repaired mail shirt      // the maker: a flat board under her arm      // Ossa Denn, the farrier (her entry): a leather apron burned through at the knee, a charcoal stub behind her ear      // Old Edrin (his entry): a bell-founder's leather bib he has no right to, a white beard tucked into it      // r: Old Edrin's runner, a girl (held-the-gate.md, 21): a short felted coat the green of lichen, a muffler, and the runner's staff with a hollow head for messages over her shoulder (the book's cutscene). Her look is new      // e: the band's, faces wrapped
function person(who, p) {
  const W = 96, H = 88, g = new Fine(W, H), B = BODY[who], J = joints(B, p, W, H), sway = (p.hipN || 0) * 3;
  const cloth = FOLK ? FOLK.cloth : who === 'rafe' ? R.watch : who === 'merrick' ? R.jack : who === 'lew' ? R.hide : R.wool, pants0 = who === 'rafe' ? R.cloak : who === 'merrick' ? R.hide : who === 'lew' ? R.wool : R.wool, pants = FOLK ? FOLK.pants : pants0;
  const up = dirOf(J.pel, J.chest), back = [-up[1] * -1, up[0] * -1];                                             // unit vector toward the figure's back
  // far arm, then anything on the back
  if (who === 'rafe') { const c = [J.chest[0] + back[0] * 3.5, J.chest[1] + back[1] * 3.5 + 6]; g.ell(c[0], c[1], 5.2, 6.4, darker(R.wood)); g.ell(c[0], c[1], 1.6, 1.8, R.iron); }
  if (FOLK && FOLK.pack && !p.fall) { const c = [J.chest[0] + back[0] * 4, J.chest[1] + back[1] * 4 + 5]; g.cap(c[0], c[1] - 6, 4.6, c[0] - 0.5, c[1] + 6, 4.2, ramp('#5e4a34')); g.l2(c[0] - 3, c[1] - 9, c[0] - 3, c[1] + 10, '#3a2a1c', true); g.l2(c[0] + 2.5, c[1] - 9, c[0] + 2.5, c[1] + 10, '#3a2a1c', true); g.l2(c[0] - 4, c[1] - 2, c[0] + 4, c[1] - 2, '#2a1e14', true); }      // Brik's carrying frame and its bundle
  if (FOLK && FOLK.desk && !p.fall) { const c = [J.chest[0] + back[0] * 4.5, J.chest[1] + back[1] * 4.5 + 4]; g.poly([[c[0] - 4, c[1] - 7], [c[0] + 3.5, c[1] - 7.5], [c[0] + 3.8, c[1] + 7], [c[0] - 3.8, c[1] + 7.5]], ramp('#6a4c32'), true); g.hair(c[0] - 3.6, c[1] - 1, c[0] + 3.4, c[1] - 1.3, '#3a2a1a'); g.dot(c[0] - 0.2, c[1] + 2, '#a08850'); }      // the travelling desk, a box on his back
  if (FOLK && FOLK.cape && !p.fall) { const c = J.chest, a = J.pel; g.poly([[c[0] - 4.5, c[1] - 1], [c[0] + 4.5, c[1] - 1.5], [c[0] + 5.5 + back[0] * 2, a[1] - 4], [c[0] - 6 + back[0] * 3, a[1] - 3]], ramp('#2e3430'), true); }      // the oiled cape, behind
  if (FOLK && FOLK.staff && !p.fall) { const a0 = [J.chest[0] + 7, J.chest[1] + 11], a1 = [J.chest[0] - 12, J.chest[1] - 15]; g.cap(a0[0], a0[1], 0.8, a1[0], a1[1], 0.75, R.wood); g.ell(a1[0], a1[1], 2.3, 1.7, R.brass); g.ell(a1[0] - 0.3, a1[1] - 0.3, 1.1, 0.8, ramp('#1c1612')); }      // the runner's staff slung over her shoulder behind her; its hollow head holds the message
  drawArm(g, B, J.aF, cloth, true);
  if (who === 'rafe' && !p.fall) { const s = J.chest, k = J.N.k; g.poly([[s[0] - 3, s[1] + 1], [s[0] + 2, s[1] + 1], [J.pel[0] + 1, J.pel[1] + 3], [J.pel[0] - 2 - sway * 0.6, k[1] + 3], [J.pel[0] - 9 - sway, k[1] + 1], [s[0] - 6.5 + back[0], s[1] + 9]], darker(R.cloak), true); }
  drawLeg(g, B, J.F, pants, true); drawLeg(g, B, J.N, pants, false);
  if ((who === 'edda' && !FOLK)) { const a = J.pel, kn = [(J.N.k[0] + J.F.k[0]) / 2, Math.max(J.N.k[1], J.F.k[1])]; g.poly([[a[0] - 5.4, a[1] - 2], [a[0] + 5.2, a[1] - 2], [Math.max(J.N.k[0], J.F.k[0]) + 4.5, kn[1] + 2.5], [Math.min(J.N.k[0], J.F.k[0]) - 4.8, kn[1] + 2.5]], R.wool, true); }
  // torso
  g.cap(J.pel[0], J.pel[1], B.rT[1], J.chest[0], J.chest[1] + 1.5, B.rT[0], cloth);
  if (who === 'merrick') { g.cap(J.pel[0], J.pel[1] + 1, B.rT[1] + 0.4, J.pel[0], J.pel[1] + 6, B.rT[1] + 0.9, R.jack); for (let i = 0; i < 6; i++) for (let k = -1; k <= 1; k++) { const q = [J.pel[0] + up[0] * (i * 3.6) + k * 3.2, J.pel[1] + up[1] * (i * 3.6) + 3]; if (g.g2(Math.round(q[0]), Math.round(q[1]))) g.s2(q[0], q[1], R.jack[0]); } }
  if (who === 'rafe') { for (let i = 0; i < 5; i++) g.s2(J.pel[0] + up[0] * (3 + i * 3) + 2.5, J.pel[1] + up[1] * (3 + i * 3), R.brass[2]); g.cap(J.chest[0] - 3.8, J.chest[1] + 1.5, 2.6, J.chest[0] + 3.2, J.chest[1] + 1.2, 2.4, R.cloak); }
  if ((who === 'edda' && !FOLK)) { const a = J.pel, c = J.chest; g.poly([[c[0] + 0.5, c[1] + 4], [c[0] + 4.6, c[1] + 4.5], [a[0] + 5.2, a[1] + 12], [a[0] + 0.5, a[1] + 12.5]], R.apron, true); g.l2(c[0] + 1, c[1] + 4, c[0] - 2, c[1] + 0.5, R.apron[1]); }
  const belt = [J.pel[0] + up[0] * 2.5, J.pel[1] + up[1] * 2.5]; g.l2(belt[0] - B.rT[1], belt[1] + up[0] * B.rT[1], belt[0] + B.rT[1], belt[1] - up[0] * B.rT[1], R.leather[1]); g.s2(belt[0] + B.rT[1] - 1, belt[1], R.brass[3]);
  if ((who === 'edda' && !FOLK)) { g.f2(Math.round(belt[0] + 3), Math.round(belt[1] + 1), 3, 4, R.iron[1]); g.f2(Math.round(belt[0] + 4), Math.round(belt[1] + 2), 1, 2, '#ffd89a'); }
  { const c = J.chest, a = J.pel, n = [up[1], -up[0]], w = B.rT[1];                                                 // cloth, at the single pixel: folds, seams, stitching
    g.hair(c[0] - n[0] * 1 , c[1] + 4, a[0] + n[0] * (w - 1.5), a[1] - 4, cloth[1]); g.hair(c[0] + n[0] * 2, c[1] + 5, a[0] + n[0] * (w - 0.5), a[1] - 6, cloth[3]);
    g.hair(c[0] - n[0] * 3, c[1] + 6, a[0] - n[0] * 2, a[1] - 3, cloth[1]); g.hair(belt[0] - w, belt[1] + up[0] * w + 0.5, belt[0] + w, belt[1] - up[0] * w + 0.5, R.leather[0]); g.hair(belt[0] - w, belt[1] + up[0] * w - 0.5, belt[0] + w, belt[1] - up[0] * w - 0.5, R.leather[4]);
    if (who === 'rafe') { g.hair(c[0] - 3, c[1] + 1, a[0] + 4, a[1] - 3, R.leather[2]); g.hair(c[0] - 3, c[1] + 1.5, a[0] + 4, a[1] - 2.5, R.leather[0]); g.hair(c[0] + 1, c[1] - 0.5, c[0] + 3.5, c[1] + 1, R.cloak[4]); g.hair(c[0] - 4, c[1] + 0.5, c[0] - 1, c[1] - 0.5, R.cloak[3]); }
    if (who === 'merrick') for (let i = 0; i < 7; i++) g.hair(a[0] + up[0] * (i * 3) - n[0] * (w - 1), a[1] + up[1] * (i * 3) + 1.5, a[0] + up[0] * (i * 3) + n[0] * (w - 1), a[1] + up[1] * (i * 3) + 1.5, R.jack[i % 2 ? 1 : 3]);
    if ((who === 'edda' && !FOLK)) { g.hair(c[0] + 1.5, c[1] + 5, a[0] + 1.5, a[1] + 12, R.apron[0]); g.hair(c[0] + 4, c[1] + 5.5, a[0] + 4.6, a[1] + 11.5, R.apron[4]); for (let i = 0; i < 6; i++) g.ink(a[0] - 4 + i * 1.8, Math.max(J.N.k[1], J.F.k[1]) + 2, R.wool[i % 2 ? 0 : 4]); } }
  if (who === 'lew') { const c = J.chest, a = J.pel, n = [up[1], -up[0]];      // a reed-cutter's hook on his belt, and the thatching twine coiled at his hip
    const hk = [belt[0] - B.rT[1] + 0.5, belt[1] + 1]; g.l2(hk[0], hk[1], hk[0] - 0.5, hk[1] + 5, R.wood[1]); g.l2(hk[0] - 0.5, hk[1] + 5, hk[0] + 1.6, hk[1] + 6.4, R.iron[2]); g.ink(hk[0] + 1.6, hk[1] + 6.4, R.steel[3]);
    g.ell(a[0] + n[0] * 2 + 1.5, a[1] + 2, 1.7, 1.3, R.leather); g.hair(a[0] + 0.5, a[1] + 1.5, a[0] + 3, a[1] + 2.5, R.leather[0]); for (let i = 0; i < 4; i++) g.ink(c[0] - 1 + i * 0.8, c[1] + 6 + i * 2.4, R.hide[i % 2 ? 0 : 4]); }
  if (FOLK && FOLK.bib) { const a = J.pel, c = J.chest; g.poly([[c[0] - 0.2, c[1] - 9], [c[0] + 4.6, c[1] - 8.5], [a[0] + 5.6, a[1] + 6], [a[0] - 0.4, a[1] + 6.5]], ramp('#3e2c1e'), true); g.hair(c[0] + 2, c[1] - 8, a[0] + 2.4, a[1] + 6, '#5a4230'); }      // the leather bib
  if (FOLK && FOLK.roll && !p.fall) { const a = J.pel; g.cap(a[0] - 4, a[1] + 1, 1.6, a[0] + 3, a[1] + 3.5, 1.6, ramp('#8a7a60')); g.hair(a[0] - 2, a[1] + 1.2, a[0] - 1.6, a[1] + 3.2, '#4a3a28'); g.hair(a[0] + 1, a[1] + 2.2, a[0] + 1.4, a[1] + 4, '#4a3a28'); }      // Iss's blades, wrapped apart
  if (FOLK && FOLK.wraps) for (const L of [J.N, J.F]) { g.cap(L.a[0], L.a[1] - 1, 2.4, L.toe[0], L.toe[1], 1.9, ramp('#9a9080')); g.hair(L.a[0] - 1, L.a[1], L.toe[0], L.toe[1] - 0.6, '#5a5448'); }      // Kett's rag-wrapped feet
  if (FOLK && FOLK.mail && !p.fall) { const c = J.chest, a = J.pel; g.cap(a[0], a[1] - 1, B.rT[1] + 0.2, c[0], c[1] + 1.5, B.rT[0] + 0.2, ramp('#6a6c6c')); for (let yy = c[1] + 1; yy < a[1] + 1; yy += 1.5) for (let xx = -B.rT[1]; xx <= B.rT[1]; xx += 1.5) g.ink(a[0] + xx + (Math.round(yy) % 3 ? 0.7 : 0), yy, '#4a4c4c'); g.cap(c[0] + 1, c[1] + 6, 1.6, c[0] + 2.4, c[1] + 8.5, 1.6, ramp('#86827a')); }      // the mail shirt, and its repair
  if (FOLK && FOLK.cape && !p.fall) { const c = J.chest; g.cap(c[0] - 3.8, c[1] + 1, 2.6, c[0] + 3.4, c[1] + 0.8, 2.4, ramp('#2e3430')); g.hair(c[0] - 2, c[1] + 0.2, c[0] + 2.4, c[1] - 0.2, '#6a7470'); }      // its shoulders, with the oil's sheen
  if (FOLK && FOLK.satchel && !p.fall) { const c = J.chest, a = J.pel; g.l2(c[0] - 3, c[1] - 1, a[0] + 3.5, a[1] - 1, R.leather[1]); g.cap(a[0] + 3, a[1] + 1, 2.4, a[0] + 4, a[1] + 4, 2.2, ramp('#5e4632')); g.hair(a[0] + 1.5, a[1] + 1, a[0] + 5, a[1] + 1.2, '#3a2a1c'); }      // the surveyor's satchel
  if (FOLK && FOLK.strap && !p.fall) { const c = J.chest, a = J.pel; g.l2(c[0] + 3, c[1] - 1, a[0] - 3, a[1] - 3, R.leather[2], true); g.cap(a[0] - 4, a[1] - 2, 1.4, a[0] - 3, a[1] + 1.5, 1.4, R.leather); g.dot(c[0] + 1, c[1] + 2, R.brass[3]); }      // a strap over his shoulder, its end coiled at his hip
  if (FOLK && FOLK.bare) for (const L of [J.N, J.F]) { g.cap(L.a[0], L.a[1] - 0.6, 1.7, L.toe[0], L.toe[1] - 0.2, 1.3, FOLK.head.skin); g.hair(L.a[0] - 0.6, L.a[1] + 0.4, L.toe[0] - 0.4, L.toe[1] + 0.3, '#3a2a22'); }      // bare feet, black with the floor
  if (FOLK && FOLK.livery && !p.fall) { const a = J.pel, c = J.chest, kn = Math.max(J.N.k[1], J.F.k[1]); g.poly([[a[0] - 5, a[1] - 2], [a[0] + 5, a[1] - 2], [a[0] + 6.5 - sway * 0.4, kn + 2.5], [a[0] - 6.5 - sway * 0.6, kn + 3.2]], FOLK.cloth, true); g.hair(a[0] + 0.5, a[1], a[0] + 1.2, kn + 2.8, FOLK.cloth[0]); for (let i = 0; i < 4; i++) g.dot(c[0] + 2.6, c[1] + 2 + i * 3.2, i === 2 ? '#3a3020' : '#8a7a46'); g.hair(a[0] - 6.5, kn + 3.2, a[0] + 6.5, kn + 2.5, FOLK.cloth[0]); }      // the coat's skirts to below the knee, a button gone
  if (FOLK && FOLK.softShoes) for (const L of [J.N, J.F]) { g.cap(L.a[0], L.a[1] + 0.5, 1.9, L.toe[0], L.toe[1] + 0.2, 1.6, ramp('#6e665c')); }      // soft indoor shoes
  if (FOLK && FOLK.cleanBoots) for (const L of [J.N, J.F]) { g.hair(L.a[0] - 0.5, L.a[1] + 0.3, L.toe[0] - 0.5, L.toe[1] - 0.5, '#6a5a4a'); }      // clean boots: the leather shows its shine
  if (FOLK && FOLK.apron && !p.fall) { const a = J.pel, c = J.chest, kn = Math.max(J.N.k[1], J.F.k[1]); g.poly([[c[0] - 0.4, c[1] - 5], [c[0] + 4.6, c[1] - 4.5], [a[0] + 6.2, kn + 1], [a[0] - 0.8, kn + 1.5]], ramp('#4a3322'), true); g.ell(a[0] + 2.8, kn - 0.6, 1.6, 1.1, ramp('#1a120c')); g.hair(a[0] + 1.6, kn - 1.4, a[0] + 4, kn - 0.2, '#7a3a18'); }      // the leather apron, burned through at the knee
  drawHead(g, B, J, FOLK ? FOLK.head : who === 'lew' ? { hair: R.hairDark, skin: R.skinPale, mouth: ramp('#8e897c'), thin: true } : who === 'rafe' ? { hair: R.hairDark, stubble: true } : who === 'merrick' ? { hair: R.hairGrey, scarf: R.rust, sway } : { hair: R.hairDark, kerchief: R.ochre, skin: R.skinPale });
  if (FOLK && FOLK.seam && !p.fall) { const [hx, hy] = J.hd; g.l2(hx + B.head[0] - 1.6, hy + 1.8, hx + B.head[0] - 3.4, hy + 3.6, '#d8b8a0', true); }      // Hesh's pale seam at the mouth
  if (FOLK && FOLK.tornEar && !p.fall) { const [hx, hy] = J.hd; g.dot(hx - 0.6, hy - 1.2, '#2a1e18'); g.dot(hx - 0.2, hy - 1.6, R.skinPale[3]); }      // the ear torn at the rim
  if (FOLK && FOLK.squint && !p.fall) { const [hx, hy] = J.hd; g.l2(hx + B.head[0] - 2.2, hy - 0.8, hx + B.head[0] - 0.6, hy - 0.6, '#2a1e18'); }      // the fisher's squint
  if (FOLK && FOLK.charcoal && !p.fall) { const [hx, hy] = J.hd; g.l2(hx - 1.8, hy - 2.6, hx - 3.6, hy - 0.4, '#141210', true); }      // the charcoal stub behind her ear
  if (FOLK && FOLK.beard && !p.fall) { const [hx, hy] = J.hd; g.cap(hx + B.head[0] - 1.2, hy + B.head[1] - 0.6, 2.0, J.chest[0] + 2.4, J.chest[1] - 7.5, 1.3, ramp('#dcd8d0', 0.02)); }      // the white beard, tucked into the bib
  // the near arm and what it holds
  const hnd = J.aN.hnd, wa = (p.wAng === undefined ? Math.PI * 0.9 : p.wAng) + (J.rot || 0) * -1;
  if (FOLK) drawArm(g, B, J.aN, cloth, false);   // the people of a place carry nothing in the hand
  if (FOLK && FOLK.knife && !p.fall) { blade(g, hnd, wa, 7.5, 0.55, R.steel, false); drawArm(g, B, J.aN, FOLK.cloth, false); g.cap(J.aN.hnd[0] - 0.4, J.aN.hnd[1] - 0.4, 1.5, J.aN.hnd[0] + 0.2, J.aN.hnd[1] + 0.2, 1.3, FOLK.cloth); }      // the table knife; the cuff down over the hand
  if (FOLK && FOLK.board && !p.fall) { const h = hnd; g.poly([[h[0] - 1.5, h[1] - 9], [h[0] + 4.5, h[1] - 8], [h[0] + 4, h[1] + 3], [h[0] - 2, h[1] + 2]], ramp('#8a8272'), true); g.hair(h[0] - 1, h[1] - 7, h[0] + 3.6, h[1] - 6.4, '#5a5448'); g.ell(h[0] + 0.5, h[1] - 1, 1.5, 1.2, R.skin); }      // Moth's flat board, held at her side
  if (FOLK && FOLK.grease && !p.fall) { const A = J.aN; g.cap(A.e[0], A.e[1], B.rFore[0], A.hnd[0], A.hnd[1], B.rFore[1], ramp('#2a2620')); g.ell(A.hnd[0], A.hnd[1], 1.7, 1.7, ramp('#3a322a')); }      // sluice grease to the elbow; the cape's arm stops short of it
  if (FOLK && FOLK.inkCuffs && !p.fall) for (const A of [J.aN]) { const q = [A.hnd[0] + (A.e[0] - A.hnd[0]) * 0.22, A.hnd[1] + (A.e[1] - A.hnd[1]) * 0.22]; g.cap(q[0], q[1], B.rFore[1] + 0.3, q[0] + (A.e[0] - A.hnd[0]) * 0.1, q[1] + (A.e[1] - A.hnd[1]) * 0.1, B.rFore[1] + 0.3, ramp('#24283a')); }      // ink-stained cuffs
  if (FOLK && FOLK.spear && !p.fall) { const gy = Math.max(J.N.toe[1], J.F.toe[1]), x0 = hnd[0] + 1, top = J.hd[1] - 12; g.cap(x0 + 0.6, gy, 0.7, x0 - 0.6, top + 4, 0.7, R.wood); g.poly([[x0 - 1.8, top + 4.5], [x0 + 0.6, top + 4.2], [x0 - 0.9, top - 3]], ramp('#8a9090'), true); g.l2(x0 - 1.9, top + 4.5, x0 - 3, top + 6, '#6a7070'); g.ell(hnd[0] + 0.4, hnd[1], 1.6, 1.5, R.skin); }      // the glass-pike spear: a long ash shaft, an iron head with a barb (new)
  if (FOLK && FOLK.rod && !p.fall) { const gy = Math.max(J.N.toe[1], J.F.toe[1]) - 2, x0 = hnd[0] + 1.2, top = hnd[1] - 14; g.cap(x0 + 0.4, gy, 0.5, x0 - 0.4, top, 0.5, ramp('#9a8a6a')); for (const t of [0.25, 0.45, 0.62, 0.78]) { const yy = gy + (top - gy) * t; g.l2(x0 - 0.9 + 0.8 * t, yy, x0 + 0.5 + 0.8 * t, yy, '#3e3428'); } g.ell(hnd[0] + 0.4, hnd[1], 1.6, 1.5, R.skin); }      // the measuring rod, stained at several heights
  if (FOLK && FOLK.pot && !p.fall) { const h = hnd; if (FOLK.pot === 'pail') { g.poly([[h[0] - 2.6, h[1] + 2], [h[0] + 2.6, h[1] + 2], [h[0] + 2.1, h[1] + 7], [h[0] - 2.1, h[1] + 7]], ramp('#6a5a44'), true); g.hair(h[0] - 2.6, h[1] + 2, h[0] + 2.6, h[1] + 2, '#2a2218'); g.l2(h[0] - 2.4, h[1] + 2, h[0], h[1] - 0.5, '#4a4038'); g.l2(h[0], h[1] - 0.5, h[0] + 2.4, h[1] + 2, '#4a4038'); } else { g.ell(h[0], h[1] + 4.2, 2.4, 3, ramp('#8a6a4a')); g.ell(h[0], h[1] + 1.4, 1.2, 0.6, ramp('#2a2018')); } g.ell(h[0], h[1], 1.6, 1.5, R.skin); }      // an empty container: a pail by its bail, or a jar by its neck (new)
  if (FOLK && FOLK.crutch && !p.fall) { const gy = Math.max(J.N.toe[1], J.F.toe[1]) + 1; g.cap(hnd[0] + 0.5, hnd[1] - 2, 0.8, hnd[0] + 3.5, gy, 0.8, R.wood); g.ell(hnd[0] + 0.4, hnd[1] - 0.5, 1.6, 1.3, R.skin); }      // Sere's stick
  if (who === 'rafe') { blade(g, hnd, wa, 19, 1.25, R.steel, true); drawArm(g, B, J.aN, cloth, false); }
  if (who === 'merrick') { pole(g, hnd, wa, 15, 31, (t, a) => { const n = [Math.cos(a), -Math.sin(a)], b = at(t, -7, a); g.poly([[b[0], b[1]], [b[0] + n[0] * 4.6, b[1] + n[1] * 4.6], [at(t, -1, a)[0] + n[0] * 3.2, at(t, -1, a)[1] + n[1] * 3.2], [t[0], t[1]]], R.steel, true); const hk = at(t, -4.5, a); g.l2(hk[0] - n[0] * 1, hk[1] - n[1] * 1, hk[0] - n[0] * 3.4, hk[1] - n[1] * 3.4 + 1.4, R.steel[3]); g.l2(t[0], t[1], at(t, 4, a)[0], at(t, 4, a)[1], R.steel[4]); }); drawArm(g, B, J.aN, cloth, false); }
  if (who === 'lew' && BARE) drawArm(g, B, J.aN, cloth, false);
  if (who === 'lew' && !BARE) { pole(g, hnd, wa, 4, 21, (t, a) => { const n = [Math.cos(a), -Math.sin(a)], b0 = at(t, -4.5, a), b1 = at(t, 0.5, a); g.poly([[b0[0] - n[0] * 0.8, b0[1] - n[1] * 0.8], [b1[0] - n[0] * 0.8, b1[1] - n[1] * 0.8], [b1[0] + n[0] * 5.2, b1[1] + n[1] * 5.2], [b0[0] + n[0] * 4.4, b0[1] + n[1] * 4.4]], R.iron, true); g.l2(b0[0] + n[0] * 4.6, b0[1] + n[1] * 4.6, b1[0] + n[0] * 5.4, b1[1] + n[1] * 5.4, R.steel[4]); }); drawArm(g, B, J.aN, cloth, false); }      // the refuge's woodaxe, on loan
  if ((who === 'edda' && !FOLK)) { pole(g, hnd, wa, 7, 20, (t, a) => { const n = [Math.cos(a), -Math.sin(a)]; g.cap(t[0] - n[0] * 3.6, t[1] - n[1] * 3.6, 2.5, t[0] + n[0] * 3.6, t[1] + n[1] * 3.6, 2.5, R.iron); }); drawArm(g, B, J.aN, cloth, false); }
  return g;
}

function orkFig(kind, p) {
  const W = 112, H = 100, g = new Fine(W, H), B = BODY.ork, J = joints(B, p, W, H), old = kind !== 'cleaver', skin = old ? R.orkOld : R.ork;
  drawArm(g, B, J.aF, skin, true, skin); drawLeg(g, B, J.F, R.hide, true); drawLeg(g, B, J.N, R.hide, false);
  for (const L of [J.F, J.N]) g.cap(L.k[0], L.k[1] + 1, B.rShin[0] + 0.2, L.a[0], L.a[1] - 3, B.rShin[1] + 0.4, L === J.F ? darker(skin) : skin);
  g.cap(J.pel[0], J.pel[1], B.rT[1], J.chest[0], J.chest[1] + 2, B.rT[0], R.hide);
  const up = dirOf(J.pel, J.chest); g.cap(J.chest[0] - 2.5, J.chest[1] + 1, 5.4, J.chest[0] + 3.5, J.chest[1] + 2.5, 5.0, skin);                       // the hump of the shoulders
  g.poly([[J.pel[0] - 6.6, J.pel[1] - 1], [J.pel[0] + 6.4, J.pel[1] - 1], [J.pel[0] + 7.5, J.pel[1] + 9], [J.pel[0] + 1, J.pel[1] + 11], [J.pel[0] - 7.5, J.pel[1] + 8]], darker(R.hide), true);
  for (let i = 1; i < 5; i++) { const q = [J.pel[0] + up[0] * i * 4.2, J.pel[1] + up[1] * i * 4.2]; g.l2(q[0] - 4, q[1] + 1, q[0] + 4.5, q[1] - 0.5, R.hide[1]); }
  // the head, low between the shoulders, the jaw wider than the skull, lower teeth showing
  const [hx, hy] = [J.hd[0] + 2.2, J.hd[1] + 2.5]; g.ell(hx - 0.5, hy - 1, 5.0, 4.6, skin); g.ell(hx + 1.6, hy + 2.6, 5.4, 3.5, skin); g.cap(hx + 3, hy - 1.6, 1.5, hx + 5.6, hy - 1.1, 1.2, skin);
  
  g.l2(hx + 2, hy + 3.4, hx + 6.4, hy + 3.0, skin[0]);
  g.cap(hx - 4.6, hy - 1.5, 1.3, hx - 6.2, hy - 3.6, 0.6, darker(skin));
  if (old) for (let i = 0; i < 6; i++) g.s2(hx + 1 + i, hy + 5 + (i % 2), R.hairGrey[3]);
  { const sk = skin, D = '#141416';                                                                                    // the ork's face and hide, at the single pixel
    g.hair(hx + 0.5, hy - 3, hx + 5, hy - 2.5, sk[0]); g.hair(hx + 0.5, hy - 3.5, hx + 4.5, hy - 3, sk[4]);                                                    // the brow ridge
    g.ink(hx + 2.5, hy - 1.5, '#e6d27a'); g.ink(hx + 3, hy - 1.5, D); g.ink(hx + 3.5, hy - 1.5, '#c9b45e'); g.hair(hx + 2, hy - 1, hx + 4, hy - 1, sk[0]);     // the eye, slit
    g.ink(hx + 5.5, hy - 0.5, D); g.ink(hx + 6, hy - 1, sk[4]); g.hair(hx + 1, hy + 0.5, hx + 3.5, hy + 1.5, sk[1]);                                           // nostril, the fold of the cheek
    g.hair(hx + 5, hy + 2.5, hx + 5.5, hy + 0.5, R.tooth[4], true); g.dot(hx + 5.5, hy + 2.5, R.tooth[1]); g.hair(hx + 3.5, hy + 2.5, hx + 3.5, hy + 1.5, R.tooth[3], true);   // the lower teeth
    g.hair(hx - 3.5, hy - 4, hx - 1, hy - 5, sk[4]); g.hair(hx - 2, hy + 1, hx - 4, hy + 4, sk[0]); g.hair(hx - 5, hy - 2, hx - 6, hy - 3.5, sk[3]);          // skull, neck cord, ear
    const sh = J.aN.s, el = J.aN.e; g.hair(sh[0] - 2.5, sh[1] - 1, sh[0] + 1, sh[1] + 5, sk[0]); g.hair(sh[0] - 1.5, sh[1] - 1, sh[0] + 2, sh[1] + 5, sk[4]);  // an old cut on the shoulder
    g.hair(sh[0] + 2.5, sh[1] + 1, el[0] + 2, el[1] - 2, sk[4]); g.hair(el[0] - 2.5, el[1] - 4, el[0] - 1, el[1], sk[0]);                                     // the long muscle of the arm
    for (let i = 0; i < 16; i++) { const a = (i * 7919 % 97) / 97 - 0.5, b = (i * 104729 % 89) / 89; g.ink(J.chest[0] + a * 11, J.chest[1] + 1 + b * 5, sk[i % 2 ? 1 : 3]); }   // mottled shoulders
    for (const Lg of [J.F, J.N]) for (let i = 0; i < 3; i++) g.dot(Lg.toe[0] + 1.5, Lg.toe[1] - 0.5 + i * 0.5 - 0.5, '#2a2622');                              // claws
    for (let i = 0; i < 9; i++) g.ink(J.pel[0] - 7 + i * 1.7, J.pel[1] + 8.5 + (i % 3) * 0.7, R.hide[i % 2 ? 0 : 3]); }                                         // the ragged hem
  const hnd = J.aN.hnd, wa = (p.wAng === undefined ? Math.PI * 0.95 : p.wAng) - (J.rot || 0);
  // the cleaver: a hafted slab, taken from the dead and never mended
  { const t = at(hnd, 15, wa), b = at(hnd, 5, wa), n = [Math.cos(wa), -Math.sin(wa)]; g.cap(at(hnd, -3, wa)[0], at(hnd, -3, wa)[1], 1, b[0], b[1], 1, R.wood); g.poly([[b[0] - n[0], b[1] - n[1]], [b[0] + n[0] * 5.6, b[1] + n[1] * 5.6], [t[0] + n[0] * 6.2, t[1] + n[1] * 6.2], [t[0] - n[0], t[1] - n[1]]], R.steel, true); g.s2(t[0] + n[0] * 5, t[1] + n[1] * 5, R.iron[0]); g.s2(b[0] + n[0] * 4, b[1] + n[1] * 4 + 1, R.iron[0]); }
  drawArm(g, B, J.aN, skin, false, skin);
  if (kind === 'shield') { const c = [J.aF.hnd[0] + 3.5, J.aF.hnd[1] - 3.5]; g.ell(c[0], c[1], 8.6, 10.2, R.wood); for (let a = 0; a < 20; a++) g.s2(c[0] + Math.cos(a * 0.314) * 8.2, c[1] + Math.sin(a * 0.314) * 9.8, R.iron[a % 5 ? 2 : 4]); g.ell(c[0], c[1], 2.6, 2.9, R.steel); g.l2(c[0] - 6, c[1] - 3, c[0] + 5, c[1] + 6, R.wood[0]); g.l2(c[0] - 2, c[1] - 9, c[0] - 1, c[1] + 9, R.wood[1]); }
  return g;
}

// ---- movements. Each returns a pose for a moment t in 0..1.
const lerp = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
// a pose at moment t, on a smooth curve through the key poses (no stop at each key, so more frames read as one motion)
function between(keys, t) { const n = keys.length - 1, f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), u = f - i, K = (j) => keys[Math.max(0, Math.min(n, j))], a = K(i - 1), b = K(i), c = K(i + 1), d = K(i + 2), o = {}, v = (q, key) => q[key] === undefined ? b[key] : q[key];
  for (const key in b) { const p0 = v(a, key), p1 = b[key], p2 = v(c, key), p3 = v(d, key); o[key] = 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u); } if (o.fall !== undefined) o.fall = Math.max(0, Math.min(1, o.fall)); return o; }
const HOLD = {   // how each one carries the weapon at rest: near shoulder, elbow, weapon angle (from straight down, pi is straight up)
  goblin: { shN: 0.55, elN: 1.05, wAng: 1.75 }, lew: { shN: 0.3, elN: 1.25, wAng: 3.0 },
  rafe: { shN: 0.15, elN: 0.55, wAng: 2.35 }, merrick: { shN: 0.45, elN: 1.35, wAng: 3.05 }, edda: { shN: 0.5, elN: 2.05, wAng: 3.75 }, ork: { shN: 0.2, elN: 0.5, wAng: 2.6 }
};
function stand(who, t, ready) { if (who === 'goblin') { const q = stand('ork', t, ready), h = HOLD.goblin, b = Math.sin(t * Math.PI * 2); return { ...q, hipN: ready ? 0.7 : 0.55, kneeN: ready ? 1.25 : 1.0, hipF: ready ? -0.05 : 0.1, kneeF: ready ? 1.0 : 0.85, lean: (ready ? 0.72 : 0.6) + b * 0.02, head: 0.45, shN: h.shN + (ready ? 0.3 : 0) + b * 0.03, elN: h.elN + (ready ? 0.2 : 0), shF: ready ? 0.6 : 0.35, elF: ready ? 1.3 : 1.0, wAng: h.wAng + (ready ? 0.1 : 0) + b * 0.02 }; }
  const b = Math.sin(t * Math.PI * 2), h = HOLD[who], o = who === 'ork';
  return { hipN: ready ? 0.42 : 0.16, kneeN: ready ? 0.5 : 0.12, hipF: ready ? -0.36 : -0.12, kneeF: ready ? 0.22 : 0.06, lean: (o ? 0.36 : 0.03) + (ready ? 0.12 : 0) + b * 0.012, head: o ? 0.1 : 0, breath: b * 0.55,
    shN: h.shN + (ready ? 0.35 : 0) + b * 0.02, elN: h.elN + (ready ? 0.25 : 0) + b * 0.03, shF: (o ? 0.35 : -0.08) + (ready ? 0.5 : 0), elF: (o ? 0.9 : 0.25) + (ready ? 0.7 : 0) - b * 0.03, wAng: h.wAng + (ready ? -0.45 : 0) + b * 0.015 }; }
function walkPose(who, t) { if (who === 'goblin') { const q = walkPose('ork', t), h = HOLD.goblin; return { ...q, hipN: q.hipN + 0.35, kneeN: q.kneeN + 0.5, hipF: q.hipF + 0.35, kneeF: q.kneeF + 0.5, lean: q.lean + 0.3, head: 0.45, shN: h.shN + (q.shN - HOLD.ork.shN), elN: h.elN, wAng: h.wAng }; }
  const a = t * Math.PI * 2, o = who === 'ork', h = HOLD[who], A = o ? 0.44 : 0.5, sw = Math.sin(a), far = Math.sin(a + Math.PI);
  const knee = (x) => 0.1 + 0.95 * Math.pow(Math.max(0, Math.cos(x)), 1.3) * (Math.sin(x) < 0.3 ? 1 : 0.55);
  return { hipN: A * sw + 0.05, kneeN: knee(a), hipF: A * far + 0.05, kneeF: knee(a + Math.PI), lean: (o ? 0.4 : 0.07) + Math.cos(a * 2) * 0.015, head: o ? 0.08 : -0.02, breath: 0,
    shN: h.shN - sw * 0.14, elN: h.elN + sw * 0.05, shF: (o ? 0.3 : 0) + sw * (o ? 0.3 : 0.5), elF: (o ? 0.85 : 0.3) + Math.max(0, sw) * 0.3, wAng: h.wAng + sw * 0.04 }; }
function attackPose(who, t) { const r = stand(who, 0, true);
  const K = { rafe: [r, { ...r, hipN: 0.2, kneeN: 0.35, hipF: -0.3, lean: -0.06, shN: -0.75, elN: 1.75, wAng: 1.75 }, { ...r, hipN: 0.95, kneeN: 0.95, hipF: -0.62, kneeF: 0.1, lean: 0.34, shN: 1.42, elN: 0.12, wAng: 1.62, shF: -0.5, elF: 0.4 }, { ...r, hipN: 0.92, kneeN: 0.9, hipF: -0.6, kneeF: 0.1, lean: 0.36, shN: 1.5, elN: 0.05, wAng: 1.6, shF: -0.55, elF: 0.4 }, { ...r, hipN: 0.6, kneeN: 0.65, lean: 0.2, shN: 0.9, elN: 0.6, wAng: 1.9 }, r],
    merrick: [r, { ...r, lean: -0.1, shN: 2.55, elN: 0.5, wAng: 3.6, shF: 2.2, elF: 0.6 }, { ...r, lean: -0.12, shN: 2.75, elN: 0.35, wAng: 3.75, shF: 2.4, elF: 0.5 }, { ...r, hipN: 0.7, kneeN: 0.8, hipF: -0.5, lean: 0.36, shN: 1.25, elN: 0.25, wAng: 1.72, shF: 1.0, elF: 0.6 }, { ...r, hipN: 0.7, kneeN: 0.85, hipF: -0.5, lean: 0.4, shN: 1.05, elN: 0.3, wAng: 1.5, shF: 0.9, elF: 0.6 }, r],
    edda: [r, { ...r, hipN: 0.25, kneeN: 0.4, lean: -0.16, shN: 2.9, elN: 0.7, wAng: 4.35, shF: 2.6, elF: 0.9 }, { ...r, hipN: 0.2, kneeN: 0.35, lean: -0.2, shN: 3.05, elN: 0.6, wAng: 4.55, shF: 2.7, elF: 0.9 }, { ...r, hipN: 0.8, kneeN: 0.95, hipF: -0.5, lean: 0.45, shN: 1.0, elN: 0.2, wAng: 1.35, shF: 0.8, elF: 0.5 }, { ...r, hipN: 0.82, kneeN: 1.05, hipF: -0.5, lean: 0.52, shN: 0.7, elN: 0.2, wAng: 1.05, shF: 0.6, elF: 0.5, crouch: 1 }, r],
    lew: [r, { ...r, hipN: 0.2, kneeN: 0.35, lean: -0.12, shN: 2.75, elN: 0.55, wAng: 3.9, shF: 2.4, elF: 0.8 }, { ...r, hipN: 0.15, kneeN: 0.3, lean: -0.16, shN: 2.95, elN: 0.45, wAng: 4.2, shF: 2.6, elF: 0.7 }, { ...r, hipN: 0.75, kneeN: 0.9, hipF: -0.5, lean: 0.4, shN: 1.15, elN: 0.2, wAng: 1.45, shF: 0.9, elF: 0.5 }, { ...r, hipN: 0.78, kneeN: 0.95, hipF: -0.5, lean: 0.46, shN: 0.8, elN: 0.25, wAng: 1.1, shF: 0.7, elF: 0.5, crouch: 1 }, r],
    goblin: [r, { ...r, hipN: 0.15, kneeN: 0.9, hipF: -0.2, kneeF: 0.9, lean: 0.55, crouch: 4, shN: 0.0, elN: 1.6, wAng: 2.6, ear: 2 }, { ...r, hipN: 1.05, kneeN: 0.6, hipF: -0.85, kneeF: 0.2, lean: 0.85, crouch: 3, shN: 1.55, elN: 0.05, wAng: 1.55 }, { ...r, hipN: 0.95, kneeN: 0.7, hipF: -0.7, kneeF: 0.3, lean: 0.8, crouch: 3, shN: 1.45, elN: 0.15, wAng: 1.6 }, { ...r, hipN: -0.2, kneeN: 0.6, hipF: -0.6, kneeF: 0.7, lean: 0.4, crouch: 3, shN: 0.4, elN: 1.2, wAng: 2.0 }, r],
    ork: [r, { ...r, lean: 0.2, shN: 2.6, elN: 0.8, wAng: 4.0 }, { ...r, lean: 0.16, shN: 2.8, elN: 0.7, wAng: 4.2 }, { ...r, hipN: 0.8, kneeN: 0.9, hipF: -0.5, lean: 0.62, shN: 1.2, elN: 0.2, wAng: 1.6 }, { ...r, hipN: 0.8, kneeN: 0.95, hipF: -0.5, lean: 0.68, shN: 0.85, elN: 0.2, wAng: 1.15 }, r] };
  return between(K[who], t); }
// the stagger: the blow snaps the head and chest back, the near foot gives ground, the body folds over the hurt, and comes back to guard
function hurtPose(who, t) { const r = { ...stand(who, 0, true), crouch: 0 };
  return between([r, { ...r, lean: r.lean - 0.46, head: -0.5, hipN: -0.12, kneeN: 0.3, hipF: -0.62, kneeF: 0.5, shF: -0.95, elF: 1.15, shN: r.shN - 0.85, elN: r.elN + 0.3, wAng: r.wAng + 0.55 },
    { ...r, lean: r.lean - 0.3, head: -0.2, hipN: 0.2, kneeN: 0.62, hipF: -0.55, kneeF: 0.5, shF: -0.5, elF: 1.3, shN: r.shN - 0.5, wAng: r.wAng + 0.4, crouch: 2 },
    { ...r, lean: r.lean + 0.22, head: 0.3, hipN: 0.45, kneeN: 0.75, hipF: -0.4, kneeF: 0.42, shF: 0.5, elF: 1.5, shN: r.shN - 0.15, wAng: r.wAng + 0.15, crouch: 2.5 },
    { ...r, lean: r.lean + 0.1, head: 0.12, crouch: 1 }, r], t); }
// dying. A person is struck, the knees go, they come down onto them, hang there, and pitch over; an ork reels upright,
// goes over backward all at once, strikes the road hard enough to lift again, and settles.
function fallPose(who, t) { const r = { ...stand(who, 0, true), crouch: 0, fall: 0 };
  const hit = { ...r, lean: r.lean - 0.42, head: -0.5, hipN: -0.1, kneeN: 0.3, hipF: -0.6, kneeF: 0.5, shN: r.shN - 0.9, elN: r.elN + 0.3, shF: -0.9, elF: 1.1, wAng: r.wAng + 0.8 };
  if (who === 'ork') { const down = { ...r, fall: 1, lean: -0.05, head: -0.3, hipN: 0.2, kneeN: 0.35, hipF: 0.0, kneeF: 0.15, shN: -0.25, elN: 0.25, shF: 0.2, elF: 0.3, wAng: 1.1 };
    return between([r, { ...hit, lean: r.lean - 0.5 }, { ...r, lean: 0.0, head: -0.4, hipN: -0.32, kneeN: 0.2, hipF: -0.72, kneeF: 0.62, shN: 2.2, elN: 0.4, shF: 1.9, elF: 0.5, wAng: 3.6 },
      { ...r, fall: 0.55, lean: -0.2, head: -0.2, hipN: 0.2, kneeN: 0.4, hipF: -0.4, kneeF: 0.5, shN: 2.0, elN: 0.3, shF: 1.6, elF: 0.4, wAng: 3.0 },
      { ...down, hipN: 0.95, kneeN: 0.3, hipF: 0.6, kneeF: 0.25, shN: 0.4, shF: 1.6, head: 0.1 }, { ...down, fall: 0.93, hipN: 0.55, kneeN: 0.5, hipF: 0.3, shN: -0.5, head: -0.1 }, down, down], t); }
  const down = { ...r, fall: 1, lean: -0.05, head: -0.22, hipN: 0.3, kneeN: 0.32, hipF: 0.05, kneeF: 0.2, shN: -0.25, elN: 0.3, shF: 0.25, elF: 0.4, wAng: 1.2 };
  return between([r, hit, { ...r, lean: -0.1, head: 0.3, hipN: 0.55, kneeN: 1.2, hipF: 0.2, kneeF: 1.3, shN: 0.1, elN: 0.2, shF: -0.2, elF: 0.3, wAng: 1.9 },
    { ...r, lean: 0.12, head: 0.55, hipN: 0.5, kneeN: 1.95, hipF: 0.25, kneeF: 1.9, shN: 0.05, elN: 0.1, shF: -0.1, elF: 0.15, wAng: 1.6 },
    { ...r, lean: 0.2, head: 0.7, hipN: 0.5, kneeN: 1.95, hipF: 0.25, kneeF: 1.9, shN: 0.0, elN: 0.05, shF: -0.05, elF: 0.1, wAng: 1.5 },
    { ...down, fall: 0.5, lean: -0.15, head: 0.2, hipN: 0.45, kneeN: 1.4, hipF: 0.2, kneeF: 1.2, shN: -0.3, shF: 0.3 }, { ...down, kneeN: 0.6 }, down], t); }


// The Greymaw (lore/bestiary.md): wild dogs of hound stock gone rangy, 0.60 to 0.80 m at the shoulder, coats matted
// grey by the ash, many with an old collar grown into the neck. Drawn on the same fine grid as the people (a coarse
// unit is 3 cm), side on, facing the way it goes. Testers: they stalk head-low with the hackles up.
// The yellow Greymaw with one white foot (the novel, chapters 10 and 30: it stays a dog). Its coat's shade and which
// foot is white are not given: a dun yellow and the near forefoot, by rule (new).
const DOGR_YELLOW = { coat: ramp('#97824e', 0.05), belly: ramp('#ad9965', 0.06), back: ramp('#7a6740'), muzzle: ramp('#655638'), collar: ramp('#3b2d23'), tongue: ramp('#7e4644'), tooth: R.tooth, eye: '#c8a24a' }, WHITE = ramp('#d8d4ca', 0.02);
let DOGW = false;
let DOGR = { coat: ramp('#66645e', 0.03), belly: ramp('#7f7b73', 0.05), back: ramp('#4f4d49'), muzzle: ramp('#4a4845'), collar: ramp('#3b2d23'), tongue: ramp('#7e4644'), tooth: R.tooth, eye: '#c8a24a' };
function dogFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), gy = H - 5, cx = 42 + (p.dx || 0), cr = p.crouch || 0, bob = p.bob || 0;
  const S0 = [cx + 11, gy - 21.5 + cr + bob], H0 = [cx - 12, gy - 23.5 + cr * 0.8 + bob + (p.pitch || 0) * 6];
  const fore = (S, a, b) => { const e = at(S, 9, a), w = at(e, 9, a - b * 0.9), paw = at(w, 3, a - b * 1.7 + 0.95); return { S, e, w, paw }; };
  const hind = (Hp, a, b) => { const k = at(Hp, 9, a + 0.35 + b * 0.3), h = at(k, 10, a - 0.55 - b * 0.55), m = at(h, 6, a + 0.15 + b * 0.35), paw = [m[0] + 2.2, m[1] + 0.6]; return { Hp, k, h, m, paw }; };
  let FN = fore(S0, p.aF, p.bF), FF = fore(S0, p.aFf, p.bFf), HN = hind(H0, p.aH, p.bH), HF = hind(H0, p.aHf, p.bHf);
  const low = Math.max(FN.paw[1], FF.paw[1], HN.paw[1], HF.paw[1]), drop = (gy - 1) - low;          // the lowest paw stands on the ground
  const sh = (q) => [q[0], q[1] + drop], S = sh(S0), Hp = sh(H0); FN = fore(S, p.aF, p.bF); FF = fore(S, p.aFf, p.bFf); HN = hind(Hp, p.aH, p.bH); HF = hind(Hp, p.aHf, p.bHf);
  const C = DOGR.coat, Cd = darker(C), Cdd = darker(Cd);
  const legF = (L, rmp) => { g.cap(L.S[0], L.S[1] + 2, 3.2, L.e[0], L.e[1], 2.2, rmp); g.cap(L.e[0], L.e[1], 1.9, L.w[0], L.w[1], 1.4, rmp); g.cap(L.w[0], L.w[1], 1.4, L.paw[0], L.paw[1], 1.5, rmp); g.ell(L.paw[0] + 0.6, L.paw[1] + 0.3, 1.9, 1.1, rmp); };
  const legH = (L, rmp) => { g.cap(L.Hp[0], L.Hp[1], 5.2, L.k[0], L.k[1], 3.0, rmp); g.cap(L.k[0], L.k[1], 2.4, L.h[0], L.h[1], 1.5, rmp); g.cap(L.h[0], L.h[1], 1.4, L.m[0], L.m[1], 1.3, rmp); g.cap(L.m[0], L.m[1], 1.3, L.paw[0], L.paw[1], 1.4, rmp); g.ell(L.paw[0] + 0.3, L.paw[1] + 0.2, 1.8, 1.0, rmp); };
  // the tail hangs low and swings; tucked when hurt
  const ta = (p.tail || 0); let tp = [Hp[0] - 3.5, Hp[1] - 1.8], tr = 1.9; const tail = [tp];
  for (let i = 0; i < 4; i++) { const a = -0.95 - ta * 0.9 + i * (0.2 - ta * 0.05) + Math.sin((p.wag || 0) + i * 0.7) * 0.1; tp = at(tp, 4.0, a); tail.push(tp); }
  for (let i = 1; i < tail.length; i++) g.cap(tail[i - 1][0], tail[i - 1][1], tr, tail[i][0], tail[i][1], tr - 0.35, Cd), tr -= 0.35;
  legH(HF, Cdd); legF(FF, Cdd);
  // the body: a deep chest, ribs showing, a tucked waist, a narrow loin
  const neckB = [S[0] + 2.5, S[1] - 4.5], hd = p.head || 0, Hb = [S[0] + 8.5 + hd * 1.5, S[1] - 11 + hd * 9 - (p.lift || 0)];
  g.cap(S[0] - 1, S[1] + 1.5, 7.4, Hp[0] + 3, Hp[1] + 0.5, 5.0, C); g.ell(S[0] - 0.5, S[1] + 3.2 + (p.breath || 0) * 0.3, 6.6, 6.9, C); g.ell(Hp[0], Hp[1] + 0.2, 5.6, 6.0, C);
  g.ell(S[0] - 1.2, S[1] + 6.5 + (p.breath || 0) * 0.3, 4.4, 3.2, DOGR.belly);
  g.cap(S[0] - 2, S[1] - 3.6, 2.6, Hp[0] + 1, Hp[1] - 3.4, 2.4, DOGR.back);                                      // the darker saddle
  for (let i = 0; i < 5; i++) g.hair(S[0] - 5 + i * 1.6, S[1] + 0.5, S[0] - 6 + i * 1.6, S[1] + 6.5, C[1]);                    // ribs under the coat
  g.hair(S[0] + 3, S[1] + 9, Hp[0] + 6, Hp[1] + 3.2, Cd[0]);                                                                   // the tucked belly line
  // neck and head: a long hound skull, a long muzzle, folded ears
  g.cap(neckB[0], neckB[1] + 2, 4.6, Hb[0] - 1.5, Hb[1] + 1.5, 3.4, C);
  { const d = dirOf(neckB, Hb), n = [d[1], -d[0]], m = [neckB[0] + (Hb[0] - neckB[0]) * 0.55, neckB[1] + (Hb[1] - neckB[1]) * 0.55];        // the old collar, grown in
    if (p.collar !== false) { g.l2(m[0] - n[0] * 3.6, m[1] - n[1] * 3.6, m[0] + n[0] * 3.4, m[1] + n[1] * 3.4, DOGR.collar[1], true); g.hair(m[0] - n[0] * 3.4 + d[0], m[1] - n[1] * 3.4 + d[1], m[0] + n[0] * 3.2 + d[0], m[1] + n[1] * 3.2 + d[1], DOGR.collar[0]); g.ell(m[0] + n[0] * 3.3 + d[0] * 0.4, m[1] + n[1] * 3.3 + 0.8, 0.9, 0.9, R.iron);
      for (let i = 0; i < 6; i++) g.hair(m[0] - n[0] * (3 - i) - d[0] * 1.2, m[1] - n[1] * (3 - i) - d[1] * 1.2, m[0] - n[0] * (3 - i) + d[0] * 0.4, m[1] - n[1] * (3 - i) + d[1] * 0.4, C[i % 2 ? 3 : 1]); } }
  const jaw = p.jaw || 0, mA = 0.18 + hd * 0.5, tip = [Hb[0] + 9 * Math.cos(mA), Hb[1] + 9 * Math.sin(mA) + 1.2];
  g.ell(Hb[0], Hb[1], 4.4, 3.7, C);
  if (jaw > 0.05) { const ja = mA + jaw * 0.55, jt = [Hb[0] + 1 + 8 * Math.cos(ja), Hb[1] + 2.6 + 8 * Math.sin(ja)]; g.cap(Hb[0] + 1, Hb[1] + 2.4, 1.8, jt[0], jt[1], 1.0, DOGR.muzzle); g.cap(Hb[0] + 2, Hb[1] + 2.3, 1.2, jt[0] - 1.5, jt[1] - 0.8, 0.7, DOGR.tongue);
    for (let i = 1; i < 5; i++) { const q = i / 5; g.dot(Hb[0] + 2 + (jt[0] - Hb[0] - 2) * q, Hb[1] + 1.5 + (jt[1] - Hb[1] - 1.5) * q, DOGR.tooth[3]); } }
  g.cap(Hb[0] + 1.5, Hb[1] + 0.4, 2.9, tip[0], tip[1], 1.6, C); g.cap(Hb[0] + 3, Hb[1] + 1.8, 1.8, tip[0] - 0.5, tip[1] + 0.6, 1.1, DOGR.muzzle);
  if (jaw > 0.05) for (let i = 1; i < 5; i++) { const q = i / 5; g.dot(Hb[0] + 2.5 + (tip[0] - Hb[0] - 2.5) * q, Hb[1] + 2.4 + (tip[1] - Hb[1] - 1.8) * q, DOGR.tooth[3]); }
  g.ell(tip[0] + 0.3, tip[1] - 0.2, 1.1, 0.9, ['#0e0e10', '#141416', '#1d1d20', '#2c2c30', '#45454a']);                     // the nose
  g.dot(Hb[0] + 2.2, Hb[1] - 1, '#0c0c0e'); g.dot(Hb[0] + 2.7, Hb[1] - 1, DOGR.eye); g.hair(Hb[0] + 1.4, Hb[1] - 1.7, Hb[0] + 3, Hb[1] - 1.9, C[0]);     // the eye, under a heavy brow
  { const e = p.ear || 0, b0 = [Hb[0] - 1.6, Hb[1] - 3.2]; g.poly([[b0[0] - 1.6, b0[1] + 0.6], [b0[0] + 1.8, b0[1] - 0.2], [b0[0] - 2.6 - e * 0.5, b0[1] - 3.2 + e * 1.8]], Cd); g.hair(b0[0] - 1, b0[1], b0[0] - 2.2 - e * 0.5, b0[1] - 2.6 + e * 1.6, C[0]); }
  legH(HN, C); legF(FN, C);
  if (DOGW) { g.cap(FN.w[0], FN.w[1] - 1.2, 1.4, FN.paw[0], FN.paw[1], 1.5, WHITE); g.ell(FN.paw[0] + 0.6, FN.paw[1] + 0.3, 1.9, 1.1, WHITE); }      // the one white foot
  // the coat: matted, the ash in it; hackles up along the spine when it is stalking
  let q = 17; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) { const t = r(), x = Hp[0] - 4 + (S[0] + 4 - (Hp[0] - 4)) * t, y = Hp[1] - 4 + (S[1] - Hp[1]) * t + r() * 13; g.hair(x, y, x - 1.2 - r(), y + 1.4 + r(), r() < 0.5 ? C[1] : r() < 0.6 ? C[3] : '#9c9890'); }
  if (p.hackle) for (let i = 0; i < 16; i++) { const t = 0.35 + i / 15 * 0.65, x = Hp[0] + (S[0] - Hp[0]) * t + (i % 3) * 0.3, y = Hp[1] - 5.2 + (S[1] - 6.8 - (Hp[1] - 5.2)) * t, h = (0.6 + ((i * 7) % 5) / 6) * p.hackle * Math.sin(t * Math.PI); g.hair(x, y + 0.6, x - 0.7, y - h, i % 3 ? DOGR.back[1] : C[3], true); }
  for (const L of [FN, HN]) { g.ink(L.paw[0] + 1.8, L.paw[1] + 0.6, '#0e0e10'); g.ink(L.paw[0] + 1.2, L.paw[1] + 0.8, '#0e0e10'); }
  return g;
}
const DOGBASE = { aF: 0.05, bF: 0, aFf: -0.08, bFf: 0, aH: 0, bH: 0, aHf: 0.1, bHf: 0, crouch: 0, bob: 0, head: 0, lift: 0, jaw: 0, tail: 0, wag: 0, ear: 0, hackle: 0, breath: 0, dx: 0, pitch: 0 };
function dogStand(t, ready) { const b = Math.sin(t * Math.PI * 2); return { ...DOGBASE, breath: b, bob: b * 0.25, head: ready ? 0.45 + b * 0.03 : 0.05 + Math.max(0, Math.sin(t * Math.PI * 4)) * 0.05, tail: ready ? -0.15 : 0.05, wag: t * 6, ear: ready ? 1 : 0, hackle: ready ? 1 : 0, crouch: ready ? 2.2 : 0, aF: ready ? 0.12 : 0.05, aH: ready ? 0.18 : 0 }; }
function dogWalk(t) { const L = (ph) => { const a = (t + ph) * Math.PI * 2; return [0.48 * Math.sin(a), Math.max(0, Math.cos(a)) * 1.05]; }; const [aH, bH] = L(0), [aF, bF] = L(0.25), [aHf, bHf] = L(0.5), [aFf, bFf] = L(0.75);
  return { ...DOGBASE, aF, bF, aFf, bFf, aH, bH, aHf, bHf, bob: -Math.abs(Math.sin(t * Math.PI * 4)) * 0.6, head: 0.3 + Math.sin(t * Math.PI * 4) * 0.04, tail: -0.05, wag: t * 4, ear: 0.6, hackle: 0.5, crouch: 0.8 }; }
function dogAttack(t) { const r = dogStand(0, true);
  return between([r, { ...r, crouch: 4.5, aF: -0.25, aH: 0.5, bH: 0.3, head: 0.55, ear: 1.4 }, { ...r, dx: 6, crouch: -0.5, aF: 0.95, bF: 0.35, aFf: 0.75, aH: -0.7, aHf: -0.55, head: -0.15, lift: 1.5, jaw: 1, pitch: -0.15 },
    { ...r, dx: 8.5, crouch: 0.5, aF: 0.65, aFf: 0.5, aH: -0.45, aHf: -0.35, head: 0.15, jaw: 0.25 }, { ...r, dx: 7.5, head: 0.35, jaw: 0.25, aF: 0.4, aH: -0.2 }, r], t); }
function dogHurt(t) { const r = dogStand(0, true);
  return between([r, { ...r, dx: -3.5, crouch: 3.5, head: -0.45, lift: 2, jaw: 0.7, tail: -0.75, aH: 0.35, bH: 0.4, aF: -0.2, ear: 2 }, { ...r, dx: -2.5, crouch: 2.5, head: 0.15, tail: -0.5 }, { ...r, dx: -0.8 }, r], t); }
function dogFall(t) { const r = dogStand(0, true), down = { ...r, crouch: 0, aF: 1.35, bF: 0.1, aFf: 1.2, bFf: 0.2, aH: 1.15, bH: 0.1, aHf: 1.0, bHf: 0.2, head: 0.85, jaw: 0.15, tail: 0.6, hackle: 0, ear: 0, breath: 0 };
  return between([r, { ...r, dx: -2, head: -0.5, lift: 2, jaw: 0.8, tail: -0.6, ear: 2 }, { ...r, crouch: 7, aF: 0.5, bF: 1.3, aFf: 0.45, bFf: 1.2, aH: 0.7, bH: 1.1, aHf: 0.6, bHf: 1.0, head: 0.6, jaw: 0.3, tail: -0.3 }, { ...down, aF: 1.0, aH: 0.9 }, down, down], t); }


// The goblin (lore/bestiary.md): a beast, 1.20 to 1.40 m, narrow-built, long in the fingers and forearm, with large
// mobile ears that fold when damaged and stay folded; skin grey to grey-green that takes ash so well a still one is
// hard to see; large eyes that shine back torchlight. Frail, quick, carries what it took from the dead: a knife, a
// rag of stolen cloth. Drawn in the game's own hand on the people's rig, hunched, the knife held low.
const GOB = { skin: ramp('#6d7264', 0.04), skinD: ramp('#5a5f53'), rag: ramp('#3f3a33'), eye: '#e8dc9a', ash: '#9b9a93' };
function goblinFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), B = BODY.goblin, J = joints(B, p, W, H), S = GOB.skin, Sd = darker(GOB.skin);
  const up = dirOf(J.pel, J.chest), n = [up[1], -up[0]];
  // far arm and leg, darker
  const leg = (L, r) => { g.cap(L.h[0], L.h[1], B.rThigh[0], L.k[0], L.k[1], B.rThigh[1], r); g.cap(L.k[0], L.k[1], B.rShin[0], L.a[0], L.a[1], B.rShin[1], r); g.cap(L.a[0], L.a[1] + 0.4, 1.2, L.toe[0] + 1.6, L.toe[1] + 0.6, 0.75, r);      // bare: a knobbed knee, a thin shin, a long foot
    g.dot(L.k[0] + 0.8, L.k[1], r[4]); for (let i = 0; i < 3; i++) g.dot(L.toe[0] + 2.5, L.toe[1] + 0.2 + i * 0.5 - 0.5, '#2a2622'); };
  drawArm(g, B, J.aF, Sd, true, Sd); leg(J.F, Sd); leg(J.N, S);
  // the body: a narrow chest over a pinched belly, the spine showing along the back
  g.cap(J.pel[0], J.pel[1], B.rT[1], J.chest[0], J.chest[1] + 1.2, B.rT[0], S);
  for (let i = 0; i < 6; i++) { const q = [J.pel[0] + up[0] * i * 2.2 - n[0] * (B.rT[0] - 0.4), J.pel[1] + up[1] * i * 2.2 - n[1] * (B.rT[0] - 0.4)]; g.dot(q[0], q[1], S[4]); g.dot(q[0] + 0.5, q[1] + 0.5, S[0]); }    // the knuckles of the spine
  for (let i = 0; i < 4; i++) g.hair(J.chest[0] + n[0] * 0.5 + up[0] * (-1 - i * 1.6), J.chest[1] + 2 - up[1] * (i * 1.6), J.chest[0] + n[0] * 2.6 + up[0] * (-1.5 - i * 1.6), J.chest[1] + 3.2 - up[1] * (i * 1.6), S[1]);    // ribs
  // the rag: stolen cloth knotted over one shoulder and round the hips, the hem torn
  { const c = J.chest, a = J.pel; g.poly([[c[0] - 3.4, c[1] - 0.5], [c[0] + 2.6, c[1] + 0.4], [a[0] + 3.4, a[1] + 1.5], [a[0] + 2.6, a[1] + 5.5], [a[0] - 1, a[1] + 4.2], [a[0] - 3.6, a[1] + 6], [a[0] - 3.8, a[1] + 1]], GOB.rag, true);
    for (let i = 0; i < 7; i++) g.ink(a[0] - 3.4 + i * 1.1, a[1] + 4.6 + (i % 2) * 1.1, GOB.rag[i % 2 ? 0 : 3]); g.hair(c[0] - 3, c[1], a[0] + 2.8, a[1] + 1, GOB.rag[3]); g.hair(c[0] + 2, c[1] + 0.5, a[0] - 2, a[1] + 3, GOB.rag[0]); }
  // the head: a high round skull over a small pointed face; large eyes that catch the light; the ears long and mobile
  const [hx, hy] = J.hd, [rx, ry] = B.head, D = '#141416';
  g.cap(J.neck[0], J.neck[1] + 1, 1.3, hx - 0.6, hy + 1.6, 1.4, Sd);
  g.poly([[hx - 2.2, hy - 2.4], [hx - 0.8, hy - 1.6], [hx - 4.2, hy + 2.2], [hx - 5.2, hy + 1.2]], Sd, true); g.hair(hx - 2, hy - 1.8, hx - 4.4, hy + 1.4, Sd[0]);      // the far ear, torn once and folded down, and it stays folded
  g.ell(hx, hy - 0.2, rx, ry - 0.4, S); g.ell(hx + 1.4, hy + 1.6, 2.6, 2.0, S);                                                                            // a high round skull over a short, wide face
  { const ex = hx + 1.9, ey = hy - 0.5; g.ell(ex, ey, 1.4, 1.2, ['#141416', '#1c1c1f', '#26241f', '#3a362b', '#4a4535']); g.dot(ex + 0.5, ey - 0.4, GOB.eye); g.dot(ex - 0.1, ey + 0.1, '#9a8f58'); g.hair(ex - 1.6, ey - 1.7, ex + 1.5, ey - 1.5, S[0]); }      // the eye, large, shining back
  g.dot(hx + rx + 0.4, hy + 0.9, S[4]); g.dot(hx + rx + 0.4, hy + 1.4, D); g.hair(hx + 0.8, hy + 2.9, hx + rx + 0.2, hy + 2.6, D); g.dot(hx + rx - 0.4, hy + 3.1, R.tooth[3]); g.dot(hx + 2, hy + 3.2, R.tooth[2]);    // a pinched nose, a wide thin mouth, two teeth
  { const ea = (p.ear || 0) * 0.6; g.poly([[hx - 0.6, hy - 3.4], [hx - 0.1, hy + 0.4], [hx - 3.4, hy + 0.6 + ea * 0.6], [hx - 6.8 - ea, hy - 2.4 + ea * 2.4], [hx - 7.6 - ea, hy - 4.2 + ea * 2.4], [hx - 4.4, hy - 4.2 + ea]], S, true);       // the near ear, large and swept back; flat when it darts
    g.hair(hx - 0.8, hy - 3, hx - 7.2 - ea, hy - 4 + ea * 2.4, S[4]); g.hair(hx - 1.4, hy - 1.2, hx - 6 - ea, hy - 2.8 + ea * 2.2, '#7d5650'); g.hair(hx - 1.6, hy - 0.4, hx - 5 - ea, hy - 1.6 + ea * 2, '#6a4a45'); g.dot(hx - 5.6 - ea, hy - 2.2 + ea * 2, S[0]); }
  for (let i = 0; i < 5; i++) g.ink(hx - rx + 0.8 + i * 1.3, hy - ry + 1 + (i % 2), S[4]);
  // the near arm: long, thin, the knife held low and forward
  const hnd = J.aN.hnd, wa = (p.wAng === undefined ? 1.75 : p.wAng) - (J.rot || 0);
  { const t = at(hnd, 8.5, wa), b = at(hnd, 1.8, wa), nn = [Math.cos(wa), -Math.sin(wa)]; g.cap(at(hnd, -2, wa)[0], at(hnd, -2, wa)[1], 0.75, b[0], b[1], 0.75, R.tooth); g.poly([[b[0] - nn[0] * 0.9, b[1] - nn[1] * 0.9], [b[0] + nn[0] * 1.1, b[1] + nn[1] * 1.1], [t[0], t[1]]], R.steel, true); g.hair(b[0], b[1], t[0], t[1], R.steel[4]); }   // a stolen knife on a bone grip
  drawArm(g, B, J.aN, S, false, S);
  { const A = J.aN, d = dirOf(A.e, A.hnd); for (let i = 0; i < 3; i++) g.hair(A.hnd[0] + d[0] * 1, A.hnd[1] + d[1] * 1 + i * 0.6 - 0.6, A.hnd[0] + d[0] * 3.4, A.hnd[1] + d[1] * 3.4 + i * 0.7 - 0.4, S[i % 2 ? 1 : 3]); }   // the long fingers
  // ash in the skin: a still one is hard to see
  for (let i = 0; i < 40; i++) { const a = (i * 7919 % 97) / 97, b2 = (i * 104729 % 89) / 89, q = [J.pel[0] + (J.chest[0] - J.pel[0]) * b2 + n[0] * (a - 0.5) * 5, J.pel[1] + (J.chest[1] - J.pel[1]) * b2 + (a - 0.5) * 3]; g.ink(q[0], q[1], GOB.ash); }
  for (let i = 0; i < 10; i++) g.ink(hx - rx + 1 + (i * 37 % 7), hy - ry + 1 + (i * 13 % 6), GOB.ash);
  return g;
}
const GOBK = (r) => ({ ...r, crouch: 2.5 });

// The Blind Quarry-Troll (lore/bestiary.md): 2.60 m hunched, 1.60 m across the shoulders, 900 to 1,200 kg. Huge forearms
// and fists, short thick legs, a skull with no eyes worth the name (two shallow pits under a heavy brow), wide folded
// ear-flaps along the side of the head built to catch sound. Grey hide crusted with stone dust and lime it never sheds,
// so a resting one looks like an outcrop; soft pale skin under the crust where it cracks. Drawn in the game's own hand
// on a frame of its own (3 cm a coarse unit, as the people): it goes on its knuckles, and it pounds with both fists.
const TRL = { crust: ramp('#706e68', 0.0), hide: ramp('#5a5853'), deep: ramp('#45433f'), pale: ramp('#b9ada0', 0.05), lime: '#d8d6cc', dust: '#a9a69c', pit: '#1a1918' };
function trollFig(p) {
  const W = 128, H = 104, g = new Fine(W, H), gy = H - 5, cx = 60 + (p.dx || 0), cr = p.crouch || 0, bob = p.bob || 0;
  const lean = p.lean, hipY0 = gy - 26 + cr + bob, Hp0 = [cx - 14, hipY0];
  const legs = (Hp, a, b) => { const k = at(Hp, 13.5, a), an = at(k, 12.5, a - b), toe = [an[0] + 4.5, an[1] + 0.5]; return { Hp, k, an, toe }; };
  const arm = (S, a, b) => { const e = at(S, 19, a), w = at(e, 19, a - b), f = at(w, 4, a - b); return { S, e, w, f }; };
  const build = (Hp) => { const Sh = at(Hp, 36, Math.PI - lean), Nk = at(Sh, 9, Math.PI - lean - 1.25 + (p.head || 0) * 0.8); return { Hp, Sh, Nk }; };
  let B = build(Hp0), LN = legs(B.Hp, p.hN, p.kN), LF = legs(B.Hp, p.hF, p.kF), AN = arm(B.Sh, p.sN, p.eN), AF = arm(B.Sh, p.sF, p.eF);
  // the lowest foot or knuckle stands on the ground; when it rears for the pound, only the feet do
  const low = Math.max(LN.toe[1], LF.toe[1], ...(p.rear ? [] : [AN.f[1] + 3.6, AF.f[1] + 3.6])), drop = (gy - 1) - low;
  B = build([Hp0[0], Hp0[1] + drop]); LN = legs(B.Hp, p.hN, p.kN); LF = legs(B.Hp, p.hF, p.kF); AN = arm(B.Sh, p.sN, p.eN); AF = arm(B.Sh, p.sF, p.eF);
  const C = TRL.crust, Cd = darker(TRL.hide), Cdd = darker(TRL.deep);
  const legDraw = (L, r) => { g.cap(L.Hp[0], L.Hp[1], 7.5, L.k[0], L.k[1], 6.2, r); g.cap(L.k[0], L.k[1], 5.8, L.an[0], L.an[1], 4.6, r); g.ell(L.toe[0] - 1.2, L.toe[1] - 1.2, 6.2, 3.0, r); for (let i = 0; i < 3; i++) g.ink(L.toe[0] + 3.6, L.toe[1] - 2.4 + i * 1.2, TRL.pit); };
  const armDraw = (A, r, far) => { g.cap(A.S[0], A.S[1], 9.5, A.e[0], A.e[1], 7.8, r); g.cap(A.e[0], A.e[1], 8.6, A.w[0], A.w[1], 7.2, r);      // the forearm thicker than a man's waist
    g.ell(A.f[0], A.f[1], 6.6, 5.6, r);                                                                                                  // the fist, a boulder
    if (!far) { const d = dirOf(A.e, A.w); for (let i = 0; i < 4; i++) g.hair(A.f[0] - 4 + i * 2.4 + d[0] * 2, A.f[1] - 3 + d[1] * 2, A.f[0] - 3 + i * 2.4 + d[0] * 4.6, A.f[1] - 1.4 + d[1] * 4.6, r[0]); } };      // the knuckles
  armDraw(AF, Cdd, true); legDraw(LF, Cdd);
  // the body: a great hunched back, the shoulders a ridge, the belly slung low
  g.cap(B.Hp[0], B.Hp[1], 10.5, B.Sh[0], B.Sh[1], 15, C);
  g.ell(B.Sh[0] - 3 + Math.cos(lean) * 2, B.Sh[1] + 2 + (p.breath || 0) * 0.4, 15.5, 13, C);
  g.ell(B.Hp[0] + 4, B.Hp[1] + 4 + (p.breath || 0) * 0.3, 11, 8.5, TRL.hide);
  // the head: low on the front of the chest, a heavy brow over two shallow pits, the ear-flaps folded down its side
  const hd = p.head || 0, Hc = [B.Nk[0] + 3.5, B.Nk[1] + 3.5 - hd * 3], ear = p.ear || 0;
  g.cap(B.Sh[0] + 3, B.Sh[1] + 1, 9, Hc[0] - 1, Hc[1], 6.5, C);
  g.ell(Hc[0], Hc[1], 8.4, 7.2, C);
  g.cap(Hc[0] + 1.5, Hc[1] + 2.8, 4.2, Hc[0] + 7.2, Hc[1] + 4.4 + (p.jaw || 0) * 2, 3.4, TRL.hide);                                     // a broad jaw
  g.cap(Hc[0] - 2, Hc[1] - 4.2, 2.6, Hc[0] + 7.6, Hc[1] - 2.6, 2.3, TRL.crust);                                                        // the brow, a shelf of bone
  for (const ex of [Hc[0] + 5.6, Hc[0] + 2.4]) { g.ell(ex, Hc[1] - 0.2, 1.6, 1.1, [TRL.pit, TRL.pit, '#2a2826', '#3a3834', '#4a4842']); }      // the two shallow pits where eyes would be
  g.hair(Hc[0] + 3.2, Hc[1] + 5.2 + (p.jaw || 0) * 1.2, Hc[0] + 8.2, Hc[1] + 5.6 + (p.jaw || 0) * 2, TRL.pit);                         // the mouth's line
  if ((p.jaw || 0) > 0.3) for (let i = 0; i < 4; i++) g.dot(Hc[0] + 4 + i * 1.1, Hc[1] + 5.4 + (p.jaw || 0) * 1.4, R.tooth[2]);
  { const e0 = [Hc[0] - 3.8, Hc[1] - 2.5]; g.poly([[e0[0] + 1, e0[1] - 1.5 - ear * 2.5], [e0[0] - 5 - ear * 3, e0[1] - 1 - ear * 4], [e0[0] - 7 - ear * 2.5, e0[1] + 4 - ear * 2], [e0[0] - 2, e0[1] + 7.5], [e0[0] + 2.5, e0[1] + 5]], TRL.hide, true);      // the near ear-flap, wide and folded; it opens when it listens
    for (let i = 0; i < 3; i++) g.hair(e0[0] - 0.5 - i * 0.4, e0[1] - 0.5 + i * 2, e0[0] - 5.5 - ear * 2.6 - i * 0.3, e0[1] + 1 - ear * 3 + i * 2.2, TRL.deep[i % 2 ? 0 : 1]); }
  legDraw(LN, C); armDraw(AN, C, false);
  // the crust: stone dust and lime it never sheds, plates of it on the back and the forearms; pale soft skin where it has cracked
  let q = 23; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const t = r(), x = B.Hp[0] - 6 + (B.Sh[0] + 6 - (B.Hp[0] - 6)) * t, y = B.Hp[1] - 9 + (B.Sh[1] - 12 - (B.Hp[1] - 9)) * t + r() * 7; const w = 1 + r() * 2.6; g.hair(x, y, x + w, y - 0.4 + r() * 0.8, r() < 0.35 ? TRL.lime : r() < 0.6 ? C[4] : TRL.dust); if (r() < 0.25) g.ink(x + 0.5, y + 0.8, C[0]); }
  for (let i = 0; i < 9; i++) { const t = 0.1 + r() * 0.85, x = B.Hp[0] + (B.Sh[0] - B.Hp[0]) * t + (r() - 0.5) * 12, y = B.Hp[1] + (B.Sh[1] - B.Hp[1]) * t - 2 - r() * 11, w = 1.8 + r() * 4.2; g.ell(x, y, w, w * (0.35 + r() * 0.3), TRL.hide); g.hair(x - w + 0.5, y - w * 0.4, x + w - 0.5, y - w * 0.45, C[4]); g.hair(x - w + 1, y + w * 0.3, x + w - 1, y + w * 0.35, TRL.deep[1]); }      // plates of crust, so a resting one reads as an outcrop
  for (const A of [AN]) for (let i = 0; i < 22; i++) { const t = r(), x = A.e[0] + (A.w[0] - A.e[0]) * t + (r() - 0.5) * 6, y = A.e[1] + (A.w[1] - A.e[1]) * t + (r() - 0.5) * 6; g.ink(x, y, r() < 0.5 ? TRL.lime : TRL.dust); }
  for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.17, x = B.Hp[0] + (B.Sh[0] - B.Hp[0]) * t + 2, y = B.Hp[1] + (B.Sh[1] - B.Hp[1]) * t + 6 + (i % 2) * 2; g.hair(x, y, x + 2.4, y + 0.6, TRL.pale[3]); g.hair(x, y + 0.5, x + 2.2, y + 1.1, TRL.pale[2]); }      // cracks in the crust, the soft pale skin under
  for (let i = 0; i < 18; i++) g.ink(Hc[0] - 6 + r() * 12, Hc[1] - 6 + r() * 9, r() < 0.5 ? TRL.dust : TRL.lime);
  if (p.dust) for (let i = 0; i < 40; i++) { const a = r() * Math.PI, d = 3 + r() * 12 * p.dust; g.dot(AN.f[0] + Math.cos(a) * d, gy - 1 - Math.sin(a) * d * 0.45, r() < 0.5 ? TRL.dust : TRL.lime); }      // stone dust thrown up where the fists come down
  return g;
}
const TRB = { lean: 1.05, crouch: 0, bob: 0, dx: 0, hN: 0.25, kN: 0.55, hF: -0.1, kF: 0.4, sN: 0.12, eN: -0.42, sF: -0.05, eF: -0.35, head: 0, ear: 0, jaw: 0, breath: 0, rear: 0, dust: 0 };
function trollStand(t, ready) { const b = Math.sin(t * Math.PI * 2); return { ...TRB, breath: b, bob: b * 0.3, head: ready ? 0.45 + Math.sin(t * Math.PI * 2) * 0.12 : 0, ear: ready ? 1 : 0.15 * Math.max(0, b), lean: ready ? 0.92 : 1.05 }; }      // still, it is an outcrop; listening, the head comes up and the flaps open
function trollWalk(t) { const a = t * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return { ...TRB, hN: 0.25 + s * 0.42, kN: 0.45 + Math.max(0, c) * 0.55, hF: 0.0 - s * 0.42, kF: 0.45 + Math.max(0, -c) * 0.55, sN: 0.12 - s * 0.36, eN: -0.42 + Math.max(0, -c) * 0.3, sF: -0.02 + s * 0.36, eF: -0.35 + Math.max(0, c) * 0.3, bob: -Math.abs(Math.sin(a * 2)) * 1.2, lean: 1.0 + Math.sin(a * 2) * 0.04, head: 0.25, ear: 0.6 }; }      // a lumber on its knuckles, the far fist and near foot together
function trollAttack(t) { const r = trollStand(0, true), up = { ...r, rear: 1, lean: 0.5, sN: 2.45, eN: 0.75, sF: 2.35, eF: 0.7, head: 0.35, hN: 0.05, kN: 0.15, hF: -0.2, kF: 0.15, ear: 1.4, jaw: 0.4 };
  return between([r, { ...r, lean: 0.75, sN: 1.8, eN: 0.6, sF: 1.7, eF: 0.55, head: 0.5, ear: 1.3 }, up, { ...up, sN: 2.65, sF: 2.55, eN: 0.9, eF: 0.85, lean: 0.42 }, { ...r, dx: 3, lean: 1.2, sN: 0.95, eN: -0.05, sF: 0.85, eF: -0.05, crouch: 2.5, head: -0.1, dust: 1, jaw: 0.6 }, { ...r, dx: 3, lean: 1.15, sN: 0.8, sF: 0.7, crouch: 2, dust: 0.6 }, r], t); }      // it rears and brings both fists down on the spot
function trollHurt(t) { const r = trollStand(0, true);
  return between([r, { ...r, dx: -2.5, lean: 0.7, head: 0.8, jaw: 0.9, sN: 1.3, eN: 0.6, sF: 0.1, ear: 1.6 }, { ...r, dx: -1.5, lean: 1.15, head: -0.3, sN: 0.2, sF: 1.0, ear: 0.6 }, { ...r, dx: -0.5, sN: 0.9, sF: 0.2 }, r], t); }      // struck, it thrashes round itself
function trollFall(t) { const r = trollStand(0, true), down = { ...r, lean: 1.52, crouch: 9, hN: 1.1, kN: 1.3, hF: 0.9, kF: 1.4, sN: 1.45, eN: -0.1, sF: 1.3, eF: -0.1, head: -0.4, ear: 0, breath: 0, jaw: 0.3 };
  return between([r, { ...r, dx: -2, lean: 0.65, head: 0.9, jaw: 1, ear: 1.5, sN: 1.6, sF: 1.2 }, { ...r, lean: 1.2, crouch: 4, hN: 0.6, kN: 1.1, hF: 0.5, kF: 1.2, sN: 0.7, sF: 0.6, head: 0.1 }, { ...down, crouch: 6, lean: 1.4 }, down, down], t); }      // it goes down onto its fists, then onto its face, and does not move

// The Roofed Mile animal, the gallery-crawler (lore/bestiary.md: unidentified, witnessed once). About 2.0 to 2.4 m
// long and 0.9 to 1.1 m at the shoulder; pale and nearly hairless; forelegs too heavy for the rest of it, thick through
// the joints; hindquarters crouched low; a head that turns toward you without the body turning; clicking claws; a wet
// nose. Drawn in the game's own hand from those words alone: a long low pale thing, all its weight in the front.
const CRW = { skin: ramp('#a3907f', 0.03), skinD: ramp('#7f6e62'), joint: ramp('#957f70'), claw: ramp('#2c2724'), gum: ramp('#7a4a48'), nose: ['#0c0b0c', '#161416', '#262226', '#4a4448', '#d8d4dc'], hair: '#6e665e', vein: '#8e7f86' };
function crawlerFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), gy = H - 5, cx = 46 + (p.dx || 0), cr = p.crouch || 0, bob = p.bob || 0;
  const S0 = [cx + 10, gy - 30 + cr + bob - (p.rear || 0) * 18], Hp0 = [cx - 20, gy - 13 + cr * 0.5 + bob];
  const fore = (S, a, b) => { const e = at(S, 15, a), w = at(e, 27, a - b), paw = at(w, 4, a - b + 1.35); return { S, e, w, paw }; };      // the upper arm rises, so the elbow stands above the back; the forearm, long and heavy, comes down to the ground
  const hind = (Hp, a, b) => { const k = at(Hp, 7, a + 1.2 + b * 0.3), h = at(k, 7, a - 0.9 - b * 0.5), paw = [h[0] + 3, h[1] + 0.8]; return { Hp, k, h, paw }; };      // folded low under it
  let FN = fore(S0, p.aF, p.bF), FF = fore(S0, p.aFf, p.bFf), HN = hind(Hp0, p.aH, p.bH), HF = hind(Hp0, p.aHf, p.bHf);
  const low = Math.max(HN.paw[1], HF.paw[1], ...(p.rear ? [] : [FN.paw[1], FF.paw[1]])), drop = (gy - 1) - low;
  const sh = (q) => [q[0], q[1] + drop], S = sh(S0), Hp = sh(Hp0); FN = fore(S, p.aF, p.bF); FF = fore(S, p.aFf, p.bFf); HN = hind(Hp, p.aH, p.bH); HF = hind(Hp, p.aHf, p.bHf);
  const C = CRW.skin, Cd = darker(CRW.skinD), Cdd = darker(darker(CRW.skinD));
  const legF = (L, r, near) => { g.cap(L.S[0], L.S[1] + 3, 5.8, L.e[0], L.e[1], 4.4, r); g.ell(L.e[0], L.e[1], 5.0, 4.6, near ? CRW.joint : r);      // the shoulder and a swollen elbow
    g.cap(L.e[0], L.e[1], 4.6, L.w[0], L.w[1], 3.6, r); g.ell(L.w[0], L.w[1], 3.9, 3.4, near ? CRW.joint : r); g.ell(L.paw[0], L.paw[1] - 0.6, 3.8, 1.9, r);      // the wrist as thick as the forearm; a broad flat foot
    for (let i = 0; i < 4; i++) { const cx0 = L.paw[0] + 1.4 + i * 0.9, cy0 = L.paw[1] - 1 + i * 0.25; g.cap(cx0, cy0, 0.55, cx0 + 2.6, cy0 + 1.1 - (p.claw || 0) * 0.8, 0.25, CRW.claw); } };      // the claws, long and dark; they click on stone
  const legH = (L, r) => { g.cap(L.Hp[0], L.Hp[1], 5.8, L.k[0], L.k[1], 3.0, r); g.cap(L.k[0], L.k[1], 2.4, L.h[0], L.h[1], 1.8, r); g.ell(L.paw[0] - 0.8, L.paw[1] - 0.6, 2.6, 1.3, r); for (let i = 0; i < 3; i++) g.ink(L.paw[0] + 1.4, L.paw[1] - 1.2 + i * 0.5, CRW.claw[1]); };
  legH(HF, Cdd); legF(FF, Cdd, false);
  // the body: deep and heavy over the shoulders, falling away to narrow low haunches; the spine showing; a short bare tail
  g.cap(Hp[0] + 1, Hp[1] - 1, 6.0, S[0] - 2, S[1] + 1, 10.5, C); g.ell(S[0] - 2.5, S[1] + 3 + (p.breath || 0) * 0.4, 10.5, 10, C); g.ell(Hp[0] + 1, Hp[1], 6.2, 6.0, C);
  g.cap(Hp[0] - 5, Hp[1] - 1, 1.6, Hp[0] - 11, Hp[1] + 3 + (p.tail || 0) * 2, 0.7, Cd);
  for (let i = 0; i < 8; i++) { const t = i / 7, x = Hp[0] + 1 + (S[0] - 4 - Hp[0] - 1) * t, y = Hp[1] - 5.6 + (S[1] - 9.6 - (Hp[1] - 5.6)) * t; g.dot(x, y, C[4]); g.dot(x + 0.5, y + 0.6, C[1]); }      // the knuckles of the spine under the bare hide
  for (let i = 0; i < 5; i++) g.hair(S[0] - 9 + i * 2.2, S[1] + 2, S[0] - 9.6 + i * 2.2, S[1] + 9, C[1]);      // ribs
  for (let i = 0; i < 6; i++) g.hair(S[0] - 6 + i * 3, S[1] - 6 + (i % 2), S[0] - 4.2 + i * 3, S[1] - 2 + (i % 3), CRW.vein);      // veins showing through pale skin
  legH(HN, C); legF(FN, C, true);
  // the head: it turns toward what it hears without the body turning; a broad flat skull, a blunt muzzle, a wet nose
  const lk = p.look || 0, neck = [S[0] + 6, S[1] + 2], Hc = [S[0] + 17 + (p.reach || 0) * 3 - lk * 2, S[1] + 7 + (p.head || 0) * 6 - (p.rear || 0) * 2];      // low, slung out ahead of the forelegs
  g.cap(neck[0] - 2, neck[1] + 1, 7, Hc[0] - 1, Hc[1], 5, C);
  g.ell(Hc[0], Hc[1], 6.8 - lk * 0.8, 3.5, C); g.cap(Hc[0] - 4, Hc[1] - 2.6, 1.6, Hc[0] + 4, Hc[1] - 3.2, 1.2, CRW.skinD);      // a long flat skull, a ridge over it
  const jaw = p.jaw || 0, mx = Hc[0] + 9 - lk * 3, my = Hc[1] + 1.6;
  g.cap(Hc[0] + 1, Hc[1] + 0.5, 3.2, mx, my, 2.0 + lk * 0.4, C);
  if (jaw > 0.05) { g.cap(Hc[0] + 1, Hc[1] + 3, 2.4, mx - 0.6, my + 2.4 + jaw * 3, 1.6, CRW.skinD); g.cap(Hc[0] + 2, Hc[1] + 2.6, 1.6, mx - 1.2, my + 1.6 + jaw * 2, 1.0, CRW.gum); for (let i = 0; i < 4; i++) g.dot(Hc[0] + 2.4 + i * 1.1 * (1 - lk * 0.4), my + 1.0 + jaw * (0.6 + i * 0.35), R.tooth[3]); }
  g.ell(mx + 0.8, my - 0.4, 1.4, 1.2, CRW.nose); g.dot(mx + 1.2, my - 1.0, '#f2f0f6');      // the wet nose, a point of light on it
  for (const ex of lk > 0.5 ? [Hc[0] + 2.6, Hc[0] + 0.4] : [Hc[0] + 3.0]) { g.ell(ex, Hc[1] - 1.2, 0.8, 0.6, ['#0d0c0c', '#141313', '#201e1d', '#3a3532', '#55504a']); g.dot(ex + 0.4, Hc[1] - 1.9, '#c9c0a8'); }      // small eyes; turned toward you, both show
  g.hair(Hc[0] - 3, Hc[1] - 3.6, Hc[0] + 3.4, Hc[1] - 3.2, C[1]);
  // a few coarse hairs, and nothing else: it is nearly hairless
  let q = 29; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 24; i++) { const t = r(), x = Hp[0] + (S[0] - Hp[0]) * t, y = Hp[1] - 4 + (S[1] - 6 - Hp[1] + 4) * t + r() * 9; g.hair(x, y, x - 0.6, y - 1.4, CRW.hair); }
  if (p.lime) for (let i = 0; i < 30; i++) g.dot(Hc[0] - 4 + r() * 12, Hc[1] - 5 + r() * 9, r() < 0.6 ? '#ecebe6' : '#d6d4cc');      // lime on its face
  return g;
}
const CRB = { aF: 2.6, bF: 2.65, aFf: 2.45, bFf: 2.5, aH: 0, bH: 0, aHf: 0.15, bHf: 0, crouch: 0, bob: 0, dx: 0, head: 0, look: 0, jaw: 0, reach: 0, rear: 0, claw: 0, tail: 0, breath: 0, lime: 0 };
function crawlerStand(t, ready) { const b = Math.sin(t * Math.PI * 2), turn = Math.max(0, Math.sin(t * Math.PI * 2 + 0.6)); return { ...CRB, breath: b, bob: b * 0.3, crouch: ready ? 3.5 : 1.5, look: ready ? 1 : turn > 0.7 ? 1 : 0, head: ready ? 0.3 : 0.1, claw: ready ? Math.max(0, Math.sin(t * Math.PI * 8)) : 0, jaw: ready ? 0.15 : 0 }; }      // still, the head comes round to you and the body does not
function crawlerWalk(t) { const L = (ph) => { const a = (t + ph) * Math.PI * 2; return [0.42 * Math.sin(a), Math.max(0, Math.cos(a)) * 0.9]; }; const [aH, bH] = L(0), [aF, bF] = L(0.5), [aHf, bHf] = L(0.5), [aFf, bFf] = L(0);
  return { ...CRB, aF: 2.6 + aF * 0.6, bF: 2.65 + aF * 0.4 - bF * 0.5, aFf: 2.45 + aFf * 0.6, bFf: 2.5 + aFf * 0.4 - bFf * 0.5, aH, bH, aHf, bHf, bob: -Math.abs(Math.sin(t * Math.PI * 2)) * 0.8, crouch: 3, look: 1, head: 0.25, claw: Math.max(0, Math.sin(t * Math.PI * 4)) }; }      // a slow sidelong walk, low, the head on you all the way
function crawlerAttack(t) { const r = crawlerStand(0, true);
  return between([r, { ...r, crouch: 6, aF: 2.0, bF: 2.6, aH: 0.3, bH: 0.3, look: 0, head: 0.4 }, { ...r, dx: 5, rear: 0.8, aF: 2.95, bF: 1.9, aFf: 2.8, bFf: 1.8, reach: 1, jaw: 1, look: 0, claw: 1, head: -0.2 }, { ...r, dx: 8, rear: 0.2, aF: 2.3, bF: 2.0, aFf: 2.1, bFf: 2.0, reach: 1.2, jaw: 0.6, look: 0, head: 0.3 }, { ...r, dx: 6, crouch: 4, aF: 2.2, bF: 2.3, jaw: 0.3, look: 0.5 }, r], t); }      // it rears a little, brings the heavy forelegs down, and bites
function crawlerHurt(t) { const r = crawlerStand(0, true);
  return between([r, { ...r, dx: -4, crouch: 5, head: -0.5, jaw: 0.9, look: 0, aF: 2.6, bF: 2.9, tail: 1 }, { ...r, dx: -2.5, crouch: 4, head: 0.2, look: 1 }, { ...r, dx: -1 }, r], t); }
function crawlerFall(t) { const r = crawlerStand(0, true), down = { ...r, crouch: 10, aF: 2.9, bF: 4.2, aFf: 2.7, bFf: 4.0, aH: 1.2, aHf: 1.0, head: 0.9, jaw: 0.25, look: 0, breath: 0, claw: 0, tail: 0.5 };
  return between([r, { ...r, dx: -3, head: -0.6, jaw: 1, look: 0, rear: 0.3 }, { ...r, crouch: 8, aF: 2.4, bF: 3.2, aH: 0.7, bH: 1.0, head: 0.5, jaw: 0.4, look: 0 }, { ...down, crouch: 10 }, down, down], t); }


// ---- the peat-boar (lore/bestiary.md, Peat-boar): pigs turned out of the farmsteads in the first winter, wild and
// heavy in the reedbeds. 0.80-0.95 m at the shoulder; long-snouted and bristle-backed; tusks to 15 cm on an old boar;
// the hide caked in peat that works like armour. Drawn as an old boar: the peat dried on the flanks in cracked
// plates, wet and black on the legs and belly. Facing +x. Measures in 3 cm units: shoulder 28, body about 46 long.
const BOAR = { hide: ramp('#3d3129', 0.04), hideD: ramp('#2c241f'), peat: ramp('#4a3f34', 0.02), peatWet: ramp('#1f1a17'), snout: ramp('#4f4039', 0.05), bristle: '#15110e', bristleL: '#6d6152', tusk: ramp('#d8ceb6', 0.04), hoof: ramp('#1b1816'), eye: ['#0b0a09', '#120f0d', '#1d1915', '#3b322a', '#8a7c68'], crack: '#18130f', ash: '#8f887c' };
const BOB = { aF: 0, bF: 0, aFf: 0, bFf: 0, aH: 0, bH: 0, aHf: 0, bHf: 0, bob: 0, dx: 0, head: 0, root: 0, jaw: 0, ear: 0, tail: 0, crouch: 0, rear: 0, breath: 0, down: 0, lean: 0 };
function boarFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), gy = H - 5, cx = 44 + (p.dx || 0), cr = p.crouch || 0, bob = p.bob || 0, dn = p.down || 0;
  const S0 = [cx + 13, gy - 22 + cr + bob - (p.rear || 0) * 6 + dn * 9], Hp0 = [cx - 15, gy - 21 + cr * 0.6 + bob + dn * 10];
  const leg = (top, a, b, len1, len2, r1, r2) => { const k = at(top, len1, a + b * 0.5), f = at(k, len2, a - b * 0.9), hoof = [f[0] + 0.8, f[1] + 0.6]; return { top, k, f, hoof, r1, r2 }; };
  const legs = (S, Hp) => ({ FN: leg([S[0], S[1] + 6], p.aF, p.bF, 8, 9, 3.6, 2.0), FF: leg([S[0] - 2, S[1] + 6], p.aFf, p.bFf, 8, 9, 3.4, 1.9), HN: leg([Hp[0] + 1, Hp[1] + 5], p.aH - 0.2, p.bH, 9, 9, 4.6, 2.0), HF: leg([Hp[0] - 1, Hp[1] + 5], p.aHf - 0.2, p.bHf, 9, 9, 4.3, 1.9) });
  let L = legs(S0, Hp0); const low = Math.max(L.FN.hoof[1], L.FF.hoof[1], L.HN.hoof[1], L.HF.hoof[1]), drop = dn > 0.5 ? 0 : (gy - 1) - low;
  const S = [S0[0], S0[1] + drop], Hp = [Hp0[0], Hp0[1] + drop]; L = legs(S, Hp);
  const legD = (q, r, far) => { g.cap(q.top[0], q.top[1], q.r1, q.k[0], q.k[1], q.r2 + 0.6, far ? BOAR.hideD : r); g.cap(q.k[0], q.k[1], q.r2 + 0.4, q.f[0], q.f[1], q.r2 * 0.7, far ? BOAR.peatWet : BOAR.peatWet);      // the lower leg black with wet peat
    g.ell(q.hoof[0], q.hoof[1] - 0.5, 1.7, 1.1, BOAR.hoof); g.dot(q.hoof[0] + 0.3, q.hoof[1] - 0.4, BOAR.hoof[0]); g.dot(q.f[0] - 1.6, q.f[1] + 0.2, BOAR.hoof[2]); };      // a cloven hoof and the dew-claw behind it
  legD(L.HF, BOAR.hideD, true); legD(L.FF, BOAR.hideD, true);
  // the body: a deep chest and a high shoulder hump, the line falling to narrower hams; heavy, low, short in the leg
  const br = (p.breath || 0) * 0.4;
  g.cap(Hp[0], Hp[1] - 1, 8.5, S[0] - 1, S[1] - 2, 10.5 + br, BOAR.hide); g.ell(S[0] - 2, S[1] - 2.5 + br * 0.5, 10.5, 11 + br, BOAR.hide); g.ell(S[0] + 1, S[1] - 6, 7, 6, BOAR.hide); g.ell(Hp[0] + 1, Hp[1], 8.6, 8.4, BOAR.hide);
  g.cap(Hp[0] - 4, Hp[1] + 5, 4, S[0] + 2, S[1] + 6, 5.5, BOAR.peatWet);      // the belly, wet from the wallow
  // the peat crust: dried plates on the flanks with black cracks between them, the edges lifting
  let q = 41; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) { const t = 0.1 + i * 0.1, x = Hp[0] + (S[0] - Hp[0]) * t + (r() - 0.5) * 3, y = Hp[1] + (S[1] - Hp[1]) * t - 5 + r() * 6, rx = 2.6 + r() * 1.8, ry = 1.8 + r() * 1.4;
    g.ell(x, y, rx, ry, BOAR.peat); g.hair(x - rx, y + ry * 0.6, x + rx * 0.8, y + ry * 0.9, BOAR.crack); g.hair(x + rx * 0.9, y - ry, x + rx * 0.7, y + ry, BOAR.crack); g.dot(x - rx * 0.5, y - ry * 0.7, BOAR.ash); }
  // the bristles: a crest along the spine, longest over the shoulders, standing up when it is roused
  const up = (p.ear || 0) * 0.6 + 0.4;
  for (let i = 0; i < 20; i++) { const t = i / 19, x = Hp[0] - 2 + (S[0] + 3 - Hp[0] + 2) * t, y = (Hp[1] - 8.2) + (S[1] - 12 - Hp[1] + 8.2) * t - Math.sin(t * Math.PI * 0.9) * 2.4, len = 1.6 + t * 2.6 * up; g.hair(x, y + 0.6, x - 0.8 + t * 0.5, y - len, BOAR.bristle, true); if (i % 3 === 0) g.hair(x + 0.4, y + 0.4, x - 0.2, y - len * 0.7, BOAR.bristleL, true); }
  for (let i = 0; i < 26; i++) { const x = Hp[0] - 6 + r() * (S[0] - Hp[0] + 10), y = Hp[1] - 4 + r() * 10; g.hair(x, y, x - 0.5, y + 1.6, BOAR.bristle); }      // coarse hair on the flanks
  g.cap(Hp[0] - 7.5, Hp[1] - 4, 0.9, Hp[0] - 9.5, Hp[1] + 1 + (p.tail || 0) * 2.5, 0.6, BOAR.hideD); g.hair(Hp[0] - 9.5, Hp[1] + 1 + (p.tail || 0) * 2.5, Hp[0] - 10, Hp[1] + 3 + (p.tail || 0) * 2.5, BOAR.bristle, true);      // a short tail with a tassel
  legD(L.HN, BOAR.hide, false); legD(L.FN, BOAR.hide, false);
  // the head: long and wedge-shaped, carried low; the snout a flat disc, the tusks curving up out of the lip
  const hd = (p.head || 0) + (p.root || 0) * 1.2, nk = [S[0] + 6, S[1] + 1], Hc = [S[0] + 15 + (p.lean || 0) * 3, S[1] + 4 + hd * 6], tip = [Hc[0] + 14 - (p.root || 0) * 2, Hc[1] + 5 + hd * 2.5];
  g.cap(nk[0], nk[1], 9, Hc[0], Hc[1], 6.2, BOAR.hide);
  g.cap(Hc[0], Hc[1], 6, tip[0] - 1, tip[1], 2.8, BOAR.hide); g.cap(Hc[0] + 2, Hc[1] + 2.5, 4.4, tip[0] - 2, tip[1] + 1, 2.4, BOAR.hideD);
  const jw = p.jaw || 0; if (jw > 0.05) g.cap(Hc[0] + 2, Hc[1] + 4, 3, tip[0] - 3, tip[1] + 2 + jw * 3, 1.5, BOAR.hideD);
  g.ell(tip[0], tip[1], 1.6, 2.6, BOAR.snout); g.dot(tip[0] + 0.6, tip[1] - 0.6, BOAR.snout[0]); g.dot(tip[0] + 0.6, tip[1] + 0.8, BOAR.snout[0]); g.dot(tip[0] + 0.3, tip[1] - 1.8, BOAR.snout[4]);      // the disc of the snout, two nostrils, a wet light on it
  if (p.root) for (let i = 0; i < 6; i++) g.dot(tip[0] - 1 + r() * 3, tip[1] + 1.5 + r() * 2, BOAR.peatWet[1]);      // peat on the snout from rooting
  const tk = [tip[0] - 5, tip[1] + 1]; g.cap(tk[0], tk[1], 0.9, tk[0] + 1.6, tk[1] - 3.2, 0.5, BOAR.tusk); g.cap(tk[0] + 1.6, tk[1] - 3.2, 0.5, tk[0] + 0.6, tk[1] - 4.4, 0.3, BOAR.tusk);      // the tusk out of the lower jaw, curling up and back
  g.hair(tk[0] - 0.6, tk[1] + 0.4, tk[0] + 0.8, tk[1] - 0.2, BOAR.hideD[0]);
  const eye = [Hc[0] + 3, Hc[1] - 1.8]; g.ell(eye[0], eye[1], 0.9, 0.7, BOAR.eye); g.dot(eye[0] + 0.3, eye[1] - 0.4, BOAR.eye[4]); g.hair(eye[0] - 1.6, eye[1] - 1.2, eye[0] + 1.4, eye[1] - 1.4, BOAR.hideD[0]);      // a small deep-set eye, a heavy brow over it
  const ea = p.ear || 0, ear = [Hc[0] - 2.5, Hc[1] - 4.5]; g.poly([[ear[0], ear[1] + 1], [ear[0] - 2 + ea * 2, ear[1] - 5 + ea * 1.2], [ear[0] + 2.4, ear[1] + 0.5]], BOAR.hideD); g.hair(ear[0] - 1 + ea, ear[1] - 3 + ea, ear[0] - 1.6 + ea * 2, ear[1] - 5 + ea * 1.2, BOAR.bristle, true);      // the ear, pricked when it is roused
  for (let i = 0; i < 8; i++) g.hair(Hc[0] - 3 + i * 1.1, Hc[1] - 5 + Math.abs(i - 3) * 0.3, Hc[0] - 3.6 + i * 1.1, Hc[1] - 7.4, BOAR.bristle, true);      // the mane begins behind the ears
  return g;
}
function boarStand(t, ready) { const b = Math.sin(t * Math.PI * 2); return ready ? { ...BOB, breath: b, bob: b * 0.25, crouch: 1.2, head: -0.05, ear: 1, jaw: 0.1, tail: 0.6 + 0.4 * Math.sin(t * Math.PI * 6), aF: -0.05, aFf: 0.08, aH: 0.15, aHf: -0.05 }
  : { ...BOB, breath: b, bob: b * 0.2, root: 0.5 + 0.5 * Math.max(0, Math.sin(t * Math.PI * 4)), head: 0.6, tail: 0.3 * Math.sin(t * Math.PI * 2), ear: 0, aF: 0.05, aFf: -0.06, aH: 0.1, aHf: -0.1 }; }      // idle: the snout down in the peat, rooting; roused: the head up, the ears and the crest up, the tail going
function boarWalk(t) { const L = (ph) => { const a = (t + ph) * Math.PI * 2; return [0.38 * Math.sin(a), Math.max(0, Math.cos(a)) * 0.8]; }; const [aF, bF] = L(0), [aFf, bFf] = L(0.5), [aH, bH] = L(0.5), [aHf, bHf] = L(0);      // a trot: the diagonal pairs together
  return { ...BOB, aF, bF, aFf, bFf, aH, bH, aHf, bHf, bob: -Math.abs(Math.sin(t * Math.PI * 2)) * 0.7, head: 0.15 + Math.sin(t * Math.PI * 4) * 0.05, ear: 0.4, tail: 0.5 }; }
function boarAttack(t) { const r = boarStand(0, true);      // the charge: head down, it drives in low, and the tusks come up through the thing it hit
  return between([r, { ...r, crouch: 3, head: 0.5, ear: 1, aF: -0.3, aFf: -0.25, aH: 0.45, aHf: 0.4, bH: 0.5 }, { ...r, dx: 7, head: 0.7, lean: 1, aF: 0.6, bF: 0.6, aFf: 0.5, aH: -0.4, aHf: -0.5, bob: -1 }, { ...r, dx: 10, head: -0.6, jaw: 0.8, lean: 1, rear: 1, aF: 0.3, aFf: 0.4 }, { ...r, dx: 7, head: -0.1, jaw: 0.4, aF: 0.1 }, r], t); }
function boarHurt(t) { const r = boarStand(0, true); return between([r, { ...r, dx: -3, head: -0.4, jaw: 1, tail: 1, crouch: 2, aH: 0.3 }, { ...r, dx: -1.5, head: 0.2, jaw: 0.3 }, r], t); }      // it squeals, flinches, and comes back
function boarFall(t) { const r = boarStand(0, true), down = { ...r, down: 1, aF: 1.25, bF: 0.6, aFf: 1.1, bFf: 0.4, aH: -1.2, bH: 0.4, aHf: -1.1, bHf: 0.3, head: 0.9, jaw: 0.4, ear: 0, tail: 0, breath: 0 };
  return between([r, { ...r, dx: -2, head: -0.5, jaw: 1, rear: 0.6 }, { ...r, crouch: 4, aF: 0.6, bF: 0.8, aFf: 0.6, head: 0.6, jaw: 0.5 }, { ...down, down: 0.7 }, down, down], t); }      // the forelegs go, then it is down on its belly, the legs out

// ---- the lych-rook (lore/bestiary-additions/2-birds-lizards.md): a heavy black bird, 0.45 m, with a bare
// bone-white patch round the bill and a ragged look to the thighs; its black has a grey bloom from ash. It walks more
// than it flies. Its own small frame (48 by 40 units of 3 cm). Facing +x.
const ROOK = { body: ramp('#24252b', 0.02), bodyD: ramp('#18191d'), bloom: '#7d7b78', bloomL: '#a19e98', face: ramp('#cfc8bc', 0.04), bill: ramp('#2e2b2a'), leg: ramp('#232220'), eye: '#0b0b0c', shine: '#5d6a7e' };
const RKB = { bob: 0, dx: 0, peck: 0, head: 0, wing: 0, wingUp: 0, step: 0, tail: 0, lift: 0, down: 0, open: 0, crouch: 0 };
function rookFig(p) {
  const W = 48, H = 40, g = new Fine(W, H), gy = H - 5, cx = 22 + (p.dx || 0), lf = p.lift || 0, dn = p.down || 0;
  const hipY = gy - 6.5 + (p.crouch || 0) + (p.bob || 0) - lf + dn * 4, B = [cx, hipY - 2.5];
  // legs: the near and far, stepping; the ragged thigh feathers over them
  const st = p.step || 0, legAt = (ph) => { const a = Math.sin((st + ph) * Math.PI * 2) * 0.45, up = Math.max(0, Math.cos((st + ph) * Math.PI * 2)) * (st ? 1 : 0); const k = at([cx + 0.5, hipY], 3.4, a), f = at(k, 3.2 - up, a - 0.5); return { k, f }; };
  const Lf = legAt(0.5), Ln = legAt(0);
  if (!dn) for (const [L, c] of [[Lf, ROOK.leg[0]], [Ln, ROOK.leg[1]]]) { g.cap(cx + 0.5, hipY, 0.5, L.k[0], L.k[1], 0.35, ROOK.leg); g.cap(L.k[0], L.k[1], 0.35, L.f[0], L.f[1], 0.3, ROOK.leg); for (const dxo of [-1.2, 0.4, 1.4]) g.hair(L.f[0], L.f[1], L.f[0] + dxo, L.f[1] + 0.3, c, true); }      // scaled legs, three toes forward and one back
  // the far wing, then the body: a heavy oval, the head on a thick neck, the tail a blunt wedge
  const op = p.open || 0, wu = p.wingUp || 0;
  if (op > 0.05) { const sh = [B[0] + 1, B[1] - 2]; for (let i = 0; i < 7; i++) { const a = -0.6 - op * 1.2 + wu * 1.4 + i * (0.22 + op * 0.1), len = 6 + op * 6 - Math.abs(i - 4) * 0.4; g.cap(sh[0] - i * 0.4, sh[1], 1.0, sh[0] - i * 0.4 + Math.cos(Math.PI - a) * len, sh[1] - Math.sin(a + Math.PI) * len * -1, 0.5, ROOK.bodyD); } }      // the far wing, opened: the long fingers of the primaries
  g.cap(B[0] - 4.5, B[1] + 0.5, 2.6, B[0] + 2.5, B[1] - 1.2, 3.4, ROOK.body); g.ell(B[0] - 0.5, B[1] + 0.2, 4.6, 3.2, ROOK.body);
  const tl = p.tail || 0; g.poly([[B[0] - 4, B[1] - 0.6], [B[0] - 9.5, B[1] + 0.8 - tl * 2], [B[0] - 9.2, B[1] + 2.4 - tl * 2], [B[0] - 4, B[1] + 2]], ROOK.bodyD);      // the tail
  // the thighs: loose, ragged feathers like torn trousers
  for (let i = 0; i < 6; i++) g.hair(cx - 0.6 + i * 0.5, hipY - 1.5, cx - 1 + i * 0.6 + (i % 2) * 0.5, hipY + 1.2 + (i % 3) * 0.5, i % 2 ? ROOK.bodyD[1] : ROOK.body[2], true);
  // the near wing: folded, or opened and beating
  if (op > 0.05) { const sh = [B[0] + 0.5, B[1] - 1.5]; for (let i = 0; i < 8; i++) { const a = 0.3 + op * 0.9 - wu * 1.6 - i * (0.15 + op * 0.12), len = 7 + op * 7 - Math.abs(i - 4) * 0.5, ex = sh[0] - i * 0.5 - Math.cos(a) * len * 0.6, ey = sh[1] - Math.sin(a) * len; g.cap(sh[0] - i * 0.5, sh[1], 1.3, ex, ey, 0.55, i < 5 ? ROOK.body : ROOK.bodyD); g.dot(ex, ey, ROOK.bodyD[0]); } }
  else { g.cap(B[0] + 1.5, B[1] - 1.5, 2.2, B[0] - 6, B[1] + 0.8, 1.2, ROOK.bodyD); for (let i = 0; i < 4; i++) g.hair(B[0] - 1 - i * 1.4, B[1] - 1 + i * 0.4, B[0] - 2.8 - i * 1.4, B[1] + 1.2 + i * 0.3, ROOK.body[3]); }      // folded: the primaries laid along the back
  // the ash bloom: a grey dusting over the black, as if floured
  let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 30; i++) g.ink(B[0] - 7 + r() * 11, B[1] - 3.5 + r() * 6, r() < 0.7 ? ROOK.bloom : ROOK.bloomL);
  for (let i = 0; i < 5; i++) g.ink(B[0] - 3 + r() * 5, B[1] - 2.5 + r() * 1.5, ROOK.shine);      // a blue sheen where the ash is worn off
  // the head: down to the ground when it pecks; the bare bone-white face round a long grey-black bill
  const pk = p.peck || 0, hd = p.head || 0, N = [B[0] + 3, B[1] - 2.2], Hc = [B[0] + 5.2 + pk * 2.2, B[1] - 4.6 + pk * 8.2 - hd * 1.5];
  g.cap(N[0], N[1], 2.4, Hc[0], Hc[1], 2.0, ROOK.body); g.ell(Hc[0], Hc[1], 2.3, 2.0, ROOK.body);
  const ang = pk * 1.0 - hd * 0.3, bx = Math.cos(ang), by = Math.sin(ang), bs = [Hc[0] + 1.4 * bx, Hc[1] + 0.4 + 1.4 * by], be = [bs[0] + 3.8 * bx, bs[1] + 3.8 * by + 0.4];
  g.cap(Hc[0] + 0.6, Hc[1] + 0.6, 1.4, bs[0] + 0.4 * bx, bs[1] + 0.4 * by, 1.1, ROOK.face);      // the bare face
  g.cap(bs[0], bs[1], 0.9, be[0], be[1], 0.25, ROOK.bill); g.hair(bs[0] + 0.2, bs[1] + 0.3, be[0] - 0.3, be[1], ROOK.bill[0]);
  g.dot(Hc[0] + 0.1, Hc[1] - 0.7, ROOK.eye); g.dot(Hc[0] + 0.4, Hc[1] - 0.9, '#6e6a62');
  for (let i = 0; i < 6; i++) g.ink(Hc[0] - 1.8 + r() * 3, Hc[1] - 2 + r() * 2.5, ROOK.bloom);
  return g;
}
function rookStand(t, ready) { if (ready) { const b = Math.sin(t * Math.PI * 2); return { ...RKB, head: 1, bob: b * 0.15, tail: 0.2 * Math.max(0, Math.sin(t * Math.PI * 6)) }; }      // roused: head up, still, watching one way
  const k = t * 3 % 1, pk = k < 0.2 ? k / 0.2 : k < 0.45 ? 1 : k < 0.6 ? 1 - (k - 0.45) / 0.15 : 0; return { ...RKB, peck: pk, step: t * 2 % 1 < 0.5 ? (t * 4) % 1 : 0, bob: pk * 0.5 }; }      // the idle: walk two steps, stop, drive the bill into the ground, come up
function rookWalk(t) { return { ...RKB, step: t, bob: -Math.abs(Math.sin(t * Math.PI * 2)) * 0.5, head: 0.2 + Math.sin(t * Math.PI * 4) * 0.2, tail: 0.15 }; }      // a heavy rolling walk, the head going with each step
function rookAttack(t) { const a = Math.sin(t * Math.PI * 2 * 2); return { ...RKB, open: 1, wingUp: 0.5 + a * 0.5, lift: 2 + Math.sin(t * Math.PI) * 6, head: 0.6, tail: 0.5 }; }      // up: two hard wingbeats off the ground (it flies when it must)
function rookHurt(t) { const r = rookStand(0, true); return between([r, { ...r, open: 0.7, wingUp: 1, head: -0.4, crouch: 1, tail: 0.8 }, { ...r, open: 0.3, wingUp: 0.2 }, r], t); }
function rookFall(t) { const r = rookStand(0, true), down = { ...RKB, down: 1, open: 0.45, wingUp: 1.1, head: -0.8, peck: 0.9, tail: 0.3 }; return between([r, { ...r, open: 0.9, wingUp: 1, head: -0.5 }, { ...down, down: 0.6 }, down, down], t); }

// ---- the fluecowl (lore/bestiary-additions/1-monsters-animals.md): what comes down the flue is a tube of soft,
// wrinkled skin as wide as the chimney, black with its own soot, no head and no limbs; its lower end opens like the
// mouth of a sack and spreads flat over the fire, ribbed on the inside with pale gills that flutter. The fire burns
// low and blue under it. The Forge brief: a tube 0.9 m across, the lower end flaring to a 1.4 m disc. Seen in the
// frame from the side, hanging from the top of the frame (the flue) to the hearth.
const COWL = { skin: ramp('#262422', 0.0), skinD: ramp('#171615'), soot: '#0e0d0d', sootL: '#3a3734', gill: ramp('#9d9a94', 0.04), gillD: ramp('#6f6b66'), blue: ['#1d2b6a', '#2f48a8', '#5b7ee0', '#9fb6ff', '#e4ecff'] };
const CWB = { len: 1, flare: 1, gill: 0, swell: 0, sway: 0, lift: 0, close: 0, slump: 0, ripple: 0 };
function cowlFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), gy = H - 5, cx = 48 + (p.sway || 0) * 2, sl = p.slump || 0;
  const top = -2, bottom = gy - 2 - (p.lift || 0) * 26 + sl * 2, mouthY = top + (bottom - top) * (p.len == null ? 1 : p.len), fl = (p.flare == null ? 1 : p.flare) * (1 - (p.close || 0) * 0.6), half = 15 * (1 - sl * 0.3) + 8 * fl * (1 - sl);      // 15 units is 0.45 m: the tube's radius
  // the tube: soft skin in loose sagging folds, swelling as it drinks; shaded round, lit from the upper left
  let q = 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, my = mouthY - 3, gl = p.gill || 0, bell = my - 9;
  const wAt = (t) => 13.2 + Math.sin(t * 9.3 + 1.1) * 0.9 + Math.sin(t * 23 - (p.ripple || 0) * Math.PI * 2) * 0.7 + (p.swell || 0) * 1.6 * Math.sin(t * Math.PI) + sl * 6 * t * t, xAt = (t) => cx + (p.sway || 0) * 2.2 * (1 - t) + Math.sin(t * 5.1) * 0.6;
  const seg = 9; for (let i = 0; i < seg; i++) { const t0 = i / seg, t1 = (i + 1) / seg, y0 = top + (bell - top) * t0, y1 = top + (bell - top) * t1; g.cap(xAt(t0), y0, wAt(t0), xAt(t1), y1, wAt(t1), COWL.skin); }
  // the bell: the lower end flaring out like a sack's mouth and laid over the hearth
  for (let k = 0; k <= 6; k++) { const u = k / 6, y = bell + (my + 1 - bell) * u, w = wAt(1) + (half - wAt(1)) * u * u; g.cap(cx - w + 2, y, 2.2, cx + w - 2, y, 2.2, k > 4 ? COWL.skinD : COWL.skin); }
  // the folds: each a sagging crease, dark in the crease and catching a little light on the roll above it
  let y = top + 2 + r() * 3; while (y < bell - 2) { const t = (y - top) / (bell - top), w = wAt(t) - 1.2, x = xAt(t), sag = 0.8 + r() * 1.6, tilt = (r() - 0.5) * 1.6;
    for (let k = 0; k <= 24; k++) { const u = k / 24 * 2 - 1, X = x + u * w, Y = y + tilt * u + sag * (1 - u * u); g.ink(X, Y + 0.5, COWL.soot); g.ink(X, Y - 0.2, u < 0.2 ? COWL.skin[3] : COWL.skin[2]); }
    y += 2.2 + r() * 3.4 + Math.sin(t * 7 + (p.ripple || 0) * 6.3) * 0.8; }
  for (let i = 0; i < 9; i++) { const yy = top + 4 + r() * (bell - top - 6), t = (yy - top) / (bell - top), xx = xAt(t) - wAt(t) + 1 + r() * 3; g.hair(xx, yy, xx + 0.5, yy + 3 + r() * 4, COWL.soot); }      // creases running down the shadowed side
  // under the lip, the pale gills, fluttering; the lip itself thick and sooty
  for (let i = 0; i < 18; i++) { const u = -1 + i * (2 / 17), x = cx + u * (half - 3), fl2 = Math.sin(gl * Math.PI * 2 + i * 0.9) * 0.9; g.cap(x, my + 1.8, 0.8, x + fl2, my + 3.6 + Math.abs(fl2) * 0.6, 0.55, i % 2 ? COWL.gill : COWL.gillD); }
  g.hair(cx - half + 1, my + 1.4, cx + half - 1, my + 1.4, COWL.soot); g.hair(cx - half + 2, my - 0.2, cx - 2, my - 0.6, COWL.skin[3]);
  for (let i = 0; i < 70; i++) { const yy = top + r() * (bell - top), t = (yy - top) / (bell - top); g.ink(xAt(t) - wAt(t) + r() * wAt(t) * 2, yy, r() < 0.5 ? COWL.soot : COWL.sootL); }      // the soot on it
  // the fire under it, low and blue (only while it is capped and not yet down on the hearth)
  if (!sl && mouthY > gy - 8) for (let i = 0; i < 9; i++) { const x = cx - 16 + i * 4, h = 1.5 + Math.abs(Math.sin(i * 2.1 + (p.gill || 0) * 6)) * 2.5; g.cap(x, gy - 0.5, 0.9, x + 0.3, gy - 0.5 - h, 0.3, COWL.blue); }
  if (sl > 0.5) for (let i = 0; i < 14; i++) { const x = cx - half + r() * half * 2; g.cap(x, gy - 1, 1.2, x + (r() - 0.5) * 3, gy - 1.5, 0.8, COWL.skinD); }      // pulled down, it lies in heavy folds on the hearth
  return g;
}
function cowlStand(t, ready) { const b = Math.sin(t * Math.PI * 2); return ready ? { ...CWB, gill: t * 3, swell: 0.6 + b * 0.4, flare: 1.08, sway: 0.15 * b, ripple: t } : { ...CWB, gill: t * 2, swell: 0.5 + b * 0.5, ripple: t * 0.5 }; }      // capped: it drinks, the gills going, the tube swelling and easing
function cowlWalk(t) { return { ...CWB, len: 0.25 + 0.75 * Math.min(1, t * 1.15), flare: 0.35 + 0.65 * Math.max(0, (t - 0.7) / 0.3), ripple: t * 3, gill: t, sway: 0.4 * Math.sin(t * Math.PI * 2) }; }      // it comes down the flue: the tube lengthens, and at the hearth the mouth opens
function cowlAttack(t) { const r = cowlStand(0, true); return between([r, { ...r, flare: 1.3, swell: 1 }, { ...r, close: 1, lift: 0.18, swell: 1.2 }, { ...r, close: 0.6, lift: 0.08 }, r], t); }      // the open rules' crush: the mouth lifts, closes on what is under it, and holds
function cowlHurt(t) { const r = cowlStand(0, true); return between([r, { ...r, close: 1, lift: 0.4, flare: 0.5, ripple: 0.5 }, { ...r, close: 0.8, lift: 0.75, flare: 0.3, ripple: 1 }, { ...r, close: 0.9, lift: 1, flare: 0.25, len: 0.55 }], t); }      // salt on the fire: it snaps shut and goes up the flue, fast
function cowlFall(t) { const r = cowlStand(0, true); return between([r, { ...r, close: 0.5, sway: 1 }, { ...r, slump: 0.5, flare: 0.8 }, { ...r, slump: 1, flare: 0.6, gill: 0 }, { ...r, slump: 1, flare: 0.6, gill: 0 }], t); }      // dragged down out of the flue, it lies in folds on the hearth

// ---- the sinkbreath (lore/bestiary-additions/1-monsters-animals.md): a low hummock two strides across, the grey-green
// of dead turf, its skin so like the ground that sheep graze up to it; along its downhill side six or eight slits like
// the gills of a mushroom. When it breathes the slits open and the grass below them lies flat as if under a hand. No
// head to find. 1.5 to 2.5 m across, 0.5 m high. Drawn at 2 m across (66 units of 3 cm), from the side, the downhill
// side and its slits toward the viewer.
const SINK = { turf: ramp('#6e6a55', 0.03), turfD: ramp('#55513f'), dead: ramp('#8c8366', 0.04), slit: ['#120f0e', '#1c1716', '#2a2220', '#3e3230', '#5a4644'], lung: ramp('#9a7f7a', 0.05), grass: '#6e7258', grassL: '#8f8f70', grassD: '#3f4235' };
const SKB = { breath: 0, open: 0, flat: 0, dx: 0, sag: 0, clamp: 0, creep: 0 };
function sinkFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), gy = H - 5, cx = 47 + (p.dx || 0), sag = p.sag || 0, br = p.breath || 0, hw = 33 + br * 0.8 + sag * 3, hh = 15 + br * 1.4 - sag * 9 + (p.creep || 0) * 1.2;      // 33 units is 1 m: the half-width; 15 units is the 0.5 m of its height
  // the grass in front of it, standing, or laid flat under the breath
  let q = 17; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, fl = p.flat || 0;
  for (let i = 0; i < 70; i++) { const x = cx - hw - 6 + r() * (hw * 2 + 12), h0 = 2 + r() * 3.2, lean = fl * (x > cx - hw * 0.8 && x < cx + hw * 0.8 ? 1 : 0.2); g.hair(x, gy, x + 1.2 + lean * 4.5, gy - h0 * (1 - lean * 0.8), r() < 0.5 ? SINK.grass : SINK.grassD, true); }
  // the body: a low dome of dead turf, mottled, its skin like the ground round it
  g.poly([[cx - hw, gy], [cx - hw * 0.8, gy - hh * 0.55], [cx - hw * 0.45, gy - hh * 0.92], [cx, gy - hh], [cx + hw * 0.45, gy - hh * 0.9], [cx + hw * 0.82, gy - hh * 0.5], [cx + hw, gy]], SINK.turf);
  g.ell(cx, gy - hh * 0.5, hw * 0.82, hh * 0.52, SINK.turf);
  for (let i = 0; i < 26; i++) { const x = cx - hw * 0.8 + r() * hw * 1.6, y = gy - hh * (0.2 + r() * 0.7); if (Math.abs(x - cx) / hw + (gy - y) / hh > 1.15) continue; g.ell(x, y, 1.8 + r() * 2.6, 0.9 + r() * 1.1, r() < 0.5 ? SINK.dead : SINK.turfD); }      // dead turf and darker patches: a hummock in a field
  for (let i = 0; i < 90; i++) { const x = cx - hw * 0.9 + r() * hw * 1.8, y = gy - hh * r() * 0.95; if (Math.abs(x - cx) / hw + (gy - y) / hh > 1.05) continue; g.hair(x, y, x + 0.6, y - 1 - r() * 1.4, r() < 0.4 ? SINK.grassL : SINK.grass); }      // grass growing on it, as on the ground
  // the slits: six along the downhill side, low; open when it breathes, the pink-grey of lung showing in them
  const op = Math.max(0, (p.open || 0) - (p.clamp || 0));
  for (let i = 0; i < 6; i++) { const x = cx - hw * 0.62 + i * hw * 0.25, y = gy - hh * 0.26 - Math.sin((i + 0.5) / 6 * Math.PI) * hh * 0.12, w = 3.4, o = 0.25 + op * 1.6;
    g.ell(x, y, w, o, SINK.slit); if (op > 0.35) g.ell(x, y + o * 0.2, w * 0.7, o * 0.45, SINK.lung); g.hair(x - w, y - o - 0.3, x + w, y - o - 0.3, SINK.turf[3]); g.hair(x - w * 0.8, y + o + 0.4, x + w * 0.8, y + o + 0.4, SINK.turfD[0]); }
  return g;
}
function sinkStand(t, ready) { const b = Math.sin(t * Math.PI * 2), k = Math.max(0, b); return ready ? { ...SKB, breath: b * 1.4, open: 0.4 + k * 0.6, flat: k * 0.9 } : { ...SKB, breath: b * 0.6, open: k * 0.5, flat: k * 0.5 }; }      // it breathes; more when it feels weight on the ground nearby
function sinkWalk(t) { const c = Math.sin(t * Math.PI * 2); return { ...SKB, creep: c, dx: t * 2 - 1, breath: c * 0.3, open: 0.1 }; }      // a few paces a night, always downhill: the whole mound heaving forward
function sinkAttack(t) { return between([{ ...SKB }, { ...SKB, breath: 1.6, open: 0.3 }, { ...SKB, breath: -0.8, open: 1.2, flat: 1 }, { ...SKB, breath: -0.4, open: 1, flat: 1 }, { ...SKB, breath: 0, open: 0.3, flat: 0.4 }], t); }      // a long hard breath out: the grass flattened before it
function sinkHurt(t) { return between([{ ...SKB }, { ...SKB, clamp: 1, sag: 0.25, breath: -0.6 }, { ...SKB, clamp: 0.5, sag: 0.1 }, { ...SKB }], t); }      // cut, it clamps its slits and sinks a little
function sinkFall(t) { return between([{ ...SKB }, { ...SKB, open: 1.2, breath: 1 }, { ...SKB, open: 0.8, sag: 0.5 }, { ...SKB, open: 0.4, sag: 1 }, { ...SKB, open: 0.4, sag: 1 }], t); }      // the last breath goes out of it and it lies flat as a spoiled loaf

// ---- the clapperhang (lore/bestiary-additions/1-monsters-animals.md): it hangs inside a bell where the clapper should
// be. A long pale body like a wet fleece hung from a hook, boneless-looking, grey-white, the length of a tall man,
// tapering to a blunt end that sways; four short limbs folded against it, each ending in a single black hook; its head
// is the lower end: no eyes, a round mouth, and two flaps like the ears of a hound that lift toward sound. 2 m long,
// 0.35 m thick (the Forge brief). Drawn hanging from the top of its frame (the crown of the bell, or the rope).
const CLAP = { skin: ramp('#b9b5ab', 0.03), skinD: ramp('#948f86'), wet: '#e4e1d8', fold: '#6f6a62', hook: ramp('#1d1b1a'), mouth: ['#120d0d', '#1d1515', '#2c2020', '#4a3434', '#6a4a4a'], ear: ramp('#a8a297') };
const CPB = { sway: 0, curl: 0, ears: 0, mouth: 0, reach: 0, climb: 0, drop: 0, heap: 0, hooks: 0 };
function clapFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), top = 2 + (p.drop || 0) * 10, cx = 48, len = 66 * (1 - (p.curl || 0) * 0.35) * (1 - (p.heap || 0) * 0.6), sw = p.sway || 0;
  const at2 = (t) => [cx + Math.sin(t * 2.2) * sw * 6 * t + (p.reach || 0) * 5 * t * t, top + t * len];      // the body hangs from the top and sways from it; reaching, the lower end swings out
  // the body: a hanging fleece, thickest a third of the way down, tapering to the blunt lower end
  const n = 14; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, a = at2(t0), b = at2(t1), r = (t) => 5.8 * Math.sin(Math.min(1, t * 1.6 + 0.12) * Math.PI * 0.9) + 1.6; g.cap(a[0], a[1], r(t0), b[0], b[1], r(t1), i % 4 === 3 ? CLAP.skinD : CLAP.skin); }
  let q = 23; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 16; i++) { const t = 0.08 + i * 0.055, c = at2(t), w = 5.2 * Math.sin(Math.min(1, t * 1.6 + 0.12) * Math.PI * 0.9); g.hair(c[0] - w + 0.8, c[1] + 0.6, c[0] + w - 0.8, c[1] + 1.2 + rr() * 1.2, CLAP.fold); g.hair(c[0] - w + 1.6, c[1] - 0.2, c[0] - 1, c[1], CLAP.wet); }      // soft folds like wet wool, a wet shine on the lit side
  for (let i = 0; i < 40; i++) { const t = rr(), c = at2(t); g.ink(c[0] - 4 + rr() * 8, c[1] - 1 + rr() * 2, rr() < 0.5 ? CLAP.wet : CLAP.fold); }
  // four short limbs folded against it, each a single black hook; the upper pair grip above, and open to climb
  const hk = p.hooks || 0, cl = p.climb || 0;
  for (const [t, side, up] of [[0.06, -1, 1], [0.06, 1, 1], [0.38, -1, 0], [0.38, 1, 0]]) { const c = at2(t), w = 4.6, ext = up ? 3 + Math.sin(cl * Math.PI * 2 + side) * 2 * (cl ? 1 : 0) : 1.5 + hk * 4, sx = c[0] + side * w, ex = sx + side * ext * 0.6, ey = c[1] + (up ? -ext : ext * 0.5);
    g.cap(sx, c[1], 1.3, ex, ey, 0.9, CLAP.skinD); g.cap(ex, ey, 0.8, ex - side * 1.2, ey + (up ? -1.8 : 2), 0.35, CLAP.hook); g.dot(ex - side * 1.2, ey + (up ? -1.8 : 2), CLAP.hook[4]); }
  // the head at the lower end: no eyes; the round mouth; two ear-flaps that lift toward sound
  const e = at2(1), ea = p.ears || 0, mo = p.mouth || 0;
  for (const s of [-1, 1]) g.poly([[e[0] + s * 1.2, e[1] - 3], [e[0] + s * (3.6 + ea * 2.4), e[1] - 2 + ea * -4.5], [e[0] + s * (4.4 + ea * 1.6), e[1] + 2 - ea * 4], [e[0] + s * 1.8, e[1] + 0.5]], CLAP.ear);
  g.ell(e[0], e[1] + 0.6, 1.2 + mo * 1.6, 0.9 + mo * 1.6, CLAP.mouth); if (mo > 0.4) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.dot(e[0] + Math.cos(a) * (1.1 + mo * 1.3), e[1] + 0.6 + Math.sin(a) * (0.8 + mo * 1.3), '#d6cfc0'); }      // a ring of small teeth inside the round mouth
  if (p.heap) for (let i = 0; i < 10; i++) { const x = cx - 10 + rr() * 20; g.cap(x, 82, 2.2, x + (rr() - 0.5) * 6, 81, 1.6, CLAP.skin); }      // fallen, it lies in a slack heap
  return g;
}
function clapStand(t, ready) { const b = Math.sin(t * Math.PI * 2); return ready ? { ...CPB, sway: 0.6 * b, ears: 1, mouth: 0.2 + 0.2 * Math.max(0, b), hooks: 0.4 } : { ...CPB, sway: 0.2 * b, ears: 0.15 * Math.max(0, Math.sin(t * Math.PI * 6)) }; }      // still for weeks; roused, the ear-flaps lift toward the sound
function clapWalk(t) { return { ...CPB, climb: t, sway: 0.4 * Math.sin(t * Math.PI * 2), ears: 0.6, hooks: 0.6 }; }      // down the rope, hook over hook
function clapAttack(t) { const r = clapStand(0, true); return between([r, { ...r, curl: 0.3, reach: -0.6, mouth: 0.3 }, { ...r, reach: 1.2, mouth: 1, hooks: 1, ears: 1 }, { ...r, reach: 0.8, mouth: 0.6, hooks: 1 }, r], t); }      // it draws up and swings its lower end out, the mouth open and the hooks out
function clapHurt(t) { const r = clapStand(0, true); return between([r, { ...r, curl: 0.6, ears: 0, mouth: 0.8, sway: -1 }, { ...r, curl: 0.2, sway: 0.5 }, r], t); }
function clapFall(t) { const r = clapStand(0, true); return between([r, { ...r, curl: 0.5, mouth: 1 }, { ...r, drop: 3, curl: 0.2, ears: 0 }, { ...r, drop: 6, heap: 1, ears: 0, mouth: 0.3 }, { ...r, drop: 6, heap: 1, ears: 0, mouth: 0.3 }], t); }      // it lets go and drops in a slack heap

// ---- the slabfleece (same file): upland sheep gone wild, unshorn for thirty years. A ram the height of a man's chest
// under a fleece never cut, felted into grey slabs a hand thick that hang to the ground and clack like boards when it
// runs; the horns kept growing, round twice and in toward the skull, and on the old rams one horn has closed over an
// eye. Ewes are smaller and trail their fleece. 0.9 m at the shoulder; the Forge brief: a grey slab-sided block on thin
// black legs, horns pale and spiralled, one over an eye; slabs swing. Facing +x.
const SLAB = { felt: ramp('#77746b', 0.02), feltD: ramp('#5c5a53'), seam: '#2f2d29', moss: '#5f6648', leg: ramp('#1e1c1b'), face: ramp('#2b2826'), horn: ramp('#cdc3a8', 0.05), eye: '#c9b98a' };
const SFB = { aF: 0, bF: 0, aFf: 0, bFf: 0, aH: 0, bH: 0, aHf: 0, bHf: 0, bob: 0, dx: 0, head: 0, swing: 0, lean: 0, down: 0, graze: 0 };
function slabFig(p) {
  const W = 96, H = 88, g = new Fine(W, H), gy = H - 5, cx = 44 + (p.dx || 0), dn = p.down || 0, bob = p.bob || 0;
  const S = [cx + 13, gy - 26 + bob + dn * 12], Hp = [cx - 13, gy - 25 + bob + dn * 12], sw = p.swing || 0;
  const leg = (top, a, b) => { const k = at(top, 8, a + b * 0.4), f = at(k, 8, a - b * 0.9); return { top, k, f }; };
  const L = [leg([S[0], S[1] + 10], p.aFf, p.bFf), leg([Hp[0], Hp[1] + 10], p.aHf - 0.1, p.bHf), leg([S[0] + 1, S[1] + 10], p.aF, p.bF), leg([Hp[0] + 1, Hp[1] + 10], p.aH - 0.1, p.bH)];
  const legD = (q, c) => { if (dn > 0.5) return; g.cap(q.top[0], q.top[1], 1.4, q.k[0], q.k[1], 1.1, c); g.cap(q.k[0], q.k[1], 1.0, q.f[0], q.f[1], 0.8, c); g.ell(q.f[0] + 0.5, q.f[1] - 0.3, 1.3, 0.7, SLAB.leg); };      // thin black legs under the felt
  for (const q of L) legD(q, SLAB.leg);      // all four first: the felt hangs over them, and only the shanks show below
  // the fleece: a slab-sided block, the slabs a hand thick hanging almost to the ground, each with a dark seam
  const top = Math.min(S[1], Hp[1]) - 6, bot = gy - 7 + dn * 5;
  g.poly([[Hp[0] - 10, top + 4], [S[0] + 6, top], [S[0] + 9, top + 6], [S[0] + 8, bot - 2], [Hp[0] - 11, bot]], SLAB.felt);
  for (let i = 0; i < 9; i++) { const x0 = Hp[0] - 10 + i * 3.6 + Math.sin(sw * 6 + i) * sw * 0.9, x1 = x0 + 3.3, sway = Math.sin(sw * Math.PI * 2 + i * 0.8) * sw * 1.6;
    g.poly([[x0, top + 3 + (i % 2)], [x1, top + 2 + (i % 3) * 0.5], [x1 + sway, bot - (i % 3) * 0.8], [x0 + sway, bot - ((i + 1) % 3) * 0.8]], i % 3 === 1 ? SLAB.feltD : SLAB.felt); g.hair(x1, top + 3, x1 + sway, bot - 1, SLAB.seam, true); }
  let q = 31; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) g.ink(Hp[0] - 9 + rr() * 30, top + 2 + rr() * (bot - top - 3), rr() < 0.3 ? SLAB.moss : rr() < 0.6 ? SLAB.feltD[0] : SLAB.felt[4]);      // moss and dirt in the felt, the lit edges of the slabs
  // the head: long and black-faced, low on the neck; the horns round twice and in toward the skull, one over the eye
  const hd = (p.head || 0) + (p.graze || 0), Hc = [S[0] + 12 + (p.lean || 0) * 2, S[1] + 2 + hd * 9];
  g.cap(S[0] + 6, S[1] - 1, 4.5, Hc[0] - 2, Hc[1], 3.2, SLAB.feltD); g.cap(Hc[0] - 1, Hc[1], 2.6, Hc[0] + 5, Hc[1] + 2.6 + hd, 1.7, SLAB.face);
  g.dot(Hc[0] + 5.2, Hc[1] + 2.4 + hd, '#0c0b0b');
  for (let k = 0; k < 2; k++) { const c = [Hc[0] - 1.6 + k * 0.6, Hc[1] - 1.2], R0 = 3.6 - k * 0.5; for (let i = 0; i < 26; i++) { const a = -0.6 + i * 0.42, r = R0 * (1 - i / 34), x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * 0.9; g.ell(x, y, 1.0 - i * 0.02, 0.9 - i * 0.02, SLAB.horn); if (i % 3 === 0) g.dot(x, y, SLAB.horn[1]); } }      // two turns of pale ridged horn, curling in over the eye
  if (!p.blindSide) g.dot(Hc[0] + 1.6, Hc[1] + 0.2, SLAB.eye);
  if (p.graze) for (let i = 0; i < 5; i++) g.hair(Hc[0] + 4 + i * 0.5, gy, Hc[0] + 4.4 + i * 0.5, gy - 2, '#6e7258', true);      // the heather it is tearing at
  return g;
}
function slabStand(t, ready) { const b = Math.sin(t * Math.PI * 2); return ready ? { ...SFB, bob: b * 0.2, head: -0.15, aF: -0.05, aH: 0.1 } : { ...SFB, bob: b * 0.15, graze: 1, swing: 0.1 * b }; }      // grazing; roused, the head comes up
function slabWalk(t) { const L = (ph) => { const a = (t + ph) * Math.PI * 2; return [0.36 * Math.sin(a), Math.max(0, Math.cos(a)) * 0.7]; }; const [aF, bF] = L(0), [aFf, bFf] = L(0.5), [aH, bH] = L(0.5), [aHf, bHf] = L(0);
  return { ...SFB, aF, bF, aFf, bFf, aH, bH, aHf, bHf, bob: -Math.abs(Math.sin(t * Math.PI * 2)) * 0.6, swing: t, head: 0.1 }; }      // the slabs swing and clack as it goes
function slabAttack(t) { const r = slabStand(0, true); return between([r, { ...r, head: 0.6, lean: -1, aH: 0.4, aHf: 0.4, bH: 0.4 }, { ...r, dx: 8, head: 0.55, lean: 1, swing: 0.5, aF: 0.5, aFf: 0.4, aH: -0.4 }, { ...r, dx: 10, head: 0.1, swing: 0.8 }, { ...r, dx: 6 }, r], t); }      // head down, and the charge: it hits with the horns' boss
function slabHurt(t) { const r = slabStand(0, true); return between([r, { ...r, dx: -3, head: -0.4, swing: 0.6 }, { ...r, dx: -1 }, r], t); }
function slabFall(t) { const r = slabStand(0, true), d = { ...r, down: 1, head: 0.9, swing: 0 }; return between([r, { ...r, dx: -2, head: -0.3 }, { ...d, down: 0.5 }, d, d], t); }

// one strip per figure. ANIM gives [first frame, count] for each movement.
// the kinds drawn in sittings 69 to 71: each has its own figure and its six movements, 116 frames

// The Blackfen Ogre (lore/bestiary.md): 2.90 to 3.20 m stooped, 1.70 m across the shoulders, 600 to 800 kg. Long arms, short bowed
// legs and a body carried forward on the knuckles when it walks far; the hide hairless, folded and grey, crusted with ash and old mud;
// the head low between the shoulders, so it turns its whole body to look; its club a stripped tree limb. Like all the Vault-born it goes
// hooded and ragged in cloth stripped from the dead (the bestiary's "Ashbound"). Drawn in the game's own hand from those words alone,
// drawn near 2 m on its sheet and shown at the lore's 3: no tusk, no horn, nothing of anyone else's ogre (new: every line and colour)
const OGR = { hide: ramp('#6c6a66'), deep: ramp('#55534f'), fold: '#3a3835', ash: '#b2aea4', mud: ramp('#584838'), wood: ramp('#988a72', 0.06), rag: ramp('#7a6e5a', 0.04), eye: '#151311', nose: '#262220' };
function ogreFig(p) {
  const W = 128, H = 112, g = new Fine(W, H), gy = H - 5, cx = 54 + (p.dx || 0), cr = p.crouch || 0, bob = p.bob || 0, lean = p.lean;
  const Hp0 = [cx - 8, gy - 22 + cr + bob];
  const legs = (Hp, a, b) => { const k = at(Hp, 12, a), an = at(k, 11, a - b), toe = [an[0] + 5, an[1] + 0.6]; return { Hp, k, an, toe }; };
  const arm = (S, a, b) => { const e = at(S, 21, a), w = at(e, 21, a - b), f = at(w, 4.5, a - b); return { S, e, w, f }; };
  const build = (Hp) => { const Sh = at(Hp, 34, Math.PI - lean), Hd = at(Sh, 9, Math.PI - lean - 1.5 + (p.head || 0) * 0.5); return { Hp, Sh, Hd }; };
  let B = build(Hp0), LN = legs(B.Hp, p.hN, p.kN), LF = legs(B.Hp, p.hF, p.kF), AN = arm(B.Sh, p.sN, p.eN), AF = arm(B.Sh, p.sF, p.eF);
  const low = Math.max(LN.toe[1], LF.toe[1], ...(p.knuckle ? [AF.f[1] + 3.2] : [])), drop = (gy - 1) - low;      // the feet stand on the ground; walking far, the far knuckles do too
  B = build([Hp0[0], Hp0[1] + drop]); LN = legs(B.Hp, p.hN, p.kN); LF = legs(B.Hp, p.hF, p.kF); AN = arm(B.Sh, p.sN, p.eN); AF = arm(B.Sh, p.sF, p.eF);
  const T = dirOf(B.Hp, B.Sh), N = [T[1], -T[0]], L = (f, d) => [B.Hp[0] + (B.Sh[0] - B.Hp[0]) * f + N[0] * d, B.Hp[1] + (B.Sh[1] - B.Hp[1]) * f + N[1] * d];      // along the trunk, and out to the back (d > 0) or the belly (d < 0)
  const Hd = darker(OGR.deep), C = OGR.hide;
  const legDraw = (Lg, r) => { g.cap(Lg.Hp[0], Lg.Hp[1], 8.4, Lg.k[0], Lg.k[1], 6.6, r); g.cap(Lg.k[0], Lg.k[1], 6.2, Lg.an[0], Lg.an[1], 5, r); g.ell(Lg.toe[0] - 1.4, Lg.toe[1] - 1.3, 6.8, 3.0, r); for (let i = 0; i < 3; i++) g.ink(Lg.toe[0] + 4, Lg.toe[1] - 2.4 + i * 1.2, OGR.fold); };      // short and bowed, the feet broad and flat
  const armDraw = (A, r, far) => { g.cap(A.S[0], A.S[1], 8.6, A.e[0], A.e[1], 6.4, r); g.cap(A.e[0], A.e[1], 6.2, A.w[0], A.w[1], 5.2, r); g.ell(A.f[0], A.f[1], 5.4, 4.2, r);      // long, the hand wide and flat
    if (!far) { const d = dirOf(A.e, A.w); for (let i = 0; i < 4; i++) g.hair(A.f[0] - 3 + i * 2 + d[0] * 2, A.f[1] - 2 + d[1] * 2, A.f[0] - 2.4 + i * 2 + d[0] * 5, A.f[1] - 1 + d[1] * 5, r[0]); } };
  armDraw(AF, Hd, true); legDraw(LF, Hd);
  // the trunk: a great forward-carried barrel, the belly slung, a hump of muscle over the shoulders
  g.cap(B.Hp[0], B.Hp[1], 12, B.Sh[0], B.Sh[1], 14.5, C);
  g.ell(L(0.35, -4)[0], L(0.35, -4)[1] + (p.breath || 0) * 0.4, 12.5, 11, C);
  g.ell(L(0.92, 4)[0], L(0.92, 4)[1], 15, 12.5, C);
  // the head: small for the body, low and forward between the shoulders; a broad flat nose with wide nostrils, a small eye, a low ear
  const hc = [B.Hd[0], B.Hd[1]], jaw = p.jaw || 0;
  g.cap(B.Sh[0], B.Sh[1] + 1, 8, hc[0] - 1, hc[1], 6, C); g.ell(hc[0], hc[1], 7, 6.4, C);
  g.cap(hc[0] + 3, hc[1] + 2.2, 3.6, hc[0] + 7.4, hc[1] + 2.6 + jaw * 1.5, 3, OGR.hide);
  g.ell(hc[0] + 6.6, hc[1] - 0.3, 2.6, 2.1, OGR.deep); for (const dx of [5.6, 7.6]) g.ink(hc[0] + dx, hc[1] + 0.6, OGR.nose);      // the nose, its nostrils wide: it finds a cooking fire from far downwind
  g.dot(hc[0] + 3.4, hc[1] - 2.2, OGR.eye); g.ink(hc[0] + 2.6, hc[1] - 3.1, OGR.fold);      // the eye, small and dull: it sees movement, not detail
  g.hair(hc[0] + 3.6, hc[1] + 4.3 + jaw * 1.2, hc[0] + 7.6, hc[1] + 4.6 + jaw * 2.2, OGR.fold);
  g.ell(hc[0] - 2.6, hc[1] + 0.6, 1.6, 2.2, OGR.deep);
  { let q2 = 43; const r2 = () => (q2 = (q2 * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const a = L(0.35 + r2() * 0.65, -2 + r2() * 14); g.ink(a[0], a[1], r2() < 0.6 ? OGR.ash : OGR.hide[4]); } }      // ash on the hump and back, under the rag
  // the hood and rag: cloth dragged over the head and the hump from something it ate, the hem torn
  { const hz = [[hc[0] + 3.5, hc[1] - 6.5], [hc[0] - 3, hc[1] - 8], L(1.0, 15), L(0.78, 15.5), L(0.58, 13.5), L(0.54, 7), L(0.48, 11), L(0.42, 6), L(0.36, 10), L(0.33, 3), L(0.6, 1), L(0.9, -1), [hc[0] - 4, hc[1] + 2], [hc[0] - 1, hc[1] - 4]];
    g.poly(hz, OGR.rag, true); for (let i = 0; i < 5; i++) { const a = L(0.4 + i * 0.12, 4 + (i % 2) * 6), b = L(0.45 + i * 0.12, 11 + (i % 2) * 2); g.hair(a[0], a[1], b[0], b[1], OGR.rag[0]); } g.hair(hc[0] + 3.2, hc[1] - 6.2, hc[0] - 2.6, hc[1] - 7.6, OGR.rag[4]); }
  legDraw(LN, C);
  // the club: a stripped tree limb, pale where the bark is gone, stubs where the branches were taken off (new: its length and knots)
  { const f = AN.f; let a = p.ca; if (p.drag) { const c = Math.max(-1, Math.min(1, (gy - 1.6 - f[1]) / 36)); a = -Math.acos(c); }
    const tip = at(f, 36, a), mid = at(f, 20, a); g.cap(f[0], f[1], 1.9, mid[0], mid[1], 2.6, OGR.wood); g.cap(mid[0], mid[1], 2.6, tip[0], tip[1], 3.6, OGR.wood);
    for (const s of [0.35, 0.6, 0.82]) { const q = at(f, 36 * s, a), o = at(q, 3.2, a + 1.4); g.cap(q[0], q[1], 1.1, o[0], o[1], 0.7, OGR.wood); g.dot(q[0], q[1], OGR.wood[0]); }
    g.ell(tip[0], tip[1], 3.8, 3.4, OGR.wood); g.ink(tip[0] + 1, tip[1] - 1, OGR.wood[0]); g.ink(tip[0] - 1, tip[1] + 0.6, OGR.wood[1]);
    if (p.dust) for (let i = 0; i < 34; i++) { const aa = (i / 34) * Math.PI, d = 2 + (i % 7) * 1.6 * p.dust; g.dot(tip[0] + Math.cos(aa) * d, gy - 1 - Math.sin(aa) * d * 0.4, i % 3 ? OGR.ash : OGR.mud[2]); } }
  armDraw(AN, C, false);
  // the hide: folds across the trunk and the upper arm, ash on the hump, old mud on the legs and belly
  let q = 41; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) { const f = 0.12 + i * 0.09, a = L(f, 2 - (i % 3)), b = L(f + 0.03, -9 + (i % 2) * 2); g.hair(a[0], a[1], b[0], b[1], OGR.fold); g.hair(a[0] + 0.4, a[1] - 0.8, b[0] + 0.4, b[1] - 0.8, OGR.hide[3]); }
  for (let i = 0; i < 4; i++) { const t = 0.25 + i * 0.18, x = AN.S[0] + (AN.e[0] - AN.S[0]) * t, y = AN.S[1] + (AN.e[1] - AN.S[1]) * t; g.hair(x - 4, y, x + 4, y + 0.6, OGR.fold); }
  for (const Lg of [LN]) for (let i = 0; i < 40; i++) { const t = r(), x = Lg.k[0] + (Lg.an[0] - Lg.k[0]) * t + (r() - 0.5) * 6, y = Lg.k[1] + (Lg.an[1] - Lg.k[1]) * t + (r() - 0.5) * 4; g.ink(x, y, OGR.mud[r() < 0.5 ? 1 : 2]); }
  for (let i = 0; i < 24; i++) { const a = L(0.15 + r() * 0.3, -6 - r() * 6); g.ink(a[0], a[1], OGR.mud[2]); }
  return g;
}
const OGB = { lean: 0.88, crouch: 0, bob: 0, dx: -4, hN: 0.18, kN: 0.4, hF: -0.05, kF: 0.32, sN: 0.18, eN: -0.25, sF: 0.05, eF: -0.2, head: 0, jaw: 0, breath: 0, ca: 0, drag: 1, knuckle: 0, dust: 0 };
function ogreStand(t, ready) { const b = Math.sin(t * Math.PI * 2); return ready ? { ...OGB, breath: b, bob: b * 0.35, lean: 0.8 + b * 0.03, head: 0.35 + b * 0.15, jaw: 0.3 + Math.max(0, b) * 0.3, sN: 0.5, eN: 0.6, drag: 0, ca: 2.4, sF: 0.25, eF: 0.1 } : { ...OGB, breath: b, bob: b * 0.3, head: 0.1 * b }; }      // idle, the club dragging; roused, the head up and the nose working, the club up
function ogreWalk(t) { const a = t * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return { ...OGB, lean: 1.0 + Math.sin(a * 2) * 0.04, hN: 0.18 + s * 0.38, kN: 0.35 + Math.max(0, c) * 0.5, hF: -0.02 - s * 0.38, kF: 0.35 + Math.max(0, -c) * 0.5, sF: 0.42 + s * 0.3, eF: 0.0, sN: 0.2 - s * 0.12, eN: -0.15, knuckle: 1, bob: -Math.abs(Math.sin(a * 2)) * 1.1, head: 0.1 }; }      // a shamble on the far knuckles, the club dragged
function ogreAttack(t) { const r = ogreStand(0, true), up = { ...r, lean: 0.6, sN: 2.7, eN: -0.9, ca: 4.4, head: 0.5, jaw: 0.6, crouch: -1, sF: 0.9, eF: 0.4, dx: -8 };
  return between([r, { ...r, lean: 0.7, sN: 2.0, eN: -0.3, ca: 3.9, head: 0.45, dx: -6 }, up, { ...up, sN: 2.85, eN: -1.0, ca: 4.55, lean: 0.55 }, { ...r, dx: -2, lean: 1.1, sN: 1.25, eN: 0.05, ca: 1.35, crouch: 2.5, head: -0.2, jaw: 0.8, dust: 1, sF: 0.6 }, { ...r, dx: -1.5, lean: 1.15, sN: 1.1, eN: 0, ca: 1.42, crouch: 3, dust: 0.6 }, r], t); }      // the limb up behind it and over, and down: mid-swing nothing short of a wall stops it
function ogreHurt(t) { const r = ogreStand(0, true); return between([r, r, { ...r, dx: -1.5, lean: 0.5, head: 0.7, jaw: 0.9, sF: 0.7 }, { ...r, dx: -0.6, lean: 0.6, head: 0.4 }, r], t); }      // it feels pain late
function ogreFall(t) { const r = ogreStand(0, true), down = { ...r, dx: -22, lean: 1.45, crouch: 10, hN: 1.2, kN: 1.6, hF: 1.0, kF: 1.7, sN: 1.5, eN: -0.1, sF: 1.4, eF: -0.1, head: -0.3, jaw: 0.4, ca: 1.5, breath: 0 };
  return between([r, { ...r, dx: -2, lean: 0.4, head: 0.9, jaw: 1 }, { ...r, lean: 1.0, crouch: 5, hN: 0.8, kN: 1.4, hF: 0.6, kF: 1.5, sN: 1.0, sF: 0.9, ca: 1.2 }, { ...down, dx: -14, crouch: 8, lean: 1.3 }, down, down], t); }      // down onto its knees, then its hands, then its face
const NEW_KINDS = { ogre: { fig: ogreFig, stand: ogreStand, walk: ogreWalk, attack: ogreAttack, hurt: ogreHurt, fall: ogreFall, fw: 256, fh: 224 }, boar: { fig: boarFig, stand: boarStand, walk: boarWalk, attack: boarAttack, hurt: boarHurt, fall: boarFall, fw: 192, fh: 176 }, rook: { fig: rookFig, stand: rookStand, walk: rookWalk, attack: rookAttack, hurt: rookHurt, fall: rookFall, fw: 96, fh: 80 }, fluecowl: { fig: cowlFig, stand: cowlStand, walk: cowlWalk, attack: cowlAttack, hurt: cowlHurt, fall: cowlFall, fw: 192, fh: 176 }, sinkbreath: { fig: sinkFig, stand: sinkStand, walk: sinkWalk, attack: sinkAttack, hurt: sinkHurt, fall: sinkFall, fw: 192, fh: 176 }, clapperhang: { fig: clapFig, stand: clapStand, walk: clapWalk, attack: clapAttack, hurt: clapHurt, fall: clapFall, fw: 192, fh: 176 }, slabfleece: { fig: slabFig, stand: slabStand, walk: slabWalk, attack: slabAttack, hurt: slabHurt, fall: slabFall, fw: 192, fh: 176 } };
export const ANIM = { idle: [0, 16], ready: [16, 16], walk: [32, 22], attack: [54, 20], hurt: [74, 18], fall: [92, 24] }, FRAMES = 116, SHEET_COLS = 16, SHEET_ROWS = 8;
// Baked sheets: figures made in the bake workshop (tools/bake, Godot) and committed as plain PNGs in the game's sheet
// layout, with a small JSON of their frame size. loadBaked() reads them once; sheet() then hands them out like any
// drawn sheet. A kind with no baked file is drawn here as before.
export const BAKED = ['gravenback'];
const BAKED_SHEETS = {};
export async function loadBaked() {
  await Promise.all(BAKED.map(async (k) => { try {
    const meta = await (await fetch(`art/baked/${k}.json`)).json(), img = new Image(); img.src = `art/baked/${k}.png`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
    BAKED_SHEETS[k] = { canvas: c, fw: meta.fw, fh: meta.fh, n: meta.frames, baked: true };
  } catch (e) { /* not there: the kind is not drawn */ } }));
  return Object.keys(BAKED_SHEETS); }
export const isBaked = (kind) => !!BAKED_SHEETS[kind];
export function sheet(kind) {
  if (BAKED_SHEETS[kind]) return BAKED_SHEETS[kind];
  const NEW3 = NEW_KINDS[kind] || null, isDog = kind === 'greymaw' || kind === 'greymaw-yellow', DOG0 = DOGR, yel = kind === 'greymaw-yellow', isTroll = kind === 'troll', isCrw = kind === 'crawler', isGob = kind === 'goblin', isOrk = kind.startsWith('ork'), folk = kind.startsWith('folk-'), who = isOrk ? 'ork' : folk ? 'edda' : kind === 'lew-bare' ? 'lew' : kind; BARE = kind === 'lew-bare'; FOLK = folk ? FOLKS()[kind.slice(5)] || FOLKS().a : null; const fw = NEW3 ? NEW3.fw : isTroll ? 256 : isOrk ? 224 : 192, fh = NEW3 ? NEW3.fh : isTroll ? 208 : isOrk ? 200 : 176;
  if (yel) { DOGR = DOGR_YELLOW; DOGW = true; } const c = document.createElement('canvas'); c.width = fw * SHEET_COLS; c.height = fh * SHEET_ROWS; const ctx = c.getContext('2d');
  const draw = (p) => NEW3 ? NEW3.fig(p) : isCrw ? crawlerFig(p) : isTroll ? trollFig(p) : isDog ? dogFig(p) : isGob ? goblinFig(p) : isOrk ? orkFig(kind === 'ork-shield' ? 'shield' : kind === 'ork-bare' ? 'bare' : 'cleaver', p) : person(who, p);
  const put = (i, p) => { const g = draw(p); g.softOutline(); g.blit(ctx, (i % SHEET_COLS) * fw, Math.floor(i / SHEET_COLS) * fh); };
  for (const [name, [s, n]] of Object.entries(ANIM)) for (let i = 0; i < n; i++) { const t = name === 'idle' || name === 'ready' || name === 'walk' ? i / n : i / (n - 1);
    put(s + i, NEW3 ? (name === 'idle' ? NEW3.stand(t, false) : name === 'ready' ? NEW3.stand(t, true) : NEW3[name](t)) : isCrw ? (name === 'idle' ? crawlerStand(t, false) : name === 'ready' ? crawlerStand(t, true) : name === 'walk' ? crawlerWalk(t) : name === 'attack' ? crawlerAttack(t) : name === 'hurt' ? crawlerHurt(t) : crawlerFall(t)) : isTroll ? (name === 'idle' ? trollStand(t, false) : name === 'ready' ? trollStand(t, true) : name === 'walk' ? trollWalk(t) : name === 'attack' ? trollAttack(t) : name === 'hurt' ? trollHurt(t) : trollFall(t)) : isDog ? (name === 'idle' ? dogStand(t, false) : name === 'ready' ? dogStand(t, true) : name === 'walk' ? dogWalk(t) : name === 'attack' ? dogAttack(t) : name === 'hurt' ? dogHurt(t) : dogFall(t)) : name === 'idle' ? stand(who, t, false) : name === 'ready' ? stand(who, t, true) : name === 'walk' ? walkPose(who, t) : name === 'attack' ? attackPose(who, t) : name === 'hurt' ? hurtPose(who, t) : fallPose(who, t)); }
  FOLK = null; BARE = false; DOGR = DOG0; DOGW = false; return { canvas: c, fw, fh, n: FRAMES };
}

export function reedTuft(seed) {
  const g = new Grid(20, 28); let s = seed * 9973 + 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) { const x = 3 + r() * 14, h = 10 + r() * 16, lean = (r() - 0.5) * 6, c = PAL.reed[Math.floor(r() * 3)]; g.line(x, 27, x + lean, 27 - h, c); if (r() < 0.45) g.flat(Math.round(x + lean), Math.round(27 - h), 1, 3, '#3b2c22'); }
  g.outline('#1b1f1a'); const c = document.createElement('canvas'); c.width = 20; c.height = 28; g.paint(c.getContext('2d'), 0, 0); return c;
}
export function heronPic() {
  const g = new Grid(16, 30), H = PAL.heron; g.line(7, 29, 7, 19, '#2a2d2f'); g.line(9, 29, 9, 19, '#2a2d2f'); g.box(4, 12, 8, 8, H); g.flat(3, 15, 2, 5, H[0]);
  g.line(10, 12, 11, 5, H[1], true); g.box(10, 2, 4, 3, H); g.line(14, 3, 15, 4, '#c9a24a'); g.set(12, 3, INK); g.flat(9, 2, 2, 1, '#2a2d2f');
  g.outline(); const c = document.createElement('canvas'); c.width = 16; c.height = 30; g.paint(c.getContext('2d'), 0, 0); return c;
}

// ground and stone: small tiles, repeated, kept sharp
// Ground and wall textures, at the same fineness as the figures (about 1.5 cm to the pixel on the road). Every stone is
// laid one at a time: its own colour, a lit top-left edge and a shadowed bottom-right, grain, wear, and now and then a
// crack; the joints hold dirt, ash and a little moss. All of them wrap, so they tile without a seam.
export function tile(kind, size) {
  size = size || { road: 256, rubble: 128, grit: 128, wood: 64, mud: 64 }[kind] || 64;
  const c = document.createElement('canvas'); c.width = c.height = size; const ctx = c.getContext('2d'), im = ctx.createImageData(size, size), D = im.data; let s = kind.length * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const px = (i, j, col, k = 1) => { i = ((i % size) + size) % size; j = ((j % size) + size) % size; const o = (j * size + i) * 4; D[o] = Math.max(0, Math.min(255, col[0] * k)); D[o + 1] = Math.max(0, Math.min(255, col[1] * k)); D[o + 2] = Math.max(0, Math.min(255, col[2] * k)); D[o + 3] = 255; };
  const get = (i, j) => { i = ((i % size) + size) % size; j = ((j % size) + size) % size; const o = (j * size + i) * 4; return [D[o], D[o + 1], D[o + 2]]; };
  const grain = (i, j) => Math.sin(i * 0.9 + j * 1.7) * Math.sin(i * 0.23 - j * 0.31) * 0.5 + (r() - 0.5);
  const stone = (x0, y0, w, h, base, joint) => { const tint = 0.86 + r() * 0.3, worn = r() < 0.3, chip = r() < 0.25 ? Math.floor(r() * 4) : -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const edge = Math.min(i, j, w - 1 - i, h - 1 - j); let k = tint + grain(x0 + i, y0 + j) * 0.07;
      if (edge === 0) { px(x0 + i, y0 + j, joint, 0.85 + r() * 0.3); continue; }
      if (edge === 1) k *= (i === 1 || j === 1) ? 1.16 : 0.8; else if (edge === 2) k *= (i === 2 || j === 2) ? 1.06 : 0.92;
      if (worn) { const u = (i / w - 0.5), v = (j / h - 0.5); k *= 1.1 - (u * u + v * v) * 0.5; }
      if (chip >= 0) { const cx = chip & 1 ? w - 2 : 1, cy = chip & 2 ? h - 2 : 1; if (Math.abs(i - cx) + Math.abs(j - cy) < 4 + (r() < 0.3 ? 1 : 0)) k *= 0.62; }
      px(x0 + i, y0 + j, base, k); }
    if (r() < 0.16 && w > 8) { let cx = x0 + 2 + r() * (w - 4), cy = y0 + 1; for (; cy < y0 + h - 1; cy++) { cx += r() < 0.5 ? (r() < 0.5 ? -1 : 1) : 0; if (cx > x0 + 1 && cx < x0 + w - 2) { px(Math.round(cx), cy, base, 0.5); px(Math.round(cx) + 1, cy, base, 1.12); } } } };
  const courses = (rowH, wMin, wMax, pal, joint) => { for (let row = 0; row * rowH < size; row++) { let x = Math.floor(r() * wMax); const start = x; while (x < start + size) { let w = wMin + Math.floor(r() * (wMax - wMin)); if (start + size - (x + w) < wMin) w = start + size - x; stone(x, row * rowH, w, rowH, pal[Math.floor(r() * pal.length)], joint); x += w; } } };
  const scatter = (n, col, k0, k1, long) => { for (let q = 0; q < n; q++) { const i = Math.floor(r() * size), j = Math.floor(r() * size), L = 1 + Math.floor(r() * long); for (let t = 0; t < L; t++) px(i + t, j, col, k0 + r() * (k1 - k0)); } };
  if (kind === 'road') { courses(16, 17, 36, [[96, 92, 85], [104, 100, 92], [88, 86, 82], [110, 104, 93], [92, 94, 96], [100, 93, 84]], [40, 37, 33]);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const g = get(i, j); if (g[0] < 52) { const q = r(); if (q < 0.1) px(i, j, [70, 82, 58]); else if (q < 0.22) px(i, j, [150, 146, 138]); } }       // moss and ash in the joints
    for (let b = 0; b < 14; b++) { const cx = r() * size, cy = r() * size, rad = 10 + r() * 22, dk = r() < 0.6; for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) { const d = Math.hypot(i, j) / rad; if (d < 1 && r() > d * d) { const g = get(Math.round(cx + i), Math.round(cy + j)); px(Math.round(cx + i), Math.round(cy + j), g, dk ? 0.86 : 1.09); } } }   // damp, and dry ash
    scatter(500, [170, 166, 156], 0.8, 1.0, 2); scatter(380, [40, 38, 35], 0.8, 1.1, 2); }
  else if (kind === 'grit') { courses(22, 30, 58, [[98, 101, 105], [108, 111, 114], [90, 93, 98], [112, 112, 110], [96, 98, 96]], [46, 47, 50]);
    for (let q = 0; q < 26; q++) { const i = Math.floor(r() * size), j0 = Math.floor(r() * size), L = 12 + r() * 40; for (let t = 0; t < L; t++) { const g = get(i, j0 + t); px(i, j0 + t, g, 0.8 + t / L * 0.16); if (r() < 0.5) px(i + 1, j0 + t, get(i + 1, j0 + t), 0.9); } }    // rain streaks
    for (let b = 0; b < 9; b++) { const cx = r() * size, cy = r() * size, rad = 4 + r() * 9; for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (Math.hypot(i, j) < rad * (0.6 + r() * 0.5)) px(Math.round(cx + i), Math.round(cy + j), r() < 0.5 ? [118, 122, 96] : [96, 104, 84], 0.9 + r() * 0.2); }                 // lichen
    scatter(260, [150, 153, 156], 0.85, 1.05, 2); scatter(260, [50, 52, 56], 0.8, 1.1, 1); }
  else if (kind === 'rubble' || kind === 'mud') { const n = kind === 'mud' ? 30 : 74, pts = []; for (let q = 0; q < n; q++) pts.push([r() * size, r() * size, 0.8 + r() * 0.4, Math.floor(r() * 5)]);
    const pal = kind === 'mud' ? [[52, 48, 41], [60, 56, 47], [45, 42, 37], [66, 60, 50], [56, 52, 46]] : [[86, 83, 77], [98, 94, 86], [74, 72, 68], [104, 98, 88], [82, 84, 84]];
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { let d1 = 1e9, d2 = 1e9, b = null, bx = 0, by = 0; for (const p of pts) { let dx = Math.abs(i - p[0]), dy = Math.abs(j - p[1]); const sx = i < p[0] ? -1 : 1, sy = j < p[1] ? -1 : 1; let ddx = dx, ddy = dy; if (dx > size / 2) ddx = dx - size; if (dy > size / 2) ddy = dy - size; const d = Math.hypot(ddx, ddy * 1.25); if (d < d1) { d2 = d1; d1 = d; b = p; bx = ddx * sx; by = ddy * sy; } else if (d < d2) d2 = d; }
      const gap = d2 - d1; if (gap < 1.6) { px(i, j, [46, 44, 40], 0.8 + r() * 0.4); continue; } const sh = (bx * -0.62 + by * -0.78) / 9; px(i, j, pal[b[3]], b[2] * (1 + Math.max(-0.3, Math.min(0.26, sh))) * (gap < 3.2 ? 0.82 : 1) + grain(i, j) * 0.05); }
    scatter(kind === 'mud' ? 60 : 180, [150, 146, 138], 0.8, 1, 2); if (kind === 'rubble') for (let q = 0; q < 160; q++) px(Math.floor(r() * size), Math.floor(r() * size), [72, 84, 60], 0.8 + r() * 0.4); }
  else if (kind === 'wood') { for (let j = 0; j < size; j++) { const plank = Math.floor(j / 16), off = plank * 37; for (let i = 0; i < size; i++) { const jj = j % 16; let k = 0.9 + Math.sin((i + off) * 0.11 + Math.sin((i + off) * 0.031 + jj * 0.5) * 2.2) * 0.1 + (r() - 0.5) * 0.08; if (jj === 0) k = 0.45; else if (jj === 1) k *= 1.14; else if (jj === 15) k *= 0.8; px(i, j, [104, 78, 56], k); } }
    for (let q = 0; q < 5; q++) { const cx = r() * size, cy = Math.floor(r() * 4) * 16 + 5 + r() * 6; for (let a = 0; a < 6.3; a += 0.2) for (let rr = 1; rr < 4; rr++) px(Math.round(cx + Math.cos(a) * rr * 1.5), Math.round(cy + Math.sin(a) * rr), [104, 78, 56], rr % 2 ? 0.6 : 0.85); px(Math.round(cx), Math.round(cy), [40, 28, 20]); }
    scatter(40, [30, 22, 16], 0.8, 1.1, 9); }
  else { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) px(i, j, [60, 58, 54], 0.85 + r() * 0.3); }
  ctx.putImageData(im, 0, 0); return c;
}
