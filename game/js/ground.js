// The look pass, V2, first part (sitting 115): the ground by biome and wetness. Each country paints four ground tiles in code
// from the lore's own words for its ground, and the ground mesh blends them per vertex by wetness, slope, hollows and patchwork,
// so no flat sheet of one tile is left. Nothing is imported (O22). Every colour, stroke and count here is new.
//   fen (Z3):        peat and dead grass; black wet peat with standing water; grey ash lying; reed litter
//   Bell Road (Z2):  sheep-turf over grey stone; grey stone breaking through; grey ash and dust in hollows; pale lime-white ground
//   highland (Z1):   short grey turf; scree and grey stone; grey dust like snow; black cinder and slag
import * as THREE from '../vendor/three.module.js';
import { WXU, WX_NOISE, WX_OFF, UNI } from './wxlook.js';

const rng = (seed) => { let q = seed % 2147483647 || 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
const S = 512;
// draw a mark four times so it wraps across the tile's edges and the tile repeats without a seam
const wrap = (fn, x, y) => { for (const dx of [0, -S]) for (const dy of [0, -S]) fn(x + dx, y + dy); };
function canvas(base) { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, S, S); return [c, g]; }
const speck = (g, r, n, cols, w0, w1, h0, h1) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const x = r() * S, y = r() * S, w = w0 + r() * (w1 - w0), h = h0 + r() * (h1 - h0); wrap((a, b) => g.fillRect(a, b, w, h), x, y); } };
const blades = (g, r, n, cols, l0, l1, a0, a1, lw = 1) => { g.lineWidth = lw; for (let i = 0; i < n; i++) { g.strokeStyle = cols[i % cols.length]; const x = r() * S, y = r() * S, l = l0 + r() * (l1 - l0), a = a0 + r() * (a1 - a0); wrap((p, q) => { g.beginPath(); g.moveTo(p, q); g.lineTo(p + Math.cos(a) * l, q + Math.sin(a) * l); g.stroke(); }, x, y); } };
const blobs = (g, r, n, cols, r0, r1, alpha = 1) => { g.globalAlpha = alpha; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const x = r() * S, y = r() * S, rx = r0 + r() * (r1 - r0), ry = rx * (0.5 + r() * 0.5), rot = r() * 3; wrap((p, q) => { g.beginPath(); g.ellipse(p, q, rx, ry, rot, 0, 6.283); g.fill(); }, x, y); } g.globalAlpha = 1; };
const stones = (g, r, n, cols, r0, r1) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, rr = r0 + r() * (r1 - r0), k = 5 + Math.floor(r() * 3), pts = []; for (let j = 0; j < k; j++) { const a = j / k * 6.283 + r() * 0.5, d = rr * (0.7 + r() * 0.4); pts.push([Math.cos(a) * d, Math.sin(a) * d * 0.8]); }
  const col = cols[i % cols.length]; wrap((p, q) => { g.fillStyle = 'rgba(20,18,16,0.45)'; g.beginPath(); pts.forEach(([a, b], j) => (j ? g.lineTo : g.moveTo).call(g, p + a + 1.5, q + b + 2)); g.fill(); g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], j) => (j ? g.lineTo : g.moveTo).call(g, p + a, q + b)); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(p - rr * 0.25, q - rr * 0.25, rr * 0.4, rr * 0.25, 0, 0, 6.283); g.fill(); }, x, y); } };

// ---- the fen
function fenPeat() { const [c, g] = canvas('#3a3427'), r = rng(1501);      // peat and the dead grass laid flat by the wind
  blobs(g, r, 60, ['#2e2a20', '#463f2e', '#332e23'], 14, 40, 0.5); speck(g, r, 3200, ['#2a271f', '#454030', '#322e24', '#4d4a34', '#26241d'], 1, 5, 1, 3);
  blades(g, r, 2600, ['#6b6a40', '#585a36', '#7a744a', '#4a4c30', '#8a8256'], 4, 12, -0.55, 0.0); blades(g, r, 500, ['#9a8e60', '#a49868'], 5, 14, -0.4, -0.1);
  speck(g, r, 300, ['#1e1b16'], 2, 4, 2, 4); return c; }
