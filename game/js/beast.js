// Beasts in three dimensions (O48). A four-footed body built in the browser like the people's (body.js): a skeleton, a skin swept
// along it and bound to it, a coat painted here, and moves posed from the drawn figures' phases. The Greymaw first, from the bestiary
// alone (lore/bestiary.md): wild dogs of hound stock gone rangy, 0.60 to 0.80 m at the shoulder, coats matted grey by the ash, many
// with an old collar grown into the neck; testers stalk head-low with the hackles up. The yellow one with one white foot (the novel,
// chapters 10 and 30; O40) is the same body in dun yellow with the near forefoot white. New: every proportion, colour and move.
import * as THREE from '../vendor/three.module.js';
import { addRim } from './rim.js';

const TEX = new Map();
function canvasTex(key, w, h, draw, rep = [1, 1]) { if (TEX.has(key)) return TEX.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; TEX.set(key, t); return t; }
let sd = 1; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// a matted coat: short strokes laid one way, clumped, ash pale on the tips
function coat(hex) { return canvasTex('coat' + hex, 128, 128, (g, w, h) => { sd = 5; g.fillStyle = shade(hex, 0.8); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) { const x = rnd() * w, y = rnd() * h, l = 3 + rnd() * 6, k = 0.55 + rnd() * 0.7; g.strokeStyle = shade(hex, k); g.lineWidth = 1 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 2, y + l); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = shade(hex, 0.45); g.globalAlpha = 0.4; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 5, 1 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }, [3, 2]); }
function felt(hex) { return canvasTex('felt' + hex, 128, 128, (g, w, h) => { sd = 31; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2200; i++) { const x = rnd() * w, y = rnd() * h; g.strokeStyle = shade(hex, 0.75 + rnd() * 0.45); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - 0.5) * 6, y + (rnd() - 0.5) * 6, x + (rnd() - 0.5) * 5, y + (rnd() - 0.5) * 5); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(60,56,48,0.25)'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 18, 1 + rnd() * 3); } }); }
function caked(hex) { return canvasTex('cake' + hex, 128, 128, (g, w, h) => { sd = 29; g.fillStyle = shade(hex, 0.85); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h; g.strokeStyle = shade(hex, 0.6 + rnd() * 0.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y + 3 + rnd() * 5); g.stroke(); }
  for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rnd() < 0.6 ? 'rgba(28,22,16,0.55)' : 'rgba(84,70,52,0.45)'; g.beginPath(); g.ellipse(x, y, 4 + rnd() * 12, 3 + rnd() * 8, rnd() * 3, 0, 7); g.fill(); } }); }
function hide(hex) { return canvasTex('hide' + hex, 128, 128, (g, w, h) => { sd = 17; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rnd() < 0.5 ? shade(hex, 0.86) : shade(hex, 1.07); g.beginPath(); g.ellipse(x, y, 3 + rnd() * 10, 2 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = shade(hex, 0.7); g.lineWidth = 0.8; for (let i = 0; i < 40; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += 4 + rnd() * 8; y += (rnd() - 0.5) * 3; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = shade(hex, 0.8 + rnd() * 0.3); g.fillRect(rnd() * w, rnd() * h, 1, 1); } }, [2, 2]); }
const MAT = new Map(); function mat(key, o) { if (!MAT.has(key)) MAT.set(key, addRim(new THREE.MeshStandardMaterial({ roughness: 0.95, ...o }))); return MAT.get(key); }      /* the edge of light (rim.js, sitting 146) */

class Build { constructor() { this.p = []; this.uv = []; this.si = []; this.sw = []; this.ix = []; this.groups = []; this.mats = []; }
  matIx(m) { let i = this.mats.indexOf(m); if (i < 0) { this.mats.push(m); i = this.mats.length - 1; } return i; }
  // rings along any line: each ring { c, rx, ry (the cross-section's two radii, across and up), d (the line's direction), w, f }
  sweep(rings, seg, m, o = {}) { const base = this.p.length / 3, start = this.ix.length;
    rings.forEach((R, i) => { const d = new THREE.Vector3(...R.d).normalize(), up = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), side = new THREE.Vector3().crossVectors(d, up).normalize(), u2 = new THREE.Vector3().crossVectors(side, d).normalize();
      for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, f = R.f ? R.f(a, i) : 1, x = Math.cos(a) * R.rx * f, y = Math.sin(a) * R.ry * f; this.p.push(R.c[0] + side.x * x + u2.x * y, R.c[1] + side.y * x + u2.y * y, R.c[2] + side.z * x + u2.z * y); this.uv.push(j / seg * (o.u || 1), i / (rings.length - 1) * (o.v || 1));
        const w = R.w.slice(0, 4); while (w.length < 4) w.push([0, 0]); const tot = w.reduce((s, q) => s + q[1], 0) || 1; for (const q of w) { this.si.push(q[0]); this.sw.push(q[1] / tot); } } });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, b = a + seg + 1; this.ix.push(a, a + 1, b, a + 1, b + 1, b); }
    // sitting 102: make the walls face out, whichever way the part runs (they had come out inside out): test the widest ring's first quad
    { let bi = 0, br = -1; rings.forEach((R, i) => { if (i < rings.length - 1 && R.rx + R.ry > br) { br = R.rx + R.ry; bi = i; } }); const q = base + bi * (seg + 1), P = this.p, V = (i) => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      const A = V(q), B = V(q + 1), C = V(q + seg + 1), n = new THREE.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A)), out = A.clone().sub(new THREE.Vector3(...rings[bi].c));
      if (n.dot(out) < 0) for (let i = start; i < this.ix.length; i += 3) { const t = this.ix[i + 1]; this.ix[i + 1] = this.ix[i + 2]; this.ix[i + 2] = t; } }
    const cap = (ri, end) => { const R = rings[ri], c = this.p.length / 3; this.p.push(...R.c); this.uv.push(0.5, 0.5); const w = R.w.slice(0, 4); while (w.length < 4) w.push([0, 0]); const tot = w.reduce((s, q) => s + q[1], 0) || 1; for (const q of w) { this.si.push(q[0]); this.sw.push(q[1] / tot); } const r0 = base + ri * (seg + 1); const c0 = this.ix.length; for (let j = 0; j < seg; j++) end ? this.ix.push(c, r0 + j, r0 + j + 1) : this.ix.push(c, r0 + j + 1, r0 + j);
      { const P = this.p, V = (i) => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), A = V(this.ix[c0]), n = new THREE.Vector3().crossVectors(V(this.ix[c0 + 1]).sub(A), V(this.ix[c0 + 2]).sub(A)), d = new THREE.Vector3(...rings[Math.min(rings.length - 1, ri + 1)].c).sub(new THREE.Vector3(...rings[Math.max(0, ri - 1)].c));
        if (n.dot(d) * (end ? 1 : -1) < 0) for (let i = c0; i < this.ix.length; i += 3) { const t = this.ix[i + 1]; this.ix[i + 1] = this.ix[i + 2]; this.ix[i + 2] = t; } } };
    if (o.capA) cap(0, false); if (o.capB) cap(rings.length - 1, true); this.groups.push([start, this.ix.length - start, this.matIx(m)]); }
  mesh(skel) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); { const by = new Map(); for (const [s0, c, m] of this.groups) { if (!by.has(m)) by.set(m, []); const L = by.get(m); for (let i = s0; i < s0 + c; i++) L.push(this.ix[i]); } const ix = []; for (const [m, L] of by) { g.addGroup(ix.length, L.length, m); for (const v of L) ix.push(v); } g.setIndex(ix); } /* one draw per material */ g.computeVertexNormals(); const M = new THREE.SkinnedMesh(g, this.mats); M.bind(skel); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.8; M.boundingSphere = g.boundingSphere.clone(); return M; } }
