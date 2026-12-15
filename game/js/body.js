// Bodies in three dimensions (O48: the owner, 14 Dec 2026, "I do want everyone and everything to be 3D"). A person is built here,
// in the browser, from the game's own shapes: a skeleton of sixteen bones, a skin swept ring by ring along it and bound to it, the
// clothes swept over the skin, a head modelled from its profile, hair, hands and boots, and what they carry in the hand. Nothing
// is imported (O22): every shape and every texture is made by this file. Its moves are posed from the same phases the drawn figures
// used (idle, ready, walk, attack, hurt, fall), and a blow is timed to its weapon (O46; gear.json "blows").
// New, waiting on the owner: every proportion, colour and move below, except what the lore gives (Rafe lean in the Watch's grey cloak
// worn to the weave, the wooden targe, the sword he was issued; Merrick big, with the bill and a scarf over his mouth; Edda the
// stake-hand with the fence-maul and the oak stake).
import * as THREE from '../vendor/three.module.js';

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
function skinTex(hex) { return canvasTex('skin' + hex, 64, 64, (g, w, h) => { seed = 23; g.fillStyle = hex; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = shade(hex, 0.9 + rnd() * 0.16); g.fillRect(rnd() * w, rnd() * h, 1, 1); } }); }
function woodTex(hex) { return canvasTex('wood' + hex, 32, 128, (g, w, h) => { seed = 29; g.fillStyle = hex; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x++) { g.fillStyle = shade(hex, 0.75 + rnd() * 0.4); g.globalAlpha = 0.5; g.fillRect(x, 0, 1, h); } g.globalAlpha = 1; }, [1, 1]); }
function hairTex(hex) { return canvasTex('hair' + hex, 64, 64, (g, w, h) => { seed = 31; g.fillStyle = hex; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.strokeStyle = shade(hex, 0.6 + rnd() * 0.8); g.globalAlpha = 0.6; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + rnd() * 3 - 1.5, y + 6 + rnd() * 6); g.stroke(); } g.globalAlpha = 1; }, [2, 2]); }
const MAT = new Map();
function mat(key, o) { if (MAT.has(key)) return MAT.get(key); const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o }); MAT.set(key, m); return m; }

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
    this.groups.push([start, this.ix.length - start, this.matIx(m)]); }
  mesh(skel) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.ix);
    for (const [s, c, m] of this.groups) g.addGroup(s, c, m); g.computeVertexNormals(); const M = new THREE.SkinnedMesh(g, this.mats); M.frustumCulled = false; M.bind(skel); return M; }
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
export const has3d = (kind) => !!LOOKS[kind];

// ---- the bones: hips is the root; the figure faces +z, its left is +x
const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'shL', 'armL', 'foreL', 'handL', 'shR', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
const B = Object.fromEntries(BONES.map((b, i) => [b, i]));

