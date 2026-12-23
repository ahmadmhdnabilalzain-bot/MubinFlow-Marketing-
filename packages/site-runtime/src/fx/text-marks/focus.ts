// Word focus: one word stays sharp while the rest blur, moving through
// the sentence in order. Reduced motion keeps every word sharp and only
// underlines the active one, so nothing blurs or cycles.
import { held } from "../../held";
import { splitSafe } from "../../scroll/split";
import { reduced } from "./marks";

export interface FocusOptions {
  /** Milliseconds each word keeps the focus. */
  interval?: number;
  blur?: number;
  /** Set to false to drive it by hand with setActive. */
  auto?: boolean;
}

export interface FocusHandle {
  words: HTMLElement[];
  active: () => number;
  setActive: (i: number) => void;
  stop: () => void;
  revert: () => void;
}

export function trueFocus(el: HTMLElement,
  o: FocusOptions = {}): FocusHandle {
  const s = splitSafe(el, "words");
  const words = s.parts;
  const calm = reduced();
  const px = o.blur ?? 4;
  let at = 0, timer: ReturnType<typeof setInterval> | undefined;
  const setActive = (i: number): void => {
    if (words.length === 0) return;
    at = ((i % words.length) + words.length) % words.length;
    words.forEach((w, k) => {
      w.style.display = "inline-block";
      w.style.transition = calm ? "none" : "filter 300ms ease";
      w.style.filter = calm || k === at ? "none" : `blur(${px}px)`;
      w.style.textDecoration = calm && k === at ? "underline" : "none";
      w.toggleAttribute("data-focus", k === at);
    });
  };
  setActive(0);
  const stop = (): void => {
    if (timer) clearInterval(timer);
    timer = undefined;
  };
  if (o.auto !== false && !calm && words.length > 1) {
    timer = setInterval(() => { if (!held()) setActive(at + 1); },
      o.interval ?? 900);
  }
  return { words, active: () => at, setActive, stop,
    revert: () => { stop(); s.revert(); } };
}