const lerp = (a, b, t) => a + (b - a) * t, sm = (t) => t * t * (3 - 2 * t), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const BEASTS = {
  greymaw: { sh: 0.7, len: 0.95, coat: '#66645e', belly: '#7f7b73', collar: true },
  'greymaw-yellow': { sh: 0.68, len: 0.93, coat: '#97824e', belly: '#ad9965', whiteFoot: 'FL' },
  // the Roofed Mile animal, the gallery-crawler (lore/bestiary.md, witnessed once): about 2.0 to 2.4 m long and 0.9 to 1.1 m at
  // the shoulder, pale and nearly hairless, forelegs too heavy for the rest of it and thick through the joints, the hindquarters
  // crouched low, a head that turns without the body, clicking claws, a wet nose. No tail, ears or eye colour are witnessed: none drawn
  // beyond what a head needs (small ears flat to the skull, dark eyes), all new and the owner's to rule.
  // the peat-boar (lore/bestiary.md): 0.80 to 0.95 m at the shoulder, 90 to 160 kg; long-snouted, bristle-backed, tusks to 15 cm
  // on old boars; hide caked in peat that works like armour. A farm pig gone wild and heavy: short legs under a deep barrel, the
  // head carried low, small eyes, small pricked ears, a thin tail (the ears, eyes and tail are new; a pig's own).
  boar: { sh: 0.88, len: 1.0, coat: '#6b5741', belly: '#7a6650', girth: 1.6, muzzle: 1.25, skull: 1.15, snout: 0.05, ears: 'up', tusks: 0.13, bristle: '#2c241c', tailThin: true, eyes: '#140f0a', legK: 0.8, headLow: 0.35, cake: true },
  // the slabfleece (lore/bestiary-additions/1-monsters-animals.md): upland sheep gone wild, unshorn for thirty years; a ram the height of a
  // man's chest under a fleece felted into grey slabs a hand thick that hang to the ground and clack like boards; horns grown round
  // twice and in toward the skull, on the old rams one closed over an eye (the ram's right: its blind side in the turns); thin
  // black legs; 0.9 m at the shoulder. Forge brief: a grey slab-sided block on thin black legs, pale spiralled horns.
  slabfleece: { sh: 0.9, len: 0.82, coat: '#8a8e90', belly: '#74787a', noTeeth: true, girth: 1.5, muzzle: 0.85, skull: 1.05, ears: 'flat', tail: false, eyes: '#1a1610', legCol: '#1c1a18', legThin: 0.55, horns: '#cfc6ad', slabs: true, face: '#2a2622', headLow: 0.15 },
  // the gravenback (lore/atlas/3-the-bell-road.md, lore/rooks-stair-quarry-supplement.md, tools/bake/creatures/gravenback.gd and O43): a
  // long, low, heavy kill-thief of Rook's Stair on four thick upright legs, two short grasping forelimbs folded under the chest, grey-brown
  // hide, a ridge of grooved pale horn plates down its back; about 3.2 m nose to tail and 1.05 m at the shoulder, the shoulders higher than
  // the hips, a short thick tail. O43: a larger head, a very muscular jaw, large teeth.
  gravenback: { sh: 1.05, len: 1.75, coat: '#8a7e6c', belly: '#a39886', hide: true, girth: 1.45, foreK: 1.35, hindH: 0.88, muzzle: 1.5, skull: 1.75, jawMuscle: 1.0, bigTeeth: 2.2, ears: 'flat', plates: '#cfc6ad', graspers: true, tailThick: 1.8, eyes: '#2a1e12', jointK: 1.15 },
  crawler: { sh: 1.0, len: 1.55, coat: '#c4b8a6', belly: '#b3a794', hide: true, girth: 1.35, foreK: 1.7, hindH: 0.62, muzzle: 0.62, skull: 1.3, ears: 'flat', tail: false, claws: true, eyes: '#16120e', jointK: 1.25 }
};
// the lych-rook (lore/bestiary-additions/2-birds-lizards.md): a heavy black bird 0.45 m long, a bare bone-white patch round the bill, ragged
// thighs as if in torn trousers, its black bloomed grey with ash; it walks more than it flies. Its own small skeleton (birds have wings).
export const BIRDS = { rook: { len: 0.45, coat: '#1e1d1f', bloom: '#8a8884', face: '#d8d2c4', bill: '#2a2826', leg: '#26221f' } };
// the things without legs (lore/bestiary-additions/1-monsters-animals.md), each its own chain of bones:
// the clapperhang: a long pale body like a wet fleece hung from a hook, boneless-looking, grey-white, the length of a tall man (1.8 to 2.2 m),
// 0.35 m thick, tapering to a blunt lower end that sways; four short limbs folded against it, each ending in a single black hook, the upper
// pair gripping; its head is the lower end: no eyes, a round mouth, two flaps like a hound's ears that lift toward sound.
// the fluecowl: a tube of soft wrinkled skin as wide as the chimney (0.9 m), black with its own soot, no head and no limbs; its lower end opens
// like the mouth of a sack and spreads flat over the fire to 1.4 m, ribbed inside with pale gills that flutter. Nobody has seen the rest.
export const ODD = { clapperhang: { len: 2.0, thick: 0.35, skin: '#cfcbc0', hook: '#141210', mouth: '#2a1a1a' }, fluecowl: { len: 2.3, wide: 0.45, flare: 0.7, skin: '#1e1c1b', gill: '#b9b5ac' } };
export const hasBeast = (k) => !!(BEASTS[k] || BIRDS[k] || ODD[k]);
function wet(hex) { return canvasTex('wet' + hex, 64, 128, (g, w, h) => { sd = 53; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const y = rnd() * h; g.strokeStyle = shade(hex, 0.78 + rnd() * 0.15); g.lineWidth = 0.8 + rnd() * 1.6; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x * 0.2 + i) * 2); g.stroke(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = shade(hex, 0.9 + rnd() * 0.2); g.fillRect(rnd() * w, rnd() * h, 1, 1); } }); }
function soot(hex) { return canvasTex('soot' + hex, 64, 128, (g, w, h) => { sd = 59; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const y = rnd() * h; g.strokeStyle = shade(hex, 1.3 + rnd() * 0.8); g.lineWidth = 0.6 + rnd() * 1.4; g.beginPath(); for (let x = 0; x <= w; x += 3) g.lineTo(x, y + Math.sin(x * 0.35 + i * 1.7) * 2.5); g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = shade(hex, 0.7 + rnd() * 0.9); g.fillRect(rnd() * w, rnd() * h, 1, 1); } }); }
function makeOdd(kind) { const S = ODD[kind], n = 7, names = ['root', ...Array.from({ length: n }, (_, i) => 'c' + i)], bones = names.map((nm) => { const b = new THREE.Bone(); b.name = nm; return b; }), J = Object.fromEntries(names.map((nm, i) => [nm, i]));
  // a chain from the top (the hook, or the flue) down to the lower end, which sits at the figure's own height
  const seg = S.len / n; bones[0].position.set(0, S.len, 0); for (let i = 1; i <= n; i++) { bones[i].position.set(0, -seg, 0); bones[i - 1].add(bones[i]); }
  const root = new THREE.Group(); root.add(bones[0]); root.updateMatrixWorld(true); const W = (nm) => bones[J[nm]].getWorldPosition(new THREE.Vector3()), skel = new THREE.Skeleton(bones), b = new Build();
  const addG = (g, m, bi) => { const pp = g.attributes.position, uu = g.attributes.uv, b0 = b.p.length / 3, st = b.ix.length; for (let i = 0; i < pp.count; i++) { b.p.push(pp.getX(i), pp.getY(i), pp.getZ(i)); b.uv.push(uu ? uu.getX(i) : 0, uu ? uu.getY(i) : 0); b.si.push(bi, 0, 0, 0); b.sw.push(1, 0, 0, 0); } for (const v of g.index.array) b.ix.push(b0 + v); b.groups.push([st, g.index.array.length, b.matIx(m)]); };
  const wOf = (y) => { const u = (S.len - y) / seg, i = Math.min(n - 1, Math.max(0, Math.floor(u))), f = Math.min(1, Math.max(0, u - i)); return i >= n - 1 ? [[J['c' + i], 1]] : [[J['c' + i], 1 - f], [J['c' + (i + 1)], f]]; };
  if (kind === 'clapperhang') { const sk = mat('wet' + S.skin, { map: wet(S.skin), roughness: 0.35 }), hk = mat('hook', { color: new THREE.Color(S.hook), roughness: 0.3 }), mo = mat('cmouth', { color: new THREE.Color(S.mouth), roughness: 0.6 });
    const r = []; for (let i = 0; i <= 24; i++) { const t = i / 24, y = S.len * (1 - t), rr = S.thick / 2 * (t < 0.1 ? 0.45 + t * 5.5 : 1 - Math.pow(Math.max(0, t - 0.55) / 0.45, 1.6) * 0.45) * (1 + Math.sin(t * 31) * 0.05); r.push({ c: [Math.sin(t * 5) * 0.015, y, 0], rx: rr, ry: rr * 0.9, d: [0, -1, 0], w: wOf(y), f: (a) => 1 + Math.sin(a * 3 + t * 9) * 0.06 }); } b.sweep(r, 16, sk, { capA: true, capB: true });
    // the round mouth at the lower end, and the two flaps
    { const mg = new THREE.TorusGeometry(0.07, 0.025, 8, 16); mg.rotateX(Math.PI / 2); mg.translate(0, 0.02, 0); addG(mg, sk, J['c' + (n - 1)]); const hole = new THREE.CircleGeometry(0.06, 14); hole.rotateX(Math.PI / 2); hole.translate(0, 0.005, 0); addG(hole, mo, J['c' + (n - 1)]);
      for (const x of [1, -1]) { const fg = new THREE.SphereGeometry(0.09, 10, 8); fg.scale(0.22, 1, 0.8); fg.translate(x * 0.16, 0.16, 0); fg.rotateZ(x * 0.35); addG(fg, sk, J['c' + (n - 1)]); } }
    // the four short limbs, each with a single black hook: the upper pair up and gripping, the lower pair folded against the body
    for (const [y, up] of [[S.len - 0.12, true], [S.len * 0.55, false]]) for (const x of [1, -1]) { const lg = new THREE.CylinderGeometry(0.035, 0.045, 0.28, 8); lg.translate(0, 0.14, 0); lg.rotateZ(x * (up ? 0.5 : 2.5)); lg.translate(x * S.thick * 0.42, y, 0.02); addG(lg, sk, wOf(y)[0][0]);
      const hg = new THREE.TorusGeometry(0.05, 0.012, 6, 10, Math.PI * 1.2); hg.rotateY(Math.PI / 2); hg.translate(0, 0.3, 0); hg.rotateZ(x * (up ? 0.5 : 2.5)); hg.translate(x * S.thick * 0.42, y, 0.02); addG(hg, hk, wOf(y)[0][0]); } }
  else { const sk = mat('soot' + S.skin, { map: soot(S.skin), roughness: 1 }), gl = mat('gill' + S.gill, { color: new THREE.Color(S.gill), roughness: 0.8, side: THREE.DoubleSide });
    const r = []; for (let i = 0; i <= 26; i++) { const t = i / 26, y = S.len * (1 - t), fl = Math.pow(Math.max(0, t - 0.78) / 0.22, 1.8), rr = S.wide * (1 + Math.sin(t * 23) * 0.04) + (S.flare - S.wide) * fl; r.push({ c: [0, y + fl * 0.12, 0], rx: rr, ry: rr, d: [0, -1, 0], w: wOf(y), f: (a) => 1 + Math.sin(a * 7 + t * 17) * 0.05 * (1 - fl) }); } b.sweep(r, 22, sk, { capA: false, capB: false });
    // the pale gills ribbing the inside of the flare
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, g = new THREE.PlaneGeometry(0.06, S.flare * 0.62, 1, 3); const pa = g.attributes.position; for (let v = 0; v < pa.count; v++) pa.setX(v, pa.getX(v) + Math.sin(pa.getY(v) * 18) * 0.012);
      g.rotateX(-Math.PI / 2); g.rotateZ(0.5); g.translate(0, 0.05, S.flare * 0.31 + 0.12); g.rotateY(a); addG(g, gl, J['c' + (n - 1)]); } }
  const M = b.mesh(skel); root.add(M);
  return { group: root, bones: Object.fromEntries(names.map((nm, i) => [nm, bones[i]])), rest: bones.map((q) => q.quaternion.clone()), hipY: S.len, hipZ: 0, kind, H: S.len, odd: true, names, n };
}
function poseOdd(body, name, k, t, o) { const B = body.bones, R0 = (nm, x, z = 0) => { const i = body.names.indexOf(nm); q.setFromEuler(e.set(x, 0, z, 'YXZ')); B[nm].quaternion.copy(body.rest[i]).multiply(q); };
  if (body.kind === 'clapperhang') { const sw = Math.sin(t * 0.9), hit = name === 'attack' ? Math.sin(Math.min(1, k * 1.5) * Math.PI) : 0, hurt = name === 'hurt' ? Math.sin(Math.min(1, k) * Math.PI) : 0, crawl = name === 'walk' ? Math.sin(t * 4) : 0;
    for (let i = 0; i < body.n; i++) { const u = i / (body.n - 1); R0('c' + i, sw * 0.05 * u + hit * 0.35 * u * u + hurt * -0.3 * u + crawl * 0.08 * Math.sin(u * 6 + t * 4), Math.sin(t * 0.7 + u * 2) * 0.04); }
    if (name === 'fall') R0('root', 0, 1.4 * Math.min(1, k * 2)); return; }
  const br = Math.sin(t * 1.4), f = o.ready || name === 'attack' ? 1 : 0.4;
  for (let i = 0; i < body.n; i++) { const u = i / (body.n - 1); R0('c' + i, Math.sin(t * 0.5 + u * 3) * 0.02, Math.cos(t * 0.4 + u * 3) * 0.02); }
  const last = B['c' + (body.n - 1)]; last.scale.set(1 + br * 0.04 * f, 1, 1 + br * 0.04 * f); if (name === 'hurt') last.scale.multiplyScalar(0.9); }
