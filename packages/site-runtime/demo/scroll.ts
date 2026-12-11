// Wires the scroll and type blocks on the scroll demo page.
import { detectEnv } from "../src/index";
import {
  mountClipReveal, mountCounter, mountHScroll, mountKinetic,
  mountMarquee, mountPin, mountSequence,
} from "../src/scroll";

declare global {
  interface Window { __scroll: Record<string, unknown> }
}
const env = detectEnv();
const q = new URLSearchParams(location.search);
if (q.get("width")) env.width = Number(q.get("width"));
const $ = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T | null;
const out: Window["__scroll"] = {};
window.__scroll = out;

// Frames are drawn as small SVG pictures, so the demo needs no assets.
const frame = (i: number) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200">` +
  `<rect width="320" height="200" fill="hsl(${i * 9} 60% 45%)"/></svg>`);

const pin = $("pin"), pinIn = $("pin-in");
if (pin && pinIn) out.pin = mountPin(pin, pinIn, env, { length: 3 });
const hs = $("hs"), track = $("track");
if (hs && track) out.hscroll = mountHScroll(hs, track, env);
const cv = $<HTMLCanvasElement>("seq-canvas"), seq = $("seq");
if (cv && seq) {
  out.seq = mountSequence(cv, seq, env, { count: 40, src: frame });
}
const k = $("kinetic");
if (k) out.kinetic = mountKinetic(k, env, { weight: [300, 800] });
const m = $("marquee");
if (m) out.marquee = mountMarquee(m, env, { speed: 80 });
document.querySelectorAll<HTMLElement>("[data-count]").forEach((c) => {
  mountCounter(c, env, { to: Number(c.dataset.count),
    locale: document.documentElement.lang });
});
out.clip = mountClipReveal(document, env);
out.form = (out.pin as { form: string } | undefined)?.form;
