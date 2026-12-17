// The Long Account: a faint edge of light on people and beasts, so they read against the ground from the play camera
// (sitting 146, shortfall 12's notes: figures small from the play camera, dogs sinking into dark ground at dusk).
// It is the sky's own cold light caught on a body's turning edge, never a glow of its own: nothing in the world shines.
// Its strength (RIM.value) is set each frame by the region from how dark it is; ?oldrim leaves it out. New, for ruling.
import * as THREE from '../vendor/three.module.js';

export const RIM = { value: 0.12 };
export const RIM_COL = { value: new THREE.Color(0.62, 0.68, 0.78) };
const OFF = typeof location !== 'undefined' && /[?&]oldrim\b/.test(location.search);

export function addRim(m) {
  if (OFF || m.userData.rim) return m;
  m.userData.rim = true;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, rd) => {
    if (prev) prev(sh, rd);
    sh.uniforms.uRim = RIM; sh.uniforms.uRimCol = RIM_COL;
    sh.fragmentShader = 'uniform float uRim;\nuniform vec3 uRimCol;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n{ float rimF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); totalEmissiveRadiance += uRimCol * (rimF * rimF * rimF) * uRim; }');
  };
  const key = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
  m.customProgramCacheKey = () => (key ? key() : '') + '|rim';
  return m;
}
