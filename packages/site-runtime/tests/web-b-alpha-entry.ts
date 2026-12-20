// Page script for the web-b alpha browser test. A cut-out loop sits in
// a sticky 320 x 180 box on a coloured page; the hooks read the alpha
// of what the page shows, and the colour of a screenshot's pixels.
import { mountAlpha, sourcesFromManifest, type AlphaManifest }
  from "../src/web-b/alpha";
import type { Env } from "../src/capabilities";

const q = new URLSearchParams(location.search);
const env: Env = { reducedMotion: q.get("rm") === "1", coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: innerWidth, dpr: 1 };
const deny = (q.get("deny") ?? "").split(",").filter(Boolean);
const vid = document.createElement("video");
const support = { canPlayType: (t: string) =>
  deny.some((d) => t.includes(d)) ? "" : vid.canPlayType(t) };

document.body.style.cssText = "margin:0;background:#2f7d6b";
const sec = document.createElement("section");
sec.style.cssText = "block-size:400vh;position:relative";
const host = document.createElement("div");
host.id = "host";
host.style.cssText = "position:sticky;top:0;inline-size:320px;"
  + "block-size:180px;margin-inline-start:40px";
sec.append(host);
document.body.append(sec);

const w = window as never as Record<string, unknown>;
let block: ReturnType<typeof mountAlpha> | null = null;

/** Alpha plane (0-255) of the video or canvas in the host. */
function alphaPlane(): number[] | null {
  const el = host.querySelector("video, canvas, img") as
    HTMLVideoElement | HTMLCanvasElement | HTMLImageElement | null;
  if (!el) return null;
  const c = document.createElement("canvas");
  c.width = 320; c.height = 180;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(el, 0, 0, 320, 180);
  const d = ctx.getImageData(0, 0, 320, 180).data;
  return Array.from({ length: 320 * 180 }, (_, i) => d[i * 4 + 3] as number);
}

w["__wa"] = {
  mount: async (manifest: AlphaManifest) => {
    block = mountAlpha(host, env, { sources: sourcesFromManifest(manifest,
      "/media/"), alt: "Gold ring", section: sec, support });
    return { rung: block.rung(), choice: block.choice };
  },
  state: () => {
    const v = host.querySelector("video");
    return { rung: block?.rung() ?? null, failed: block?.failed() ?? [],
      tag: host.firstElementChild?.tagName ?? null,
      label: host.firstElementChild?.getAttribute("aria-label")
        ?? host.firstElementChild?.getAttribute("alt") ?? null,
      time: v ? v.currentTime : null, ready: v ? v.readyState : null,
      scrollY };
  },
  alpha: alphaPlane,
  // Colour of pixels in a PNG screenshot, [r, g, b, a] for each [x, y].
  pixels: async (b64: string, pts: [number, number][]) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    return pts.map(([x, y]) => Array.from(ctx.getImageData(x, y, 1, 1).data));
  },
};
