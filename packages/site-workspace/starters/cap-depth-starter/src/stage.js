// Camera travels through Z over layered plates. Pointer orbits a little.
// Desktop adds depth of field whose focus slides with the scroll.
import {
  MathUtils, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry,
  Scene, WebGLRenderer,
} from 'three';
import { DepthOfFieldEffect, EffectComposer, EffectPass, RenderPass }
  from 'postprocessing';
import { ART_RATIO, CAMERA, FOCUS, PLATES } from './config.js';
import { plateTexture } from './plates.js';
import { progress } from './tier.js';

const smooth = (t) => t * t * (3 - 2 * t);

function addPlate(scene, cam, plate, map, aspect) {
  const dist = CAMERA.restZ - plate.z;
  const viewH = 2 * dist * Math.tan(MathUtils.degToRad(cam.fov / 2));
  const h = Math.max(viewH * 1.22, viewH * aspect * 1.22 / ART_RATIO);
  const mat = new MeshBasicMaterial({
    map: map, toneMapped: false,
    alphaTest: plate.solid ? 0 : 0.5, // cut-outs write depth for focus
  });
  const mesh = new Mesh(new PlaneGeometry(h * ART_RATIO, h), mat);
  mesh.position.set(0, -viewH * 0.56 + h / 2, plate.z);
  scene.add(mesh);
}

function makeFocus(renderer, scene, cam, on) {
  if (!on) return null;
  const composer = new EffectComposer(renderer, { multisampling: 4 });
  const dof = new DepthOfFieldEffect(cam, {
    worldFocusDistance: 29, worldFocusRange: FOCUS.range,
    bokehScale: FOCUS.blur, resolutionScale: 0.5,
  });
  composer.addPass(new RenderPass(scene, cam));
  composer.addPass(new EffectPass(cam, dof));
  return { composer, dof };
}

export async function startStage(canvas, section, t) {
  const renderer = new WebGLRenderer({ canvas, antialias: t.touch });
  renderer.setPixelRatio(t.dpr);
  const scene = new Scene();
  const aspect = () => innerWidth / innerHeight;
  const cam = new PerspectiveCamera(CAMERA.fov, aspect(), 1, 70);
  cam.position.set(0, 0.2, CAMERA.restZ);
  const maps = await Promise.all(
    PLATES.map((p) => plateTexture(p.name, t.width)));
  PLATES.forEach((p, i) => addPlate(scene, cam, p, maps[i], aspect()));
  const fx = makeFocus(renderer, scene, cam, t.focus);
  const size = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    cam.aspect = aspect();
    cam.updateProjectionMatrix();
    fx?.composer.setSize(innerWidth, innerHeight, false);
  };
  addEventListener('resize', size);
  size();
  const mouse = { x: 0, y: 0 };
  if (!t.touch) addEventListener('pointermove', (e) => {
    mouse.x = e.clientX / innerWidth * 2 - 1;
    mouse.y = 1 - e.clientY / innerHeight * 2;
  }, { passive: true });
  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const p = smooth(progress(section));
    const z = CAMERA.restZ + (CAMERA.endZ - CAMERA.restZ) * p;
    cam.position.z = MathUtils.damp(cam.position.z, z, 5, dt);
    cam.position.x = MathUtils.damp(cam.position.x, mouse.x * 0.55, 4, dt);
    cam.position.y = MathUtils.damp(cam.position.y, mouse.y * 0.3 + 0.2, 4, dt);
    cam.lookAt(0, 0, CAMERA.aim);
    if (fx) {
      const fz = MathUtils.lerp(FOCUS.from, FOCUS.to, p);
      fx.dof.circleOfConfusionMaterial.worldFocusDistance =
        cam.position.z - fz;
      fx.composer.render(dt);
    } else renderer.render(scene, cam);
  });
  document.documentElement.dataset.depth = 'ready';
}
