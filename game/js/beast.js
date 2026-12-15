// Beasts in three dimensions (O48). A four-footed body built in the browser like the people's (body.js): a skeleton, a skin swept
// along it and bound to it, a coat painted here, and moves posed from the drawn figures' phases. The Greymaw first, from the bestiary
// alone (lore/bestiary.md): wild dogs of hound stock gone rangy, 0.60 to 0.80 m at the shoulder, coats matted grey by the ash, many
// with an old collar grown into the neck; testers stalk head-low with the hackles up. The yellow one with one white foot (the novel,
// chapters 10 and 30; O40) is the same body in dun yellow with the near forefoot white. New: every proportion, colour and move.
import * as THREE from '../vendor/three.module.js';

const TEX = new Map();
function canvasTex(key, w, h, draw, rep = [1, 1]) { if (TEX.has(key)) return TEX.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; TEX.set(key, t); return t; }
let sd = 1; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// a matted coat: short strokes laid one way, clumped, ash pale on the tips
function coat(hex) { return canvasTex('coat' + hex, 128, 128, (g, w, h) => { sd = 5; g.fillStyle = shade(hex, 0.8); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) { const x = rnd() * w, y = rnd() * h, l = 3 + rnd() * 6, k = 0.55 + rnd() * 0.7; g.strokeStyle = shade(hex, k); g.lineWidth = 1 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 2, y + l); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = shade(hex, 0.45); g.globalAlpha = 0.4; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 5, 1 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }, [3, 2]); }
function hide(hex) { return canvasTex('hide' + hex, 128, 128, (g, w, h) => { sd = 17; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rnd() < 0.5 ? shade(hex, 0.86) : shade(hex, 1.07); g.beginPath(); g.ellipse(x, y, 3 + rnd() * 10, 2 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = shade(hex, 0.7); g.lineWidth = 0.8; for (let i = 0; i < 40; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += 4 + rnd() * 8; y += (rnd() - 0.5) * 3; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = shade(hex, 0.8 + rnd() * 0.3); g.fillRect(rnd() * w, rnd() * h, 1, 1); } }, [2, 2]); }
const MAT = new Map(); function mat(key, o) { if (!MAT.has(key)) MAT.set(key, new THREE.MeshStandardMaterial({ roughness: 0.95, ...o })); return MAT.get(key); }

class Build { constructor() { this.p = []; this.uv = []; this.si = []; this.sw = []; this.ix = []; this.groups = []; this.mats = []; }
  matIx(m) { let i = this.mats.indexOf(m); if (i < 0) { this.mats.push(m); i = this.mats.length - 1; } return i; }
  // rings along any line: each ring { c, rx, ry (the cross-section's two radii, across and up), d (the line's direction), w, f }
  sweep(rings, seg, m, o = {}) { const base = this.p.length / 3, start = this.ix.length;
    rings.forEach((R, i) => { const d = new THREE.Vector3(...R.d).normalize(), up = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), side = new THREE.Vector3().crossVectors(d, up).normalize(), u2 = new THREE.Vector3().crossVectors(side, d).normalize();
      for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, f = R.f ? R.f(a, i) : 1, x = Math.cos(a) * R.rx * f, y = Math.sin(a) * R.ry * f; this.p.push(R.c[0] + side.x * x + u2.x * y, R.c[1] + side.y * x + u2.y * y, R.c[2] + side.z * x + u2.z * y); this.uv.push(j / seg * (o.u || 1), i / (rings.length - 1) * (o.v || 1));
        const w = R.w.slice(0, 4); while (w.length < 4) w.push([0, 0]); const tot = w.reduce((s, q) => s + q[1], 0) || 1; for (const q of w) { this.si.push(q[0]); this.sw.push(q[1] / tot); } } });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, b = a + seg + 1; this.ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const cap = (ri, end) => { const R = rings[ri], c = this.p.length / 3; this.p.push(...R.c); this.uv.push(0.5, 0.5); const w = R.w.slice(0, 4); while (w.length < 4) w.push([0, 0]); const tot = w.reduce((s, q) => s + q[1], 0) || 1; for (const q of w) { this.si.push(q[0]); this.sw.push(q[1] / tot); } const r0 = base + ri * (seg + 1); for (let j = 0; j < seg; j++) end ? this.ix.push(c, r0 + j, r0 + j + 1) : this.ix.push(c, r0 + j + 1, r0 + j); };
    if (o.capA) cap(0, false); if (o.capB) cap(rings.length - 1, true); this.groups.push([start, this.ix.length - start, this.matIx(m)]); }
  mesh(skel) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.ix); for (const [s, c, m] of this.groups) g.addGroup(s, c, m); g.computeVertexNormals(); const M = new THREE.SkinnedMesh(g, this.mats); M.frustumCulled = false; M.bind(skel); return M; } }