export function makeBody(kind, opts = {}) {
  const L = { ...LOOKS[kind], ...(opts.look || {}) }, H = L.h, k = H / 1.78, sh = L.sh, hipW = L.hip, lm = L.limb || 1;
  const legLen = 0.49 * H, hipY = legLen + 0.045 * k, thighL = legLen * 0.5, shinL = legLen * 0.5 - 0.02, chestY = hipY + 0.25 * H * 0.98, neckY = hipY + 0.335 * H, headY = neckY + 0.06 * k;
  const armTop = neckY - 0.035 * k, upperL = 0.175 * H, foreL = 0.155 * H;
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
    skin: mat('skin' + L.skin, { map: skinTex(L.skin), roughness: 0.7 }),
    under: mat('wool' + L.under, { map: wool(L.under) }), legs: mat('wool' + L.legs, { map: wool(L.legs) }),
    boots: mat('lea' + L.boots, { map: leather(L.boots), roughness: 0.6 }), belt: mat('lea' + L.belt, { map: leather(L.belt), roughness: 0.55 }),
    hair: mat('hair' + L.hair, { map: hairTex(L.hair), roughness: 0.9 }),
    coat: L.coat.tex === 'rings' ? mat('rings' + L.coat.col, { map: rings(L.coat.col), roughness: 0.55, metalness: 0.35 }) : L.coat.tex === 'scale' ? mat('scale' + L.coat.col, { map: scales(L.coat.col), roughness: 0.5, metalness: 0.4 }) : L.coat.tex === 'mail' ? mat('mail' + L.coat.col, { map: mail(L.coat.col, true), roughness: 0.5, metalness: 0.45 }) : mat('wool' + L.coat.col, { map: wool(L.coat.col) }),
    eye: mat('eye', { color: 0x15130f, roughness: 0.3 }), brow: mat('brow' + L.hair, { color: new THREE.Color(L.hair).multiplyScalar(0.8), roughness: 1 }), lip: mat('lip' + L.skin, { color: new THREE.Color(L.skin).multiplyScalar(0.78), roughness: 0.6 }) };
  const b = new Build();
  // the legs and the trousers: a sweep from the hip down past the knee to the ankle, blended at the knee
  for (const s of ['L', 'R']) { const T = W('thigh' + s), K = W('shin' + s), A = W('foot' + s), rings = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, y = lerp(T[1] + 0.06, A[1] + 0.06, t), kt = (T[1] - y) / (T[1] - A[1]), x = lerp(T[0], A[0], kt), z = lerp(T[2], A[2], kt);
      const r = (kt < 0.5 ? lerp(0.085, 0.055, kt / 0.5) : lerp(0.058, 0.04, (kt - 0.5) / 0.5)) * lm * (kt < 0.15 ? 1.08 : 1), knee = 1 - clamp(Math.abs(kt - 0.5) / 0.09, 0, 1);
      rings.push({ c: [x, y, z], rx: r, rz: r * (kt > 0.55 && kt < 0.85 ? 1.12 : 1), oz: knee * 0.012, w: kt < 0.42 ? [[B['thigh' + s], 1]] : kt > 0.58 ? [[B['shin' + s], 1]] : [[B['thigh' + s], 1 - sm((kt - 0.42) / 0.16)], [B['shin' + s], sm((kt - 0.42) / 0.16)]] }); }
    b.sweep(rings, 14, M.legs);
    // the boot: from mid-shin to the toe, long at the front
    const brings = []; for (let i = 0; i <= 8; i++) { const t = i / 8, y = lerp(A[1] + 0.2, A[1] - 0.075, sm(t)), fwd = t > 0.55 ? (t - 0.55) / 0.45 : 0;
      brings.push({ c: [A[0], y, A[2] + 0.015 + fwd * 0.03], rx: 0.048 * lm + fwd * 0.004, rz: 0.05 + fwd * 0.085, oz: fwd * 0.045, sq: t > 0.6 ? 0.7 : 1, w: t < 0.35 ? [[B['shin' + s], 1]] : [[B['foot' + s], 1]] }); }
    b.sweep(brings, 14, M.boots, { capBot: true }); }
  // the body: from the crotch to the neck; the waist, the chest, the shoulders. Skin, then the under-tunic over it
  const torsoRings = (grow) => { const R = []; const Y0 = hipY - 0.07 * k, Y1 = neckY + 0.01; for (let i = 0; i <= 14; i++) { const t = i / 14, y = lerp(Y0, Y1, t);
      const [wx, wz] = t < 0.3 ? [lerp(hipW + 0.02, L.waist[0], t / 0.3), lerp(0.105, L.waist[1], t / 0.3)] : t < 0.75 ? [lerp(L.waist[0], L.chest[0], sm((t - 0.3) / 0.45)), lerp(L.waist[1], L.chest[1], sm((t - 0.3) / 0.45))] : [lerp(L.chest[0], 0.06 * k, sm((t - 0.75) / 0.25)), lerp(L.chest[1], 0.055 * k, sm((t - 0.75) / 0.25))];
      const w = t < 0.25 ? [[B.hips, 1]] : t < 0.45 ? [[B.hips, 1 - sm((t - 0.25) / 0.2)], [B.spine, sm((t - 0.25) / 0.2)]] : t < 0.62 ? [[B.spine, 1 - sm((t - 0.45) / 0.17)], [B.chest, sm((t - 0.45) / 0.17)]] : t < 0.9 ? [[B.chest, 1]] : [[B.chest, 1 - sm((t - 0.9) / 0.1)], [B.neck, sm((t - 0.9) / 0.1)]];
      R.push({ c: [0, y, -0.01], rx: wx * grow + (t > 0.62 && t < 0.86 ? (sh - 0.05) * sm(1 - Math.abs(t - 0.76) / 0.12) * 0.6 : 0), rz: wz * grow, sq: 0.85, oz: L.female && t > 0.58 && t < 0.78 ? 0.02 * sm(1 - Math.abs(t - 0.68) / 0.1) : 0, w }); } return R; };
  b.sweep(torsoRings(1.0), 18, M.under);
  // the arms, in the under-tunic's sleeves to the wrist, and bare hands
  for (const s of ['L', 'R']) { const S = W('arm' + s), E = W('fore' + s), Hd = W('hand' + s), rings = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, y = lerp(S[1] + 0.03, Hd[1] + 0.01, t), at = (S[1] - y) / (S[1] - Hd[1]), x = lerp(S[0], Hd[0], at), z = lerp(S[2], Hd[2], at), e = upperL / (upperL + foreL);
      const r = (at < e ? lerp(0.064, 0.05, at / e) + 0.008 * Math.sin(Math.min(1, at / e) * Math.PI) : lerp(0.05, 0.036, (at - e) / (1 - e)) + 0.006 * Math.sin(Math.min(1, (at - e) / (1 - e) * 2) * Math.PI)) * lm, wb = at < e - 0.06 ? [[B['arm' + s], 1]] : at > e + 0.06 ? [[B['fore' + s], 1]] : [[B['arm' + s], 1 - sm((at - e + 0.06) / 0.12)], [B['fore' + s], sm((at - e + 0.06) / 0.12)]];
      rings.push({ c: [x, y, z], rx: r, rz: r * 0.95, w: at < 0.06 ? [[B['sh' + s], 0.4], [B['arm' + s], 0.6]] : wb }); }
    b.sweep(rings, 12, M.under, { capTop: true });
    { const r2 = []; for (let i = 0; i <= 6; i++) { const t = i / 6, a2 = t * Math.PI; r2.push({ c: [S[0] + (s === 'L' ? 0.01 : -0.01), S[1] + 0.045 - t * 0.12, S[2]], rx: (0.025 + 0.055 * Math.sin(a2)) * lm, rz: (0.03 + 0.05 * Math.sin(a2)) * lm, w: [[B['sh' + s], 0.5], [B['arm' + s], 0.5]] }); } b.sweep(r2, 12, M.coat); }
    const hr = []; for (let i = 0; i <= 6; i++) { const t = i / 6, y = Hd[1] + 0.012 - t * 0.105 * k, f = Math.sin(Math.min(1, 0.15 + t) * Math.PI * 0.9); hr.push({ c: [Hd[0], y, Hd[2] + 0.012 + t * 0.012], rx: (0.022 + 0.012 * f) * lm, rz: (0.03 + 0.016 * f) * lm, w: [[B['hand' + s], 1]] }); }
    b.sweep(hr, 10, M.skin, { capBot: true }); }
  // the neck and the head: swept from under the chin to the crown, with the jaw, cheeks, brow and nose shaped into each ring
  { const Hc = W('head'), R0 = 0.098 * k, rings = [], N0 = W('neck');
    for (let i = 0; i <= 4; i++) { const t = i / 4; rings.push({ c: [0, lerp(N0[1] - 0.02, Hc[1] + 0.02, t), lerp(N0[2] - 0.01, Hc[2] - 0.01, t)], rx: 0.052 * k, rz: 0.055 * k, w: t < 0.5 ? [[B.neck, 1]] : [[B.neck, 1 - t], [B.head, t]] }); }
    b.sweep(rings, 12, M.skin);
    const hr = []; const yb = Hc[1] - 0.02, yt = Hc[1] + 0.215 * k;
    for (let i = 0; i <= 16; i++) { const t = i / 16, y = lerp(yb, yt, t), prof = Math.sin(Math.min(1, 0.18 + t * 0.95) * Math.PI * 0.5 + (t > 0.5 ? (t - 0.5) * 1.6 : 0)) * (t > 0.82 ? Math.cos((t - 0.82) / 0.18 * Math.PI / 2) * 0.6 + 0.4 : 1);
      const jaw = t < 0.3 ? 0.82 + t * 0.6 : 1, brow = t > 0.52 && t < 0.62 ? 1 : 0, nose = t > 0.3 && t < 0.56 ? Math.sin((t - 0.3) / 0.26 * Math.PI) : 0, chin = t < 0.2 ? Math.sin(t / 0.2 * Math.PI) : 0;
      hr.push({ c: [0, y, Hc[2] + 0.005], rx: R0 * prof * jaw * 0.86, rz: R0 * prof * 1.02, w: [[B.head, 1]],
        f: (a) => { const front = Math.max(0, Math.sin(a)), fr = Math.pow(front, 8); return 1 + fr * (nose * 0.32 * (L.nose || 1) + brow * 0.06 * (L.brow || 1) + chin * 0.08) + Math.pow(front, 2) * (t > 0.2 && t < 0.42 ? 0.04 : 0) - (Math.abs(Math.cos(a)) > 0.7 && t > 0.4 && t < 0.55 ? 0.03 : 0); } }); }
    b.sweep(hr, 22, M.skin, { capTop: true });
    // hair: a cap over the crown, down the back; cropped, thinning or tied back
    const hh = []; const h0 = L.hairStyle === 'thin' ? 0.62 : 0.5;
    for (let i = 0; i <= 10; i++) { const t = i / 10, tt = lerp(h0, 1, t), y = lerp(yb, yt, tt), prof = Math.sin(Math.min(1, 0.18 + tt * 0.95) * Math.PI * 0.5 + (tt > 0.5 ? (tt - 0.5) * 1.6 : 0)) * (tt > 0.82 ? Math.cos((tt - 0.82) / 0.18 * Math.PI / 2) * 0.6 + 0.4 : 1);
      hh.push({ c: [0, y + 0.004, Hc[2] - 0.006], rx: R0 * prof * 0.92 + 0.008, rz: R0 * prof * 1.04 + 0.01, w: [[B.head, 1]], f: (a) => { const front = Math.sin(a); return front > 0.55 && tt < 0.86 ? 0.82 : 1 + (L.hairStyle === 'thin' ? 0 : 0.03 * Math.sin(a * 7 + i)); } }); }
    b.sweep(hh, 22, M.hair, { capTop: true });
    if (L.hairStyle === 'tied') { const r = []; for (let i = 0; i <= 5; i++) { const t = i / 5; r.push({ c: [0, Hc[1] + 0.12 * k - t * 0.16, Hc[2] - 0.1 * k - t * 0.02], rx: 0.035 * (1 - t * 0.5), rz: 0.03 * (1 - t * 0.5), w: [[B.head, 1 - t * 0.6], [B.neck, t * 0.6]] }); } b.sweep(r, 8, M.hair, { capBot: true }); }
    // ears, eyes, brows and mouth, small parts bound to the head
    const part = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { geo.scale(sx, sy, sz); geo.translate(x, y, z); const p = geo.attributes.position, n = p.count, base = b.p.length / 3, start = b.ix.length; for (let i = 0; i < n; i++) { b.p.push(p.getX(i), p.getY(i), p.getZ(i)); b.n.push(0, 0, 1); b.uv.push(0, 0); b.si.push(B.head, 0, 0, 0); b.sw.push(1, 0, 0, 0); } const ix = geo.index.array; for (let i = 0; i < ix.length; i++) b.ix.push(base + ix[i]); b.groups.push([start, ix.length, b.matIx(m)]); };
    const ey = Hc[1] + 0.105 * k, ez = Hc[2] + R0 * 0.94;
    for (const x of [1, -1]) { part(new THREE.SphereGeometry(0.012, 8, 6), M.eye, x * 0.033 * k, ey, ez - 0.006); part(new THREE.BoxGeometry(0.036, 0.008, 0.012), M.brow, x * 0.035 * k, ey + 0.022, ez + 0.006);
      part(new THREE.SphereGeometry(0.022, 8, 6), M.skin, x * (R0 * 0.86 + 0.004), Hc[1] + 0.09 * k, Hc[2] - 0.005, 0.45, 1.25, 0.8); }
    part(new THREE.BoxGeometry(0.042, 0.007, 0.01), M.lip, 0, Hc[1] + 0.038 * k, ez - 0.004); }
  // the coat over the tunic: ring mail, scale or wool, from the shoulders to below the hips, flaring over the thighs
  { const C = L.coat, R = torsoRings(1.12).filter((r, i) => i >= 1 && i <= 12).map((r) => ({ ...r }));
    const skirt = []; const y0 = R[0].c[1]; for (let i = 1; i <= 5; i++) { const t = i / 5, y = y0 - t * (C.len - (neckY - y0) * 0) * 0.42; skirt.push({ c: [0, y, -0.015], rx: (hipW + 0.07 + t * 0.05) * 1.0, rz: 0.13 + t * 0.03, sq: 0.9, w: [[B.hips, 1 - t * 0.7], [B.thighL, t * 0.35], [B.thighR, t * 0.35]] }); }
    b.sweep([...skirt.reverse(), ...R], 20, M.coat, { v: 3 });
    // short sleeves of the coat over the upper arm
    for (const s of ['L', 'R']) { const S = W('arm' + s), E = W('fore' + s), r = []; for (let i = 0; i <= 4; i++) { const t = i / 4; r.push({ c: [lerp(S[0], E[0], t * 0.6), lerp(S[1] + 0.04, E[1], t * 0.6), lerp(S[2], E[2], t * 0.6)], rx: 0.068 * lm, rz: 0.066 * lm, w: [[B['arm' + s], t < 0.2 ? 0.7 : 1], [B['sh' + s], t < 0.2 ? 0.3 : 0]] }); } b.sweep(r, 12, M.coat); }
    // the belt
    const by = hipY + 0.07 * k, br = []; for (let i = 0; i <= 1; i++) br.push({ c: [0, by + i * 0.045, -0.014], rx: L.waist[0] * 1.17 + 0.012, rz: L.waist[1] * 1.17 + 0.012, sq: 0.85, w: [[B.hips, 0.6], [B.spine, 0.4]] }); b.sweep(br, 20, M.belt);
    if (L.apron) { const am = mat('wool' + L.apron, { map: wool(L.apron) }), ar = []; for (let i = 0; i <= 6; i++) { const t = i / 6; ar.push({ c: [0, by - t * 0.4, 0.02], rx: 0.17, rz: 0.15 + t * 0.03, w: [[B.hips, 1 - t * 0.5], [B.thighL, t * 0.25], [B.thighR, t * 0.25]], f: (a) => (Math.sin(a) > 0.15 ? 1.02 : 0.96) }); } b.sweep(ar, 16, am); } }
  // a scarf over the mouth (Merrick, the lore), a kerchief over the hair (Edda)
  if (L.scarf) { const Hc = W('head'), sm2 = mat('wool' + L.scarf, { map: wool(L.scarf) }), r = []; for (let i = 0; i <= 3; i++) { const t = i / 3; r.push({ c: [0, Hc[1] - 0.04 + t * 0.09, Hc[2] + 0.012], rx: 0.088 * k - t * 0.004, rz: 0.098 * k + (t > 0.3 ? 0.012 : 0), w: [[B.neck, 1 - t], [B.head, t]] }); } b.sweep(r, 18, sm2); }
  if (L.kerchief) { const Hc = W('head'), km = mat('wool' + L.kerchief, { map: wool(L.kerchief) }), r = []; for (let i = 0; i <= 5; i++) { const t = i / 5, yy = Hc[1] + (0.13 + t * 0.095) * k; r.push({ c: [0, yy, Hc[2] - 0.012], rx: (0.093 - t * t * 0.07) * k, rz: (0.104 - t * t * 0.075) * k, w: [[B.head, 1]], f: (a) => (Math.sin(a) > 0.8 && t < 0.4 ? 0.86 : 1) }); } b.sweep(r, 20, km, { capTop: true }); }
  const skin = b.mesh(skel); root.add(skin);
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
  else if (kind === 'dagger') { add(new THREE.CylinderGeometry(0.013, 0.014, 0.1, 8), mat('grip', { map: leather('#4a3526') }), 0, 0, 0); add(new THREE.BoxGeometry(0.08, 0.015, 0.02), IRON(), 0, 0.055, 0); const bl = new THREE.CylinderGeometry(0.002, 0.018, 0.26, 4); bl.scale(1, 1, 0.25); add(bl, IRON(), 0, 0.19, 0); }
  else if (kind === 'axe') { add(new THREE.CylinderGeometry(0.016, 0.018, 0.5, 8), wood(), 0, 0.15, 0); add(new THREE.BoxGeometry(0.02, 0.1, 0.14), DIRON(), 0, 0.36, 0.06); }
  else if (kind === 'crossbow') { add(new THREE.BoxGeometry(0.05, 0.62, 0.06), wood(), 0, 0.15, 0); add(new THREE.BoxGeometry(0.64, 0.03, 0.04), wood('#4a3526'), 0, 0.42, 0); add(new THREE.CylinderGeometry(0.003, 0.003, 0.6, 4), mat('string', { color: 0xc8c0a8 }), 0, 0.37, 0, 0, Math.PI / 2); }
  else if (kind === 'bow') { const arc = new THREE.TorusGeometry(0.7, 0.014, 6, 20, Math.PI * 0.7); const o = add(arc, wood('#7a5a3a'), -0.55, 0, 0); o.rotation.z = -Math.PI * 0.35; }
  else if (kind === 'sling') { add(new THREE.CylinderGeometry(0.004, 0.004, 0.5, 4), mat('lea' + '#5c4331', { map: leather('#5c4331') }), 0, -0.25, 0); }
  else if (kind === 'shield') { const d = new THREE.CylinderGeometry(0.31, 0.31, 0.03, 24); add(d, wood('#5e4430'), 0, 0, 0, Math.PI / 2); add(new THREE.TorusGeometry(0.31, 0.011, 6, 28), DIRON(), 0, 0, 0.0); add(new THREE.SphereGeometry(0.065, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), DIRON(), 0, 0, 0.012, Math.PI / 2); }
  return g; }
