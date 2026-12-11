// Pinned section: a tall wrapper whose child sticks while the reader
// scrolls, reporting progress 0..1. Sticky is native, so there is no
// scroll-jacking and the keyboard and find still work.
import type { Env } from "../capabilities";
import { isRtl } from "../capabilities";
import { onScrollFrame } from "./frame";
import { chooseForm, type Block, type Form } from "./form";
import { pinProgress } from "./math";

export interface PinOptions {
  length?: number;
  onProgress?: (p: number, rtl: boolean) => void;
}
export interface Pin extends Block { progress: () => number }

// Viewport heights the section lasts, per form.
export const pinLength = (form: Form, want: number): number =>
  form === "still" ? 1 : form === "phone" ? Math.min(want, 1.6) : want;

export function mountPin(section: HTMLElement, inner: HTMLElement,
  env: Env, o: PinOptions = {}): Pin {
  const win = section.ownerDocument.defaultView!;
  const form = chooseForm(env);
  const rtl = isRtl(section);
  let p = form === "still" ? 1 : 0;
  const emit = () => {
    section.style.setProperty("--pin", String(p));
    o.onProgress?.(p, rtl);
  };
  if (form === "still") {
    emit();
    return { form, progress: () => p, dispose: () => undefined };
  }
  const saved = [section.style.blockSize, inner.style.cssText];
  inner.style.position = "sticky";
  inner.style.insetBlockStart = "0";
  inner.style.blockSize = "100vh";
  inner.style.overflow = "hidden";
  const size = () => {
    section.style.blockSize =
      `${pinLength(form, o.length ?? 3) * win.innerHeight}px`;
  };
  const stop = onScrollFrame(win, () => {
    size();
    const r = section.getBoundingClientRect();
    p = pinProgress(r.top, r.height, win.innerHeight);
    emit();
  });
  return { form, progress: () => p, dispose: () => {
    stop();
    section.style.blockSize = saved[0]!;
    inner.style.cssText = saved[1]!;
  } };
}
