// The DOM side of a keyframe group. Native: one named view timeline on
// the group element, and every track's animation reads that same
// timeline, so five elements share one clock with no script on scroll.
// Fallback: one Motion scroll() call drives every track's paused
// animation. Still: each element gets its last stop, once.
import { animate } from "motion";
import { scrollTrack, type RangeName } from "../../scroll-timeline/track";
import { addRule, uid } from "../../scroll-timeline/support";
import {
  lanes, lastLook, padded, stopsCss, type Resolved,
} from "./spec";

export interface Bound { el: HTMLElement; keys: Resolved["keys"] }

export interface Mounted { dispose: () => void }

const rangeText = (range: RangeName): string =>
  `${range} 0% ${range} 100%`;

export function mountNative(group: HTMLElement, tracks: Bound[],
  range: RangeName): Mounted {
  const doc = group.ownerDocument;
  const line = `--${uid("keys")}`;
  const saved = new Map<HTMLElement, string>([[group, group.style.cssText]]);
  const drops: (() => void)[] = [];
  group.style.setProperty("view-timeline-name", line);
  group.style.setProperty("view-timeline-axis", "block");
  for (const t of tracks) {
    const name = uid("keys-tr");
    drops.push(addRule(doc, stopsCss(name, t.keys)));
    if (!saved.has(t.el)) saved.set(t.el, t.el.style.cssText);
    t.el.style.setProperty("animation", `${name} linear both`);
    t.el.style.setProperty("animation-timeline", line);
    t.el.style.setProperty("animation-range", rangeText(range));
  }
  return { dispose: () => {
    for (const d of drops) d();
    for (const [el, css] of saved) el.style.cssText = css;
  } };
}

export function mountMotion(group: HTMLElement, tracks: Bound[],
  range: RangeName): Mounted {
  const runs = tracks.map((t) => {
    const l = lanes(padded(t.keys));
    const a = animate(t.el, l.values as never,
      { duration: 1, ease: "linear", times: l.times } as never);
    a.pause();
    a.time = 0;
    return a;
  });
  const stop = scrollTrack(group, range, (p) => {
    for (const a of runs) a.time = p;
  });
  return { dispose: () => { stop(); for (const a of runs) a.cancel(); } };
}

export function mountStill(tracks: Bound[]): Mounted {
  const saved = tracks.map((t) => [t.el, t.el.style.cssText] as const);
  for (const t of tracks) Object.assign(t.el.style, lastLook(t.keys));
  return { dispose: () => {
    for (const [el, css] of saved) el.style.cssText = css;
  } };
}
