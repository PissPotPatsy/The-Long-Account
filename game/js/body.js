// Bodies in three dimensions (O48: the owner, 14 Dec 2026, "I do want everyone and everything to be 3D"). A person is built here,
// in the browser, from the game's own shapes: a skeleton of sixteen bones, a skin swept ring by ring along it and bound to it, the
// clothes swept over the skin, a head modelled from its profile, hair, hands and boots, and what they carry in the hand. Nothing
// is imported (O22): every shape and every texture is made by this file. Its moves are posed from the same phases the drawn figures
// used (idle, ready, walk, attack, hurt, fall), and a blow is timed to its weapon (O46; gear.json "blows").
// New, waiting on the owner: every proportion, colour and move below, except what the lore gives (Rafe lean in the Watch's grey cloak
// worn to the weave, the wooden targe, the sword he was issued; Merrick big, with the bill and a scarf over his mouth; Edda the
// stake-hand with the fence-maul and the oak stake).
import * as THREE from '../vendor/three.module.js';
import { addRim } from './rim.js';

// ---- textures made here: wool, mail, scale, leather, skin, wood, iron, hair
const TEX = new Map();
function canvasTex(key, w, h, draw, repeat = [1, 1]) { if (TEX.has(key)) return TEX.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TEX.set(key, t); return t; }
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
function wool(hex) { return canvasTex('wool' + hex, 128, 128, (g, w, h) => { seed = 7; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const k = 0.82 + rnd() * 0.3 + (((x >> 1) + (y >> 1)) % 2 ? 0.05 : -0.05); g.fillStyle = shade(hex, k); g.fillRect(x, y, 2, 2); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = shade(hex, 0.6 + rnd() * 0.2); g.globalAlpha = 0.35; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + rnd() * 12 - 6, y + rnd() * 12 - 6); g.stroke(); } g.globalAlpha = 1; }, [3, 3]); }
function mail(hex, rust) { return canvasTex('mail' + hex + rust, 128, 128, (g, w, h) => { seed = 11; g.fillStyle = shade(hex, 0.35); g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { const ox = (y / 6) % 2 ? 3 : 0, r = rust ? rnd() : 0; g.strokeStyle = r > 0.55 ? shade('#8f4a26', 0.8 + rnd() * 0.4) : shade(hex, 0.75 + rnd() * 0.45); g.lineWidth = 1.6; g.beginPath(); g.arc(x + ox, y + 3, 2.6, 0, Math.PI * 2); g.stroke(); } }, [6, 6]); }
function scales(hex) { return canvasTex('scale' + hex, 128, 128, (g, w, h) => { seed = 13; g.fillStyle = shade(hex, 0.4); g.fillRect(0, 0, w, h);
  for (let y = -8; y < h; y += 8) for (let x = 0; x < w + 8; x += 10) { const ox = (y / 8) % 2 ? 5 : 0, k = 0.7 + rnd() * 0.4; const gr = g.createLinearGradient(0, y, 0, y + 12); gr.addColorStop(0, shade(hex, k * 1.2)); gr.addColorStop(1, shade(hex, k * 0.55)); g.fillStyle = gr; g.beginPath(); g.moveTo(x + ox - 5, y); g.lineTo(x + ox + 5, y); g.lineTo(x + ox + 5, y + 7); g.quadraticCurveTo(x + ox, y + 13, x + ox - 5, y + 7); g.closePath(); g.fill(); } }, [5, 5]); }
function rings(hex) { return canvasTex('rings' + hex, 128, 128, (g, w, h) => { seed = 17; g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 9) for (let x = 4; x < w; x += 9) { g.strokeStyle = shade(hex, 0.6 + rnd() * 0.5); g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.stroke(); } }, [5, 5]); }
function leather(hex) { return canvasTex('lea' + hex, 64, 64, (g, w, h) => { seed = 19; g.fillStyle = hex; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = shade(hex, 0.75 + rnd() * 0.45); g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); } }, [2, 2]); }
function crustTex(hex, kind) { return canvasTex('crust' + kind + hex, 256, 256, (g, w, h) => { seed = kind === 'lime' ? 41 : 43; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  if (kind === 'lime') { for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * 16; g.fillStyle = shade(hex, 0.78 + rnd() * 0.42); g.beginPath(); for (let a = 0; a < 7; a++) { const q = a / 7 * Math.PI * 2, rr = r * (0.6 + rnd() * 0.5); g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.8); } g.fill(); }
    g.strokeStyle = shade(hex, 0.55); g.lineWidth = 1; for (let i = 0; i < 90; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (rnd() - 0.5) * 18; y += (rnd() - 0.5) * 18; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(232,228,214,0.35)' : 'rgba(60,56,50,0.25)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } }
  else { for (let i = 0; i < 1500; i++) { g.fillStyle = shade(hex, 0.85 + rnd() * 0.25); g.fillRect(rnd() * w, rnd() * h, 1, 1); }
    for (let i = 0; i < 70; i++) { let x = rnd() * w, y = rnd() * h; const L2 = 20 + rnd() * 50, dy = (rnd() - 0.5) * 0.5; const pts = []; for (let j = 0; j <= 8; j++) pts.push([x + j / 8 * L2, y + j / 8 * L2 * dy + Math.sin(j * 1.3 + i) * 2.5]);
      for (const [o, col, lw] of [[2, shade(hex, 1.15), 2], [0, shade(hex, 0.62), 1.6]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([px, py], q) => (q ? g.lineTo(px, py + o) : g.moveTo(px, py + o))); g.stroke(); } }
    for (let i = 0; i < 110; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rnd() < 0.55 ? 'rgba(70,62,50,0.3)' : 'rgba(150,146,136,0.25)'; g.beginPath(); g.ellipse(x, y, 3 + rnd() * 12, 2 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); } } }, [2, 2]); }
function skinTex(hex) { return canvasTex('skin' + hex, 64, 64, (g, w, h) => { seed = 23; g.fillStyle = hex; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = shade(hex, 0.9 + rnd() * 0.16); g.fillRect(rnd() * w, rnd() * h, 1, 1); } }); }
function woodTex(hex) { return canvasTex('wood' + hex, 32, 128, (g, w, h) => { seed = 29; g.fillStyle = hex; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x++) { g.fillStyle = shade(hex, 0.75 + rnd() * 0.4); g.globalAlpha = 0.5; g.fillRect(x, 0, 1, h); } g.globalAlpha = 1; }, [1, 1]); }
function hairTex(hex) { return canvasTex('hair' + hex, 64, 64, (g, w, h) => { seed = 31; g.fillStyle = hex; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.strokeStyle = shade(hex, 0.6 + rnd() * 0.8); g.globalAlpha = 0.6; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + rnd() * 3 - 1.5, y + 6 + rnd() * 6); g.stroke(); } g.globalAlpha = 1; }, [2, 2]); }
const MAT = new Map();
function mat(key, o) { if (MAT.has(key)) return MAT.get(key); const m = addRim(new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o })); MAT.set(key, m); return m; }      /* the edge of light (rim.js, sitting 146) */

// ---- a skinned mesh made of swept parts. Every part is rings of points along a line, each ring weighted to one or two bones.
class Build {
  constructor() { this.p = []; this.n = []; this.uv = []; this.si = []; this.sw = []; this.ix = []; this.groups = []; this.mats = []; }
  matIx(m) { let i = this.mats.indexOf(m); if (i < 0) { this.mats.push(m); i = this.mats.length - 1; } return i; }
  // rings: [{ c: [x,y,z], rx, rz, w: [[bone, weight], ...], f?: (theta) => radius factor, oz?: front bulge }], seg: points per ring
  sweep(rings, seg, m, o = {}) { const base = this.p.length / 3, start = this.ix.length;
    rings.forEach((R, i) => { for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, f = R.f ? R.f(a, i) : 1, ca = Math.cos(a), sa = Math.sin(a);
        const sq = R.sq ? Math.sign(ca) * Math.pow(Math.abs(ca), R.sq) : ca, sz = R.sq ? Math.sign(sa) * Math.pow(Math.abs(sa), R.sq) : sa;
        this.p.push(R.c[0] + sq * R.rx * f, R.c[1], R.c[2] + sz * R.rz * f + (R.oz || 0) * Math.max(0, sa)); this.n.push(ca, 0, sa); this.uv.push(j / seg * (o.u || 1), i / (rings.length - 1) * (o.v || 1));
        const w = R.w.slice(0, 4); while (w.length < 4) w.push([0, 0]); const tot = w.reduce((s, q) => s + q[1], 0) || 1; for (const q of w) { this.si.push(q[0]); this.sw.push(q[1] / tot); } } });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, b = a + seg + 1; this.ix.push(a, b, a + 1, a + 1, b, b + 1); }
    if (o.capTop || o.capBot) { const cap = (ri, up) => { const R = rings[ri], c = this.p.length / 3; this.p.push(...R.c); this.n.push(0, up ? 1 : -1, 0); this.uv.push(0.5, 0.5); const w = R.w.slice(0, 4); while (w.length < 4) w.push([0, 0]); const tot = w.reduce((s, q) => s + q[1], 0) || 1; for (const q of w) { this.si.push(q[0]); this.sw.push(q[1] / tot); }
        const r0 = base + ri * (seg + 1); for (let j = 0; j < seg; j++) up ? this.ix.push(c, r0 + j + 1, r0 + j) : this.ix.push(c, r0 + j, r0 + j + 1); }; if (o.capBot) cap(0, false); if (o.capTop) cap(rings.length - 1, true); }
    // a part swept downward (an arm, a leg, a boot, a hand, an apron) would face inward: turn its triangles to face out (sitting 101)
    if (rings.length > 1 && rings[rings.length - 1].c[1] < rings[0].c[1]) for (let i = start; i < this.ix.length; i += 3) { const t = this.ix[i + 1]; this.ix[i + 1] = this.ix[i + 2]; this.ix[i + 2] = t; }
    this.groups.push([start, this.ix.length - start, this.matIx(m)]); }
  mesh(skel) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); 
    { const by = new Map(); for (const [s0, c, m] of this.groups) { if (!by.has(m)) by.set(m, []); const L = by.get(m); for (let i = s0; i < s0 + c; i++) L.push(this.ix[i]); } const ix = []; for (const [m, L] of by) { g.addGroup(ix.length, L.length, m); for (const v of L) ix.push(v); } g.setIndex(ix); } /* one draw per material */ g.computeVertexNormals(); const M = new THREE.SkinnedMesh(g, this.mats); M.bind(skel); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6; M.boundingSphere = g.boundingSphere.clone(); return M; }
}
const lerp = (a, b, t) => a + (b - a) * t, sm = (t) => t * t * (3 - 2 * t), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---- who looks how (new). Heights in metres. Colours: the drawn figures' own (art.js R), carried over so each reads as themselves.
export const LOOKS = {
  rafe: { h: 1.79, sh: 0.205, hip: 0.15, chest: [0.17, 0.115], waist: [0.145, 0.1], limb: 1, skin: '#b9835f', hair: '#2e231c', hairStyle: 'cropped', stubble: true, age: 34,
    coat: { tex: 'rings', col: '#9ea8ae', base: '#59626a', len: 0.62 }, under: '#59626a', legs: '#3d434a', boots: '#3a2e27', cloak: { col: '#444b52', len: 1.0, worn: true }, belt: '#5c4331' },
  merrick: { h: 1.86, sh: 0.235, hip: 0.17, chest: [0.205, 0.145], waist: [0.185, 0.14], limb: 1.18, skin: '#b9835f', hair: '#8b8d8c', hairStyle: 'thin', stubble: true, age: 45, brow: 1.2,
    coat: { tex: 'scale', col: '#6b5f45', base: '#6b5f45', len: 0.66 }, under: '#584f43', legs: '#584f43', boots: '#3a2e27', scarf: '#8f3d24', belt: '#5c4331' },
  edda: { h: 1.68, sh: 0.19, hip: 0.165, chest: [0.16, 0.12], waist: [0.14, 0.11], limb: 1.05, skin: '#c79a78', hair: '#3a2a20', hairStyle: 'tied', age: 33, female: true,
    coat: { tex: 'wool', col: '#6b6f62', base: '#6b6f62', len: 0.72 }, apron: '#5a4332', under: '#6b6f62', legs: '#4a4c44', boots: '#3a2e27', kerchief: '#a97a2e', belt: '#5c4331' }
};
// the folk (sitting 97): each drawn folk figure's own colours and marks (art.js FOLKS, from their entries) made a body. Heights, builds,
// hair and who is a woman or a child are new where an entry does not give them (Ossa, Sere, Iss, Moth, Sabeth and Sella are women by their
// entries; the runner is a girl; W11's boy is starving and small)
const C0 = { skin: '#b9835f', pale: '#c79a78', hairDark: '#3a2a20', hairGrey: '#8b8d8c', watch: '#59626a', cloak: '#444b52', leather: '#5c4331', jack: '#6b5f45', rust: '#8f3d24', wool: '#6b6f62', ochre: '#a97a2e', apron: '#5a4332', hide: '#584f43' };
const FOLK = {
  a: { cloth: C0.jack, pants: C0.hide, hair: C0.hairGrey, age: 55 }, b: { cloth: C0.cloak, pants: C0.wool, hair: C0.hairDark, kerchief: C0.rust, skin: C0.pale, female: true }, c: { cloth: C0.watch, pants: C0.cloak, hair: C0.hairGrey, stubble: true, age: 50 },
  d: { cloth: C0.hide, pants: C0.wool, hair: C0.hairDark, skin: C0.pale, age: 28 }, e: { cloth: C0.hide, pants: C0.cloak, hair: C0.hairDark, scarf: '#5f5a50', age: 35 },
  r: { cloth: '#5e6248', pants: '#4a4038', hair: '#6b4a30', scarf: '#8a7448', skin: C0.pale, female: true, h: 1.42, right: 'staff', age: 14 },
  edrin: { cloth: C0.wool, pants: '#4f4a42', hair: '#cfccc4', beard: '#cfccc4', bib: true, age: 75, h: 1.7, hairStyle: 'thin' },
  ossa: { cloth: C0.jack, pants: C0.wool, hair: '#4a3424', apron: '#4a3426', female: true, age: 40 },
  hesh: { cloth: '#3f3b34', pants: '#38342e', hair: '#2c241e', skin: C0.pale, age: 30, thin: true }, sere: { cloth: '#6a5846', pants: '#4a4038', hair: '#9a958c', kerchief: '#5a4a3a', female: true, age: 60, right: 'staff' },
  kett: { cloth: '#4c5044', pants: '#3e3c36', hair: '#5a4430', skin: C0.pale, age: 25, thin: true }, brik: { cloth: '#5a4836', pants: '#433a30', hair: '#3a2c22', age: 30, broad: true, back: 'frame' },
  iss: { cloth: '#45403c', pants: '#3a3533', hair: '#1e1a18', scarf: '#6a5c4a', skin: C0.pale, female: true, age: 26 }, moth: { cloth: '#5a5a4e', pants: '#46443c', hair: '#6b5038', kerchief: '#7a6a50', female: true, age: 22, left: 'board' },
  sabeth: { cloth: '#3e4048', pants: '#38363a', hair: '#4a3a2e', skin: C0.pale, female: true, age: 35, back: 'satchel' }, coll: { cloth: '#8c7c62', pants: '#6a5e4c', hair: '#5a4634', skin: C0.pale, age: 45 },
  desk: { cloth: C0.jack, pants: C0.hide, hair: C0.hairDark, back: 'desk', age: 30 }, reuben: { cloth: '#4a4a40', pants: C0.wool, hair: '#5e4632', age: 42, cloak: '#3c3a32' },
  luke: { cloth: '#566056', pants: '#48443c', hair: '#7a5a3a', age: 19, right: 'spear' }, sella: { cloth: '#5a5046', pants: C0.wool, hair: '#5a4a3c', kerchief: '#6e6a5a', female: true, age: 50, right: 'rod' },
  boy: { cloth: '#5c3c36', pants: '#4a423a', hair: '#3e3024', skin: C0.pale, h: 1.38, thin: true, age: 12, right: 'dagger', bare: true, coatLen: 1.0 }, bren: { cloth: C0.jack, pants: C0.hide, hair: '#4a3626', age: 40, strap: true },
  oren: { cloth: '#4a4844', pants: C0.wool, hair: '#3a3028', age: 45, mail: true, right: 'sword' }, carrier: { cloth: C0.jack, pants: C0.hide, hair: C0.hairDark, back: 'frame', age: 30 },
  qa: { cloth: C0.cloak, pants: C0.wool, hair: C0.hairGrey, kerchief: C0.rust, skin: C0.pale, female: true, age: 60, right: 'jar' }, qb: { cloth: '#5a5244', pants: C0.hide, hair: C0.hairDark, age: 35, right: 'pail' },
  qc: { cloth: C0.wool, pants: '#4a443c', hair: '#6b4a30', scarf: '#7a6a50', skin: C0.pale, female: true, age: 30, right: 'jar' },
  lew: { cloth: C0.hide, pants: C0.wool, hair: C0.hairDark, scarf: '#8e897c', skin: C0.pale, h: 1.84, thin: true, age: 50, right: 'axe' } };
