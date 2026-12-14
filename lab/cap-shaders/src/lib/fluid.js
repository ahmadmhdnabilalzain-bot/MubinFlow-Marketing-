import * as THREE from 'three';
import { FULL_VERT, makeTriangle } from './stage.js';
import * as P from './fluid-shaders.js';

// Ping-pong render targets + the stable-fluids step. Needs half-float
// render targets: check `Fluid.supported(renderer)` before building.
function target(w, h) {
  return new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping,
  });
}

class Pair {
  constructor(w, h) { this.read = target(w, h); this.write = target(w, h); }
  swap() { [this.read, this.write] = [this.write, this.read]; }
}

// Grid with the short side = `n` cells and the long side by aspect.
function grid(n, aspect) {
  return aspect >= 1 ? [Math.round(n * aspect), n]
    : [n, Math.round(n / aspect)];
}

const UNIFORMS = () => ({
  uSrc: { value: null }, uVel: { value: null }, uCurl: { value: null },
  uDiv: { value: null }, uPres: { value: null },
  uTexel: { value: new THREE.Vector2() }, uDt: { value: 0 },
  uDissipation: { value: 0 }, uStrength: { value: 0 }, uK: { value: 1 },
  uPoint: { value: new THREE.Vector2() },
  uValue: { value: new THREE.Vector3() },
  uRadius: { value: 0.001 }, uAspect: { value: 1 },
});

export class Fluid {
  static supported(renderer) {
    return renderer.capabilities.isWebGL2
      && !!renderer.extensions.get('EXT_color_buffer_float');
  }

  constructor(renderer, { sim, dye, aspect, iterations }) {
    this.r = renderer;
    this.iter = iterations;
    this.aspect = aspect;
    const [w, h] = grid(sim, aspect), [dw, dh] = grid(dye, aspect);
    this.vel = new Pair(w, h);
    this.dye = new Pair(dw, dh);
    this.pres = new Pair(w, h);
    this.div = target(w, h);
    this.curl = target(w, h);
    this.simTexel = new THREE.Vector2(1 / w, 1 / h);
    this.dyeTexel = new THREE.Vector2(1 / dw, 1 / dh);
    this.scene = new THREE.Scene();
    this.cam = new THREE.Camera();
    this.mesh = new THREE.Mesh(makeTriangle());
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
    this.mats = Object.fromEntries(Object.entries(P).map(([k, f]) => [k,
      new THREE.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: f,
        uniforms: UNIFORMS(), depthTest: false })]));
  }

  pass(name, out, set) {
    const m = this.mats[name];
    set(m.uniforms);
    this.mesh.material = m;
    this.r.setRenderTarget(out);
    this.r.render(this.scene, this.cam);
  }

  // Add force to velocity and colour to dye at a point (0..1 space).
  splat(x, y, dx, dy, rgb, radius) {
    const go = (pair, texel, value) => {
      this.pass('SPLAT', pair.write, (u) => {
        u.uSrc.value = pair.read.texture; u.uTexel.value = texel;
        u.uPoint.value.set(x, y); u.uValue.value.copy(value);
        u.uRadius.value = radius; u.uAspect.value = this.aspect;
      });
      pair.swap();
    };
    go(this.vel, this.simTexel, new THREE.Vector3(dx, dy, 0));
    go(this.dye, this.dyeTexel, new THREE.Vector3(...rgb));
  }

  step(dt, cfg) {
    const st = this.simTexel;
    this.pass('CURL', this.curl, (u) => {
      u.uSrc.value = this.vel.read.texture; u.uTexel.value = st; });
    this.pass('VORTICITY', this.vel.write, (u) => {
      u.uSrc.value = this.vel.read.texture; u.uCurl.value = this.curl.texture;
      u.uTexel.value = st; u.uStrength.value = cfg.curl; u.uDt.value = dt; });
    this.vel.swap();
    this.project(cfg);
    this.advect(this.vel, this.vel, st, dt, cfg.velDecay);
    this.advect(this.dye, this.vel, st, dt, cfg.dyeDecay);
    this.r.setRenderTarget(null);
  }

  project(cfg) {
    const st = this.simTexel;
    this.pass('DIVERGENCE', this.div, (u) => {
      u.uSrc.value = this.vel.read.texture; u.uTexel.value = st; });
    this.pass('SCALE', this.pres.write, (u) => {
      u.uSrc.value = this.pres.read.texture; u.uK.value = cfg.pressure; });
    this.pres.swap();
    for (let i = 0; i < this.iter; i++) {
      this.pass('PRESSURE', this.pres.write, (u) => {
        u.uSrc.value = this.pres.read.texture; u.uDiv.value = this.div.texture;
        u.uTexel.value = st; });
      this.pres.swap();
    }
    this.pass('GRADIENT', this.vel.write, (u) => {
      u.uSrc.value = this.vel.read.texture;
      u.uPres.value = this.pres.read.texture;
      u.uTexel.value = st; });
    this.vel.swap();
  }

  advect(pair, vel, texel, dt, decay) {
    this.pass('ADVECT', pair.write, (u) => {
      u.uSrc.value = pair.read.texture; u.uVel.value = vel.read.texture;
      u.uTexel.value = texel; u.uDt.value = dt; u.uDissipation.value = decay;
    });
    pair.swap();
  }
}
