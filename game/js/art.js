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

// pose: {step: 0..3 or -1, bob, act: 'idle'|'walk'|'a0'|'a1'|'hurt', back}
function legs(g, cx, gy, w, len, p, r, gap = 1) {
  const lift = [[1, 0], [0, 0], [0, 1], [0, 0]][p.step < 0 ? 1 : p.step], sh = p.step === 0 ? -1 : p.step === 2 ? 1 : 0;
  [[cx - gap - w + 1 - (sh > 0 ? 1 : 0), lift[0]], [cx + gap + (sh < 0 ? 1 : 0), lift[1]]].forEach(([x, up]) => { g.box(x, gy - len + 1 - up, w, len - 3, r); g.box(x, gy - 2 - up, w, 3, PAL.boot); });
}
function head(g, cx, y, w, p, hair, o = {}) {
  g.box(cx - w / 2, y, w, 9, PAL.skin);
  g.flat(cx - w / 2, y, w, o.hood ? 4 : 3, hair[1]); g.flat(cx - w / 2, y, 1, 6, hair[0]); g.flat(cx + w / 2 - 1, y, 1, 6, hair[0]); g.flat(cx - w / 2 + 1, y, w - 2, 1, hair[2]);
  if (p.back) { g.box(cx - w / 2, y, w, 8, hair); return; }
  g.set(cx - 2, y + 5, INK); g.set(cx + 1, y + 5, INK);
  if (o.scarf) { g.flat(cx - w / 2, y + 6, w, 3, o.scarf[1]); g.flat(cx - w / 2, y + 8, w, 1, o.scarf[0]); }
  if (o.beard) g.flat(cx - 2, y + 7, 4, 2, hair[1]);
}

function human(who, p) {
  const g = new Grid(32, 40), cx = 16, gy = 37, b = p.bob ? 1 : 0, big = who === 'merrick' ? 1 : 0, lean = p.act === 'hurt' ? -1 : p.act === 'a1' ? 1 : 0;
  const swing = p.step === 0 ? 1 : p.step === 2 ? -1 : 0, X = cx + lean;
  if (who === 'rafe') {
    if (!p.back) g.box(X - 6, 17 + b, 12, 15, PAL.cloak);
    legs(g, cx, gy, 3, 10, p, PAL.watch);
    g.box(X - 5, 17 + b, 10, 12, PAL.watch); g.flat(X - 5, 26 + b, 10, 1, PAL.boot[1]); g.set(X, 26 + b, PAL.steel[2]);
    g.box(X - 7, 18 + b + swing, 2, 9, PAL.watch); g.set(X - 7, 27 + b + swing, PAL.skin[1]); g.set(X - 6, 27 + b + swing, PAL.skin[1]);
    head(g, X, 8 + b, 8, p, PAL.hair);
    if (p.back) { g.box(X - 6, 17 + b, 12, 15, PAL.cloak); g.disc(X, 23 + b, 4, PAL.wood); g.set(X, 23 + b, PAL.steel[2]); head(g, X, 8 + b, 8, p, PAL.hair); }
    if (p.act === 'a0') { g.box(X + 5, 19 + b, 3, 2, PAL.watch); g.line(X + 8, 20 + b, X + 14, 19 + b, PAL.steel[2]); g.set(X + 8, 21 + b, PAL.wood[2]); }
    else if (p.act === 'a1') { g.box(X + 5, 20 + b, 5, 2, PAL.watch); g.line(X + 10, 21 + b, X + 15, 21 + b, PAL.steel[2]); g.line(X + 10, 20 + b, X + 13, 20 + b, PAL.steel[1]); g.set(X + 9, 22 + b, PAL.wood[2]); }
    else { g.box(X + 5, 18 + b - swing, 2, 9, PAL.watch); g.set(X + 5, 27 + b - swing, PAL.skin[1]); g.line(X + 7, 27 + b - swing, X + 9, 35 + b - swing, PAL.steel[1]); g.set(X + 6, 27 + b - swing, PAL.wood[2]); }
  }
  if (who === 'merrick') {
    legs(g, cx, gy, 4, 10, p, PAL.jack, 1);
    g.box(X - 7, 16 + b, 14, 13, PAL.jack); g.flat(X - 7, 26 + b, 14, 1, PAL.boot[0]); for (let i = -5; i <= 5; i += 3) g.set(X + i, 20 + b, PAL.jack[0]), g.set(X + i, 23 + b, PAL.jack[0]);
    g.box(X - 9, 17 + b + swing, 3, 10, PAL.jack); g.flat(X - 9, 26 + b + swing, 3, 1, PAL.skin[1]);
    head(g, X, 6 + b, 10, p, PAL.grey, { scarf: PAL.rust });
    if (p.back) g.flat(X - 5, 12 + b, 10, 3, PAL.rust[1]);
    const bill = (x0, y0, x1, y1) => { g.line(x0, y0, x1, y1, PAL.wood[1]); const dx = Math.sign(x1 - x0) || 1; g.flat(x1, y1 - 1, 1, 5, PAL.steel[2]); g.flat(x1 + dx, y1, 2, 3, PAL.steel[1]); g.set(x1 + dx * 2, y1 + 3, PAL.steel[2]); g.set(x1, y1 - 2, PAL.steel[2]); };
    if (p.act === 'a0') { g.box(X + 6, 16 + b, 3, 6, PAL.jack); bill(X + 3, 30 + b, X + 9, 4 + b); }
    else if (p.act === 'a1') { g.box(X + 6, 18 + b, 5, 3, PAL.jack); bill(X - 2, 26 + b, X + 14, 12 + b); }
    else { g.box(X + 6, 17 + b - swing, 3, 10, PAL.jack); g.flat(X + 6, 26 + b - swing, 3, 1, PAL.skin[1]); bill(X + 9, 36, X + 9, 2 + b); }
  }
  if (who === 'edda') {
    legs(g, cx, gy, 3, 9, p, PAL.wool);
    g.box(X - 6, 18 + b, 12, 12, PAL.wool); g.box(X - 4, 21 + b, 8, 11, PAL.apron);
    g.box(X - 8, 19 + b + swing, 2, 9, PAL.wool); g.set(X - 8, 28 + b + swing, PAL.skin[1]); g.set(X - 7, 28 + b + swing, PAL.skin[1]);
    head(g, X, 9 + b, 8, p, PAL.ochre, { hood: true }); g.flat(X - 5, 12 + b, 1, 5, PAL.ochre[0]); g.flat(X + 4, 12 + b, 1, 5, PAL.ochre[0]);
    const maul = (x0, y0, x1, y1) => { g.line(x0, y0, x1, y1, PAL.wood[2]); g.box(x1 - 2, y1 - 2, 6, 4, PAL.iron); };
    if (p.act === 'a0') { g.box(X + 5, 12 + b, 2, 8, PAL.wool); maul(X + 6, 14 + b, X + 3, 2); }
    else if (p.act === 'a1') { g.box(X + 5, 20 + b, 4, 2, PAL.wool); maul(X + 8, 21 + b, X + 12, 30 + b); }
    else { g.box(X + 6, 19 + b - swing, 2, 9, PAL.wool); g.set(X + 6, 28 + b - swing, PAL.skin[1]); maul(X + 6, 27 + b, X + 10, 9 + b); }
    if (p.back) g.box(X - 4, 30 + b, 8, 2, PAL.apron);
  }
  return g;
}

