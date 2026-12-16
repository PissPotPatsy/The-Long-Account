// Fire light: the look pass, V3 (sitting 118; new, by rule). Every open fire, hearth seen through a door, and lit doorway is a source;
// only the few nearest the eye are given a real light, which flickers and falls off, and every source, near or far, lays a warm glow on
// the ground about it and a halo round its flame. So the country can hold any number of fires for the cost of a few lights. The glow and
// the halo grow with the dark: faint by day, strong at night. Every colour, power and reach is new.

import * as THREE from '../vendor/three.module.js';

const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,190,120,1)'); gr.addColorStop(0.25, 'rgba(255,150,80,0.55)'); gr.addColorStop(0.6, 'rgba(200,90,40,0.16)'); gr.addColorStop(1, 'rgba(120,50,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function makeFireLight(root, { pool = 4, reach = 70 } = {}) {
  const src = [], lights = [];
  for (let i = 0; i < pool; i++) { const l = new THREE.PointLight(0xff9a50, 0, 16, 1.6); l.castShadow = false; root.add(l); lights.push(l); }
  const tex = glowTex();
  let ground = null, halo = null, built = 0;
  const C = new THREE.Color();
  function rebuild() {      // the glows on the ground (one instanced draw) and the halos (one point cloud), made again only when sources are added
    if (ground) { root.remove(ground); ground.geometry.dispose(); } if (halo) { root.remove(halo); halo.geometry.dispose(); }
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
    ground = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), src.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    src.forEach((f, i) => { p.set(f.x, f.gy + 0.06, f.z); s.set(f.glowR * 2, 1, f.glowR * 2); m.compose(p, q, s); ground.setMatrixAt(i, m); ground.setColorAt(i, C.setRGB(0, 0, 0)); });
    ground.frustumCulled = false; ground.renderOrder = 1; root.add(ground);
    const hg = new THREE.BufferGeometry(), pos = new Float32Array(src.length * 3), col = new Float32Array(src.length * 3);
    src.forEach((f, i) => pos.set([f.x, f.y - 0.3, f.z], i * 3)); hg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    halo = new THREE.Points(hg, new THREE.PointsMaterial({ map: tex, size: 2.4, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }));
    halo.frustumCulled = false; halo.renderOrder = 2; root.add(halo); built = src.length; }
  // a source: where its flame is (y the light's height), the ground under it (gy), how strong, how far its light reaches
  function add(x, y, z, { gy = y - 1.1, power = 22, dist = 16, glow = 1, color = 0xff9a50, kind = 'fire', halo: h = 1 } = {}) {
    src.push({ x, y, z, gy, power, dist, glow, glowR: kind === 'door' ? 2.6 : 4.2, color: new THREE.Color(color), kind, seed: src.length * 1.731 + 0.37, h }); }
  // each frame: the nearest few get the lights; every one flickers its glow and halo by how dark it is
  function update(t, cx, cz, dark) {
    if (!src.length) { for (const l of lights) l.intensity = 0; return; }
    if (built !== src.length) rebuild();
    const near = [];
    src.forEach((f, i) => { const fl = 0.82 + 0.1 * Math.sin(t * (7.3 + f.seed) + f.seed * 9) + 0.06 * Math.sin(t * (17.1 + f.seed * 2) + f.seed) + 0.04 * Math.sin(t * 31 + f.seed * 5);
      f.fl = f.kind === 'door' ? 0.9 + 0.1 * (fl - 0.82) : fl;
      const d = Math.hypot(f.x - cx, f.z - cz); f.d = d; if (d < reach) near.push(f);
      const k = f.glow * (0.18 + 0.82 * dark) * f.fl; ground.setColorAt(i, C.copy(f.color).multiplyScalar(k * 0.9));
      halo.geometry.attributes.color.setXYZ(i, f.color.r * k * f.h * 0.8, f.color.g * k * f.h * 0.7, f.color.b * k * f.h * 0.6); });
    ground.instanceColor.needsUpdate = true; halo.geometry.attributes.color.needsUpdate = true;
    near.sort((a, b) => a.d - b.d);
    lights.forEach((l, i) => { const f = near[i]; if (!f) { l.intensity = 0; return; } const fade = Math.min(1, (reach - f.d) / 15);
      l.position.set(f.x + Math.sin(t * 5 + f.seed) * 0.04, f.y, f.z + Math.cos(t * 4 + f.seed) * 0.04); l.color.copy(f.color); l.distance = f.dist; l.intensity = f.power * (f.fl / 0.82) * (0.9 + 0.35 * dark) * fade;      /* never weaker than a fire's own light was */ }); }
  // the nearest open fire (not a doorway) to a point, for the sound (sitting 120)
  function nearest(x, z) { let best = null, bd = 1e9; for (const s of src) { if (s.kind === 'door') continue; const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } } return best ? { x: best.x, z: best.z, d: bd, power: best.power } : null; }
  return { add, update, nearest, get count() { return src.length; } };
}
