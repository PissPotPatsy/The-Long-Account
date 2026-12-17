// Words and pictures cut, painted or chalked on the Bell Road's walls (sitting 108). Each painter returns a 2D canvas;
// region.js turns it into a texture and lays it where the lore puts the thing. Every painter has its own dice, so
// nothing else in the world moves. What each text says is the lore's where the lore gives it, and new where marked.

const rng = (seed) => { let q = seed % 2147483647 || 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
const FONTS = { serif: 'bold %px Georgia, serif', sans: 'bold %px Arial, Helvetica, sans-serif', italic: 'italic bold %px Georgia, serif', thin: '%px Georgia, serif' };
const font = (f, s) => (FONTS[f] || FONTS.serif).replace('%', s);

// a cut stroke: the lit lower lip of the groove, then the groove itself
function cutPath(g, draw, w, a = 0.88) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(1.6, 2.2); g.strokeStyle = `rgba(226,220,206,${0.34 * a})`; g.lineWidth = w * 0.7; g.beginPath(); draw(); g.stroke(); g.restore();
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = `rgba(24,20,17,${a})`; g.lineWidth = w; g.beginPath(); draw(); g.stroke(); g.restore(); }
function cutText(g, t, x, y, s, f = 'serif', a = 0.88, rot = 0, maxW) { g.save(); g.translate(x, y); g.rotate(rot); g.font = font(f, s); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = `rgba(226,220,206,${0.36 * a})`; g.fillText(t, 1.5, 2.2, maxW); g.fillStyle = `rgba(24,20,17,${a})`; g.fillText(t, 0, 0, maxW); g.restore(); }

// ---- the Roofed Mile's travellers' walls (lore/atlas/3-the-bell-road.md: "centuries of names, dates and marks cut into
// the inner wall: a boat, a hand, a list of a family's children with ages, a cart"). Every name, date and line here is
// new, each name checked against lore/ and data/looks/. The older cuts count by the quays' years of the Compact (Y.;
// new: that the road's carriers did), the later ones by S. Four panels, one to a recess.
export const MILE_CUTS = [
  [{ t: 'JANNA MOSSOP', x: 0.24, y: 0.16, s: 44, f: 'serif', a: 0.5, r: -0.03 }, { t: 'Y.302', x: 0.24, y: 0.28, s: 32, a: 0.45 },
    { mark: 'boat', x: 0.66, y: 0.3 }, { t: 'SIMKIN ORRY, BOATMAN', x: 0.66, y: 0.58, s: 32, f: 'sans', a: 0.7 }, { t: 'FOR THE SALT   Y.344', x: 0.66, y: 0.7, s: 28, f: 'sans', a: 0.7 },
    { t: 'AMICE + TOLLY', x: 0.27, y: 0.52, s: 36, f: 'italic', r: 0.04 }, { t: 'Y.371', x: 0.27, y: 0.63, s: 26, f: 'italic' }, { t: 'H.K.', x: 0.12, y: 0.86, s: 30, a: 0.4 }, { t: 'R.B.', x: 0.44, y: 0.9, s: 26, a: 0.55 }],
  [{ t: 'THE BARROWBY CHILDREN', x: 0.33, y: 0.12, s: 36, f: 'serif' }, { t: 'ISOLT  9', x: 0.3, y: 0.28, s: 34 }, { t: 'PERKIN  7', x: 0.3, y: 0.41, s: 34 }, { t: 'ALSON  5', x: 0.3, y: 0.54, s: 34 }, { t: 'BENNET  2', x: 0.3, y: 0.67, s: 34 }, { t: 'S.1', x: 0.3, y: 0.82, s: 30 },
    { mark: 'tally', n: 9, x: 0.74, y: 0.22 }, { t: 'WE WAITED HERE FOR THE THAW', x: 0.75, y: 0.56, s: 26, f: 'sans', r: -0.02 }, { t: 'S.2', x: 0.75, y: 0.67, s: 26, f: 'sans' }, { t: 'W.', x: 0.9, y: 0.88, s: 30, a: 0.5 }],
  [{ mark: 'hand', x: 0.24, y: 0.42 }, { t: 'NELL CRANNOCK', x: 0.24, y: 0.8, s: 32, f: 'italic' }, { t: 'HER HAND   S.3', x: 0.24, y: 0.91, s: 24, f: 'italic' },
    { t: 'NINE OF US.', x: 0.7, y: 0.2, s: 36, f: 'sans' }, { t: 'SEVEN WENT ON.', x: 0.7, y: 0.33, s: 36, f: 'sans' }, { t: 'S.11', x: 0.7, y: 0.45, s: 30, f: 'sans' }, { t: 'SAINT VEY KEEP US', x: 0.68, y: 0.74, s: 30, f: 'serif', a: 0.75, r: 0.02 }],
  [{ mark: 'cart', x: 0.27, y: 0.32 }, { t: 'GIB SKELTON & HIS CART', x: 0.28, y: 0.62, s: 30, f: 'serif' }, { mark: 'tally', n: 22, x: 0.28, y: 0.74 },
    { t: 'CUTHBERT GARROW, DROVER', x: 0.73, y: 0.16, s: 28, f: 'sans' }, { t: 'S.19', x: 0.73, y: 0.27, s: 28, f: 'sans' }, { t: 'MALKIN THORLEY', x: 0.74, y: 0.5, s: 32, f: 'italic' }, { t: 'S.26', x: 0.74, y: 0.61, s: 26, f: 'italic' }, { t: 'HEW ELLERBY   Y.298', x: 0.72, y: 0.86, s: 26, a: 0.42 }]];

