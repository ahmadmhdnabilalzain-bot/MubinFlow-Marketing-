// One place that decides how much to draw.
const q = (s) => matchMedia(s).matches;

export function tier() {
  const touch = q('(hover: none)') || q('(max-width: 700px)');
  return {
    calm: q('(prefers-reduced-motion: reduce)'), // flat, no canvas
    touch, // scroll only, no pointer
    focus: !touch, // depth of field only on desktop
    width: touch ? 1024 : 2048, // plate texture width
    dpr: touch ? 1 : Math.min(devicePixelRatio, 1.5),
  };
}

// 0..1 progress of a tall section through the viewport.
export function progress(el) {
  const r = el.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
}