function ash(hex, bloom) { return canvasTex('ash' + hex + bloom, 64, 64, (g, w, h) => { sd = 41; g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = rnd() < 0.35 ? bloom : shade(hex, 0.8 + rnd() * 0.5); g.globalAlpha = 0.25 + rnd() * 0.4; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); } g.globalAlpha = 1;
  g.strokeStyle = shade(hex, 1.6); g.lineWidth = 0.6; for (let y = 2; y < h; y += 5) { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x * 0.5 + y) * 1.2); g.stroke(); } }); }
const BBN = ['hips', 'neck', 'head', 'tail', 'wL1', 'wL2', 'wR1', 'wR2', 'tL', 'sL', 'tR', 'sR'];
function makeBird(kind) { const S = BIRDS[kind], L = S.len, bones = BBN.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), J = Object.fromEntries(BBN.map((n, i) => [n, i])), P = (n, x, y, z) => bones[J[n]].position.set(x, y, z);
  const legH = L * 0.32; P('hips', 0, legH, 0); P('neck', 0, L * 0.06, L * 0.16); P('head', 0, L * 0.09, L * 0.05); P('tail', 0, L * 0.02, -L * 0.18);
  for (const [s, x] of [['L', 1], ['R', -1]]) { P('w' + s + '1', x * L * 0.1, L * 0.06, L * 0.08); P('w' + s + '2', x * L * 0.22, 0, -L * 0.02); P('t' + s, x * L * 0.05, -L * 0.04, 0); P('s' + s, 0, -legH * 0.45, 0.01); }
  const par = { neck: 'hips', head: 'neck', tail: 'hips', wL1: 'hips', wL2: 'wL1', wR1: 'hips', wR2: 'wR1', tL: 'hips', sL: 'tL', tR: 'hips', sR: 'tR' };
  for (const [c, p] of Object.entries(par)) bones[J[p]].add(bones[J[c]]); const root = new THREE.Group(); root.add(bones[0]); root.updateMatrixWorld(true);
  const W = (n) => bones[J[n]].getWorldPosition(new THREE.Vector3()), skel = new THREE.Skeleton(bones), b = new Build();
  const fe = mat('ash' + S.coat, { map: ash(S.coat, S.bloom), roughness: 0.75 }), face = mat('bface' + S.face, { color: new THREE.Color(S.face), roughness: 0.7 }), bill = mat('bbill', { color: new THREE.Color(S.bill), roughness: 0.4 }), leg = mat('bleg', { color: new THREE.Color(S.leg), roughness: 0.6 }), eye = mat('reye', { color: 0x0a0806, roughness: 0.1 });
  const addG = (g, m, bi) => { const pp = g.attributes.position, uu = g.attributes.uv, b0 = b.p.length / 3, st = b.ix.length; for (let i = 0; i < pp.count; i++) { b.p.push(pp.getX(i), pp.getY(i), pp.getZ(i)); b.uv.push(uu ? uu.getX(i) : 0, uu ? uu.getY(i) : 0); b.si.push(bi, 0, 0, 0); b.sw.push(1, 0, 0, 0); } for (const v of g.index.array) b.ix.push(b0 + v); b.groups.push([st, g.index.array.length, b.matIx(m)]); };
  // the body, a heavy egg; the neck into a full head
  { const H0 = W('hips'), r = []; for (let i = 0; i <= 10; i++) { const t = i / 10, z = H0.z - L * 0.17 + t * L * 0.34, rr = Math.sin(0.15 + t * 2.85) * L * 0.13; r.push({ c: [0, H0.y + L * 0.03 + t * L * 0.03, z], rx: rr * 0.95, ry: rr * 1.05, d: [0, 0.15, 1], w: [[J.hips, 1]] }); } b.sweep(r, 12, fe, { capA: true, capB: true }); }
  { const N = W('neck'), Hd = W('head'), r = []; for (let i = 0; i <= 8; i++) { const t = i / 8, c = N.clone().lerp(Hd, t); r.push({ c: [0, c.y, c.z], rx: lerp(0.06, 0.055, t) * L, ry: lerp(0.07, 0.06, t) * L, d: [0, 0.8, 0.3], w: t < 0.5 ? [[J.neck, 1]] : [[J.neck, 1 - t], [J.head, t]] }); } b.sweep(r, 10, fe);
    const hg = new THREE.SphereGeometry(L * 0.075, 12, 10); hg.scale(0.9, 0.95, 1.15); hg.translate(Hd.x, Hd.y + L * 0.02, Hd.z); addG(hg, fe, J.head);
    const fg = new THREE.SphereGeometry(L * 0.05, 10, 8); fg.scale(1.15, 0.8, 1.0); fg.translate(Hd.x, Hd.y + L * 0.005, Hd.z + L * 0.07); addG(fg, face, J.head);      // the bare bone-white face round the bill
    const bg = new THREE.ConeGeometry(L * 0.028, L * 0.15, 8); bg.rotateX(Math.PI / 2); bg.scale(1, 0.85, 1); bg.translate(Hd.x, Hd.y, Hd.z + L * 0.14); addG(bg, bill, J.head);
    for (const x of [1, -1]) { const e = new THREE.SphereGeometry(L * 0.013, 6, 5); e.translate(x * L * 0.055, Hd.y + L * 0.03, Hd.z + L * 0.045); addG(e, eye, J.head); } }
  // the wings folded along the back: two flat feathered blades each, the primaries long
  for (const [s, x] of [['L', 1], ['R', -1]]) { const A = W('w' + s + '1'), B2 = W('w' + s + '2');
    const g1 = new THREE.BoxGeometry(L * 0.24, L * 0.025, L * 0.17); g1.translate(x * L * 0.1, 0, -L * 0.03); g1.translate(A.x - x * L * 0.1, A.y, A.z); addG(g1, fe, J['w' + s + '1']);
    for (let f = 0; f < 5; f++) { const g2 = new THREE.BoxGeometry(L * 0.3, L * 0.012, L * 0.045); g2.translate(x * L * 0.15, 0, 0); g2.rotateY(x * (f * 0.07 - 0.1)); g2.translate(B2.x, B2.y - f * 0.002, B2.z + L * 0.04 - f * L * 0.022); addG(g2, fe, J['w' + s + '2']); } }
  // the tail fan
  { const T = W('tail'); for (let f = -2; f <= 2; f++) { const g = new THREE.BoxGeometry(L * 0.05, L * 0.012, L * 0.22); g.translate(0, 0, -L * 0.11); g.rotateY(f * 0.12); g.translate(T.x + f * L * 0.012, T.y, T.z); addG(g, fe, J.tail); } }
  // the ragged thighs, the scaled shanks, the feet
  for (const s of ['L', 'R']) { const Tp = W('t' + s), Sp = W('s' + s), x = Tp.x;
    for (let k = 0; k < 6; k++) { const g = new THREE.ConeGeometry(L * 0.03, L * 0.1, 4); g.rotateX(Math.PI); g.rotateZ((k - 2.5) * 0.25); g.translate(x + (k - 2.5) * L * 0.012, Tp.y - L * 0.03, Tp.z + (k % 2 ? 0.01 : -0.01)); addG(g, fe, J['t' + s]); }
    const sh = new THREE.CylinderGeometry(L * 0.012, L * 0.01, legH * 0.55, 5); sh.translate(Sp.x, Sp.y - legH * 0.27, Sp.z); addG(sh, leg, J['s' + s]);
    for (const a of [-0.5, 0, 0.5, Math.PI]) { const tg = new THREE.CylinderGeometry(L * 0.006, L * 0.004, L * 0.1, 4); tg.rotateX(Math.PI / 2); tg.translate(0, 0, L * 0.05); tg.rotateY(a); tg.translate(Sp.x, Sp.y - legH * 0.55 + 0.004, Sp.z); addG(tg, leg, J['s' + s]); } }
  const M = b.mesh(skel); root.add(M);
  return { group: root, bones: Object.fromEntries(BBN.map((n, i) => [n, bones[i]])), rest: bones.map((q) => q.quaternion.clone()), hipY: legH, hipZ: 0, kind, H: L, bird: true, names: BBN };
}
function poseBird(body, name, k, t, o) { const B = body.bones, Rb = (n, x, y = 0, z = 0) => { const i = body.names.indexOf(n); q.setFromEuler(e.set(x, y, z, 'YXZ')); B[n].quaternion.copy(body.rest[i]).multiply(q); };
  const fly = (o.lift || 0) > 0.05 || name === 'fly'; let bob = 0, nk = 0, hd = 0, tl = 0.1, lL = 0, lR = 0, wf = 0, wo = 0;
  if (fly) { const a = Math.sin(t * 22); wf = a * 0.9; wo = 1.25; nk = -0.3; tl = -0.1; lL = lR = 0.9; }
  else if (name === 'walk' || name === 'run') { const a = k * Math.PI * 2; lL = Math.sin(a) * 0.55; lR = -lL; bob = Math.abs(Math.sin(a)) * 0.012; nk = Math.sin(a * 2) * 0.25; hd = Math.sin(a) * 0.15; }
  else if (name === 'attack') { nk = -0.9 * Math.sin(Math.min(1, k * 2) * Math.PI); wo = 0.4; }
  else if (name === 'fall') { Rb('hips', 0, 0, 1.4 * Math.min(1, k * 2)); return; }
  else { nk = Math.sin(t * 1.7) * 0.12 + (Math.sin(t * 0.37) > 0.8 ? -0.6 : 0); hd = Math.sin(t * 0.9) * 0.6; tl = 0.15 + Math.sin(t * 2.3) * 0.05; }
  B.hips.position.y = body.hipY + bob; Rb('hips', fly ? -0.15 : 0.15); Rb('neck', nk); Rb('head', -nk * 0.5, hd); Rb('tail', tl);
  const fold = fly ? 0 : 1.42 - wo * 0.6, dr = fly ? 0 : -0.12; Rb('wL1', 0, fold, wo * 0.9 + wf + dr); Rb('wR1', 0, -fold, -(wo * 0.9 + wf + dr)); Rb('wL2', 0, fly ? 0 : 0.15, wo * 0.3 + wf * 0.5); Rb('wR2', 0, fly ? 0 : -0.15, -(wo * 0.3 + wf * 0.5)); Rb('tL', lL); Rb('tR', lR); Rb('sL', -lL * 0.6); Rb('sR', -lR * 0.6); }