export function weaponKind(srd) { const s = (srd || '').toLowerCase(); if (!s) return null; if (s === 'shield') return 'shield'; if (/crossbow/.test(s)) return 'crossbow'; if (/bow/.test(s)) return 'bow'; if (/sling/.test(s)) return 'sling'; if (/glaive|halberd|pike|lance/.test(s)) return 'glaive'; if (/maul|warhammer|greatclub|club|mace|morningstar|flail/.test(s)) return /maul|greatclub/.test(s) ? 'maul' : 'axe'; if (/axe|pick|sickle/.test(s)) return 'axe'; if (/spear|javelin|trident|quarterstaff/.test(s)) return 'spear'; if (/dagger|dart/.test(s)) return 'dagger'; return 'sword'; }
// put things in the hands: right (main), left (shield or off-hand), back (a weapon carried ready, or the shield slung)
export function arm(body, kit) { for (const k of ['right', 'left', 'back']) { if (body.kit[k]) { body.kit[k].parent && body.kit[k].parent.remove(body.kit[k]); body.kit[k] = null; } }
  const hang = (where, kind) => { if (!kind) return; const m = weaponMesh(kind); body.kit[where] = m; m.userData.kind = kind;
    if (where === 'right') { body.bones.handR.add(m); m.position.set(0, -0.08, 0.035); m.rotation.set(Math.PI / 2, 0, 0); }
    else if (where === 'left') { body.bones[kind === 'shield' ? 'foreL' : 'handL'].add(m); if (kind === 'shield') { m.position.set(0.075, -0.15, 0.02); m.rotation.set(0, Math.PI / 2, 0); } else { m.position.set(0, -0.08, 0.035); m.rotation.set(Math.PI / 2, 0, 0); } }
    else { body.bones.chest.add(m); if (kind === 'shield') { m.position.set(0, 0.02, -0.17); m.rotation.set(0, Math.PI, 0); } else { m.position.set(0.06, 0.1, -0.16); m.rotation.set(0, 0, 0.62); } } };
  hang('right', kit.right); hang('left', kit.left); hang('back', kit.back); body.twoHands = ['glaive', 'maul', 'crossbow', 'bow'].includes(kit.right) || (kit.right === 'stake' && !kit.left); }

