// The master timeline: camera, flights, the press, all on one scrub.
import { Timeline } from '../tween.js';
import { HOVER, HOVER_Z } from './stamp.js';

function markPos(p) {
  return {
    x: p.rest.x + p.markLocal.x,
    z: p.rest.z + p.markLocal.z,
    y: p.s.th + 0.02,
  };
}

// Land the press on a piece and leave the mark. Used by both timelines.
function press(tl, at, p, S, prev) {
  const m = markPos(p);
  const q = markPos(prev);
  tl.fromTo(S.shockPos, { x: q.x, z: q.z }, { x: m.x, z: m.z,
    duration: 0.001 }, at + 0.3);
  tl.fromTo(S.stamp.position, { y: HOVER, z: m.z + HOVER_Z },
    { y: m.y, z: m.z, duration: 0.35, ease: 'power4.in' }, at);
  tl.fromTo(S.shock, { t: 0 }, { t: 1, duration: 1.5, ease: 'power2.out' },
    at + 0.35);
  tl.fromTo(S.shock, { flash: 1 }, { flash: 0, duration: 0.9,
    ease: 'power2.out' }, at + 0.35);
  tl.fromTo(S.shake, { v: 1 }, { v: 0, duration: 0.7, ease: 'power3.out' },
    at + 0.35);
  tl.fromTo(p.st, { mark: 0 }, { mark: 1, duration: 0.55,
    ease: 'back.out(2.2)' }, at + 0.33);
  tl.fromTo(p.st, { appr: 0 }, { appr: 1, duration: 1.1,
    ease: 'power2.out' }, at + 0.4);
  tl.fromTo(p.st, { dip: 0 }, { dip: -0.025, duration: 0.24, ease: 'bump' },
    at + 0.33);
  tl.fromTo(S.stamp.position, { y: m.y, z: m.z },
    { y: HOVER, z: m.z + HOVER_Z, duration: 0.8, ease: 'power2.out' },
    at + 0.7);
}

// Time-based opening: the first piece lands and is approved at once.
export function introTimeline(S, pieces) {
  const p = pieces[0];
  const m = markPos(p);
  S.stamp.position.set(m.x, HOVER, m.z + HOVER_Z);
  const tl = new Timeline();
  tl.fromTo(p.st, { fly: 1 }, { fly: 0, duration: 1.9, ease: 'expo.out' }, 0);
  press(tl, 1.55, p, S, p);
  return tl.build();
}

export function masterTimeline(S, pieces, dir, chipState) {
  const tl = new Timeline();
  tl.fromTo(S.L, { v: 0 }, { v: 1, duration: 9, ease: 'power2.inOut' }, 0);
  pieces.forEach((p, i) => {
    if (i === 0) return;
    const at = i * 10;
    tl.fromTo(S.cam, { u: i - 1 }, { u: i, duration: 7.5,
      ease: 'power2.inOut' }, at - 8.2);
    tl.fromTo(p.st, { fly: 1 }, { fly: 0, duration: 5.5,
      ease: 'power3.out' }, at - 8);
    const prev = markPos(pieces[i - 1]);
    const m = markPos(p);
    tl.fromTo(S.stamp.position, { x: prev.x, z: prev.z + HOVER_Z },
      { x: m.x, z: m.z + HOVER_Z, duration: 5, ease: 'power2.inOut' },
      at - 6.5);
    press(tl, at + 0.2, p, S, pieces[i - 1]);
    tl.fromTo(chipState[i], { v: 0.25 }, { v: 1, duration: 0.7,
      ease: 'back.out(2)' }, at + 0.5);
  });
  tl.fromTo(S.cam, { u: 4 }, { u: 5, duration: 7.5, ease: 'power2.inOut' },
    41.8);
  tl.fromTo(S.L, { v: 1 }, { v: 2, duration: 7, ease: 'power2.inOut' }, 42);
  tl.fromTo(S.stamp.position, { y: HOVER }, { y: HOVER + 9, duration: 5,
    ease: 'power2.in' }, 43);
  pieces.forEach((p, i) => {
    tl.fromTo(p.st, { gx: 0 }, { gx: 1, duration: 5, ease: 'power3.inOut' },
      42.5 + i * 0.5);
    tl.fromTo(p.st, { appr: 1 }, { appr: 1.7, duration: 4,
      ease: 'sine.inOut' }, 45);
  });
  tl.pad(50);
  return tl.build();
}
