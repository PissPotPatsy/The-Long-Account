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
