// Post-processing: one light bloom, nothing else.
import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BloomEffect }
  from 'postprocessing';

export function makeComposer(renderer, scene, cam) {
  const comp = new EffectComposer(renderer, {
    multisampling: 0, frameBufferType: THREE.HalfFloatType });
  comp.addPass(new RenderPass(scene, cam));
  comp.addPass(new EffectPass(cam, new BloomEffect({
    intensity: 0.55, luminanceThreshold: 0.93, luminanceSmoothing: 0.2,
    levels: 4, radius: 0.6, mipmapBlur: true })));
  return {
    render: (dt) => comp.render(dt),
    setSize: (w, h) => comp.setSize(w, h, false),
  };
}