import { PEOPLE } from './people-looks.js';
import { HEAD } from './head-mesh.js';
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
export function lookOf(kind) { if (LOOKS[kind]) return LOOKS[kind];
  if (kind.startsWith('person-')) { const P = PEOPLE[kind.slice(7)]; if (!P) return null; const w = P.wear, fem = !!P.female, young = P.age < 16, t = w.thin * (young ? 0.88 : 1), H = P.h;
    return { h: H, sh: (fem ? 0.18 : 0.205) * t, hip: fem ? 0.165 : 0.15, chest: [(fem ? 0.155 : 0.17) * t, (fem ? 0.115 : 0.12) * t], waist: [(fem ? 0.135 : 0.15) * t * (t > 1 ? 1.06 : 1), (fem ? 0.105 : 0.11) * t * (t > 1 ? 1.08 : 1)], limb: t * (young ? 0.85 : 1),
      skin: w.mk && w.mk.pale ? '#' + new THREE.Color(P.skin).lerp(new THREE.Color('#e2d6ca'), 0.35).getHexString() : P.skin, hair: P.hair, hairStyle: P.hairStyle, mk: w.mk || {}, lines: P.face.lines, fat: w.thin, headK: young ? 1 + 0.35 * clamp((16 - P.age) / 12, 0, 1) : 1, beard: P.beard || null, stubble: !!P.stubble, eyes: P.eyes, age: P.age, female: fem, jaw: P.face.jaw, brow: P.face.brow, nose: P.face.nose, cheek: P.face.cheek, width: P.face.width, hunch: w.stoop || 0,
      coat: { tex: w.mail ? 'mail' : 'wool', col: w.mail ? '#7d8388' : w.coat, base: w.coat, len: w.coatLen || (fem ? 0.82 : 0.64) }, under: w.under, legs: w.legs, boots: '#3a2e27', belt: '#4a3a2c',
      kerchief: w.kerchief || (P.hairStyle === 'kerchief' ? '#6a5a48' : null), scarf: w.scarf, apron: w.apron, cloak: w.cloak ? { col: w.cloak, len: 0.6 } : null, kit: w.kit, person: P.name }; } const key = kind === 'lew' || kind === 'lew-bare' ? 'lew' : kind.replace(/^folk-/, ''), F = FOLK[key]; if (!F) return null; const h = hash(key), fem = !!F.female, young = (F.age || 30) < 16;
  const H = F.h || (fem ? 1.6 + (h % 9) / 100 : 1.7 + (h % 13) / 100), thin = F.thin ? 0.85 : F.broad ? 1.15 : 1;
  return { h: H, sh: (fem ? 0.18 : 0.205) * thin * (young ? 0.88 : 1), hip: fem ? 0.165 : 0.15, chest: [(fem ? 0.155 : 0.17) * thin, (fem ? 0.115 : 0.12) * thin], waist: [(fem ? 0.135 : 0.15) * thin, (fem ? 0.105 : 0.11) * thin], limb: thin * (young ? 0.85 : 1),
    skin: F.skin || C0.skin, hair: F.hair, hairStyle: F.hairStyle || (fem ? 'tied' : (F.age || 30) > 50 ? 'thin' : 'cropped'), stubble: !fem && !young && !F.beard, age: F.age || 30, female: fem,
    coat: { tex: F.mail ? 'mail' : 'wool', col: F.mail ? '#7d8388' : F.cloth, base: F.cloth, len: F.coatLen || (fem ? 0.78 : 0.62) }, under: F.cloth, legs: F.pants, boots: F.bare ? (F.skin || C0.pale) : '#3a2e27', belt: '#4a3a2c',
    kerchief: F.kerchief, scarf: F.scarf, apron: F.apron || (F.bib ? '#5c4331' : null), cloak: F.cloak ? { col: F.cloak, len: 0.55 } : null, beard: F.beard, kit: { right: F.right || null, left: F.left || null, back: F.back || null } }; }
// the goblin and the ork (lore/bestiary.md): beasts, not people, built on the people's skeleton because they stand and carry. The goblin:
// 1.20 to 1.40 m, narrow, long in the fingers and forearm, large mobile ears that fold when damaged and stay folded, grey to grey-green
// skin that takes ash, large eyes that shine back torchlight; knives taken from the dead. The ork: 1.80 to 2.05 m, heavy-boned and deep-
// chested, thick hide over the shoulders and forearms, a wide jaw with heavy lower teeth, grey to ash-brown; Watch shields and cleavers
// it cannot make or mend. New: how each is shaped and coloured, the rag and the straps, the stoop.
const BEASTMEN = {
  goblin: { h: 1.3, sh: 0.15, hip: 0.12, chest: [0.12, 0.09], waist: [0.1, 0.08], limb: 0.78, arms: 1.22, skin: '#7a8070', hair: '#3a3a30', hairStyle: 'none', age: 30, head: 'goblin', hunch: 0.42, eyes: '#c8a24a',
    coat: { tex: 'wool', col: '#4a463c', len: 0.3 }, under: '#7a8070', legs: '#7a8070', boots: '#6a7062', belt: '#3a2e24', kit: { right: 'dagger' } },
  ork: { h: 1.95, sh: 0.27, hip: 0.19, chest: [0.235, 0.175], waist: [0.205, 0.155], limb: 1.38, arms: 1.06, skin: '#737066', hair: '#4a4640', hairStyle: 'none', age: 40, head: 'ork', hunch: 0.18, eyes: '#3a2a18',
    coat: { tex: 'wool', col: '#584f43', len: 0.5 }, under: '#737066', legs: '#4a443a', boots: '#3a3028', belt: '#3a2e24', kit: { right: 'axe', left: 'shield' } } };
// the blind quarry-troll (the bestiary): 2.60 m hunched, 1.60 m across the shoulders; huge forearms and fists, short thick legs; a skull
// with two shallow pits under a heavy brow and wide folded ear-flaps; grey hide crusted with stone dust and lime. The Blackfen Ogre:
// 2.90 to 3.20 m, long arms and short bowed legs, the body carried forward, the head low between the shoulders, hairless folded grey
// hide crusted with ash and mud, a broad nose and a small dull eye, a stripped tree limb, and nothing worn
BEASTMEN.troll = { h: 2.6, sh: 0.5, hip: 0.29, chest: [0.47, 0.38], waist: [0.33, 0.3], upper: 1.25, fore: 1.7, thigh: 1.55, limb: 2.4, arms: 1.25, legK: 0.72, skin: '#8f8a80', hair: '#6e6a62', hairStyle: 'none', age: 60, head: 'troll', hunch: 0.85, fists: 2.2, headK: 1.55, neckSink: 0.09, headFwd: 0.05, neck: 2.2, hump: 0.07,
  crust: 'lime', coat: { tex: 'none', col: '#9a958a', len: 0 }, under: '#8f8a80', legs: '#857f74', boots: '#857f74', belt: null, kit: {} };
BEASTMEN.ogre = { h: 3.05, sh: 0.56, hip: 0.35, chest: [0.5, 0.42], waist: [0.46, 0.4], upper: 1.1, fore: 1.25, thigh: 1.35, limb: 2.5, arms: 1.3, legK: 0.62, skin: '#625d54', hair: '#5a564e', hairStyle: 'none', age: 50, crust: 'fold', head: 'ogre', hunch: 0.6, fists: 1.6, headK: 1.5, neckSink: 0.11, headFwd: 0.07, neck: 2.4, hump: 0.09, wscale: 1.6,
  coat: { tex: 'none', col: '#7e7a72', len: 0 }, under: '#5a554c', legs: '#5a554c', boots: '#4e4a42', belt: null, kit: { right: 'club' } };
BEASTMEN['ork-cleaver'] = BEASTMEN.ork; BEASTMEN['ork-bare'] = { ...BEASTMEN.ork, kit: { right: 'axe' } };
export const has3d = (kind) => !!(BEASTMEN[kind] || lookOf(kind));
export const hasPerson = (key) => !!PEOPLE[key];
export const personByName = (nm) => { for (const [k, P] of Object.entries(PEOPLE)) { const first = P.name.split(',')[0]; if (nm === P.name || nm === first || nm.startsWith(first + ',') || nm.startsWith(first + ' (')) return k; } return null; };
export const kitOf = (kind) => { const L = BEASTMEN[kind] || lookOf(kind); return L ? L.kit || {} : null; };

// ---- the bones: hips is the root; the figure faces +z, its left is +x
const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'shL', 'armL', 'foreL', 'handL', 'shR', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
const B = Object.fromEntries(BONES.map((b, i) => [b, i]));

