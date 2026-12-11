// Scrub one element between two looks while it crosses the viewport.
// Native: CSS `animation-timeline: view()`, run by the compositor with
// no script on scroll. Fallback: Motion's scroll() with a paused,
// linear animation. Still: the final look, applied once.
import { animate } from "motion";
import { chooseForm, type Block } from "../scroll/form";
import type { Env } from "../capabilities";
import { addRule, supportsScrollTimeline, uid } from "./support";
import {
  chooseMode, keyframesCss, pairs, rangeCss, spanT, type Look, type Mode,
  type Span,
} from "./spec";
import { scrollTrack } from "./track";

export interface ScrubOptions {
  from: Look;
  to: Look;
  /** Part of the element's crossing the move happens in (0..1). */
  span?: Span;
  force?: "native" | "motion";
}
export interface Scrub extends Block { mode: Mode }

export function mountScrub(el: HTMLElement, env: Env,
  o: ScrubOptions): Scrub {
  const win = el.ownerDocument.defaultView!;
  const form = chooseForm(env);
  const mode = chooseMode(form === "still", {
    native: supportsScrollTimeline(win),
    ...(o.force ? { force: o.force } : {}),
  });
  const span = o.span ?? [0, 0.5];
  if (mode === "still") {
    Object.assign(el.style, o.to);
    return { form, mode, dispose: () => undefined };
  }
  if (mode === "native") return native(el, form, o, span);
  return motion(el, form, o, span);
}

function native(el: HTMLElement, form: Block["form"], o: ScrubOptions,
  span: Span): Scrub {
  const name = uid("tl-scrub");
  const drop = addRule(el.ownerDocument,
    keyframesCss(name, o.from, o.to));
  const saved = el.style.cssText;
  el.style.setProperty("animation", `${name} linear both`);
  el.style.setProperty("animation-timeline", "view()");
  el.style.setProperty("animation-range", rangeCss("cover", span));
  return { form, mode: "native", dispose: () => {
    drop(); el.style.cssText = saved;
  } };
}

function motion(el: HTMLElement, form: Block["form"], o: ScrubOptions,
  span: Span): Scrub {
  const anim = animate(el, pairs(o.from, o.to) as never,
    { duration: 1, ease: "linear" });
  anim.pause();
  anim.time = 0;
  const stop = scrollTrack(el, "cover", (p) => {
    anim.time = spanT(p, span);
  });
  return { form, mode: "motion", dispose: () => {
    stop(); anim.cancel();
  } };
}
