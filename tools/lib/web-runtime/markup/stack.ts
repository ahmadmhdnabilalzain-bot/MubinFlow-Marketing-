// The layer stack on a page (R2B): solid colours, the order's own
// pictures and the client's own words laid on one canvas with blend
// modes. Pictures and words come from the fallback markup (fill-more).
// Reduced motion draws one still; a stack the package refuses, or a
// browser with no WebGL, leaves the fallback in place.
import { mountStack, type LayerSpec, type SourceSpec }
  from "@pk/layer-stack";
import { fillOf } from "./fill";
import { swapIn } from "./swap";
import type { Adapter } from "../core";

const ARABIC = /[\u0600-\u06ff]/;

const load = (src: string): Promise<HTMLImageElement> => new Promise(
  (ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => bad(new Error(`the picture ${src} did not load`));
    i.src = src;
  });

export const layerStack: Adapter = async (host, p, env) => {
  const f = fillOf("layer-stack", host.innerHTML, p);
  if (!f.ok) throw new Error(f.why);
  const pics = await Promise.all((f.props["images"] as string[]).map(load));
  let at = 0, tx = 0;
  const words: string[] = f.props["words"];
  const sourceOf = (l: any): SourceSpec => {
    if (l.kind === "image") return { kind: "image", image: pics[at++]! };
    if (l.kind === "text") {
      const text = words[tx++]!;
      return { kind: "text", text, colour: l.colour, dir: ARABIC.test(text)
        ? "rtl" : "ltr" };
    }
    return { kind: "solid", colour: l.colour };
  };
  const layers: LayerSpec[] = (p["layers"] as any[]).map((l) => ({
    id: l.id, blend: l.blend, opacity: l.opacity,
    sizing: { fit: "cover" }, source: sourceOf(l) }));
  // the label is the client's own words (a text layer, else the alt of
  // the order's picture) in the page's own language, never a stock word
  const label = words[0] ?? (f.props["alts"] as string[])[0]
    ?? host.getAttribute("aria-label") ?? "";
  const lang = host.closest("[lang]")?.getAttribute("lang") ?? "en";
  swapIn(host, lang, (box) => {
    const cv = document.createElement("canvas");
    cv.width = p["width"]; cv.height = p["height"];
    cv.style.cssText = "display:block;width:100%;height:auto";
    if (label) {
      cv.setAttribute("role", "img");
      cv.setAttribute("aria-label", label);
    } else cv.setAttribute("aria-hidden", "true");
    box.append(cv);
    const m = mountStack(cv, { width: p["width"], height: p["height"],
      layers }, { forceStill: env.reducedMotion });
    if (m.mode === "refused") throw new Error(m.reason ?? "refused");
    m.draw(0);
  });
};
