// How a frame is made: the world mirrored into the meres, the world itself, then depth of field,
// bloom and the grade. All of it is written here; nothing but three.js itself is borrowed.
// Sitting 100 (O54): ambient occlusion from the depth (where a foot meets the ground, a stone the grass, a wall the road, the light
// is less), edge smoothing (the frame is drawn without the GPU's own), and a grade of each country's own. ?noao turns the first off.
import * as THREE from '../vendor/three.module.js';
import { WATER_Y } from './world.js';
import { WATERU, WATER_GLSL, OLDWATER } from './water.js';
const OLDPALE = typeof location !== 'undefined' && /[?&]oldpale\b/.test(location.search);      // sitting 130: ?oldpale keeps still water as pale from above as before
import { WXU } from './wxlook.js';

const quadGeo = new THREE.PlaneGeometry(2, 2), VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
function pass(fs, uniforms) { const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }); const q = new THREE.Mesh(quadGeo, m); q.frustumCulled = false; const s = new THREE.Scene(); s.add(q); return { s, u: uniforms }; }

export class Frame {
  constructor(renderer, scene, root, camera) {
    this.r = renderer; this.scene = scene; this.root = root; this.cam = camera; this.ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const rt = (w, h, depth) => { const t = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: !!depth }); if (depth) { t.depthTexture = new THREE.DepthTexture(w, h); t.depthTexture.type = THREE.UnsignedIntType; } return t; };
    this.mk = rt; this.size(2, 2);
    // the meres: both are mirrors. A little wind on them, and the sky's own colour where nothing stands.
    const wU = { tRefl: { value: null }, res: { value: new THREE.Vector2() }, t: { value: 0 }, fogC: { value: new THREE.Color(0x24282b) }, skyLo: WATERU.skyLo, skyHi: WATERU.skyHi, glitC: { value: new THREE.Vector3(.50, .33, .20) }, hMap: WATERU.hMap, hBox: WATERU.hBox, hOn: WATERU.hOn, uSleet: WATERU.uSleet, uWind: WXU.uWind };
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({ uniforms: wU,
      vertexShader: 'varying vec3 w; varying float dist; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; vec4 mv = viewMatrix * p; dist = -mv.z; gl_Position = projectionMatrix * mv; }',
      // Water that reads as water: the world mirrored and broken by two trains of ripples, darker and clearer underfoot,
      // brighter and more mirror-like toward the horizon (the way still water takes the sky at a low angle), a low
      // sun's glitter laid along the ripples, and slow rings where something has stirred it.
      fragmentShader: `uniform sampler2D tRefl; uniform vec2 res; uniform float t; uniform vec3 fogC, skyLo, skyHi, glitC; varying vec3 w; varying float dist;
        float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hsh(i), hsh(i+vec2(1.,0.)), f.x), mix(hsh(i+vec2(0.,1.)), hsh(i+vec2(1.,1.)), f.x), f.y); }
        void main(){ vec2 uv = gl_FragCoord.xy / res;
          vec2 q = w.xz; float r1 = vn(q*.55 + vec2(t*.22, t*.09))*2.-1., r2 = vn(q*1.3 - vec2(t*.17, -t*.26))*2.-1., r3 = vn(q*3.4 + vec2(-t*.4, t*.31))*2.-1.;
          vec2 d = vec2(r1*.0030 + r2*.0016 + r3*.0007, r1*.0034 + r2*.0026 + r3*.0010) * (16./max(dist,8.));
          vec3 refl = texture2D(tRefl, uv + d).rgb;
          float far = smoothstep(14., 90., dist);
          vec3 sky = mix(skyLo, skyHi, far*far);        // what still water takes from the sky: a low ember sky unless the hour says otherwise (region.js)
          refl = ${OLDPALE ? 'max(refl, sky * (.75 + .25*r1))' : 'mix(refl, max(refl, sky * (.75 + .25*r1)), .3) * .86'};      /* sitting 133: the banks and reeds given back, not lifted to the sky's pale */
          float fres = clamp(.42 + .58*far, 0., 1.)${OLDPALE ? '' : ' * mix(1., .74, far)'};      /* sitting 133: far off it keeps some of its own dark body */
          ${OLDPALE ? '' : 'vec3 eyeV = cameraPosition - w; float cv = eyeV.y / max(length(eyeV), .001); fres *= mix(1., .15, smoothstep(.12, .6, cv));      /* sitting 130 (shortfall 5): seen from above, water gives back less of the sky and shows its own dark body, so it no longer reads as paving; at eye height it is as before */'}
          vec3 deep = vec3(.012,.026,.030) + vec3(.008,.014,.012)*r2;
          vec3 col = mix(deep, refl, fres*.92);
          float glit = smoothstep(.72, .98, r2*.5+.5) * smoothstep(.55, .9, r3*.5+.5) * smoothstep(10., 40., dist);
          ${OLDPALE ? '' : `{ float near = 1. - smoothstep(25., 70., dist); vec2 lq = q * .9, lf = fract(lq) - .5; float lc = hsh(floor(lq)), ca = cos(lc * 20.), sa = sin(lc * 20.);
            float stick = step(.985, lc) * smoothstep(.05, .0, abs(lf.y * ca + lf.x * sa)) * smoothstep(.42, .25, length(lf));      /* a stick afloat */
            vec2 rq = q * 2.3, rf = fract(rq) - .5; float bit = step(.972, hsh(floor(rq) + 7.)) * smoothstep(.16, .0, abs(rf.x * sa - rf.y * ca) * .4 + abs(rf.x * ca + rf.y * sa) * .1 - .02);      /* a broken reed */
            float scum = smoothstep(.55, .85, vn(q * .17 + 5.)) * .3;      /* a skin of scum where the water lies still */
            col = mix(col, vec3(.05, .045, .034), stick * near); col = mix(col, vec3(.1, .092, .062), bit * .7 * near); col = mix(col, vec3(.055, .065, .045), scum * (1. - far * .6)); }`}      /* sitting 133: litter on the still water (new) */
          col += glitC * glit * .22;
          vec2 cell = floor(w.xz/7.), f = fract(w.xz/7.) - .5; float hh = hsh(cell), ph = fract(t*.11 + hh), ring = abs(length(f + (vec2(hsh(cell+3.1), hsh(cell+7.7)) - .5)*.5) - ph*.42);
          col += vec3(.06,.07,.07) * smoothstep(.016, .0, ring) * (1. - ph) * step(.78, hh);
          float fg = 1. - exp(-dist*dist*.00016); gl_FragColor = vec4(mix(col, fogC, fg*.8), 1.); }` }));
    if (!OLDWATER) { const m = this.water.material, f = m.fragmentShader;      // V5 (sitting 122, water.js): the wind's ripples, colour by depth, the scum line, sleet rings
      m.fragmentShader = f.replace('uniform sampler2D tRefl;', WATER_GLSL + 'uniform vec3 uWind; uniform sampler2D tRefl;')
        .replace('vec2 q = w.xz; float r1 = vn(q*.55 + vec2(t*.22, t*.09))*2.-1., r2 = vn(q*1.3 - vec2(t*.17, -t*.26))*2.-1., r3 = vn(q*3.4 + vec2(-t*.4, t*.31))*2.-1.;',
          'vec2 q = w.xz; vec2 adv = uWind.xy * t * (.2 + 1.4*uWind.z); float r1 = vn(q*.55 - adv*.6 + vec2(t*.05, t*.03))*2.-1., r2 = vn(q*1.3 - adv - vec2(t*.04, -t*.06))*2.-1., r3 = vn(q*3.4 - adv*1.8)*2.-1.; float wk = .3 + 1.7*uWind.z + .8*uSleet;')
        .replace('* (16./max(dist,8.));', '* (16./max(dist,8.)) * wk;')
        .replace('vec3 deep = vec3(.012,.026,.030) + vec3(.008,.014,.012)*r2;', `float gh = wHgt(w.xz), dep = gh > -50. ? max(0., w.y - gh) : 3.;
          vec3 deep = mix(vec3(.028,.02,.011), vec3(.010,.013,.012), smoothstep(.04, 1.1, dep)) + vec3(.008,.010,.008)*r2;      /* peat-brown in the shallows, black where it is deep */
          fres *= mix(.78, 1., smoothstep(.0, .6, dep));`)
        .replace('col += glitC * glit * .22;', `col += glitC * glit * .22 * (1. - .7*uSleet);
          float scum = smoothstep(.07, .0, dep) * (.4 + .6*vn(q*1.6 + 2.)); col = mix(col, vec3(.12,.115,.09), scum * .5);      /* scum where it meets the bank */
          col += vec3(.06,.065,.07) * wRings(q, t) * uSleet;`); }
    this.water.rotation.x = -Math.PI / 2; this.water.position.y = WATER_Y; scene.add(this.water);
    this.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), WATER_Y + 0.02);
    this.dof = pass(`uniform sampler2D tC, tD; uniform vec2 px; uniform float near, far, focus, range; varying vec2 v;
      float lin(float z){ float n = z*2.-1.; return 2.*near*far/(far+near-n*(far-near)); }
      void main(){ float d = lin(texture2D(tD, v).r); float coc = clamp(abs(d-focus)/range - .12, 0., 1.); coc *= d > focus ? .75 : 1.25;
        vec3 acc = texture2D(tC, v).rgb; float n = 1.; float a = 0.;
        for(int i=1;i<=14;i++){ a += 2.39996; float rr = sqrt(float(i)/14.)*coc*4.5; vec2 o = vec2(cos(a), sin(a))*rr*px; acc += texture2D(tC, v+o).rgb; n += 1.; }
        gl_FragColor = vec4(acc/n, 1.); }`, { tC: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 600 }, focus: { value: 28 }, range: { value: 24 } });
    // ambient occlusion: at half size, from the depth alone. Twelve points round each pixel, a fixed reach in metres on the ground,
    // count how many stand nearer the eye than it by more than a hand and less than the reach; the count darkens it
    this.ao = pass(`uniform sampler2D tD; uniform vec2 res; uniform float near, far, ps, reach; varying vec2 v;
      float lin(float z){ float n = z*2.-1.; return 2.*near*far/(far+near-n*(far-near)); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ float d0 = lin(texture2D(tD, v).r); if (d0 > far*.6) { gl_FragColor = vec4(1.); return; }
        float r = clamp(reach*ps/d0, 2., 40.), a0 = h(v*res)*6.2832, occ = 0.;
        for (int i = 0; i < 12; i++) { float a = a0 + float(i)*2.39996, rr = r*sqrt((float(i)+.5)/12.); vec2 o = vec2(cos(a), sin(a))*rr/res;
          float ds = lin(texture2D(tD, v+o).r), dd = d0 - ds; occ += smoothstep(.1, .35, dd) * (1. - smoothstep(reach, reach*2., dd)); }
        gl_FragColor = vec4(vec3(1. - occ/12.), 1.); }`, { tD: { value: null }, res: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 600 }, ps: { value: 400 }, reach: { value: 0.45 } });
    this.grade = { tint: new THREE.Vector3(1, 1, 1), sat: 1, con: 1, lift: 0, ao: /[?&]noao\b/.test(location.search) ? 0 : 0.42 };
    this.bright = pass('uniform sampler2D tC; varying vec2 v; void main(){ vec3 c = texture2D(tC, v).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.52, .95, l), 1.); }', { tC: { value: null } });
    this.blur = pass(`uniform sampler2D tC; uniform vec2 dir; varying vec2 v; void main(){ vec3 c = texture2D(tC, v).rgb*.227;
      c += (texture2D(tC, v+dir*1.38).rgb + texture2D(tC, v-dir*1.38).rgb)*.316; c += (texture2D(tC, v+dir*3.23).rgb + texture2D(tC, v-dir*3.23).rgb)*.07; gl_FragColor = vec4(c,1.); }`, { tC: { value: null }, dir: { value: new THREE.Vector2() } });
    this.final = pass(`uniform sampler2D tC, tB, tA; uniform float t, hurt, aoK, sat, con, lift; uniform vec3 tint; uniform vec2 px; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float lu(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
      // edge smoothing (after FXAA's idea, written short): find the edge's direction from the four corners and take two samples along it
      vec3 fxaa(vec2 p){ vec3 cM = texture2D(tC, p).rgb; float lM = lu(cM), lNW = lu(texture2D(tC, p+vec2(-1.,-1.)*px).rgb), lNE = lu(texture2D(tC, p+vec2(1.,-1.)*px).rgb), lSW = lu(texture2D(tC, p+vec2(-1.,1.)*px).rgb), lSE = lu(texture2D(tC, p+vec2(1.,1.)*px).rgb);
        float mn = min(lM, min(min(lNW,lNE), min(lSW,lSE))), mx = max(lM, max(max(lNW,lNE), max(lSW,lSE))); if (mx - mn < max(.03, mx*.12)) return cM;
        vec2 dir = vec2(-((lNW+lNE)-(lSW+lSE)), (lNW+lSW)-(lNE+lSE)); float rd = 1./(min(abs(dir.x), abs(dir.y)) + max((lNW+lNE+lSW+lSE)*.03, .002)); dir = clamp(dir*rd, -6., 6.)*px;
        vec3 a = .5*(texture2D(tC, p+dir*(-1./6.)).rgb + texture2D(tC, p+dir*(1./6.)).rgb), b = a*.5 + .25*(texture2D(tC, p+dir*-.5).rgb + texture2D(tC, p+dir*.5).rgb); float lb = lu(b); return (lb < mn || lb > mx) ? a : b; }
      void main(){ vec3 c = fxaa(v) + texture2D(tB, v).rgb*.9;
        float ao = .25*(texture2D(tA, v+vec2(px.x*1.5,0.)).r + texture2D(tA, v-vec2(px.x*1.5,0.)).r + texture2D(tA, v+vec2(0.,px.y*1.5)).r + texture2D(tA, v-vec2(0.,px.y*1.5)).r); c *= mix(1., ao, aoK);
        float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, .88); c = mix(c, c*vec3(.93,1.,1.04), smoothstep(.25,0.,l));
        vec2 q = v-.5; c *= 1. - dot(q,q)*.95; c += vec3(.5,.02,.0)*hurt*dot(q,q)*1.6;
        c = c/(c+.62)*1.62; c = pow(max(c,0.), vec3(1./2.2));
        c *= tint; float l2 = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l2), c, sat); c = (c - .3)*con + .3 + lift;      // the country's grade, on what the eye sees
        c += (h(v*vec2(1280.,720.)+t)-.5)*.022;
        gl_FragColor = vec4(c, 1.); }`, { tC: { value: null }, tB: { value: null }, tA: { value: null }, t: { value: 0 }, hurt: { value: 0 }, aoK: { value: 0 }, sat: { value: 1 }, con: { value: 1 }, lift: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) }, px: { value: new THREE.Vector2() } });
  }
  size(w, h) {
    this.w = w; this.h = h; for (const k of ['a', 'b', 'refl', 'h1', 'h2']) if (this[k]) { this[k].dispose(); if (this[k].depthTexture) this[k].depthTexture.dispose(); }
    this.a = this.mk(w, h, true); this.b = this.mk(w, h); this.refl = this.mk(w >> 1, h >> 1, true); delete this.refl.depthTexture; this.refl = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.h1 = this.mk(w >> 2, h >> 2); this.h2 = this.mk(w >> 2, h >> 2); if (this.aoT) this.aoT.dispose(); this.aoT = this.mk(Math.max(1, w >> 1), Math.max(1, h >> 1));
  }
  render(t, focus, hurt) {
    const r = this.r, root = this.root;
    // 1. the world upside down, cut at the water, for the meres to show
    this.water.visible = false; if (!this.noWater) { root.scale.y = -1; root.position.y = 2 * WATER_Y; root.updateMatrixWorld(true);
    r.clippingPlanes = [this.clip]; r.setRenderTarget(this.refl); r.render(this.scene, this.cam); }      // below ground there is no water to mirror anything
    r.clippingPlanes = []; root.scale.y = 1; root.position.y = 0; root.updateMatrixWorld(true); this.water.visible = !this.noWater;
    // 2. the world
    const wu = this.water.material.uniforms; wu.tRefl.value = this.refl.texture; wu.res.value.set(this.w, this.h); wu.t.value = t;
    if (r.shadowMap.enabled) r.shadowMap.needsUpdate = true;      // the sun's shadows, drawn for this frame's world (not for the mirror)
    r.setRenderTarget(this.a); r.render(this.scene, this.cam);
    // 3. depth of field, held on the party
    const d = this.dof.u; d.tC.value = this.a.texture; d.tD.value = this.a.depthTexture; d.px.value.set(1 / this.w, 1 / this.h); d.near.value = this.cam.near; d.far.value = this.cam.far; d.focus.value = focus;
    r.setRenderTarget(this.b); r.render(this.dof.s, this.ortho);
    // 3b. ambient occlusion from the world's depth
    const G = this.grade; if (G.ao > 0) { const a = this.ao.u; a.tD.value = this.a.depthTexture; a.res.value.set(this.w >> 1, this.h >> 1); a.near.value = this.cam.near; a.far.value = this.cam.far; a.ps.value = (this.h >> 1) / (2 * Math.tan(this.cam.fov * Math.PI / 360)); r.setRenderTarget(this.aoT); r.render(this.ao.s, this.ortho); }
    // 4. bloom
    this.bright.u.tC.value = this.b.texture; r.setRenderTarget(this.h1); r.render(this.bright.s, this.ortho);
    for (let i = 0; i < 2; i++) { this.blur.u.tC.value = this.h1.texture; this.blur.u.dir.value.set((1 + i) * 4 / this.w, 0); r.setRenderTarget(this.h2); r.render(this.blur.s, this.ortho); this.blur.u.tC.value = this.h2.texture; this.blur.u.dir.value.set(0, (1 + i) * 4 / this.h); r.setRenderTarget(this.h1); r.render(this.blur.s, this.ortho); }
    // 5. the grade, to the screen
    const f = this.final.u; f.tC.value = this.b.texture; f.tB.value = this.h1.texture; f.tA.value = this.aoT.texture; f.aoK.value = G.ao; f.sat.value = G.sat; f.con.value = G.con; f.lift.value = G.lift; f.tint.value.copy(G.tint); f.px.value.set(1 / this.w, 1 / this.h); f.t.value = t % 10; f.hurt.value = hurt || 0; r.setRenderTarget(null); r.render(this.final.s, this.ortho);
  }
}
