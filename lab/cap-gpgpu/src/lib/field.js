// Instanced field: N cones in a grid, displaced by a spring simulation
// that lives in textures. One draw call, MeshStandardMaterial lighting.
import { Color, ConeGeometry, InstancedBufferAttribute, InstancedMesh,
  MathUtils, Matrix4, MeshStandardMaterial, Vector2, Vector3 } from 'three';
import { makeCompute, initOrThrow } from './gpgpu.js';
import { rng } from './targets.js';
import dispFrag from '../shaders/field-disp.glsl?raw';
import velFrag from '../shaders/field-vel.glsl?raw';
import rot from '../shaders/field-vertex.glsl?raw';

const PALETTE = ['#0a2636', '#124d66', '#2796a8', '#a4dfe6'].map(
  (h) => new Color(h));

// cols x rows with the aspect of the plane and about `count` cells.
export function gridFor(count, aspect) {
  const cols = Math.round(Math.sqrt(count * aspect));
  return { cols, rows: Math.round(count / cols) };
}

function tint(x, y, r) {
  const t = 0.5 + 0.5 * Math.sin(x * 2.1 + Math.cos(y * 1.7) * 1.3)
    + (r - 0.5) * 0.25;
  const k = MathUtils.clamp(t, 0, 0.999) * (PALETTE.length - 1);
  return PALETTE[Math.floor(k)].clone().lerp(PALETTE[Math.floor(k) + 1],
    k % 1);
}

function buildMesh(cols, rows, w, h, material) {
  const s = w / cols;
  const geo = new ConeGeometry(s * 0.42, s * 1.7, 6, 1);
  geo.rotateX(Math.PI / 2).translate(0, 0, s * 0.85);
  const mesh = new InstancedMesh(geo, material, cols * rows);
  const ref = new Float32Array(cols * rows * 2);
  const r = rng(5);
  const m = new Matrix4();
  for (let i = 0; i < cols * rows; i += 1) {
    const ix = i % cols, iy = Math.floor(i / cols);
    const x = ((ix + 0.5) / cols - 0.5) * w;
    const y = ((iy + 0.5) / rows - 0.5) * h;
    m.makeScale(1, 1, 0.75 + r() * 0.6).setPosition(x, y, 0);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, tint(x, y, r()));
    ref[i * 2] = (ix + 0.5) / cols;
    ref[i * 2 + 1] = (iy + 0.5) / rows;
  }
  geo.setAttribute('aRef', new InstancedBufferAttribute(ref, 2));
  mesh.frustumCulled = false;
  return mesh;
}

function patch(material, uni) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', `attribute vec2 aRef;
uniform sampler2D tDisp;
uniform float uTilt;
varying float vGlow;
${rot}
void main() {
  vec3 dsp = texture2D(tDisp, aRef).xyz;
  vec3 ax = normalize(vec3(-dsp.y, dsp.x, 0.0) + vec3(1e-5, 0.0, 0.0));
  mat3 rm = rotAxis(ax, min(length(dsp.xy) * uTilt, 1.2));
  vGlow = clamp(length(dsp) * 1.6, 0.0, 1.0);`)
      .replace('#include <beginnormal_vertex>',
        'vec3 objectNormal = rm * vec3(normal);')
      .replace('#include <begin_vertex>',
        'vec3 transformed = rm * vec3(position) + dsp;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'varying float vGlow;\nvoid main() {')
      .replace('#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
  totalEmissiveRadiance += vColor.rgb * vGlow * 0.9;`);
  };
}

export function makeField(renderer, { count, aspect, w, h, half }) {
  const { cols, rows } = gridFor(count, aspect);
  const gpu = makeCompute(renderer, cols, rows, half);
  const dtD = gpu.createTexture();
  const dtV = gpu.createTexture();
  const dV = gpu.addVariable('textureDisp', dispFrag, dtD);
  const vV = gpu.addVariable('textureVel', velFrag, dtV);
  gpu.setVariableDependencies(dV, [dV, vV]);
  gpu.setVariableDependencies(vV, [dV, vV]);
  const vu = vV.material.uniforms;
  Object.assign(vu, { uDt: { value: 1 / 60 }, uK: { value: 38 },
    uC: { value: 3.4 }, uHalf: { value: new Vector2(w / 2, h / 2) },
    uPointer: { value: new Vector3(0, 0, 99) },
    uPointerVel: { value: new Vector3() }, uRadius: { value: w * 0.08 },
    uPush: { value: w * 0.6 }, uLift: { value: w * 2.2 },
    uSwipe: { value: 0.2 } });
  dV.material.uniforms.uDt = { value: 1 / 60 };
  initOrThrow(gpu);
  const uni = { tDisp: { value: null }, uTilt: { value: 3.5 } };
  const material = new MeshStandardMaterial({ color: '#f4efe6',
    metalness: 0.45, roughness: 0.32, flatShading: true });
  patch(material, uni);
  const mesh = buildMesh(cols, rows, w, h, material);
  return { mesh, cols, rows, count: cols * rows, uniforms: vu,
    step(dt) {
      vu.uDt.value = dV.material.uniforms.uDt.value = dt;
      gpu.compute();
      uni.tDisp.value = gpu.getCurrentRenderTarget(dV).texture;
    } };
}