function fenWet() { const [c, g] = canvas('#1d1b17'), r = rng(1502);      // black wet peat, water standing in the cuts and hoof-holes
  blobs(g, r, 80, ['#24211b', '#17150f', '#2b2720'], 10, 34, 0.7); speck(g, r, 1800, ['#2a2620', '#12110e', '#332f26'], 1, 4, 1, 3);
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, rx = 8 + r() * 26, ry = rx * (0.4 + r() * 0.4), rot = r() * 3; wrap((p, q) => { g.fillStyle = '#2a3236'; g.beginPath(); g.ellipse(p, q, rx, ry, rot, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(150,160,158,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(p, q - 1, rx * 0.9, ry * 0.8, rot, 3.3, 5.6); g.stroke(); }, x, y); }      // standing water, the sky's grey in it
  blades(g, r, 700, ['#6a6640', '#7e7650', '#5a5838'], 6, 18, -0.9, 0.9); return c; }
function ash(seed, base, cols) { const [c, g] = canvas(base), r = rng(seed);      // grey ash lying, soft, in drifts; a few stems through it
  blobs(g, r, 120, cols, 12, 50, 0.35); speck(g, r, 2600, cols, 1, 3, 1, 2); blades(g, r, 240, ['rgba(70,66,50,0.6)', 'rgba(90,86,60,0.5)'], 3, 8, -1.2, -0.4);
  for (let i = 0; i < 50; i++) { const x = r() * S, y = r() * S; g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; wrap((p, q) => { g.beginPath(); g.moveTo(p, q); g.quadraticCurveTo(p + 20, q - 6, p + 40, q); g.stroke(); }, x, y); }      // wind ripples in it
  return c; }
function fenReed() { const [c, g] = canvas('#4a4430'), r = rng(1504);      // reed litter: last year's reed broken and laid every way
  speck(g, r, 1200, ['#3e3826', '#4a432e'], 1, 4, 1, 3); blades(g, r, 2200, ['#7e7250', '#948660', '#6e6446', '#8a7e58', '#a09268'], 8, 26, 0, 6.28, 1.6); blades(g, r, 600, ['#3a3424'], 8, 22, 0, 6.28, 1); return c; }

// ---- the uplands
function turf(seed, base, cols, bl) { const [c, g] = canvas(base), r = rng(seed);      // short sheep-turf, grey with ash, stone showing through
  blobs(g, r, 70, cols.slice(0, 3), 14, 44, 0.45); speck(g, r, 3400, cols, 1, 3, 1, 2); blades(g, r, 2600, bl, 2, 6, -2.0, -1.2);
  stones(g, r, 40, ['#8a8780', '#77746d', '#9a978f'], 2, 5); return c; }
function scree(seed, base, cols) { const [c, g] = canvas(base), r = rng(seed);      // grey stone breaking through: slabs, scree, the turf in the cracks
  stones(g, r, 160, cols, 6, 18); stones(g, r, 420, cols, 2, 6); blades(g, r, 500, ['#6e7050', '#5c5e44'], 2, 5, -2.0, -1.2); return c; }
function lime() { const [c, g] = canvas('#b8b2a2'), r = rng(2504);      // pale ground where lime has been spilt and trodden for a hundred years
  blobs(g, r, 90, ['#c8c2b2', '#a8a292', '#d6d0c0'], 10, 40, 0.5); speck(g, r, 2600, ['#9a9484', '#d8d2c4', '#8a8474', '#e2dccc'], 1, 3, 1, 2); stones(g, r, 90, ['#d8d2c4', '#b0aa9a'], 2, 6); blades(g, r, 300, ['#7a7a58'], 2, 5, -2, -1.2); return c; }
function cinder() { const [c, g] = canvas('#22201e'), r = rng(1505);      // black cinder and slag, glassy where it caught the light
  speck(g, r, 4200, ['#181716', '#2e2c29', '#3a3632', '#121110'], 1, 4, 1, 4); stones(g, r, 200, ['#2c2a27', '#3a3530', '#1c1a18', '#4a3a30'], 2, 7);
  for (let i = 0; i < 260; i++) { const x = r() * S, y = r() * S; g.fillStyle = ['rgba(140,150,160,0.5)', 'rgba(120,90,70,0.5)'][i % 2]; wrap((p, q) => g.fillRect(p, q, 1.5, 1.5), x, y); } return c; }

const SETS = {
  fen: () => [fenPeat(), fenWet(), ash(1503, '#5c5850', ['#6a665e', '#545048', '#76726a', '#4a4640']), fenReed()],
  z2: () => [turf(2501, '#6a6a56', ['#76765e', '#5e5f4c', '#80806a', '#56574a', '#8a8a78'], ['#8a8a62', '#767c54', '#98946a', '#6a6e4c']), scree(2502, '#5a5850', ['#8a8780', '#77746d', '#9a978f', '#6a6760', '#a4a098']), ash(2503, '#8a867e', ['#9a968e', '#7a766e', '#aaa69e', '#6e6a62']), lime()],
  z1: () => [turf(1601, '#5e5f52', ['#6a6b5a', '#56574a', '#74745e', '#4e4f44', '#7e7e6c'], ['#7a7c5a', '#6a6e4e', '#86845e', '#5c604a']), scree(1602, '#4e4c46', ['#7a7772', '#67645e', '#8a8780', '#5a5752', '#949089']), ash(1603, '#8e8b84', ['#a09c94', '#7e7a72', '#b0aca4', '#72706a']), cinder()],
};
// the four tiles for a country, as mipmapped textures that repeat: read close they are fine-grained, read far they do not shimmer
export function groundMaps(key, aniso = 4) { const set = (SETS[key] || SETS.z2)(); return set.map((cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; return t; }); }
// a Lambert material that blends the four tiles by a per-vertex weight (attribute gmix: tiles 1 to 3; tile 0 takes what is left).
// A second, larger scale of the base tile is laid over it at a slant, so the repeat cannot be read across a field.
export function groundMaterial(maps, opts = {}) { const [t0, t1, t2, t3] = maps, m = new THREE.MeshLambertMaterial({ map: t0, vertexColors: true, ...opts }); m.userData.ground = true;
  m.onBeforeCompile = (sh) => { sh.uniforms.gm1 = { value: t1 }; sh.uniforms.gm2 = { value: t2 }; sh.uniforms.gm3 = { value: t3 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 gmix;\nvarying vec3 vGmix;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvGmix = gmix;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D gm1;\nuniform sampler2D gm2;\nuniform sampler2D gm3;\nvarying vec3 vGmix;')
      .replace('#include <map_fragment>', [
        'vec2 gu = vMapUv; vec2 gu2 = mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.37 + 0.31;',
        'vec3 w = clamp(vGmix, 0.0, 1.0); float w0 = max(0.0, 1.0 - w.x - w.y - w.z);',
        'vec4 c0 = vec4(0.0), c1 = vec4(0.0), c2 = vec4(0.0), c3 = vec4(0.0);',      /* a tile is read only where it lies */
        'if (w0 > 0.01) c0 = texture2D(map, gu) * 0.7 + texture2D(map, gu2) * 0.3;',
        'if (w.x > 0.01) c1 = texture2D(gm1, gu); if (w.y > 0.01) c2 = texture2D(gm2, gu2 * 1.7); if (w.z > 0.01) c3 = texture2D(gm3, gu);',
        'vec4 gcol = (c0 * w0 + c1 * w.x + c2 * w.y + c3 * w.z) / max(0.001, w0 + w.x + w.y + w.z);',
        'diffuseColor *= gcol;'].join('\n'));
    if (!WX_OFF) groundWx(sh); };
  m.customProgramCacheKey = () => WX_OFF ? 'ground4' : 'ground6'; return m; }
// V4 (sitting 119): the weather on the ground. Wet darkens it; standing water gathers where it is level and low (the fen's
// wet ground, the hollows' ash and dust) and shows the sky, broken by the wind; ash settles on what is level and is washed off.
// GROUND_HOL: how much each tile (1 to 3) is a hollow, per country. New.
export const GROUND_HOL = { value: new THREE.Vector3(0, 1, 0) };
export const GROUND_HOL_BY = { fen: [1, 0.6, 0.2], z2: [0, 1, 0], z1: [0, 1, 0.3] };
// V5 (sitting 122): the bank at the water's edge: wet and dark a hand or two above the water, a scum line at it. The level and the
// box it holds in (x0, z0, x1, z1) are set per country (the fen's water; Hollowmere's lake in the uplands).
export const GROUND_WET = { sel: { value: new THREE.Vector2(1, 0) } };      // O56: x 1 where the base ground is peat (the fen), 0 where turf; y 1 where the first tile is stone (the uplands)
export const GROUND_WATER = { lv: { value: -1e4 }, box: { value: new THREE.Vector4(-1e6, -1e6, 1e6, 1e6) } };
function groundWx(sh) { for (const k in WXU) sh.uniforms[k] = WXU[k]; sh.uniforms.uHol = GROUND_HOL; sh.uniforms.uWetSel = GROUND_WET.sel; sh.uniforms.uWLv = GROUND_WATER.lv; sh.uniforms.uWBox = GROUND_WATER.box;
  sh.vertexShader = 'varying vec3 vGwP;\nvarying float vGwN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvGwP = (modelMatrix * vec4(transformed, 1.0)).xyz; vGwN = normalize(mat3(modelMatrix) * objectNormal).y;');
  sh.fragmentShader = UNI + 'uniform vec3 uHol;\nuniform vec2 uWetSel;\nuniform float uWLv;\nuniform vec4 uWBox;\nvarying vec3 vGwP;\nvarying float vGwN;\n' + WX_NOISE
    + sh.fragmentShader.replace('diffuseColor *= gcol;', `diffuseColor *= gcol;
      float gPud = 0.0;
      {
        float fl = smoothstep(0.9, 0.985, vGwN), hol = clamp(dot(w, uHol), 0.0, 1.0);
        float uWetG = mix(uWetT.y, uWetT.z, uWetSel.x); uWetG = mix(uWetG, uWetT.x, clamp(w.x, 0.0, 1.0) * uWetSel.y); uWetG = mix(uWetG, uWetT.z, hol * 0.7);      /* the wet by the ground: peat and hollows hold it, stone sheds it */
        float an = wxN(vGwP.xz * 0.21 + 3.1) * 0.6 + wxN(vGwP.xz * 0.83 + 11.7) * 0.4;
        float ak = uAshS * smoothstep(0.55, 0.9, vGwN) * smoothstep(0.68 - 0.1 * uAshS - 0.08 * hol, 0.86 - 0.1 * uAshS - 0.08 * hol, an);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.335, 0.32) * (1.0 - 0.45 * uWetG), ak * 0.36);      /* ash lying */
        diffuseColor.rgb *= 1.0 - uWetG * (0.28 + 0.14 * hol);      /* wet ground is darker */
        float pn = wxN(vGwP.xz * 0.09) * 0.55 + wxN(vGwP.xz * 0.31 + 7.0) * 0.3 + wxN(vGwP.xz * 1.3 + 2.0) * 0.15;
        float lv = 0.74 - 0.1 * hol - 0.04 * uWetG;
        gPud = uWetG * fl * (0.25 + 0.75 * hol) * smoothstep(lv, lv + 0.03, pn);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.034, 0.038), gPud * 0.88);      /* standing water */
        if (vGwP.x > uWBox.x && vGwP.x < uWBox.z && vGwP.z > uWBox.y && vGwP.z < uWBox.w) { float above = vGwP.y - uWLv;
          diffuseColor.rgb *= 1.0 - 0.38 * smoothstep(0.75, 0.0, above) * step(-0.3, above);      /* the wet bank */
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.27, 0.26, 0.21), smoothstep(0.09, 0.0, abs(above - 0.03)) * (0.45 + 0.35 * wxN(vGwP.xz * 1.6 + 2.0))); }      /* the scum line */
      }`).replace('#include <opaque_fragment>', `{
        float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normalize(normal)), 0.0, 1.0), 3.0);
        float rip = 0.7 + 0.6 * wxN(vGwP.xz * (2.0 + 2.0 * uWind.z) + uWind.xy * uWxT * (0.6 + 2.5 * uWind.z));      /* ruffled by the wind */
        outgoingLight = mix(outgoingLight, uSky * rip, gPud * (0.3 + 0.45 * fr));
      }
      #include <opaque_fragment>`); }
