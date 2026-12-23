// The timeline as a studio composition: the conformed clips as
// footage on the picture component, the studio's joins between them,
// titles as the studio's own components, the sound mix as one bed.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { layout, totalFrames, type Placed } from "./layout";
import type { Timeline } from "./timeline";

/** The studio package's folder, from its own entry point. */
export function studioRoot(): string {
  const entry = fileURLToPath(
    import.meta.resolve("@payroll/marketing-studio"));
  return path.dirname(path.dirname(entry));
}

const FONTS = [["plex", "en", 400, "IBMPlexSans-Regular"],
  ["plex", "en", 700, "IBMPlexSans-Bold"],
  ["plex-ar", "ar", 400, "IBMPlexSansArabic-Regular"],
  ["plex-ar", "ar", 700, "IBMPlexSansArabic-Bold"]] as const;

/** Where a composition file goes so `../assets/...` finds the fonts. */
export function lay(work: string): string {
  const dir = path.join(work, "compositions");
  fs.mkdirSync(dir, { recursive: true });
  const link = path.join(work, "assets");
  if (!fs.existsSync(link)) {
    fs.symlinkSync(path.join(studioRoot(), "assets"), link, "dir");
  }
  return path.join(dir, "edit.json");
}

type Conformed = Map<string, string>;

/** The margins words keep from the edge, in pixels. */
export type Safe = { top: number; bottom: number; left: number;
  right: number };

/** The product's own margins: a tenth top and bottom, 6% at the sides. */
export const defaultSafe = (t: Timeline): Safe => ({
  top: Math.round(t.canvas.height * 0.1),
  bottom: Math.round(t.canvas.height * 0.1),
  left: Math.round(t.canvas.width * 0.06),
  right: Math.round(t.canvas.width * 0.06) });

/** A profile's safe zone (a share of the frame, or pixels) in pixels. */
export function safeOf(t: Timeline, z: { unit: "fraction" | "px"; top:
  number; bottom: number; left: number; right: number }): Safe {
  const k = (v: number, of: number) => Math.round(z.unit === "px" ? v
    : v * of);
  return { top: k(z.top, t.canvas.height), bottom: k(z.bottom,
    t.canvas.height), left: k(z.left, t.canvas.width),
  right: k(z.right, t.canvas.width) };
}

/** One layer alone for `frames` frames over a flat plate (a solid
 * colour movie), so the layer's own transparency can be recovered by
 * rendering it over two plates. */
export function layerComposition(t: Timeline, l: Timeline["layers"][number],
  plate: string, safe?: Safe): Record<string, unknown> {
  const { width: w, height: h, fps } = t.canvas;
  const frames = Math.max(1, Math.round(l.seconds * fps));
  return { title: l.id, canvas: { width: w, height: h, fps, frames },
    safe: safe ?? defaultSafe(t),
    fonts: FONTS.map(([id, lang, weight, f]) => ({ id, lang, weight,
      file: `../assets/fonts/${f}.woff2`, ...(lang === "ar"
        ? { scale: 1.17 } : {}) })),
    sources: [{ id: "plate", kind: "footage", path: plate, fps }],
    tracks: [{ id: "plate", clips: [{ id: "plate-c", component: "picture",
      from: 0, to: frames - 1, layer: 0, props: { source: "plate",
        scrim: "none", fadeIn: 0 } }] },
    { id: "layer", clips: [{ id: l.id, component: l.component, from: 0,
      to: frames - 1, layer: 500, props: l.props }] }],
    cues: [], joins: [], finish: [], render: { blurSamples: 1 } };
}

/** The studio composition (a plain object) for a timeline. */
export function composition(t: Timeline, conformed: Conformed,
  mix: string | null): Record<string, unknown> {
  const fps = t.canvas.fps;
  const placed = layout(t);
  const frames = totalFrames(t);
  const { width: w, height: h } = t.canvas;
  const sources = [...placed.map((p) => ({ id: p.clip.id,
    kind: "footage", path: conformed.get(p.clip.id) as string, fps })),
  ...(mix ? [{ id: "mix", kind: "sound", path: mix }] : [])];
  const pic = placed.map((p, i) => ({ id: `pic-${p.clip.id}`,
    component: "picture", from: p.start, to: p.start + p.frames - 1,
    layer: i, props: { source: p.clip.id, scrim: "none", fadeIn: 0,
      push: 1 } }));
  const titles = t.layers.map((l) => ({ id: l.id, component: l.component,
    from: Math.round(l.at * fps),
    to: Math.min(frames - 1, Math.round((l.at + l.seconds) * fps) - 1),
    layer: 500, props: l.props }));
  return { title: t.title ?? "edit",
    canvas: { width: w, height: h, fps, frames },
    safe: { top: Math.round(h * 0.1), bottom: Math.round(h * 0.1),
      left: Math.round(w * 0.06), right: Math.round(w * 0.06) },
    fonts: FONTS.map(([id, lang, weight, f]) => ({ id, lang, weight,
      file: `../assets/fonts/${f}.woff2`, ...(lang === "ar"
        ? { scale: 1.17 } : {}) })),
    sources,
    tracks: [{ id: "picture", clips: pic },
      ...(titles.length ? [{ id: "titles", clips: titles }] : [])],
    cues: mix ? [{ id: "mix", source: "mix", role: "bed", at: 0,
      to: frames - 1, gainDb: 0, fadeInFrames: 0, fadeOutFrames: 0 }] : [],
    joins: joins(placed), finish: t.finish.map((f) => ({ ...f })),
    render: { blurSamples: 1 } };
}

function joins(placed: Placed[]) {
  return placed.flatMap((p, i) => (p.joinFrames > 0 && p.clip.join
    ? [{ id: `join-${i}`, kind: p.clip.join.kind,
      out: `pic-${(placed[i - 1] as Placed).clip.id}`,
      in: `pic-${p.clip.id}`, at: p.start, frames: p.joinFrames,
      props: p.clip.join.props }] : []));
}
