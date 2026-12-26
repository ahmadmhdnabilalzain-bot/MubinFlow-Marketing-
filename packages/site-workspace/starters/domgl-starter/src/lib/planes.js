import { damp } from './tween.js';

// Per-tile state: hover, pointer uv and the values the engine reads.
export function makeTile(el, plane) {
  const t = {
    el, plane, hover: 0, hoverTarget: 0, mouse: [0.5, 0.5],
    mouseTarget: [0.5, 0.5], radius: 14, alpha: 1, override: null,
    rotX: 0, rotY: 0, z: 0,
  };
  const point = (e) => {
    const r = el.getBoundingClientRect();
    t.mouseTarget = [(e.clientX - r.left) / r.width,
      1 - (e.clientY - r.top) / r.height];
  };
  el.addEventListener('pointerenter', (e) => {
    point(e); t.mouse = [...t.mouseTarget]; t.hoverTarget = 1;
  });
  el.addEventListener('pointermove', point);
  el.addEventListener('pointerleave', () => { t.hoverTarget = 0; });
  // touch has no hover: a tap makes one ripple that fades out
  el.addEventListener('pointerdown', (e) => {
    point(e); t.mouse = [...t.mouseTarget]; t.hoverTarget = 1;
    if (e.pointerType !== 'mouse') {
      setTimeout(() => { t.hoverTarget = 0; }, 450);
    }
  });
  return t;
}

export function stepTile(t, rect, vel, dt) {
  t.hover = damp(t.hover, t.hoverTarget, 6, dt);
  t.mouse[0] = damp(t.mouse[0], t.mouseTarget[0], 12, dt);
  t.mouse[1] = damp(t.mouse[1], t.mouseTarget[1], 12, dt);
  const r = t.override ? t.override(rect) : rect;
  t.plane.set(r, {
    vel, hover: t.hover, mouse: t.mouse, alpha: t.alpha,
    radius: t.radius, rotX: t.rotX, rotY: t.rotY, z: t.z,
  });
}
