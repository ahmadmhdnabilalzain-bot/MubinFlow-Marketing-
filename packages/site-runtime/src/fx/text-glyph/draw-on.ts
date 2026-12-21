// Outline draw-on, then fill. The outline is an SVG path (the
// outlines come from vector-kit's outlineText, joined by the caller
// into one `d`); its length is read from the path itself with
// getTotalLength, never guessed from the font size. The stroke runs
// on by dash offset, then the fill fades in. Reduced motion lands on
// the finished, filled letters at once.
export interface DrawOnOptions {
  reducedMotion?: boolean; seconds?: number; fillSeconds?: number;
  fill?: string; stroke?: string;
}
export interface DrawOn {
  length: number; animations: Animation[]; finished: Promise<void>;
  revert: () => void;
}

export function pathLength(path: SVGGeometryElement): number {
  const n = path.getTotalLength();
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error("draw-on needs a path with a length");
  }
  return n;
}

export function drawOn(path: SVGGeometryElement, o: DrawOnOptions = {}):
  DrawOn {
  const length = pathLength(path);
  const fill = o.fill ?? "currentColor";
  const saved = path.getAttribute("style");
  path.style.stroke = o.stroke ?? "currentColor";
  if (o.reducedMotion) {
    path.style.fill = fill;
    path.style.strokeDasharray = "none";
    return { length, animations: [], finished: Promise.resolve(),
      revert: () => restore(path, saved) };
  }
  path.style.strokeDasharray = `${length}`;
  path.style.strokeDashoffset = `${length}`;
  path.style.fill = "transparent";
  const draw = path.animate([{ strokeDashoffset: length },
    { strokeDashoffset: 0 }], { duration: (o.seconds ?? 1.6) * 1000,
    easing: "ease-in-out", fill: "forwards" });
  const fillIn = path.animate([{ fill: "transparent" }, { fill }],
    { duration: (o.fillSeconds ?? 0.6) * 1000, fill: "forwards",
      delay: (o.seconds ?? 1.6) * 1000 });
  // A cancelled run (revert) settles quietly instead of rejecting.
  const finished = fillIn.finished.then(() => undefined, () => undefined);
  return { length, animations: [draw, fillIn], finished,
    revert: () => { draw.cancel(); fillIn.cancel(); restore(path, saved); } };
}

function restore(path: SVGElement, saved: string | null): void {
  if (saved === null) path.removeAttribute("style");
  else path.setAttribute("style", saved);
}
