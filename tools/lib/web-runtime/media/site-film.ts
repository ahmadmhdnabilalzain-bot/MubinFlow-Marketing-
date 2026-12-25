// The whole-site build's own film block. Kept apart from film.ts: it
// needs nothing from the site runtime.
import type { Adapter } from "../core";
import { near } from "./util";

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