const lerp = (a, b, t) => a + (b - a) * t, sm = (t) => t * t * (3 - 2 * t), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const BEASTS = {
  greymaw: { sh: 0.7, len: 0.95, coat: '#66645e', belly: '#7f7b73', collar: true },
  'greymaw-yellow': { sh: 0.68, len: 0.93, coat: '#97824e', belly: '#ad9965', whiteFoot: 'FL' },
  // the Roofed Mile animal, the gallery-crawler (lore/bestiary.md, witnessed once): about 2.0 to 2.4 m long and 0.9 to 1.1 m at
  // the shoulder, pale and nearly hairless, forelegs too heavy for the rest of it and thick through the joints, the hindquarters
  // crouched low, a head that turns without the body, clicking claws, a wet nose. No tail, ears or eye colour are witnessed: none drawn
  // beyond what a head needs (small ears flat to the skull, dark eyes), all new and the owner's to rule.
  crawler: { sh: 1.0, len: 1.55, coat: '#c4b8a6', belly: '#b3a794', hide: true, girth: 1.35, foreK: 1.7, hindH: 0.62, muzzle: 0.62, skull: 1.3, ears: 'flat', tail: false, claws: true, eyes: '#16120e', jointK: 1.25 }
};
export const hasBeast = (k) => !!BEASTS[k];
// the bones: the figure faces +z. Legs: F(ront)/H(ind), L/R
const BN = ['hips', 'back', 'chest', 'neck', 'head', 'jaw', 'tail1', 'tail2', 'tail3', 'uFL', 'lFL', 'pFL', 'uFR', 'lFR', 'pFR', 'uHL', 'lHL', 'pHL', 'uHR', 'lHR', 'pHR'];
const I = Object.fromEntries(BN.map((n, i) => [n, i]));
export function makeBeast(kind) { const S = BEASTS[kind], H = S.sh, L = S.len, bones = BN.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), P = (n, x, y, z) => bones[I[n]].position.set(x, y, z);
  const hipY = H * 0.97 * (S.hindH || 1), chestY = H * 1.0, legF = H * 0.95, legH = H * 0.93 * (S.hindH || 1), G = S.girth || 1, FK = S.foreK || 1, MZ = S.muzzle || 1, SK = S.skull || 1, KK = H / 0.7;
  P('hips', 0, hipY, -L * 0.42); P('back', 0, 0.02 + (chestY - hipY) * 0.5, L * 0.42); P('chest', 0, (chestY - hipY) * 0.5, L * 0.42); P('neck', 0, 0.06, L * 0.12); P('head', 0, 0.16, 0.12); P('jaw', 0, -0.03, 0.02);
  P('tail1', 0, 0.02, -0.06); P('tail2', 0, 0, -0.14); P('tail3', 0, 0, -0.14);
  for (const [s, x] of [['L', 1], ['R', -1]]) { P('uF' + s, x * 0.085, -0.05, 0.03); P('lF' + s, 0, -legF * 0.47, -0.02); P('pF' + s, 0, -legF * 0.44, 0.03);
    P('uH' + s, x * 0.08, -0.02, 0); P('lH' + s, 0, -legH * 0.45, 0.07); P('pH' + s, 0, -legH * 0.42, -0.1); }
  const par = { back: 'hips', chest: 'back', neck: 'chest', head: 'neck', jaw: 'head', tail1: 'hips', tail2: 'tail1', tail3: 'tail2', uFL: 'chest', lFL: 'uFL', pFL: 'lFL', uFR: 'chest', lFR: 'uFR', pFR: 'lFR', uHL: 'hips', lHL: 'uHL', pHL: 'lHL', uHR: 'hips', lHR: 'uHR', pHR: 'lHR' };
  for (const [c, p] of Object.entries(par)) bones[I[p]].add(bones[I[c]]); const root = new THREE.Group(); root.add(bones[0]); root.updateMatrixWorld(true);
  const W = (n) => bones[I[n]].getWorldPosition(new THREE.Vector3()), skel = new THREE.Skeleton(bones), b = new Build();
  const fur = S.hide ? mat('hide' + S.coat, { map: hide(S.coat), roughness: 0.6 }) : mat('coat' + S.coat, { map: coat(S.coat) }), belly = S.hide ? mat('hide' + S.belly, { map: hide(S.belly), roughness: 0.6 }) : mat('coat' + S.belly, { map: coat(S.belly) }), dark = mat('nose', { color: 0x1d1b19, roughness: 0.4 }), eye = S.eyes ? mat('beye' + S.eyes, { color: new THREE.Color(S.eyes), roughness: 0.15 }) : mat('beye', { color: 0xc8a24a, roughness: 0.2, emissive: 0x2a1c05 }), tooth = mat('tooth', { color: 0xd9d3bf, roughness: 0.5 }), white = mat('coat#d8d4ca', { map: coat('#d8d4ca') });
  // the body: from the rump to the shoulders, deep in the chest and tucked up at the belly (a hound's line), weighted hips, back, chest
  { const A = W('hips'), C = W('chest'), rings = []; for (let i = 0; i <= 14; i++) { const t = i / 14, z = lerp(A.z - 0.14, C.z + 0.12, t), y = lerp(A.y + 0.01, C.y + 0.02, t), deep = t < 0.4 ? lerp(0.11, 0.1, t / 0.4) : lerp(0.1, 0.17, sm((t - 0.4) / 0.6)), wide = t < 0.35 ? 0.09 : lerp(0.09, 0.11, (t - 0.35) / 0.65);
      const w = t < 0.35 ? [[I.hips, 1]] : t < 0.6 ? [[I.hips, 1 - sm((t - 0.35) / 0.25)], [I.back, sm((t - 0.35) / 0.25)]] : t < 0.8 ? [[I.back, 1 - sm((t - 0.6) / 0.2)], [I.chest, sm((t - 0.6) / 0.2)]] : [[I.chest, 1]];
      rings.push({ c: [0, y - deep * 0.35 + (t > 0.85 ? (t - 0.85) * 0.2 : 0), z], rx: wide * 1.35 * (H / 0.7) * G * (S.foreK && t > 0.7 ? 1.12 : 1), ry: deep * 1.3 * (H / 0.7) * G, d: [0, 0, 1], w, f: (a) => 1 + (Math.sin(a) > 0.6 && t > 0.6 ? 0.08 * (S.collar ? 1 : 0.6) : 0) }); }
    b.sweep(rings, S.hide ? 26 : 16, fur, { capA: true, v: 2 }); }
  // the neck and head: the neck up and forward from the chest, the skull, the long muzzle, the ears (one torn), the jaw
  { const C = W('chest'), N = W('neck'), Hd = W('head'), rings = []; for (let i = 0; i <= 6; i++) { const t = i / 6; rings.push({ c: [0, lerp(N.y - 0.02, Hd.y, t), lerp(N.z - 0.04, Hd.z, t)], rx: lerp(0.105, 0.075, t) * (H / 0.7) * G, ry: lerp(0.12, 0.08, t) * (H / 0.7) * G, d: [0, 0.6, 0.8], w: t < 0.5 ? [[I.neck, 1]] : [[I.neck, 1 - t], [I.head, t]] }); }
    b.sweep(rings, 12, fur);
    const hr = []; for (let i = 0; i <= 10; i++) { const t = i / 10, z = Hd.z - 0.06 * SK + t * (0.06 * SK + 0.2 * MZ), r = (t < 0.35 ? lerp(0.06, 0.07, t / 0.35) * SK : lerp(0.07 * SK, 0.022 * (S.muzzle ? 1.6 : 1), sm((t - 0.35) / 0.65))); hr.push({ c: [0, Hd.y + (t < 0.35 ? 0.01 : 0.01 - (t - 0.35) * 0.06), z], rx: r * 1.15 * (H / 0.7), ry: r * 1.0 * (H / 0.7), d: [0, -0.15, 1], w: [[I.head, 1]] }); }
    b.sweep(hr, 12, fur, { capA: true, capB: true });
    const nose = new THREE.SphereGeometry(0.02 * (H / 0.7), 8, 6), eyeG = new THREE.SphereGeometry(0.011 * (H / 0.7), 8, 6), earG = new THREE.ConeGeometry(0.03 * (H / 0.7), 0.075 * (H / 0.7), 4), torn = new THREE.ConeGeometry(0.03 * (H / 0.7), 0.045 * (H / 0.7), 4);
    const put = (g, m, x, y, z, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); const p = g.attributes.position, base = b.p.length / 3, start = b.ix.length; for (let i = 0; i < p.count; i++) { b.p.push(p.getX(i), p.getY(i), p.getZ(i)); b.uv.push(0, 0); b.si.push(I.head, 0, 0, 0); b.sw.push(1, 0, 0, 0); } const ix = g.index.array; for (const v of ix) b.ix.push(base + v); b.groups.push([start, ix.length, b.matIx(m)]); };
    const k = H / 0.7; put(nose, S.hide ? mat('wetnose', { color: 0x2a2220, roughness: 0.08, metalness: 0.1 }) : dark, 0, Hd.y - 0.003, Hd.z + 0.2 * k * MZ); for (const x of [1, -1]) put(eyeG.clone(), eye, x * 0.035 * k * SK, Hd.y + 0.03 * k * SK, Hd.z + 0.045 * k * (S.muzzle ? 0.7 : 1));
    if (S.ears === 'flat') { for (const x of [1, -1]) { const g = new THREE.SphereGeometry(0.03 * k, 8, 6); g.scale(0.35, 0.8, 1.2); put(g, fur, x * 0.07 * k * SK, Hd.y + 0.04 * k, Hd.z - 0.05 * k, 0, x * 0.4); } } else { put(earG, fur, 0.04 * k, Hd.y + 0.075 * k, Hd.z - 0.04 * k, -0.6, -0.35); put(torn, fur, -0.045 * k, Hd.y + 0.055 * k, Hd.z - 0.045 * k, -1.2, 0.9); }      // one ear up, one torn and folded
    // the jaw, a long thin lower muzzle hinged under the skull, with teeth showing when it opens
    const J = W('jaw'), jr = []; for (let i = 0; i <= 5; i++) { const t = i / 5; jr.push({ c: [0, J.y - 0.03 * k - t * 0.01, J.z + t * 0.18 * k * MZ], rx: lerp(0.045, 0.016, t) * k * (S.muzzle ? 1.5 : 1), ry: lerp(0.022, 0.01, t) * k * (S.muzzle ? 1.4 : 1), d: [0, 0, 1], w: [[I.jaw, 1]] }); } b.sweep(jr, 10, belly, { capB: true });
    const tg = new THREE.ConeGeometry(0.006 * k, 0.025 * k, 4), base = b.p.length / 3; for (const x of [1, -1]) for (const z of [0.12, 0.08]) { const g = tg.clone(); g.rotateX(Math.PI); g.translate(x * 0.018 * k, J.y - 0.012 * k, J.z + z * k); const p = g.attributes.position, b0 = b.p.length / 3, st = b.ix.length; for (let i = 0; i < p.count; i++) { b.p.push(p.getX(i), p.getY(i), p.getZ(i)); b.uv.push(0, 0); b.si.push(I.head, 0, 0, 0); b.sw.push(1, 0, 0, 0); } for (const v of g.index.array) b.ix.push(b0 + v); b.groups.push([st, g.index.array.length, b.matIx(tooth)]); } }
  // the legs: long and lean, the foreleg straight, the hind with its hock; paws
  for (const fr of ['F', 'H']) for (const s of ['L', 'R']) { const U = W('u' + fr + s), Lw = W('l' + fr + s), Pw = W('p' + fr + s), rings = [], pts = [U, Lw, Pw], wb = [I['u' + fr + s], I['l' + fr + s], I['p' + fr + s]], white1 = S.whiteFoot === fr + s;
    for (let i = 0; i <= 12; i++) { const t = i / 12, seg = t < 0.5 ? 0 : 1, tt = seg ? (t - 0.5) / 0.5 : t / 0.5, A = pts[seg], Bp = pts[seg + 1], c = A.clone().lerp(Bp, tt), r = (fr === 'F' ? (seg ? lerp(0.042, 0.03, tt) * FK * 1.08 : lerp(0.085, 0.048, tt) * (1 + (FK - 1) * 0.45)) : (seg ? lerp(0.045, 0.028, tt) : lerp(0.11, 0.05, tt)) * (1 + (G - 1) * 0.35)) * (H / 0.7) * (S.jointK && (Math.abs(t - 0.5) < 0.08 || t > 0.92) ? S.jointK : 1);
      const w = tt < 0.15 && seg ? [[wb[0], 0.5], [wb[1], 0.5]] : [[wb[seg], 1]]; rings.push({ c: c.toArray(), rx: r, ry: r * (seg ? 1 : 1.3), d: Bp.clone().sub(A).toArray(), w }); }
    b.sweep(rings, S.hide ? 14 : 10, fur, { capA: true });
    const pr = []; for (let i = 0; i <= 4; i++) { const t = i / 4; pr.push({ c: [Pw.x, Pw.y - 0.005 + Math.sin(t * Math.PI) * 0.012, Pw.z - 0.01 + t * 0.06 * (H / 0.7)], rx: 0.04 * (H / 0.7) * Math.sin(0.3 + t * 2.6) * (fr === 'F' ? FK * 0.85 : 1), ry: 0.022 * (H / 0.7) * (fr === 'F' ? FK * 0.8 : 1), d: [0, 0, 1], w: [[wb[2], 1]] }); } b.sweep(pr, 8, white1 ? white : fur, { capA: true, capB: true });
    if (S.claws) { const cl = new THREE.ConeGeometry(0.011 * KK * (fr === 'F' ? 1.3 : 1), 0.06 * KK * (fr === 'F' ? 1.3 : 0.8), 4); cl.rotateX(Math.PI / 2 + 0.5); for (let c = -1; c <= 1; c++) { const g = cl.clone(); g.translate(Pw.x + c * 0.022 * KK * (fr === 'F' ? FK * 0.8 : 1), Pw.y - 0.012, Pw.z + 0.07 * KK * (fr === 'F' ? 1.1 : 0.9)); const pp = g.attributes.position, b0 = b.p.length / 3, st = b.ix.length; for (let i = 0; i < pp.count; i++) { b.p.push(pp.getX(i), pp.getY(i), pp.getZ(i)); b.uv.push(0, 0); b.si.push(wb[2], 0, 0, 0); b.sw.push(1, 0, 0, 0); } for (const v of g.index.array) b.ix.push(b0 + v); b.groups.push([st, g.index.array.length, b.matIx(mat('claw', { color: 0x3a3430, roughness: 0.3 }))]); } } }
  // the tail: low, rough
  if (S.tail !== false) { const T1 = W('tail1'), T2 = W('tail2'), T3 = W('tail3'), rings = []; for (let i = 0; i <= 8; i++) { const t = i / 8, A = t < 0.5 ? T1 : T2, B2 = t < 0.5 ? T2 : T3, tt = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5, c = A.clone().lerp(B2, tt); rings.push({ c: c.toArray(), rx: lerp(0.045, 0.02, t) * (H / 0.7), ry: lerp(0.05, 0.024, t) * (H / 0.7), d: B2.clone().sub(A).toArray(), w: [[t < 0.5 ? I.tail1 : t < 0.9 ? I.tail2 : I.tail3, 1]] }); } b.sweep(rings, 8, fur, { capB: true }); }
  // the collar grown into the neck (the bestiary: many have one)
  const M = b.mesh(skel); root.add(M); if (S.collar) { const N = W('neck'), cg = new THREE.TorusGeometry(0.078 * (H / 0.7), 0.012, 6, 16); const cm = new THREE.Mesh(cg, mat('collar', { color: 0x3b2d23, roughness: 0.6 })); cm.position.set(0, -0.0, -0.02); cm.rotation.x = 0.9; bones[I.neck].add(cm); }
  return { group: root, bones: Object.fromEntries(BN.map((n, i) => [n, bones[i]])), rest: bones.map((q) => q.quaternion.clone()), hipY, hipZ: -L * 0.42, kind, H };
}
// the moves: walk (a trot when fast), stalk (head low, hackles up), lunge and bite, hurt, fall
const q = new THREE.Quaternion(), e = new THREE.Euler();
function R(body, n, x, y = 0, z = 0) { const i = BN.indexOf(n); q.setFromEuler(e.set(x, y, z, 'YXZ')); body.bones[n].quaternion.copy(body.rest[i]).multiply(q); }
export function poseBeast(body, name, k, t, o = {}) { const B = body.bones; let leg = { FL: [0, 0, 0], FR: [0, 0, 0], HL: [0, 0, 0], HR: [0, 0, 0] }, neck = 0.1, head = 0, jaw = 0.05, back = 0, tail = -0.4, drop = 0, pitch = 0, roll = 0, lunge = 0;
  if (name === 'walk' || name === 'run') { const a = k * Math.PI * 2, A = name === 'run' ? 0.55 : 0.38, s = (p) => Math.sin(a + p), kn = (p) => Math.max(0, Math.cos(a + p)) * (name === 'run' ? 0.9 : 0.6);
    leg = { FL: [A * s(0), kn(0) * 0.5 + 0.05, -kn(0) * 0.6], FR: [A * s(Math.PI), kn(Math.PI) * 0.5 + 0.05, -kn(Math.PI) * 0.6], HL: [A * s(Math.PI / 2), -kn(Math.PI / 2) * 0.9, kn(Math.PI / 2) * 0.6], HR: [A * s(Math.PI * 1.5), -kn(Math.PI * 1.5) * 0.9, kn(Math.PI * 1.5) * 0.6] };
    drop = Math.abs(Math.sin(a * 2)) * 0.015; neck = o.ready ? -0.25 : 0.05; tail = -0.6 + Math.sin(a * 2) * 0.1; back = Math.sin(a * 2) * 0.03; }
  else if (name === 'attack') { const w = k < 0.4 ? sm(k / 0.4) : k < 0.65 ? 1 : 1 - sm((k - 0.65) / 0.35), lg = k < 0.4 ? -0.6 * sm(k / 0.4) : k < 0.65 ? 1 : 1 - sm((k - 0.65) / 0.35);
    lunge = Math.max(0, lg) * 0.32; drop = (k < 0.4 ? 0.06 * sm(k / 0.4) : 0); neck = -0.35 + lg * 0.15; jaw = k > 0.35 && k < 0.7 ? 0.65 : 0.1; leg = { FL: [-0.3 * w, 0.2, -0.2], FR: [-0.25 * w, 0.2, -0.2], HL: [0.5 * w, -0.6 * w, 0.4 * w], HR: [0.45 * w, -0.6 * w, 0.4 * w] }; tail = -0.2; pitch = lg * 0.08; }
  else if (name === 'hurt') { const w = Math.sin(clamp(k, 0, 1) * Math.PI); neck = 0.4 * w; head = 0.3 * w; roll = 0.2 * w; drop = 0.04 * w; tail = -1.0; jaw = 0.4 * w; }
  else if (name === 'fall') { const w = sm(clamp(k * 1.4, 0, 1)); roll = 1.45 * w; drop = 0.42 * w * body.H / 0.7 * 0.8; neck = 0.2; leg = { FL: [-0.3 * w, 0.1, 0], FR: [-0.5 * w, 0.3, 0], HL: [0.3 * w, -0.2, 0], HR: [0.6 * w, -0.3, 0] }; tail = -0.2; jaw = 0.3; }
  if (body.kind === 'crawler') { if (name === 'walk' || name === 'run') { neck = -0.15; head = Math.sin(t * 0.9) * 0.6; drop = 0.08; }
    else if (name !== 'attack' && name !== 'hurt' && name !== 'fall') { neck = o.ready ? -0.3 : -0.1; head = Math.sin(t * 0.45) * 0.9 * (o.ready ? 0.5 : 1); drop = o.ready ? 0.14 : 0.08; leg = { FL: [-0.1, 0.3, -0.25], FR: [-0.05, 0.3, -0.25], HL: [0.45, -0.75, 0.5], HR: [0.45, -0.75, 0.5] }; jaw = 0.05; }
    else if (name === 'attack') { leg.FR = [-1.4 * Math.sin(Math.min(1, k * 1.6) * Math.PI), 0.4, -0.3]; } }
  if (body.kind === 'crawler' || ['walk', 'run', 'attack', 'hurt', 'fall'].includes(name)) {}
  else { const br = Math.sin(t * 2.1) * 0.5 + 0.5; neck = o.ready ? -0.35 : 0.05 + br * 0.02; head = Math.sin(t * 0.6) * 0.25; tail = o.ready ? -0.15 : -0.5; drop = o.ready ? 0.05 : 0; leg = o.ready ? { FL: [-0.15, 0.25, -0.2], FR: [-0.1, 0.25, -0.2], HL: [0.25, -0.4, 0.3], HR: [0.25, -0.4, 0.3] } : leg; jaw = o.ready ? 0.15 : 0.08 + br * 0.04; }
  body.bones.hips.position.y = body.hipY - drop; body.bones.hips.position.z = body.hipZ + lunge; body.group.rotation.set(0, body.group.rotation.y, 0);
  R(body, 'hips', pitch, 0, roll); R(body, 'back', back); R(body, 'chest', -back); R(body, 'neck', neck); R(body, 'head', head * 0.3, head, 0); R(body, 'jaw', jaw);
  R(body, 'tail1', tail); R(body, 'tail2', tail * 0.4 + Math.sin(t * 3) * 0.05); R(body, 'tail3', tail * 0.2);
  for (const [n, [u, l, p]] of Object.entries(leg)) { R(body, 'u' + n, u); R(body, 'l' + n, l); R(body, 'p' + n, p); }
}
