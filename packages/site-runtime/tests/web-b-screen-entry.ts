// Page script for the web-b screen browser test. It mounts the real
// `mountScreen` on a phone model inside a tall page and gives the test
// hooks to read what the page shows: the block's state, the video
// element's flags, and pixel numbers from screenshots.
import { FrameMeter } from "../src/scenes/form";
import { mountScreen } from "../src/web-b/screen";
import type { Env } from "../src/capabilities";

// The frame budget has its own tests. Here a slow software renderer must
// not end the block half way through what these tests are about.
FrameMeter.prototype.over = () => false;

const q = new URLSearchParams(location.search);
const env: Env = { reducedMotion: q.get("rm") === "1", coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: innerWidth, dpr: 1 };
const A = "#c8643c", B = "#2a7fb8";           // left and right halves

document.body.style.cssText = "margin:0;background:#1b2230";
const blk = document.createElement("div");
blk.id = "blk";
blk.style.cssText = "position:relative;inline-size:800px;block-size:600px";
const spacer = document.createElement("div");
spacer.style.cssText = "block-size:3000px";
document.body.append(blk, spacer);

let canvas: HTMLCanvasElement | undefined;
if (q.get("src") === "canvas") {
  canvas = document.createElement("canvas");
  canvas.width = 64; canvas.height = 64;
  const g = canvas.getContext("2d")!;
  g.fillStyle = A; g.fillRect(0, 0, 32, 64);
  g.fillStyle = B; g.fillRect(32, 0, 32, 64);
}
const block = mountScreen(blk, env, {
  glbUrl: q.get("glb") ?? "/phone.glb", screen: q.get("screen") ?? "Screen",
  ...(q.get("video") ? { video: q.get("video")! } : {}),
  ...(q.get("poster") ? { poster: q.get("poster")! } : {}),
  ...(canvas ? { canvas } : {}),
  ...(q.get("sway") ? { sway: Number(q.get("sway")) } : {}),
});

const pics: Uint8ClampedArray[] = [];
let width = 0;
const w = window as never as Record<string, unknown>;
w["__ws"] = {
  ready: () => block.ready().then(() => ({ form: block.form(),
    reason: block.reason(), source: block.source(), why: block.why() })),
  state: () => {
    const v = blk.querySelector("video");
    return { form: block.form(), reason: block.reason(),
      source: block.source(), why: block.why(), playing: block.playing(),
      frames: block.frames(), video: v ? { muted: v.muted, loop: v.loop,
        playsInline: v.playsInline, autoplay: v.autoplay, paused: v.paused,
        time: v.currentTime, ready: v.readyState } : null,
      space: block.texture()?.colorSpace ?? null };
  },
  // The pixel at (x, y) of a picture we kept.
  keep: async (b64: string) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    pics.push(g.getImageData(0, 0, c.width, c.height).data);
    width = c.width;
    return pics.length - 1;
  },
  px: (i: number, x: number, y: number) => {
    const k = (y * width + x) * 4, d = pics[i]!;
    return [d[k]!, d[k + 1]!, d[k + 2]!];
  },
  // How many pixels of a square around the centre differ.
  differ: (i: number, j: number, half: number) => {
    const a = pics[i]!, b = pics[j]!, h = (a.length / 4 / width) | 0;
    let n = 0;
    for (let y = (h >> 1) - half; y < (h >> 1) + half; y++) {
      for (let x = (width >> 1) - half; x < (width >> 1) + half; x++) {
        const k = (y * width + x) * 4;
        if (Math.abs(a[k]! - b[k]!) + Math.abs(a[k + 1]! - b[k + 1]!) +
          Math.abs(a[k + 2]! - b[k + 2]!) > 24) n++;
      }
    }
    return n;
  },
  // What the canvas source itself holds at one pixel (the truth).
  source: (x: number, y: number) => canvas ?
    Array.from(canvas.getContext("2d")!.getImageData(x, y, 1, 1).data)
      .slice(0, 3) : null,
  // Break the colour space on purpose, to prove the measure can fail.
  breakSpace: () => {
    const t = block.texture()!;
    t.colorSpace = "";
    t.needsUpdate = true;
    t.source.needsUpdate = true;
  },
};
