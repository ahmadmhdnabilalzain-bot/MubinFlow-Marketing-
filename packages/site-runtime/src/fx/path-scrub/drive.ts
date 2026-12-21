// One timeline for everything a beam moves. Native: a named view
// timeline on the subject, shared by every target through timeline-
// scope, so the compositor runs them with no script on scroll. Motion
// rung: Motion's scroll() calls each target's set(t) from the same
// progress. Still: every target is set to its final look once.
import { chooseForm, type Block } from "../../scroll/form";
import type { Env } from "../../capabilities";
import { addRule, supportsScrollTimeline, uid } from
  "../../scroll-timeline/support";
import {
  chooseMode, keyframesCss, rangeCss, spanT, type Look, type Mode, type Span,
} from "../../scroll-timeline/spec";
import { scrollTrack } from "../../scroll-timeline/track";

export interface Target {
  el: SVGElement | HTMLElement;
  from: Look;
  to: Look;
  /** Applies a 0..1 span progress without a timeline. */
  set: (t: number) => void;
}
export interface DriveOptions {
  span: Span;
  force?: "native" | "motion";
}
export interface Drive extends Block { mode: Mode }

const css = (el: Element): CSSStyleDeclaration =>
  (el as HTMLElement).style;

export function drive(subject: SVGElement | HTMLElement, targets: Target[],
  env: Env, o: DriveOptions): Drive {
  const doc = subject.ownerDocument;
  const form = chooseForm(env);
  const mode = chooseMode(form === "still", {
    native: supportsScrollTimeline(doc.defaultView!),
    ...(o.force ? { force: o.force } : {}),
  });
  if (mode === "still") {
    for (const t of targets) t.set(1);
    return { form, mode, dispose: () => undefined };
  }
  if (mode === "motion") {
    const stop = scrollTrack(subject as HTMLElement, "cover",
      (p) => { for (const t of targets) t.set(spanT(p, o.span)); });
    return { form, mode, dispose: stop };
  }
  return { form, mode, dispose: native(subject, targets, o.span) };
}

function native(subject: Element, targets: Target[], span: Span):
  () => void {
  const name = `--${uid("beam")}`;
  const scope = (subject as SVGElement).ownerSVGElement ??
    subject.parentElement ?? subject;
  const saved = [css(subject).cssText, css(scope).cssText,
    ...targets.map((t) => css(t.el).cssText)];
  css(subject).setProperty("view-timeline", name);
  css(scope).setProperty("timeline-scope", name);
  const drops = targets.map((t) => {
    const k = uid("tl-beam");
    const drop = addRule(subject.ownerDocument,
      keyframesCss(k, t.from, t.to));
    css(t.el).setProperty("animation", `${k} linear both`);
    css(t.el).setProperty("animation-timeline", name);
    css(t.el).setProperty("animation-range", rangeCss("cover", span));
    return drop;
  });
  return () => {
    drops.forEach((d) => d());
    css(subject).cssText = saved[0]!;
    css(scope).cssText = saved[1]!;
    targets.forEach((t, i) => { css(t.el).cssText = saved[i + 2]!; });
  };
}