export function makeBody(kind, opts = {}) {
  const L = { ...(BEASTMEN[kind] || lookOf(kind)), ...(opts.look || {}) }, H = L.h, k = H / 1.78, sh = L.sh, hipW = L.hip, lm = L.limb || 1;
  L._key = kind; if (!L.person && PEOPLE[kind]) { const P = PEOPLE[kind]; L.mk = P.wear.mk || {}; L.lines = P.face.lines; for (const q of ['jaw', 'brow', 'nose', 'cheek', 'width']) if (L[q] == null) L[q] = P.face[q]; }
  const MK = L.mk || {};
  const legLen = 0.49 * H * (L.legK || 1), hipY = legLen + 0.045 * k, thighL = legLen * 0.5, shinL = legLen * 0.5 - 0.02, chestY = hipY + 0.25 * H * 0.98, neckY = hipY + 0.335 * H, headY = neckY + 0.06 * k;
  const armTop = neckY - 0.035 * k, upperL = 0.175 * H * (L.arms || 1), foreL = 0.155 * H * (L.arms || 1);
  // the skeleton in its rest pose (arms hanging a little out from the body)
  const bones = BONES.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), P = (b, x, y, z) => bones[B[b]].position.set(x, y, z);
  P('hips', 0, hipY, 0); P('spine', 0, 0.12 * k, -0.005); P('chest', 0, chestY - hipY - 0.12 * k, -0.005); P('neck', 0, neckY - chestY, 0.005); P('head', 0, 0.06 * k, 0.01);
  for (const [s, x] of [['L', 1], ['R', -1]]) { P('sh' + s, x * (sh - 0.035), armTop - chestY, -0.01); P('arm' + s, x * 0.035, -0.01, 0); P('fore' + s, x * 0.012, -upperL, 0); P('hand' + s, 0, -foreL, 0.005);
    P('thigh' + s, x * hipW * 0.62, -0.045 * k, 0); P('shin' + s, 0, -thighL, 0.005); P('foot' + s, 0, -shinL, -0.01); }
  const par = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', shL: 'chest', armL: 'shL', foreL: 'armL', handL: 'foreL', shR: 'chest', armR: 'shR', foreR: 'armR', handR: 'foreR', thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR' };
  for (const [c, p] of Object.entries(par)) bones[B[p]].add(bones[B[c]]);
  const root = new THREE.Group(); root.add(bones[0]); bones[0].updateMatrixWorld(true);
  const skel = new THREE.Skeleton(bones), W = (b) => bones[B[b]].getWorldPosition(new THREE.Vector3()).toArray();
  const M = {
    skin: L.crust ? mat('crust' + L.crust + L.skin, { map: crustTex(L.skin, L.crust), roughness: 0.97 }) : mat('skin' + L.skin, { map: skinTex(L.skin), roughness: 0.7 }),
    under: L.crust ? mat('crust' + L.crust + L.under, { map: crustTex(L.under, L.crust), roughness: 0.97 }) : mat('wool' + L.under, { map: wool(L.under) }), legs: L.crust ? mat('crust' + L.crust + L.legs, { map: crustTex(L.legs, L.crust), roughness: 0.97 }) : mat('wool' + L.legs, { map: wool(L.legs) }),
    boots: mat('lea' + L.boots, { map: leather(L.boots), roughness: 0.6 }), belt: mat('lea' + L.belt, { map: leather(L.belt), roughness: 0.55 }),
    hair: mat('hair' + L.hair, { map: hairTex(L.hair), roughness: 0.9 }),
    coat: L.coat.tex === 'stone' ? mat('stone' + L.coat.col, { map: scales(L.coat.col), roughness: 1 }) : L.coat.tex === 'rings' ? mat('rings' + L.coat.col, { map: rings(L.coat.col), roughness: 0.55, metalness: 0.35 }) : L.coat.tex === 'scale' ? mat('scale' + L.coat.col, { map: scales(L.coat.col), roughness: 0.5, metalness: 0.4 }) : L.coat.tex === 'mail' ? mat('mail' + L.coat.col, { map: mail(L.coat.col, true), roughness: 0.5, metalness: 0.45 }) : mat('wool' + L.coat.col, { map: wool(L.coat.col) }),
    hands: MK.hands ? mat('skinh' + L.skin + MK.hands, { map: skinTex('#' + new THREE.Color(L.skin).lerp(new THREE.Color(MK.hands), 0.55).getHexString()), roughness: 0.75 }) : null,
    eye: mat('eye', { color: 0x15130f, roughness: 0.3 }), brow: mat('brow' + L.hair, { color: new THREE.Color(L.hair).multiplyScalar(0.8), roughness: 1 }), lip: mat('lip' + L.skin, { color: new THREE.Color(L.skin).multiplyScalar(0.78), roughness: 0.6 }) };
  M.hands = M.hands || M.skin; const b = new Build();
  // the legs and the trousers: a sweep from the hip down past the knee to the ankle, blended at the knee
  for (const s of ['L', 'R']) { const T = W('thigh' + s), K = W('shin' + s), A = W('foot' + s), rings = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, y = lerp(T[1] + 0.06, A[1] + 0.06, t), kt = (T[1] - y) / (T[1] - A[1]), x = lerp(T[0], A[0], kt), z = lerp(T[2], A[2], kt);
      const r = (kt < 0.5 ? lerp(0.085, 0.055, kt / 0.5) : lerp(0.058, 0.04, (kt - 0.5) / 0.5)) * lm * (L.thigh || 1) * (kt < 0.15 ? 1.08 : 1), knee = 1 - clamp(Math.abs(kt - 0.5) / 0.09, 0, 1);
      rings.push({ c: [x, y, z], rx: r, rz: r * (kt > 0.55 && kt < 0.85 ? 1.12 : 1), oz: knee * 0.012, w: kt < 0.42 ? [[B['thigh' + s], 1]] : kt > 0.58 ? [[B['shin' + s], 1]] : [[B['thigh' + s], 1 - sm((kt - 0.42) / 0.16)], [B['shin' + s], sm((kt - 0.42) / 0.16)]] }); }
    const peg = MK.peg === s; if (peg) { const cut = rings.slice(0, 8); b.sweep(cut, 14, M.legs, { capBot: true }); const pr = [], K0 = cut[cut.length - 1].c;
      for (let i = 0; i <= 6; i++) { const t = i / 6, y = lerp(K0[1] + 0.02, A[1] - 0.075, t); pr.push({ c: [lerp(K0[0], A[0], t), y, lerp(K0[2], A[2], t)], rx: lerp(0.034, 0.017, sm(t)) * lm, rz: lerp(0.034, 0.017, sm(t)) * lm, w: [[B['shin' + s], 1]] }); }
      b.sweep(pr, 10, mat('woodm#6e5236', { map: woodTex('#6e5236'), roughness: 0.75 }), { capBot: true });
      const st = []; for (let i = 0; i <= 1; i++) st.push({ c: [K0[0], K0[1] + 0.04 - i * 0.05, K0[2]], rx: 0.05 * lm, rz: 0.05 * lm, w: [[B['shin' + s], 0.6], [B['thigh' + s], 0.4]] }); b.sweep(st, 12, M.belt); continue; }
    b.sweep(rings, 14, M.legs);
    // the boot: from mid-shin to the toe, long at the front
    const brings = []; for (let i = 0; i <= 8; i++) { const t = i / 8, y = lerp(A[1] + 0.2, A[1] - 0.075, sm(t)), fwd = t > 0.55 ? (t - 0.55) / 0.45 : 0;
      brings.push({ c: [A[0], y, A[2] + 0.015 + fwd * 0.03], rx: 0.048 * lm + fwd * 0.004, rz: 0.05 + fwd * 0.085, oz: fwd * 0.045, sq: t > 0.6 ? 0.7 : 1, w: t < 0.35 ? [[B['shin' + s], 1]] : [[B['foot' + s], 1]] }); }
    b.sweep(brings, 14, M.boots, { capBot: true }); }
  // the body: from the crotch to the neck; the waist, the chest, the shoulders. Skin, then the under-tunic over it
  // the trunk, ring by ring from the crotch to the neck: hips, waist, chest, then the shoulders' breadth and the slope of them to the neck
  const torsoRings = (grow) => { const hum = !L.head && !L.crust && !L.hump, R = [], Y0 = hipY - 0.07 * k, Ysh = armTop + (hum ? -0.025 : 0.03) * k, Y1 = neckY + (hum ? 0.03 * k : 0.015) + (L.hump || 0) * k, n = hum ? 22 : 18, nk = L.neck || 1;
    const key = [[0, hipW + 0.02, 0.105], [0.3, L.waist[0], L.waist[1]], [0.62, L.chest[0], L.chest[1]], [0.86, sh + 0.02, L.chest[1] * 0.9]];
    for (let i = 0; i <= n; i++) { const t = i / n, y = lerp(Y0, Y1, t), tt = (y - Y0) / (Ysh - Y0); let wx, wz;
      if (tt <= 0.86 / 0.86 * 1) { const q = clamp(tt * 0.86, 0, 0.86); let j = 0; while (j < key.length - 2 && q > key[j + 1][0]) j++; const A = key[j], Bk = key[j + 1], u = sm(clamp((q - A[0]) / (Bk[0] - A[0]), 0, 1)); wx = lerp(A[1], Bk[1], u); wz = lerp(A[2], Bk[2], u); }
      else { const u = clamp((y - Ysh) / (Y1 - Ysh), 0, 1), e = hum ? 1 - Math.pow(u, 1.35) : Math.sqrt(Math.max(0, 1 - u * u)); const e2 = L.hump ? Math.pow(e, 0.75) : e; wx = 0.062 * k * nk + (sh + 0.02 - 0.062 * k * nk) * e2; wz = 0.06 * k * nk + (L.chest[1] * 0.9 - 0.06 * k * nk) * e2; }
      const w = t < 0.25 ? [[B.hips, 1]] : t < 0.45 ? [[B.hips, 1 - sm((t - 0.25) / 0.2)], [B.spine, sm((t - 0.25) / 0.2)]] : t < 0.62 ? [[B.spine, 1 - sm((t - 0.45) / 0.17)], [B.chest, sm((t - 0.45) / 0.17)]] : t < 0.92 ? [[B.chest, 1]] : [[B.chest, 1 - sm((t - 0.92) / 0.08)], [B.neck, sm((t - 0.92) / 0.08)]];
      R.push({ c: [0, y, -0.01 - (L.hump && y > Ysh ? clamp((y - Ysh) / (Y1 - Ysh), 0, 1) * L.hump * 0.45 * k : 0)], rx: wx * grow * (hum && tt < 1 ? 0.97 : 1), rz: wz * grow, sq: hum ? 0.92 : 0.8, oz: L.female && tt > 0.55 && tt < 0.8 ? 0.02 * sm(1 - Math.abs(tt - 0.68) / 0.12) : 0, w }); } return R; };
  b.sweep(torsoRings(1.0), 18, M.under, { capTop: !!L.hump });
  // the arms, in the under-tunic's sleeves to the wrist, and bare hands
  for (const s of ['L', 'R']) { const S = W('arm' + s), E = W('fore' + s), Hd = W('hand' + s), rings = [];
    const hum2 = !L.head && !L.crust && !L.hump; for (let i = 0; i <= 12; i++) { const t = i / 12, y = lerp(S[1] + (hum2 ? -0.012 : 0.03), Hd[1] + 0.01, t), at = (S[1] - y) / (S[1] - Hd[1]), x = lerp(S[0], Hd[0], at), z = lerp(S[2], Hd[2], at), e = upperL / (upperL + foreL);
      const r = (at < e ? (lerp(0.064, 0.05, at / e) + 0.008 * Math.sin(Math.min(1, at / e) * Math.PI)) * (L.upper || 1) : (lerp(0.05, 0.036, (at - e) / (1 - e)) + (L.fore ? 0.02 : 0.006) * Math.sin(Math.min(1, (at - e) / (1 - e) * (L.fore ? 1.3 : 2)) * Math.PI)) * (L.fore || 1)) * lm, wb = at < e - 0.06 ? [[B['arm' + s], 1]] : at > e + 0.06 ? [[B['fore' + s], 1]] : [[B['arm' + s], 1 - sm((at - e + 0.06) / 0.12)], [B['fore' + s], sm((at - e + 0.06) / 0.12)]];
      rings.push({ c: [x, y, z], rx: r * (hum2 && i === 0 ? 0.7 : 1), rz: r * 0.95 * (hum2 && i === 0 ? 0.7 : 1), w: at < 0.06 ? [[B['sh' + s], 0.4], [B['arm' + s], 0.6]] : wb }); }
    b.sweep(rings, 12, M.under, { capTop: true }); (M.armRings = M.armRings || {})[s] = rings;
    if (L.fists) { const fr = 0.036 * lm * (L.fore || 1) * 1.15, hr = []; for (let i = 0; i <= 10; i++) { const t = i / 10, prof = Math.pow(Math.sin(Math.min(1, 0.08 + t * 0.92) * Math.PI), 0.6), y = Hd[1] + 0.02 - t * fr * 2.3;
        hr.push({ c: [Hd[0], y, Hd[2] + fr * 0.15 * Math.sin(t * Math.PI)], rx: fr * (0.75 + 0.25 * prof) * (0.35 + 0.65 * prof), rz: fr * 1.15 * (0.35 + 0.65 * prof) * (1 + 0.08 * Math.sin(t * Math.PI * 4)), w: [[B['hand' + s], 1]] }); }
      b.sweep(hr, 12, M.hands, { capTop: true, capBot: true }); continue; }
    const hl = s === 'L' && MK.fingersGone ? 1 - MK.fingersGone * 0.12 : 1, hr = [], flat = L.head || L.crust ? 1 : 0.62, sx = s === 'L' ? 1 : -1; if (flat < 1) { const th = []; for (let i = 0; i <= 4; i++) { const t = i / 4; th.push({ c: [Hd[0] - sx * (0.008 + t * 0.012) * k, Hd[1] - 0.012 * k - t * 0.05 * k, Hd[2] + (0.024 + t * 0.012) * k], rx: (0.011 - t * 0.003) * k * lm, rz: (0.011 - t * 0.003) * k * lm, w: [[B['hand' + s], 1]] }); } b.sweep(th, 8, M.hands, { capBot: true }); }
    for (let i = 0; i <= 6; i++) { const t = i / 6, y = Hd[1] + 0.012 - t * 0.11 * k * hl, f = Math.sin(Math.min(1, 0.15 + t) * Math.PI * 0.9); hr.push({ c: [Hd[0], y, Hd[2] + 0.012 + t * 0.012], rx: (0.022 + 0.012 * f) * lm * flat * (L.fists || 1) / (L.fists ? 1.6 : 1), rz: (0.03 + 0.016 * f) * lm * (flat < 1 ? 1.12 : 1) * (L.fists || 1) / (L.fists ? 1.6 : 1), w: [[B['hand' + s], 1]] }); }
    b.sweep(hr, 10, M.hands, { capBot: true }); }
  // the neck, swept and bound; the head is sculpted and rides the head bone (makeHead, below)
  { const Hc = W('head'), R0 = 0.098 * k, rings = [], N0 = W('neck');
    for (let i = 0; i <= 4; i++) { const t = i / 4; rings.push({ c: [0, lerp(N0[1] - 0.02, Hc[1] + 0.02, t), lerp(N0[2] - 0.01, Hc[2] - 0.01, t)], rx: (L.head || L.crust ? 0.066 : 0.054) * k * (L.neck || 1), rz: (L.head || L.crust ? 0.068 : 0.056) * k * (L.neck || 1), w: t < 0.5 ? [[B.neck, 1]] : [[B.neck, 1 - t], [B.head, t]] }); }
    b.sweep(rings, 12, M.skin); }
  // the coat over the tunic: ring mail, scale or wool, from the shoulders to below the hips, flaring over the thighs
  if (L.coat.len > 0) { const C = L.coat, R = torsoRings(1.1).filter((r, i, a) => i >= 1 && i <= Math.round((a.length - 1) * 16 / 18)).map((r) => ({ ...r }));
    const hum4 = !L.head && !L.crust && !L.hump, drop = hum4 ? C.len * legLen * 0.75 : C.len * 0.42, gown = hum4 && C.len > 0.9, skirt = []; const y0 = R[0].c[1]; for (let i = 1; i <= (hum4 ? 7 : 5); i++) { const t = i / (hum4 ? 7 : 5), y = y0 - t * drop; skirt.push({ c: [0, y, -0.015], rx: (hipW + 0.07 + t * (gown ? 0.11 : 0.05)) * 1.0, rz: 0.13 + t * (gown ? 0.08 : 0.03), sq: 0.9, w: [[B.hips, 1 - t * (gown ? 0.5 : 0.7)], [B.thighL, t * (gown ? 0.25 : 0.35)], [B.thighR, t * (gown ? 0.25 : 0.35)]] }); }
    b.sweep([...skirt.reverse(), ...R], 20, M.coat, { v: 3 });
    // short sleeves of the coat over the upper arm
    if (hum4 && C.tex === 'wool' && M.armRings) for (const s of ['L', 'R']) { const AR = M.armRings[s], n = AR.length; b.sweep(AR.map((q, i) => ({ ...q, rx: q.rx * 1.16 + 0.005 + (i === n - 1 ? 0.008 : 0), rz: q.rz * 1.16 + 0.005 + (i === n - 1 ? 0.008 : 0) })), 12, M.coat); }
    else for (const s of ['L', 'R']) { const S = W('arm' + s), E = W('fore' + s), r = []; const hum3 = !L.head && !L.crust && !L.hump; for (let i = 0; i <= 4; i++) { const t = i / 4; r.push({ c: [lerp(S[0], E[0], t * 0.6), lerp(S[1] + (hum3 ? -0.005 : 0.04), E[1], t * 0.6), lerp(S[2], E[2], t * 0.6)], rx: 0.068 * lm * (hum3 && i === 0 ? 0.78 : 1), rz: 0.066 * lm * (hum3 && i === 0 ? 0.78 : 1), w: [[B['arm' + s], t < 0.2 ? 0.7 : 1], [B['sh' + s], t < 0.2 ? 0.3 : 0]] }); } b.sweep(r, 12, M.coat); }
    // the belt
    const by = hipY + 0.07 * k, br = []; for (let i = 0; i <= 1; i++) br.push({ c: [0, by + i * 0.045, -0.014], rx: L.waist[0] * 1.17 + 0.012, rz: L.waist[1] * 1.17 + 0.012, sq: 0.85, w: [[B.hips, 0.6], [B.spine, 0.4]] }); b.sweep(br, 20, M.belt);
    if (L.apron) { const am = mat('wool' + L.apron, { map: wool(L.apron) }), ar = []; for (let i = 0; i <= 6; i++) { const t = i / 6; ar.push({ c: [0, by - t * 0.4, 0.02], rx: 0.17, rz: 0.15 + t * 0.03, w: [[B.hips, 1 - t * 0.5], [B.thighL, t * 0.25], [B.thighR, t * 0.25]], f: (a) => (Math.sin(a) > 0.15 ? 1.02 : 0.96) }); } b.sweep(ar, 16, am); } }
  // a scarf over the mouth (Merrick, the lore), a kerchief over the hair (Edda)
  if (L.scarf && L.person) { const N0 = W('neck'), Ch = W('chest'), sm2 = mat('wool' + L.scarf, { map: wool(L.scarf) }), r = []; for (let i = 0; i <= 4; i++) { const t = i / 4, y = lerp(Ch[1] + 0.05 * k, N0[1] + 0.03 * k, t); r.push({ c: [0, y, lerp(Ch[2], N0[2], t) + 0.01], rx: lerp(L.sh * 0.95, 0.075 * k, t), rz: lerp(L.chest[1] * 1.05, 0.08 * k, t), w: [[B.chest, 1 - t], [B.neck, t]] }); } b.sweep(r, 18, sm2); }      // a person's shawl or muffler lies round the neck and shoulders
  else if (L.scarf) { const Hc = W('head'), sm2 = mat('wool' + L.scarf, { map: wool(L.scarf) }), r = []; for (let i = 0; i <= 3; i++) { const t = i / 3; r.push({ c: [0, Hc[1] - 0.04 + t * 0.09, Hc[2] + 0.012], rx: (L.head ? 0.088 : 0.094) * k - t * 0.004, rz: (L.head ? 0.098 : 0.118) * k + (t > 0.3 ? (L.head ? 0.012 : 0.016) : 0), w: [[B.neck, 1 - t], [B.head, t]] }); } b.sweep(r, 18, sm2); }
  if (L.kerchief) { const Hc = W('head'), km = mat('wool' + L.kerchief, { map: wool(L.kerchief) }), r = []; for (let i = 0; i <= 5; i++) { const t = i / 5, yy = Hc[1] + (0.12 + t * 0.105) * k; r.push({ c: [0, yy, Hc[2] - 0.012 * k], rx: (0.096 - t * t * 0.07) * k, rz: (0.11 - t * t * 0.078) * k, w: [[B.head, 1]], f: (a) => (Math.sin(a) > 0.8 && t < 0.4 ? 0.86 : 1) }); } b.sweep(r, 20, km, { capTop: true }); }
  const skin = b.mesh(skel); root.add(skin);
  { const hk = k * (L.headK || 1), hd = makeHead(L, hk); hd.position.set(0, -0.03 * k - (L.neckSink || 0) * k, 0.012 * k + (L.headFwd || 0) * k); bones[B.head].add(hd); }
  // the cloak: a sheet hung from the shoulders down the back, its own three bones so it sways behind a walk (Rafe: the Watch's grey, worn to the weave)
  let cloak = null; if (L.cloak) { const C = L.cloak, cm = mat('wool' + C.col, { map: wool(C.col), side: THREE.DoubleSide }), cb = []; let prev = bones[B.chest]; for (let i = 0; i < 3; i++) { const q = new THREE.Bone(); q.position.set(0, i === 0 ? armTop - chestY + 0.02 : -C.len / 3, i === 0 ? -0.15 : -0.01); prev.add(q); cb.push(q); prev = q; }
    root.updateMatrixWorld(true); const cs = new THREE.Skeleton([...bones, ...cb]), bb = new Build(); const top = cb[0].getWorldPosition(new THREE.Vector3()), rings = [];
    for (let i = 0; i <= 9; i++) { const t = i / 9, y = top.y - t * C.len, wb = t < 0.33 ? [[BONES.length, 1]] : t < 0.66 ? [[BONES.length + 1, 1]] : [[BONES.length + 2, 1]]; rings.push({ c: [0, y, top.z + 0.03 - t * 0.04], rx: sh + 0.03 + t * 0.12, rz: 0.13 + t * 0.06, w: wb, f: (a) => (Math.sin(a) > 0.25 ? 0.001 : 1) }); }
    bb.sweep(rings, 18, cm); cloak = bb.mesh(cs); root.add(cloak); cloak.userData.bones = cb; }
  // what is in the hands and on the back: made by weapon() below, hung on the hand bones
  const kit = { right: null, left: null, back: null };
  const api = { group: root, bones: Object.fromEntries(BONES.map((n, i) => [n, bones[i]])), height: H, kind, kit, cloak, hipY,
    rest: bones.map((q) => q.quaternion.clone()), pos: bones.map((q) => q.position.clone()), sway: 0, swayV: 0, heading: 0, look: L };
  return api;
}

