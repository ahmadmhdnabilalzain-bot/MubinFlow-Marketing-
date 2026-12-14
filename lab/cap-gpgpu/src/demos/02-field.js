// Demo 2: 10k+ lit instances, spring field, pointer reaction.
import { AmbientLight, DirectionalLight, Group, PMREMGenerator,
  PointLight, Vector3, Plane } from 'three';
import { RoomEnvironment } from '@add/environments/RoomEnvironment.js';
import { detectTier } from '../lib/tier.js';
import { makeStage, revealCanvas, showPoster } from '../lib/stage.js';
import { makeField } from '../lib/field.js';
import { fitCamera } from '../lib/fit.js';
import { makePointer } from '../lib/pointer.js';
import { startLoop, isStill, stepper } from '../lib/loop.js';

const tier = detectTier();
const canvas = document.getElementById('c');
const note = document.querySelector('[data-note]');
const TILT = -0.62;                       // field leans back, camera looks down

function lights(scene, renderer) {
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.25;
  const key = new DirectionalLight('#cfd8ff', 1.0);
  key.position.set(-3, 4, 5);
  const glow = new PointLight('#ffb27a', 90, 7, 2);
  scene.add(new AmbientLight('#8090c0', 0.12), key, glow);
  return glow;
}

async function main() {
  if (tier.name === 'poster') return showPoster(tier.gpu ? 'software' : 'nogl');
  const stage = makeStage(canvas, tier, { fov: 34 });
  const { renderer, scene, camera } = stage;
  const glow = lights(scene, renderer);
  const view = fitCamera(camera, stage.w / stage.h, { w: 9, h: 5 }, 1.0);
  camera.position.set(0, 2.2, view.dist * 1.02);
  camera.lookAt(0, 0, 0);
  const count = tier.name === 'low' ? 5200 : 14400;
  const aspect = stage.w / stage.h;
  const W = view.w * 1.35, H = view.h * 1.9;
  const field = makeField(renderer, { count: tier.size ? count : 0,
    aspect: W / H, w: W, h: H, half: tier.half });
  const group = new Group();
  group.rotation.x = TILT;
  group.add(field.mesh);
  scene.add(group);
  field.step(1 / 60);
  const pointer = makePointer(canvas, camera);
  const plane = new Plane();
  const local = new Vector3();
  const lvel = new Vector3();
  const update = (dt, t) => {
    group.updateMatrixWorld(true);
    plane.setFromNormalAndCoplanarPoint(new Vector3(0, 0, 1)
      .applyQuaternion(group.quaternion), group.position);
    pointer.plane = plane;
    pointer.update(dt, t);
    local.copy(pointer.world);
    group.worldToLocal(local);
    lvel.copy(pointer.vel).applyQuaternion(group.quaternion.clone().invert());
    field.uniforms.uPointer.value.copy(local);
    field.uniforms.uPointerVel.value.copy(lvel);
    glow.position.copy(pointer.world).add(new Vector3(0, 0.4, 1.4));
    field.step(dt);
  };
  const render = () => renderer.render(scene, camera);
  document.querySelector('[data-count]').textContent =
    field.count.toLocaleString('en');
  note.textContent = `tier ${tier.name} | ${field.count.toLocaleString('en')}`
    + ` instances | ${field.cols} x ${field.rows}`;
  window.__api = { step: stepper(update, render), pointer, field, update };
  if (isStill()) { render(); revealCanvas(canvas); window.__ready = true; return; }
  startLoop(canvas, (dt, t) => { update(dt, t); render(); });
  revealCanvas(canvas);
  window.__ready = true;
}

main().catch((e) => { console.error(e); showPoster('error'); });
