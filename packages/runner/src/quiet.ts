// A tool of our own that says nothing is told to the model, never ended
// and never sent twice. A silent model is the session's to watch
// (tools/lib/seat-silence.mjs).
import { MARKETING_QUIET_SECONDS } from "@payroll/contract";
import type { RunLimits, SessionRequest, ToolReply } from "./types";

/** The least silence of a tool that is worth telling. */
export const QUIET_SECONDS = MARKETING_QUIET_SECONDS;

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