function ork(kind, p) {
  const g = new Grid(40, 48), cx = 20, gy = 45, b = p.bob ? 1 : 0, lean = p.act === 'hurt' ? -1 : p.act === 'a1' ? 2 : 0, X = cx + lean;
  const swing = p.step === 0 ? 1 : p.step === 2 ? -1 : 0;
  legs(g, cx, gy, 5, 10, p, PAL.ork, 1);
  g.box(X - 8, 20 + b, 16, 16, PAL.hide); g.box(X - 9, 19 + b, 18, 5, PAL.hide); g.flat(X - 6, 33 + b, 12, 1, PAL.boot[0]);
  for (let i = -6; i <= 6; i += 4) g.set(X + i, 27 + b, PAL.hide[0]);
  g.box(X - 11, 21 + b + swing, 3, 15, PAL.ork);
  // head: low between the shoulders, jaw wider than the skull
  g.box(X - 5, 10 + b, 10, 8, PAL.ork); g.box(X - 6, 15 + b, 12, 6, PAL.ork);
  if (!p.back) { g.set(X - 3, 14 + b, '#d8c98a'); g.set(X + 2, 14 + b, '#d8c98a'); g.flat(X - 4, 18 + b, 8, 1, PAL.ork[0]); g.set(X - 4, 17 + b, PAL.tooth[1]); g.set(X + 3, 17 + b, PAL.tooth[1]); g.set(X - 4, 16 + b, PAL.tooth[2]); g.set(X + 3, 16 + b, PAL.tooth[2]); if (kind === 'shield') g.flat(X - 5, 19 + b, 10, 2, PAL.grey[1]); }
  const cleaver = (hx, hy, up) => { g.line(hx, hy, hx + (up ? 0 : 5), hy - (up ? 5 : 0), PAL.wood[1]); if (up) g.box(hx - 1, hy - 13, 5, 8, PAL.steel); else g.box(hx + 5, hy - 2, 8, 5, PAL.steel); };
  if (p.act === 'a0') { g.box(X + 8, 12 + b, 3, 12, PAL.ork); cleaver(X + 9, 12 + b, true); }
  else if (p.act === 'a1') { g.box(X + 8, 22 + b, 6, 3, PAL.ork); cleaver(X + 13, 24 + b, false); }
  else { g.box(X + 8, 21 + b - swing, 3, 13, PAL.ork); cleaver(X + 9, 33 + b - swing, true); }
  if (kind === 'shield' && !p.noShield) { const sx = p.back ? X + 2 : X - 8; g.disc(sx, 27 + b, 7, PAL.wood); g.disc(sx, 27 + b, 2, PAL.steel); for (let a = 0; a < 8; a++) g.set(sx + Math.round(Math.cos(a * 0.785) * 6), 27 + b + Math.round(Math.sin(a * 0.785) * 6), PAL.iron[2]); }
  return g;
}