// ---- the head, sculpted (sitting 97): a sphere pushed and pulled into a skull, a jaw and chin, a brow, eye sockets, cheekbones, a nose
// and a mouth; coloured warmer at the cheeks, nose and lips, darker in the sockets and where a beard is cut short; eyes with lids; ears;
// the hair a second skin over the skull, drawn back inside it below its line. All of it rides the head bone. New: every shape here.
const smth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bump = (d, r) => Math.max(0, 1 - (d / r) ** 2) ** 2;
function sculpt(nx, ny, nz, L) { const age = clamp(((L.age || 30) - 25) / 30, 0, 1), fem = L.female ? 1 : 0;
  if (L.head === 'goblin') { let x = nx * 0.07, y = ny * 0.1, z = nz * (nz > 0 ? 0.095 : 0.1); x *= 1 - smth(-0.1, -0.95, ny) * 0.55; z += smth(-0.3, -0.95, ny) * Math.max(0, nz) * 0.02; const front = smth(0.3, 0.95, nz), cx = Math.abs(nx);
    z -= front * 0.02 * bump(Math.hypot(cx - 0.38, ny - 0.12), 0.26); z += front * bump(nx, 0.1) * smth(0.05, -0.1, ny) * smth(-0.35, -0.15, ny) * 0.012; z += front * 0.01 * bump(ny - 0.32, 0.12); return [x, y + 0.1, z]; }
  if (L.head === 'troll') {   // a skull built to catch sound: low and broad, a brow like a ledge of rock, two shallow pits, a wide jaw
    let x = nx * 0.105, y = ny * (ny > 0 ? 0.085 : 0.12), z = nz * (nz > 0 ? 0.1 : 0.105); const front = smth(0.25, 0.95, nz), cx = Math.abs(nx);
    z += front * 0.05 * bump(ny - 0.2, 0.13) * (1 - 0.3 * cx);                      // the brow ledge
    z -= front * 0.032 * bump(Math.hypot(cx - 0.34, ny - 0.03), 0.15);             // the two pits under it
    z += front * 0.018 * bump(nx, 0.2) * bump(ny + 0.12, 0.12); x *= 1 + front * 0.06 * bump(ny + 0.12, 0.1);   // a flat stub of nose
    const jaw = smth(-0.15, -0.75, ny); x *= 1 + jaw * 0.32; z += front * jaw * 0.05;     // the jaw, wider than the skull
    z -= front * 0.012 * bump(ny + 0.42, 0.05) * smth(0.75, 0.2, cx);                  // the mouth, a crease
    y -= smth(0.2, 0.9, nz) * smth(-0.5, -1, ny) * 0.02;                               // the chin carried low
    return [x, y + 0.1, z]; }
  if (L.head === 'ogre') {    // a low, sloping skull, a heavy brow, a broad flat nose, small deep eyes, jowls and an underslung jaw
    let x = nx * 0.1, y = ny * (ny > 0 ? 0.09 : 0.12), z = nz * (nz > 0 ? 0.105 : 0.1); const front = smth(0.25, 0.95, nz), cx = Math.abs(nx);
    z -= front * smth(0.35, 0.95, ny) * 0.035;                                       // the forehead slopes back
    z += front * 0.034 * bump(ny - 0.24, 0.1) * (1 - 0.25 * cx);                     // the brow
    z -= front * 0.02 * bump(Math.hypot(cx - 0.3, ny - 0.13), 0.1);                // deep sockets
    z += front * 0.045 * bump(nx, 0.2) * bump(ny + 0.02, 0.16); x *= 1 + front * 0.1 * bump(ny + 0.08, 0.08) * bump(nx, 0.35);   // the broad nose
    const jaw = smth(-0.2, -0.8, ny); x *= 1 + jaw * 0.26; z += front * jaw * 0.045;    // jowls and the underslung jaw
    z -= front * 0.014 * bump(ny + 0.36, 0.05) * smth(0.7, 0.15, cx);                  // the mouth
    return [x, y + 0.1, z]; }
  if (L.head === 'ork') { let x = nx * 0.088, y = ny * (ny < 0 ? 0.122 : 0.11), z = nz * (nz > 0 ? 0.1 : 0.11); x *= 1 - smth(-0.6, -1, ny) * 0.25; const front = smth(0.3, 0.95, nz), cx = Math.abs(nx);
    z += smth(-0.35, -0.9, ny) * Math.max(0, nz) * 0.03; z += front * 0.022 * bump(ny - 0.2, 0.13); z -= front * 0.012 * bump(Math.hypot(cx - 0.36, ny - 0.08), 0.16); z += front * bump(nx, 0.2) * bump(ny + 0.08, 0.18) * 0.014; x += Math.sign(nx) * 0.012 * bump(Math.hypot(cx - 0.7, ny + 0.45), 0.35);
    return [x, y + 0.11, z]; }
  // the base: wider at the cheekbones than the jaw, a long skull behind, a flat face in front. Sitting 100 (the deep polish): each person's
  // own numbers (jaw, brow, nose, cheek, width) count three times as hard, and a few more come from their name, so no two faces match;
  // a child's face is rounder with a small nose and jaw, a woman's brow and nose are lighter, an old face sags at the jaw.
  const V = L._fv || faceVar(L), kid = clamp((16 - (L.age || 30)) / 12, 0, 1), amp = (q, g) => 1 + ((q == null ? 1 : q) - 1) * g, MK = L.mk || {};
  let rx = 0.074 * (1 + kid * 0.05), ry = 0.118 * (1 + V.fl * 0.035) * (1 - kid * 0.06), rz = 0.1; if (nz < 0) rz = 0.108;
  if (ny < 0) ry = 0.112 * (1 + V.fl * 0.05 + V.cl * 0.035) * (1 - kid * 0.1); else if (ny > 0.2) ry *= 1 + V.fh * 0.03;
  let x = nx * rx, y = ny * ry, z = nz * rz;
  const jw = clamp(amp(L.jaw, 2.4), 0.72, 1.55), jaw = smth(-0.25, -0.62, ny) * 0.14 + smth(-0.62, -0.98, ny) * 0.42;
  x *= 1 - jaw * (1 + fem * 0.25 + kid * 0.3) / jw; z += jaw * Math.max(0, nz) * 0.012 * (1 + V.cl * 0.6);      // the jaw narrows to the chin, the chin forward
  if (nz > 0) { z *= 0.9 + 0.1 * (1 - Math.abs(nx)); }      // a face is flatter than a ball
  const front = smth(0.35, 0.95, nz), cx = Math.abs(nx), es = 0.36 * (1 + V.es * 0.07);
  z += front * 0.012 * bump(ny - 0.2, 0.12) * clamp(amp(L.brow, 3), 0.4, 2) * (1 - fem * 0.5) * (1 - kid * 0.8);      // the brow ridge
  const eyeD = Math.hypot(cx - es, ny - 0.1); z -= front * 0.016 * bump(eyeD, 0.2 * (1 + V.ez * 0.1)) * (1 - kid * 0.3);      // the eye sockets
  const nk = clamp(amp(L.nose, 2.5), 0.5, 1.8) * (1 - fem * 0.15) * (1 - kid * 0.45) * (1 + Math.max(0, (L.age || 30) - 50) * 0.004) * (MK.flatNose ? 0.55 : 1), nwid = 0.12 * (1 + V.nw * 0.22) * (MK.flatNose ? 1.45 : 1);
  const noseW = bump(nx, nwid), noseL = smth(0.14, -0.02, ny) * smth(-0.3, -0.12, ny);
  z += front * noseW * (0.005 + 0.022 * noseL * nk) * (ny < 0.14 && ny > -0.3 ? 1 : 0);      // the bridge and the nose to its tip
  z += front * 0.005 * nk * bump(Math.hypot(cx - 0.085 * (1 + V.nw * 0.25), ny + 0.235), 0.055);      // the wings of the nose
  z += front * bump(nx, 0.08) * bump(ny + 0.3, 0.05) * 0.004;      // under the nose
  const cheek = bump(Math.hypot(cx - 0.55, ny + 0.02 - fem * 0.04), 0.22) * clamp(amp(L.cheek, 3), 0.4, 2); x += Math.sign(nx) * cheek * 0.006; z += cheek * front * 0.005 * (1 - age * 0.5);
  z += kid * front * 0.006 * bump(Math.hypot(cx - 0.42, ny + 0.18), 0.3);      // a child's full cheeks
  x *= clamp(amp(L.width, 1.8), 0.82, 1.2);
  const mw = 0.22 * (1 + V.mw * 0.15) * (1 - kid * 0.15), lf = (1 + fem * 0.5 + V.lf * 0.35) * (1 - age * 0.3);
  z += front * bump(nx, mw) * (bump(ny + 0.4, 0.04) * 0.004 + bump(ny + 0.48, 0.05) * 0.003) * lf - front * bump(nx, mw * 1.1) * bump(ny + 0.44, 0.015) * 0.003;      // the lips, and the line between
  if (MK.seam) y += 0.0045 * bump(Math.hypot(nx - 0.2, ny + 0.44), 0.09) * front;      // the seam pulls the left of his mouth up (Hesh, the lore)
  z -= front * age * 0.004 * bump(Math.hypot(cx - 0.42, ny + 0.25), 0.12);      // hollow under the cheekbone, with age
  const old = clamp(((L.age || 30) - 55) / 25, 0, 1); x += Math.sign(nx) * old * 0.004 * bump(Math.hypot(cx - 0.62, ny + 0.62), 0.22); z -= front * old * 0.0025 * bump(Math.hypot(cx - 0.2, ny + 0.3), 0.09);      // jowls; the fold from the nose
  return [x, y + 0.11, z]; }
// a few numbers of a face's own, from the person's name, each between -1 and 1: face length, eye spacing and size, nose width, mouth
// width, lip fullness, chin length, forehead height, brow arch
function faceVar(L) { if (L._fv) return L._fv; let h = hash(String(L._key || L.person || 'x')) || 1; const r = () => { h = (h * 16807) % 2147483647; return (h / 2147483647) * 2 - 1; };
  r(); L._fv = { fl: r(), es: r(), ez: r(), nw: r(), mw: r(), lf: r(), cl: r(), fh: r(), ba: r(), hs: r(), nh: r(), nc: r(), ef: r(), ma: r(), cv: r(), pw: r(), np: r(), cp: r(), ll: r() }; return L._fv; }
// the face's own map (sitting 100): pores, the lines of age (forehead, crow's feet, under the eyes, nose to mouth), weather in the
// cheeks, freckles, and every mark the description names drawn where it says: scars, burns, tattoos, soot. Painted texel by texel from
// the same sphere the head is sculpted from, so a mark lands where it is meant to on any face. Linear values; 0.88 is plain skin.
const FBASE = 0.88;
function faceMap(L) { const key = 'face' + L._key + (L.age || 0); if (TEX.has(key)) return TEX.get(key);
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), D = im.data, MK = L.mk || {}, V = faceVar(L);
  const age = clamp(((L.age || 30) - 22) / 40, 0, 1), lines = clamp((L.lines == null ? 0.3 : L.lines) * 0.6 + age * 0.55, 0, 1.2) * (L.female ? 0.8 : 1), es = 0.44;
  let h = (hash(key) % 2147483646) + 1; const R = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
  const spots = []; if (MK.freckles) for (let i = 0; i < 160; i++) spots.push([(R() * 2 - 1) * 0.62, -0.38 + R() * 0.55, 0.005 + R() * 0.007, 0.55 + R() * 0.3]);
  const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  const scar = (d, w) => { const c = Math.exp(-((d / w) ** 2)), e = Math.exp(-((d / (w * 2.2)) ** 2)) - c; return [c, e]; };
  for (let py = 0; py < H; py++) { const th = (py + 0.5) / H * Math.PI, st = Math.sin(th), ny = Math.cos(th);
    for (let px = 0; px < W; px++) { const ph = (px + 0.5) / W * Math.PI * 2, nx = st * Math.sin(ph), nz = st * Math.cos(ph), o = (py * W + px) * 4;
      const pore = 0.955 + 0.07 * (((Math.sin(px * 12.9898 + py * 78.233) * 43758.5453) % 1 + 1) % 1); let r = pore, gg = pore, b = pore;
      if (nz > 0.05) { const cx = Math.abs(nx), front = smth(0.05, 0.6, nz); let d = 0;
        // the lines of age
        if (ny > 0.3 && ny < 0.7 && cx < 0.5) for (let q = 0; q < 3; q++) d += Math.exp(-(((ny - (0.38 + q * 0.075 + 0.012 * Math.sin(nx * 9 + q))) / 0.0045) ** 2)) * 0.16 * lines * smth(0.5, 0.3, cx) * (q === 2 ? 0.6 : 1);
        { const dx = cx - (es + 0.2), dy = ny - 0.1, dd = Math.hypot(dx, dy); if (dd < 0.1) d += Math.pow(Math.abs(Math.cos(Math.atan2(dy, dx) * 9)), 14) * 0.2 * lines * smth(0.1, 0.03, dd) * smth(-0.02, 0.02, dx); }
        { const dy = ny - (0.02 - 1.6 * (cx - es) ** 2); d += Math.exp(-((dy / 0.006) ** 2)) * bump(cx - es, 0.12) * 0.14 * lines; const sh2 = bump(Math.hypot(cx - es, ny - 0.035), 0.075) * lines; r *= 1 - sh2 * 0.05; gg *= 1 - sh2 * 0.09; b *= 1 - sh2 * 0.04; }
        d += Math.exp(-((seg(cx, ny, 0.1, -0.19, 0.26, -0.47) / 0.009) ** 2)) * 0.24 * (lines + 0.15);
        if (age > 0.6) d += Math.exp(-((seg(cx, ny, 0.25, -0.5, 0.29, -0.7) / 0.008) ** 2)) * 0.2 * (age - 0.5);
        if (MK.grime === 'soot') { d *= 2.4; r *= 0.86; gg *= 0.85; b *= 0.84; }
        const k1 = 1 - d * front; r *= k1; gg *= k1; b *= k1 * 0.99;
        // weather in the cheeks and the nose
        const rq = (bump(Math.hypot(cx - 0.48, ny + 0.12), 0.17) + bump(Math.hypot(cx, ny + 0.18), 0.07) * 0.7) * front * (MK.ruddy ? 1 : 0.35);
        r *= 1 + rq * 0.1; gg *= 1 - rq * 0.08; b *= 1 - rq * 0.08;
        for (const [fx, fy, fr, fk] of spots) { const q = bump(Math.hypot(nx - fx, ny - fy), fr); if (q > 0) { r *= 1 - q * 0.18 * fk; gg *= 1 - q * 0.26 * fk; b *= 1 - q * 0.3 * fk; } }
        // scars: a pale raised line with a darker edge
        const S = []; if (MK.seam) S.push([seg(nx, ny, 0.22, -0.44, 0.52, -0.2), 0.009]); if (MK.jawScar) S.push([seg(nx, ny, -0.3, -0.58, -0.58, -0.34), 0.008]);
        if (MK.cheekScar) S.push([seg(nx, ny, 0.44, -0.04, 0.6, -0.26), 0.007]); if (MK.noseScar) S.push([seg(nx, ny, -0.13, 0.05, 0.13, 0.0), 0.007]); if (MK.browNick) S.push([seg(nx, ny, 0.37, 0.27, 0.35, 0.15), 0.006]);
        for (const [dd, w] of S) { const [c, e] = scar(dd, w); r *= 1 + c * 0.14 - e * 0.08; gg *= 1 + c * 0.05 - e * 0.1; b *= 1 + c * 0.05 - e * 0.1; }
        // burns: shiny, mottled, pinker
        const burn = (MK.cheekBurn ? bump(Math.hypot(nx - 0.5, ny + 0.15), 0.16) : 0) + (MK.lipBurn ? bump(Math.hypot(nx - 0.04, ny + 0.56), 0.07) : 0) + (MK.frost ? bump(Math.hypot(cx - 0.5, ny + 0.1), 0.15) : 0);
        if (burn > 0) { const n2 = 0.75 + 0.5 * (((Math.sin(px * 3.1 + py * 7.7) * 9187.3) % 1 + 1) % 1); r *= 1 + burn * 0.1 * n2; gg *= 1 - burn * 0.05 * n2; b *= 1 - burn * 0.02 * n2; }
        // tattoos: the Ring-Drawer's rows of dots, brow to jaw; the lines on the Net-Mother's chin
        if (MK.dots && ny > -0.75 && ny < 0.3 && cx < 0.7) { const gx = Math.round(nx / 0.055) * 0.055, gy = Math.round((ny + 0.02) / 0.06) * 0.06 - 0.02, q = smth(0.012, 0.007, Math.hypot(nx - gx, ny - gy)) * smth(0.12, 0.2, Math.hypot(cx - es, (ny - 0.1) * 1.4)); r *= 1 - q * 0.6; gg *= 1 - q * 0.55; b *= 1 - q * 0.45; }
        if (MK.chinTat && ny < -0.55 && ny > -0.92 && cx < 0.26) { const q = smth(0.012, 0.006, Math.abs(nx - Math.round(nx / 0.06) * 0.06)); r *= 1 - q * 0.6; gg *= 1 - q * 0.55; b *= 1 - q * 0.45; } }
      D[o] = clamp(r * FBASE, 0, 1) * 255; D[o + 1] = clamp(gg * FBASE, 0, 1) * 255; D[o + 2] = clamp(b * FBASE, 0, 1) * 255; D[o + 3] = 255; } }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; TEX.set(key, t); return t; }
function skinColour(nx, ny, nz, L) { const c = new THREE.Color(L.skin), front = smth(0.2, 0.9, nz), cx = Math.abs(nx);
  const warm = front * (bump(Math.hypot(cx - 0.45, ny + 0.08), 0.22) * 0.5 + bump(nx, 0.12) * bump(ny + 0.12, 0.15) * 0.6), lip = front * bump(nx, 0.2) * bump(ny + 0.44, 0.07);
  c.r *= 1 + warm * 0.12 + lip * 0.1; c.g *= 1 - warm * 0.04 - lip * 0.18; c.b *= 1 - warm * 0.05 - lip * 0.12;
  const sock = front * bump(Math.hypot(cx - (L.head ? 0.36 : 0.44), ny - (L.head ? 0.1 : 0.12)), 0.18); c.multiplyScalar(1 - sock * (L.head === 'troll' ? 0.45 : L.head === 'ogre' ? 0.35 : 0.22));
  if (L.head === 'troll' || L.head === 'ogre') { const m = front * bump(ny + (L.head === 'troll' ? 0.42 : 0.36), 0.05) * smth(0.7, 0.15, cx); c.multiplyScalar(1 - m * 0.5); const top = smth(0.3, 0.9, ny); c.lerp(new THREE.Color(L.head === 'troll' ? '#c9c4b4' : '#5e5a52'), top * 0.35); }
  if (!L.head && !L.crust) { const MK = L.mk || {}, front2 = smth(0.0, 0.7, nz); if (MK.grime === 'flour' || MK.grime === 'dust') c.lerp(new THREE.Color(MK.grime === 'flour' ? '#ece6da' : '#cfc9bc'), front2 * smth(0.45, 0.2, ny) * (MK.grime === 'flour' ? 0.4 : 0.22)); }
  if (L.stubble) { const beard = smth(-0.08, -0.4, ny) * (0.3 + 0.7 * smth(-0.2, 0.5, nz)) * (1 - lip * 0.8); const g = new THREE.Color(L.hair).multiplyScalar(0.6); c.lerp(g, beard * 0.32); }
  if (!L.head && !L.crust) c.multiplyScalar(1 / FBASE);
  return c; }
