// The cursor's route, the safe zone and the sound cues: derived from
// the plan and checked against it.
import { centre, inSafe, toCanvas, toWorld, type Pt } from "./geometry";
import {
  FRAME, camAt, fail, screensOf, scrollAt, type Plan,
} from "./plan";
import type { Beat, Rect, SoundCue, WalkthroughSpec } from "./spec";

export type Stop = {
  verb: Beat["verb"];
  /** Seconds the travel starts and the cursor arrives. */
  t0: number; t1: number;
  p: Pt;
  /** A drag carries on to `to`, arriving `drag` seconds later. */
  to?: Pt; drag?: number;
  /** The page moves under a held touch (scroll). */
  hold?: number;
};

const MAX_TRAVEL = 0.9;
const MIN_TRAVEL = 0.25;

export function worldPoint(p: Plan, screen: string, r: Rect,
  t: number): Pt {
  return centre(toWorld(p.layout, r, scrollAt(p, screen, t)));
}

/** Where the cursor waits before its first move: off the reading start
 * edge of the screen, so Arabic starts at the right. */
export function startPoint(p: Plan): Pt {
  const s = p.layout.stage;
  return { x: p.rtl ? s.x + s.w * 0.88 : s.x + s.w * 0.12,
    y: s.y + s.h * 0.86 };
}

function stopOf(p: Plan, b: Beat): Stop | null {
  const base = { verb: b.verb, t0: 0, t1: b.at };
  if (b.verb === "callout") return null;
  if (b.verb === "scroll") {
    const s = p.layout.stage;
    return { ...base, p: { x: s.x + s.w / 2, y: s.y + s.h * 0.7 },
      hold: b.dur };
  }
  const at = worldPoint(p, b.screen, b.target, b.at);
  if (b.verb !== "drag") return { ...base, p: at };
  const to = worldPoint(p, b.screen, b.to, b.at + b.dur);
  return { ...base, p: at, to, drag: b.dur };
}

/** The cursor's stops, each with the time its travel starts. */
export function stopsOf(p: Plan): Stop[] {
  let free = 0;
  const out: Stop[] = [];
  for (const b of p.spec.choreography.beats) {
    const s = stopOf(p, b);
    if (!s) continue;
    s.t0 = Math.max(free, s.t1 - MAX_TRAVEL);
    if (s.t1 - s.t0 < MIN_TRAVEL) {
      fail(`part 4 choreography: ${b.verb} at ${b.at} s leaves the `
        + `cursor ${(s.t1 - free).toFixed(2)} s to travel`);
    }
    free = s.t1 + (s.drag ?? s.hold ?? 0);
    out.push(s);
  }
  return out;
}

function inside(t: number, a: number, b: number): boolean {
  return t > a + FRAME && t < b - FRAME;
}

/** No beat falls inside a camera move or a scroll: the picture a viewer
 * must read is still when it matters. */
export function checkStillness(p: Plan): void {
  for (const b of p.spec.choreography.beats) {
    for (const k of p.cam) {
      if (inside(b.at, k.t0, k.t1)) {
        fail(`part 5 virtual camera: beat at ${b.at} s is inside a move`);
      }
    }
    if (b.verb === "scroll") continue;
    for (const s of p.scrolls) {
      if (inside(b.at, s.at, s.at + s.dur)
        || (b.verb === "callout" && b.screen === s.screen
          && s.at < b.until && s.at + s.dur > b.at)) {
        fail(`part 4 choreography: ${b.verb} at ${b.at} s meets a scroll`);
      }
    }
  }
}

/** The critical action stays in the centre 70% (sheet A, part 2). */
export function checkSafe(p: Plan): void {
  const bad = (what: string, at: number, pt: Pt): void => {
    if (!inSafe(p.layout, toCanvas(camAt(p.cam, at), pt))) {
      fail(`part 2 canvas: ${what} at ${at} s is outside the centre 70%`);
    }
  };
  for (const b of p.spec.choreography.beats) {
    if (b.verb === "scroll") continue;
    bad(b.verb, b.at, worldPoint(p, b.screen, b.target, b.at));
    if (b.verb === "drag") {
      bad("drag end", b.at + b.dur,
        worldPoint(p, b.screen, b.to, b.at + b.dur));
    }
  }
}

/** The cues a choreography asks for: a click on each tap, a whoosh on
 * each slide, scroll and camera move. */
export function deriveCues(spec: WalkthroughSpec): SoundCue[] {
  const out: SoundCue[] = [];
  for (const b of spec.choreography.beats) {
    if (b.verb === "tap") out.push({ at: b.at, cue: "click" });
    if (b.verb === "scroll") out.push({ at: b.at, cue: "whoosh" });
  }
  const sc = screensOf(spec);
  spec.screens.forEach((s, i) => {
    if (i > 0 && s.move.kind === "slide") {
      out.push({ at: sc[i]!.start, cue: "whoosh" });
    }
  });
  for (const m of spec.camera.moves) {
    if (m.kind !== "reset") out.push({ at: m.at, cue: "whoosh" });
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Every tap has its click and every slide its whoosh, to the frame. */
export function checkAudio(p: Plan): void {
  const has = (want: SoundCue): boolean => p.spec.audio.cues.some((c) =>
    c.cue === want.cue && Math.abs(c.at - want.at) <= FRAME);
  for (const w of deriveCues(p.spec)) {
    if (w.cue === "click" && !has(w)) {
      fail(`part 7 audio: no click on the tap at ${w.at} s`);
    }
  }
  const d = p.spec.canvas.duration;
  for (const c of p.spec.audio.cues) {
    if (c.at > d) fail(`part 7 audio: cue at ${c.at} s is after the clip`);
  }
  for (const w of deriveCues(p.spec)) {
    if (w.cue === "whoosh" && !has(w)) {
      fail(`part 7 audio: no whoosh at ${w.at} s`);
    }
  }
}
