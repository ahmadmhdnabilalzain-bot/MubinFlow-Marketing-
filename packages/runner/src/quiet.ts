// A run is never ended because it ran long or took many turns: the
// figures in RunLimits are what it is expected to take, and passing one
// is noted on its record. Only a model call with no sign of life is
// given up on, so that a dead call cannot hold its work for ever.
import { MARKETING_QUIET_SECONDS } from "@payroll/contract";
import type { RunLimits, SessionRequest, ToolReply } from "./types";

/** The least silence that counts as a dead call. */
export const QUIET_SECONDS = MARKETING_QUIET_SECONDS;

export type QuietWatch = {
  /** The call said something: the silence starts again. */
  heard(): void;
  /** Work of our own (a tool) is not the model's silence. */
  during<T>(work: () => Promise<T>): Promise<T>;
  done(): void;
};

export function quietWatch(l: Pick<RunLimits, "maxSeconds">,
  dead: (why: string) => void): QuietWatch {
  const secs = Math.max(l.maxSeconds, QUIET_SECONDS);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let busy = 0, over = false;
  const heard = () => {
    clearTimeout(timer);
    if (busy || over) return;
    timer = setTimeout(() => dead(`no sign of life for ${secs} seconds`),
      secs * 1000);
  };
  heard();
  return { heard,
    during: async (work) => {
      busy += 1;
      clearTimeout(timer);
      try { return await work(); } finally { busy -= 1; heard(); }
    },
    done: () => { over = true; clearTimeout(timer); } };
}

/** `dispatch` with a watch on each call. A call that says nothing is
 * given up: the model is told, and the same call asked again waits for
 * the one already running, so nothing paid is sent twice. */
export function toolGuard(dispatch: SessionRequest["dispatch"],
  l: Pick<RunLimits, "maxSeconds">): SessionRequest["dispatch"] {
  const secs = Math.max(l.maxSeconds, QUIET_SECONDS);
  const running = new Map<string, Promise<ToolReply>>();
  return async (name, input) => {
    const key = `${name}\u0000${JSON.stringify(input ?? {})}`;
    let call = running.get(key);
    if (!call) {
      call = dispatch(name, input);
      running.set(key, call);
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const silent = new Promise<null>((ok) => {
      timer = setTimeout(() => ok(null), secs * 1000);
    });
    try {
      const reply = await Promise.race([call, silent]);
      if (reply) running.delete(key);
      return reply ?? { text: `${name} has given no sign of life for `
        + `${secs} seconds. It may still finish: ask the same call again `
        + "to wait for it, or go on without it.", images: [] };
    } catch (e) {
      running.delete(key);
      throw e;
    } finally { clearTimeout(timer); }
  };
}

/** What a run that went past its expected figures says of itself. */
export function past(turns: number, secs: number, l: RunLimits):
  string | undefined {
  const over = [
    ...(turns > l.maxTurns ? [`${l.maxTurns} turns`] : []),
    ...(secs > l.maxSeconds ? [`${l.maxSeconds} seconds`] : [])];
  return over.length ? `past ${over.join(" and ")}` : undefined;
}
