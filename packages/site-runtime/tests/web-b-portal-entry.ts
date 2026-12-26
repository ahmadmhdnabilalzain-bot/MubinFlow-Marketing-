// Page script for the web-b portal browser test. It mounts the real
// `mountPortal` on a tall page (a sticky block in a 400vh section).
// The outer scene is an orange knot on the page colour; the inner
// scene is a grid of magenta spheres, drawn over a teal frame fill.
// Colours are flat (no lights) so a pixel can be named by its colour.
import { FrameMeter } from "../src/scenes/form";
import type * as T from "three";
import { mountPortal, type PortalLayer } from "../src/web-b/portal";
import type { Env } from "../src/capabilities";

// The frame budget has its own tests. Here a slow software renderer must
// not end the block half way through what these tests are about.
FrameMeter.prototype.over = () => false;
import { setThree } from "../src/three-kit";
import * as FULL from "three";

// this fixture draws a knot and spheres: it hands in the whole library
setThree(FULL);

const q = new URLSearchParams(location.search);
if (q.get("dir")) document.documentElement.dir = q.get("dir")!;
const phone = q.get("phone") === "1";
const env: Env = { reducedMotion: q.get("rm") === "1", coarsePointer: phone,
  saveData: false, webgl: q.get("webgl") !== "0", lowMemory: false,
  width: innerWidth, dpr: 1 };

document.body.style.cssText = "margin:0;background:#1b2230";
const sec = document.createElement("section");
sec.style.cssText = "block-size:400vh;position:relative";
const blk = document.createElement("div");
blk.id = "blk";
blk.style.cssText = "position:sticky;top:0;block-size:100vh;inline-size:100%";
sec.append(blk);
document.body.append(sec);

function layer(THREE: typeof T, build: (s: T.Scene) => void): PortalLayer {
  const scene = new THREE.Scene();
  build(scene);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  return { scene, camera, resize: (w, h) => {
    camera.aspect = w / h; camera.updateProjectionMatrix(); } };
}
const outer = (THREE: typeof T) => layer(THREE, (s) => {
  const m = new THREE.Mesh(new THREE.TorusKnotGeometry(2.2, 0.7, 120, 16),
    new THREE.MeshBasicMaterial({ color: 0xff8a1f }));
  s.add(m);
});
const inner = (THREE: typeof T) => layer(THREE, (s) => {
  const mat = new THREE.MeshBasicMaterial({ color: 0xff2fb3 });
  for (const x of [-5, 0, 5]) for (const y of [-3, 0, 3]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), mat);
    m.position.set(x, y, 0);
    s.add(m);
  }
});

const block = mountPortal(blk, env, { outer: (T) => outer(T),
  inner: (T) => inner(T), innerColour: "#0a7d6e", mode: "pin", section: sec });

const pics: { d: Uint8ClampedArray; w: number; h: number }[] = [];
const near = (a: number[], b: number[], tol: number) =>
  Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) +
  Math.abs(a[2]! - b[2]!) <= tol;
const COL = { page: [27, 34, 48], orange: [255, 138, 31],
  teal: [10, 125, 110], magenta: [255, 47, 179] };
const w = window as never as Record<string, unknown>;
w["__wp"] = {
  ready: () => block.ready().then(() => ({ form: block.form(),
    reason: block.reason(), frames: block.frames() })),
  state: () => ({ form: block.form(), reason: block.reason(),
    portal: blk.dataset["portal"] ?? null, frames: block.frames(),
    stats: block.stats(), frame: block.frame(), steps: block.steps(),
    frameMs: block.frameMs(), budgetMs: block.budgetMs(),
    canvases: blk.querySelectorAll("canvas").length }),
  // Context facts read from the canvas the block made.
  gl: () => {
    const c = blk.querySelector("canvas")!;
    const g = (c.getContext("webgl2") ?? c.getContext("webgl"))!;
    return { stencil: g.getContextAttributes()!.stencil,
      stencilBits: g.getParameter(g.STENCIL_BITS) as number };
  },
  keep: async (b64: string) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    pics.push({ d: g.getImageData(0, 0, c.width, c.height).data,
      w: c.width, h: c.height });
    return pics.length - 1;
  },
  at: (i: number, x: number, y: number) => {
    const p = pics[i]!, k = (y * p.w + x) * 4;
    return [p.d[k]!, p.d[k + 1]!, p.d[k + 2]!];
  },
  // Share of pixels near each named colour, and of the rest.
  shares: (i: number) => {
    const p = pics[i]!, n = p.w * p.h;
    const c = { page: 0, orange: 0, teal: 0, magenta: 0, other: 0 };
    for (let k = 0; k < p.d.length; k += 4) {
      const px = [p.d[k]!, p.d[k + 1]!, p.d[k + 2]!];
      let hit = false;
      for (const key of ["page", "orange", "teal", "magenta"] as const) {
        if (near(px, COL[key], 60)) { c[key]++; hit = true; break; }
      }
      if (!hit) c.other++;
    }
    return { page: c.page / n, orange: c.orange / n, teal: c.teal / n,
      magenta: c.magenta / n, other: c.other / n };
  },
  differ: (i: number, j: number) => {
    const a = pics[i]!.d, b = pics[j]!.d;
    let n = 0;
    for (let k = 0; k < a.length; k += 4) {
      if (Math.abs(a[k]! - b[k]!) + Math.abs(a[k + 1]! - b[k + 1]!) +
        Math.abs(a[k + 2]! - b[k + 2]!) > 24) n++;
    }
    return n;
  },
};