function mileMark(g, m, X, Y) {
  if (m.mark === 'boat') cutPath(g, () => { g.moveTo(X - 70, Y + 10); g.lineTo(X + 70, Y + 10); g.lineTo(X + 48, Y + 36); g.lineTo(X - 50, Y + 36); g.closePath(); g.moveTo(X - 4, Y + 10); g.lineTo(X - 4, Y - 70); g.lineTo(X + 44, Y - 4); g.lineTo(X - 4, Y - 4); for (let k = 0; k < 3; k++) { g.moveTo(X - 90 + k * 60, Y + 52); g.quadraticCurveTo(X - 75 + k * 60, Y + 44, X - 60 + k * 60, Y + 52); } }, 6);      // a boat on three waves
  else if (m.mark === 'hand') cutPath(g, () => { const P = [[-38, 80], [-40, 10], [-64, -14], [-74, -36], [-62, -42], [-40, -20], [-38, -86], [-30, -94], [-22, -88], [-20, -30], [-16, -104], [-6, -110], [2, -104], [2, -30], [6, -96], [15, -100], [22, -94], [20, -26], [26, -66], [34, -70], [40, -62], [38, -6], [42, 80]];
    g.moveTo(X + P[0][0], Y + P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(X + P[i][0], Y + P[i][1]); }, 5);      // a hand laid flat on the stone and cut round
  else if (m.mark === 'cart') cutPath(g, () => { g.rect(X - 80, Y - 30, 130, 40); g.moveTo(X + 50, Y - 4); g.lineTo(X + 120, Y - 14); g.moveTo(X + 50, Y + 6); g.lineTo(X + 120, Y - 2); for (const wx of [X - 50, X + 20]) { g.moveTo(wx + 28, Y + 26); g.arc(wx, Y + 26, 28, 0, Math.PI * 2); g.moveTo(wx, Y + 26); g.lineTo(wx, Y + 26); } g.moveTo(X - 64, Y - 30); g.lineTo(X - 50, Y - 48); g.lineTo(X + 30, Y - 48); g.lineTo(X + 40, Y - 30); }, 6);      // a cart with its load and shafts
  else if (m.mark === 'tally') { const n = m.n; for (let i = 0; i < n; i++) { const grp = Math.floor(i / 5), k = i % 5, x = X - (Math.ceil(n / 5) * 70) / 2 + grp * 70 + k * 13; if (k === 4) cutPath(g, () => { g.moveTo(x - 58, Y + 40); g.lineTo(x + 4, Y + 2); }, 4); else cutPath(g, () => { g.moveTo(x, Y); g.lineTo(x + 1, Y + 44); }, 4); } } }

export function mileWall(i) { const W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(108 + i * 977);
  for (let k = 0; k < 70; k++) { const x = 20 + r() * (W - 40), y = 20 + r() * (Hh - 40), a = 0.14 + r() * 0.2;      // the scratches of everyone else: worn initials, strokes, a cross or two (new)
    if (r() < 0.45) cutText(g, String.fromCharCode(65 + Math.floor(r() * 26)) + (r() < 0.5 ? '.' + String.fromCharCode(65 + Math.floor(r() * 26)) + '.' : ''), x, y, 18 + r() * 14, r() < 0.5 ? 'sans' : 'serif', a, (r() - 0.5) * 0.3);
    else { const n = 1 + Math.floor(r() * 4); for (let j = 0; j < n; j++) cutPath(g, () => { g.moveTo(x + j * 9, y); g.lineTo(x + j * 9 + (r() - 0.5) * 4, y + 18 + r() * 12); }, 2.5, a); } }
  for (const m of MILE_CUTS[i % MILE_CUTS.length]) { const X = m.x * W, Y = m.y * Hh; if (m.mark) mileMark(g, m, X, Y); else cutText(g, m.t, X, Y, m.s || 30, m.f, m.a ?? 0.88, m.r || 0, W * 0.46); }
  return c; }

// ---- the carved hand over the Chapel of the Kept Hand's door (atlas: "a carved hand closed round a flame over the
// door, the fingers polished by touching"; lore/halwen-house-private-chapel.md: "The flame is chipped"). The stone, the
// shape of the fist and how the light falls on it are new.
export function keptHand() { const W = 384, Hh = 480, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(711);
  g.fillStyle = '#a69e8e'; g.fillRect(0, 0, W, Hh); for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? 'rgba(60,54,46,0.08)' : 'rgba(230,224,210,0.07)'; g.fillRect(r() * W, r() * Hh, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = 'rgba(40,36,30,0.55)'; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, Hh - 28); g.strokeStyle = 'rgba(220,214,200,0.3)'; g.lineWidth = 2; g.strokeRect(19, 19, W - 34, Hh - 34);      // the panel's sunk border
  const relief = (path, fill, lift = 7) => { g.save(); g.translate(lift, lift); g.fillStyle = 'rgba(30,26,22,0.55)'; g.beginPath(); path(); g.fill(); g.restore(); g.fillStyle = fill; g.beginPath(); path(); g.fill(); };
  const cx = W / 2;
  // the flame: a tongue rising from the fist, its tip broken off
  const flame = () => { g.moveTo(cx - 34, 206); g.bezierCurveTo(cx - 60, 150, cx - 20, 130, cx - 18, 96); g.lineTo(cx - 6, 104); g.lineTo(cx + 2, 84); g.lineTo(cx + 12, 98); g.bezierCurveTo(cx + 40, 130, cx + 56, 160, cx + 34, 206); g.closePath(); };
  relief(flame, '#b9b09e'); g.strokeStyle = 'rgba(60,54,46,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 8, 196); g.bezierCurveTo(cx - 24, 160, cx + 4, 150, cx, 122); g.moveTo(cx + 10, 196); g.bezierCurveTo(cx + 22, 168, cx + 10, 150, cx + 14, 136); g.stroke();
  g.fillStyle = '#8c8474'; g.beginPath(); g.moveTo(cx - 18, 96); g.lineTo(cx - 6, 104); g.lineTo(cx + 2, 84); g.lineTo(cx + 12, 98); g.lineTo(cx + 6, 112); g.lineTo(cx - 10, 116); g.closePath(); g.fill();      // the chip, raw stone
  // the fist, closed round the flame's foot: the back of the hand and the wrist below, four curled fingers in front, the thumb over them
  relief(() => { g.moveTo(cx - 70, 420); g.lineTo(cx - 62, 300); g.bezierCurveTo(cx - 92, 270, cx - 88, 210, cx - 56, 200); g.lineTo(cx + 62, 200); g.bezierCurveTo(cx + 96, 214, cx + 94, 290, cx + 64, 304); g.lineTo(cx + 72, 420); g.closePath(); }, '#b3aa98');
  g.strokeStyle = 'rgba(70,62,52,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 60, 330); g.lineTo(cx + 64, 334); g.stroke();      // the wrist's crease
  for (let f = 0; f < 4; f++) { const y = 214 + f * 22, x0 = cx - 66 + f * 4, x1 = cx + 70 - f * 2;      // the curled fingers, polished pale by touching
    const grd = g.createLinearGradient(0, y - 12, 0, y + 12); grd.addColorStop(0, '#efe8d8'); grd.addColorStop(0.45, '#d9d0bc'); grd.addColorStop(1, '#9e9583');
    relief(() => { g.moveTo(x0, y - 9); g.lineTo(x1 - 10, y - 11); g.quadraticCurveTo(x1 + 6, y, x1 - 10, y + 11); g.lineTo(x0, y + 9); g.quadraticCurveTo(x0 - 10, y, x0, y - 9); }, grd, 4);
    g.fillStyle = 'rgba(255,252,244,0.55)'; g.beginPath(); g.ellipse(x1 - 22, y - 4, 16, 3, -0.05, 0, Math.PI * 2); g.fill(); }      // the shine where hands rest
  { const grd = g.createLinearGradient(cx - 80, 0, cx + 10, 0); grd.addColorStop(0, '#a49b88'); grd.addColorStop(1, '#e8e0cf');
    relief(() => { g.moveTo(cx - 82, 250); g.bezierCurveTo(cx - 84, 206, cx - 40, 196, cx + 8, 208); g.quadraticCurveTo(cx + 22, 216, cx + 6, 226); g.bezierCurveTo(cx - 30, 222, cx - 56, 236, cx - 62, 270); g.closePath(); }, grd, 5); }      // the thumb laid over them
  return c; }

// ---- inside the chapel (lore/halwen-house-private-chapel.md, which calls itself proposed lore: the covenant recess
// beside the altar, its upper promise almost untouched, its lower scratched to the stone, and the easily missed line
// at the foot; the memorial wall on the servants' side). The words are that file's; the hands, the plaster and the
// initials are new.
function wrap(g, t, maxW) { const out = []; let line = ''; for (const w of t.split(' ')) { const tr = line ? line + ' ' + w : w; if (g.measureText(tr).width > maxW && line) { out.push(line); line = w; } else line = tr; } if (line) out.push(line); return out; }
export function covenant() { const W = 640, Hh = 720, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(1142);
  g.fillStyle = '#cfc6b2'; g.fillRect(0, 0, W, Hh); for (let k = 0; k < 1400; k++) { g.fillStyle = r() < 0.6 ? 'rgba(70,60,44,0.06)' : 'rgba(250,244,230,0.06)'; g.fillRect(r() * W, r() * Hh, 1 + r() * 4, 1 + r() * 4); }
  for (let k = 0; k < 9; k++) { const x = r() * W, gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, 'rgba(80,70,52,0)'); gr.addColorStop(1, 'rgba(80,70,52,0.22)'); g.fillStyle = gr; g.fillRect(x, Hh * 0.3, 8 + r() * 30, Hh); }      // damp and grime
  const ink = (t, y, s, a = 0.86) => { g.font = font('serif', s); g.textAlign = 'center'; g.textBaseline = 'middle'; const ls = wrap(g, t, W - 90); ls.forEach((l, i) => { g.fillStyle = `rgba(250,244,230,${0.3 * a})`; g.fillText(l, W / 2 + 1, y + i * s * 1.25 + 1.5); g.fillStyle = `rgba(48,36,26,${a})`; g.fillText(l, W / 2, y + i * s * 1.25); }); return y + ls.length * s * 1.25; };
  let y = ink('We shall maintain shelter against the season, provision against want, and refuge against violence for those entered beneath our hand.', 74, 30);
  g.strokeStyle = 'rgba(60,48,34,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(120, y + 10); g.lineTo(W - 120, y + 10); g.stroke();
  const y1 = y + 50, y2 = ink('We shall render faithful service, preserve the house, conceal no due portion, and answer when called.', y1, 30);
  for (let k = 0; k < 120; k++) { const x = 40 + r() * (W - 80), yy = y1 - 20 + r() * (y2 - y1 + 20), len = 30 + r() * 110, a = r() * 0.8 - 0.4, deep = r() < 0.35;      // scratched again and again; the deepest through the plaster to the stone
    g.strokeStyle = deep ? 'rgba(120,112,100,0.9)' : 'rgba(60,50,38,0.55)'; g.lineWidth = deep ? 4 + r() * 3 : 1.5 + r() * 1.5; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + Math.cos(a) * len, yy + Math.sin(a) * len); g.stroke(); if (deep) { g.strokeStyle = 'rgba(30,26,22,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, yy + 2); g.lineTo(x + Math.cos(a) * len, yy + Math.sin(a) * len + 2); g.stroke(); } }
  ink('Let each obligation be spoken in the hearing of those it binds.', Hh - 60, 18, 0.45);      // close to the bottom, under the grime
  return c; }
export function memorialWall() { const W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(3157);
  for (let k = 0; k < 64; k++) { const x = 40 + r() * (W - 80), y = 30 + r() * (Hh - 60); cutText(g, String.fromCharCode(65 + Math.floor(r() * 26)) + '.' + (r() < 0.35 ? ' ' + String.fromCharCode(65 + Math.floor(r() * 26)) + '.' : ''), x, y, 20 + r() * 10, r() < 0.5 ? 'serif' : 'sans', 0.4 + r() * 0.4, (r() - 0.5) * 0.12); }      // only an initial; crowded where later hands fit theirs between
  cutText(g, 'MERET — LAUNDRY', 300, 150, 40, 'serif', 0.9, -0.01); cutText(g, 'OLD TAV — CARTER', 720, 230, 40, 'serif', 0.85, 0.015);
  { const x = 330, y = 360; for (let k = 0; k < 6; k++) cutText(g, String.fromCharCode(65 + Math.floor(r() * 26)), x - 75 + k * 30, y + (r() - 0.5) * 4, 36, 'serif', 0.4); for (let k = 0; k < 9; k++) { const y0 = y - 16 + r() * 30, y1 = y - 16 + r() * 30; cutPath(g, () => { g.moveTo(x - 100 + r() * 10, y0); g.lineTo(x + 100 - r() * 10, y1); }, 4 + r() * 3, 0.9); } }      // one name struck through past reading
  cutText(g, 'HE CAME BACK', 640, 345, 32, 'sans', 0.85, -0.03); cutText(g, 'NOT FOR US', 650, 400, 34, 'italic', 0.92, 0.02);
  return c; }

// ---- Darnel Cross: the sign (atlas: "a yellow sheaf and a white horse, has lost the horse's head to the weather") and
// Ossa Denn's charcoal on the split beam (atlas: dated from S.24, "charcoal marks and dates climbing it like a child's
// height on a doorpost"). The board, its colours and the dates after S.24 are new.
export function darnelSign() { const W = 512, Hh = 384, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(1978);
  g.fillStyle = '#3c4a3e'; g.fillRect(0, 0, W, Hh); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, i * 96 + 94, W, 2); }
  g.strokeStyle = '#a8946a'; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, Hh - 20);
  // the sheaf, yellow ochre: stalks bound at the waist, ears fanned above
  g.save(); g.translate(150, 210); for (let k = -6; k <= 6; k++) { g.strokeStyle = k % 2 ? '#d1a83c' : '#b88f2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(k * 3, 110); g.quadraticCurveTo(k * 4, 20, k * 9, -70); g.stroke(); g.fillStyle = '#e0b848'; g.beginPath(); g.ellipse(k * 9 + k * 0.6, -86, 6, 18, k * 0.08, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#7a5a26'; g.fillRect(-26, 26, 52, 12); g.restore();
  // the white horse, walking, its head and neck gone to the weather: bare boards where they were
  g.save(); g.translate(340, 230); g.fillStyle = '#e4e0d4'; g.beginPath(); g.ellipse(0, 0, 78, 38, 0, 0, Math.PI * 2); g.fill();
  for (const [lx, a] of [[-52, 0.15], [-36, -0.12], [40, 0.12], [56, -0.15]]) { g.save(); g.translate(lx, 24); g.rotate(a); g.fillRect(-6, 0, 12, 72); g.restore(); }
  g.beginPath(); g.moveTo(-74, -6); g.quadraticCurveTo(-110, 10, -100, 60); g.lineWidth = 9; g.strokeStyle = '#e4e0d4'; g.stroke(); g.restore();
  g.fillStyle = '#6e5a44'; g.beginPath(); g.moveTo(392, 210); g.lineTo(420, 120); g.lineTo(476, 70); g.lineTo(492, 110); g.lineTo(470, 180); g.lineTo(424, 222); g.closePath(); g.fill();      // where the neck and head were, the paint gone to the wood
  for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(110,90,68,0.8)'; g.beginPath(); g.ellipse(390 + r() * 100, 90 + r() * 140, 4 + r() * 10, 3 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill(); }      // flakes lifting at the edge
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,26,20,0.12)' : 'rgba(230,220,200,0.06)'; g.fillRect(r() * W, r() * Hh, 2 + r() * 40, 1); }      // the grain through the paint
  return c; }
