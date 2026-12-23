// audio-bed: silent until the visitor presses the visible toggle. The
// build made the sound files and the manifest; the block fetches only
// those, after the press. Cues are bound to the mount's own elements
// and to slices of the scroll.
import { mountAudio } from "@rt/web-b/audio";
import type { Adapter } from "../core";
import { href } from "../media/util";

export const audioBed: Adapter = (host, p, env) => {
  const items = (p["items"] ?? []).map((i: any) => i.url
    ? { ...i, url: href(i.url) } : i);
  const h = mountAudio({ items, env, lang: p["lang"] === "ar" ? "ar" : "en",
    volume: p["volume"], bed: p["bedId"] || undefined, host,
    bindings: p["bindings"] ?? [], chapters: p["chapters"] ?? [] });
  if (h.form === "off") throw new Error("this browser has no Web Audio");
  return { dispose: () => h.dispose() };
};