// ---- the moves. Each is a set of joint angles (radians); "between" blends a list of them over k in [0, 1].
const Z = { aim: 0, spX: 0, spY: 0, chX: 0, chY: 0, hdX: 0, hdY: 0, shLX: 0, shLZ: 0.08, elL: 0.12, shRX: 0, shRZ: -0.08, elR: 0.12, wrR: 0, wrL: 0, hiLX: 0, knL: 0, ftL: 0, hiRX: 0, knR: 0, ftR: 0, drop: 0, tilt: 0, pitch: 0, roll: 0 };
const mix = (a, b, t) => { const o = {}; for (const q in Z) o[q] = lerp(a[q] ?? Z[q], b[q] ?? Z[q], t); return o; };
function between(keys, k) { const n = keys.length - 1, x = clamp(k, 0, 0.9999) * n, i = Math.floor(x); return mix(keys[i], keys[Math.min(n, i + 1)], sm(x - i)); }
function stance(body, ready) { const w = body.kit.right && body.kit.right.userData.kind, two = body.twoHands, pole = w === 'glaive' || w === 'stake' || w === 'spear', shield = body.kit.left && body.kit.left.userData.kind === 'shield';
  if (!ready) return { ...Z, shRX: pole ? -0.15 : two ? -0.35 : -0.08, elR: pole ? 0.6 : two ? 1.0 : 0.3, aim: pole ? 1.55 : w === 'maul' ? 1.2 : two ? 0.2 : -0.75, shLX: shield ? -0.2 : -0.05, elL: shield ? 1.15 : 0.25, shLZ: shield ? 0.05 : 0.1 };
  return { ...Z, spX: 0.1, hiLX: -0.3, knL: 0.32, hiRX: 0.2, knR: 0.28, drop: 0.035, chY: two ? -0.25 : -0.1,
    shRX: pole ? -0.3 : two ? -0.45 : -0.3, elR: pole ? 1.0 : two ? 1.1 : 1.3, aim: pole ? 0.55 : w === 'maul' ? 1.0 : two ? 0.05 : 0.9, shLX: shield ? -0.55 : -0.3, elL: shield ? 1.55 : 1.2, shLZ: shield ? 0.25 : 0.15 }; }
