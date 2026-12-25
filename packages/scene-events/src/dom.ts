// Mounts a scene's events on a real element: reads the visitor's
// reduced-motion and touch settings, listens for the real events each
// binding needs, and runs one frame loop that sleeps when nothing moves.
import {
  nextFrame, stopFrame,
} from "../../../tools/lib/governor.mjs";
import type { SceneTarget } from "./ease";
import { createHub, type Hub } from "./hub";
import type { Appear } from "./appear";
import type { Binding, Env, EventSpec } from "./types";
import type { Hover, MouseMove } from "./pointer";
import type { ScrollInView, WhileScrolling } from "./scroll";
import type { Breakpoints } from "./breakpoints";
import type { Scrub } from "./scrub";
import type { Stages } from "./stages";
import { playsLong, wirePause } from "./pause";
import { wireAppear, wireHover, wireMouseMove, wireScrollInView,
  wireScrub, wireWhileScrolling, type On } from "./wire";

export interface MountOptions {
  win?: Window;
  env?: Partial<Env>;
}

export interface Mounted {
  hub: Hub;
  bindings: Binding[];
  /** Wake the frame loop; called by every input. */
  kick(): void;
  dispose(): void;
}

function readEnv(win: Window): Env {
  const mq = (q: string) => win.matchMedia?.(q).matches ?? false;
  return { reducedMotion: mq("(prefers-reduced-motion: reduce)"),
    touch: mq("(pointer: coarse)") || mq("(hover: none)"),
    width: win.innerWidth, height: win.innerHeight };
}

/** One frame loop that sleeps when nothing moves; `kick` wakes it. */
function frameLoop(hub: Hub, win: Window) {
  let raf = 0, last = 0;
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(100, Math.max(0, now - last));
    last = now;
    if (hub.tick(dt)) raf = nextFrame(frame, win);
  };
  return {
    kick() {
      if (raf) return;
      last = win.performance.now();
      raf = nextFrame(frame, win);
    },
    stop() { if (raf) stopFrame(raf); raf = 0; },
  };
}

/** Follow the visitor's viewport and reduced-motion setting live. */
function watchEnv(hub: Hub, win: Window, on: On, kick: () => void): void {
  on(win, "resize", () => {
    hub.setEnv({ width: win.innerWidth, height: win.innerHeight });
    kick();
  });
  const m = win.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (typeof m?.addEventListener === "function") on(m, "change", () => {
    hub.setEnv({ reducedMotion: m.matches }); kick();
  });
}

export function mountEvents(el: HTMLElement, target: SceneTarget,
  specs: EventSpec[], o: MountOptions = {}): Mounted {
  const win = o.win ?? window;
  const hub = createHub(target, { ...readEnv(win), ...o.env });
  const cleanups: (() => void)[] = [];
  const on: On = (t, type, fn) => {
    t.addEventListener(type, fn, { passive: true });
    cleanups.push(() => t.removeEventListener(type, fn));
  };
  const loop = frameLoop(hub, win);
  const bindings = specs.map(s => attach(el, hub, s, win, on, loop.kick,
    cleanups));
  watchEnv(hub, win, on, loop.kick);
  loop.kick();
  return { hub, bindings, kick: loop.kick, dispose() {
    cleanups.forEach(f => f());
    loop.stop();
  } };
}

function attach(el: HTMLElement, hub: Hub, s: EventSpec, win: Window,
  on: On, kick: () => void, cleanups: (() => void)[]): Binding {
  switch (s.kind) {
    case "appear": {
      const b: Appear = hub.add(s);
      wireAppear(el, b, s.threshold ?? 0.3, win,
        f => cleanups.push(f), kick);
      return b;
    }
    case "scrollInView": {
      const b: ScrollInView = hub.add(s);
      wireScrollInView(el, b, win, on); return b;
    }
    case "whileScrolling": {
      const b: WhileScrolling = hub.add(s);
      wireWhileScrolling(b, win, on, kick); return b;
    }
    case "hover": {
      const b: Hover = hub.add(s); wireHover(el, b, on, kick); return b;
    }
    case "mouseMove": {
      const b: MouseMove = hub.add(s);
      wireMouseMove(el, b, on, kick); return b;
    }
    case "scrub": {
      const b: Scrub = hub.add(s); wireScrub(el, b, on, kick); return b;
    }
    case "stages": {
      const b = hub.add(s) as Stages;
      // still playing at mount: less motion has already settled it
      if (playsLong(s) && b.playing) {
        wirePause(el, b, s, win, kick, cleanups);
      }
      return b;
    }
    case "breakpoints": { const b: Breakpoints = hub.add(s); return b; }
  }
}
