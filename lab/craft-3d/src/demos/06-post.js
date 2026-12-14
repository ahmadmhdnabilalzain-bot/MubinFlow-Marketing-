import {
  BloomEffect, DepthOfFieldEffect, EffectComposer, EffectPass, NoiseEffect,
  RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect,
  BlendFunction,
} from 'postprocessing';
import {
  HalfFloatType, Mesh, MeshStandardMaterial, SphereGeometry,
} from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { buildStillLife } from '../lib/hero.js';
import { run, note } from '../lib/run.js';

// The composer owns tone mapping, so the renderer must not apply it.
const s = await studio({ post: true });
const { renderer, scene, camera, shadows, tier } = s;
const hero = buildStillLife(materialSet());
scene.add(hero);
// A lamp: emissive above 1.0 is the only thing allowed to bloom.
const lamp = new Mesh(new SphereGeometry(0.22, 32, 16),
  new MeshStandardMaterial({ color: '#000', emissive: '#7fb2ff',
    emissiveIntensity: 6 }));
lamp.position.set(-0.4, 2.2, 1.6);
scene.add(lamp);
camera.position.set(0.5, 3.0, 9.0);
camera.lookAt(0.4, 1.0, 0.3);

const composer = new EffectComposer(renderer, {
  frameBufferType: HalfFloatType, multisampling: tier.msaa,
});
composer.addPass(new RenderPass(scene, camera));
const on = (k) => tier.post.includes(k);
const fx = [];
if (on('dof')) {
  fx.push(new DepthOfFieldEffect(camera, {
    worldFocusDistance: 9, worldFocusRange: 3.2, bokehScale: 3.2,
  }));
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

run(renderer, (t) => {
  hero.rotation.y = Math.sin(t * 0.3) * 0.1;
  shadows.render(scene);
  composer.render();
  note(`tier ${tier.name} | passes: ${tier.post.join('+') || 'none'}`);
});
