// The look pass, V4 (sitting 119): the weather as a system on the ground, not only in the air. Every number here is new.
//   wind   moves the reeds, sedges, tufts, twigs and flowers by a sway in their vertex shaders, from the north-west as the
//          lore's drifts lie, strongest in the red wind (squall) and nearly still in the Calm;
//   wet    the ground and the stone darken while sleet falls and dry after it, slowly in the cold, fast in the wind;
//          standing water gathers in the hollows and the fen's wet ground as puddles that show the sky;
//   ash    settles while it falls, greying level ground, wall tops and roofs, and is washed off by the wet and blown by the wind;
//   mist   lies low: a height fog that fills the ground below where the party stands, thick in the miasma and at dawn,
//          thin in ashfall, gone in the red wind.
// The weathers still follow one another by the old rhyme every few minutes (weather.js); this file only draws what they leave.
// `?oldwx` draws the weather as it was before (nothing here is installed).
import * as THREE from '../vendor/three.module.js';

export const WX_OFF = /[?&]oldwx\b/.test(typeof location !== 'undefined' ? location.search : '');
// shared uniforms: every patched material reads the same objects, so one write a frame moves them all
export const WXU = {
  uWxT: { value: 0 },
  uWind: { value: new THREE.Vector3(0.7071, 0.7071, 0) },      // x, z: where it blows to; z: strength 0 to 1
  uWet: { value: 0 }, uAshS: { value: 0 },                      // wetness and settled ash, 0 to 1 (outdoors only)
  uWetT: { value: new THREE.Vector3(0, 0, 0) },                // O56: the wet by the ground it lies on: fast (stone, boards, roofs), mid (turf, wood), slow (peat, mud, hollows)
  uHf: { value: new THREE.Vector4(0, 0, 6, 0) },               // height fog: strength, the level it lies below, its depth in metres
  uHfC: { value: new THREE.Color(0x8a8e90) },
  uSky: { value: new THREE.Color(0x6a7076) },                   // what a puddle shows
};
if (typeof window !== 'undefined') window.__wxu = WXU;
export const WX_NOISE = `
#ifndef WX_NOISE_IN
#define WX_NOISE_IN
float wxH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float wxN(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(wxH(i), wxH(i + vec2(1.0, 0.0)), u.x), mix(wxH(i + vec2(0.0, 1.0)), wxH(i + vec2(1.0, 1.0)), u.x), u.y); }
#endif
`;
// declared once however many patches a material takes (guarded)
export const UNI = '#ifndef WX_UNI_IN\n#define WX_UNI_IN\nuniform float uWxT;\nuniform vec3 uWind;\nuniform float uWet;\nuniform vec3 uWetT;\nuniform float uAshS;\nuniform vec4 uHf;\nuniform vec3 uHfC;\nuniform vec3 uSky;\n#endif\n';
const bindAll = (sh) => { for (const k in WXU) sh.uniforms[k] = WXU[k]; };

