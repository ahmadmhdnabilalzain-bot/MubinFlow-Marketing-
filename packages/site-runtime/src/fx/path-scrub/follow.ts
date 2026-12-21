// The following half of a beam: a marker (drawn around 0,0) carried
// along the path. Native timelines move it with offset-distance; the
// other rungs read the point from the path itself. Both land on the
// same spot.
import type { Target } from "./drive";

export function followTarget(marker: SVGElement | HTMLElement,
  path: SVGGeometryElement): Target {
  const len = path.getTotalLength();
  const d = path.getAttribute("d") ?? "";
  const m = marker as HTMLElement;
  // The offset path lives in the keyframes, so only a native timeline
  // moves the marker that way; the other rungs use a plain transform.
  const base = { offsetPath: `path("${d}")`, offsetRotate: "0deg",
    transform: "none" };
  const set = (t: number): void => {
    const p = path.getPointAtLength(len * Math.min(1, Math.max(0, t)));
    m.style.transform = `translate(${p.x}px,${p.y}px)`;
  };
  set(0);
  return {
    el: marker, set,
    from: { ...base, offsetDistance: "0%" },
    to: { ...base, offsetDistance: "100%" },
  };
}
