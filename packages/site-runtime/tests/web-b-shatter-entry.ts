// Page script for the web-b shatter browser test. It mounts the real
// `mountShatter` on a tall page (a sticky block inside a 400vh section)
// and gives the test hooks to read what the page shows: the burst
// progress the block publishes, and picture numbers from a screenshot.
import { FrameMeter } from "../src/scenes/form";
import { mountShatter } from "../src/web-b/shatter";
import type { Env } from "../src/capabilities";

// The frame budget has its own tests. Here a slow software renderer must
// not end the block half way through what these tests are about.
FrameMeter.prototype.over = () => false;

const q = new URLSearchParams(location.search);
const phone = q.get("phone") === "1";
const env: Env = { reducedMotion: q.get("rm") === "1", coarsePointer: phone,
  saveData: false, webgl: true, lowMemory: false, width: innerWidth, dpr: 1 };
const glb = q.get("glb") ?? "/shards.glb";

document.body.style.cssText = "margin:0;background:#1b2230";
const sec = document.createElement("section");
sec.style.cssText = "block-size:400vh;position:relative";
const blk = document.createElement("div");
blk.id = "blk";
blk.style.cssText = "position:sticky;top:0;block-size:100vh;inline-size:100%";
sec.append(blk);
document.body.append(sec);
const block = mountShatter(blk, env, { glbUrl: glb, section: sec,
  mode: "pin" });

const pics: Uint8ClampedArray[] = [];
const BG = [0x1b, 0x22, 0x30];
const w = window as never as Record<string, unknown>;
w["__wc"] = {
  ready: () => block.ready().then(() => ({ form: block.form(),
    reason: block.reason(), frames: block.frames() })),
  state: () => ({ form: block.form(), reason: block.reason(),
    progress: blk.dataset["shatterProgress"] ?? null,
    groups: blk.dataset["shatterGroups"] ?? null,
    frames: block.frames(), scrollY }),
  // Decode a screenshot, keep it, say how much of it is not background
  // and how wide that part is.
  keep: async (b64: string) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    pics.push(d);
    let n = 0, lo = c.width, hi = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (Math.abs(d[i]! - BG[0]!) + Math.abs(d[i + 1]! - BG[1]!) +
        Math.abs(d[i + 2]! - BG[2]!) > 24) {
        n++;
        const x = (i / 4) % c.width;
        if (x < lo) lo = x;
        if (x > hi) hi = x;
      }
    }
    return { index: pics.length - 1, ink: n, width: hi < lo ? 0 : hi - lo + 1 };
  },
  differ: (i: number, j: number) => {
    const a = pics[i]!, b = pics[j]!;
    let n = 0;
    for (let k = 0; k < a.length; k += 4) {
      if (Math.abs(a[k]! - b[k]!) + Math.abs(a[k + 1]! - b[k + 1]!) +
        Math.abs(a[k + 2]! - b[k + 2]!) > 24) n++;
    }
    return n;
  },
};
