// 3D card flip. The card has a front and a back face and turns about
// its upright axis. Enter or Space turns it, and so does a click. With
// reduced motion the faces swap with no turning. Only the face in view
// is open to the keyboard and to a screen reader.
import type { Env } from "../../capabilities";
import { asButton, keyHandler, listen } from "./events";
import { isRtl } from "./geometry";

export type Face = "front" | "back";

export const otherFace = (f: Face): Face => f === "front" ? "back" : "front";

/** Turn in degrees: the back is half a turn round, the other way in RTL. */
export const flipAngle = (f: Face, rtl: boolean): number =>
  f === "front" ? 0 : rtl ? -180 : 180;

/** CSS for the turning part, with no turn at all for reduced motion. */
export function flipTransform(f: Face, rtl: boolean, reduced: boolean): string {
  return reduced ? "none" : `rotateY(${flipAngle(f, rtl)}deg)`;
}

export interface FlipOptions {
  dir?: "ltr" | "rtl"; ms?: number; perspective?: number; label?: string;
  start?: Face;
}
export interface Flip {
  face: () => Face;
  set: (f: Face) => void;
  toggle: () => void;
  dispose: () => void;
}

const FACE_CSS = "position:absolute;inset:0;backface-visibility:hidden;" +
  "-webkit-backface-visibility:hidden;";

export function mountFlip(el: HTMLElement, env: Env, o: FlipOptions = {}):
  Flip {
  const rtl = o.dir ? o.dir === "rtl" : isRtl(el);
  const front = el.querySelector<HTMLElement>("[data-face=front]");
  const back = el.querySelector<HTMLElement>("[data-face=back]");
  if (!front || !back) throw new Error("flip: needs data-face front and back");
  const saved = [front, back].map((n) => ({ n, css: n.style.cssText,
    hidden: n.getAttribute("aria-hidden"), inert: n.hasAttribute("inert") }));
  const perspective = el.style.perspective;
  const inner = buildInner(el, front, back, env, rtl, o);
  const unbutton = asButton(el, o.label);
  let face: Face = o.start ?? "front";
  const show = (f: Face) => {
    face = f;
    inner.style.transform = flipTransform(f, rtl, env.reducedMotion);
    for (const [node, name] of [[front, "front"], [back, "back"]] as const) {
      const open = name === f;
      node.toggleAttribute("inert", !open);
      node.setAttribute("aria-hidden", String(!open));
      if (env.reducedMotion) node.style.display = open ? "" : "none";
    }
    el.dataset.face = f;
    el.setAttribute("aria-pressed", String(f === "back"));
  };
  const toggle = () => show(otherFace(face));
  const off = listen(el, {
    keydown: keyHandler(toggle, () => show("front")),
    click: toggle,
  });
  show(face);
  return {
    face: () => face, set: show, toggle,
    dispose() {
      off();
      inner.replaceWith(front, back);
      for (const s of saved) {   // each face as the page had it
        s.n.style.cssText = s.css;
        if (s.hidden === null) s.n.removeAttribute("aria-hidden");
        else s.n.setAttribute("aria-hidden", s.hidden);
        s.n.toggleAttribute("inert", s.inert);
      }
      el.style.perspective = perspective;
      unbutton(); delete el.dataset.face;
    },
  };
}

function buildInner(el: HTMLElement, front: HTMLElement, back: HTMLElement,
  env: Env, rtl: boolean, o: FlipOptions): HTMLElement {
  const inner = document.createElement("div");
  inner.dataset.flipInner = "";
  inner.style.cssText = "position:relative;width:100%;height:100%;" +
    "transform-style:preserve-3d;";
  inner.style.transition = env.reducedMotion ? "none" :
    `transform ${o.ms ?? 600}ms cubic-bezier(.2,.8,.2,1)`;
  inner.append(front, back);
  el.appendChild(inner);
  el.style.perspective = `${o.perspective ?? 1000}px`;
  front.style.cssText += FACE_CSS;
  back.style.cssText += FACE_CSS +
    (env.reducedMotion ? "" : `transform:rotateY(${rtl ? -180 : 180}deg);`);
  return inner;
}
