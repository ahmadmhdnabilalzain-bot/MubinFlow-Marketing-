// A manager with no ruling yet is no failed run: where `rule` was asked
// and gave nothing, or is not due, the talk is held for the clock. A call
// that failed, and any error that is not the manager's, is thrown on, so
// its alarm is raised. `engine`: the marketing engine's functions;
// `before`: the talk as it was before this run asked.
import { isSilence } from './seat-silence.mjs';

export function heldForRuler(engine, t, at, error, before) {
  const who = t?.ruler;
  if (!who || !(error?.noRuling || isSilence(error))) throw error;
  const calls = (x) => engine.marketingTalkCalls(x)
    .filter((c) => c.by === who);
  const last = calls(t).at(-1);
  if (last?.end === 'failed') {
    if (calls(t).length > calls(before ?? t).length) throw error;
    return t;
  }
  const waiting = engine.marketingTalkSilenced(t).includes(who)
    || engine.marketingTalkNotYet(t, who, at)
    || (last !== undefined && last.end !== 'answered');
  if (!waiting) throw error;
  const end = t.turns.at(-1);
  // already held for this silence: it is not said twice
  return end?.silent && end.by === who ? t
    : engine.marketingTalkMute(t, who, at);
}
