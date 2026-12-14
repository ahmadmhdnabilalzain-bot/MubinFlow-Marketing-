// A GPGPU particle system: position + velocity state in textures, one
// draw call of N points. Used by the morph and assembly demos.
import { BufferAttribute, BufferGeometry, Points, ShaderMaterial,
  AdditiveBlending, NormalBlending, Color, Vector3, Texture } from 'three';
import { makeCompute, floatTexture, initOrThrow } from './gpgpu.js';
import { rng } from './targets.js';
import noise from '../shaders/noise.glsl?raw';
import posFrag from '../shaders/sim-position.glsl?raw';
import velFrag from '../shaders/sim-velocity.glsl?raw';
import vert from '../shaders/points.vert.glsl?raw';
import frag from '../shaders/points.frag.glsl?raw';

const DEFAULTS = { spring: 5, drag: 3.4, noise: 0.09, travel: 3.2,
  freq: 0.55, push: 5, radius: 0.7 };

export function makeParticles(renderer, opts) {
  const { size, half, from, to } = opts;
  const gpu = makeCompute(renderer, size, size, half);
  const dtPos = gpu.createTexture();
  const dtVel = gpu.createTexture();
  dtPos.image.data.set(opts.start || from);
  const posVar = gpu.addVariable('texturePosition', posFrag, dtPos);
  const velVar = gpu.addVariable('textureVelocity', noise + velFrag, dtVel);
  gpu.setVariableDependencies(posVar, [posVar, velVar]);
  gpu.setVariableDependencies(velVar, [posVar, velVar]);
  const cfg = { ...DEFAULTS, ...opts.sim };
  const vu = velVar.material.uniforms;
  // Per-particle stagger: random by default, or supplied (a sweep).
  const seed = opts.seed || randomSeed(size);
  Object.assign(vu, {
    tFrom: { value: floatTexture(from, size, size) },
    tTo: { value: floatTexture(to, size, size) },
    tSeed: { value: floatTexture(seed, size, size) },
    uMix: { value: 0 }, uTime: { value: 0 }, uDt: { value: 1 / 60 },
    uSpring: { value: cfg.spring }, uDrag: { value: cfg.drag },
    uNoise: { value: cfg.noise }, uTravel: { value: cfg.travel },
    uFreq: { value: cfg.freq }, uScale: { value: new Vector3(1, 1, 1) },
    uOffset: { value: new Vector3() },
    uPointer: { value: new Vector3(0, 0, 99) },
    uPush: { value: cfg.push }, uRadius: { value: cfg.radius },
  });
  posVar.material.uniforms.uDt = { value: 1 / 60 };
  initOrThrow(gpu);
  const points = buildPoints(size, opts);
  const get = (v) => gpu.getCurrentRenderTarget(v).texture;
  const api = {
    points, uniforms: vu, size, count: size * size,
    // Swap two prebuilt target textures: no upload, no copy.
    setTargets(a, b) {
      vu.tFrom.value = a;
      vu.tTo.value = b;
    },
    step(dt, t) {
      vu.uDt.value = posVar.material.uniforms.uDt.value = dt;
      vu.uTime.value = t;
      gpu.compute();
      const pu = points.material.uniforms;
      pu.tPos.value = get(posVar);
      pu.tVel.value = get(velVar);
    },
  };
  api.step(1 / 60, 0);
  return api;
}

function randomSeed(size) {
  const seed = new Float32Array(size * size * 4);
  const rand = rng(9);
  for (let i = 0; i < seed.length; i += 4) seed[i] = rand();
  return seed;
}

function buildPoints(size, opts) {
  const n = size * size;
  const ref = new Float32Array(n * 2);
  for (let i = 0; i < n; i += 1) {
    ref[i * 2] = ((i % size) + 0.5) / size;
    ref[i * 2 + 1] = (Math.floor(i / size) + 0.5) / size;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aRef', new BufferAttribute(ref, 2));
  const col = (hex) => new Color(hex);
  const c = opts.colors || ['#ff9a5b', '#6f95ff', '#eaf2ff', '#ffe3c2'];
  const m = new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true,
    depthWrite: false,
    blending: opts.image ? NormalBlending : AdditiveBlending,
    uniforms: {
      tPos: { value: null }, tVel: { value: null },
      tColor: { value: opts.image || new Texture() },
      uUseImage: { value: opts.image ? 1 : 0 },
      uSize: { value: opts.pointSize || 0.03 }, uPx: { value: 800 },
      uOpacity: { value: opts.opacity || 0.6 },
      uColA: { value: col(c[0]) }, uColB: { value: col(c[1]) },
      uColC: { value: col(c[2]) }, uHot: { value: col(c[3]) },
    },
  });
  const points = new Points(g, m);
  points.frustumCulled = false;
  return points;
}
