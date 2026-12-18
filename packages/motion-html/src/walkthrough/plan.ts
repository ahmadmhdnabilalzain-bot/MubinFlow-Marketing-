// The spec turned into times and places, with every rule of the sheet
// checked: a walkthrough that breaks one is refused, never bent.
import type { Format } from "../tokens";
import {
  BASE_CAM, frameRect, layoutOf, toWorld, type Cam, type Layout,
} from "./geometry";
import {
  WalkthroughRefused, type CamMove, type WalkthroughSpec,
} from "./spec";

export const FRAME = 1 / 30;
export const TRANS = 0.45;

export type Size = { w: number; h: number };
export type ScreenPlan = {
  id: string; index: number; start: number; end: number;
  kind: "cut" | "slide" | "crossfade" | "zoom";
};
export type Scroll = { screen: string; at: number; dur: number; by: number };
export type CamKey = { t0: number; t1: number; from: Cam; to: Cam };

export type Plan = {
  spec: WalkthroughSpec; layout: Layout; sizes: Map<string, Size>;
  screens: ScreenPlan[]; scrolls: Scroll[]; cam: CamKey[];
  rtl: boolean; cursor: "pointer" | "touch";
};

export const fail = (...p: string[]): never => {
  throw new WalkthroughRefused(p);
};

export function screensOf(spec: WalkthroughSpec): ScreenPlan[] {
  let t = 0;
  const out = spec.screens.map((s, index): ScreenPlan => {
    const p = { id: s.id, index, start: t, end: t + s.hold,
      kind: s.move.kind };
    t += s.hold;
    return p;
  });
  const ids = new Set(out.map((s) => s.id));
  if (ids.size !== out.length) fail("part screens: ids must be unique");
  if (Math.abs(t - spec.canvas.duration) > FRAME) {
    fail(`part screens: holds add up to ${t} s, the clip is `
      + `${spec.canvas.duration} s`);
  }
  return out;
}

/** How far the page of `screen` is scrolled once `t` has passed. */
export function scrollAt(p: Pick<Plan, "scrolls">, screen: string,
  t: number): number {
  return p.scrolls.filter((s) => s.screen === screen
    && s.at + s.dur <= t + FRAME / 2).reduce((n, s) => n + s.by, 0);
}

/** The settled camera at `t` (a beat never falls inside a move). */
export function camAt(cam: CamKey[], t: number): Cam {
  let c = BASE_CAM;
  for (const k of cam) if (k.t1 <= t + FRAME / 2) c = k.to;
  return c;
}

function checkScrolls(spec: WalkthroughSpec, sizes: Map<string, Size>,
  l: Layout): Scroll[] {
  const out: Scroll[] = [];
  for (const b of spec.choreography.beats) {
    if (b.verb !== "scroll") continue;
    out.push({ screen: b.screen, at: b.at, dur: b.dur, by: b.by });
    const size = sizes.get(b.screen);
    const total = out.filter((s) => s.screen === b.screen)
      .reduce((n, s) => n + s.by, 0);
    const room = size ? size.h - l.stage.h / l.k : 0;
    if (total < 0 || total > room + 0.5) {
      fail(`part 4 choreography: scroll at ${b.at} s leaves the page `
        + `(${total} of ${Math.max(0, room).toFixed(0)} px)`);
    }
  }
  return out;
}

function cameraMoves(spec: WalkthroughSpec, sc: ScreenPlan[]): CamMove[] {
  const moves: CamMove[] = [...spec.camera.moves];
  spec.screens.forEach((s, i) => {
    if (s.move.kind !== "zoom") return;
    moves.push({ kind: "zoom", at: sc[i]!.start, dur: s.move.dur,
      screen: s.id, rect: s.move.rect });
  });
  moves.sort((a, b) => a.at - b.at);
  if (spec.camera.rig === "locked" && moves.length > 0) {
    fail("part 5 virtual camera: the rig is locked but moves are given");
  }
  if (spec.camera.rig === "moving" && moves.length === 0) {
    fail("part 5 virtual camera: the rig moves but no move is given");
  }
  return moves;
}

function camKeys(moves: CamMove[], l: Layout,
  scrolls: Pick<Plan, "scrolls">): CamKey[] {
  const keys: CamKey[] = [];
  let cur = BASE_CAM;
  for (const m of moves) {
    if (keys.length && m.at < keys[keys.length - 1]!.t1 - 1e-6) {
      fail(`part 5 virtual camera: the move at ${m.at} s overlaps`);
    }
    let to = BASE_CAM;
    if (m.kind !== "reset") {
      const w = toWorld(l, m.rect, scrollAt(scrolls, m.screen,
        m.at + m.dur));
      to = frameRect(l, w, m.kind === "pan" ? cur.s : undefined);
    }
    keys.push({ t0: m.at, t1: m.at + m.dur, from: cur, to });
    cur = to;
  }
  return keys;
}

function checkBeats(spec: WalkthroughSpec, sc: ScreenPlan[]): void {
  const d = spec.canvas.duration;
  const phases = [[0, 2], [2, d - 2], [d - 2, d + 1e-6]] as const;
  const names = ["hook (0 to 2 s)", "core action", "settle (last 2 s)"];
  phases.forEach(([a, b], i) => {
    if (!spec.choreography.beats.some((x) => x.at >= a && x.at < b)) {
      fail(`part 4 choreography: no beat in the ${names[i]}`);
    }
  });
  let prev = 0;
  for (const b of spec.choreography.beats) {
    const s = sc.find((x) => x.id === b.screen);
    if (!s) fail(`part 4 choreography: no screen "${b.screen}"`);
    if (b.at < prev) fail(`part 4 choreography: beat at ${b.at} s is `
      + "out of order");
    prev = b.at;
    if (b.at < s!.start || b.at > s!.end) {
      fail(`part 4 choreography: beat at ${b.at} s is not on `
        + `screen "${b.screen}"`);
    }
  }
}

export function planOf(spec: WalkthroughSpec,
  sizes: Map<string, Size>): Plan {
  const sc = screensOf(spec);
  const first = sizes.get(spec.screens[0]!.id);
  if (!first) fail("part screens: the first screen has no size");
  for (const s of spec.screens) {
    if (sizes.get(s.id)?.w !== first!.w) {
      fail(`part screens: "${s.id}" must be as wide as the first screen`);
    }
  }
  const l = layoutOf(spec.canvas.format as Format, spec.device, first!);
  checkBeats(spec, sc);
  const scrolls = checkScrolls(spec, sizes, l);
  const cam = camKeys(cameraMoves(spec, sc), l, { scrolls });
  return { spec, layout: l, sizes, screens: sc, scrolls, cam,
    rtl: spec.lang === "ar",
    cursor: spec.device === "phone" ? "touch" : "pointer" };
}
