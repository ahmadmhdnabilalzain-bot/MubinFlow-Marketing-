// Page script for the web-b explode browser test. It mounts the real
// `mountExplode` on a tall page (a sticky block inside a 400vh
// section) and gives the test hooks to read what the page shows: the
// progress the block publishes, the label boxes, the outline switch,
// and picture numbers from a screenshot.
import { FrameMeter } from "../src/scenes/form";
import { mountExplode, type ExplodeController } from "../src/web-b/explode";
import type { Env } from "../src/capabilities";

// The frame budget has its own tests. Here a slow software renderer must
// not end the block half way through what these tests are about.
FrameMeter.prototype.over = () => false;

const q = new URLSearchParams(location.search);
const rtl = q.get("rtl") === "1";
document.documentElement.dir = rtl ? "rtl" : "ltr";
const env: Env = { reducedMotion: q.get("rm") === "1", coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: innerWidth, dpr: 1 };

document.body.style.cssText = "margin:0;background:#1b2230";
const sec = document.createElement("section");
sec.style.cssText = "block-size:400vh;position:relative";
const blk = document.createElement("div");
blk.id = "blk";
blk.style.cssText = "position:sticky;top:0;block-size:100vh;inline-size:100%";
sec.append(blk);
document.body.append(sec);
let ctl: ExplodeController | null = null;
const block = mountExplode(blk, env, { glbUrl: q.get("glb") ?? "/burner.glb",
  section: sec, mode: "pin", hover: q.get("hover") === "1",
  onController: (c) => { ctl = c; } });

const pics: Uint8ClampedArray[] = [];
const BG = [0x1b, 0x22, 0x30];
const w = window as never as Record<string, unknown>;
w["__wc"] = {
  ready: () => block.ready().then(() => ({ form: block.form(),
    reason: block.reason(), frames: block.frames() })),
  state: () => ({ form: block.form(), reason: block.reason(),
    progress: blk.dataset["explodeProgress"] ?? null,
    outline: blk.dataset["outline"] ?? null,
    frames: block.frames(), scrollY, why: blk.dataset["why"] ?? null,
    hover: blk.dataset["hover"] ?? null }),
  outline: (on?: boolean) => {
    if (!ctl) return null;
    if (on === undefined) ctl.outline.toggle(); else ctl.outline.set(on);
    return ctl.outline.visible();
  },
  labels: () => [...blk.querySelectorAll<HTMLElement>("[data-part]")].map(
    (el) => { const r = el.getBoundingClientRect();
      return { part: el.dataset["part"]!, text: el.textContent,
        dir: el.dir, lang: el.lang, left: r.left, right: r.right,
        opacity: Number(el.style.opacity) }; }),
  layer: () => blk.querySelector<HTMLElement>("[data-explode-labels]")
    ?.dataset["explodeLabels"] ?? null,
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
    let n = 0, lo = c.height, hi = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (Math.abs(d[i]! - BG[0]!) + Math.abs(d[i + 1]! - BG[1]!) +
        Math.abs(d[i + 2]! - BG[2]!) > 60) {
        n++;
        const y = Math.floor(i / 4 / c.width);
        if (y < lo) lo = y;
        if (y > hi) hi = y;
      }
    }
    return { index: pics.length - 1, ink: n,
      height: hi < lo ? 0 : hi - lo + 1 };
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
