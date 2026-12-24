// The first call of a prefix goes alone (call-cost). A cache entry can
// be read only after the first response has started (Claude docs,
// prompt caching), so calls sent together all write and none reads:
// six card writers wrote the same 330,000 tokens six times. The first
// call of a cold text runs; the others wait until it has started. This
// holds inside one process only.
import { isWarm, markWarm } from "./prefix-warmth.mjs";

const pending = new Map();

async function alone(text, model, run) {
  const id = `${model}\n${text}`;
  while (!isWarm(text, Date.now(), model) && pending.has(id)) {
    await pending.get(id);
  }
  if (isWarm(text, Date.now(), model)) return run(() => {});
  let open;
  pending.set(id, new Promise((resolve) => { open = resolve; }));
  const started = () => { pending.delete(id); open(); };
  try {
    const out = await run(() => {
      markWarm(text, Date.now(), model);
      started();
    });
    markWarm(text, Date.now(), model);
    return out;
  } finally { started(); }
}

/** Runs `run(started)` behind the leader of each of `texts` (the rules
 * prefix first, then the whole system text); `run` calls `started()`
 * when its answer begins. A failed leader leaves the next to lead. */
export function leadCache(texts, model, run) {
  const [first, ...rest] = [...new Set(texts)];
  return alone(first, model, (a) => (rest.length
    ? leadCache(rest, model, (b) => run(() => { a(); b(); }))
    : run(a)));
}
