// Press and hold to confirm. Pointer: hold the button. Keyboard: hold
// Enter or Space. Let go early and it cancels; held long enough it
// confirms once, announces it, and fires `mt-confirm`.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import { COPY, type Lang } from "./copy";
import {
  announce, confirmEvent, hiddenText, isReduced, uid, type Control,
} from "./live";
import { injectStyle } from "./style";

export interface HoldMachine {
  press(t: number): void;
  release(): boolean;
  tick(t: number): { progress: number; finished: boolean };
  readonly active: boolean;
  readonly done: boolean;
  reset(): void;
}

// The time maths with no page in it, so a test can drive it by hand.
export function createHold(ms: number): HoldMachine {
  let start: number | null = null;
  let done = false;
  return {
    press(t) { if (start === null && !done) start = t; },
    release() {
      const was = start !== null && !done;
      start = null;
      return was;
    },
    tick(t) {
      if (start === null) return { progress: done ? 1 : 0, finished: false };
      const progress = Math.min(1, Math.max(0, (t - start) / ms));
      if (progress < 1) return { progress, finished: false };
      start = null; done = true;
      return { progress: 1, finished: true };
    },
    get active() { return start !== null; },
    get done() { return done; },
    reset() { start = null; done = false; },
  };
}

export type HoldAction = "press" | "release" | "none";

// Enter and Space press on the first key-down (auto-repeat ignored)
// and release on key-up.
export function holdKey(type: "keydown" | "keyup", key: string,
  repeat = false): HoldAction {
  if (key !== "Enter" && key !== " ") return "none";
  if (type === "keydown") return repeat ? "none" : "press";
  return "release";
}

export interface HoldOpts {
  label: string;
  ms?: number;
  lang?: Lang;
  reduced?: boolean;
  onConfirm?: (el: HTMLElement) => void;
  now?: () => number;
}

export function mountHold(host: HTMLElement, o: HoldOpts): Control {
  const doc = host.ownerDocument;
  injectStyle(doc);
  const ms = o.ms ?? 1500, lang = o.lang ?? "en", copy = COPY[lang];
  const reduced = o.reduced ?? isReduced();
  const now = o.now ?? (() => performance.now());
  const m = createHold(ms);
  const btn = doc.createElement("button");
  btn.type = "button"; btn.className = "mt-hold"; btn.dataset["state"] = "idle";
  const hint = hiddenText(doc, uid("mt-hold-hint"), copy.holdHint(ms / 1000));
  btn.setAttribute("aria-describedby", hint.id);
  btn.innerHTML = `<span class="mt-fill"></span><span class="mt-label"></span>`;
  btn.querySelector(".mt-label")!.textContent = o.label;
  host.append(btn, hint);
  let raf = 0;
  const paint = (p: number) => {
    btn.style.setProperty("--p", String(reduced ? Math.round(p * 4) / 4 : p));
  };
  const loop = () => {
    const r = m.tick(now());
    paint(r.progress);
    if (r.finished) return finish();
    if (m.active) raf = nextFrame(loop);
  };
  const finish = () => {
    btn.dataset["state"] = "done"; announce(copy.holdDone, doc);
    confirmEvent(btn, "hold"); o.onConfirm?.(btn);
  };
  const press = () => {
    if (m.done) return;
    m.press(now()); btn.dataset["state"] = "holding";
    stopFrame(raf); raf = nextFrame(loop);
  };
  const release = () => {
    if (!m.release()) return;
    stopFrame(raf); paint(0);
    btn.dataset["state"] = "idle"; announce(copy.holdCancel, doc);
  };
  const key = (type: "keydown" | "keyup") => (e: KeyboardEvent) => {
    const a = holdKey(type, e.key, e.repeat);
    // Enter and Space never fall through to a click on a held button.
    if (e.key === "Enter" || e.key === " ") e.preventDefault();
    if (a === "none") return;
    a === "press" ? press() : release();
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return; // a right or middle press is not a hold
    btn.setPointerCapture?.(e.pointerId); press();
  };
  const kd = key("keydown"), ku = key("keyup");
  btn.addEventListener("keydown", kd); btn.addEventListener("keyup", ku);
  btn.addEventListener("pointerdown", down);
  for (const t of ["pointerup", "pointercancel"] as const)
    btn.addEventListener(t, release);
  btn.addEventListener("blur", release);
  return {
    el: btn, state: () => btn.dataset["state"] ?? "idle",
    destroy() { stopFrame(raf); btn.remove(); hint.remove(); },
  };
}
