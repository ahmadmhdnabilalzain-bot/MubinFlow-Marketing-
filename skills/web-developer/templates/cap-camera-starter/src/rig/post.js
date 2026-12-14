// Post stack by tier: high gets depth of field, low renders direct.
import { HalfFloatType, Vector3 } from 'three';
import {
  BlendFunction, DepthOfFieldEffect, EffectComposer, EffectPass,
  NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode,
  VignetteEffect,
} from 'postprocessing';

const tmp = new Vector3();

export function makePost(renderer, scene, camera, tier) {
  if (!tier.post.includes('dof')) return directPost(renderer, scene, camera);
  const composer = new EffectComposer(renderer, {
    frameBufferType: HalfFloatType, multisampling: tier.msaa });
  composer.addPass(new RenderPass(scene, camera));
  const dof = new DepthOfFieldEffect(camera, {
    worldFocusDistance: 9, worldFocusRange: 4, bokehScale: 2,
    resolutionScale: 0.75 });
  const noise = new NoiseEffect({ premultiply: true,
    blendFunction: BlendFunction.SOFT_LIGHT });
  noise.blendMode.opacity.value = 0.08;
  composer.addPass(new EffectPass(camera, dof,
    new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    new VignetteEffect({ offset: 0.4, darkness: 0.32 }), noise));
  return {
    dof: true,
    size: (w, h) => composer.setSize(w, h, false),
    // Focus is a world point, so it stays right whatever the camera does.
    render: (focusPoint, range, bokeh) => {
      const m = dof.circleOfConfusionMaterial;
      m.worldFocusDistance = camera.position.distanceTo(tmp.copy(focusPoint));
      m.worldFocusRange = range;
      dof.bokehScale = bokeh;
      composer.render();
    },
  };
}

function directPost(renderer, scene, camera) {
  return { dof: false, size: () => {},
    render: () => renderer.render(scene, camera) };
}
