// An ordered list of screens, each with a hold and a move (cut, slide,
// crossfade or a zoom to a rectangle), scrolling pages, and the
// virtual camera. All of it is a function of time alone.
import { anim, type Anim, type Ease } from "../runtime";
import { esc } from "../tokens";
import { TRANS, type Plan } from "../walkthrough/plan";
import type { Physics } from "../walkthrough/spec";
import type { Part } from "./scene";
import { urlName } from "./util";

// will-change pins each screen and the camera to a layer of its own at a
// fixed raster scale; without it the browser resamples a screen
// differently depending on which frames it drew before (a render was
// not repeatable).
const CSS = `
.cam{position:absolute;left:0;top:0;transform-origin:0 0;
will-change:transform}
.vp{position:absolute;overflow:hidden;background:#05070a}
.scr{position:absolute;inset:0;opacity:0}
.pg{position:absolute;left:0;top:0;width:100%;height:auto;display:block;
will-change:transform}`;

const EASE: Record<Physics, Ease> = {
  snappy: "out", weighted: "inOut", elastic: "spring", liquid: "smooth",
};
export const easeOf = (p: Physics): Ease => EASE[p];

function transition(p: Plan, i: number): Anim[] {
  const s = p.screens[i]!;
  const prev = p.screens[i - 1];
  const sel = `#s${i}`, old = `#s${i - 1}`;
  const sign = p.rtl ? -1 : 1;
  const w = p.layout.stage.w;
  const ease = easeOf(p.spec.choreography.physics);
  const show = (d: number) => anim(sel, s.start, d, { opacity: 0 },
    { opacity: 1 }, "linear");
  const hide = (at: number) => anim(old, at, 0.01, { opacity: 1 },
    { opacity: 0 }, "linear");
  if (!prev) return [show(0.01)];
  if (s.kind === "crossfade") return [show(TRANS), hide(s.start + TRANS)];
  if (s.kind !== "slide") return [show(0.01), hide(s.start + 0.01)];
  return [show(0.01),
    anim(sel, s.start, TRANS, { x: sign * w }, { x: 0 }, ease),
    anim(old, s.start, TRANS, { x: 0, opacity: 1 },
      { x: -sign * w * 0.3, opacity: 0 }, "out")];
}

function scrolls(p: Plan): Anim[] {
  const done = new Map<string, number>();
  return p.scrolls.map((s) => {
    const i = p.screens.findIndex((x) => x.id === s.screen);
    const from = done.get(s.screen) ?? 0;
    done.set(s.screen, from + s.by);
    return anim(`#p${i}`, s.at, s.dur, { y: -from * p.layout.k },
      { y: -(from + s.by) * p.layout.k }, "smooth");
  });
}

/** The camera: one move per key, from the settled state to the next. */
export function cameraAnims(p: Plan): Anim[] {
  const ease = easeOf(p.spec.choreography.physics);
  return p.cam.map((k) => anim("#cam", k.t0, k.t1 - k.t0,
    { x: k.from.x, y: k.from.y, scale: k.from.s },
    { x: k.to.x, y: k.to.y, scale: k.to.s }, ease));
}

export function screenFlow(p: Plan): Part {
  const st = p.layout.stage;
  const px = (n: number) => `${n.toFixed(2)}px`;
  const screens = p.spec.screens.map((s, i) =>
    `<div class="scr" id="s${i}"><img class="pg" id="p${i}" alt="" ` +
    `src="assets/${urlName(s.file)}"></div>`).join("");
  const html = `<div class="vp" style="left:${px(st.x)};top:${px(st.y)};` +
    `width:${px(st.w)};height:${px(st.h)};border-radius:${px(st.r)}">` +
    `${screens}</div>`;
  const anims = [...p.screens.flatMap((_, i) => transition(p, i)),
    ...scrolls(p), ...cameraAnims(p)];
  return { html, css: CSS, anims };
}
