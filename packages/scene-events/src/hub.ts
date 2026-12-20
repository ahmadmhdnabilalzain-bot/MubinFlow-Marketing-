// The hub: one place that holds a scene's bindings, checks each spec
// before it is added, advances them all on a clock and re-applies the
// rules when the visitor's environment changes.
import type { SceneTarget } from "./ease";
import { checkSpec } from "./check";
import { createAppear, type Appear } from "./appear";
import { createScrollInView, createWhileScrolling, type ScrollInView,
  type WhileScrolling } from "./scroll";
import { createHover, createMouseMove, type Hover, type MouseMove }
  from "./pointer";
import { createStages, type Stages } from "./stages";
import { createBreakpoints, type Breakpoints } from "./breakpoints";
import { createScrub, type Scrub } from "./scrub";
import type { AppearSpec, Binding, BreakpointsSpec, Env, EventSpec,
  HoverSpec, MouseMoveSpec, ScrollInViewSpec, ScrubSpec, StagesSpec,
  WhileScrollingSpec } from "./types";

export class SpecRefused extends Error {
  constructor(readonly reasons: string[]) {
    super(`refused: ${reasons.join("; ")}`);
  }
}

export interface Hub {
  readonly env: Env;
  add(s: AppearSpec): Appear;
  add(s: ScrollInViewSpec): ScrollInView;
  add(s: WhileScrollingSpec): WhileScrolling;
  add(s: HoverSpec): Hover;
  add(s: MouseMoveSpec): MouseMove;
  add(s: StagesSpec): Stages;
  add(s: BreakpointsSpec): Breakpoints;
  add(s: ScrubSpec): Scrub;
  /** Advance every binding; true while any still has motion. */
  tick(dt: number): boolean;
  setEnv(patch: Partial<Env>): void;
}

export const DEFAULT_ENV: Env = { reducedMotion: false, touch: false,
  width: 1280, height: 800 };

export function createHub(target: SceneTarget,
  init: Partial<Env> = {}): Hub {
  const env: Env = { ...DEFAULT_ENV, ...init };
  const list: Binding[] = [];
  function make(s: EventSpec): Binding {
    switch (s.kind) {
      case "appear": return createAppear(target, s, env);
      case "scrollInView": return createScrollInView(target, s, env);
      case "whileScrolling": return createWhileScrolling(target, s, env);
      case "hover": return createHover(target, s, env);
      case "mouseMove": return createMouseMove(target, s, env);
      case "stages": return createStages(target, s, env);
      case "breakpoints": return createBreakpoints(target, s, env);
      case "scrub": return createScrub(target, s, env);
    }
  }
  const add = (s: EventSpec): Binding => {
    const bad = checkSpec(s);
    if (bad.length) throw new SpecRefused(bad);
    const b = make(s);
    list.push(b);
    return b;
  };
  return {
    env,
    add: add as Hub["add"],
    tick(dt) {
      let busy = false;
      for (const b of list) busy = b.tick(dt) || busy;
      return busy;
    },
    setEnv(patch) {
      Object.assign(env, patch);
      for (const b of list) b.refresh();
    },
  };
}
