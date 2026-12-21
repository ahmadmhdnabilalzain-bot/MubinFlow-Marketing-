// Runs in the page: mounts the cloth, tracks real pointer events, and
// reports what happened. Bundled by live/bundle.ts for the tests and
// the live run.
import {
  mountCloth, trackPointer, type ClothLayer, type Look, type MountOptions,
} from "../src/index";

const live: { layer?: ClothLayer; stop?: () => void } = {};
const flag = (w: number, h: number) => {
  const px: number[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const stripe = Math.floor((x / w) * 6) % 2;
      px.push(stripe ? 40 : 230, stripe ? 150 : 90, stripe ? 190 : 30, 255);
    }
  return { width: w, height: h,
    data: Float32Array.from(px, (v) => v / 255) };
};

const api = {
  openPicture(opts: MountOptions, look: Look, px: number[], w: number,
    h: number) {
    document.body.innerHTML = "<canvas id=c></canvas>";
    const canvas = document.getElementById("c") as HTMLCanvasElement;
    live.layer = mountCloth(canvas, { width: w, height: h,
      data: Float32Array.from(px, (v) => v / 255) }, { ...opts, look });
    live.stop = trackPointer(canvas, live.layer);
    return { mode: live.layer.mode, frames: live.layer.frames() };
  },
  open(opts: MountOptions, look: Look) {
    document.body.innerHTML = "<canvas id=c></canvas>";
    const canvas = document.getElementById("c") as HTMLCanvasElement;
    canvas.style.cssText = "width:288px;height:192px;display:block";
    live.layer = mountCloth(canvas, flag(96, 48), { ...opts, look });
    live.stop = trackPointer(canvas, live.layer);
    return { mode: live.layer.mode, frames: live.layer.frames() };
  },
  frames: () => live.layer!.frames(),
  /** Puts the canvas off screen (a tall page, scrolled down) or back. */
  scroll(away: boolean) {
    document.body.style.cssText = "margin:0;min-height:6000px";
    window.scrollTo(0, away ? 5000 : 0);
  },
  /** The canvas's own loss and restore events; true if the loss was
   * handled (the page called preventDefault, as it must to be restored). */
  context(kind: "contextlost" | "contextrestored") {
    const c = document.getElementById("c") as HTMLCanvasElement;
    const e = new Event(kind, { cancelable: true });
    c.dispatchEvent(e);
    return e.defaultPrevented;
  },
  sum() {
    const c = document.getElementById("c") as HTMLCanvasElement;
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height)
      .data;
    let s = 0;
    for (let i = 0; i < d.length; i++) s += d[i]! * ((i % 97) + 1);
    return s;
  },
  async wait(ms: number) { await new Promise((r) => setTimeout(r, ms)); },
  setLook: (l: Look) => live.layer!.setLook(l),
  mid: () => live.layer!.cloth.pos[(4 * 13 + 6) * 3 + 2],
  png: () => (document.getElementById("c") as HTMLCanvasElement)
    .toDataURL("image/png"),
};
(globalThis as unknown as { LIVE: typeof api }).LIVE = api;
