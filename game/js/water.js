// The look pass, V5 (sitting 122): water. Every number here is new.
//   The ground's height is drawn once from above into a texture, so any water can know how deep it is at any point:
//   peat-brown where it is shallow and black where it is deep in the fen, grey-green in the uplands; a pale scum line
//   where it meets the bank; and, on water with no mirror, the banks behind it shown dimly by reading the heights.
//   The wind (wxlook.js) drives the ripples, so the water and the reeds agree: a mirror in the Calm, choppy in the red wind.
//   Sleet rings it while it falls. The fen's meres keep their mirror (post.js), now with all of this; the upland waters
//   (Hollowmere, the sumps) get a still-water material of their own.
// `?oldwater` draws the water as it was.
import * as THREE from '../vendor/three.module.js';
import { WXU, WX_NOISE } from './wxlook.js';

export const OLDWATER = typeof location !== 'undefined' && /[?&]oldwater\b/.test(location.search);
// shared: the heights texture and its box (x0, z0, x1, z1), the sleet's share, and the sky the hour gives (region.js writes these)
export const WATERU = { hMap: { value: null }, hBox: { value: new THREE.Vector4(0, 0, 1, 1) }, hOn: { value: 0 }, uSleet: { value: 0 },
  skyLo: { value: new THREE.Vector3(0.05, 0.062, 0.072) }, skyHi: { value: new THREE.Vector3(0.3, 0.19, 0.13) } };

