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

export const scrollFilm: Adapter = async (host, p, env) => {
  const base = href(p["folder"]);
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
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "display:block;inline-size:100%;block-size:100svh";
  const kept = [...host.children];
  host.append(canvas);
  const track = section(host, "pin");
  const back = tuck(kept, true);
  const film = mountSequence(canvas, track, env,
    { count, src: (i) => at(i, ext), stillFrame: 0 });
  host.dataset["film"] = `${set} ${ext}`;
  return { dispose: () => { film.dispose(); canvas.remove(); back(); } };
};
