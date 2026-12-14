// Product reveal: dolly in, orbit, settle on the screen face. Theatre
// authors the orbit (dolly, angle, elevation) and a 0..1 settle value;
// the final pose is fitted to the live viewport, so the real UI fills
// the frame at any size. pose = mix(orbit pose, fitted pose, settle).
import { Box3, PerspectiveCamera, Vector3 } from 'three';
import { fitObject } from '../lib/fit.js';
import { cloud, ndcOfCloud } from './frame.js';
import { createRig, REVEAL_SHAPE } from './theatre.js';
import { buildWorld } from './scene.js';
import { setProgress } from './chrome.js';
import { makeScroll, pinnedChapter } from './scroll.js';

export const REVEAL_STILLS = [0, 4.8, 7.8];

// The settled camera: front-on to the subject, fitted by its silhouette
// so the object fills the viewport at any size.
function fitSubject(probe, subject, w, h) {
  probe.aspect = w / h;
  probe.updateProjectionMatrix();
  const pts = cloud(subject, 3);
  const measure = (cam) => ndcOfCloud(cam, pts);
  const c = new Box3().setFromObject(subject).getCenter(new Vector3());
  fitObject(probe, null, c, new Vector3(0.12, 0.06, 1).normalize(),
    { margin: 0.04, measure });
  const fwd = probe.getWorldDirection(new Vector3());
  return { pos: probe.position.clone(), aim: probe.position.clone()
    .addScaledVector(fwd, probe.position.distanceTo(c)), c };
}

export async function mountReveal() {
  const phone = innerWidth < 700;
  const [rig, world] = await Promise.all([createRig({
    url: '/state/reveal.json', shape: REVEAL_SHAPE, project: 'cap-reveal',
    sheet: 'reveal' }), buildWorld()]);
  const { renderer, scene, camera, lights, shadows, post, hero } = world;
  const subject = hero.userData.parts.bust;
  const probe = new PerspectiveCamera(30, 1, 0.1, 100);
  const st = { fit: null, size: { w: 1, h: 1, phone } };
  const layout = () => {
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    Object.assign(st.size, { w, h });
    st.fit = fitSubject(probe, subject, w, h);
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
    setProgress(p);
    pose(camera, v, st.fit, st.size);
    lights.key.intensity = key0 * v.key;
    copy.style.opacity = v.copy.toFixed(3);
    shadows.render(scene);
    post.render(st.fit.c, v.range, v.bokeh);
    window.__probe = { p, settle: v.settle };
    if (++n === 3) window.__ready = true;
    if (pin !== null && n > 4) renderer.setAnimationLoop(null);
  });
  return { ...world, rig, st };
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