// one sheet per figure: 2 rows (front, back) x 10 columns
export const COLS = { idle0: 0, idle1: 1, walk0: 2, walk1: 3, walk2: 4, walk3: 5, a0: 6, a1: 7, hurt: 8, down: 9 };
export function sheet(who) {
  const isOrk = who.startsWith('ork'), fw = isOrk ? 40 : 32, fh = isOrk ? 48 : 40;
  const c = document.createElement('canvas'); c.width = fw * 10; c.height = fh * 2; const ctx = c.getContext('2d');
  const draw = (p) => isOrk ? ork(who === 'ork-shield' || who === 'ork-bare' ? 'shield' : 'cleaver', { ...p, noShield: who === 'ork-bare' }) : human(who, p);
  for (let row = 0; row < 2; row++) {
    const back = row === 1, poses = [{ step: -1 }, { step: -1, bob: 1 }, { step: 0 }, { step: 1, bob: 1 }, { step: 2 }, { step: 3, bob: 1 }, { step: -1, act: 'a0' }, { step: 2, act: 'a1' }, { step: -1, act: 'hurt' }];
    poses.forEach((p, i) => { const g = draw({ ...p, back }); g.outline(); g.paint(ctx, i * fw, row * fh); });
    const d = draw({ step: -1, back }).lying(); d.outline(); d.paint(ctx, 9 * fw, row * fh);
  }
  return { canvas: c, fw, fh };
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
export function tile(kind, size = 64) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); let s = kind.length * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const P = { road: ['#4f4d48', '#5d5a54', '#6a665e', '#77736a'], rubble: ['#3b3a37', '#4a4843', '#5a564f', '#69655c'], grit: ['#54565a', '#63666a', '#72767a', '#84888b'], mud: ['#2b2a26', '#35332d', '#3f3c34', '#4a463c'] }[kind];
  x.fillStyle = P[1]; x.fillRect(0, 0, size, size);
  if (kind === 'road') { for (let row = 0; row < 8; row++) { let px = (row % 2) * -5; while (px < size) { const w = 7 + Math.floor(r() * 7); x.fillStyle = P[1 + Math.floor(r() * 3)]; x.fillRect(px, row * 8, w, 7); x.fillStyle = P[0]; x.fillRect(px + w, row * 8, 1, 8); px += w + 1; } x.fillStyle = P[0]; x.fillRect(0, row * 8 + 7, size, 1); }
    x.fillStyle = 'rgba(30,28,25,.35)'; x.fillRect(0, 20, size, 3); x.fillRect(0, 42, size, 3); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(160,158,150,.25)'; x.fillRect(Math.floor(r() * size), Math.floor(r() * size), 1 + Math.floor(r() * 2), 1); } }
  else if (kind === 'grit') { for (let row = 0; row < 6; row++) { let px = (row % 2) * -9; while (px < size) { const w = 14 + Math.floor(r() * 8); x.fillStyle = P[1 + Math.floor(r() * 3)]; x.fillRect(px, row * 11, w, 10); px += w + 1; } x.fillStyle = P[0]; x.fillRect(0, row * 11 + 10, size, 1); } for (let i = 0; i < 90; i++) { x.fillStyle = r() < 0.5 ? P[0] : P[3]; x.fillRect(Math.floor(r() * size), Math.floor(r() * size), 1, 1 + Math.floor(r() * 3)); } }
  else for (let i = 0; i < 260; i++) { x.fillStyle = P[Math.floor(r() * 4)]; const w = 2 + Math.floor(r() * 6); x.fillRect(Math.floor(r() * size), Math.floor(r() * size), w, 2 + Math.floor(r() * 4)); }
  return c;
}