// ---- wind: a plant bends from its foot, the tip most, each clump on its own beat and the gusts running across the field
export function sway(m, stiff = 1, maxH = 1.6) {
  if (WX_OFF || !m || m.userData.sway) return m; m.userData.sway = true;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, rd) => { if (prev) prev(sh, rd); bindAll(sh); sh.uniforms.uSwK = { value: 0.22 / stiff }; sh.uniforms.uSwH = { value: maxH };
    const pv = THREE.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', `{
      float sy = 1.0; vec3 b0 = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      #ifdef USE_INSTANCING
        sy = length(instanceMatrix[1].xyz); b0 += instanceMatrix[3].xyz;
      #endif
      float h = min(max(position.y, 0.0) * sy, uSwH), ph = wxH(floor(b0.xz * 3.0));
      float gust = 0.55 + 0.45 * sin(uWxT * 0.9 - dot(b0.xz, uWind.xy) * 0.11);      /* a gust is a band that runs down the wind */
      float flut = sin(uWxT * (2.1 + ph * 1.7) + ph * 40.0) * (0.35 + 0.4 * uWind.z);
      float b = uSwK * h * h * uWind.z * (gust + flut * 0.45);
      vec2 crs = vec2(-uWind.y, uWind.x) * sin(uWxT * 1.3 + ph * 21.0) * 0.18 * b;
      mvPosition.xz += uWind.xy * b + crs; mvPosition.y -= 0.35 * b * b / max(0.2, h);
    }
    mvPosition = modelViewMatrix * mvPosition;`);
    sh.vertexShader = UNI + 'uniform float uSwK;\nuniform float uSwH;\n' + WX_NOISE + sh.vertexShader.replace('#include <project_vertex>', pv); };
  const key0 = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  m.customProgramCacheKey = () => key0() + '|sway1'; m.needsUpdate = true; return m; }

// ---- mist that lies low, and a general wetness for whatever has no wet of its own (wood, cloth, people, iron)
function patchScene(m) {
  if (m.userData.wxS || m.isShaderMaterial || m.isRawShaderMaterial || m.isSpriteMaterial || !m.fog) return false; m.userData.wxS = true;
  const lit = (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial) && !m.transparent && !m.userData.weathered && !m.userData.ground;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, rd) => { if (prev) prev(sh, rd);
    if (!sh.vertexShader.includes('#include <project_vertex>') || !sh.fragmentShader.includes('#include <fog_fragment>')) return;
    bindAll(sh);
    sh.vertexShader = 'varying vec3 vHfP;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 hq = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          hq = instanceMatrix * hq;
        #endif
        vHfP = (modelMatrix * hq).xyz; }`);
    let f = UNI + 'varying vec3 vHfP;\n' + WX_NOISE + sh.fragmentShader.replace('#include <fog_fragment>', `#include <fog_fragment>
      #ifdef USE_FOG
      if (uHf.x > 0.001) { float hd = smoothstep(0.0, uHf.z, uHf.y - vHfP.y);
        float dr = wxN(vHfP.xz * 0.035 + uWind.xy * uWxT * 0.05) * 0.6 + wxN(vHfP.xz * 0.11 - uWxT * 0.02) * 0.4;      /* it drifts down the wind */
        float hk = uHf.x * hd * (0.45 + 0.9 * dr) * (1.0 - exp(-max(0.0, vFogDepth - 10.0) * 0.05));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHfC, clamp(hk, 0.0, 0.9)); }
      #endif`);
    if (lit && f.includes('#include <color_fragment>')) f = f.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.3 * uWet;');      /* wet things are darker */
    const pud = m.userData.puddle || 0;      // a road or a track: water stands in its ruts and dips
    if (lit && pud && f.includes('#include <opaque_fragment>')) f = f.replace('#include <color_fragment>', `#include <color_fragment>
      float wPud = 0.0;
      { vec2 rq = vHfP.xz; float pn = wxN(rq * 0.23) * 0.5 + wxN(rq * 0.71 + 5.0) * 0.3 + wxN(rq * 2.3 + 1.0) * 0.2;
        float wPw = ${pud === 2 ? 'uWetT.z' : 'uWetT.y'}; float lv = 0.74 - ${(0.1 * pud).toFixed(3)} - 0.05 * wPw; wPud = wPw * smoothstep(lv, lv + 0.03, pn);      /* a track's ruts hold water longest */
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.034, 0.038), wPud * 0.85); }`).replace('#include <opaque_fragment>', `{
        float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normalize(normal)), 0.0, 1.0), 3.0);
        float rip = 0.7 + 0.6 * wxN(vHfP.xz * (2.0 + 2.0 * uWind.z) + uWind.xy * uWxT * (0.6 + 2.5 * uWind.z));
        outgoingLight = mix(outgoingLight, uSky * rip, wPud * (0.3 + 0.45 * fr)); }
      #include <opaque_fragment>`);
    sh.fragmentShader = f; };
  const key0 = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  const pk = m.userData.puddle ? 'p' + m.userData.puddle : ''; m.customProgramCacheKey = () => key0() + '|wxs2' + (lit ? 'w' : '') + pk; m.needsUpdate = true; return true; }
export function wxScene(root) { if (WX_OFF) return 0; let n = 0; root.traverse((o) => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && patchScene(m)) n++; }); return n; }