export function beamDates() { const W = 1024, Hh = 128, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(2430);
  const marks = [['S.24', 0.03], ['S.25', 0.13], ['S.26 THAW', 0.23], ['S.26', 0.4], ['S.27', 0.5], ['S.28', 0.6], ['S.29', 0.7], ['S.30 RAKING', 0.8]];
  marks.forEach(([t, f], i) => { const x = f * W, y = Hh * (0.75 - i * 0.07); g.strokeStyle = 'rgba(14,12,10,0.92)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 30 + i * 2); g.lineTo(x + (r() - 0.5) * 3, y + 14 + i); g.stroke();      // a stroke across the crack, each one wider than the last
    g.font = 'bold 30px Georgia, serif'; g.fillStyle = 'rgba(14,12,10,0.92)'; g.textAlign = 'left'; g.fillText(t, x + 8, y); });
  return c; }

// ---- the painted sky in Saint Vey's Fold's front dormitory (atlas, new there: "painted planks: a summer sky, blue,
// with clouds, swallows and a gold sun with a face"), at a finer grain; the flaking and the plank seams are new.
export function paintedSky(wm = 19, hm = 79) { const W = 512, Hh = Math.max(256, Math.min(4096, Math.round(512 * hm / wm / 64) * 64)), c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(480);      // drawn to the ceiling's own shape, so nothing stretches
  const sky = g.createLinearGradient(0, 0, W, 0); sky.addColorStop(0, '#5a88bc'); sky.addColorStop(0.5, '#4f7fb6'); sky.addColorStop(1, '#5a88bc'); g.fillStyle = sky; g.fillRect(0, 0, W, Hh);
  const nCl = Math.round(Hh / 90); for (let i = 0; i < nCl; i++) { const cx = 40 + r() * (W - 80), cy = 30 + r() * (Hh - 60); for (let k = 0; k < 6; k++) { const ox = k * 14 - 35, oy = (r() - 0.5) * 12; const gr = g.createRadialGradient(cx + ox, cy + oy, 2, cx + ox, cy + oy, 26); gr.addColorStop(0, 'rgba(246,244,236,0.95)'); gr.addColorStop(1, 'rgba(246,244,236,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx + ox, cy + oy, 26, 0, Math.PI * 2); g.fill(); } }
  const nSw = Math.round(Hh / 70); for (let i = 0; i < nSw; i++) { const x = 30 + r() * (W - 60), y = 30 + r() * (Hh - 60), s = 0.7 + r() * 0.6; g.save(); g.translate(x, y); g.scale(s, s); g.rotate((r() - 0.5) * 0.6); g.fillStyle = '#1c2230';      // swallows: swept wings, a forked tail
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-14, -6, -28, 2); g.quadraticCurveTo(-14, -2, -2, 4); g.lineTo(-8, 16); g.lineTo(0, 8); g.lineTo(8, 16); g.lineTo(2, 4); g.quadraticCurveTo(14, -2, 28, 2); g.quadraticCurveTo(14, -6, 0, 0); g.fill(); g.restore(); }
  { const sx = W / 2, sy = Hh / 2; g.strokeStyle = '#d8a83a'; g.lineWidth = 4; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.beginPath(); g.moveTo(sx + Math.cos(a) * 38, sy + Math.sin(a) * 38); g.lineTo(sx + Math.cos(a) * (k % 2 ? 52 : 62), sy + Math.sin(a) * (k % 2 ? 52 : 62)); g.stroke(); }
    g.fillStyle = '#e2b444'; g.beginPath(); g.arc(sx, sy, 36, 0, Math.PI * 2); g.fill(); g.fillStyle = '#5a3a14'; g.beginPath(); g.ellipse(sx - 12, sy - 8, 4, 3, 0, 0, Math.PI * 2); g.ellipse(sx + 12, sy - 8, 4, 3, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 3; g.strokeStyle = '#5a3a14'; g.beginPath(); g.arc(sx, sy + 4, 14, 0.25, Math.PI - 0.25); g.stroke(); g.beginPath(); g.moveTo(sx, sy - 4); g.lineTo(sx - 2, sy + 6); g.stroke(); }      // one sun with a face, over the middle of the room
  for (let i = 0; i < Hh / 4; i++) { g.fillStyle = '#6e5a44'; g.beginPath(); g.ellipse(r() * W, r() * Hh, 2 + r() * 9, 1 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill(); }      // paint flaked to the wood
  for (let x = 0; x < W; x += 40) { g.fillStyle = 'rgba(30,24,18,0.55)'; g.fillRect(x, 0, 2, Hh); }      // the plank seams, running the room's length
  return c; }

// ---- the Roofed Mile board's copy, nailed up inside the Watchhouse (lore/items-and-texts.md 4.2, the archive's text
// unchanged). The board, the hand and where on the wall it hangs are new.
export function mileBoard() { const W = 512, Hh = 384, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(830);
  g.fillStyle = '#8c7a60'; g.fillRect(0, 0, W, Hh); for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? 'rgba(50,40,28,0.14)' : 'rgba(200,184,150,0.08)'; g.fillRect(r() * W, r() * Hh, 10 + r() * 80, 1); } g.fillStyle = 'rgba(30,24,18,0.5)'; g.fillRect(0, 168, W, 2);
  const lines = [['ROOFED MILE', 54], ['Occupied', 40], ['DO NOT ENTER FOR SHELTER', 34], ['A man died beyond the fifth pier.', 30], ['We do not know his name.', 30]];
  let y = 62; lines.forEach(([t, s]) => { g.font = font(s > 36 ? 'serif' : 'thin', s); g.textAlign = 'center'; g.fillStyle = 'rgba(22,18,14,0.9)'; g.fillText(t, W / 2 + (r() - 0.5) * 4, y, W - 40); y += s * 1.5 + 6; });
  for (const [x, yy] of [[18, 18], [W - 18, 18], [18, Hh - 18], [W - 18, Hh - 18]]) { g.fillStyle = '#3a2a1e'; g.beginPath(); g.arc(x, yy, 5, 0, Math.PI * 2); g.fill(); }
  return c; }

// ---- the Split Kiln's chalk (atlas: "Sea-shells show in the chalk"): the chalk's own speckle with a few small shells in it, fanned
// and ribbed, some broken, as a tile for the cut's faces. Their kinds and count are new.
export function shellChalk() { const W = 128, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), r = rng(3612);
  g.fillStyle = '#d8d6cc'; g.fillRect(0, 0, W, W); const cols = ['#e8e6dc', '#c8c4b6', '#f0eee6', '#bcb8aa', '#d0ccbc'];
  for (let i = 0; i < 1800; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(Math.floor(r() * W), Math.floor(r() * W), 1 + Math.floor(r() * 4), 1 + Math.floor(r() * 2)); }
  for (let i = 0; i < 3; i++) { const x = 14 + r() * 100, y = 14 + r() * 100, s = 5 + r() * 4, a = r() * Math.PI * 2, broken = r() < 0.35; g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = '#c6c0ae'; g.beginPath(); g.moveTo(0, s * 0.4); g.arc(0, s * 0.4, s, -Math.PI * 0.85, broken ? -Math.PI * 0.4 : -Math.PI * 0.15); g.closePath(); g.fill();      // a fanned shell, or half of one
    g.strokeStyle = '#a49e8e'; g.lineWidth = 1; for (let k = -3; k <= 3; k++) { const t = -Math.PI / 2 + k * 0.22; if (broken && t > -Math.PI * 0.4) continue; g.beginPath(); g.moveTo(0, s * 0.4); g.lineTo(Math.cos(t) * s, s * 0.4 + Math.sin(t) * s); g.stroke(); }
    g.fillStyle = '#a49e8c'; g.fillRect(-2, s * 0.3, 4, 2); g.restore(); }
  return c; }

// ---- Bellwether Yard's hall benches (atlas: "benches carved with drovers' marks and the names of their dogs"). The names and marks
// are new, each checked against lore/ and data/looks/; three benches, a few dogs and marks to each, cut by different knives.
const BENCHES = [[['GYP', 'crook'], ['RANTER', 'ring'], ['FLY', null]], [['JESS', 'cross'], ['SHEP', 'crook'], ['WISP', 'bar']], [['FLOSS', 'ring'], ['CORRIE', 'cross'], ['BESS', null]]];
export function benchCuts(i) { const W = 512, Hh = 128, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(724 + i * 31);
  for (let k = 0; k < 30; k++) cutPath(g, () => { const x = r() * W, y = r() * Hh; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 10); }, 1.5, 0.25);      // a century of knives and boots
  BENCHES[i % 3].forEach(([name, mark], j) => { const x = 85 + j * 170, y = 64 + (r() - 0.5) * 20;
    cutText(g, name, x, y, 34 + Math.floor(r() * 8), r() < 0.5 ? 'serif' : 'sans', 0.85, (r() - 0.5) * 0.12);
    const mx = x + 62, my = y - 28; if (mark === 'crook') cutPath(g, () => { g.moveTo(mx, my + 26); g.lineTo(mx, my); g.arc(mx + 7, my, 7, Math.PI, 0); }, 3.5);
    else if (mark === 'ring') cutPath(g, () => { g.arc(mx, my + 8, 9, 0, Math.PI * 2); g.moveTo(mx - 12, my + 8); g.lineTo(mx + 12, my + 8); }, 3.5);
    else if (mark === 'cross') cutPath(g, () => { g.moveTo(mx - 9, my); g.lineTo(mx + 9, my + 18); g.moveTo(mx + 9, my); g.lineTo(mx - 9, my + 18); g.moveTo(mx + 12, my - 4); g.lineTo(mx + 16, my - 10); }, 3.5);
    else if (mark === 'bar') cutPath(g, () => { g.moveTo(mx - 10, my + 4); g.lineTo(mx + 10, my + 4); g.moveTo(mx - 10, my + 12); g.lineTo(mx + 10, my + 12); }, 3.5); });
  return c; }

