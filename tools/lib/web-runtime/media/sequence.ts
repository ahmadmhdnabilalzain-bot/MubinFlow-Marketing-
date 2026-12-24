// The scroll film: the order's own frame set drawn as the page scrolls.
// A narrow or upright screen gets the phone's frames, a wide one the
// desktop's at the size its pixels need. The still is the floor.
import { mountSequence } from "@rt/scroll";
import type { Adapter } from "../core";
import { href, section, tuck } from "./util";

function pick(width: number, height: number, dpr: number) {
  if (width < 700 || height > width) return "phone";
  return width * Math.min(dpr, 2) > 900 ? "desk-l" : "desk-s";
}

/** Waits until the element is within a screen of the view. */
const near = (el: Element) => {
  let watch: IntersectionObserver | undefined;
  const seen = new Promise<void>((done) => {
    watch = new IntersectionObserver((all) => {
      if (all.some((e) => e.isIntersecting)) { watch!.disconnect(); done(); }
    }, { rootMargin: "100% 0px" });
    watch.observe(el);
  });
  return { seen, stop: () => watch!.disconnect() };
};

/** The counts, the format and the sequence; nothing is asked before. */
async function play(canvas: HTMLCanvasElement, track: HTMLElement,
  env: any, base: string) {
  const res = await fetch(new URL("set.json", base).href);
  if (!res.ok) throw new Error(`the frame set's counts: ${res.status}`);
  const counts = await res.json() as { desk: number; phone: number };
  const set = pick(innerWidth, innerHeight, devicePixelRatio || 1);
  const count = set === "phone" ? counts.phone : counts.desk;
  const at = (i: number, ext: string) => new URL(
    `${set}/f${String(i).padStart(3, "0")}.${ext}`, base).href;
  // the first frame says which format this browser reads
  const probe = new Image();
  probe.src = at(0, "avif");
  const ext = await probe.decode().then(() => "avif", () => "webp");
  const film = mountSequence(canvas, track, env,
    { count, src: (i) => at(i, ext), stillFrame: 0 });
  return { film, name: `${set} ${ext}` };
}

export const scrollFilm: Adapter = (host, p, env) => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "display:block;inline-size:100%;block-size:100svh";
  const kept = [...host.children];
  host.append(canvas);
  // the room is taken at once, so nothing moves when the frames arrive
  const track = section(host, "pin");
  const wait = near(track);
  let back: (() => void) | undefined, stop = () => undefined as void;
  let gone = false;
  wait.seen.then(async () => {
    const run = await play(canvas, track, env, href(p["folder"]));
    if (gone) return run.film.dispose();
    stop = run.film.dispose;
    back = tuck(kept, true);
    host.dataset["film"] = run.name;
  }).catch((e: unknown) => {
    // the still stays as the page's picture
    console.warn(`[mf] scroll-film kept its still: ${String(e)}`);
    canvas.remove();
    host.setAttribute("data-mf-state", "fallback");
  });
  return { dispose: () => {
    gone = true; wait.stop(); stop(); canvas.remove(); back?.();
  } };
};
