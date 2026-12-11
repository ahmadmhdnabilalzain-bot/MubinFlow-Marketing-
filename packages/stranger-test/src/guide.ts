// The guide checker: measures a placement of the mark on a layout
// against the numbers of the short guide. Pure; no model here.
export type Kind = "light" | "dark" | "photo";
export type Rect = { x: number; y: number; w: number; h: number };

export type Layout = {
  id: string; kind: Kind; width: number; height: number;
  /** Things on the layout the mark must keep clear of. */
  obstacles?: Rect[];
  /** A picture of the layout, shown to the model if given. */
  image?: string;
};

/** The guide: its words and pictures, and the numbers the checker
 * measures with. The model is shown the numbers in the prompt too. */
export type Guide = {
  text: string;
  images?: { name: string; path: string }[];
  /** Clear space round the mark, as a share of the mark's height. */
  clearSpace: number;
  /** Smallest height of the mark in px. */
  minHeightPx: number;
  /** The colour version to use on each kind of layout. */
  versions: Record<Kind, string>;
};

export type Placement = Rect & { layout: string; version: string };
export type Judged = { layout: string; ok: boolean; faults: string[] };

const TOLERANCE = 0.03;

function near(a: Rect, b: Rect, gap: number): boolean {
  return a.x - gap < b.x + b.w && b.x < a.x + a.w + gap
    && a.y - gap < b.y + b.h && b.y < a.y + a.h + gap;
}

function shape(p: Placement, aspect: number): string[] {
  if (!(p.w > 0 && p.h > 0)) return ["the mark has no size"];
  const off = Math.abs(p.w / p.h - aspect) / aspect;
  return off > TOLERANCE
    ? [`the mark is distorted (ratio ${(p.w / p.h).toFixed(2)}, `
      + `should be ${aspect.toFixed(2)})`] : [];
}

/** The faults of one placement; none means it is right. */
export function judgePlacement(p: Placement, l: Layout, g: Guide,
  aspect: number): Judged {
  const faults = shape(p, aspect);
  if (faults.length === 0) {
    const gap = g.clearSpace * p.h;
    if (p.h < g.minHeightPx) {
      faults.push(`below the minimum height (${p.h} < ${g.minHeightPx})`);
    }
    if (p.x < gap || p.y < gap || p.x + p.w > l.width - gap
      || p.y + p.h > l.height - gap) {
      faults.push(`less than ${gap.toFixed(1)} px of clear space `
        + `from the edge`);
    }
    if ((l.obstacles ?? []).some((o) => near(p, o, gap))) {
      faults.push(`less than ${gap.toFixed(1)} px of clear space `
        + `from another element`);
    }
  }
  if (p.version !== g.versions[l.kind]) {
    faults.push(`colour version "${p.version}" on a ${l.kind} layout `
      + `(the guide says "${g.versions[l.kind]}")`);
  }
  return { layout: l.id, ok: faults.length === 0, faults };
}

/** Judge every layout; a layout with no placement is a fault. */
export function judgeAll(ps: Placement[], ls: Layout[], g: Guide,
  aspect: number): Judged[] {
  return ls.map((l) => {
    const p = ps.find((x) => x.layout === l.id);
    return p ? judgePlacement(p, l, g, aspect)
      : { layout: l.id, ok: false, faults: ["no placement was given"] };
  });
}
