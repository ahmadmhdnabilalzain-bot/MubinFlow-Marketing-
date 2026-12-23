// A rotating phrase: one phrase shows, a 3D flip swaps it for the next.
// The flip turns about the vertical axis, so in a right-to-left page it
// turns the other way (a mirror). Reduced motion swaps the text at the
// same rhythm with no motion at all. A screen reader hears each phrase
// once, through a polite live region.
import { isRtl, type Env } from "../../capabilities";
import { realClock, type Clock } from "./clock";
import { announce, hide, makeLive } from "./live";
import { ensureStyle } from "./style";

export interface RotateOptions {
  dwell?: number; flip?: number; rtl?: boolean; clock?: Clock;
}
export interface Rotator {
  index: () => number; next: () => void; dispose: () => void;
}
export interface Beat { index: number; startAt: number; swapAt: number;
  endAt: number }

export const nextIndex = (i: number, n: number): number =>
  n > 0 ? (i + 1) % n : 0;
export const flipSign = (rtl: boolean): 1 | -1 => (rtl ? -1 : 1);
export const turn = (deg: number): string =>
  `rotateY(${deg === 0 ? 0 : deg}deg)`;

// The timeline of the first `count` flips, in ms from the first paint.
export function cycleBeats(n: number, dwell: number, flip: number,
  count: number): Beat[] {
  const out: Beat[] = [];
  for (let k = 1; n > 1 && k <= count; k++) {
    const startAt = k * dwell + (k - 1) * flip;
    out.push({ index: k % n, startAt, swapAt: startAt + flip / 2,
      endAt: startAt + flip });
  }
  return out;
}

function build(el: HTMLElement, phrases: string[]) {
  const doc = el.ownerDocument;
  const root = doc.createElement("span");
  root.className = "mf-rot";
  for (const p of phrases) {
    const z = doc.createElement("span");
    z.className = "mf-rot-size";
    z.textContent = p;
    root.append(hide(z));
  }
  const face = doc.createElement("span");
  face.className = "mf-rot-face";
  face.textContent = phrases[0]!;
  const live = makeLive(doc, phrases[0]!);
  root.append(hide(face), live);
  el.replaceChildren(root);
  return { root, face, live };
}

// The two halves of a flip: fold away, swap the text, fold back.
function flipper(face: HTMLElement, half: number, sign: number) {
  return {
    out() {
      face.style.transition = `transform ${half}ms ease-in`;
      face.style.transform = turn(sign * 90);
    },
    back() {
      face.style.transition = "none";
      face.style.transform = turn(-sign * 90);
      void face.offsetWidth;
      face.style.transition = `transform ${half}ms ease-out`;
      face.style.transform = turn(0);
    },
  };
}

export function mountRotator(el: HTMLElement, phrases: string[], env: Env,
  o: RotateOptions = {}): Rotator {
  ensureStyle(el.ownerDocument);
  if (phrases.length === 0) return { index: () => 0, next() {}, dispose() {} };
  const clock = o.clock ?? realClock, dwell = o.dwell ?? 2400;
  const flip = env.reducedMotion ? 0 : (o.flip ?? 600), half = flip / 2;
  const saved = Array.from(el.childNodes);
  const { face, live } = build(el, phrases);
  const f = flipper(face, half, flipSign(o.rtl ?? isRtl(el)));
  let idx = 0, cancel = (): void => {}, dead = false;
  const after = (fn: () => void, ms: number) => {
    cancel = clock.after(fn, ms);
  };
  const rest = (ms: number) => {
    cancel = (clock.rest ?? clock.after).call(clock, run, ms);
  };
  const swap = () => {
    face.textContent = phrases[idx]!;
    announce(live, phrases[idx]!);
  };
  function run() {
    if (dead) return;
    idx = nextIndex(idx, phrases.length);
    if (flip === 0) { swap(); rest(dwell); return; }
    f.out();
    after(() => { swap(); f.back(); rest(half + dwell); }, half);
  }
  if (phrases.length > 1) rest(dwell);
  return {
    index: () => idx,
    next() { cancel(); run(); },
    dispose() { dead = true; cancel(); el.replaceChildren(...saved); },
  };
}
