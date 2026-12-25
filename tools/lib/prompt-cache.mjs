// The prompt cache, in one place (LEDGER 4tz, W-CACHE): how long a
// written prefix lives, what a usage line records of it, and the checks
// that fail when a call path stops using it. The door's prefix is the
// same bytes for every call of one service; the API reads it at a tenth
// of the input price when a call comes inside the cache's life.

/** The cache's life, chosen by measurement (docs/verification/
 * w-cache-run.txt): the 1 hour cache writes at twice the input price,
 * the 5 minute one at 1.25 times, a read is 0.1 either way. A client's
 * order comes over hours with gaps over 5 minutes, so the 5 minute
 * cache wrote the prefix again 36 times in one real order's 221 calls
 * and the 1 hour cache 7 times: the 1 hour cache costs less. */
export const CACHE_TTL = "1h";

/** The Claude command line and the agent SDK read this to write the
 * 1 hour cache (their own default depends on how they are signed in). */
export const CACHE_ENV = { ENABLE_PROMPT_CACHING_1H: "1" };

/** The command line and the agent SDK take the system prompt as one
 * text and put their one cache mark at its end, so a role's own words
 * after the door's prefix made every role write the prefix again (a
 * measured miss: two roles of one service, 0 read, 161,000 written).
 * This line, which the command line cuts the system prompt at and
 * removes before the model sees it, moves the mark to the end of the
 * prefix: the role's words, the pack list and the task come after. */
export const CACHE_BOUNDARY = "__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__";

/** What is the same on every call of one step (call-cost): the
 * sector bar, the action guides the step's row fixes (`stepGuides`;
 * guides picked from the task's words stay beside the task), then the
 * caller's own guides. It was
 * sent in the message, after the pictures, and was written again on
 * every call. A clock time or an id in the caller's part would void
 * the cache of each call, so it is refused. */
export function stableOf(k, own = "") {
  const bad = volatileIn(own);
  if (bad.length) throw new Error(`stable guides: ${bad.join("; ")}`);
  // a run of several pages: what they all carry is cached here
  return [k.barBlock, k.stepGuides || k.shared ? k.guides : null,
    k.shared ? k.taskPassages ?? k.passageBlock : null, own]
    .filter(Boolean).join("\n\n");
}

/** The system text of a call through the command line or the SDK:
 * the door's prefix (the same bytes for every call of the service),
 * the boundary, then the step's guides, the role's words, the pack
 * list and the order. */
export function systemWith(k, system, own) {
  const guides = stableOf(k, own);
  return [k.prefix, CACHE_BOUNDARY, ...(guides ? [guides, ""] : []),
    ...(system ? [system, ""] : []), k.tail,
    ...(k.order ? ["", k.order] : [])].join("\n").trim();
}

/** The call's message: this task's own passages and guides, then the
 * task. */
export const messageOf = (text, k) => (k.shared ? text
  : [k.taskPassages ?? k.passageBlock, k.stepGuides ? null : k.guides,
    text].filter(Boolean).join("\n\n"));

/** The same text for the agent SDK, which takes the system prompt as
 * blocks with the boundary as an element of its own: the text split at
 * the boundary, or the text as it is when it has none. */
export function sdkSystem(text) {
  const at = text.indexOf(CACHE_BOUNDARY);
  if (at < 0) return text;
  return [text.slice(0, at).trimEnd(), CACHE_BOUNDARY,
    text.slice(at + CACHE_BOUNDARY.length).trimStart()];
}

/** The `cache_control` mark the door puts on its prefix block. */
export const cacheMark = () => ({ type: "ephemeral", ttl: CACHE_TTL });

/** What a usage line records of one Claude call, from the vendor's
 * `usage` object (the command line's result and the API's reply):
 * tokens in count what was read from and written to the cache too. */
export function claudeUnits(u = {}) {
  const read = u.cache_read_input_tokens ?? 0;
  const write = u.cache_creation_input_tokens ?? 0;
  const hour = u.cache_creation?.ephemeral_1h_input_tokens;
  return { tokensIn: (u.input_tokens ?? 0) + read + write,
    tokensOut: u.output_tokens ?? 0, cacheRead: read, cacheWrite: write,
    ...(hour === undefined ? {} : { cacheWrite1h: hour }) };
}

/** The same from a run's own figures (the runner's `RunUsage`, whose
 * input tokens are the uncached ones only). */
export function runUnits(usage = {}) {
  const read = usage.cachedTokens ?? 0;
  const write = usage.cacheWriteTokens ?? 0;
  return { tokensIn: (usage.inputTokens ?? 0) + read + write,
    tokensOut: usage.outputTokens ?? 0, cacheRead: read,
    cacheWrite: write };
}

/** Problems of one usage line of a Claude call: it must say how many
 * tokens were read from the cache and written to it, as numbers. */
export function unitsProblems(line) {
  if (line?.provider !== "anthropic" || line.outcome !== "ok") return [];
  const u = line.units ?? {};
  return ["cacheRead", "cacheWrite"].filter((f) =>
    !Number.isFinite(u[f])).map((f) => `usage line ${line.callId ?? "?"}`
    + ` (${line.step ?? "?"}): units.${f} is missing, so the cache `
    + "is not in the meter");
}

/** Where two prefixes first differ (a byte offset), or -1 when they
 * are the same bytes. */
export function firstDifference(a, b) {
  const x = Buffer.from(a); const y = Buffer.from(b);
  const n = Math.min(x.length, y.length);
  for (let i = 0; i < n; i += 1) if (x[i] !== y[i]) return i;
  return x.length === y.length ? -1 : n;
}

/** Text in a prefix that changes from one call to the next: a clock
 * time, an id, a call or run number. */
const VOLATILE = [
  ["a clock time", /\b20\d\d-\d\d-\d\dT\d\d:\d\d/],
  ["an id", /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/],
  ["a call id", /\b(callId|requestId|session_id)\b\s*[:=]/],
];

/** What in the prefix would make the next call miss the cache. */
export const volatileIn = (prefix) => VOLATILE.filter(([, re]) =>
  re.test(prefix)).map(([what]) => `the prefix carries ${what}`);

/** Problems of an Anthropic request body the door has filled: the
 * prefix must be the first system block and carry the cache mark. */
export function cacheMarkProblems(body) {
  const j = typeof body === "string" ? JSON.parse(body) : body;
  const all = Array.isArray(j.requests) ? j.requests.map((x) => x.params)
    : [j];
  return all.flatMap((p, i) => {
    const first = Array.isArray(p?.system) ? p.system[0] : null;
    return first?.cache_control?.type === "ephemeral" ? []
      : [`request ${i}: the door's prefix has no cache_control mark`];
  });
}