// ---- cloth (sitting 136, shortfall 10; new): hung cloth swings from its line on the same wind, each piece about its top edge.
// A vertex's 'aHang' is how many metres it hangs below its line (0 on the line itself); the swing is an angle the wind sets,
// with the gusts running down the wind, a quicker flutter of its own, and a ripple running down the cloth. Still in the Calm,
// lifted half out in the red wind. `?oldcloth` leaves it hanging straight.
export const CLOTH_OFF = WX_OFF || /[?&]oldcloth\b/.test(typeof location !== 'undefined' ? location.search : '');
export function flap(m, k = 1) {
  if (CLOTH_OFF || !m || m.userData.flap) return m; m.userData.flap = true;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, rd) => { if (prev) prev(sh, rd); bindAll(sh); sh.uniforms.uFlK = { value: k };
    const pv = THREE.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', `{
      float hg = aHang;
      if (hg > 0.001) {
        vec2 wp = mvPosition.xz; float ph = wxN(wp * 0.7);
        float gust = 0.55 + 0.45 * sin(uWxT * 0.9 - dot(wp, uWind.xy) * 0.11);
        float flut = sin(uWxT * (3.1 + ph * 2.0) + ph * 30.0 + dot(wp, vec2(2.3, 1.7)));
        float th = uWind.z * uFlK * (0.95 * gust + 0.35 * flut) + 0.03 * sin(uWxT * 0.7 + ph * 9.0);
        th += 0.12 * uWind.z * sin(uWxT * 7.0 - hg * 6.0 + ph * 13.0);      /* the ripple running down the cloth */
        th = clamp(th, -0.25, 1.25);
        mvPosition.xz += uWind.xy * hg * sin(th); mvPosition.y += hg * (1.0 - cos(th));
      }
    }
    mvPosition = modelViewMatrix * mvPosition;`);
    sh.vertexShader = UNI + 'uniform float uFlK;\nattribute float aHang;\n' + WX_NOISE + sh.vertexShader.replace('#include <project_vertex>', pv); };
  const key0 = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  m.customProgramCacheKey = () => key0() + '|flap1'; m.needsUpdate = true; return m; }

// ---- the state: how wet, how much ash lies, which way the wind, where the mist lies. Called once a frame with the weather's
// shares (0 to 1 of each of the six), the hour (or null), and whether the party is under a roof.
const WIND = { ashfall: 0.32, miasma: 0.1, sleet: 0.62, hoarfrost: 0.16, squall: 1.0, calm: 0.03 };
const MIST = { ashfall: 0.16, miasma: 0.85, sleet: 0.34, hoarfrost: 0.45, squall: 0.0, calm: 0.3 };
export class WxState {
  constructor() { this.wet = -1; this.wetT = [-1, -1, -1]; this.dryS = null; this.ash = -1; this.wind = 0; this.ang = 0; this.base = null; this.baseT = 0; }
  update(dt, t, sh, hour, indoors, groundAt, fogCol) { if (WX_OFF) return;
    const wetT = Math.max(sh('sleet'), 0.3 * sh('miasma'), 0.18 * sh('hoarfrost')), ashT = Math.min(1, sh('ashfall') + 0.35 * sh('squall') + 0.3 * sh('miasma') + 0.25 * sh('calm'));
    if (this.wet < 0) { this.wet = wetT; this.ash = ashT * (1 - wetT); }      // a scene opens on the weather as it already is
    const dry = (1 / 300) * (1 + 3 * sh('squall') + 0.8 * sh('ashfall') - 0.7 * sh('hoarfrost'));
    this.wet += this.wet < wetT ? Math.min(wetT - this.wet, dt / 30) : -Math.min(this.wet - wetT, dt * dry);
    if (this.dryS) { const D = this.dryS, f = Object.keys(D.by_weather).reduce((v, k) => v + D.by_weather[k] * sh(k), 0) / Math.max(0.001, Object.keys(D.by_weather).reduce((v, k) => v + sh(k), 0));      /* O56: each ground dries at its own pace, the weather setting how fast */
      ['fast', 'mid', 'slow'].forEach((g, i) => { const w = this.wetT[i] < 0 ? wetT : this.wetT[i]; this.wetT[i] = w < wetT ? Math.min(wetT, w + dt / 30) : Math.max(wetT, w - dt * f / D[g].seconds); });
      this.wet = this.wetT[1]; }
    const wash = this.wet * 0.02 + sh('squall') * 0.01;
    this.ash += this.ash < ashT ? Math.min(ashT - this.ash, dt / 150) : 0; this.ash = Math.max(0, this.ash - dt * wash);
    let w = 0, m = 0; for (const k in WIND) { const s = sh(k); w += WIND[k] * s; m += MIST[k] * s; }
    this.wind += (w - this.wind) * Math.min(1, dt * 0.5);
    this.ang = Math.sin(t * 0.021) * 0.35 + Math.sin(t * 0.0073 + 1.3) * 0.2;      // it backs and veers a little about the north-west
    const a = Math.PI / 4 + this.ang; WXU.uWind.value.set(Math.cos(a), Math.sin(a), this.wind);
    if (hour != null) { const h = hour; m += 0.4 * Math.max(0, 1 - Math.abs(h - 6.5) / 2.5) + 0.12 * (h < 5 || h > 21 ? 1 : 0) - 0.1 * Math.max(0, 1 - Math.abs(h - 14) / 3); }      // dawn mist; a little at night; the afternoon burns it thin
    m *= 1 - 0.85 * Math.min(1, this.wind);
    WXU.uWxT.value = t; WXU.uWet.value = indoors ? 0 : this.wet; if (this.wetT[0] >= 0) WXU.uWetT.value.set(...this.wetT.map((v) => indoors ? 0 : v)); else WXU.uWetT.value.set(this.wet, this.wet, this.wet); WXU.uAshS.value = indoors ? 0 : this.ash;
    // the level the mist lies under: the ground about the party, so it fills what is lower; smoothed so it does not jump
    if (groundAt && (this.base === null || t - this.baseT > 0.5)) { this.baseT = t; const g = groundAt(); if (g != null) this.base = this.base === null || Math.abs(g - this.base) > 6 ? g : this.base + (g - this.base) * 0.25; }
    WXU.uHf.value.set(indoors ? 0 : Math.max(0, m), (this.base || 0) + 0.3 + 0.9 * sh('miasma'), 4 + 5 * sh('miasma'), 0);
    if (fogCol) { WXU.uHfC.value.copy(fogCol).lerp(new THREE.Color(0xa4a8a8), 0.35); WXU.uSky.value.copy(fogCol).multiplyScalar(1.15).lerp(new THREE.Color(0x5c6268), 0.3); }
    if (typeof window !== 'undefined' && window.__wxdbg) window.__wxdbg(WXU);      // for the stills: hold a value
  }
}