// ---- the human head (sitting 100, O54): MakeHuman's base head (CC0), shaped per person by its targets. Sex and age come from the
// entry; the head's form, nose, mouth, chin, cheeks, eyes, brow and ears from the entry's face numbers and from the person's own name.
// Every vertex keeps the direction it has on the base head, so the face's map, the hairline and the beard sit on the same features
// whatever shape the face takes.
let MH = null;
function mhData() { if (MH) return MH; const dec = (b, T) => { const q = atob(b), u = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) u[i] = q.charCodeAt(i); return new T(u.buffer); };
  const n = HEAD.n, p = dec(HEAD.pos, Int16Array), base = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) base[i] = p[i] / HEAD.q;
  const T = {}; for (const [nm, [ib, qb, sc]] of Object.entries(HEAD.t)) T[nm] = { idx: ib ? dec(ib, Uint16Array) : null, d: dec(qb, Int8Array), sc };
  const dir = new Float32Array(n * 3), ear = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const a = base[i * 3] / 0.88, b2 = (base[i * 3 + 1] + 0.12) / 1.25, c = base[i * 3 + 2] / 0.95, m = Math.hypot(a, b2, c) || 1; dir[i * 3] = a / m; dir[i * 3 + 1] = b2 / m; dir[i * 3 + 2] = c / m;
    ear[i] = Math.abs(base[i * 3]) > 0.74 && base[i * 3 + 1] > -0.5 && base[i * 3 + 1] < 0.3 && base[i * 3 + 2] > -0.55 && base[i * 3 + 2] < 0.4 ? 1 : 0; }
  MH = { n, head: HEAD.head, base, dir, ear, tri: dec(HEAD.tri, Uint16Array), eyeL: dec(HEAD.eyeL, Uint16Array), eyeR: dec(HEAD.eyeR, Uint16Array), brows: HEAD.brows, T }; return MH; }
function mhWeights(L) { const V = faceVar(L), MK = L.mk || {}, W = {}, yrs = L.age || 30, f = L.female ? 1 : 0, put = (inc, dec, v) => { if (v > 0) W[inc] = (W[inc] || 0) + v; else if (v < 0 && dec) W[dec] = (W[dec] || 0) - v; };
  const v = yrs <= 1 ? 0 : yrs <= 11 ? (yrs - 1) / 10 * 0.1875 : yrs <= 25 ? 0.1875 + (yrs - 11) / 14 * 0.3125 : Math.min(1, 0.5 + (yrs - 25) / 65 * 0.5);
  const A = v < 0.1875 ? { baby: 1 - v / 0.1875, child: v / 0.1875 } : v < 0.5 ? { child: 1 - (v - 0.1875) / 0.3125, young: (v - 0.1875) / 0.3125 } : { young: 1 - (v - 0.5) / 0.5, old: (v - 0.5) / 0.5 };
  for (const [a, wa] of Object.entries(A)) { W['female-' + a] = f * wa; W['male-' + a] = (1 - f) * wa; }
  const c = (q, g) => clamp(((q == null ? 1 : q) - 1) * g, -1, 1), adult = clamp((yrs - 14) / 6, 0, 1);
  const jaw = c(L.jaw, 4), brow = c(L.brow, 4), nose = c(L.nose, 4), cheek = c(L.cheek, 4), width = c(L.width, 6), fat = c(L.fat, 5);
  put('chin-width-incr', 'chin-width-decr', jaw * 0.8); put('head-square', 'head-triangular', jaw * 0.6 * adult);
  put('eyebrows-trans-forward', 'eyebrows-trans-backward', brow * 0.9 * (1 - f * 0.5) * adult); put('forehead-trans-backward', null, Math.max(0, brow) * 0.3 * adult);
  put('nose-scale-vert-incr', 'nose-scale-vert-decr', nose * 0.7 + V.np * 0.2); put('nose-scale-depth-incr', 'nose-scale-depth-decr', nose * 0.6); put('nose-scale-horiz-incr', 'nose-scale-horiz-decr', V.nw * 0.55);
  put('nose-hump-incr', 'nose-hump-decr', V.nh * 0.7 * (1 - f * 0.5) * adult); put('nose-curve-convex', 'nose-curve-concave', V.nc * 0.5); put('nose-point-width-incr', 'nose-point-width-decr', V.pw * 0.6);
  put('nose-point-up', 'nose-point-down', V.np * 0.4 + f * 0.15); put('nose-nostrils-width-incr', 'nose-nostrils-width-decr', V.nw * 0.4);
  put('cheek-bones-incr', 'cheek-bones-decr', cheek * 0.8); put('cheek-volume-incr', 'cheek-volume-decr', V.cv * 0.4 - Math.max(0, (yrs - 50) / 40) * 0.4 + (1 - adult) * 0.4);
  put('head-scale-horiz-incr', 'head-scale-horiz-decr', width * 0.7); put('head-fat-incr', 'head-fat-decr', fat * 0.6); put('head-scale-vert-incr', 'head-scale-vert-decr', V.fl * 0.4);
  const shapes = ['head-oval', 'head-round', 'head-square', 'head-rectangular', 'head-diamond', 'head-invertedtriangular']; put(shapes[Math.floor((V.hs + 1) / 2 * 5.999)], null, 0.45 * adult);
  put('mouth-scale-horiz-incr', 'mouth-scale-horiz-decr', V.mw * 0.6); put('mouth-upperlip-volume-incr', 'mouth-upperlip-volume-decr', V.lf * 0.5 + f * 0.35 - Math.max(0, yrs - 50) / 60);
  put('mouth-lowerlip-volume-incr', 'mouth-lowerlip-volume-decr', V.lf * 0.5 + f * 0.3 - Math.max(0, yrs - 50) / 70); put('mouth-angles-up', 'mouth-angles-down', V.ma * 0.4 - Math.max(0, yrs - 45) / 90);
  put('mouth-laugh-lines-out', null, clamp((L.lines || 0) * 0.8 + (yrs - 40) / 60, 0, 1));
  put('chin-height-incr', 'chin-height-decr', V.cl * 0.6); put('chin-prominent-incr', 'chin-prominent-decr', V.cp * 0.6 + jaw * 0.3); put('chin-bones-incr', 'chin-bones-decr', jaw * 0.5 * adult);
  put('forehead-scale-vert-incr', 'forehead-scale-vert-decr', V.fh * 0.6); put('forehead-temple-decr', 'forehead-temple-incr', V.ba * 0.3);
  put('eye-trans-out', 'eye-trans-in', V.es * 0.6); put('eye-scale-incr', 'eye-scale-decr', V.ez * 0.45); put('eyebrows-angle-up', 'eyebrows-angle-down', V.ba * 0.6);
  put('eye-bag-incr', null, clamp((yrs - 35) / 40, 0, 1) * 0.8 + (L.lines || 0) * 0.3); put('eye-height2-incr', 'eye-height2-decr', V.ll * 0.4 - Math.max(0, yrs - 50) / 80);
  put('ear-scale-incr', 'ear-scale-decr', V.ef * 0.4 + Math.max(0, yrs - 55) / 80); put('ear-flap-incr', null, Math.max(0, V.ef) * 0.6); put('ear-lobe-incr', null, Math.max(0, yrs - 50) / 50);
  put('head-age-incr', 'head-age-decr', clamp((L.lines || 0.3) - 0.3, -0.3, 0.6) * adult);
  if (MK.flatNose) { W['nose-compression-compress'] = 1; put('nose-scale-horiz-incr', null, 0.6); W['nose-hump-decr'] = 1; }
  return W; }
function mhShape(L) { const M = mhData(), P = Float32Array.from(M.base);
  for (const [nm, a] of Object.entries(mhWeights(L))) { const t = M.T[nm]; if (!t || !a) continue; const s = a * t.sc;
    if (t.idx) for (let j = 0; j < t.idx.length; j++) { const i = t.idx[j] * 3; P[i] += t.d[j * 3] * s; P[i + 1] += t.d[j * 3 + 1] * s; P[i + 2] += t.d[j * 3 + 2] * s; }
    else for (let i = 0; i < P.length; i++) P[i] += t.d[i] * s; }
  if ((L.mk || {}).tornEar) for (let i = 0; i < M.n; i++) if (M.ear[i] && M.base[i * 3] > 0 && M.base[i * 3 + 1] > -0.05) { const q = clamp((M.base[i * 3 + 1] + 0.05) / 0.3, 0, 1) * 0.55; P[i * 3] -= (P[i * 3] - 0.74) * q; P[i * 3 + 1] -= q * 0.12; }      // the rim torn away (Hesh, the lore)
  // the age and sex targets move and size the whole MakeHuman body; set the head back on its eyes, at the base head's eye-to-crown height
  let ex = 0, ey = 0, ez = 0; const E = [...M.eyeL, ...M.eyeR]; for (const i of E) { ex += P[i * 3]; ey += P[i * 3 + 1]; ez += P[i * 3 + 2]; } ey /= E.length; ez /= E.length;
  let top = -1e9; for (let i = 0; i < M.head; i++) top = Math.max(top, P[i * 3 + 1]); const sg = 1.207 / (top - ey);
  for (let i = 0; i < M.n; i++) { P[i * 3] *= sg; P[i * 3 + 1] = (P[i * 3 + 1] - ey) * sg; P[i * 3 + 2] = (P[i * 3 + 2] - ez) * sg + 0.675; }
  return P; }
function makeHumanHead(L, k) { const G = new THREE.Group(), M = mhData(), P = mhShape(L), s = k * 0.0985, n = M.n, MK = L.mk || {};
  const X = (i) => P[i * 3] * s * 0.95, Y = (i) => P[i * 3 + 1] * s + 0.122 * k, Z = (i) => P[i * 3 + 2] * s - 0.004 * k;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { pos[i * 3] = X(i); pos[i * 3 + 1] = Y(i); pos[i * 3 + 2] = Z(i); const nx = M.dir[i * 3], ny = M.dir[i * 3 + 1], nz = M.dir[i * 3 + 2], c = skinColour(nx, ny, nz, L);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; uv[i * 2] = Math.atan2(nx, nz) / (Math.PI * 2) + 0.5; uv[i * 2 + 1] = Math.acos(clamp(ny, -1, 1)) / Math.PI; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(M.tri, 1)); g.computeVertexNormals();
  G.add(new THREE.Mesh(g, mat('face' + L._key + (L.age || 0), { map: faceMap(L), vertexColors: true, roughness: 0.6 })));
  const nrm = g.attributes.normal.array, parts = [], add = (geo, cl, x, y, z, rx = 0, ry = 0, rz = 0) => { geo = geo.index ? geo.toNonIndexed() : geo; geo.rotateX(rx); geo.rotateY(ry); geo.rotateZ(rz); geo.translate(x, y, z); const c = new THREE.Color(cl), m = geo.attributes.position.count, C = new Float32Array(m * 3); for (let i = 0; i < m; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.deleteAttribute('uv'); geo.computeVertexNormals(); parts.push(geo); };
  // the eyes, in the base head's own sockets: white, iris, pupil; the paler eye and the milk-white eyes as the entries give them; spectacles
  const irisC = L.eyes || '#4a3a28', eye = (ix) => { let x = 0, y = 0, z = 0; for (const i of ix) { x += X(i); y += Y(i); z += Z(i); } x /= ix.length; y /= ix.length; z /= ix.length; let r = 0; for (const i of ix) r += Math.hypot(X(i) - x, Y(i) - y, Z(i) - z); return [x, y, z, r / ix.length]; };
  for (const [s2, E] of [[1, eye(M.eyeL)], [-1, eye(M.eyeR)]]) { const [ex, ey, ez, er] = E, ir = MK.milkEyes ? '#cfccc4' : MK.oddEye && s2 > 0 ? '#' + new THREE.Color(irisC).lerp(new THREE.Color('#b0b8b8'), 0.6).getHexString() : irisC;
    add(new THREE.SphereGeometry(er, 16, 12), '#d8d0c0', ex, ey, ez); add(new THREE.CircleGeometry(er * 0.5, 14), ir, ex, ey, ez + er * 0.985); add(new THREE.CircleGeometry(er * 0.22, 10), MK.milkEyes ? '#8e8c86' : '#0a0806', ex, ey, ez + er * 0.995);
    if (MK.specs) { add(new THREE.TorusGeometry(er * 1.45, er * 0.12, 5, 18), '#3a3026', ex, ey, ez + er * 2.1); const a2 = new THREE.CylinderGeometry(er * 0.1, er * 0.1, 0.075 * k, 4); a2.rotateX(Math.PI / 2); add(a2, '#3a3026', ex + s2 * er * 1.45, ey + er * 0.2, ez - 0.024 * k); } }
  if (MK.specs) { const [lx, ly, lz, lr] = eye(M.eyeL), b2 = new THREE.CylinderGeometry(lr * 0.1, lr * 0.1, Math.max(0.005 * k, lx * 2 - lr * 2.9), 4); b2.rotateZ(Math.PI / 2); add(b2, '#3a3026', 0, ly + lr * 0.4, lz + lr * 2.1); }
  // the brows, laid on the skin over each eye from the base head's own brow points; none where the entry says none; Rafe's split by the nick
  if (!MK.nobrows) { const browC = '#' + new THREE.Color(L.hair).lerp(new THREE.Color(L.skin), 0.25).multiplyScalar(0.8).getHexString(), bw = 0.0026 * k * clamp(1 + ((L.brow || 1) - 1) * 2, 0.6, 1.6) * (L.female ? 0.7 : 1);
    for (const [s2, a, b] of [[1, M.brows[0], M.brows[1]], [-1, M.brows[2], M.brows[3]]]) { const A = new THREE.Vector3(X(a), Y(a), Z(a)), Bv = new THREE.Vector3(X(b), Y(b), Z(b)), na = new THREE.Vector3(nrm[a * 3], nrm[a * 3 + 1], nrm[a * 3 + 2]), nb = new THREE.Vector3(nrm[b * 3], nrm[b * 3 + 1], nrm[b * 3 + 2]);
      A.addScaledVector(na, bw * 0.6); Bv.addScaledVector(nb, bw * 0.6); const segs = MK.browNick && s2 > 0 ? [[0, 0.42], [0.58, 1]] : [[0, 1]];
      for (const [t0, t1] of segs) { const p0 = A.clone().lerp(Bv, t0), p1 = A.clone().lerp(Bv, t1), d = p1.clone().sub(p0), len = d.length(), cg = new THREE.CapsuleGeometry(bw * (t0 === 0 ? 1 : 0.85), len, 3, 6);
        cg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m2 = p0.clone().add(p1).multiplyScalar(0.5); add(cg, browC, m2.x, m2.y, m2.z); } } }
  if (parts.length) { let m = 0; for (const q of parts) m += q.attributes.position.count; const Pm = new Float32Array(m * 3), Cm = new Float32Array(m * 3), Nm = new Float32Array(m * 3); let o = 0; for (const q of parts) { Pm.set(q.attributes.position.array, o * 3); Nm.set(q.attributes.normal.array, o * 3); Cm.set(q.attributes.color.array, o * 3); o += q.attributes.position.count; }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(Pm, 3)); mg.setAttribute('color', new THREE.BufferAttribute(Cm, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(Nm, 3)); G.add(new THREE.Mesh(mg, mat('headparts', { vertexColors: true, roughness: 0.45 }))); }
  // the hair and the beard: the head's own surface lifted along its normals where they grow, and drawn inside it elsewhere
  const shell = (fn, m) => { const HP = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = fn(i, M.dir[i * 3], M.dir[i * 3 + 1], M.dir[i * 3 + 2]); HP[i * 3] = pos[i * 3] + nrm[i * 3] * d[0] * k; HP[i * 3 + 1] = pos[i * 3 + 1] + nrm[i * 3 + 1] * d[0] * k + (d[1] || 0) * k; HP[i * 3 + 2] = pos[i * 3 + 2] + nrm[i * 3 + 2] * d[0] * k + (d[2] || 0) * k; }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(HP, 3)); hg.setAttribute('uv', new THREE.BufferAttribute(uv.map((q) => q * 3), 2)); hg.setIndex(new THREE.BufferAttribute(M.tri, 1)); hg.computeVertexNormals(); G.add(new THREE.Mesh(hg, m)); };
  const HS = L.hairStyle;
  if (HS !== 'none') { const ST = { cropped: [0.29, 0.007], swept: [0.33, 0.009], shorn: [0.31, 0.0028], thin: [0.44, 0.0045], tonsure: [0.4, 0.005], shaggy: [0.15, 0.017], uneven: [0.19, 0.014], tied: [0.21, 0.008], bun: [0.21, 0.008], braid: [0.21, 0.008], long: [0.19, 0.011], loose: [0.17, 0.014], kerchief: [0.22, 0.007] }, [line0, grow0] = ST[HS] || ST.cropped;
    const tiedish = ['tied', 'bun', 'braid', 'long', 'loose', 'kerchief'].includes(HS), shag = HS === 'shaggy' || HS === 'uneven', ears = shag || HS === 'long' || HS === 'loose', bald = HS === 'thin' && (L.age || 30) > 58, L0 = line0 + 0.3;
    shell((i, nx, ny, nz) => { const cx = Math.abs(nx), ph = Math.atan2(nx, nz); let hl = nz > 0 ? 0.24 + (L0 - 0.24) * Math.pow(nz, 0.7) : -0.3 + Math.max(0, cx - 0.6) * 0.6;
      if (HS === 'thin' && nz > 0) hl += 0.12 * bump(cx - 0.4, 0.25) * nz; if (shag && nz > 0) hl += 0.05 * Math.sin(ph * 31 + 1.3) * Math.sin(ph * 7) * nz;
      const edgeY = cx > 0.7 && nz > -0.25 ? Math.max(hl, ears ? -0.12 : 0.22) : hl; let inside = smth(edgeY - 0.04, edgeY + 0.02, ny);
      if (HS === 'tonsure') inside *= 1 - smth(0.8, 0.92, ny); if (bald) inside *= 1 - 0.9 * smth(0.76, 0.92, ny * 0.92 - nz * 0.2); if (M.ear[i]) inside = 0;
      let grow = grow0; if (HS === 'swept') grow += 0.011 * smth(0.45, 0.9, ny) * smth(-0.4, 0.6, nz); if (shag) grow += 0.004 * Math.sin(ph * 5 + ny * 3); if (ears && ny < 0.25) grow += 0.004;
      const tex = tiedish ? 0.003 * Math.sin(ph * 30) : shag ? 0.006 * Math.sin(ph * 23 + ny * 17) * Math.sin(ph * 7) : 0.002 * Math.sin(ph * 40 + ny * 20);
      return [-0.006 * (1 - inside) + (grow + tex) * inside, 0, HS === 'swept' ? -0.006 * inside * smth(0.3, 0.9, ny) : 0]; }, mat('hairm' + L.hair, { map: hairTex(L.hair), roughness: 0.9 })); }
  if (L.beard) { const len = MK.beardLen || 0.017;
    shell((i, nx, ny, nz) => { const cx = Math.abs(nx), ph = Math.atan2(nx, nz), low = lerp(-0.5, -0.04, smth(0.28, 0.78, cx)); let m = (nz > -0.3 ? 1 : smth(-0.6, -0.3, nz)) * smth(low + 0.04, low - 0.04, ny) * (1 - bump(Math.hypot(nx / 0.17, (ny + 0.22) / 0.14), 1));
      const lip = 1 - (nx / 0.21) ** 2 - ((ny + 0.43) / 0.05) ** 2; m *= 1 - smth(0, 0.35, lip); m = Math.max(m, smth(0.28, 0.2, cx) * bump(ny + 0.34, 0.05) * smth(0.5, 0.8, nz)); if (cx > 0.8) m *= smth(0.25, 0.0, ny); if (M.ear[i]) m = 0;
      const d = -0.006 * (1 - m) + m * (0.004 + len * 0.6 * smth(-0.2, -0.9, ny) + 0.002 * Math.sin(ph * 37 + ny * 11)), hang = -m * len * 1.4 * smth(-0.55, -1, ny); return [d, hang, hang * 0.3]; }, mat('hairm' + L.beard, { map: hairTex(L.beard), roughness: 0.92 })); }
  const hm = mat('hair' + L.hair, { map: hairTex(L.hair) });
  if (HS === 'tied' || HS === 'braid') { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.03 * k, 12, 10), hm); bn.scale.set(1, 0.85, 0.9); bn.position.set(0, 0.12 * k, -0.11 * k); G.add(bn); }
  if (HS === 'tied') { const tg = new THREE.CylinderGeometry(0.02 * k, 0.008 * k, 0.17 * k, 10, 4), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) tp.setX(i, tp.getX(i) + Math.sin(tp.getY(i) * 60) * 0.002 * k); tg.computeVertexNormals(); const tl = new THREE.Mesh(tg, hm); tl.position.set(0, 0.03 * k, -0.13 * k); tl.rotation.x = 0.18; G.add(tl); }
  if (HS === 'bun') { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.038 * k, 12, 10), hm); bn.scale.set(1, 0.8, 0.9); bn.position.set(0, 0.18 * k, -0.095 * k); G.add(bn); }
  if (HS === 'braid') for (let i = 0; i < 8; i++) { const s2 = new THREE.Mesh(new THREE.SphereGeometry((0.021 - i * 0.0017) * k, 8, 6), hm); s2.scale.set(1, 1.4, 0.9); s2.position.set(Math.sin(i * 1.7) * 0.004 * k, (0.09 - i * 0.038) * k, (-0.125 - i * 0.004) * k); G.add(s2); }
  if (HS === 'long' || HS === 'loose') { const lo = HS === 'loose', cg = new THREE.CylinderGeometry(0.092 * k, (lo ? 0.118 : 0.1) * k, (lo ? 0.27 : 0.24) * k, 18, 5, true, Math.PI * (lo ? 0.4 : 0.52), Math.PI * (lo ? 1.2 : 0.96)), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i); cp.setX(i, cp.getX(i) + Math.sin(y * 90 + i) * 0.002 * k); cp.setZ(i, cp.getZ(i) - Math.max(0, -y) * 0.15); } cg.computeVertexNormals(); const cu = new THREE.Mesh(cg, mat('hairside' + L.hair, { map: hairTex(L.hair), side: THREE.DoubleSide })); cu.position.set(0, -0.015 * k, -0.012 * k); G.add(cu); }
  G.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return G; }