// ---- the cold-light mark (the Z1 book, Q15: "three short strokes and a ring"), worn into the Hewers' Cross's face; drawn pale, to show
// faintly in poor light. The strokes' angles and the wear are new.
export function coldMark() { const W = 128, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(214,232,240,0.9)'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.arc(64, 74, 26, 0, Math.PI * 2); for (const dx of [-18, 0, 18]) { g.moveTo(64 + dx, 16); g.lineTo(64 + dx * 0.8, 38); } g.stroke();
  g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(0,0,0,${0.2 + (k % 5) * 0.1})`; g.beginPath(); g.arc((k * 37) % 128, (k * 53) % 128, 3 + (k % 4), 0, Math.PI * 2); g.fill(); }      // worn
  return c; }

// sitting 112: reed matting, as the Bank folk hang it in the Warm Rows (atlas: "hangings of reed matting"). Split reed
// woven over and under in a plain check, a dark twined edge, some strands broken and a patch worn pale (new: the weave).
export function reedMat(i = 0) { const W = 256, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), r = rng(1120 + i * 61);
  g.fillStyle = '#4a3f2c'; g.fillRect(0, 0, W, W); const s = 16, tone = ['#8f7c52', '#9e8a5c', '#7d6c48', '#a8946a', '#86754e'];
  for (let y = 0; y < W; y += s) for (let x = 0; x < W; x += s) { const over = ((x + y) / s) % 2 === 0, t = tone[Math.floor(r() * 5)];
    g.fillStyle = t; if (over) g.fillRect(x + 1, y + 3, s - 2, s - 6); else g.fillRect(x + 3, y + 1, s - 6, s - 2);
    g.fillStyle = 'rgba(30,24,16,0.35)'; if (over) g.fillRect(x + 1, y + s - 4, s - 2, 1); else g.fillRect(x + s - 4, y + 1, 1, s - 2);
    g.fillStyle = 'rgba(220,205,160,0.18)'; if (over) g.fillRect(x + 2, y + 4, s - 4, 1); else g.fillRect(x + 4, y + 2, 1, s - 4); }
  for (let k = 0; k < 9; k++) { const x = r() * W, y = r() * W; g.strokeStyle = 'rgba(40,32,20,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 22, y + 8 + r() * 14); g.stroke(); }      // broken strands
  const gr = g.createRadialGradient(W * (0.3 + r() * 0.4), W * (0.5 + r() * 0.3), 4, W * 0.5, W * 0.6, W * 0.35); gr.addColorStop(0, 'rgba(200,186,150,0.28)'); gr.addColorStop(1, 'rgba(200,186,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, W);      // worn where hands push it aside
  g.fillStyle = '#2c241a'; g.fillRect(0, 0, W, 7); g.fillRect(0, W - 7, W, 7); g.fillStyle = '#3d3222'; for (let x = 0; x < W; x += 8) { g.fillRect(x, 1, 5, 2); g.fillRect(x + 3, W - 4, 5, 2); }      // the twined edge
  return c; }

// sitting 113: the Carriers' Pit's board of names (atlas: "a board of names nailed over it"; the sheet: "every body that went
// in has a line"). Lines added year by year in different hands, the oldest weathered faint. Every name, line and year is new;
// each name was checked against the lore.
export const PIT_NAMES = [['ALARD HULME, CARRIER', 'S.9'], ['BETTRIS, HIS WIFE', 'S.9'], ['A MAN FROM THE FEN, NAME NOT GIVEN', 'S.11'], ['COBB, CARRIER', 'S.12'], ['GETHIN RUDGE, KILN HAND', 'S.14'], ['TWO CHILDREN OF THE DROVE ROAD', 'S.16'], ['ISOLT CORDER', 'S.17'], ['HAMO, CARRIER', 'S.19'], ['ELFA TOLLEY', 'S.20'], ['KITT, ELFA\'S BOY', 'S.20'], ['DUNNET FENN, CARRIER', 'S.22'], ['A CARRIER FOUND AT THE MILE, NOT KNOWN', 'S.24'], ['SIBB ASHDOWN', 'S.25'], ['FULKE', 'S.26'], ['ULF GARNET, LIME CARRIER', 'S.27'], ['NELL', 'S.28'], ['ROWAN COBB', 'S.29'], ['A WOMAN IN A GREY COAT, NOT KNOWN', 'S.30']];
export function pitBoard() { const W = 1024, Hh = 640, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(2513);
  g.fillStyle = '#7a6a52'; g.fillRect(0, 0, W, Hh); for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,32,22,0.14)' : 'rgba(210,196,160,0.08)'; g.fillRect(r() * W, r() * Hh, 10 + r() * 120, 1); }
  for (const y of [212, 426]) { g.fillStyle = 'rgba(28,22,16,0.6)'; g.fillRect(0, y, W, 3); }      // three planks
  const hands = ['serif', 'thin', 'sans', 'italic'], n = PIT_NAMES.length, rows = Math.ceil(n / 2);
  PIT_NAMES.forEach(([who, yr], i) => { const col = i < rows ? 0 : 1, row = i % rows, x = 36 + col * (W / 2), y = 54 + row * ((Hh - 80) / rows), age = 1 - i / n, h = hands[Math.floor(r() * 4)], s = 26 + Math.floor(r() * 5);
    g.font = font(h, s); g.textAlign = 'left'; g.textBaseline = 'middle'; const t = `${who}  ${yr}`; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.03);
    g.fillStyle = `rgba(226,220,204,${0.25 * (1 - age * 0.6)})`; g.fillText(t, 1.5, 2, W / 2 - 60); g.fillStyle = `rgba(24,18,12,${0.95 - age * 0.55})`; g.fillText(t, 0, 0, W / 2 - 60); g.restore(); });
  g.fillStyle = 'rgba(236,232,222,0.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * W, Hh - r() * 90, 2 + r() * 10, 0, 6.28); g.fill(); }      // lime splashed up its foot
  for (const [x, yy] of [[16, 16], [W - 16, 16], [16, Hh - 16], [W - 16, Hh - 16], [W / 2, 16], [W / 2, Hh - 16]]) { g.fillStyle = '#2e2218'; g.beginPath(); g.arc(x, yy, 6, 0, Math.PI * 2); g.fill(); }
  return c; }
// sitting 113: the Last Coach's timetable (atlas: "a coaching timetable on the wall for a road nobody coaches"; the sheet: it
// matches Darnel Cross's). Printed, foxed, a corner torn, pinned at the top. The stages are the Bell Road's own places in road
// order; the hours, days and the line about horses are new.
export function coachTimetable() { const W = 384, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(3120);
  g.fillStyle = '#cfc2a0'; g.fillRect(0, 0, W, Hh); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,92,52,${0.05 + r() * 0.12})`; g.beginPath(); g.arc(r() * W, r() * Hh, 2 + r() * 14, 0, 6.28); g.fill(); }      // foxing
  g.fillStyle = '#2a2016'; g.textAlign = 'center'; g.font = font('serif', 30); g.fillText('THE BELL ROAD COACH', W / 2, 46); g.font = font('thin', 18); g.fillText('Down, every second day', W / 2, 74);
  g.fillRect(30, 86, W - 60, 2); const st = [['Coldbarrow', 'dep. 6'], ['The Bent Span', '9'], ["Saint Vey's Fold", '11'], ['The Roofed Mile', '1'], ["The Bell-Tender's", '3'], ['Darnel Cross', 'arr. 5, lies'], ['Darnel Cross', 'dep. 6'], ['Halwen', '9'], ["The Wayfarer's Watchhouse", 'arr. 12']];
  g.font = font('thin', 19); st.forEach(([a, b], i) => { const y = 118 + i * 34; g.textAlign = 'left'; g.fillText(a, 34, y); g.textAlign = 'right'; g.fillText(b, W - 34, y); g.fillStyle = 'rgba(42,32,22,0.35)'; for (let x = 40 + g.measureText(a).width * 0 + 220; x < W - 90; x += 8) g.fillRect(x - 40, y - 4, 2, 2); g.fillStyle = '#2a2016'; });
  g.fillRect(30, 430, W - 60, 2); g.textAlign = 'center'; g.font = font('italic', 17); g.fillText('Horses changed at Darnel Cross.', W / 2, 460); g.fillText('Up the same, the day after.', W / 2, 484);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(W, Hh); g.lineTo(W - 70, Hh); g.lineTo(W - 30, Hh - 40); g.lineTo(W, Hh - 90); g.fill(); g.globalCompositeOperation = 'source-over';      // a corner torn away
  g.fillStyle = '#4a4440'; g.beginPath(); g.arc(W / 2, 14, 6, 0, 6.28); g.fill(); return c; }

