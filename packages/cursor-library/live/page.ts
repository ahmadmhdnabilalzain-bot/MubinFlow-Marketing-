// The browser side of the live run: the library's own cursors, driven by
// a scripted pointer so a picture is the same every time. Not a mock:
// the real instances draw on a real canvas.
import { MARKETING_CURSORS } from "../src/cursors";
import { marketingCursorDefaults, marketingCursorNormalise,
  marketingCursorSchemaFor } from "../src/schema";
import { MarketingTracker } from "../src/tracker";
import { marketingMountCursor } from "../src/api";
import type { MarketingCursorDef, MarketingRect } from "../src/types";

export type Key = { t: number; x: number; y: number; down?: boolean };
export type Script = { w: number; h: number; keys: Key[];
  hover?: MarketingRect | null; bg?: string; dpr?: number };

function at(keys: Key[], t: number): Key {
  let a = keys[0]!;
  for (const k of keys) { if (k.t <= t) a = k; }
  const b = keys.find((k) => k.t > a.t) ?? a;
  const u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  return { t, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u,
    down: a.down ?? false };
}

/** A stage with a headline and two buttons, for the cursors that
 * move page elements. */
function makeStage(w: number, h: number): HTMLElement {
  const d = document.createElement("div");
  d.style.cssText = `position:relative;width:${w}px;height:${h}px;`
    + "background:#10151c;color:#f4f6f8;font:600 40px system-ui;"
    + "overflow:hidden";
  d.innerHTML = "<h1 data-cursor-type style=\"margin:30px;font-size:40px"
    + "\">Weight wave</h1><button data-magnetic style=\"position:"
    + "absolute;left:70px;top:150px;padding:10px 18px\">Start</button>"
    + "<button data-magnetic style=\"position:absolute;left:230px;top:"
    + "150px;padding:10px 18px\">Learn</button>";
  document.body.append(d);
  return d;
}

type Look = (cv: HTMLCanvasElement) => unknown;
const png: Look = (cv) => cv.toDataURL("image/png");

/** Pixels that differ from the background, and a hash of the picture. */
const stats: Look = (cv) => {
  const d = cv.getContext("2d")!.getImageData(0, 0, cv.width, cv.height)
    .data;
  let ink = 0, h = 0;
  for (let i = 0; i < d.length; i += 4) {
    const diff = Math.abs(d[i]! - 16) + Math.abs(d[i + 1]! - 21)
      + Math.abs(d[i + 2]! - 28);
    if (diff > 24) ink++;
    h = (h * 31 + d[i]! + d[i + 1]! * 3 + d[i + 2]! * 7) >>> 0;
  }
  return { ink, hash: h };
};

/** Runs one cursor through a script; returns a picture at each time. */
function film(id: string, settings: unknown, sc: Script,
  shots: number[], withStage = false, look: Look = png,
  given?: HTMLElement): unknown[] {
  const stage = given ?? (withStage ? makeStage(sc.w, sc.h) : undefined);
  const def = MARKETING_CURSORS.find((c) => c.id === id) as
    MarketingCursorDef;
  const schema = marketingCursorSchemaFor(def);
  const s = marketingCursorNormalise(schema, settings
    ?? marketingCursorDefaults(schema));
  const dpr = sc.dpr ?? 1;
  const cv = document.createElement("canvas");
  cv.width = sc.w * dpr; cv.height = sc.h * dpr;
  const g = cv.getContext("2d")!;
  const tr = new MarketingTracker(sc.w, sc.h);
  const inst = def.create({ s, w: sc.w, h: sc.h, seed: 7,
    ...(stage ? { stage } : {}) });
  const out: unknown[] = [];
  const last = Math.max(...shots);
  let wasDown = false;
  for (let t = 1 / 60; t <= last + 1e-6; t += 1 / 60) {
    const k = at(sc.keys, t);
    if (t >= sc.keys[0]!.t) {
      tr.move(k.x, k.y, t);
      if (k.down && !wasDown) tr.press(k.x, k.y, t);
      if (!k.down && wasDown) tr.release();
      wasDown = !!k.down;
    }
    tr.setHover(sc.hover ?? null);
    const f = tr.frame(t);
    inst.step?.(f);
    if (shots.some((x) => Math.abs(x - t) < 1 / 120)) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = sc.bg ?? "#f4f6f8"; g.fillRect(0, 0, sc.w, sc.h);
      inst.draw(g, f);
      out.push(look(cv));
    }
  }
  inst.dispose?.();
  if (!given) stage?.remove();
  return out;
}

const measure = (id: string, settings: unknown, sc: Script,
  shots: number[], withStage = false): unknown[] =>
  film(id, settings, sc, shots, withStage, stats);

Object.assign(globalThis, { LIVE: { film, measure, makeStage,
  ids: () => MARKETING_CURSORS.map((c) => c.id), marketingMountCursor } });