export function makeHead(L, k) { if (!L.head && !L.crust) return makeHumanHead(L, k); const G = new THREE.Group(), W = 48, H = 34, P = [], C = [], U = [], I = [];
  for (let i = 0; i <= H; i++) { const v = i / H, th = v * Math.PI; for (let j = 0; j <= W; j++) { const u = j / W, ph = u * Math.PI * 2, nx = Math.sin(th) * Math.sin(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.cos(ph);
      const p = sculpt(nx, ny, nz, L); P.push(p[0] * k, p[1] * k, p[2] * k); const c = skinColour(nx, ny, nz, L); C.push(c.r, c.g, c.b); if (L.head || L.crust) U.push(u * 2, v * 2); else U.push(u, v); } }
  for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const skinM = L.crust ? mat('headcrust' + L.crust, { map: crustTex('#ffffff', L.crust), vertexColors: true, roughness: 0.95 }) : L.head ? mat('headskin', { map: skinTex('#ffffff'), vertexColors: true, roughness: 0.62 }) : mat('face' + L._key + (L.age || 0), { map: faceMap(L), vertexColors: true, roughness: 0.6 }), parts = [g];
  const add = (geo, col, x, y, z, rx = 0, ry = 0, rz = 0) => { geo.computeVertexNormals(); geo = geo.index ? geo.toNonIndexed() : geo; geo.rotateX(rx); geo.rotateY(ry); geo.rotateZ(rz); geo.translate(x, y, z); const c = new THREE.Color(col).multiplyScalar(L.head || L.crust ? 1 : 1 / FBASE), n = geo.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); parts.push(geo); };
  // the eyes, set in the sockets, with an upper and a lower lid over each
  const lidC = new THREE.Color(L.skin).multiplyScalar(0.9), irisC = L.eyes || '#4a3a28', big = L.head === 'troll' || L.head === 'ogre', gob = L.head === 'goblin', ork = L.head === 'ork' || L.head === 'ogre', er = gob ? 0.017 : ork ? 0.0095 : 0.0108;
  const FV = L.head ? { es: 0, ez: 0, ba: 0 } : faceVar(L), MK = L.mk || {}, kidE = clamp((16 - (L.age || 30)) / 12, 0, 1), eS = (1 + FV.ez * 0.07) * (1 + kidE * 0.12);
  if (L.head !== 'troll') for (const s2 of [1, -1]) { const ex = s2 * (gob ? 0.034 : 0.03 * (1 + FV.es * 0.07)) * k, ey = (gob ? 0.115 : ork ? 0.12 : 0.122) * k, ez = (gob ? 0.07 : ork ? 0.088 : 0.074) * k;
    if (gob || ork) { add(new THREE.SphereGeometry(er * k, 14, 10), gob ? '#c8a24a' : '#5a4a2a', ex, ey, ez); add(new THREE.CircleGeometry(er * 0.45 * k, 10), '#0a0806', ex, ey, ez + er * 0.98 * k); add(new THREE.SphereGeometry(er * 1.1 * k, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.3), lidC, ex, ey, ez, 0.4); continue; }
    const ir = MK.milkEyes ? '#cfccc4' : MK.oddEye && s2 > 0 ? '#' + new THREE.Color(irisC).lerp(new THREE.Color('#b0b8b8'), 0.6).getHexString() : irisC, ke = k * eS;
    add(new THREE.SphereGeometry(0.0108 * ke, 14, 10), '#d8d0c0', ex, ey, ez); add(new THREE.CircleGeometry(0.0055 * ke, 12), ir, ex, ey, ez + 0.0106 * ke); add(new THREE.CircleGeometry(0.0024 * ke, 8), MK.milkEyes ? '#8e8c86' : '#0a0806', ex, ey, ez + 0.0108 * ke);
    add(new THREE.SphereGeometry(0.0118 * ke, 14, 6, 0, Math.PI * 2, 0, Math.PI * (0.36 + Math.max(0, (L.age || 30) - 45) * 0.002)), lidC, ex, ey, ez, 0.35); add(new THREE.SphereGeometry(0.0116 * ke, 14, 5, 0, Math.PI * 2, Math.PI * 0.7, Math.PI * 0.3), lidC, ex, ey, ez, -0.25);
    if (MK.specs) { add(new THREE.TorusGeometry(0.0148 * k, 0.0013 * k, 5, 18), '#3a3026', ex, ey, ez + 0.013 * k); const arm2 = new THREE.CylinderGeometry(0.0011 * k, 0.0011 * k, 0.075 * k, 4); arm2.rotateX(Math.PI / 2); add(arm2, '#3a3026', ex + s2 * 0.0148 * k, ey + 0.002 * k, ez - 0.024 * k); } }
  if (MK.specs && !L.head) { const br2 = new THREE.CylinderGeometry(0.0011 * k, 0.0011 * k, 0.03 * k, 4); br2.rotateZ(Math.PI / 2); add(br2, '#3a3026', 0, 0.124 * k, 0.087 * k); }
  // the brows: short bars following the ridge
  const browC = new THREE.Color(L.hair).multiplyScalar(0.75);
  if (!big && !MK.nobrows) for (const s2 of [1, -1]) { const bw = 0.0032 * k * clamp(1 + ((L.brow || 1) - 1) * 2, 0.6, 1.6) * (L.female ? 0.72 : 1) * (L.head ? 1 : 1 + FV.ez * 0.1), arch = 0.12 + FV.ba * 0.1 + (L.female ? 0.08 : 0), bx = s2 * 0.032 * (L.head ? 1 : 1 + FV.es * 0.07) * k;
    if (MK.browNick && s2 > 0) { add(new THREE.CapsuleGeometry(bw, 0.009 * k, 3, 6), browC, bx - 0.008 * k, 0.1405 * k, 0.094 * k, 0, 0.3, Math.PI / 2 + arch); add(new THREE.CapsuleGeometry(bw, 0.008 * k, 3, 6), browC, bx + 0.009 * k, 0.142 * k, 0.092 * k, 0, 0.3, Math.PI / 2 + arch); continue; }
    add(new THREE.CapsuleGeometry(bw, 0.024 * k, 3, 6), browC, bx, 0.141 * k, 0.094 * k, 0, s2 * 0.3, Math.PI / 2 + s2 * arch); }
  // the ears: a flattened shell with its rim, set back on the sides at the eyes' height (the goblin's large, swept back; one torn and folded)
  const earC = new THREE.Color(L.skin).multiplyScalar(0.95);
  if (gob) for (const s2 of [1, -1]) { const eg = new THREE.ConeGeometry(0.042 * k, s2 > 0 ? 0.17 * k : 0.08 * k, 6); eg.scale(1, 1, 0.28); add(eg, earC, s2 * 0.09 * k, (s2 > 0 ? 0.135 : 0.09) * k, -0.02 * k, s2 > 0 ? -0.55 : -1.9, 0, -s2 * (s2 > 0 ? 1.25 : 2.0)); }
  if (L.head === 'ork') for (const s2 of [1, -1]) add(new THREE.ConeGeometry(0.008 * k, 0.03 * k, 5), '#d9d3bf', s2 * 0.035 * k, 0.03 * k, 0.1 * k, 0, 0, 0);      // the heavy lower teeth
  if (L.head === 'troll') for (const s2 of [1, -1]) { const eg = new THREE.SphereGeometry(0.058 * k, 12, 10); eg.scale(0.32, 1.05, 0.85); add(eg, earC, s2 * 0.1 * k, 0.1 * k, -0.01 * k, 0, s2 * 0.25, s2 * 0.15); }      // the ear-flaps
  if (!gob && L.head !== 'troll') for (const s2 of [1, -1]) { const torn = MK.tornEar && s2 > 0, eg = new THREE.SphereGeometry(0.03 * k, 10, 8); eg.scale(0.32, torn ? 0.74 : 1, 0.62); if (torn) { add(new THREE.TorusGeometry(0.019 * k, 0.0042 * k, 5, 12, Math.PI * 0.8), earC, s2 * 0.077 * k, 0.094 * k, -0.006 * k, 0, s2 * Math.PI / 2, Math.PI * 0.3); add(eg, earC, s2 * 0.073 * k, 0.09 * k, -0.005 * k, 0, s2 * 0.35, 0); continue; } add(eg, earC, s2 * 0.073 * k, 0.095 * k, -0.005 * k, 0, s2 * 0.35, 0); add(new THREE.TorusGeometry(0.019 * k, 0.0042 * k, 5, 12, Math.PI * 1.4), earC, s2 * 0.077 * k, 0.1 * k, -0.006 * k, 0, s2 * Math.PI / 2, -Math.PI * 0.2); }
  { let n = 0; const ok = parts.map((q) => (q.index ? q.toNonIndexed() : q)); for (const q of ok) n += q.attributes.position.count; const Pm = new Float32Array(n * 3), Cm = new Float32Array(n * 3), Nm = new Float32Array(n * 3), Um = new Float32Array(n * 2); let o = 0; for (const q of ok) { Pm.set(q.attributes.position.array, o * 3); Nm.set(q.attributes.normal.array, o * 3); Cm.set(q.attributes.color.array, o * 3); Um.set(q.attributes.uv.array, o * 2); o += q.attributes.position.count; }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(Pm, 3)); mg.setAttribute('color', new THREE.BufferAttribute(Cm, 3)); mg.setAttribute('uv', new THREE.BufferAttribute(Um, 2)); mg.setAttribute('normal', new THREE.BufferAttribute(Nm, 3)); G.add(new THREE.Mesh(mg, skinM)); }
  // the hair: the head's own sphere a little larger, drawn back inside the skull below the hairline; thinning at the front with age
  if (L.hairStyle === 'none') { G.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return G; }
  // sitting 100: each style its own shape. The hairline, how thick it grows, where it lifts, whether it covers the ears, and what hangs
  // behind: a tail for tied hair, a bun, a braid, a fall to the shoulders for long and loose hair. Thin hair recedes at the temples and,
  // past sixty or so, at the crown.
  const HS = L.hairStyle, ST = { cropped: [0.29, 0.007], swept: [0.33, 0.009], shorn: [0.31, 0.0028], thin: [0.44, 0.0045], tonsure: [0.4, 0.005], shaggy: [0.15, 0.017], uneven: [0.19, 0.014],
    tied: [0.21, 0.008], bun: [0.21, 0.008], braid: [0.21, 0.008], long: [0.19, 0.011], loose: [0.17, 0.014], kerchief: [0.22, 0.007] }, [line0, grow0] = ST[HS] || ST.cropped;
  const tiedish = ['tied', 'bun', 'braid', 'long', 'loose', 'kerchief'].includes(HS), shag = HS === 'shaggy' || HS === 'uneven', ears = shag || HS === 'long' || HS === 'loose', bald = HS === 'thin' && (L.age || 30) > 58, HP = [];
  for (let i = 0; i <= H; i++) { const v = i / H, th = v * Math.PI; for (let j = 0; j <= W; j++) { const ph = j / W * Math.PI * 2, nx = Math.sin(th) * Math.sin(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.cos(ph), p = sculpt(nx, ny, nz, L), cx = Math.abs(nx);
      let hl = nz > 0 ? line0 + nz * 0.1 : -0.35 + Math.max(0, cx - 0.6) * 0.6;
      if (HS === 'thin' && nz > 0) hl += 0.13 * bump(cx - 0.42, 0.26) * nz;      // receding at the temples
      if (shag && nz > 0) hl += 0.06 * Math.sin(ph * 31 + 1.3) * Math.sin(ph * 7) * nz;      // a ragged fringe
      const edgeY = cx > 0.7 && nz > -0.2 ? Math.max(hl, ears ? -0.1 : 0.12) : hl;
      let inside = smth(edgeY - 0.04, edgeY + 0.02, ny); if (HS === 'tonsure') inside *= 1 - smth(0.78, 0.9, ny); if (bald) inside *= 1 - 0.9 * smth(0.74, 0.9, ny * 0.92 - nz * 0.2);
      let grow = grow0; if (HS === 'swept') grow += 0.011 * smth(0.35, 0.9, ny) * smth(-0.4, 0.6, nz); if (shag) grow += 0.004 * Math.sin(ph * 5 + th * 3); if (ears && ny < 0.2) grow += 0.004;
      const r = Math.hypot(p[0], p[1] - 0.11, p[2]) || 1, n = [p[0] / r, (p[1] - 0.11) / r, p[2] / r], tex = tiedish ? 0.003 * Math.sin(ph * 30) : shag ? 0.006 * Math.sin(ph * 23 + th * 17) * Math.sin(ph * 7) : 0.002 * Math.sin(ph * 40 + th * 20);
      const d = -0.012 * (1 - inside) + (grow + tex) * inside, back = HS === 'swept' ? -0.006 * inside * smth(0.2, 0.9, ny) : 0;
      HP.push((p[0] + n[0] * d) * k, (p[1] + n[1] * d) * k, (p[2] + n[2] * d + back) * k); } }
  const hg = g.clone(); hg.setAttribute('position', new THREE.Float32BufferAttribute(HP, 3)); hg.deleteAttribute('color'); hg.setAttribute('uv', new THREE.Float32BufferAttribute(L.head || L.crust ? U : U.map((q) => q * 2), 2)); hg.computeVertexNormals(); G.add(new THREE.Mesh(hg, mat('hair' + L.hair, { map: hairTex(L.hair), roughness: 0.9 })));
  // the beard follows the jaw it grows on: a second skin over the lower face, open at the lips, with the moustache over them; its length hangs from the chin
  if (L.beard) { const len = (L.mk && L.mk.beardLen) || 0.017, BP = [];
    for (let i = 0; i <= H; i++) { const th = i / H * Math.PI; for (let j = 0; j <= W; j++) { const ph = j / W * Math.PI * 2, nx = Math.sin(th) * Math.sin(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.cos(ph), p = sculpt(nx, ny, nz, L), cx = Math.abs(nx);
        const low = -0.14 + 0.24 * cx; let m = (nz > -0.3 ? 1 : smth(-0.6, -0.3, nz)) * smth(low + 0.05, low - 0.04, ny); const lip = 1 - (nx / 0.2) ** 2 - ((ny + 0.445) / 0.045) ** 2; m *= 1 - smth(0, 0.35, lip);
        m = Math.max(m, smth(0.27, 0.2, cx) * bump(ny + 0.37, 0.045) * smth(0.4, 0.7, nz)); if (cx > 0.8) m *= smth(0.25, 0.0, ny);
        const r = Math.hypot(p[0], p[1] - 0.11, p[2]) || 1, n = [p[0] / r, (p[1] - 0.11) / r, p[2] / r], d = -0.012 * (1 - m) + m * (0.004 + len * 0.6 * smth(-0.2, -0.9, ny) + 0.002 * Math.sin(ph * 37 + th * 11)), hang = -m * len * 1.4 * smth(-0.55, -1, ny);
        BP.push((p[0] + n[0] * d) * k, (p[1] + n[1] * d + hang) * k, (p[2] + n[2] * d + hang * 0.3) * k); } }
    const bg = g.clone(); bg.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3)); bg.deleteAttribute('color'); bg.setAttribute('uv', new THREE.Float32BufferAttribute(L.head || L.crust ? U : U.map((q) => q * 2), 2)); bg.computeVertexNormals(); G.add(new THREE.Mesh(bg, mat('hair' + L.beard, { map: hairTex(L.beard), roughness: 0.92 }))); }
  const hm = mat('hair' + L.hair, { map: hairTex(L.hair) });
  if (HS === 'tied' || HS === 'braid') { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.03 * k, 12, 10), hm); bn.scale.set(1, 0.85, 0.9); bn.position.set(0, 0.12 * k, -0.115 * k); G.add(bn); }
  if (HS === 'tied') { const tg = new THREE.CylinderGeometry(0.02 * k, 0.008 * k, 0.17 * k, 10, 4); const tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) tp.setX(i, tp.getX(i) + Math.sin(tp.getY(i) * 60) * 0.002 * k); tg.computeVertexNormals(); const tl = new THREE.Mesh(tg, hm); tl.position.set(0, 0.03 * k, -0.135 * k); tl.rotation.x = 0.18; G.add(tl); }
  if (HS === 'bun') { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.038 * k, 12, 10), hm); bn.scale.set(1, 0.8, 0.9); bn.position.set(0, 0.17 * k, -0.1 * k); G.add(bn); }
  if (HS === 'braid') for (let i = 0; i < 8; i++) { const s2 = new THREE.Mesh(new THREE.SphereGeometry((0.021 - i * 0.0017) * k, 8, 6), hm); s2.scale.set(1, 1.4, 0.9); s2.position.set(Math.sin(i * 1.7) * 0.004 * k, (0.09 - i * 0.038) * k, (-0.13 - i * 0.004) * k); G.add(s2); }
  if (HS === 'long' || HS === 'loose') { const lo = HS === 'loose', cg = new THREE.CylinderGeometry(0.09 * k, (lo ? 0.118 : 0.098) * k, (lo ? 0.27 : 0.24) * k, 18, 5, true, Math.PI * (lo ? 0.4 : 0.52), Math.PI * (lo ? 1.2 : 0.96)); const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i); cp.setX(i, cp.getX(i) + Math.sin(y * 90 + i) * 0.002 * k); cp.setZ(i, cp.getZ(i) - Math.max(0, -y) * 0.15); } cg.computeVertexNormals(); const cu = new THREE.Mesh(cg, mat('hairside' + L.hair, { map: hairTex(L.hair), side: THREE.DoubleSide })); cu.position.set(0, -0.015 * k, -0.012 * k); G.add(cu); }
  G.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }); return G; }

