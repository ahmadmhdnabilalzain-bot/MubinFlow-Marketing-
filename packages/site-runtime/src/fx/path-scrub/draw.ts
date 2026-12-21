// The drawing half of a beam: stroke-dashoffset runs from the whole
// path hidden to the whole path shown.
import type { Target } from "./drive";
import { dashOffset, mirrorPathD } from "./spec";

// The path as the author wrote it, kept so a mirror never stacks.
const ORIGINAL = "data-beam-d";
export function originalD(path: SVGGeometryElement): string {
  if (!path.hasAttribute(ORIGINAL)) {
    path.setAttribute(ORIGINAL, path.getAttribute("d") ?? "");
  }
  return path.getAttribute(ORIGINAL)!;
}

// The path's own coordinate width: the viewBox, else the box it fills.
export function pathWidth(path: SVGGeometryElement): number {
  const svg = path.ownerSVGElement;
  return svg?.viewBox.baseVal.width || svg?.getBoundingClientRect().width
    || path.getBBox().width;
}

// Right-to-left pages draw from the right: the path is mirrored.
export function placePath(path: SVGGeometryElement, rtl: boolean): void {
  const d = originalD(path);
  path.setAttribute("d", rtl ? mirrorPathD(d, pathWidth(path)) : d);
}

export function drawTarget(path: SVGGeometryElement): Target {
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len} ${len}`;
  const set = (t: number): void => {
    path.style.strokeDashoffset = `${dashOffset(len, t)}`;
  };
  set(0);
  return {
    el: path, set,
    from: { strokeDashoffset: len }, to: { strokeDashoffset: 0 },
  };
}
