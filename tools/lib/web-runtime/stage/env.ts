// env-scene: a three.js world behind the mount's text. The camera
// travels as the page scrolls; under reduced motion the first view
// is drawn once.
import {
  ratio,
} from "../../governor.mjs";
import * as T from "three";
import { envRenderer } from "@src/env-scenes/src/render";
import { layer, type Adapter } from "../core";
import { onContextLost, releaseGl, visibleFrames } from "./life";

const rtlOf = (h: HTMLElement) => !!h.closest("[dir=rtl]")
  || document.documentElement.dir === "rtl";

export const envScene: Adapter = (host, p, env) => {
  const cv = layer(host);
  try {
    const b = host.getBoundingClientRect();
    const phone = innerWidth < 700;
    const r = envRenderer(T as any, cv, p.family, { time: p.time,
      accent: p.accent, seed: p.seed, rig: p.rig,
      finish: p.finish, rtl: rtlOf(host),
      form: env.reducedMotion ? "still" : phone ? "phone" : "desktop" });
    r.resize(Math.max(1, b.width), Math.max(1, b.height),
      ratio(2));
    if (env.reducedMotion) {
      r.frame(0, 0);
      return { dispose() { r.dispose(); releaseGl(cv); } };
    }
    const room = () => Math.max(1, document.documentElement.scrollHeight
      - innerHeight);
    const stop = visibleFrames(host, (now) => r.frame(now / 1000,
      Math.min(1, Math.max(0, scrollY / room()))));
    // A lost context leaves the text and the page's own fallback.
    const off = onContextLost(cv, () => { stop(); cv.remove(); });
    return { dispose() { stop(); off(); r.dispose(); releaseGl(cv); } };
  } catch (e) { cv.remove(); throw e; }
};
