// Checks for search beyond Google (skills/seo-specialist/frameworks/
// other-engines.md): content in the raw HTML, the Bing tag, and video
// markup. They report what the markup shows; they never say a change
// moves a ranking.
import type { Bag } from "./rules";
import type { Facts } from "./types";

/** Under this much text with the scripts below, a page reads empty. */
export const THIN_CHARS = 200;
export const THIN_SCRIPTS = 3;

function videoMarked(p: Facts): boolean {
  return p.jsonLd.some((j) => /"VideoObject"/.test(j));
}

/** Other-engine checks for one page; `home` is the start page. */
export function engineChecks(bag: Bag, p: Facts, home: boolean): void {
  const url = p.finalUrl;
  const x = p.extras;
  if (p.textLength < THIN_CHARS && x.scripts >= THIN_SCRIPTS) {
    bag.add("engine-raw-html-thin", { url, element: "body",
      value: `${p.textLength} chars, ${x.scripts} scripts` });
  }
  if (home && !x.msvalidate) bag.add("engine-bing-tag-missing", { url,
    element: "meta[name=msvalidate.01]" });
  if (x.video !== null && !videoMarked(p)) {
    bag.add("engine-video-no-markup", { url, element: "iframe, video",
      value: x.video });
  }
}