// the bones: the figure faces +z. Legs: F(ront)/H(ind), L/R
const BN = ['hips', 'back', 'chest', 'neck', 'head', 'jaw', 'tail1', 'tail2', 'tail3', 'uFL', 'lFL', 'pFL', 'uFR', 'lFR', 'pFR', 'uHL', 'lHL', 'pHL', 'uHR', 'lHR', 'pHR'];
const I = Object.fromEntries(BN.map((n, i) => [n, i]));
export function makeBeast(kind) { if (BIRDS[kind]) return makeBird(kind); if (ODD[kind]) return makeOdd(kind); const S = BEASTS[kind], H = S.sh, L = S.len, bones = BN.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), P = (n, x, y, z) => bones[I[n]].position.set(x, y, z);
  const hipY = H * 0.97 * (S.hindH || 1) * (S.legK ? 0.5 + 0.5 * S.legK : 1), chestY = H * 1.0 * (S.legK ? 0.5 + 0.5 * S.legK : 1), legF = H * 0.95 * (S.legK || 1), legH = H * 0.93 * (S.hindH || 1) * (S.legK || 1), G = S.girth || 1, FK = S.foreK || 1, MZ = S.muzzle || 1, SK = S.skull || 1, KK = H / 0.7;
  P('hips', 0, hipY, -L * 0.42); P('back', 0, 0.02 + (chestY - hipY) * 0.5, L * 0.42); P('chest', 0, (chestY - hipY) * 0.5, L * 0.42); P('neck', 0, 0.06 - (S.headLow || 0) * 0.2, L * 0.12); P('head', 0, 0.16 - (S.headLow || 0) * 0.3, 0.12); P('jaw', 0, -0.03, 0.02);
  P('tail1', 0, 0.02, -0.06); P('tail2', 0, 0, -0.14); P('tail3', 0, 0, -0.14);
  for (const [s, x] of [['L', 1], ['R', -1]]) { P('uF' + s, x * 0.085, -0.05, 0.03); P('lF' + s, 0, -legF * 0.47, -0.02); P('pF' + s, 0, -legF * 0.44, 0.03);
    P('uH' + s, x * 0.08, -0.02, 0); P('lH' + s, 0, -legH * 0.45, 0.07); P('pH' + s, 0, -legH * 0.42, -0.1); }
  const par = { back: 'hips', chest: 'back', neck: 'chest', head: 'neck', jaw: 'head', tail1: 'hips', tail2: 'tail1', tail3: 'tail2', uFL: 'chest', lFL: 'uFL', pFL: 'lFL', uFR: 'chest', lFR: 'uFR', pFR: 'lFR', uHL: 'hips', lHL: 'uHL', pHL: 'lHL', uHR: 'hips', lHR: 'uHR', pHR: 'lHR' };
  for (const [c, p] of Object.entries(par)) bones[I[p]].add(bones[I[c]]); const root = new THREE.Group(); root.add(bones[0]); root.updateMatrixWorld(true);
  const W = (n) => bones[I[n]].getWorldPosition(new THREE.Vector3()), skel = new THREE.Skeleton(bones), b = new Build();
  const fur = S.slabs ? mat('felt' + S.coat, { map: felt(S.coat), roughness: 1 }) : S.cake ? mat('cake' + S.coat, { map: caked(S.coat), roughness: 1 }) : S.hide ? mat('hide' + S.coat, { map: hide(S.coat), roughness: 0.6 }) : mat('coat' + S.coat, { map: coat(S.coat) }), belly = S.hide ? mat('hide' + S.belly, { map: hide(S.belly), roughness: 0.6 }) : mat('coat' + S.belly, { map: coat(S.belly) }), dark = mat('nose', { color: 0x1d1b19, roughness: 0.4 }), eye = S.eyes ? mat('beye' + S.eyes, { color: new THREE.Color(S.eyes), roughness: 0.15 }) : mat('beye', { color: 0xc8a24a, roughness: 0.2, emissive: 0x2a1c05 }), tooth = mat('tooth', { color: 0xd9d3bf, roughness: 0.5 }), white = mat('coat#d8d4ca', { map: coat('#d8d4ca') });
  const addG = (g, m, bi) => { const pp = g.attributes.position, uu = g.attributes.uv, b0 = b.p.length / 3, st = b.ix.length; for (let i = 0; i < pp.count; i++) { b.p.push(pp.getX(i), pp.getY(i), pp.getZ(i)); b.uv.push(uu ? uu.getX(i) : 0, uu ? uu.getY(i) : 0); b.si.push(bi, 0, 0, 0); b.sw.push(1, 0, 0, 0); } const ix = g.index ? g.index.array : [...Array(pp.count).keys()]; for (const v of ix) b.ix.push(b0 + v); b.groups.push([st, ix.length, b.matIx(m)]); };
  // the body: from the rump to the shoulders, deep in the chest and tucked up at the belly (a hound's line), weighted hips, back, chest
  { const A = W('hips'), C = W('chest'), rings = []; for (let i = 0; i <= 14; i++) { const t = i / 14, z = lerp(A.z - 0.14, C.z + 0.12, t), y = lerp(A.y + 0.01, C.y + 0.02, t), deep = t < 0.4 ? lerp(0.11, 0.1, t / 0.4) : lerp(0.1, 0.17, sm((t - 0.4) / 0.6)), wide = t < 0.35 ? 0.09 : lerp(0.09, 0.11, (t - 0.35) / 0.65);
      const w = t < 0.35 ? [[I.hips, 1]] : t < 0.6 ? [[I.hips, 1 - sm((t - 0.35) / 0.25)], [I.back, sm((t - 0.35) / 0.25)]] : t < 0.8 ? [[I.back, 1 - sm((t - 0.6) / 0.2)], [I.chest, sm((t - 0.6) / 0.2)]] : [[I.chest, 1]];
      const rnd0 = S.girth && t < 0.2 ? 0.62 + 0.38 * Math.sin(t / 0.2 * Math.PI / 2) : 1; rings.push({ c: [0, y - deep * 0.35 + (t > 0.85 ? (t - 0.85) * 0.2 : 0), z], rx: wide * 1.35 * (H / 0.7) * G * rnd0 * (S.foreK && t > 0.7 ? 1.12 : 1), ry: deep * 1.3 * (H / 0.7) * G * rnd0, d: [0, 0, 1], w, f: (a) => 1 + (Math.sin(a) > 0.6 && t > 0.6 ? 0.08 * (S.collar ? 1 : 0.6) : 0) }); }
    b.sweep(rings, S.hide ? 26 : 16, fur, { capA: true, v: 2 });
    if (S.slabs) { const sm2 = mat('felt' + S.belly, { map: felt(S.belly), roughness: 1 }); let q = 7; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 1; i <= 13; i += 1) for (const sx of [1, -1]) for (let n = 0; n < 2; n++) { const r = rings[i], top = r.c[1] + r.ry * (0.92 - n * 0.25 - rr() * 0.08), x0 = sx * r.rx * (0.15 + n * 0.35 + rr() * 0.12), len = top - 0.04 - rr() * 0.12, wdt = 0.07 + rr() * 0.09, th = 0.05 + rr() * 0.04, bendD = r.ry * 1.1;
        const g = new THREE.BoxGeometry(th, len, wdt, 1, 10, 1), pa = g.attributes.position; for (let v = 0; v < pa.count; v++) { const d = len / 2 - pa.getY(v), u = Math.min(1, d / bendD), out = (r.rx * 1.02 - Math.abs(x0)) * Math.sin(u * Math.PI / 2); pa.setX(v, pa.getX(v) + sx * out + sx * Math.max(0, d - bendD) * 0.06 + Math.sin(d * 11 + i + n) * 0.008); }
        g.translate(0, -len / 2, 0); g.rotateY((rr() - 0.5) * 0.35); g.translate(x0, top, r.c[2] + (rr() - 0.5) * 0.05 + n * 0.02); addG(g, rr() < 0.55 ? fur : sm2, r.w[r.w.length - 1][0]); }
      for (let j = -2; j <= 2; j++) { const r = rings[0], len = r.c[1] + r.ry * 0.3 - 0.06, g = new THREE.BoxGeometry(0.1, len, 0.045); g.translate(0, -len / 2, 0); g.rotateX(-0.1); g.translate(j * r.rx * 0.38, r.c[1] + r.ry * 0.3, r.c[2] - 0.03); addG(g, fur, I.hips); } }
    if (S.plates) { const pm = mat('plate' + S.plates, { color: new THREE.Color(S.plates), roughness: 0.6 }), gm = mat('groove', { color: 0x4a443a, roughness: 1 });
      for (let i = 1; i <= 11; i++) { const r = rings[Math.round(1 + i * 12 / 11)], top = r.c[1] + r.ry * 0.95, sz = (0.09 + 0.05 * Math.sin(i / 11 * Math.PI)) * (H / 0.7);
        const g = new THREE.ConeGeometry(sz, sz * 1.1, 4); g.scale(0.35, 1, 1); g.rotateX(-0.35); g.translate(0, top + sz * 0.35, r.c[2]); addG(g, pm, r.w[r.w.length - 1][0]);
        for (const dz of [-0.3, 0, 0.3]) { const gg = new THREE.BoxGeometry(0.012 * (H / 0.7), sz * 0.6, 0.008 * (H / 0.7)); gg.rotateX(-0.35); gg.translate(0, top + sz * 0.3, r.c[2] + dz * sz * 0.8); addG(gg, gm, r.w[r.w.length - 1][0]); } } }
    if (S.bristle) { const bm = mat('bristle' + S.bristle, { color: new THREE.Color(S.bristle), roughness: 1 }); for (let i = 2; i <= 13; i++) { const r = rings[i], top = r.c[1] + r.ry * 0.97, n = 3; for (let j = 0; j < n; j++) { const g = new THREE.ConeGeometry(0.012 * (H / 0.7), (0.05 + 0.04 * Math.sin(i / 13 * Math.PI)) * (H / 0.7), 3); g.rotateX(-0.5 + (j - 1) * 0.15); g.rotateZ((j - 1) * 0.35); g.translate((j - 1) * 0.018 * (H / 0.7), top + 0.02, r.c[2] + (j - 1) * 0.01); addG(g, bm, r.w[r.w.length - 1][0]); } } } }
  // the neck and head: the neck up and forward from the chest, the skull, the long muzzle, the ears (one torn), the jaw
  { const C = W('chest'), N = W('neck'), Hd = W('head'), rings = []; for (let i = 0; i <= 6; i++) { const t = i / 6; rings.push({ c: [0, lerp(N.y - 0.02, Hd.y, t), lerp(N.z - 0.04, Hd.z, t)], rx: lerp(0.105, 0.075, t) * (H / 0.7) * G, ry: lerp(0.12, 0.08, t) * (H / 0.7) * G, d: [0, 0.6, 0.8], w: t < 0.5 ? [[I.neck, 1]] : [[I.neck, 1 - t], [I.head, t]] }); }
    b.sweep(rings, 12, fur);
    const hr = []; for (let i = 0; i <= 10; i++) { const t = i / 10, z = Hd.z + (-0.06 * SK + t * (0.06 * SK + 0.2 * MZ)) * KK, r = (t < 0.35 ? lerp(0.06, 0.07, t / 0.35) * SK : lerp(0.07 * SK, 0.022 * (S.muzzle ? 1.6 : 1), sm((t - 0.35) / 0.65))); hr.push({ c: [0, Hd.y + (t < 0.35 ? 0.01 : 0.01 - (t - 0.35) * 0.06), z], rx: r * 1.15 * (H / 0.7), ry: r * 1.0 * (H / 0.7), d: [0, -0.15, 1], w: [[I.head, 1]] }); }
    b.sweep(hr, 12, S.face ? mat('face' + S.face, { color: new THREE.Color(S.face), roughness: 0.85 }) : fur, { capA: true, capB: true });
    const nose = new THREE.SphereGeometry(0.02 * (H / 0.7), 8, 6), eyeG = new THREE.SphereGeometry(0.011 * (H / 0.7), 8, 6), earG = new THREE.ConeGeometry(0.03 * (H / 0.7), 0.075 * (H / 0.7), 4), torn = new THREE.ConeGeometry(0.03 * (H / 0.7), 0.045 * (H / 0.7), 4);
    const put = (g, m, x, y, z, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); const p = g.attributes.position, base = b.p.length / 3, start = b.ix.length; for (let i = 0; i < p.count; i++) { b.p.push(p.getX(i), p.getY(i), p.getZ(i)); b.uv.push(0, 0); b.si.push(I.head, 0, 0, 0); b.sw.push(1, 0, 0, 0); } const ix = g.index.array; for (const v of ix) b.ix.push(base + v); b.groups.push([start, ix.length, b.matIx(m)]); };
    const k = H / 0.7; if (S.snout) { const sd = new THREE.CylinderGeometry(S.snout * k, S.snout * k * 1.05, 0.03 * k, 12); sd.rotateX(Math.PI / 2); sd.scale(1.15, 0.85, 1); put(sd, mat('snout', { color: 0x6a5446, roughness: 0.5 }), 0, Hd.y - 0.004 * k, Hd.z + 0.2 * k * MZ + 0.012 * k); for (const x of [1, -1]) put(new THREE.SphereGeometry(0.012 * k, 6, 5), dark, x * 0.02 * k, Hd.y - 0.004 * k, Hd.z + 0.2 * k * MZ + 0.028 * k); } else if (S.jawMuscle) for (const x of [1, -1]) { const g = new THREE.SphereGeometry(0.075 * k, 12, 10); g.scale(0.55, 0.9, 1.2); put(g, fur, x * 0.07 * k * SK * 0.9, Hd.y - 0.01 * k, Hd.z + 0.0 * k); }
    put(nose, S.hide ? mat('wetnose', { color: 0x2a2220, roughness: 0.08, metalness: 0.1 }) : dark, 0, Hd.y - 0.003, Hd.z + 0.2 * k * MZ); for (const x of [1, -1]) put(eyeG.clone(), eye, x * 0.035 * k * SK, Hd.y + 0.03 * k * SK, Hd.z + 0.045 * k * (S.muzzle ? 0.7 : 1));
    if (S.horns) { const hm = mat('horn' + S.horns, { color: new THREE.Color(S.horns), roughness: 0.55 });
      for (const x of [1, -1]) { const pts = [], blind = x < 0; for (let i = 0; i <= 40; i++) { const t = i / 40, a = -0.6 + t * Math.PI * 4 * (blind ? 1.06 : 1), R = (0.025 + 0.055 * t) * k * (blind ? 1.08 : 1), out = (0.03 + 0.05 * Math.sin(t * Math.PI) - (t > 0.8 ? (t - 0.8) * 0.15 : 0)) * k;
          pts.push(new THREE.Vector3(x * (0.055 * k + out), Hd.y + 0.035 * k + Math.cos(a) * R - t * 0.03 * k, Hd.z - 0.03 * k - Math.sin(a) * R + t * (blind ? 0.06 : 0.035) * k)); }
        const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.017 * k, 8, false); const pa = tg.attributes.position; // taper toward the tip
        for (let i = 0; i < pa.count; i++) { const seg = Math.floor(i / 9) / 60, c = new THREE.CatmullRomCurve3(pts).getPoint(Math.min(1, seg)); const v = new THREE.Vector3(pa.getX(i), pa.getY(i), pa.getZ(i)).sub(c).multiplyScalar(1.3 - seg * 0.9).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
        put(tg, hm, 0, 0, 0); }
      const ov = new THREE.SphereGeometry(0.03 * k, 10, 8); ov.scale(0.8, 0.9, 1.1); put(ov, hm, -0.04 * k * SK, Hd.y + 0.03 * k * SK, Hd.z + 0.035 * k); }      // the horn grown over the right eye
    if (S.ears === 'up') { for (const x of [1, -1]) { const g = new THREE.ConeGeometry(0.032 * k, 0.07 * k, 5); g.scale(1, 1, 0.35); put(g, fur, x * 0.05 * k * SK, Hd.y + 0.07 * k, Hd.z - 0.03 * k, -0.35, -x * 0.45); } } else if (S.ears === 'flat') { for (const x of [1, -1]) { const g = new THREE.SphereGeometry(0.03 * k, 8, 6); g.scale(0.35, 0.8, 1.2); put(g, fur, x * 0.07 * k * SK, Hd.y + 0.04 * k, Hd.z - 0.05 * k, 0, x * 0.4); } } else { put(earG, fur, 0.04 * k, Hd.y + 0.075 * k, Hd.z - 0.04 * k, -0.6, -0.35); put(torn, fur, -0.045 * k, Hd.y + 0.055 * k, Hd.z - 0.045 * k, -1.2, 0.9); }      // one ear up, one torn and folded
    // the jaw, a long thin lower muzzle hinged under the skull, with teeth showing when it opens
    const J = W('jaw'), jr = []; for (let i = 0; i <= 5; i++) { const t = i / 5; jr.push({ c: [0, J.y - 0.03 * k - t * 0.01, J.z + t * 0.18 * k * MZ], rx: lerp(0.045, 0.016, t) * k * (S.muzzle ? 1.5 : 1), ry: lerp(0.022, 0.01, t) * k * (S.muzzle ? 1.4 : 1), d: [0, 0, 1], w: [[I.jaw, 1]] }); } b.sweep(jr, 10, belly, { capB: true });
    if (S.tusks) for (const x of [1, -1]) { const tk = new THREE.ConeGeometry(0.012 * k, S.tusks * k, 6); tk.translate(0, S.tusks * k / 2, 0); tk.rotateZ(x * 0.5); tk.rotateX(-0.35); tk.translate(x * 0.035 * k, J.y - 0.025 * k, J.z + 0.14 * k * MZ); addG(tk, tooth, I.jaw); }
    const tg = new THREE.ConeGeometry(0.006 * k * (S.bigTeeth || 1), 0.025 * k * (S.bigTeeth || 1), 4), base = b.p.length / 3; if (!S.noTeeth) for (const x of [1, -1]) for (const z of [0.12, 0.08]) { const g = tg.clone(); g.rotateX(Math.PI); g.translate(x * 0.018 * k, J.y - 0.012 * k, J.z + z * k); const p = g.attributes.position, b0 = b.p.length / 3, st = b.ix.length; for (let i = 0; i < p.count; i++) { b.p.push(p.getX(i), p.getY(i), p.getZ(i)); b.uv.push(0, 0); b.si.push(I.head, 0, 0, 0); b.sw.push(1, 0, 0, 0); } for (const v of g.index.array) b.ix.push(b0 + v); b.groups.push([st, g.index.array.length, b.matIx(tooth)]); } }
  // the legs: long and lean, the foreleg straight, the hind with its hock; paws
  for (const fr of ['F', 'H']) for (const s of ['L', 'R']) { const U = W('u' + fr + s), Lw = W('l' + fr + s), Pw = W('p' + fr + s), rings = [], pts = [U, Lw, Pw], wb = [I['u' + fr + s], I['l' + fr + s], I['p' + fr + s]], white1 = S.whiteFoot === fr + s;
    for (let i = 0; i <= 12; i++) { const t = i / 12, seg = t < 0.5 ? 0 : 1, tt = seg ? (t - 0.5) / 0.5 : t / 0.5, A = pts[seg], Bp = pts[seg + 1], c = A.clone().lerp(Bp, tt), r = (fr === 'F' ? (seg ? lerp(0.042, 0.03, tt) * FK * 1.08 : lerp(0.085, 0.048, tt) * (1 + (FK - 1) * 0.45)) : (seg ? lerp(0.045, 0.028, tt) : lerp(0.11, 0.05, tt)) * (1 + (G - 1) * 0.35)) * (H / 0.7) * (S.jointK && (Math.abs(t - 0.5) < 0.08 || t > 0.92) ? S.jointK : 1);
      const w = tt < 0.15 && seg ? [[wb[0], 0.5], [wb[1], 0.5]] : [[wb[seg], 1]], thin = S.legThin && (seg || tt > 0.5) ? S.legThin : 1, tuck = thin * (i === 0 ? 0.5 : i === 1 ? 0.85 : 1); if (i === 0) c.y += r * 0.9; rings.push({ c: c.toArray(), rx: r * tuck, ry: r * (seg ? 1 : 1.3) * tuck, d: Bp.clone().sub(A).toArray(), w }); }
    b.sweep(rings, S.hide ? 14 : 10, S.legCol ? mat('leg' + S.legCol, { color: new THREE.Color(S.legCol), roughness: 0.8 }) : fur, { capA: true });
    const pr = []; for (let i = 0; i <= 4; i++) { const t = i / 4; pr.push({ c: [Pw.x, Pw.y - 0.005 + Math.sin(t * Math.PI) * 0.012, Pw.z - 0.01 + t * 0.06 * (H / 0.7)], rx: 0.04 * (H / 0.7) * Math.sin(0.3 + t * 2.6) * (fr === 'F' ? FK * 0.85 : 1), ry: 0.022 * (H / 0.7) * (fr === 'F' ? FK * 0.8 : 1), d: [0, 0, 1], w: [[wb[2], 1]] }); } b.sweep(pr, 8, white1 ? white : S.legCol ? mat('leg' + S.legCol, { color: new THREE.Color(S.legCol), roughness: 0.8 }) : fur, { capA: true, capB: true });
    if (S.claws) { const cl = new THREE.ConeGeometry(0.011 * KK * (fr === 'F' ? 1.3 : 1), 0.06 * KK * (fr === 'F' ? 1.3 : 0.8), 4); cl.rotateX(Math.PI / 2 + 0.5); for (let c = -1; c <= 1; c++) { const g = cl.clone(); g.translate(Pw.x + c * 0.022 * KK * (fr === 'F' ? FK * 0.8 : 1), Pw.y - 0.012, Pw.z + 0.07 * KK * (fr === 'F' ? 1.1 : 0.9)); const pp = g.attributes.position, b0 = b.p.length / 3, st = b.ix.length; for (let i = 0; i < pp.count; i++) { b.p.push(pp.getX(i), pp.getY(i), pp.getZ(i)); b.uv.push(0, 0); b.si.push(wb[2], 0, 0, 0); b.sw.push(1, 0, 0, 0); } for (const v of g.index.array) b.ix.push(b0 + v); b.groups.push([st, g.index.array.length, b.matIx(mat('claw', { color: 0x3a3430, roughness: 0.3 }))]); } } }
  if (S.graspers) { const C = W('chest'), gm2 = fur, cl = mat('claw', { color: 0x3a3430, roughness: 0.3 }), K2 = H / 0.7;
    for (const x of [1, -1]) { const r = []; for (let i = 0; i <= 6; i++) { const t = i / 6; r.push({ c: [x * 0.09 * K2, C.y - 0.12 * K2 - t * 0.12 * K2, C.z + 0.08 * K2 + Math.sin(t * Math.PI) * 0.06 * K2 + t * 0.04 * K2], rx: lerp(0.045, 0.025, t) * K2, ry: lerp(0.05, 0.028, t) * K2, d: [0, -0.7, 0.7], w: [[I.chest, 1]] }); } b.sweep(r, 8, gm2, { capA: true, capB: true });
      for (let c = -1; c <= 1; c++) { const g = new THREE.ConeGeometry(0.008 * K2, 0.05 * K2, 4); g.rotateX(Math.PI * 0.75); g.translate(x * 0.09 * K2 + c * 0.014 * K2, C.y - 0.25 * K2, C.z + 0.13 * K2); addG(g, cl, I.chest); } } }
  // the tail: low, rough
  if (S.tail !== false) { const T1 = W('tail1'), T2 = W('tail2'), T3 = W('tail3'), rings = []; for (let i = 0; i <= 8; i++) { const t = i / 8, A = t < 0.5 ? T1 : T2, B2 = t < 0.5 ? T2 : T3, tt = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5, c = A.clone().lerp(B2, tt); rings.push({ c: c.toArray(), rx: lerp(0.045, 0.02, t) * (H / 0.7) * (S.tailThin ? 0.3 : S.tailThick || 1), ry: lerp(0.05, 0.024, t) * (H / 0.7) * (S.tailThin ? 0.3 : S.tailThick || 1), d: B2.clone().sub(A).toArray(), w: [[t < 0.5 ? I.tail1 : t < 0.9 ? I.tail2 : I.tail3, 1]] }); } b.sweep(rings, 8, fur, { capB: true }); }
  // the collar grown into the neck (the bestiary: many have one)
  const M = b.mesh(skel); root.add(M); if (S.collar) { const N = W('neck'), cg = new THREE.TorusGeometry(0.078 * (H / 0.7), 0.012, 6, 16); const cm = new THREE.Mesh(cg, mat('collar', { color: 0x3b2d23, roughness: 0.6 })); cm.position.set(0, -0.0, -0.02); cm.rotation.x = 0.9; bones[I.neck].add(cm); }
  return { group: root, bones: Object.fromEntries(BN.map((n, i) => [n, bones[i]])), rest: bones.map((q) => q.quaternion.clone()), hipY, hipZ: -L * 0.42, kind, H };
}
// the moves: walk (a trot when fast), stalk (head low, hackles up), lunge and bite, hurt, fall
const q = new THREE.Quaternion(), e = new THREE.Euler();
function R(body, n, x, y = 0, z = 0) { const i = BN.indexOf(n); q.setFromEuler(e.set(x, y, z, 'YXZ')); body.bones[n].quaternion.copy(body.rest[i]).multiply(q); }
export function poseBeast(body, name, k, t, o = {}) { if (body.bird) return poseBird(body, name, k, t, o); if (body.odd) return poseOdd(body, name, k, t, o); const B = body.bones; let leg = { FL: [0, 0, 0], FR: [0, 0, 0], HL: [0, 0, 0], HR: [0, 0, 0] }, neck = 0.1, head = 0, jaw = 0.05, back = 0, tail = -0.4, drop = 0, pitch = 0, roll = 0, lunge = 0;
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
