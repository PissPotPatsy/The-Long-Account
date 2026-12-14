// How a frame is made: the world mirrored into the meres, the world itself, then depth of field,
// bloom and the grade. All of it is written here; nothing but three.js itself is borrowed.
import * as THREE from '../vendor/three.module.js';
import { WATER_Y } from './world.js';

const quadGeo = new THREE.PlaneGeometry(2, 2), VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
function pass(fs, uniforms) { const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }); const q = new THREE.Mesh(quadGeo, m); q.frustumCulled = false; const s = new THREE.Scene(); s.add(q); return { s, u: uniforms }; }

export class Frame {
  constructor(renderer, scene, root, camera) {
    this.r = renderer; this.scene = scene; this.root = root; this.cam = camera; this.ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const rt = (w, h, depth) => { const t = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: !!depth }); if (depth) { t.depthTexture = new THREE.DepthTexture(w, h); t.depthTexture.type = THREE.UnsignedIntType; } return t; };
    this.mk = rt; this.size(2, 2);
    // the meres: both are mirrors. A little wind on them, and the sky's own colour where nothing stands.
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({ uniforms: { tRefl: { value: null }, res: { value: new THREE.Vector2() }, t: { value: 0 }, fogC: { value: new THREE.Color(0x24282b) } },
      vertexShader: 'varying vec3 w; varying float dist; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; vec4 mv = viewMatrix * p; dist = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform sampler2D tRefl; uniform vec2 res; uniform float t; uniform vec3 fogC; varying vec3 w; varying float dist;
        void main(){ vec2 uv = gl_FragCoord.xy / res;
          float r1 = sin(w.x*1.7 + t*.7 + sin(w.z*.9 + t*.3)*1.3), r2 = sin(w.z*2.3 - t*.5 + w.x*.6);
          vec2 d = vec2(r1*.0022 + r2*.0011, r2*.0034) * (14./max(dist,8.));
          vec3 refl = texture2D(tRefl, uv + d).rgb;
          vec3 col = mix(vec3(.018,.030,.034), refl, .86);
          col += vec3(.05,.055,.055) * smoothstep(.93, 1., r1*r2);
          float f = 1. - exp(-dist*dist*.00016); gl_FragColor = vec4(mix(col, fogC, f*.8), 1.); }` }));
    this.water.rotation.x = -Math.PI / 2; this.water.position.y = WATER_Y; scene.add(this.water);
    this.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), WATER_Y + 0.02);
    this.dof = pass(`uniform sampler2D tC, tD; uniform vec2 px; uniform float near, far, focus, range; varying vec2 v;
      float lin(float z){ float n = z*2.-1.; return 2.*near*far/(far+near-n*(far-near)); }
      void main(){ float d = lin(texture2D(tD, v).r); float coc = clamp(abs(d-focus)/range - .12, 0., 1.); coc *= d > focus ? .75 : 1.25;
        vec3 acc = texture2D(tC, v).rgb; float n = 1.; float a = 0.;
        for(int i=1;i<=14;i++){ a += 2.39996; float rr = sqrt(float(i)/14.)*coc*4.5; vec2 o = vec2(cos(a), sin(a))*rr*px; acc += texture2D(tC, v+o).rgb; n += 1.; }
        gl_FragColor = vec4(acc/n, 1.); }`, { tC: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 600 }, focus: { value: 28 }, range: { value: 24 } });
    this.bright = pass('uniform sampler2D tC; varying vec2 v; void main(){ vec3 c = texture2D(tC, v).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.52, .95, l), 1.); }', { tC: { value: null } });
    this.blur = pass(`uniform sampler2D tC; uniform vec2 dir; varying vec2 v; void main(){ vec3 c = texture2D(tC, v).rgb*.227;
      c += (texture2D(tC, v+dir*1.38).rgb + texture2D(tC, v-dir*1.38).rgb)*.316; c += (texture2D(tC, v+dir*3.23).rgb + texture2D(tC, v-dir*3.23).rgb)*.07; gl_FragColor = vec4(c,1.); }`, { tC: { value: null }, dir: { value: new THREE.Vector2() } });
    this.final = pass(`uniform sampler2D tC, tB; uniform float t, hurt; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c = texture2D(tC, v).rgb + texture2D(tB, v).rgb*.9;
        float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, .88); c = mix(c, c*vec3(.93,1.,1.04), smoothstep(.25,0.,l));
        vec2 q = v-.5; c *= 1. - dot(q,q)*.95; c += vec3(.5,.02,.0)*hurt*dot(q,q)*1.6;
        c = c/(c+.62)*1.62; c = pow(max(c,0.), vec3(1./2.2)); c += (h(v*vec2(1280.,720.)+t)-.5)*.022;
        gl_FragColor = vec4(c, 1.); }`, { tC: { value: null }, tB: { value: null }, t: { value: 0 }, hurt: { value: 0 } });
  }
  size(w, h) {
    this.w = w; this.h = h; for (const k of ['a', 'b', 'refl', 'h1', 'h2']) if (this[k]) { this[k].dispose(); if (this[k].depthTexture) this[k].depthTexture.dispose(); }
    this.a = this.mk(w, h, true); this.b = this.mk(w, h); this.refl = this.mk(w >> 1, h >> 1, true); delete this.refl.depthTexture; this.refl = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.h1 = this.mk(w >> 2, h >> 2); this.h2 = this.mk(w >> 2, h >> 2);
  }
  render(t, focus, hurt) {
    const r = this.r, root = this.root;
    // 1. the world upside down, cut at the water, for the meres to show
    this.water.visible = false; root.scale.y = -1; root.position.y = 2 * WATER_Y; root.updateMatrixWorld(true);
    r.clippingPlanes = [this.clip]; r.setRenderTarget(this.refl); r.render(this.scene, this.cam);
    r.clippingPlanes = []; root.scale.y = 1; root.position.y = 0; root.updateMatrixWorld(true); this.water.visible = true;
    // 2. the world
    const wu = this.water.material.uniforms; wu.tRefl.value = this.refl.texture; wu.res.value.set(this.w, this.h); wu.t.value = t;
    r.setRenderTarget(this.a); r.render(this.scene, this.cam);
    // 3. depth of field, held on the party
    const d = this.dof.u; d.tC.value = this.a.texture; d.tD.value = this.a.depthTexture; d.px.value.set(1 / this.w, 1 / this.h); d.near.value = this.cam.near; d.far.value = this.cam.far; d.focus.value = focus;
    r.setRenderTarget(this.b); r.render(this.dof.s, this.ortho);
    // 4. bloom
    this.bright.u.tC.value = this.b.texture; r.setRenderTarget(this.h1); r.render(this.bright.s, this.ortho);
    for (let i = 0; i < 2; i++) { this.blur.u.tC.value = this.h1.texture; this.blur.u.dir.value.set((1 + i) * 4 / this.w, 0); r.setRenderTarget(this.h2); r.render(this.blur.s, this.ortho); this.blur.u.tC.value = this.h2.texture; this.blur.u.dir.value.set(0, (1 + i) * 4 / this.h); r.setRenderTarget(this.h1); r.render(this.blur.s, this.ortho); }
    // 5. the grade, to the screen
    const f = this.final.u; f.tC.value = this.b.texture; f.tB.value = this.h1.texture; f.t.value = t % 10; f.hurt.value = hurt || 0; r.setRenderTarget(null); r.render(this.final.s, this.ortho);
  }
}
