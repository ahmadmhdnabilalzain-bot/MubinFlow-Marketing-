// Draw an SVG path, and carry a marker along it, as the reader scrolls.
// Reuses the scroll-timeline rungs: native view timelines, Motion's
// scroll() where they are missing, the finished beam when motion is off.
import { isRtl, type Env } from "../../capabilities";
import { drive, type Drive, type DriveOptions } from "./drive";
import { drawTarget, placePath } from "./draw";
import { followTarget } from "./follow";
import type { Span } from "../../scroll-timeline/spec";

export {
  beamProgress, dashOffset, mirrorPathD, pathThrough, type Point,
} from "./spec";
export { pathWidth } from "./draw";

export interface BeamOptions {
  /** Part of the path's crossing the beam is drawn in (0..1). */
  span?: Span;
  /** Carried along the path; drawn around 0,0. */
  marker?: SVGElement | HTMLElement;
  rtl?: boolean;
  force?: DriveOptions["force"];
}
export type Beam = Drive;

export function mountBeam(path: SVGGeometryElement, env: Env,
  o: BeamOptions = {}): Beam {
  const rtl = o.rtl ?? isRtl(path.ownerSVGElement ?? path);
  const d0 = path.getAttribute("d");
  const markerStyle = o.marker?.getAttribute("style") ?? null;
  placePath(path, rtl);
  const targets = [drawTarget(path)];
  if (o.marker) targets.push(followTarget(o.marker, path));
  const run = drive(path, targets, env, {
    span: o.span ?? [0, 0.8], ...(o.force ? { force: o.force } : {}),
  });
  return { ...run, dispose: () => {
    run.dispose();
    path.style.removeProperty("stroke-dasharray");
    path.style.removeProperty("stroke-dashoffset");
    if (d0 !== null) path.setAttribute("d", d0);
    path.removeAttribute("data-beam-d");
    if (markerStyle === null) o.marker?.removeAttribute("style");
    else o.marker?.setAttribute("style", markerStyle);
  } };
}
export { mountPathScrub, milestonePoints, type PathScrubProps }
  from "./block";