// sitting 114: a hewer's brass tally tag from the Bloom drifts (atlas: "each stamped with a number and a Citadel's mark";
// the novel: "Company tags are a stair of three steps over a number"). Brass gone brown, the stamping bright where a thumb has
// rubbed it, a hole for the thong. The numbers are new.
export function brassTag(n) { const W = 128, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), r = rng(4400 + n);
  g.fillStyle = '#6a5228'; g.beginPath(); g.arc(64, 64, 62, 0, 6.283); g.fill(); const gr = g.createRadialGradient(54, 52, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(230,196,110,0.85)'); gr.addColorStop(0.6, 'rgba(170,128,58,0.6)'); gr.addColorStop(1, 'rgba(70,52,26,0.4)'); g.fillStyle = gr; g.fill();
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,70,40,${0.1 + r() * 0.2})`; g.beginPath(); g.arc(r() * W, r() * W, 2 + r() * 6, 0, 6.283); g.fill(); }      // verdigris and dirt
  g.strokeStyle = 'rgba(40,28,12,0.9)'; g.lineWidth = 5; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(34, 60); g.lineTo(34, 50); g.lineTo(54, 50); g.lineTo(54, 40); g.lineTo(74, 40); g.lineTo(74, 30); g.lineTo(94, 30); g.stroke();      // the stair of three steps
  g.font = font('sans', 30); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(40,28,12,0.92)'; g.fillText(String(n), 64, 88);
  g.fillStyle = '#1a140c'; g.beginPath(); g.arc(64, 12, 6, 0, 6.283); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(64, 12, 4, 0, 6.283); g.fill(); return c; }

// sitting 138 (C3): the hall post's corner in the Watchhouse (lore/act-one-the-outskirts.md): "The plaster above her is
// scratched OURS. WE COME BACK AT THAW. (note 7), and the band's tally is trodden into the floor where she sat (note 8)."
// The words are the lore's; the hand (a knife point, letters uneven, deeper on the down-strokes) and the tally's form
// (strokes in fives, scuffed) are new.
export function hallPostWords() { const W = 512, Hh = 200, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(1381);
  const line = (t, x0, y0, s) => { let x = x0; for (const ch of t) { if (ch === ' ') { x += s * 0.42; continue; } cutText(g, ch, x, y0 + (r() - 0.5) * 7, s + Math.floor((r() - 0.5) * 8), 'sans', 0.92, (r() - 0.5) * 0.22); x += s * (ch === '.' ? 0.32 : 0.7) + (r() - 0.5) * 4; } };
  line('OURS.', 150, 58, 58); line('WE COME BACK AT THAW.', 22, 138, 34);
  for (let k = 0; k < 14; k++) cutPath(g, () => { const x = r() * W, y = r() * Hh; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 24, y + (r() - 0.5) * 8); }, 1.4, 0.3);      // the plaster's older scratches
  return c; }
export function bandTally() { const W = 256, Hh = 128, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rng(1383);
  for (let gp = 0; gp < 5; gp++) { const x0 = 20 + gp * 46, y0 = 30 + (r() - 0.5) * 14; cutPath(g, () => { for (let k = 0; k < 4; k++) { const x = x0 + k * 8; g.moveTo(x, y0); g.lineTo(x + (r() - 0.5) * 3, y0 + 40); } if (gp < 4) { g.moveTo(x0 - 4, y0 + 34); g.lineTo(x0 + 30, y0 + 6); } }, 3.2, 0.55); }
  g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(0,0,0,${0.2 + (k % 4) * 0.15})`; g.beginPath(); g.ellipse(r() * W, r() * Hh, 6 + r() * 14, 3 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill(); }      // trodden over
  return c; }
