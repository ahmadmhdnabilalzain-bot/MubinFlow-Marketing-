// A planar reflection for a flat glossy floor: the scene is drawn from
// the camera mirrored in the floor, and the floor shows it by a Fresnel
// term, blurred a little for roughness. Used for dark gloss floors.
import * as THREE from "three";

const SHADER = {
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv;
    varying vec3 vWorld;
    void main(){ vUv = textureMatrix * vec4(position,1.0);
      vWorld = (modelMatrix * vec4(position,1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix *
        vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tMirror; uniform vec3 base;
    uniform float strength; uniform float blur; uniform float rot;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main(){
      vec3 v = normalize(cameraPosition - vWorld);
      float f = 0.04 + 0.96 * pow(1.0 - clamp(v.y, 0.0, 1.0), 5.0);
      vec3 acc = vec3(0.0);
      for (int i = 0; i < 16; i++) {
        float a = float(i) * 2.399963 + rot;
        float r = blur * sqrt((float(i) + 0.5) / 16.0);
        vec4 q = vUv + vec4(cos(a), sin(a), 0.0, 0.0) * r * vUv.w;
        acc += texture2DProj(tMirror, q).rgb;
      }
      gl_FragColor = vec4(base + acc / 16.0 * f * strength, 1.0);
    }`,
};

export function makeMirror(ground, m, W, H) {
  const rt = new THREE.WebGLRenderTarget(Math.ceil(W / 2), Math.ceil(H / 2),
    { type: THREE.HalfFloatType });
  const textureMatrix = new THREE.Matrix4();
  ground.material = new THREE.ShaderMaterial({
    ...SHADER,
    uniforms: { textureMatrix: { value: textureMatrix },
      tMirror: { value: rt.texture },
      base: { value: new THREE.Color(m.baseColor).multiplyScalar(0.08) },
      strength: { value: m.mirror }, rot: { value: 0 }, blur: { value: 0.004
        + 0.05 * m.roughness } },
  });
  const cam = new THREE.PerspectiveCamera();
  const n = new THREE.Vector3(), rot = new THREE.Matrix4();
  const gp = new THREE.Vector3(), cp = new THREE.Vector3();
  const look = new THREE.Vector3(), view = new THREE.Vector3();
  return {
    update(renderer, scene, camera, seed = 0) {
      ground.material.uniforms.rot.value = seed * 6.2831853;
      ground.updateMatrixWorld();
      camera.updateMatrixWorld();
      gp.setFromMatrixPosition(ground.matrixWorld);
      cp.setFromMatrixPosition(camera.matrixWorld);
      rot.extractRotation(ground.matrixWorld);
      n.set(0, 0, 1).applyMatrix4(rot);
      view.subVectors(gp, cp).reflect(n).negate().add(gp);
      rot.extractRotation(camera.matrixWorld);
      look.set(0, 0, -1).applyMatrix4(rot).add(cp);
      look.subVectors(gp, look).reflect(n).negate().add(gp);
      cam.position.copy(view);
      cam.up.set(0, 1, 0).applyMatrix4(rot).reflect(n);
      cam.lookAt(look);
      cam.far = camera.far;
      cam.updateMatrixWorld();
      cam.projectionMatrix.copy(camera.projectionMatrix);
      textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5,
        0, 0, 0, 1).multiply(cam.projectionMatrix)
        .multiply(cam.matrixWorldInverse).multiply(ground.matrixWorld);
      const prev = renderer.getRenderTarget();
      ground.visible = false;
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, cam);
      ground.visible = true;
      renderer.setRenderTarget(prev);
    },
  };
}
