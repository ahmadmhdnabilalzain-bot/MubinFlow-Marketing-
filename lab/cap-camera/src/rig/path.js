// The four-chapter camera path, scroll-scrubbed through Theatre.js.
// Landscape plays the authored camera; portrait (or ?framed) computes one
// pose per chapter from bounding boxes and lets Theatre time them.
import { PerspectiveCamera, Vector3 } from 'three';
import { createRig, PATH_SHAPE } from './theatre.js';
import { buildWorld, subjectOf } from './scene.js';
import { makeScroll, pinnedChapter } from './scroll.js';
import { applyLight } from './lights.js';
import { frameSubject } from './frame.js';
import { CHAPTERS, LENGTH, stillAt } from './chapters.js';
import { smooth } from '../lib/timeline.js';

const panels = () => [...document.querySelectorAll('.panel')];

export async function mountPath({ framed: force = false } = {}) {
  const [rig, world] = await Promise.all([
    createRig({ url: '/state/camera.json', shape: PATH_SHAPE }),
    buildWorld()]);
  const { camera, renderer, scene, lights, post, shadows, floor } = world;
  const probe = new PerspectiveCamera(30, 1, 0.1, 100);
  const state = { framed: force, poses: [], report: [] };
  const layout = () => {
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    state.framed = force || h > w;
    camera.setViewOffset(w, h, state.framed ? 0 : -w * 0.16, 0, w, h);
    if (state.framed) computePoses(state, probe, world, w, h);
  };
  addEventListener('resize', layout);
  layout();
  const sc = makeScroll();
  const pin = pinnedChapter();
  const els = panels();
  let n = 0;
  renderer.setAnimationLoop((now) => {
    const p = pin === null ? sc.progress(now) : 0;
    const v = rig.at(pin === null ? p * LENGTH : stillAt(pin));
    place(camera, v, state);
    applyLight(v, lights, scene, floor);
    weigh(els, v.t);
    shadows.render(scene);
    post.render(new Vector3(v.fp.x, v.fp.y, v.fp.z), v.range, v.bokeh);
    window.__probe = { p, t: v.t, framed: state.framed };
    if (++n === 3) window.__ready = true;
    if (pin !== null && n > 4) renderer.setAnimationLoop(null);
  });
  window.__frame = state;
  return { ...world, rig, state };
}

// Panel opacity from the eased chapter index: neighbours overlap so the
// copy never blanks mid-move; the offset makes the hand-off drift.
function weigh(els, t) {
  els.forEach((el, i) => {
    const d = t - i;
    const w = 1 - smooth(0.3, 0.8, Math.abs(d));
    el.style.opacity = w.toFixed(3);
    el.style.transform = `translateY(${(-d * 14).toFixed(1)}px)`;
  });
}

function place(camera, v, st) {
  if (!st.framed) {
    camera.position.set(v.pos.x, v.pos.y, v.pos.z);
    camera.lookAt(v.aim.x, v.aim.y, v.aim.z);
    camera.fov = v.fov;
  } else {
    const i = Math.min(CHAPTERS.length - 2, Math.floor(v.t));
    const f = Math.min(1, Math.max(0, v.t - i));
    const a = st.poses[i], b = st.poses[i + 1];
    camera.position.lerpVectors(a.pos, b.pos, f);
    camera.lookAt(new Vector3().lerpVectors(a.aim, b.aim, f));
    camera.fov = 30;
  }
  camera.updateProjectionMatrix();
}

function computePoses(st, probe, world, w, h) {
  const els = panels();
  probe.aspect = w / h;
  probe.fov = 30;
  probe.updateProjectionMatrix();
  const pinTop = els[0].parentElement.getBoundingClientRect().top;
  st.poses = CHAPTERS.map((c, i) => {
    const copyBottom = els[i].getBoundingClientRect().bottom - pinTop;
    return frameSubject(probe, subjectOf(world.hero, c.subject),
      world.centre, c.view, { w, h, copyBottom });
  });
  st.report = st.poses.map((p, i) => ({ chapter: CHAPTERS[i].id,
    top: +p.top.toFixed(3), bottom: +p.bottom.toFixed(3), ok: p.ok,
    rung: p.rung }));
  document.body.dataset.frame = JSON.stringify(st.report);
}
