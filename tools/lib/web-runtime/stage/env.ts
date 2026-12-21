// env-scene: a three.js world behind the mount's text. The camera
// travels as the page scrolls; under reduced motion the first view
// is drawn once.
import * as T from "three";
import { envRenderer } from "@src/env-scenes/src/render";
import { layer, type Adapter } from "../core";

const rtlOf = (h: HTMLElement) => !!h.closest("[dir=rtl]")
  || document.documentElement.dir === "rtl";

export const envScene: Adapter = (host, p, env) => {
  const cv = layer(host);
  const b = host.getBoundingClientRect();
  const phone = innerWidth < 700;
  const r = envRenderer(T as any, cv, p.family, { time: p.time,
    accent: p.accent, seed: p.seed, rtl: rtlOf(host),
    form: env.reducedMotion ? "still" : phone ? "phone" : "desktop" });
  r.resize(Math.max(1, b.width), Math.max(1, b.height),
    Math.min(devicePixelRatio || 1, 2));
  if (env.reducedMotion) { r.frame(0, 0); return { dispose: r.dispose }; }
  let raf = 0;
  const room = () => Math.max(1, document.documentElement.scrollHeight
    - innerHeight);
  const tick = (now: number) => {
    r.frame(now / 1000, Math.min(1, Math.max(0, scrollY / room())));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return { dispose() { cancelAnimationFrame(raf); r.dispose(); } };
};