function walk(body, ph, ready, run) { const a = ph * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), A = run ? 0.75 : 0.5, base = stance(body, ready), two = body.twoHands;
  const kn = (x) => 0.1 + 1.0 * Math.pow(Math.max(0, Math.cos(x)), 1.4) * (Math.sin(x) < 0.3 ? 1 : 0.5);
  return { ...base, hiLX: -A * s, knL: kn(a) * (run ? 1.3 : 1), ftL: Math.max(0, s) * 0.3, hiRX: A * s, knR: kn(a + Math.PI) * (run ? 1.3 : 1), ftR: Math.max(0, -s) * 0.3, drop: (1 - Math.abs(c)) * 0.025 + (run ? 0.04 : 0), spX: (run ? 0.22 : 0.06), chY: s * 0.08, roll: s * 0.02,
    shRX: base.shRX + (two ? 0 : A * s * 0.6), shLX: base.shLX - (two ? 0 : A * s * 0.6) }; }
// the blow, by the weapon's kind: wind-up to 0.4, the strike to 0.6, the stop to 0.65, the recoil home
function attackKeys(body) { const w = body.kit.right && body.kit.right.userData.kind, r = stance(body, true);
  if (w === 'maul') return [r, { ...r, spX: -0.25, chY: 0.35, shRX: -2.5, elR: 0.9, aim: 3.0, hiLX: -0.1, knL: 0.15 }, { ...r, spX: -0.35, chY: 0.45, shRX: -2.8, elR: 0.8, aim: 3.5 }, { ...r, spX: 0.6, chY: -0.25, shRX: -0.9, elR: 0.15, aim: -0.7, hiLX: -0.75, knL: 0.8, hiRX: 0.45, knR: 0.35, drop: 0.12 }, { ...r, spX: 0.65, chY: -0.3, shRX: -0.75, elR: 0.1, aim: -0.85, hiLX: -0.8, knL: 0.85, hiRX: 0.5, knR: 0.4, drop: 0.14 }, r];
  if (w === 'glaive' || w === 'stake' || w === 'spear') return [r, { ...r, spX: -0.12, chY: 0.4, shRX: -0.1, elR: 1.5, aim: 0.45, hiRX: 0.3 }, { ...r, spX: -0.15, chY: 0.45, shRX: 0.0, elR: 1.6, aim: 0.4 }, { ...r, spX: 0.35, chY: -0.25, shRX: -1.3, elR: 0.25, aim: 0.05, hiLX: -0.7, knL: 0.65, hiRX: 0.35, drop: 0.08 }, { ...r, spX: 0.38, chY: -0.28, shRX: -1.4, elR: 0.15, aim: 0.0, hiLX: -0.72, knL: 0.7, hiRX: 0.38, drop: 0.09 }, r];
  if (w === 'crossbow' || w === 'bow') return [r, { ...r, shRX: -1.2, elR: 0.5, aim: 0.0, hdX: 0.1 }, { ...r, shRX: -1.25, elR: 0.45, aim: 0.0, hdX: 0.12 }, { ...r, shRX: -1.1, elR: 0.55, aim: 0.06, spX: -0.08 }, { ...r, shRX: -1.05, elR: 0.6, aim: 0.03 }, r];
  return [r, { ...r, spX: -0.08, chY: 0.45, shRX: -2.0, elR: 1.5, aim: 2.6, hiRX: 0.25 }, { ...r, spX: -0.1, chY: 0.5, shRX: -2.2, elR: 1.6, aim: 2.8 }, { ...r, spX: 0.32, chY: -0.35, shRX: -1.25, elR: 0.12, aim: -0.15, hiLX: -0.65, knL: 0.6, hiRX: 0.38, drop: 0.07 }, { ...r, spX: 0.35, chY: -0.38, shRX: -1.05, elR: 0.1, aim: -0.35, hiLX: -0.66, knL: 0.62, hiRX: 0.4, drop: 0.075 }, r]; }
