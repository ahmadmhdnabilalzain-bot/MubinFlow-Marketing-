// The Claude Messages API (route /v1/messages) in the usage
// meter (LEDGER 4la, 4ro): what a call is held at before it is sent and
// what the answer's own `usage` says it cost. Pure: no file, no network.
// Prices come from the table the meter passes in (usage-prices.json):
// tokens in and out, cache reads and writes, web search, and the Batch
// API at half rate. A price with no row makes the cost "unknown",
// never a guess.
const MAX_OUT = 8192;
export const BATCH_RESULTS = /^\/v1\/messages\/batches\/\w+\/results$/;
/** The route that submits a batch (W-DOOR): a paid call that carries
 * the pool in each request's params; its cost is read from the results. */
export const BATCH_CREATE = /^\/v1\/messages\/batches$/;
const BATCH_RATE = 0.5;

const chars = (v) => typeof v === "string" ? v.length
  : Array.isArray(v) ? v.reduce((a, x) => a + chars(x), 0)
    : v && typeof v === "object" ? Object.values(v).reduce(
      (a, x) => a + chars(x), 0) : 0;

const key = (m, part) => `anthropic/${m}:${part}`;

/** What a request is held at: the prompt at 4 characters a token, and
 * the output at the request's own `max_tokens` (the worst case). A
 * batch's results are read, not sent: held at the provider fallback. */
export function anthropicEstimate(r, model, priceRow) {
  if (BATCH_RESULTS.test(r.path)) return { micros: null, units: {},
    rows: [], basis: "no-row" };
  if (BATCH_CREATE.test(r.path)) return batchEstimate(r, model, priceRow);
  const pin = priceRow(key(model, "in"));
  const pout = priceRow(key(model, "out"));
  const tIn = Math.ceil(chars(r.json?.messages) / 4
    + chars(r.json?.system) / 4);
  const tOut = r.json?.max_tokens ?? MAX_OUT;
  const units = { tokensIn: tIn, tokensOut: tOut };
  if (!pin || !pout) return { micros: null, units, rows: [],
    basis: "no-row" };
  const micros = tIn * pin.micros + tOut * pout.micros;
  return { micros, worstMicros: micros, units,
    rows: [key(model, "in"), key(model, "out")], basis: "estimate" };
}

/** A batch submission held at half the price of its requests, each one
 * at its prompt and its own `max_tokens`. */
function batchEstimate(r, model, priceRow) {
  const reqs = r.json?.requests ?? [];
  const pin = priceRow(key(model, "in"));
  const pout = priceRow(key(model, "out"));
  const tIn = reqs.reduce((a, x) => a + Math.ceil(
    (chars(x?.params?.messages) + chars(x?.params?.system)) / 4), 0);
  const tOut = reqs.reduce((a, x) => a + (x?.params?.max_tokens
    ?? MAX_OUT), 0);
  const units = { tokensIn: tIn, tokensOut: tOut, requests: reqs.length };
  if (!pin || !pout) return { micros: null, units, rows: [],
    basis: "no-row" };
  const micros = BATCH_RATE * (tIn * pin.micros + tOut * pout.micros);
  return { micros, worstMicros: micros, units, rows: [key(model, "in"),
    key(model, "out")], basis: "estimate" };
}

/** What the submission of a batch cost: nothing yet. The cost is read,
 * and filed, when the results are read (the GET of `BATCH_RESULTS`). */
export function anthropicBatchSubmitted(j) {
  return { micros: 0, units: { requests: j?.request_counts?.processing
    ?? 0 }, basis: "batch-submitted" };
}

/** The tokens and tools of one reply's `usage`, by price part. */
function partsOf(u, batch) {
  const w = u.cache_creation ?? {};
  const w5 = w.ephemeral_5m_input_tokens
    ?? (w.ephemeral_1h_input_tokens === undefined
      ? u.cache_creation_input_tokens ?? 0 : 0);
  const parts = [[batch ? "batch-in" : "in", u.input_tokens ?? 0],
    [batch ? "batch-out" : "out", u.output_tokens ?? 0],
    ["cache-write-5m", w5], ["cache-write-1h",
      w.ephemeral_1h_input_tokens ?? 0],
    ["cache-read", u.cache_read_input_tokens ?? 0]];
  return parts.filter(([, n]) => n > 0);
}

/** USD micros of one reply, or null when a part has no price row. A
 * batch's tokens in and out have their own rows; its cache tokens take
 * the cache row at the batch rate, since the vendor's cache multipliers
 * stack with the Batch API discount (read 2026-12-23,
 * https://platform.claude.com/docs/en/about-claude/pricing). */
function replyMicros(model, u, batch, priceRow) {
  let micros = 0;
  const rows = [];
  for (const [part, n] of partsOf(u, batch)) {
    const p = priceRow(key(model, part));
    if (!p) return null;
    const rate = batch && /cache/.test(part) ? BATCH_RATE : 1;
    micros += n * p.micros * rate;
    rows.push(key(model, part));
  }
  const searches = Number(u.server_tool_use?.web_search_requests) || 0;
  if (searches) {
    const p = priceRow("anthropic/web_search:request");
    if (!p || batch) return null;
    micros += searches * p.micros;
    rows.push("anthropic/web_search:request");
  }
  return { micros, rows };
}

/** The units of one reply. `tokensIn` is the whole prompt, cached
 * tokens included: the vendor's `input_tokens` leaves them out. */
const unitsOf = (u) => ({ tokensIn: (u.input_tokens ?? 0)
  + (u.cache_read_input_tokens ?? 0)
  + (u.cache_creation_input_tokens ?? 0),
  tokensOut: u.output_tokens ?? 0,
  ...(u.cache_read_input_tokens || u.cache_creation_input_tokens
    ? { cacheTokens: (u.cache_read_input_tokens ?? 0)
      + (u.cache_creation_input_tokens ?? 0) } : {}),
  cacheRead: u.cache_read_input_tokens ?? 0,
  cacheWrite: u.cache_creation_input_tokens ?? 0,
  ...(u.server_tool_use?.web_search_requests
    ? { searches: u.server_tool_use.web_search_requests } : {}) });

/** The cost an answer reports, from its own `usage`. */
export function anthropicActual(e, j, priceRow) {
  const u = j?.usage;
  if (!u) return null;
  const got = replyMicros(j.model ?? e.model, u, false, priceRow);
  return { micros: got?.micros ?? null, units: unitsOf(u),
    ...(got ? { rows: got.rows } : {}) };
}

/** Adds one reply's units to a batch's running total. */
function addUnits(total, u) {
  for (const [k, v] of Object.entries(unitsOf(u))) {
    total[k] = (total[k] ?? 0) + v;
  }
}

/** The cost of a batch's results (JSON lines, one result a request),
 * at the batch rate. A result that failed costs nothing; a result
 * that used a tool or a model with no row: unknown. */
export function anthropicBatchActual(text, priceRow) {
  let micros = 0;
  let model = "batch";
  const units = { tokensIn: 0, tokensOut: 0 };
  const rows = new Set();
  for (const line of String(text).split("\n").filter(Boolean)) {
    let m;
    try { m = JSON.parse(line)?.result?.message; } catch { m = null; }
    if (!m?.usage) continue;
    addUnits(units, m.usage);
    const got = replyMicros(m.model, m.usage, true, priceRow);
    if (!got) micros = null;
    model = m.model ?? model;
    if (got && micros !== null) {
      micros += got.micros;
      got.rows.forEach((r) => rows.add(r));
    }
  }
  return { micros, units, rows: [...rows], model };
}
