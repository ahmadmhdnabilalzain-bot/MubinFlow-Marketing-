// The two Claude models a new run may call (the owner, 24 December
// 2026): Sonnet 5.6 and Opus 5.6, by their full names, and no other.
// Every door refuses another name before the call is paid, and takes no
// answer another model served. Price rows and past records keep the
// older names: they cost and prove old runs.
export const SONNET = 'claude-sonnet-5-6';
export const OPUS = 'claude-opus-5-6';
export const PAIR = Object.freeze([SONNET, OPUS]);

// the command line's window suffix is the same model
const bare = (m) => String(m ?? '').replace(/\[1m\]$/, '');

/** Why a call for `model` may not be made, or null. */
export function pairRefusal(model) {
  if (PAIR.includes(bare(model))) return null;
  return `the model "${model}" is not called: every Claude call is `
    + `${SONNET} or ${OPUS}, by its full name`;
}

/** Throws the refusal; returns the model that may be called. */
export function pinned(model) {
  const why = pairRefusal(model);
  if (why) throw new Error(why);
  return model;
}

/** The served id that is the asked model (maybe dated or with a window
 * suffix), else undefined: no other model's answer is taken. */
export function servedExact(model, served) {
  const want = bare(model);
  return served.find((m) => {
    const id = bare(m);
    return id === want || id.replace(/-\d{8}$/, '') === want;
  });
}

/** The served id to file for a call that asked for `model`. Throws when
 * that model did not answer, or any part came from outside the pair. */
export function takenFrom(model, served) {
  const at = servedExact(model, served);
  if (at && served.every((m) => PAIR.some((p) => servedExact(p, [m])))) {
    return at;
  }
  throw new Error(`asked for ${model}, served by ${served.join(', ')}`);
}

/** The model a reply of the Messages API says answered, or null. */
export function answeredBy(body) {
  const text = body.toString('utf8');
  return text.startsWith('{') ? JSON.parse(text).model ?? null : null;
}

/** Every model an HTTP request body to the provider names (one, or one
 * a request of a batch) is one of the two, else it throws. */
export function pinnedBody(json) {
  if (Array.isArray(json?.requests)) {
    for (const r of json.requests) pinned(r?.params?.model);
  } else pinned(json?.model);
}

/** What the command line and the Agent SDK resolve their own aliases
 * and side calls to: nothing they start on their own is another model. */
export const PIN_ENV = Object.freeze({
  ANTHROPIC_DEFAULT_SONNET_MODEL: SONNET,
  ANTHROPIC_DEFAULT_OPUS_MODEL: OPUS,
  ANTHROPIC_DEFAULT_HAIKU_MODEL: SONNET,
  ANTHROPIC_SMALL_FAST_MODEL: SONNET,
  CLAUDE_CODE_SUBAGENT_MODEL: SONNET,
});
