// Wires the runtime on the demo page. Everything here is optional:
// the page reads and works without it.
import {
  detectEnv, enhanceLinks, mountHero, mountShaderBg, reveal, splitElement,
  startSmoothScroll,
} from "../src/index";

declare global {
  interface Window { __site: Record<string, unknown> }
}

const env = detectEnv();
const q = new URLSearchParams(location.search);
if (q.get("dpr")) env.dpr = Number(q.get("dpr"));
const site: Window["__site"] = { env };
window.__site = site;

const h1 = document.getElementById("h1");
if (h1) {
  const split = splitElement(h1, "chars");
  site.splitMode = split.mode;
  site.splitParts = split.parts.length;
}
reveal(document, env);
site.smooth = await startSmoothScroll(env);
const bg = document.getElementById("bg");
if (bg) {
  const prim = getComputedStyle(document.documentElement);
  const c = (n: string) => prim.getPropertyValue(n).trim();
  site.shader = mountShaderBg(bg, env, [c("--c-primary"),
    c("--c-secondary"), c("--c-accent")]);
}
const h3d = document.getElementById("h3d");
if (h3d) {
  site.hero = mountHero(h3d, env, { glbUrl: "/hero.glb",
    videoUrl: "/hero.webm" });
}
enhanceLinks(env, async (url) => { location.href = url.href; });
