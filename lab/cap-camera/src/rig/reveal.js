// Product reveal: dolly in, orbit, settle on the screen face. Theatre
// authors the orbit (dolly, angle, elevation) and a 0..1 settle value;
// the final pose is fitted to the live viewport, so the real UI fills
// the frame at any size. pose = mix(orbit pose, fitted pose, settle).
import { PerspectiveCamera, TextureLoader, Vector3 } from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { makeDevice, makeLaptop } from '../lib/objects.js';
import { fitObject, ndcRect, toPx } from '../lib/fit.js';
import { ground } from '../lib/hero.js';
import { createRig, REVEAL_SHAPE } from './theatre.js';
import { makePost } from './post.js';
import { makeScroll, pinnedChapter } from './scroll.js';

export const REVEAL_STILLS = [0, 4.8, 7.8];

async function buildDevice(s, phone) {
  const m = materialSet();
  const src = phone ? 'dashboard-phone' : 'dashboard-desktop';
  const tex = await new TextureLoader().loadAsync(`/screens/${src}.jpg`);
  const aniso = s.renderer.capabilities.getMaxAnisotropy();
  const device = phone ? makeDevice(m, tex, aniso)
    : makeLaptop(m, tex, aniso);
  device.rotation.y = phone ? -0.12 : -0.1;
  s.scene.add(ground(device));
  device.updateMatrixWorld(true);
  return device;
}

// The settled camera: face-on, fitted so the screen fills the viewport.
function fitFace(probe, face, w, h) {
  probe.aspect = w / h;
  probe.updateProjectionMatrix();
  const c = new Vector3(), n = new Vector3();
  face.getWorldPosition(c);
  face.getWorldDirection(n);
  fitObject(probe, face, c, n.normalize(), { margin: 0.02 });
  const fwd = probe.getWorldDirection(new Vector3());
  return { pos: probe.position.clone(), aim: probe.position.clone()
    .addScaledVector(fwd, probe.position.distanceTo(c)), c,
  px: toPx(ndcRect(probe, face), w, h) };
}

export async function mountReveal() {
  const phone = innerWidth < 700;
  const [rig, s] = await Promise.all([createRig({ url: '/state/reveal.json',
    shape: REVEAL_SHAPE, project: 'cap-reveal', sheet: 'reveal' }),
  studio()]);
  const { renderer, scene, camera, lights, shadows, tier } = s;
  const post = makePost(renderer, scene, camera, tier);
  const device = await buildDevice(s, phone);
  const face = device.userData.face, screen = device.userData.screen;
  const probe = new PerspectiveCamera(30, 1, 0.1, 100);
  const st = { fit: null, size: { w: 1, h: 1, phone } };
  const layout = () => {
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    post.size(w, h);
    Object.assign(st.size, { w, h });
    st.fit = fitFace(probe, face, w, h);
    const ratio = (st.fit.px.right - st.fit.px.left) / w;
    document.body.dataset.screenFill = ratio.toFixed(3);
  };
  addEventListener('resize', layout);
  layout();
  const sc = makeScroll(), pin = pinnedChapter();
  const copy = document.querySelector('.copy');
  const key0 = lights.key.intensity;
  let n = 0;
  renderer.setAnimationLoop((now) => {
    const p = pin === null ? sc.progress(now) : 0;
    const at = pin === null ? p * 8.4 : REVEAL_STILLS[pin];
    const v = rig.at(at);
    pose(camera, v, st.fit, st.size);
    lights.key.intensity = key0 * v.key;
    screen.emissiveIntensity = v.glow;
    copy.style.opacity = v.copy.toFixed(3);
    shadows.render(scene);
    post.render(st.fit.c, v.range, v.bokeh);
    window.__probe = { p, settle: v.settle };
    if (++n === 3) window.__ready = true;
    if (pin !== null && n > 4) renderer.setAnimationLoop(null);
  });
  return { ...s, rig, st };
}

const orbitPos = (c, v) => new Vector3(Math.sin(v.orbit) * Math.cos(v.elev),
  Math.sin(v.elev), Math.cos(v.orbit) * Math.cos(v.elev))
  .multiplyScalar(v.dolly).add(c);

function pose(camera, v, fit, size) {
  const e = v.settle * v.settle * (3 - 2 * v.settle);
  const { w, h, phone } = size;
  // Shift the subject off the copy; the shift melts away as we settle.
  camera.setViewOffset(w, h, phone ? 0 : -w * 0.1 * (1 - e), 0, w, h);
  camera.position.lerpVectors(orbitPos(fit.c, v), fit.pos, e);
  camera.lookAt(new Vector3().lerpVectors(fit.c, fit.aim, e));
  camera.fov = 30;
  camera.updateProjectionMatrix();
}
