// Video blocks: the cut-out loop and the adaptive film. Both keep the
// poster as the floor; reduced motion and a data saver keep the still.
import { mountAlpha } from "@rt/web-b/alpha";
import { mountHls, type HlsFilm } from "@rt/web-b/hls";
import type { Adapter } from "../core";
import { file, href, near, tuck } from "./util";

// The made image sequence (the build's own `sequence` extra, if any).
function sequenceOf(q: any): { sequence?: { count: number;
  src: (i: number) => string } } {
  if (!q || !(q.count > 1)) return {};
  return { sequence: { count: q.count, src: (i) => href(q.base +
    String(q.pattern).replace(/%0?(\d*)d/, (_x: string, w: string) =>
      String(i + 1).padStart(Number(w) || 0, "0"))) } };
}

export const alpha: Adapter = (host, p, env) => {
  const b = mountAlpha(host, env, { alt: p["alt"], sources: {
    poster: href(p["poster"]), webm: file(p["webm"]) ?? null,
    mov: file(p["mov"]) ?? null, ...sequenceOf(p["sequence"]) } });
  host.dataset["alphaChoice"] = b.choice.reason;
  if (p["movReason"]) host.dataset["alphaMov"] = String(p["movReason"]);
  return { dispose: b.dispose };
};

const folder = (base: string) => href(base.endsWith("/") ? base : `${base}/`);

/** hls.json beside the playlist when the order holds it, else a film
 * of the one playlist the order names. */
async function filmOf(base: string, p: Record<string, any>):
  Promise<HlsFilm> {
  // master and poster are paths in the page (the assembler joined them)
  const named = { master: href(p["master"]), poster: href(p["poster"]) };
  try {
    const r = await fetch(new URL("hls.json", base).href);
    if (r.ok) return { ...(await r.json()), ...named } as HlsFilm;
  } catch { /* no hls.json: the playlist alone */ }
  return { ...named, rungs: [{ name: "auto", width: 0, height: 0,
    bandwidth: 0, averageBandwidth: 0, playlist: named.master }] };
}

export const hls: Adapter = async (host, p, env) => {
  const kept = [...host.children], base = folder(p["base"]);
  const h = mountHls({ host, base, film: await filmOf(base, p), env,
    lang: p["lang"], bufferSeconds: p["bufferSeconds"] });
  const back = tuck(kept, true);
  host.dataset["film"] = h.plan.engine;
  return { dispose: () => { h.dispose(); back(); } };
};

/** The page's own film: the sources are named in data-src, attached only
 * within a screen of the view; it plays, muted, while it is on screen.
 * Less motion: nothing plays until the visitor presses play. */
export const siteFilm: Adapter = (host, _p, env) => {
  const v = host.querySelector("video");
  if (!v) throw new Error("no film in this block");
  const wait = near(v);
  const ready = wait.seen.then(() => {
    for (const s of v.querySelectorAll<HTMLSourceElement>("source[data-src]")) {
      s.src = s.dataset["src"]!;
      delete s.dataset["src"];
    }
    v.load();
  });
  if (env.reducedMotion) return { dispose: wait.stop };
  v.muted = true; v.loop = true;
  const seen = new IntersectionObserver((rows) => {
    for (const r of rows) {
      if (!r.isIntersecting) v.pause();
      else void ready.then(() => v.play()).catch(() => { v.controls = true; });
    }
  }, { threshold: 0.25 });
  seen.observe(v);
  return { dispose: () => { wait.stop(); seen.disconnect(); } };
};