// the ground's heights, from above. Only the ground meshes are drawn (their material is marked ground: ground.js).
export function bakeHeights(renderer, root, box, size = 1024) {
  const [x0, z0, x1, z1] = box, meshes = []; root.traverse((o) => { if (o.isMesh && o.material && o.material.userData && o.material.userData.ground) meshes.push(o); });
  if (!meshes.length) return null; root.updateMatrixWorld(true);
  const gl = renderer.getContext(), float = !!(renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
  const rt = new THREE.WebGLRenderTarget(size, size, { type: renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  if (!float) return null;
  const mat = new THREE.ShaderMaterial({ vertexShader: 'varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(vY, 0.0, 0.0, 1.0); }', side: THREE.DoubleSide });
  const sc = new THREE.Scene(); for (const m of meshes) { const c = new THREE.Mesh(m.geometry, mat); c.matrixAutoUpdate = false; c.matrix.copy(m.matrixWorld); c.matrixWorld.copy(m.matrixWorld); c.frustumCulled = false; sc.add(c); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, cam = new THREE.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 1, 6000);
  cam.position.set(cx, 3000, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(true);      // screen right is east, screen up is north (−z)
  const prevT = renderer.getRenderTarget(), prevC = renderer.getClearColor(new THREE.Color()), prevA = renderer.getClearAlpha(), prevClip = renderer.clippingPlanes;
  renderer.clippingPlanes = []; renderer.setRenderTarget(rt); renderer.setClearColor(new THREE.Color(-1000, 0, 0), 1); renderer.clear(); renderer.render(sc, cam);
  renderer.setRenderTarget(prevT); renderer.setClearColor(prevC, prevA); renderer.clippingPlanes = prevClip; mat.dispose();
  WATERU.rt = rt; WATERU.hMap.value = rt.texture; WATERU.hBox.value.set(x0, z0, x1, z1); WATERU.hOn.value = 1; return { rt, meshes: meshes.length, size }; }

// GLSL shared by both waters: the ground's height under a point (−1000 where none was drawn), ripples, sleet rings
export const WATER_GLSL = `
uniform sampler2D hMap; uniform vec4 hBox; uniform float hOn; uniform float uSleet;
float wHgt(vec2 p) { vec2 uv = vec2((p.x - hBox.x) / (hBox.z - hBox.x), (hBox.w - p.y) / (hBox.w - hBox.y)); if (hOn < 0.5 || uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return -1000.0; return texture2D(hMap, uv).r; }
float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// rings where sleet strikes: a fine grid of cells, each struck on its own beat
float wRings(vec2 p, float t) { float s = 0.0; for (int k = 0; k < 2; k++) { vec2 q = p / (1.1 + 0.6 * float(k)) + float(k) * 7.3, c = floor(q), f = fract(q) - 0.5; float h = wHash(c), ph = fract(t * (1.1 + 0.5 * h) + h);
  vec2 o = (vec2(wHash(c + 3.1), wHash(c + 7.7)) - 0.5) * 0.5; float r = abs(length(f + o) - ph * 0.4); s += smoothstep(0.03, 0.0, r) * (1.0 - ph) * step(0.35, h); } return s; }
`;

// still water with no mirror: the uplands' lake and sumps. The sky by the angle, the banks behind shown dimly from the heights,
// ripples by the wind, colour by depth, a scum line at the edge, sleet rings. Fogged as the scene is.
export function stillWater({ level, deep = [0.03, 0.045, 0.042], shallow = [0.055, 0.065, 0.05], bank = [0.035, 0.038, 0.032], alpha = 0.92 } = {}) {
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uLevel: { value: level }, uDeep: { value: new THREE.Vector3(...deep) }, uShallow: { value: new THREE.Vector3(...shallow) }, uBank: { value: new THREE.Vector3(...bank) }, uAlpha: { value: alpha } }]);
  for (const k in WATERU) u[k] = WATERU[k]; u.uWind = WXU.uWind; u.uWxT = WXU.uWxT;
  const m = new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uLevel, uAlpha, uWxT; uniform vec3 uDeep, uShallow, uBank, uWind; uniform vec3 skyLo, skyHi; varying vec3 vW;
      ${WATER_GLSL}${WX_NOISE}
      #include <fog_pars_fragment>
      void main(){ vec3 V = normalize(cameraPosition - vW); float wz = uWind.z, t = uWxT;
        vec2 adv = uWind.xy * t * (0.25 + 1.6 * wz); vec2 q = vW.xz;
        float a = wxN(q * 0.9 - adv) - 0.5, b = wxN(q * 2.3 - adv * 1.7 + 4.0) - 0.5, c = wxN(q * 6.0 - adv * 2.6 + 9.0) - 0.5;      /* ripples running down the wind */
        float amp = 0.04 + 0.5 * wz; vec3 N = normalize(vec3((a + b * 0.6 + c * 0.3) * amp, 1.0, (b - a * 0.4 + c * 0.3) * amp));
        float fres = 0.04 + 0.96 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
        vec3 sky = mix(skyLo, skyHi, clamp(1.0 - V.y * 1.4, 0.0, 1.0)) * (0.9 + 0.2 * a) * 0.5;      /* the sky as dark water gives it back */
        vec2 dir = normalize(vW.xz - cameraPosition.xz + vec2(1e-4)); float bk = 0.0;      /* what stands beyond, mirrored: the banks, read from the heights */
        for (int i = 1; i <= 4; i++) { float k = float(i * i) * 2.5; float h = wHgt(vW.xz + dir * k + N.xz * 2.0); if (h > -50.0) bk = max(bk, clamp((h - uLevel) / (k * 0.4), 0.0, 1.0)); }
        vec3 refl = mix(sky, uBank, bk * 0.85);
        float gh = wHgt(vW.xz), dep = gh > -50.0 ? max(0.0, uLevel - gh) : 4.0;
        vec3 body = mix(uShallow, uDeep, smoothstep(0.05, 2.5, dep));
        vec3 col = mix(body, refl, clamp(fres * 1.1 + 0.1, 0.0, 0.8));
        float scum = smoothstep(0.07, 0.0, dep) * (0.4 + 0.6 * wxN(q * 1.7 + 2.0)); col = mix(col, vec3(0.24, 0.24, 0.2), scum * 0.5);      /* a scum line at the edge */
        col += vec3(0.07, 0.075, 0.08) * wRings(q, t) * uSleet;
        gl_FragColor = vec4(col, uAlpha * mix(0.82, 1.0, smoothstep(0.0, 0.6, dep)));
        #include <fog_fragment>
      }` });
  m.userData.water = true; return m; }