// ---- weapons and shields, built here and hung in the hand. Kinds from the SRD row: sword, glaive, maul, spear, dagger, axe, crossbow, bow, sling, shield
const IRON = () => mat('iron', { color: 0x8c949a, roughness: 0.35, metalness: 0.85 }), DIRON = () => mat('diron', { color: 0x3f4549, roughness: 0.5, metalness: 0.7 });
function wood(hex = '#6e4e36') { return mat('woodm' + hex, { map: woodTex(hex), roughness: 0.75 }); }
export function weaponMesh(kind) { const g = new THREE.Group(), add = (geo, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  // held along the hand's -y (down the fist), the business end out along +y from the grip; built pointing up
  if (kind === 'sword') { add(new THREE.CylinderGeometry(0.014, 0.016, 0.13, 8), mat('grip', { map: leather('#4a3526') }), 0, 0, 0); add(new THREE.BoxGeometry(0.2, 0.022, 0.03), IRON(), 0, 0.075, 0); add(new THREE.SphereGeometry(0.024, 8, 6), IRON(), 0, -0.075, 0);
    const bl = new THREE.CylinderGeometry(0.002, 0.024, 0.76, 4, 1); bl.scale(1, 1, 0.22); add(bl, IRON(), 0, 0.46, 0, 0, 0).rotation.y = Math.PI / 4; }
  else if (kind === 'glaive') { add(new THREE.CylinderGeometry(0.018, 0.02, 2.05, 8), wood('#5b4330'), 0, 0.55, 0); const bl = new THREE.BoxGeometry(0.008, 0.42, 0.09); add(bl, IRON(), 0, 1.72, 0.03); const hook = new THREE.TorusGeometry(0.06, 0.012, 6, 10, Math.PI); add(hook, IRON(), 0, 1.5, -0.07, 0, 0).rotation.y = Math.PI / 2; add(new THREE.CylinderGeometry(0.024, 0.024, 0.08, 8), DIRON(), 0, 1.5, 0); }
  else if (kind === 'maul') { add(new THREE.CylinderGeometry(0.02, 0.024, 0.92, 8), wood('#3d2c20'), 0, 0.32, 0); add(new THREE.BoxGeometry(0.11, 0.11, 0.24), DIRON(), 0, 0.8, 0); add(new THREE.BoxGeometry(0.125, 0.03, 0.03), DIRON(), 0, 0.8, 0.12); }
  else if (kind === 'spear' || kind === 'stake') { const L = kind === 'stake' ? 1.62 : 1.9; add(new THREE.CylinderGeometry(0.022, 0.026, L, 8), wood(kind === 'stake' ? '#8a6a46' : '#6e4e36'), 0, L / 2 - 0.35, 0); add(new THREE.ConeGeometry(kind === 'stake' ? 0.022 : 0.03, kind === 'stake' ? 0.16 : 0.22, 8), kind === 'stake' ? wood('#a07c52') : IRON(), 0, L - 0.35 + 0.08, 0); }
  else if (kind === 'knife') { add(new THREE.CylinderGeometry(0.011, 0.012, 0.09, 8), mat('knifegrip', { color: 0x6b5238 }), 0, 0, 0); const bl = new THREE.BoxGeometry(0.018, 0.15, 0.003); add(bl, IRON(), 0, 0.12, 0); add(new THREE.CylinderGeometry(0.009, 0.009, 0.003, 10), IRON(), 0, 0.195, 0, Math.PI / 2); }      // sitting 140: a table knife from somebody's kitchen (W11): a short square blade, round-ended, a wooden handle; no guard
  else if (kind === 'dagger') { add(new THREE.CylinderGeometry(0.013, 0.014, 0.1, 8), mat('grip', { map: leather('#4a3526') }), 0, 0, 0); add(new THREE.BoxGeometry(0.08, 0.015, 0.02), IRON(), 0, 0.055, 0); const bl = new THREE.CylinderGeometry(0.002, 0.018, 0.26, 4); bl.scale(1, 1, 0.25); add(bl, IRON(), 0, 0.19, 0); }
  else if (kind === 'axe') { add(new THREE.CylinderGeometry(0.016, 0.018, 0.5, 8), wood(), 0, 0.15, 0); add(new THREE.BoxGeometry(0.02, 0.1, 0.14), DIRON(), 0, 0.36, 0.06); }
  else if (kind === 'crossbow') { add(new THREE.BoxGeometry(0.05, 0.62, 0.06), wood(), 0, 0.15, 0); add(new THREE.BoxGeometry(0.64, 0.03, 0.04), wood('#4a3526'), 0, 0.42, 0); add(new THREE.CylinderGeometry(0.003, 0.003, 0.6, 4), mat('string', { color: 0xc8c0a8 }), 0, 0.37, 0, 0, Math.PI / 2); }
  else if (kind === 'bow') { const arc = new THREE.TorusGeometry(0.7, 0.014, 6, 20, Math.PI * 0.7); const o = add(arc, wood('#7a5a3a'), -0.55, 0, 0); o.rotation.z = -Math.PI * 0.35; }
  else if (kind === 'sling') { add(new THREE.CylinderGeometry(0.004, 0.004, 0.5, 4), mat('lea' + '#5c4331', { map: leather('#5c4331') }), 0, -0.25, 0); }
  else if (kind === 'club') { add(new THREE.CylinderGeometry(0.07, 0.035, 1.5, 7), wood('#5a4632'), 0, 0.6, 0); add(new THREE.CylinderGeometry(0.02, 0.03, 0.3, 5), wood('#5a4632'), 0.06, 1.0, 0, 0, -0.6); }
  else if (kind === 'staff' || kind === 'rod') { const L = kind === 'staff' ? 1.6 : 1.2; add(new THREE.CylinderGeometry(kind === 'staff' ? 0.016 : 0.01, 0.02, L, 8), wood(kind === 'staff' ? '#6a5236' : '#8a7454'), 0, L / 2 - 0.5, 0); if (kind === 'staff') add(new THREE.CylinderGeometry(0.024, 0.02, 0.1, 10), mat('brass', { color: 0xb08a3a, metalness: 0.7, roughness: 0.35 }), 0, L - 0.47, 0); }
  else if (kind === 'pail' || kind === 'jar') { const o = add(kind === 'pail' ? new THREE.CylinderGeometry(0.11, 0.09, 0.22, 14, 1, true) : new THREE.SphereGeometry(0.1, 12, 10), kind === 'pail' ? wood('#6e5a40') : mat('clay', { color: 0x8a6a50, roughness: 0.8 }), 0, -0.12, 0.02); o.rotation.x = -Math.PI / 2; }
  else if (kind === 'board') { add(new THREE.BoxGeometry(0.02, 0.4, 0.3), wood('#8a7454'), 0, 0, 0); }
  else if (kind === 'frame' || kind === 'desk' || kind === 'satchel') { if (kind === 'frame') { add(new THREE.BoxGeometry(0.03, 0.9, 0.03), wood(), 0.16, 0, 0); add(new THREE.BoxGeometry(0.03, 0.9, 0.03), wood(), -0.16, 0, 0); add(new THREE.BoxGeometry(0.38, 0.4, 0.22), mat('bundle', { map: wool('#6a5a44') }), 0, 0.1, -0.12); } else if (kind === 'desk') add(new THREE.BoxGeometry(0.42, 0.34, 0.2), wood('#5a4232'), 0, 0, -0.1); else add(new THREE.BoxGeometry(0.26, 0.2, 0.08), mat('lea#5c4331', { map: leather('#5c4331') }), 0.12, -0.25, -0.02); }
  else if (kind === 'shield') { const d = new THREE.CylinderGeometry(0.31, 0.31, 0.03, 24); add(d, wood('#5e4430'), 0, 0, 0, Math.PI / 2); add(new THREE.TorusGeometry(0.31, 0.011, 6, 28), DIRON(), 0, 0, 0.0); add(new THREE.SphereGeometry(0.065, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), DIRON(), 0, 0, 0.012, Math.PI / 2); }
  return g; }
export function weaponKind(srd) { const s = (srd || '').toLowerCase(); if (!s) return null; if (s === 'shield') return 'shield'; if (/crossbow/.test(s)) return 'crossbow'; if (/bow/.test(s)) return 'bow'; if (/sling/.test(s)) return 'sling'; if (/glaive|halberd|pike|lance/.test(s)) return 'glaive'; if (/maul|warhammer|greatclub|club|mace|morningstar|flail/.test(s)) return /maul|greatclub/.test(s) ? 'maul' : 'axe'; if (/axe|pick|sickle/.test(s)) return 'axe'; if (/spear|javelin|trident|quarterstaff/.test(s)) return 'spear'; if (/dagger|dart/.test(s)) return 'dagger'; return 'sword'; }
// put things in the hands: right (main), left (shield or off-hand), back (a weapon carried ready, or the shield slung)
// the story's wounds, bound (sitting 101): a linen wrap on the limb, tied to its bone, with the old stain coming through. Only the
// novel's own: Merrick's eel bite in the calf from chapter 6 (held-the-gate.md) and Edda's thigh from chapter 27 (STORY-CONSTRAINTS.md).
// Which leg is not written: the left is new.
export function wound(body, where) { if (body.wound) { body.wound.parent && body.wound.parent.remove(body.wound); body.wound = null; } if (!where) return;
  const bone = body.bones[where === 'thigh' ? 'thighL' : 'shinL'], L = body.look, k = L.h / 1.78, len = where === 'thigh' ? 0.13 : 0.11, r = (where === 'thigh' ? 0.078 : 0.054) * (L.limb || 1) * (where === 'thigh' ? (L.thigh || 1) : 1) + 0.006;
  const g = new THREE.CylinderGeometry(r, r * 1.03, len * k, 14, 3, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setX(i, p.getX(i) * (1 + 0.04 * Math.sin(a * 3 + p.getY(i) * 60))); } g.computeVertexNormals();
  const t = canvasTex('bandage' + where, 64, 64, (c, w, h) => { seed = 53; c.fillStyle = '#cfc6ae'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,108,88,0.5)'; for (let y = 0; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 5); c.stroke(); }
    c.fillStyle = 'rgba(110,52,38,0.42)'; c.beginPath(); c.ellipse(w * 0.5, h * 0.55, w * 0.18, h * 0.16, 0, 0, 7); c.fill(); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(90,80,64,${0.15 + rnd() * 0.2})`; c.fillRect(rnd() * w, rnd() * h, 1, 1); } });
  const m = new THREE.Mesh(g, mat('bandage' + where, { map: t, roughness: 0.95, side: THREE.DoubleSide })); m.position.set(0, -(where === 'thigh' ? 0.45 : 0.5) * (L.h * 0.49 * (L.legK || 1) * 0.5), where === 'thigh' ? 0.004 : 0.006); m.castShadow = true; bone.add(m); body.wound = m; }
export function arm(body, kit) { for (const k of ['right', 'left', 'back']) { if (body.kit[k]) { body.kit[k].parent && body.kit[k].parent.remove(body.kit[k]); body.kit[k] = null; } }
  const hang = (where, kind) => { if (!kind) return; const m = weaponMesh(kind); body.kit[where] = m; m.userData.kind = kind; if (body.look && body.look.wscale) m.scale.setScalar(body.look.wscale);
    if (where === 'right') { body.bones.handR.add(m); m.position.set(0, -0.08, 0.035); m.rotation.set(Math.PI / 2, 0, 0); }
    else if (where === 'left') { body.bones[kind === 'shield' ? 'foreL' : 'handL'].add(m); if (kind === 'shield') { m.position.set(0.075, -0.15, 0.02); m.rotation.set(0, Math.PI / 2, 0); } else { m.position.set(0, -0.08, 0.035); m.rotation.set(Math.PI / 2, 0, 0); } }
    else { body.bones.chest.add(m); if (['frame', 'desk', 'satchel'].includes(kind)) { m.position.set(0, 0.02, -0.16); } else if (kind === 'shield') { m.position.set(0, 0.02, -0.17); m.rotation.set(0, Math.PI, 0); } else { m.position.set(0.06, 0.1, -0.16); m.rotation.set(0, 0, 0.62); } } };
  hang('right', kit.right); hang('left', kit.left); hang('back', kit.back); body.twoHands = ['glaive', 'maul', 'crossbow', 'bow'].includes(kit.right) || (kit.right === 'stake' && !kit.left); }

// ---- the moves. Each is a set of joint angles (radians); "between" blends a list of them over k in [0, 1].
const Z = { aim: 0, spX: 0, spY: 0, chX: 0, chY: 0, hdX: 0, hdY: 0, shLX: 0, shLZ: 0.08, elL: 0.12, shRX: 0, shRZ: -0.08, elR: 0.12, wrR: 0, wrL: 0, hiLX: 0, knL: 0, ftL: 0, hiRX: 0, knR: 0, ftR: 0, drop: 0, tilt: 0, pitch: 0, roll: 0 };
const mix = (a, b, t) => { const o = {}; for (const q in Z) o[q] = lerp(a[q] ?? Z[q], b[q] ?? Z[q], t); return o; };
function between(keys, k) { const n = keys.length - 1, x = clamp(k, 0, 0.9999) * n, i = Math.floor(x); return mix(keys[i], keys[Math.min(n, i + 1)], sm(x - i)); }
function stance(body, ready) { const w = body.kit.right && body.kit.right.userData.kind, two = body.twoHands, pole = ['glaive', 'stake', 'spear', 'staff', 'rod'].includes(w), carry = w === 'pail' || w === 'jar', shield = body.kit.left && body.kit.left.userData.kind === 'shield';
  if (carry) return { ...Z, shRX: 0.02, elR: 0.12, aim: -1.45, shLX: -0.05, elL: 0.25, shLZ: 0.1 };
  if (!ready) return { ...Z, shRX: pole ? -0.15 : two ? -0.35 : -0.08, elR: pole ? 0.6 : two ? 1.0 : 0.3, aim: pole ? 1.55 : w === 'maul' ? 1.2 : two ? 0.2 : -0.75, shLX: shield ? -0.2 : -0.05, elL: shield ? 1.15 : 0.25, shLZ: shield ? 0.05 : 0.1 };
  return { ...Z, spX: 0.1, hiLX: -0.3, knL: 0.32, hiRX: 0.2, knR: 0.28, drop: 0.035, chY: two ? -0.25 : -0.1,
    shRX: pole ? -0.3 : two ? -0.45 : -0.3, elR: pole ? 1.0 : two ? 1.1 : 1.3, aim: pole ? 0.55 : w === 'maul' ? 1.0 : two ? 0.05 : 0.9, shLX: shield ? -0.55 : -0.3, elL: shield ? 1.55 : 1.2, shLZ: shield ? 0.25 : 0.15 }; }
function walk(body, ph, ready, run) { const a = ph * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), A = run ? 0.75 : 0.5, base = stance(body, ready), two = body.twoHands;
  const kn = (x) => 0.1 + 1.0 * Math.pow(Math.max(0, Math.cos(x)), 1.4) * (Math.sin(x) < 0.3 ? 1 : 0.5);
  return { ...base, hiLX: -A * s, knL: kn(a) * (run ? 1.3 : 1), ftL: Math.max(0, s) * 0.3, hiRX: A * s, knR: kn(a + Math.PI) * (run ? 1.3 : 1), ftR: Math.max(0, -s) * 0.3, drop: (1 - Math.abs(c)) * 0.025 + (run ? 0.04 : 0), spX: (run ? 0.22 : 0.06), chY: s * 0.08, roll: s * 0.02,
    shRX: base.shRX + (two ? 0 : A * s * 0.6), shLX: base.shLX - (two ? 0 : A * s * 0.6) }; }
// the blow, by the weapon's kind: wind-up to 0.4, the strike to 0.6, the stop to 0.65, the recoil home
function attackKeys(body) { const w = body.kit.right && body.kit.right.userData.kind, r = stance(body, true);
  if (!w && body.look && body.look.fists) return [r, { ...r, spX: -0.35, chX: -0.1, shRX: -2.6, shLX: -2.6, elR: 0.5, elL: 0.5, shRZ: -0.25, shLZ: 0.25, hdX: -0.2 }, { ...r, spX: -0.45, chX: -0.15, shRX: -2.9, shLX: -2.9, elR: 0.35, elL: 0.35, shRZ: -0.2, shLZ: 0.2, hdX: -0.25 },
    { ...r, spX: 0.75, chX: 0.25, shRX: -0.6, shLX: -0.6, elR: 0.15, elL: 0.15, shRZ: -0.1, shLZ: 0.1, hdX: 0.2, knL: 0.5, knR: 0.5, hiLX: -0.4, hiRX: -0.4, drop: 0.12 }, { ...r, spX: 0.65, chX: 0.2, shRX: -0.45, shLX: -0.45, elR: 0.2, elL: 0.2, knL: 0.45, knR: 0.45, hiLX: -0.35, hiRX: -0.35, drop: 0.1 }, r];
  if (w === 'maul') return [r, { ...r, spX: -0.25, chY: 0.35, shRX: -2.5, elR: 0.9, aim: 3.0, hiLX: -0.1, knL: 0.15 }, { ...r, spX: -0.35, chY: 0.45, shRX: -2.8, elR: 0.8, aim: 3.5 }, { ...r, spX: 0.6, chY: -0.25, shRX: -0.9, elR: 0.15, aim: -0.7, hiLX: -0.75, knL: 0.8, hiRX: 0.45, knR: 0.35, drop: 0.12 }, { ...r, spX: 0.65, chY: -0.3, shRX: -0.75, elR: 0.1, aim: -0.85, hiLX: -0.8, knL: 0.85, hiRX: 0.5, knR: 0.4, drop: 0.14 }, r];
  if (w === 'glaive' || w === 'stake' || w === 'spear') return [r, { ...r, spX: -0.12, chY: 0.4, shRX: -0.1, elR: 1.5, aim: 0.45, hiRX: 0.3 }, { ...r, spX: -0.15, chY: 0.45, shRX: 0.0, elR: 1.6, aim: 0.4 }, { ...r, spX: 0.35, chY: -0.25, shRX: -1.3, elR: 0.25, aim: 0.05, hiLX: -0.7, knL: 0.65, hiRX: 0.35, drop: 0.08 }, { ...r, spX: 0.38, chY: -0.28, shRX: -1.4, elR: 0.15, aim: 0.0, hiLX: -0.72, knL: 0.7, hiRX: 0.38, drop: 0.09 }, r];
  if (w === 'crossbow' || w === 'bow') return [r, { ...r, shRX: -1.2, elR: 0.5, aim: 0.0, hdX: 0.1 }, { ...r, shRX: -1.25, elR: 0.45, aim: 0.0, hdX: 0.12 }, { ...r, shRX: -1.1, elR: 0.55, aim: 0.06, spX: -0.08 }, { ...r, shRX: -1.05, elR: 0.6, aim: 0.03 }, r];
  return [r, { ...r, spX: -0.08, chY: 0.45, shRX: -2.0, elR: 1.5, aim: 2.6, hiRX: 0.25 }, { ...r, spX: -0.1, chY: 0.5, shRX: -2.2, elR: 1.6, aim: 2.8 }, { ...r, spX: 0.32, chY: -0.35, shRX: -1.25, elR: 0.12, aim: -0.15, hiLX: -0.65, knL: 0.6, hiRX: 0.38, drop: 0.07 }, { ...r, spX: 0.35, chY: -0.38, shRX: -1.05, elR: 0.1, aim: -0.35, hiLX: -0.66, knL: 0.62, hiRX: 0.4, drop: 0.075 }, r]; }
function hurtKeys(body) { const r = stance(body, true); return [r, { ...r, spX: -0.45, chX: -0.2, hdX: -0.5, hiLX: 0.2, knL: 0.3, hiRX: 0.4, knR: 0.45, shRX: r.shRX + 0.6, shLX: r.shLX + 0.7, drop: 0.03 }, { ...r, spX: 0.35, hdX: 0.25, knL: 0.7, knR: 0.6, drop: 0.12 }, { ...r, spX: 0.15, drop: 0.05 }, r]; }
// sitting 138 (C): the cutscenes' still poses. Sitting on the ground with the back to a post and the hands behind it (the
// hall post, W2), and kneeling on one knee to cut a rope; each played to its end and held, and 'situp' / 'kneelup' back to
// the stance. New.
function sitKey(body, bound) { const r = stance(body, false), legs = { hiLX: -1.75, knL: 1.95, hiRX: -1.5, knR: 1.6, ftL: 0.5, ftR: 0.4, drop: 0.6 };      /* bound: the hands behind the post; else round the knees */
  return bound ? { ...r, ...legs, spX: 0.12, chX: 0.1, hdX: 0.55, hdY: 0.25, shRX: 0.55, shLX: 0.55, elR: 0.7, elL: 0.7, shRZ: -0.15, shLZ: 0.15, aim: 0 } : { ...r, ...legs, spX: 0.35, chX: 0.15, hdX: 0.2, shRX: -0.75, shLX: -0.75, elR: 1.1, elL: 1.1, shRZ: -0.05, shLZ: 0.05, aim: 0 }; }
function nurseKey(body) { const r = stance(body, false); return { ...r, chX: 0.12, hdX: 0.45, hdY: -0.3, shLX: -0.55, shLZ: 0.25, elL: 1.75, shRX: -0.45, shRZ: 0.1, elR: 1.5, aim: 0.4, hiRX: 0.12, knR: 0.15 }; }      /* one forearm held in the other hand (Merrick's bite, W1) */
function kneelKey(body) { const r = stance(body, false); return { ...r, spX: 0.32, hdX: 0.35, hiLX: -1.5, knL: 1.5, hiRX: 0.25, knR: 1.75, ftR: -0.6, drop: 0.29, shRX: -0.75, elR: 0.6, shLX: -0.55, elL: 0.5 }; }
function fallKeys(body) { const r = stance(body, false); return [r, { ...r, spX: -0.4, hdX: -0.5, knL: 0.3 }, { ...r, spX: 0.2, hdX: 0.4, hiLX: -1.4, knL: 2.2, hiRX: -1.3, knR: 2.3, drop: 0.3, shRX: 0.2, shLX: 0.2 }, { ...r, spX: 0.4, hdX: 0.5, hiLX: -1.4, knL: 2.3, hiRX: -1.35, knR: 2.3, drop: 0.31 }, { ...r, pitch: 1.35, spX: 0.1, hiLX: -0.3, knL: 0.5, hiRX: -0.2, knR: 0.4, drop: 0.55, shRX: -2.6, shLX: -2.4, hdY: 0.6 }, { ...r, pitch: 1.5, hiLX: -0.1, knL: 0.3, hiRX: -0.05, knR: 0.2, drop: 0.6, shRX: -2.8, shLX: -2.6, hdY: 0.9, elR: 0.3, elL: 0.4 }]; }

// the left hand on the haft of a two-handed weapon: two-bone reach from the shoulder to a point up the weapon (an elbow out and down)
const GRIP2 = { glaive: 0.62, maul: 0.42, stake: 0.55, spear: 0.55, crossbow: 0.36, bow: 0.0 };
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), DOWN = new THREE.Vector3(0, -1, 0);
function aimBone(bone, from, to) { const P = bone.parent; P.updateWorldMatrix(true, false); P.getWorldQuaternion(qa); const dir = v4.copy(to).sub(from).normalize(); qb.setFromUnitVectors(DOWN, dir); bone.quaternion.copy(qa.invert().multiply(qb)); bone.updateWorldMatrix(false, false); }
function leftOnHaft(body) { const w = body.kit.right, kind = w && w.userData.kind; if (!kind || GRIP2[kind] == null || !body.twoHands) return;
  body.group.updateMatrixWorld(true); const T = w.localToWorld(v1.set(0, GRIP2[kind], 0)), Bn = body.bones, S = Bn.armL.getWorldPosition(v2), a = Bn.foreL.position.length(), b = Bn.handL.position.length() + 0.06;
  const d = Math.min(a + b - 0.001, Math.max(0.05, T.distanceTo(S))), dir = v3.copy(T).sub(S).normalize(), cosA = (a * a + d * d - b * b) / (2 * a * d), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const side = body.group.localToWorld(new THREE.Vector3(0.6, -1, -0.3)).sub(body.group.getWorldPosition(new THREE.Vector3())), perp = side.sub(dir.clone().multiplyScalar(side.dot(dir))).normalize();
  const E = S.clone().addScaledVector(dir, a * cosA).addScaledVector(perp, a * sinA), Tt = S.clone().addScaledVector(dir, d);
  aimBone(Bn.armL, S, E); aimBone(Bn.foreL, E, Tt); }
const q = new THREE.Quaternion(), e = new THREE.Euler();
function setRot(body, name, x, y, z) { const i = BONES.indexOf(name); e.set(x, y, z, 'YXZ'); q.setFromEuler(e); body.bones[name].quaternion.copy(body.rest[i]).multiply(q); }
// pose the body. name: idle|ready|walk|run|attack|hurt|fall; k: 0..1 through it; t: the clock
export function pose(body, name, k, t, o = {}) {
  let p; if (name === 'walk' || name === 'run') p = walk(body, k, o.ready, name === 'run'); else if (name === 'attack') p = between(attackKeys(body), k); else if (name === 'hurt') p = between(hurtKeys(body), k); else if (name === 'fall') p = between(fallKeys(body), k); else if (/^sit(bound)?(up)?$/.test(name)) { const a = [stance(body, false), sitKey(body, name.startsWith('sitbound'))]; p = between(name.endsWith('up') ? a.reverse() : a, k); } else if (name === 'nurse' || name === 'nurseup') { const a = [stance(body, false), nurseKey(body)]; p = between(name === 'nurse' ? a : a.reverse(), k); } else if (name === 'kneel' || name === 'kneelup') { const a = [stance(body, false), kneelKey(body)]; p = between(name === 'kneel' ? a : a.reverse(), k); }
  else { p = stance(body, name === 'ready'); const br = Math.sin(t * 1.7) * 0.5 + 0.5; p.chX = -br * 0.025; p.shLX -= br * 0.03; p.shRX -= br * 0.03; p.hdX = Math.sin(t * 0.37) * 0.04; p.hdY = Math.sin(t * 0.23) * 0.12; }
  setRot(body, 'hips', p.pitch * 0 + 0, 0, p.roll); const hu = (body.look && body.look.hunch) || 0; setRot(body, 'spine', p.spX * 0.45 + hu * 0.5, p.chY * 0.4, 0); setRot(body, 'chest', p.spX * 0.55 + p.chX + hu * 0.5, p.chY * 0.6, 0); setRot(body, 'neck', -p.spX * 0.35 - hu * 0.7, 0, 0); setRot(body, 'head', p.hdX - p.spX * 0.25, p.hdY - p.chY * 0.6, 0);
  setRot(body, 'armL', p.shLX, 0, p.shLZ); setRot(body, 'foreL', -p.elL, 0, 0); setRot(body, 'handL', p.wrL, 0, 0);
  const wrR = -p.aim - p.shRX + p.elR - (p.spX || 0); setRot(body, 'armR', p.shRX, 0, p.shRZ); setRot(body, 'foreR', -p.elR, 0, 0); setRot(body, 'handR', wrR, 0, 0);
  setRot(body, 'thighL', p.hiLX, 0, 0.02); setRot(body, 'shinL', p.knL, 0, 0); setRot(body, 'footL', -p.knL * 0.3 + p.hiLX * 0.2 + p.ftL, 0, 0);
  setRot(body, 'thighR', p.hiRX, 0, -0.02); setRot(body, 'shinR', p.knR, 0, 0); setRot(body, 'footR', -p.knR * 0.3 + p.hiRX * 0.2 + p.ftR, 0, 0);
  body.bones.hips.position.y = body.hipY - p.drop * body.height * 0.75; body.group.rotation.x = 0;
  if (p.pitch) { body.bones.hips.quaternion.multiply(q.setFromEuler(e.set(p.pitch, 0, 0))); body.bones.hips.position.z = Math.sin(p.pitch) * body.hipY * 0.6; } else body.bones.hips.position.z = 0;
  if (name !== 'idle' && !((name === 'walk' || name === 'run') && !o.ready) && !/^(fall|sit|kneel|nurse)/.test(name)) leftOnHaft(body);
  // the cloak swings behind with how fast the body goes, and settles
  if (body.cloak) { const cb = body.cloak.userData.bones, target = clamp((o.speed || 0) * 0.16, 0, 0.7) + Math.sin(t * 1.3) * 0.03; body.swayV += (target - body.sway) * 0.12 - body.swayV * 0.18; body.sway += body.swayV; cb[0].rotation.x = -body.sway * 0.7 - 0.05; cb[1].rotation.x = -body.sway * 0.25 + 0.06; cb[2].rotation.x = -body.sway * 0.15 + 0.04; }
}
