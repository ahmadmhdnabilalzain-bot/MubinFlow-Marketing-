import {
  BloomEffect, DepthOfFieldEffect, EffectComposer, EffectPass, NoiseEffect,
  RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect,
  BlendFunction,
} from 'postprocessing';
import {
  Group, HalfFloatType, Mesh, MeshStandardMaterial, Vector3,
} from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { buildStillLife } from '../lib/hero.js';
import { puck } from '../lib/shapes.js';
import { run, note } from '../lib/run.js';
import { fitBelowCopy } from '../lib/fit.js';

// The composer owns tone mapping, so the renderer must not apply it.
const s = await studio({ post: true });
const { renderer, scene, camera, shadows, tier } = s;
const hero = buildStillLife(materialSet());
scene.add(hero);
// A lamp: emissive above 1.0 is the only thing allowed to bloom.
const lamp = new Mesh(puck(0.16, 0.3, 0.07),
  new MeshStandardMaterial({ color: '#000', emissive: '#7fb2ff',
    emissiveIntensity: 6 }));
lamp.position.set(-0.4, 2.2, 1.6);
scene.add(lamp);
const dir = new Vector3(0.05, 0.3, 1).normalize();
const group = new Group();
group.add(hero, lamp);
scene.add(group);
const layout = () => fitBelowCopy(camera, group, new Vector3(0.4, 1, 0.3), dir);
layout();
addEventListener('resize', layout);

const composer = new EffectComposer(renderer, {
  frameBufferType: HalfFloatType, multisampling: tier.msaa,
});
composer.addPass(new RenderPass(scene, camera));
const on = (k) => tier.post.includes(k);
const fx = [];
let dof = null;
if (on('dof')) {
  dof = new DepthOfFieldEffect(camera, {
    worldFocusDistance: 9, worldFocusRange: 3.2, bokehScale: 3.2,
  });
  fx.push(dof);
}
if (on('bloom')) {
  // Threshold 1: a white UI pixel is 1.0 at most, so screens never bloom.
  fx.push(new BloomEffect({ intensity: 1.1, luminanceThreshold: 1.0,
    luminanceSmoothing: 0.15, mipmapBlur: true, radius: 0.7 }));
}
fx.push(new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }));
if (on('vignette')) fx.push(new VignetteEffect({ offset: 0.4, darkness: 0.3 }));
if (on('noise')) {
  const n = new NoiseEffect({ premultiply: true,
    blendFunction: BlendFunction.SOFT_LIGHT });
  n.blendMode.opacity.value = 0.1;
  fx.push(n);
}
composer.addPass(new EffectPass(camera, ...fx));
const resize = () => composer.setSize(innerWidth, innerHeight, false);
addEventListener('resize', resize);
resize();

const focus = new Vector3(0.4, 1, 0.3);
run(renderer, (t) => {
  // The fitted camera distance varies with the viewport: refocus on it.
  if (dof) {
    dof.circleOfConfusionMaterial.worldFocusDistance =
      camera.position.distanceTo(focus);
  }
  hero.rotation.y = Math.sin(t * 0.3) * 0.1;
  shadows.render(scene);
  composer.render();
  note(`tier ${tier.name} | passes: ${tier.post.join('+') || 'none'}`);
});
