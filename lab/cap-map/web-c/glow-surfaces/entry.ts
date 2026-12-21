import type { Env } from "../../../../packages/site-runtime/src/capabilities";
import {
  beamCss, glowCss, mountBeam, mountGlare, mountSpotlight,
} from "../../../../packages/site-runtime/src/fx/glow-surfaces";

const light = new URLSearchParams(location.search).get("theme") === "light";
const theme = light
  ? { text: [24, 28, 36], base: [238, 240, 244], glow: [150, 105, 20],
    want: 0.32 }
  : { text: [232, 235, 240], base: [20, 23, 30], glow: [214, 170, 88],
    want: 0.3 };
const style = document.createElement("style");
style.textContent = glowCss(".card", theme as never) + "\n" +
  beamCss({ selector: ".card[data-beam]", seconds: 6,
    colour: light ? "#9a6a14" : "#e0b45c" });
document.head.append(style);
const mq = (q: string) => matchMedia(q).matches;
const env: Env = { reducedMotion: mq("(prefers-reduced-motion: reduce)"),
  coarsePointer: mq("(pointer: coarse)"), saveData: false, webgl: false,
  lowMemory: false, width: innerWidth, dpr: devicePixelRatio || 1 };
const mounted: Array<{ live: boolean }> = [];
document.querySelectorAll<HTMLElement>("[data-glow=spotlight]")
  .forEach((el) => mounted.push(mountSpotlight(el, env)));
document.querySelectorAll<HTMLElement>("[data-beam]")
  .forEach((el) => mounted.push(mountBeam(el, env)));
document.querySelectorAll<HTMLElement>("[data-glow=glare]")
  .forEach((el) => mounted.push(mountGlare(el, env)));
(window as unknown as { __glow: unknown }).__glow = {
  live: mounted.map((m) => m.live), env,
};
