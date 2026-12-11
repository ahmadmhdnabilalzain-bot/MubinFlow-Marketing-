// The pinned story on the home page: the section is tall, the content
// sticks, and scroll progress (0 to 1) drives three beats: the hero,
// the origin card on the back of the bag, the roast curve. Pinned
// only on a wide screen without reduced motion; elsewhere the three
// beats are plain stacked sections and the page is the same content.
import type { Env } from "@payroll/marketing-site-runtime";
import { beatFor, clamp } from "./math";
import { story } from "./story-state";

export const WIDE = "(min-width: 56rem)";

export function progressOf(top: number, height: number, view: number):
  number {
  const travel = height - view;
  return travel <= 0 ? 0 : clamp(-top / travel, 0, 1);
}

export function mountStory(root: HTMLElement, env: Env,
  win: Window = window): () => void {
  if (env.reducedMotion) return () => undefined;
  const mq = win.matchMedia(WIDE);
  let raf = 0;
  const update = () => {
    raf = 0;
    const r = root.getBoundingClientRect();
    const p = progressOf(r.top, r.height, win.innerHeight);
    story.p = p;
    root.style.setProperty("--p", p.toFixed(4));
    const beat = String(beatFor(p));
    if (root.dataset.beat !== beat) root.dataset.beat = beat;
  };
  const queue = () => { if (!raf) raf = win.requestAnimationFrame(update); };
  const apply = () => {
    story.pinned = mq.matches;
    root.classList.toggle("pinned", mq.matches);
    if (mq.matches) queue();
  };
  win.addEventListener("scroll", queue, { passive: true });
  win.addEventListener("resize", queue, { passive: true });
  mq.addEventListener("change", apply);
  apply();
  return () => {
    win.removeEventListener("scroll", queue);
    win.removeEventListener("resize", queue);
    mq.removeEventListener("change", apply);
    root.classList.remove("pinned");
    story.pinned = false;
  };
}
