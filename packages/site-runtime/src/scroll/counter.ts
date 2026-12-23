// Counter: counts up once when it first scrolls into view. The HTML
// holds the final figure, so no script means the right number. Western
// digits by default; the figure is isolated so right-to-left text
// around it cannot reorder it.
import {
  nextFrame, stopFrame,
} from "../../../../tools/lib/governor.mjs";
import { nameAs } from "../name";
import type { Env } from "../capabilities";
import { chooseForm, type Block } from "./form";
import { counterValue, formatNumber } from "./math";

export interface CounterOptions {
  to: number; from?: number; decimals?: number; duration?: number;
  locale?: string; numerals?: "latn" | "native";
}

export function mountCounter(el: HTMLElement, env: Env,
  o: CounterOptions): Block {
  const win = el.ownerDocument.defaultView!;
  const form = chooseForm(env);
  const dec = o.decimals ?? 0, loc = o.locale ?? el.lang ?? "en";
  const text = (v: number) => formatNumber(v, loc || "en", dec, o.numerals);
  el.style.unicodeBidi = "isolate";
  el.style.fontVariantNumeric = "tabular-nums";
  nameAs(el, text(o.to));
  el.textContent = text(o.to);
  if (form === "still" || typeof IntersectionObserver === "undefined") {
    return { form, dispose: () => undefined };
  }
  const ms = (o.duration ?? 1600) * (form === "phone" ? 0.6 : 1);
  let raf = 0;
  const io = new IntersectionObserver((e) => {
    if (!e[0]!.isIntersecting) return;
    io.disconnect();
    const t0 = win.performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      el.textContent = text(counterValue(t, o.from ?? 0, o.to, dec));
      if (t < 1) raf = nextFrame(tick, win);
    };
    el.textContent = text(o.from ?? 0);
    raf = nextFrame(tick, win);
  }, { threshold: 0.6 });
  io.observe(el);
  return { form, dispose: () => {
    io.disconnect(); stopFrame(raf);
    el.textContent = text(o.to);
  } };
}
