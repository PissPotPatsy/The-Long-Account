// The Old Causeway, built from the atlas: a grey bank dead straight between two sheets of flat water,
// leaning markers, black fence stumps, herons, the pack's wall of rubble with one narrow gap, and the tower.
import * as THREE from '../vendor/three.module.js';
import { tile, reedTuft, heronPic } from './art.js';

export const WATER_Y = -1.8, ROAD_HALF = 3.4, WALL_X = 22;
export const SUN_DIR = new THREE.Vector3(-0.42, 0.50, -1).normalize();
const tex = (canvas, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(canvas); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function walkable(x, z) { if (x < -58 || x > WALL_X - 1.6) return false; if (Math.abs(z) <= ROAD_HALF - 0.3) return true; return x > -9 && x < 3 && z > 0 && z < 6.6; }

export function buildWorld(root) {
  const r = rng(77), mats = {};
  const lam = (canvasKind, rx, ry, color = 0xffffff) => new THREE.MeshLambertMaterial({ map: tex(tile(canvasKind), rx, ry), color });
  // the bank: top, two slopes
  const L = 130, top = new THREE.Mesh(new THREE.PlaneGeometry(L, ROAD_HALF * 2), lam('road', L / 4, ROAD_HALF * 2 / 4)); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, 0); root.add(top);
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(L, 3.6); const m = new THREE.Mesh(g, lam('rubble', L / 4, 1, 0xfff6ea)); m.rotation.x = -Math.PI / 2 + s * 0.62; m.position.set(0, -1.05, s * (ROAD_HALF + 1.42)); if (s < 0) m.rotation.x = -Math.PI / 2 - 0.62; root.add(m); }
  // the passing place: a widening on the south side
  const pass = new THREE.Mesh(new THREE.BoxGeometry(13, 2.6, 4), lam('road', 3.2, 1, 0xd8d2c6)); pass.position.set(-3, -1.3, ROAD_HALF + 1.9); root.add(pass);
  const passSl = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.4), lam('rubble', 3.2, 1, 0xfff6ea)); passSl.rotation.x = -Math.PI / 2 + 0.62; passSl.position.set(-3, -1.0, ROAD_HALF + 5.2); root.add(passSl);
  // fence stumps along both edges
  const stumpM = new THREE.MeshLambertMaterial({ color: 0x1c1a19 }), stumpG = new THREE.BoxGeometry(0.22, 1, 0.22);
  for (let x = -62; x < WALL_X - 1; x += 2.6 + r() * 1.5) for (const s of [-1, 1]) { if (r() < 0.3 || (s > 0 && x > -10 && x < 4)) continue; const h = 0.5 + r() * 0.9, m = new THREE.Mesh(stumpG, stumpM); m.scale.y = h; m.position.set(x + r(), h / 2 - 0.05, s * (ROAD_HALF - 0.12)); m.rotation.z = (r() - 0.5) * 0.4; m.rotation.x = (r() - 0.5) * 0.3; root.add(m); }
  // leaning mile markers
  const grit = lam('grit', 0.5, 1);
  for (const [x, lean] of [[-34, 0.16], [-12.5, -0.2], [11, 0.24]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.32), grit); m.position.set(x, 0.66, -ROAD_HALF + 0.35); m.rotation.z = lean; m.rotation.x = -0.08; root.add(m); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.32, 10, 1, false, 0, Math.PI), grit); cap.rotation.x = Math.PI / 2; cap.position.set(0, 0.75, 0); m.add(cap); }
  // the cart at the passing place, where its oxen were left
  const wood = new THREE.MeshLambertMaterial({ color: 0x4a3526 }), dark = new THREE.MeshLambertMaterial({ color: 0x2a1f18 });
  const cart = new THREE.Group(); cart.position.set(-4, 0, 5.1); cart.rotation.y = 0.35;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.4), wood); bed.position.y = 0.85; cart.add(bed);
  for (const z of [-0.7, 0.7]) { const side = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.08), wood); side.position.set(0, 1.15, z); cart.add(side); const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 14), dark); wh.rotation.x = Math.PI / 2; wh.position.set(-0.3, 0.62, z * 1.18); cart.add(wh); }
  for (const z of [-0.45, 0.45]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 0.09), wood); sh.position.set(2.3, 0.62, z); sh.rotation.z = -0.22; cart.add(sh); }
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.5), dark); yoke.position.set(3.45, 0.36, 0); cart.add(yoke); root.add(cart);
  // the pack's wall: tower rubble heaped across the road, one narrow gap at the north-east
  const rub = [lam('grit', 0.6, 0.6, 0xbfbab2), lam('grit', 0.5, 0.5, 0x9c978f), lam('rubble', 0.6, 0.6, 0xc8c2b8)];
  for (let i = 0; i < 150; i++) { const z = -ROAD_HALF - 0.6 + r() * (ROAD_HALF * 2 + 1.6); if (z < -1.9 && z > -3.3) continue; const lvl = Math.floor(r() * r() * 4), s = 0.55 + r() * 0.75; const m = new THREE.Mesh(new THREE.BoxGeometry(s * (0.9 + r() * 0.8), s * 0.7, s), rub[i % 3]); m.position.set(WALL_X + (r() - 0.5) * 1.9, 0.25 + lvl * 0.52, z); m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); root.add(m); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 4.2), wood); beam.position.set(WALL_X - 0.2, 1.7, 1.2); beam.rotation.set(0.1, 0.2, 0.25); root.add(beam);
  // the plunder pile behind it: salt uppermost
  const salt = new THREE.MeshLambertMaterial({ color: 0xd9d4c6 });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.42, 0.5), i < 4 ? salt : wood); m.position.set(WALL_X + 3 + r() * 1.6, 0.2 + (i % 3) * 0.4, 0.5 + r() * 2); m.rotation.y = r() * 3; root.add(m); }
  // the first good stone, the yard and the tower: roofless, its top ragged, the bell-loft beam still across
  const isle = new THREE.Mesh(new THREE.BoxGeometry(26, 2.6, 20), lam('road', 6, 5, 0xc9c4ba)); isle.position.set(WALL_X + 15, -1.3, -ROAD_HALF - 8); root.add(isle);
  const road2 = new THREE.Mesh(new THREE.BoxGeometry(60, 2.6, ROAD_HALF * 2), lam('road', 15, 1.7)); road2.position.set(WALL_X + 30, -1.305, 0); root.add(road2);
  const tw = new THREE.Group(); tw.position.set(WALL_X + 11, 0, -ROAD_HALF - 8.5); const tm = lam('grit', 2, 4, 0xa9aaab), TW = 7.5, TH = 13;
  for (const [dx, dz, w, d] of [[0, -TW / 2, TW, 0.9], [0, TW / 2, TW, 0.9], [-TW / 2, 0, 0.9, TW], [TW / 2, 0, 0.9, TW]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, TH, d), tm); m.position.set(dx, TH / 2, dz); tw.add(m); for (let i = 0; i < 5; i++) { const hh = 0.5 + r() * 2.4, ww = 0.8 + r() * 1.2, t = new THREE.Mesh(new THREE.BoxGeometry(w > d ? ww : d, hh, w > d ? d : ww), tm); const off = (r() - 0.5) * (TW - 1.5); t.position.set(dx + (w > d ? off : 0), TH + hh / 2, dz + (w > d ? 0 : off)); tw.add(t); } }
  const loft = new THREE.Mesh(new THREE.BoxGeometry(TW + 0.6, 0.35, 0.35), wood); loft.position.set(0, TH - 0.6, 0.6); tw.add(loft);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.3), rub[1]); door.position.set(-1, 1.2, TW / 2 + 0.4); tw.add(door); root.add(tw);
  const yardM = lam('grit', 5, 0.5, 0x9a9a9a); for (const [x, z, w, d] of [[WALL_X + 15, -ROAD_HALF - 0.4, 24, 0.6], [WALL_X + 3.2, -ROAD_HALF - 6, 0.6, 11]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, d), yardM); m.position.set(x, 0.75, z); root.add(m); }
  buildDebris(root);
  // reeds in the water on both sides, and herons standing in it, watching
  const reedMats = [1, 2, 3, 4].map((i) => new THREE.MeshLambertMaterial({ map: tex(reedTuft(i)), alphaTest: 0.5, side: THREE.DoubleSide }));
  reedMats.forEach((m) => { m.map.wrapS = m.map.wrapT = THREE.ClampToEdgeWrapping; });
  const reedG = new THREE.PlaneGeometry(1.0, 1.4); reedG.translate(0, 0.7, 0);
  for (let i = 0; i < 170; i++) { const s = r() < 0.5 ? -1 : 1, x = -62 + r() * 120, off = ROAD_HALF + 3.1 + r() * r() * 9; if (s > 0 && x > -11 && x < 5 && off < ROAD_HALF + 8) continue; if (s < 0 && x > WALL_X + 1) continue; const m = new THREE.Mesh(reedG, reedMats[i % 4]); m.position.set(x, WATER_Y - 0.1, s * off); const k = 0.7 + r() * 0.8; m.scale.set(k, k, 1); root.add(m); }
  const hm = new THREE.MeshLambertMaterial({ map: tex(heronPic()), alphaTest: 0.5, side: THREE.DoubleSide }); hm.map.wrapS = hm.map.wrapT = THREE.ClampToEdgeWrapping;
  const hg = new THREE.PlaneGeometry(0.96, 1.8); hg.translate(0, 0.9, 0);
  for (const [x, z, f] of [[-22, -9.5, 1], [2, -12, -1], [-8, 12.5, 1], [15, 11, -1]]) { const m = new THREE.Mesh(hg, hm); m.position.set(x, WATER_Y - 0.25, z); m.scale.x = f; root.add(m); }
  // the sky: the Dim, and the coal sun low in it
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN_DIR } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 sun; void main(){ vec3 n = normalize(d); float h = clamp(n.y, 0., 1.);
      vec3 col = mix(vec3(.105,.098,.094), vec3(.030,.038,.046), pow(h,.5));
      float band = sin(n.y*38. + n.x*5.)*.5+.5; col *= .93 + .07*band;
      float s = max(dot(n, sun), 0.); col += vec3(.75,.20,.07) * pow(s, 900.) * 3.0 + vec3(.42,.13,.05) * pow(s, 60.) * .38 + vec3(.20,.08,.04) * pow(s, 8.) * .22;
      gl_FragColor = vec4(col, 1.); }` }));
  sky.frustumCulled = false; root.add(sky);
  // light: grey from the whole sky, a little red from the sun
  root.add(new THREE.HemisphereLight(0x8a96a3, 0x57504a, 1.25));
  const sun = new THREE.DirectionalLight(0xff9a6a, 0.9); sun.position.copy(SUN_DIR).multiplyScalar(50); root.add(sun);
  return mats;
}

// ---- what lies on the road. There are no trees on the Causeway, so no leaves: what gathers here is what the place
// gives. Ash from the Dim drifts into the lee of every stump and marker; the fen sends up dead reed; the bank sheds
// its own rubble at the edges; wheels cut two tracks that hold mud and standing water; sedge roots in the joints;
// the old fence rots where it fell; and by the pack's wall, tower stone and what the pack has gnawed (new detail).
function speck(seed, cols, test) { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'), q = rng(seed * 7919 + 13);
  for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) { const n = Math.sin(i * 0.35 + seed) * Math.sin(j * 0.31 + seed * 1.7) * 0.5 + Math.sin(i * 0.9 + j * 0.7 + seed * 3) * 0.25 + (q() - 0.5) * 0.5; const k = test(i, j, n, q); if (k >= 0) { x.fillStyle = cols[Math.min(cols.length - 1, k)]; x.fillRect(i, j, 1, 1); } } return c; }
const blot = (seed, cols, ey = 1, edge = 0.8) => speck(seed, cols, (i, j, n) => { const d = Math.hypot((i - 24) / 22, (j - 24) / (22 * ey)); return d + n * 0.45 < edge ? (n > 0.12 ? 1 : n < -0.25 && cols.length > 2 ? 2 : 0) : -1; });
function strokes(seed, cols, count, len, spread) { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'), q = rng(seed * 104729 + 7); const base = q() * 3.14;
  for (let k = 0; k < count; k++) { const a = base + (q() - 0.5) * spread, L = len * (0.5 + q() * 0.6), cx = 8 + q() * 32, cy = 8 + q() * 32; x.fillStyle = cols[k % cols.length]; for (let t = -L; t <= L; t += 0.5) x.fillRect(Math.round(cx + Math.cos(a) * t), Math.round(cy + Math.sin(a) * t + Math.sin(t * 0.3) * 0.6), 1, 1); } return c; }
function bonePic(seed) { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'), q = rng(seed * 31 + 5), cols = ['#cfc8b4', '#b3ab95', '#8e8672'];
  const dot = (i, j, k) => { x.fillStyle = cols[k]; x.fillRect(Math.round(i), Math.round(j), 1, 1); };
  for (let b = 0; b < 2 + seed % 2; b++) { const a = q() * 3.14, L = 9 + q() * 8, cx = 14 + q() * 20, cy = 14 + q() * 20; for (let t = -L; t <= L; t += 0.5) for (let w = -1; w <= 1; w++) dot(cx + Math.cos(a) * t - Math.sin(a) * w, cy + Math.sin(a) * t + Math.cos(a) * w, w > 0 ? 1 : 0); for (const e of [-L, L]) for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) if (u * u + v * v < 5) dot(cx + Math.cos(a) * e + u, cy + Math.sin(a) * e + v, v > 0 ? 2 : 0); }
  for (let rb = 0; rb < 3; rb++) for (let t = 0; t < 3.1; t += 0.06) dot(10 + rb * 4 + Math.cos(t) * 7, 38 - Math.sin(t) * (6 + rb), t > 2 ? 2 : 1); return c; }
function batch(root, material) { const P = [], U = [], N = [], I = []; const quad = (a, b, c, d, n) => { const k = P.length / 3; P.push(...a, ...b, ...c, ...d); U.push(0, 0, 1, 0, 1, 1, 0, 1); for (let i = 0; i < 4; i++) N.push(...n); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  return { flat(x, z, w, d, rot, y) { const c = Math.cos(rot), s = Math.sin(rot), pt = (u, v) => [x + u * c - v * s, y, z + u * s + v * c]; quad(pt(-w / 2, d / 2), pt(w / 2, d / 2), pt(w / 2, -d / 2), pt(-w / 2, -d / 2), [0, 1, 0]); },
    up(x, y, z, w, h, lean = 0) { quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2 + lean, y + h, z - 0.15], [x - w / 2 + lean, y + h, z - 0.15], [0, 0.5, 0.86]); },
    done() { if (!I.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); root.add(new THREE.Mesh(g, material)); } }; }
function buildDebris(root) {
  const r = rng(4201), R2 = ROAD_HALF; let yy = 0.006; const y = () => (yy += 0.00004);
  const decal = (canvas) => { const t = new THREE.CanvasTexture(canvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); };
  const kinds = { ash: [1, 2, 3].map((i) => batch(root, decal(blot(i, ['#a8a49b', '#bdb9af', '#8f8b83'], 0.55)))), mud: [4, 5].map((i) => batch(root, decal(blot(i, ['#2c251e', '#3a3128', '#211b16'], 0.5)))),
    pud: [6, 7].map((i) => batch(root, decal(speck(i, ['#3a342b', '#161b1f', '#232a30', '#56616a'], (a, b, n) => { const d = Math.hypot((a - 24) / 22, (b - 24) / 11) + n * 0.3; return d < 0.62 ? (Math.abs(b - 20 - n * 3) < 1 && a > 14 && a < 30 ? 3 : n > 0.15 ? 2 : 1) : d < 0.8 ? 0 : -1; })))),
    reed: [8, 9, 10].map((i) => batch(root, decal(strokes(i, ['#8a7a4a', '#6d6238', '#a39562', '#574e30'], 13, 13, 0.9)))), chaff: [11].map((i) => batch(root, decal(strokes(i, ['#9a8b55', '#7a6d40'], 40, 3, 6)))),
    moss: [12, 13].map((i) => batch(root, decal(blot(i, ['#4e5644', '#5f6851', '#3d4436'], 0.7, 0.6)))), bone: [1, 2, 3].map((i) => batch(root, decal(bonePic(i)))) };
  const put = (k, x, z, w, d, rot) => { if (Math.abs(z) > R2 - 0.05 - Math.min(w, d) * 0.25 && !(x > -9 && x < 3 && z > 0 && z < 6.4)) return; const a = kinds[k]; a[Math.floor(r() * a.length)].flat(x, z, w, d, rot, y()); };
  const edgeZ = () => (r() < 0.5 ? -1 : 1) * (R2 - 0.25 - r() * r() * 2.4), X0 = -62, X1 = WALL_X - 1.2, anyX = () => X0 + r() * (X1 - X0);
  // moss and lichen at the edges, where no foot goes; then mud and water in the two wheel tracks
  for (let i = 0; i < 70; i++) put('moss', anyX(), (r() < 0.5 ? -1 : 1) * (R2 - 0.3 - r() * 0.7), 0.6 + r() * 1.1, 0.4 + r() * 0.5, (r() - 0.5) * 0.4);
  for (const tz of [-1.15, 1.2]) for (let x = X0; x < X1; x += 1.4 + r() * 2.6) { if (r() < 0.35) continue; const L = 1.6 + r() * 2.8; put('mud', x, tz + (r() - 0.5) * 0.25, L, 0.42 + r() * 0.3, (r() - 0.5) * 0.08); if (r() < 0.22) put('pud', x + (r() - 0.5), tz + (r() - 0.5) * 0.15, 1.0 + r() * 1.3, 0.5 + r() * 0.4, (r() - 0.5) * 0.1); }
  // ash: thin everywhere, thick along the edges, and a drift in the lee (east) of anything that stands
  for (let i = 0; i < 150; i++) put('ash', anyX(), edgeZ(), 0.8 + r() * 1.9, 0.35 + r() * 0.6, (r() - 0.5) * 0.5);
  for (let i = 0; i < 40; i++) put('ash', anyX(), (r() - 0.5) * 4.4, 0.5 + r() * 0.9, 0.3 + r() * 0.4, r() * 3);
  for (let x = X0; x < X1; x += 2.9) for (const sgn of [-1, 1]) if (r() < 0.7) put('ash', x + 0.55 + r() * 0.5, sgn * (R2 - 0.45 - r() * 0.25), 1.2 + r() * 0.9, 0.5 + r() * 0.3, (r() - 0.5) * 0.3);
  for (const mx of [-34, -12.5, 11]) { put('ash', mx + 0.7, -R2 + 0.6, 1.8, 0.8, 0.1); put('reed', mx + 0.4, -R2 + 0.75, 1.1, 1.1, r() * 3); }
  // dead reed blown up from the fen, mostly at the edges; cart chaff at the passing place
  for (let i = 0; i < 170; i++) { const e = r() < 0.75; put('reed', anyX(), e ? edgeZ() : (r() - 0.5) * 5, 0.7 + r() * 0.9, 0.7 + r() * 0.9, r() * 3); }
  for (let i = 0; i < 16; i++) put('chaff', -6.5 + r() * 6, 3.6 + r() * 2.6, 0.8 + r() * 0.8, 0.8 + r() * 0.8, r() * 3);
  for (let i = 0; i < 14; i++) { put('ash', -8 + r() * 10, 3.6 + r() * 2.6, 1 + r() * 1.5, 0.5 + r() * 0.5, r()); if (i < 5) put('mud', -8 + r() * 10, 3.8 + r() * 2, 1.2 + r(), 0.6, r() * 3); }
  // what the pack has gnawed, in front of its wall (new detail)
  for (let i = 0; i < 9; i++) put('bone', WALL_X - 1.6 - r() * r() * 7, (r() - 0.5) * 5.6, 0.7 + r() * 0.5, 0.7 + r() * 0.5, r() * 6);
  for (const a of Object.values(kinds)) for (const b of a) b.done();
  // loose stone: shed from the bank along the edges, and thick where the wall was heaped
  const stones = [], st = (x, z, s) => stones.push([x, z, s]);
  for (let i = 0; i < 260; i++) st(anyX(), edgeZ() * (r() < 0.8 ? 1 : 0.4), 0.05 + r() * r() * 0.2);
  for (let i = 0; i < 110; i++) st(WALL_X - 1.1 - r() * r() * 8, (r() - 0.5) * 2 * (R2 - 0.2), 0.06 + r() * r() * 0.3);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.6, 0.8), new THREE.MeshLambertMaterial({ color: 0xffffff }), stones.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), col = new THREE.Color();
  stones.forEach(([x, z, s], i) => { E.set((r() - 0.5) * 0.7, r() * 6.3, (r() - 0.5) * 0.7); Q.setFromEuler(E); M.compose(new THREE.Vector3(x, s * 0.22, z), Q, new THREE.Vector3(s * (1 + r()), s, s * (0.8 + r() * 0.6))); im.setMatrixAt(i, M); const g = 0.26 + r() * 0.2; col.setRGB(g * 1.04, g, g * 0.93); im.setColorAt(i, col); }); root.add(im);
  // the old fence where it fell: black rails rotting along the edges
  const rails = []; for (let x = X0 + 3; x < X1; x += 6 + r() * 9) rails.push([x, (r() < 0.5 ? -1 : 1) * (R2 - 0.35 - r() * 0.5), 1.1 + r() * 1.3, (r() - 0.5) * 0.7]);
  const rm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.09, 0.11), new THREE.MeshLambertMaterial({ color: 0x1f1b18 }), rails.length);
  rails.forEach(([x, z, L, a], i) => { E.set(0, a, (r() - 0.5) * 0.06); Q.setFromEuler(E); M.compose(new THREE.Vector3(x, 0.05, z), Q, new THREE.Vector3(L, 1, 1)); rm.setMatrixAt(i, M); }); root.add(rm);
  // sedge rooted in the joints at the edges
  const sm = [5, 6, 7].map((i) => { const t = new THREE.CanvasTexture(reedTuft(i)); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return batch(root, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xb9b19a })); });
  for (let i = 0; i < 120; i++) { const z = (r() < 0.5 ? -1 : 1) * (R2 - 0.1 - r() * r() * 0.9), k = 0.28 + r() * 0.34; sm[i % 3].up(anyX(), 0, z, k * 0.8, k * 1.1, (r() - 0.5) * 0.15); }
  for (const b of sm) b.done();
}

// ash, falling. One cloud of points that follows the camera; the shader wraps them so it never runs out.
export function buildAsh(scene) {
  const N = 900, pos = new Float32Array(N * 3), seed = new Float32Array(N); for (let i = 0; i < N; i++) { pos[i * 3] = Math.random() * 60 - 30; pos[i * 3 + 1] = Math.random() * 22; pos[i * 3 + 2] = Math.random() * 44 - 22; seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, px: { value: 2 } },
    vertexShader: `attribute float seed; uniform float t; uniform vec3 c; uniform float px; varying float a;
      void main(){ vec3 p = position; p.y = mod(p.y - t*(.5+seed*.7), 22.) - 3.; p.x = mod(p.x + t*(.35+seed*.3) + sin(t*.6+seed*30.)*.6 + 30. - c.x, 60.) - 30. + c.x; p.z = mod(p.z + 22. - c.z, 44.) - 22. + c.z;
        vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv; gl_PointSize = px * (1. + seed) * 9. / -mv.z; a = .35 + .5*seed; }`,
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.78,.76,.72, a); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); return m;
}