function hurtKeys(body) { const r = stance(body, true); return [r, { ...r, spX: -0.45, chX: -0.2, hdX: -0.5, hiLX: 0.2, knL: 0.3, hiRX: 0.4, knR: 0.45, shRX: r.shRX + 0.6, shLX: r.shLX + 0.7, drop: 0.03 }, { ...r, spX: 0.35, hdX: 0.25, knL: 0.7, knR: 0.6, drop: 0.12 }, { ...r, spX: 0.15, drop: 0.05 }, r]; }
function fallKeys(body) { const r = stance(body, false); return [r, { ...r, spX: -0.4, hdX: -0.5, knL: 0.3 }, { ...r, spX: 0.2, hdX: 0.4, hiLX: -1.4, knL: 2.2, hiRX: -1.3, knR: 2.3, drop: 0.48, shRX: 0.2, shLX: 0.2 }, { ...r, spX: 0.4, hdX: 0.5, hiLX: -1.4, knL: 2.3, hiRX: -1.35, knR: 2.3, drop: 0.5 }, { ...r, pitch: 1.35, spX: 0.1, hiLX: -0.3, knL: 0.5, hiRX: -0.2, knR: 0.4, drop: 0.78, shRX: -2.6, shLX: -2.4, hdY: 0.6 }, { ...r, pitch: 1.5, hiLX: -0.1, knL: 0.3, hiRX: -0.05, knR: 0.2, drop: 0.82, shRX: -2.8, shLX: -2.6, hdY: 0.9, elR: 0.3, elL: 0.4 }]; }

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
  let p; if (name === 'walk' || name === 'run') p = walk(body, k, o.ready, name === 'run'); else if (name === 'attack') p = between(attackKeys(body), k); else if (name === 'hurt') p = between(hurtKeys(body), k); else if (name === 'fall') p = between(fallKeys(body), k);
  else { p = stance(body, name === 'ready'); const br = Math.sin(t * 1.7) * 0.5 + 0.5; p.chX = -br * 0.025; p.shLX -= br * 0.03; p.shRX -= br * 0.03; p.hdX = Math.sin(t * 0.37) * 0.04; p.hdY = Math.sin(t * 0.23) * 0.12; }
  setRot(body, 'hips', p.pitch * 0 + 0, 0, p.roll); setRot(body, 'spine', p.spX * 0.45, p.chY * 0.4, 0); setRot(body, 'chest', p.spX * 0.55 + p.chX, p.chY * 0.6, 0); setRot(body, 'neck', -p.spX * 0.35, 0, 0); setRot(body, 'head', p.hdX - p.spX * 0.25, p.hdY - p.chY * 0.6, 0);
  setRot(body, 'armL', p.shLX, 0, p.shLZ); setRot(body, 'foreL', -p.elL, 0, 0); setRot(body, 'handL', p.wrL, 0, 0);
  const wrR = -p.aim - p.shRX + p.elR - (p.spX || 0); setRot(body, 'armR', p.shRX, 0, p.shRZ); setRot(body, 'foreR', -p.elR, 0, 0); setRot(body, 'handR', wrR, 0, 0);
  setRot(body, 'thighL', p.hiLX, 0, 0.02); setRot(body, 'shinL', p.knL, 0, 0); setRot(body, 'footL', -p.knL * 0.3 + p.hiLX * 0.2 + p.ftL, 0, 0);
  setRot(body, 'thighR', p.hiRX, 0, -0.02); setRot(body, 'shinR', p.knR, 0, 0); setRot(body, 'footR', -p.knR * 0.3 + p.hiRX * 0.2 + p.ftR, 0, 0);
  body.bones.hips.position.y = body.hipY - p.drop * body.height * 0.75; body.group.rotation.x = 0;
  if (p.pitch) { body.bones.hips.quaternion.multiply(q.setFromEuler(e.set(p.pitch, 0, 0))); body.bones.hips.position.z = Math.sin(p.pitch) * body.hipY * 0.6; } else body.bones.hips.position.z = 0;
  leftOnHaft(body);
  // the cloak swings behind with how fast the body goes, and settles
  if (body.cloak) { const cb = body.cloak.userData.bones, target = clamp((o.speed || 0) * 0.16, 0, 0.7) + Math.sin(t * 1.3) * 0.03; body.swayV += (target - body.sway) * 0.12 - body.swayV * 0.18; body.sway += body.swayV; cb[0].rotation.x = -body.sway * 0.7 - 0.05; cb[1].rotation.x = -body.sway * 0.25 + 0.06; cb[2].rotation.x = -body.sway * 0.15 + 0.04; }
}
