// Scroll-scrubbed image sequence on a 2D canvas. Frame one shows at
// once; the rest load in a window around the reader. Phones use every
// other frame and a lower pixel ratio; reduced motion shows one still.
import { pixelRatioCap, type Env } from "../capabilities";
import { onScrollFrame } from "./frame";
import { chooseForm, type Block } from "./form";
import {
  coverRect, frameIndex, nearest, pickFrames, pinProgress,
} from "./math";

export interface SequenceOptions {
  count: number;
  src: (i: number) => string;
  stillFrame?: number;
  ahead?: number;
}
export interface Sequence extends Block { loaded: () => number }

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => ok(im);
    im.onerror = () => no(new Error(src));
    im.src = src;
  });
}

/** A frame that fails is asked for twice more, a little later each
 * time; `alive` stops it when the block has gone. */
const WAITS = [300, 1000];
function loadRetried(src: string, alive: () => boolean, n = 0):
Promise<HTMLImageElement> {
  return load(src).catch((e: unknown) => {
    const wait = WAITS[n];
    if (wait === undefined || !alive()) throw e;
    return new Promise((ok) => setTimeout(ok, wait))
      .then(() => loadRetried(src, alive, n + 1));
  });
}

export function mountSequence(canvas: HTMLCanvasElement,
  section: HTMLElement, env: Env, o: SequenceOptions): Sequence {
  const win = canvas.ownerDocument.defaultView!;
  const form = chooseForm(env);
  const ctx = canvas.getContext("2d");
  const cache = new Map<number, HTMLImageElement>();
  const pending = new Set<number>();
  const failed = new Set<number>();
  let asked = 0;
  const wanted = pickFrames(o.count, form === "phone" ? 2 : 1);
  let alive = true, shown = -1, good = -1;
  const fit = () => {
    const dpr = pixelRatioCap({ ...env, width: win.innerWidth });
    canvas.width = Math.round(canvas.clientWidth * dpr) || canvas.width;
    canvas.height = Math.round(canvas.clientHeight * dpr) || canvas.height;
    shown = -1;
  };
  const draw = (i: number) => {
    const have = [...cache.keys()];
    if (!ctx || have.length === 0) return;
    // a frame that will never come leaves the last good one in place
    const k = cache.has(i) ? i
      : failed.has(i) && cache.has(good) ? good : nearest(have, i);
    if (k === shown) return;
    shown = good = k;
    const im = cache.get(k)!;
    const r = coverRect(im.naturalWidth, im.naturalHeight,
      canvas.width, canvas.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(im, r.x, r.y, r.w, r.h);
  };
  const fetchFrame = (i: number) => {
    if (cache.has(i) || pending.has(i) || failed.has(i) || !alive) return;
    pending.add(i);
    loadRetried(o.src(i), () => alive).then((im) => {
      if (!alive) return;
      cache.set(i, im);
      draw(asked); // it may be the frame the reader stopped on
    }, () => {
      failed.add(i);
      if (alive) draw(asked);
    }).finally(() => pending.delete(i));
  };
  fit();
  const first = form === "still" ? (o.stillFrame ?? o.count - 1) : 0;
  asked = first;
  fetchFrame(first);
  if (form === "still") {
    return { form, loaded: () => cache.size,
      dispose: () => { alive = false; } };
  }
  const stop = onScrollFrame(win, ({ degraded }) => {
    const r = section.getBoundingClientRect();
    const p = pinProgress(r.top, r.height, win.innerHeight);
    const want = wanted[frameIndex(p, wanted.length)]!;
    const span = (o.ahead ?? 6) * (degraded ? 1 : 2);
    wanted.forEach((f) => { if (Math.abs(f - want) <= span) fetchFrame(f); });
    asked = want;
    draw(want);
  });
  const onSize = () => { fit(); };
  win.addEventListener("resize", onSize);
  return { form, loaded: () => cache.size,
    dispose: () => {
      alive = false; stop(); win.removeEventListener("resize", onSize);
      cache.clear();
    } };
}
