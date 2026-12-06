// Contact shadow for the Three.js engine: a screen-space occlusion pass
// that runs for every accumulation pass, with a new rotation of its
// kernel each time, so the sum over the passes is smooth. The result
// darkens the indirect light of every physical material, the way an
// ambient-occlusion map does.
import * as THREE from "three";

const VERT = `varying vec2 vUv; void main(){ vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform sampler2D tDepth; uniform mat4 proj; uniform mat4 projInv;
uniform float radius; uniform float strength; uniform float seed;
uniform int count;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))
  + seed * 91.7) * 43758.5453); }
vec3 viewPos(vec2 uv){
  float d = texture2D(tDepth, uv).x;
  vec4 c = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  return c.xyz / c.w;
}
void main(){
  float d0 = texture2D(tDepth, vUv).x;
  if (d0 >= 0.99999) { gl_FragColor = vec4(1.0); return; }
  vec3 P = viewPos(vUv);
  vec3 n = normalize(cross(dFdx(P), dFdy(P)));
  if (dot(n, P) > 0.0) n = -n;
  vec3 t = normalize(abs(n.y) < 0.99 ? cross(n, vec3(0.0,1.0,0.0))
    : cross(n, vec3(1.0,0.0,0.0)));
  vec3 b = cross(n, t);
  float rot = hash(vUv * 1731.0) * 6.2831853;
  float occ = 0.0;
  for (int i = 0; i < 64; i++) {
    if (i >= count) break;
    float u = (float(i) + 0.5) / float(count);
    float a = rot + float(i) * 2.399963;
    float r = sqrt(u), z = sqrt(1.0 - u);
    vec3 dir = t * (r * cos(a)) + b * (r * sin(a)) + n * z;
    float s = mix(0.15, 1.0, fract(float(i) * 0.618 + hash(vUv * 77.0)));
    vec3 S = P + dir * radius * s;
    vec4 q = proj * vec4(S, 1.0);
    vec2 uv = q.xy / q.w * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) continue;
    vec3 Q = viewPos(uv);
    float range = smoothstep(0.0, 1.0, radius / max(abs(P.z - Q.z), 1e-4));
    occ += (Q.z > S.z + 0.02 * radius ? 1.0 : 0.0) * range;
  }
  float ao = 1.0 - occ / float(count);
  gl_FragColor = vec4(vec3(mix(1.0, ao, strength)), 1.0);
}`;

export function makeAO(W, H, cfg) {
  const depth = new THREE.DepthTexture(W, H);
  depth.type = THREE.UnsignedIntType;
  const depthRT = new THREE.WebGLRenderTarget(W, H, { depthTexture: depth,
    depthBuffer: true });
  const aoRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT,
    fragmentShader: FRAG, depthTest: false, depthWrite: false,
    uniforms: { tDepth: { value: depth }, proj: { value: new THREE.Matrix4() },
      projInv: { value: new THREE.Matrix4() }, radius: { value: cfg.radius },
      strength: { value: cfg.strength }, seed: { value: 0 },
      count: { value: cfg.samples } } });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  const qs = new THREE.Scene();
  qs.add(quad);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const hook = { map: { value: aoRT.texture },
    res: { value: new THREE.Vector2(W, H) }, k: { value: 1 } };
  const dmat = new THREE.MeshBasicMaterial({ colorWrite: false });
  return {
    hook,
    /** Fills aoRT for the camera as set for this pass. */
    run(renderer, scene, cam, seed) {
      const prev = renderer.getRenderTarget();
      const bg = scene.background, env = scene.environment;
      scene.background = null;
      scene.overrideMaterial = dmat;
      renderer.setRenderTarget(depthRT);
      renderer.clear();
      renderer.render(scene, cam);
      scene.overrideMaterial = null;
      scene.background = bg;
      scene.environment = env;
      mat.uniforms.proj.value.copy(cam.projectionMatrix);
      mat.uniforms.projInv.value.copy(cam.projectionMatrixInverse);
      mat.uniforms.seed.value = seed;
      renderer.setRenderTarget(aoRT);
      renderer.render(qs, ortho);
      renderer.setRenderTarget(prev);
    },
  };
}

/** Makes a physical material read the occlusion map for its indirect
 * light. Flat glass also loses the direct clear-coat highlight: a point
 * light there is a dot that jittering turns into a chain of dots. */
export function hookAO(material, hook) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.aoScreen = hook.map;
    shader.uniforms.aoRes = hook.res;
    shader.uniforms.aoK = hook.k;
    shader.fragmentShader = "uniform sampler2D aoScreen; uniform vec2 aoRes;"
      + " uniform float aoK;\n" + shader.fragmentShader.replace(
      "#include <aomap_fragment>", `#include <aomap_fragment>
      { float ao2 = mix(1.0, texture2D(aoScreen, gl_FragCoord.xy / aoRes).r,
          aoK);
        reflectedLight.indirectDiffuse *= ao2;
        reflectedLight.directDiffuse *= mix(1.0, ao2, 0.4);
        reflectedLight.indirectSpecular *= mix(1.0, ao2, 0.6); }
      ${material.userData.flatGlass ? "clearcoatSpecularDirect = vec3(0.0); reflectedLight.directSpecular"
        + " = vec3(0.0);"
        : ""}`);
  };
  material.needsUpdate = true;
}

/** A hook that does nothing, for shots without contact shadow. */
export function neutralHook() {
  const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  t.needsUpdate = true;
  return { map: { value: t }, res: { value: new THREE.Vector2(1, 1) },
    k: { value: 0 } };
}
