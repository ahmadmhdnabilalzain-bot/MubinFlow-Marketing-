// ar-viewer: a model with a poster and an AR button only where the
// device has an AR path. The viewer library is inside the page's one
// script (bundled, started on demand), so the page adds no second
// script and asks the network for nothing but the order's own files.
import { detectArEnv, mountAr } from "@rt/web-b/ar";
import { loadBundledViewer } from "@rt/web-b/ar/bundled";
import type { Adapter } from "../core";
import { href, tuck } from "../media/util";

export const arViewer: Adapter = async (host, p, env) => {
  const kept = [...host.children];
  const h = mountAr({ host, src: href(p["src"]), poster: href(p["poster"]),
    alt: String(p["alt"] ?? ""), lang: p["lang"] === "ar" ? "ar" : "en",
    env, arEnv: await detectArEnv(), scale: p["scale"],
    placement: p["placement"], loadViewer: loadBundledViewer });
  // the poster the model wrote is now the block's own poster
  const back = tuck(kept, true);
  return { dispose: () => { h.dispose(); back(); } };
};
