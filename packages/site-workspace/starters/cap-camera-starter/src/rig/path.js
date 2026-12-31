// The four-chapter camera path, scroll-scrubbed through Theatre.js.
// Landscape plays the authored camera; portrait (or ?framed) computes one
// pose per chapter from bounding boxes and lets Theatre time them.
import { PerspectiveCamera, Vector3 } from 'three';
import { createRig, PATH_SHAPE } from './theatre.js';
import { buildWorld, subjectOf } from './scene.js';
import { makeScroll, pinnedChapter } from './scroll.js';
import { applyLight } from './lights.js';
import { frameSubject } from './frame.js';
import { ndcRect, toPx } from '../lib/fit.js';
import { CHAPTERS, LENGTH, stillAt } from './chapters.js';
import { smooth } from '../lib/timeline.js';
import { setProgress } from './chrome.js';

const panels = () => [...document.querySelectorAll('.panel')];

export async function mountPath({ framed: force = false } = {}) {
  const [rig, world] = await Promise.all([
    createRig({ url: `${import.meta.env.BASE_URL}state/camera.json`, shape: PATH_SHAPE }),
    buildWorld()]);
  const { camera, renderer, scene, lights, post, shadows } = world;
  const probe = new PerspectiveCamera(30, 1, 0.1, 100);
  const state = { framed: force, poses: [], report: [], masks: [] };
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
    applyLight(v, lights, scene);
    weigh(els, v.t);
    setProgress(p);
    if (state.framed) {
      mask(world.hero, state.masks, v.t, pin === null ? 0.14 : 1);
    }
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

// Portrait: parts that would sit under the copy shrink to nothing for
// that chapter (decided from the framed pose, eased, never a hard pop).
function mask(hero, masks, t, rate) {
  const m = masks[Math.round(t)];
  if (!m) return;
  for (const [name, part] of Object.entries(hero.userData.parts)) {
    const s = part.scale.x + ((m[name] ? 1 : 0.001) - part.scale.x) * rate;
    part.scale.setScalar(s);
    part.visible = s > 0.02;
  }
}

function clearOfCopy(probe, hero, subject, copyBottom, h) {
  const out = {}, keep = new Set([].concat(subject));
  for (const [name, part] of Object.entries(hero.userData.parts)) {
    const top = toPx(ndcRect(probe, part), 1, h).top;
    out[name] = keep.has(part) || top >= copyBottom - 2;
  }
  return out;
}

function computePoses(st, probe, world, w, h) {
  const els = panels();
  probe.aspect = w / h;
  probe.fov = 30;
  probe.updateProjectionMatrix();
  const pinTop = els[0].parentElement.getBoundingClientRect().top;
  st.poses = CHAPTERS.map((c, i) => {
    const copyBottom = els[i].getBoundingClientRect().bottom - pinTop;
    const subject = subjectOf(world.hero, c.subject);
    const pose = frameSubject(probe, subject, world.centre, c.view,
      { w, h, copyBottom });
    st.masks[i] = clearOfCopy(probe, world.hero, c.subject === 'all'
      ? Object.values(world.hero.userData.parts) : subject, copyBottom, h);
    return pose;
  });
  st.report = st.poses.map((p, i) => ({ chapter: CHAPTERS[i].id,
    top: +p.top.toFixed(3), bottom: +p.bottom.toFixed(3), ok: p.ok,
    rung: p.rung }));
  document.body.dataset.frame = JSON.stringify(st.report);
}
