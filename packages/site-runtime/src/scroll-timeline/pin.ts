// A pinned story: a tall section whose child sticks while beats play.
// Sticky is native CSS, so find-in-page and the keyboard still work.
// Native: every beat is a view-timeline animation over the section's
// "contain" range (top at the viewport top to bottom at the viewport
// bottom), and --pin runs 0..1 for any CSS that wants it. Fallback:
// Motion's scroll() drives the same beats. Still: all beats in their
// final look, laid out as a normal page.
import { animate } from "motion";
import type { Env } from "../capabilities";
import { chooseForm, type Block } from "../scroll/form";
import {
  PIN_PROPERTY, chooseMode, keyframesCss, pairs, pinKeyframes, rangeCss,
  spanT, storyLength, type Look, type Mode, type Span,
} from "./spec";
import { addRule, supportsScrollTimeline, uid } from "./support";
import { scrollTrack } from "./track";

export interface Beat { el: HTMLElement; from: Look; to: Look; at: Span }
export interface StoryOptions {
  /** Viewport heights the story lasts. */
  length?: number;
  beats?: Beat[];
  onProgress?: (p: number) => void;
  force?: "native" | "motion";
}
export interface Story extends Block { mode: Mode; length: number }

export function mountStory(section: HTMLElement, inner: HTMLElement,
  env: Env, o: StoryOptions = {}): Story {
  const win = section.ownerDocument.defaultView!;
  const form = chooseForm(env);
  const mode = chooseMode(form === "still", {
    native: supportsScrollTimeline(win),
    ...(o.force ? { force: o.force } : {}),
  });
  const length = storyLength(mode, form === "phone", o.length ?? 4);
  const beats = o.beats ?? [];
  if (mode === "still") {
    section.style.setProperty("--pin", "1");
    for (const b of beats) Object.assign(b.el.style, b.to);
    o.onProgress?.(1);
    return { form, mode, length, dispose: () => undefined };
  }
  const saved = [section.style.cssText, inner.style.cssText,
    ...beats.map((b) => b.el.style.cssText)];
  section.style.blockSize = `${length * 100}vh`;
  inner.style.cssText += ";position:sticky;inset-block-start:0;" +
    "block-size:100vh;overflow:hidden";
  const undo = mode === "native" ? nativeBeats(section, beats)
    : motionBeats(section, beats, o);
  return { form, mode, length, dispose: () => {
    undo();
    section.style.cssText = saved[0]!;
    inner.style.cssText = saved[1]!;
    beats.forEach((b, i) => { b.el.style.cssText = saved[i + 2]!; });
  } };
}

function nativeBeats(section: HTMLElement, beats: Beat[]): () => void {
  const doc = section.ownerDocument;
  const tl = uid("tl-pin");
  const drops = [addRule(doc, PIN_PROPERTY)];
  section.style.setProperty("view-timeline", `--${tl} block`);
  const run = (el: HTMLElement, kf: string, span: Span) => {
    el.style.setProperty("animation", `${kf} linear both`);
    el.style.setProperty("animation-timeline", `--${tl}`);
    el.style.setProperty("animation-range", rangeCss("contain", span));
  };
  const pk = uid("tl-pin-p");
  drops.push(addRule(doc, pinKeyframes(pk)));
  run(section, pk, [0, 1]);
  for (const b of beats) {
    const kf = uid("tl-beat");
    drops.push(addRule(doc, keyframesCss(kf, b.from, b.to)));
    run(b.el, kf, b.at);
  }
  return () => drops.forEach((d) => d());
}

function motionBeats(section: HTMLElement, beats: Beat[],
  o: StoryOptions): () => void {
  const anims = beats.map((b) => {
    const a = animate(b.el, pairs(b.from, b.to) as never,
      { duration: 1, ease: "linear" });
    a.pause();
    a.time = 0;
    return a;
  });
  const stop = scrollTrack(section, "contain", (p) => {
    section.style.setProperty("--pin", String(p));
    beats.forEach((b, i) => { anims[i]!.time = spanT(p, b.at); });
    o.onProgress?.(p);
  });
  return () => { stop(); anims.forEach((a) => a.cancel()); };
}
