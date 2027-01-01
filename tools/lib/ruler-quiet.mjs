// A manager with no ruling yet is no failed run: where `rule` was asked
// and gave nothing, or is not due, the talk is held for the clock. Any
// other failure is thrown on. `engine`: the marketing engine's functions.
export function heldForRuler(engine, t, at, error) {
  const who = t?.ruler;
  if (!who) throw error;
  const last = engine.marketingTalkCalls(t).filter((c) => c.by === who)
    .at(-1);
  const waiting = engine.marketingTalkSilenced(t).includes(who)
    || engine.marketingTalkNotYet(t, who, at)
    || (last !== undefined && last.end !== 'answered');
  if (!waiting) throw error;
  const end = t.turns.at(-1);
  // already held for this silence: it is not said twice
  return end?.silent && end.by === who ? t
    : engine.marketingTalkMute(t, who, at);
}
