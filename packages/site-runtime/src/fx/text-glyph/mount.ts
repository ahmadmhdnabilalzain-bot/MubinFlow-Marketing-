// Mount the effect on the host's own text lines (or the host itself).
import { outlineFill } from "./outline-fill";
import { splitText } from "./split";

export interface GlyphMount {
  mode: "split" | "outline"; seconds?: number | undefined;
  shift?: number | undefined;
}
const LINES = "h1,h2,h3,h4,h5,h6,p,span,li,div";

export function mountTextGlyph(host: HTMLElement, o: GlyphMount,
  env: { reducedMotion: boolean }): { dispose: () => void } {
  const kids = Array.from(host.querySelectorAll<HTMLElement>(LINES))
    .filter((k) => !k.children.length && (k.textContent ?? "").trim());
  const done = (kids.length ? kids : [host]).map((t) => o.mode === "outline"
    ? outlineFill(t, { reducedMotion: env.reducedMotion, seconds: o.seconds })
    : splitText(t, { reducedMotion: env.reducedMotion, shiftPx: o.shift,
      seconds: o.seconds }));
  return { dispose: () => done.forEach((d) => "revert" in d && d.revert()) };
}
