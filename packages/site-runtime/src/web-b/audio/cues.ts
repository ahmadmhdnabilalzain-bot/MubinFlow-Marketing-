// When a cue plays. A cue is bound to a hover, a click, or the start
// or end of a scroll chapter; a chapter is a slice of the page's scroll
// distance. Also here: the rate gate and the plan that ducks the
// ambient bed under a cue. The rules are plain functions of numbers.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
export interface Chapter { id: string; from: number; to: number }
export type Binding =
  | { cue: string; on: "hover" | "click"; selector: string }
  | { cue: string; on: "enter" | "leave"; chapter: string };
export interface ChapterEvent { type: "enter" | "leave"; id: string }

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

// The chapter that holds a scroll share (0 at the top, 1 at the foot).
// A slice runs from its start up to, not including, its end; the last
// slice also owns the foot of the page.
export function chapterAt(chapters: Chapter[], share: number): string | null {
  const p = clamp01(share);
  const hit = chapters.find((c) => p >= c.from && (p < c.to ||
    (c.to >= 1 && p <= 1)));
  return hit ? hit.id : null;
}

export function createChapterTracker(chapters: Chapter[],
  emit: (e: ChapterEvent) => void) {
  let now: string | null = null;
  return {
    current: (): string | null => now,
    update(share: number): void {
      const next = chapterAt(chapters, share);
      if (next === now) return;
      const was = now;
      now = next;
      if (was) emit({ type: "leave", id: was });
      if (next) emit({ type: "enter", id: next });
    },
  };
}

export function scrollShare(win: Window): number {
  const d = win.document.documentElement;
  const room = d.scrollHeight - win.innerHeight;
  return room <= 0 ? 0 : clamp01(win.scrollY / room);
}

// A cue that fires again within the gap is dropped, so a pointer
// crossing a row of cards, or a double click, is not a burst of sound.
export function createGate(gapMs: number) {
  const last = new Map<string, number>();
  return (id: string, nowMs: number): boolean => {
    const was = last.get(id);
    if (was !== undefined && nowMs - was < gapMs) return false;
    last.set(id, nowMs);
    return true;
  };
}

export interface Duck { rest: number; low: number; attackS: number;
  releaseS: number }
export interface Step { at: number; value: number }
// The bed's level over time: from where it is now down to `low` in the
// attack, held until the cue ends, then back to `rest` over the release.
export function duckPlan(now: number, current: number, cueS: number,
  d: Duck): Step[] {
  const down = now + d.attackS;
  const hold = Math.max(down, now + cueS);
  return [{ at: now, value: current }, { at: down, value: d.low },
    { at: hold, value: d.low }, { at: hold + d.releaseS, value: d.rest }];
}

export type Trigger = (cue: string) => void;
type Pointerish = Event & { relatedTarget: EventTarget | null };

// Hover and click are read from the document, so a cue also follows
// elements added later. The returned function takes the listeners off.
export function bindPointer(doc: Document, bindings: Binding[],
  trigger: Trigger, hover: boolean): () => void {
  const rows = bindings.filter((b): b is Extract<Binding,
    { selector: string }> => "selector" in b && (hover || b.on !== "hover"));
  const hit = (e: Event, on: "hover" | "click"): void => {
    const t = e.target as Element | null;
    if (!t || typeof t.closest !== "function") return;
    for (const b of rows) {
      if (b.on !== on) continue;
      const el = t.closest(b.selector);
      if (!el) continue;
      const from = (e as Pointerish).relatedTarget as Node | null;
      if (on === "hover" && from && el.contains(from)) continue;
      trigger(b.cue);
    }
  };
  const over = (e: Event): void => hit(e, "hover");
  const click = (e: Event): void => hit(e, "click");
  doc.addEventListener("pointerover", over);
  doc.addEventListener("click", click);
  return () => {
    doc.removeEventListener("pointerover", over);
    doc.removeEventListener("click", click);
  };
}

export const chapterCue = (bindings: Binding[], e: ChapterEvent):
  string[] => bindings.flatMap((b) => "chapter" in b &&
    b.chapter === e.id && b.on === e.type ? [b.cue] : []);

// Follows the scroll with one frame of delay at most, then fires the
// cues bound to the chapter boundaries it crossed.
export function bindChapters(win: Window, chapters: Chapter[],
  bindings: Binding[], trigger: Trigger): () => void {
  const tracker = createChapterTracker(chapters, (e) =>
    chapterCue(bindings, e).forEach(trigger));
  let queued = 0;
  const run = (): void => { queued = 0; tracker.update(scrollShare(win)); };
  const onScroll = (): void => {
    if (!queued) queued = nextFrame(run, win);
  };
  win.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    win.removeEventListener("scroll", onScroll);
    if (queued) stopFrame(queued);
  };
}
