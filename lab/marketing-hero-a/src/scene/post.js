// Post-processing for the high tier only: a light bloom, tone mapped.
import * as THREE from 'three';

export async function makeComposer(renderer, scene, camera) {
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass },
    { OutputPass }] = await Promise.all([
    import('three/examples/jsm/postprocessing/EffectComposer.js'),
    import('three/examples/jsm/postprocessing/RenderPass.js'),
    import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
    import('three/examples/jsm/postprocessing/OutputPass.js')]);
  const rt = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256),
    0.5, 0.7, 0.92));
  composer.addPass(new OutputPass());
  return {
    render: () => composer.render(),
    setSize: (w, h, dpr) => { composer.setPixelRatio(dpr);
      composer.setSize(w, h); },
  };
}
