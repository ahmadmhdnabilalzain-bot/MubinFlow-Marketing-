// Wires the interaction blocks on the interaction demo page.
import {
  detectEnv, mountCursor, mountHoverDistort, mountPageTransitions,
  mountPreloader, mountSound, mountTilt,
} from "../src/index";

declare global {
  interface Window { __ix: Record<string, unknown> }
}
const env = detectEnv();
const ix: Window["__ix"] = { env };
window.__ix = ix;
const s = document.querySelector("script[data-sound-on]") as HTMLElement;
const pre = document.getElementById("pre")!;
ix.preloader = mountPreloader(pre, env,
  { arabicIndic: true });
ix.cursor = mountCursor(env);
ix.tilt = mountTilt(document.getElementById("card")!, env);
ix.distort = mountHoverDistort(
  document.getElementById("pimg") as HTMLImageElement, env);
ix.sound = mountSound(env, { labels: { on: s.dataset.soundOn!,
  off: s.dataset.soundOff! } });
ix.pages = mountPageTransitions(env, async (u) => { location.href = u.href; });
