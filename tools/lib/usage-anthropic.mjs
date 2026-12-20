// The Claude Messages API (api.anthropic.com/v1/messages) in the usage
// meter (LEDGER 4la, 4ro): what a call is held at before it is sent and
// what the answer's own `usage` says it cost. Pure: no file, no network.
// Prices come from the table the meter passes in; a call that used a
// price the table has no row for (cache reads and writes, the search
// and fetch tools) is "unknown", never guessed.
const MAX_OUT = 8192;

const chars = (v) => typeof v === "string" ? v.length
  : Array.isArray(v) ? v.reduce((a, x) => a + chars(x), 0)
    : v && typeof v === "object" ? Object.values(v).reduce(
      (a, x) => a + chars(x), 0) : 0;

/** What a request is held at: the prompt at 4 characters a token, and
 * the output at the request's own `max_tokens` (the worst case). */
export function anthropicEstimate(r, model, priceRow) {
  const inRow = `anthropic/${model}:in`;
  const outRow = `anthropic/${model}:out`;
  const pin = priceRow(inRow);
  const pout = priceRow(outRow);
  const tIn = Math.ceil(chars(r.json?.messages) / 4
    + chars(r.json?.system) / 4);
  const tOut = r.json?.max_tokens ?? MAX_OUT;
  const units = { tokensIn: tIn, tokensOut: tOut };
  if (!pin || !pout) return { micros: null, units, rows: [],
    basis: "no-row" };
  const micros = tIn * pin.micros + tOut * pout.micros;
  return { micros, worstMicros: micros, units, rows: [inRow, outRow],
    basis: "estimate" };
}

/** The cost an answer reports: input and output tokens at their rows.
 * Cache tokens and server tools have no row: the cost is unknown. */
export function anthropicActual(e, j, priceRow) {
  const u = j?.usage;
  if (!u) return null;
  const units = { tokensIn: u.input_tokens ?? 0,
    tokensOut: u.output_tokens ?? 0 };
  const cache = (u.cache_read_input_tokens ?? 0)
    + (u.cache_creation_input_tokens ?? 0);
  const tools = Object.values(u.server_tool_use ?? {})
    .reduce((a, n) => a + (Number(n) || 0), 0);
  if (cache) units.cacheTokens = cache;
  if (tools) units.serverToolCalls = tools;
  const pin = priceRow(`anthropic/${j.model ?? e.model}:in`);
  const pout = priceRow(`anthropic/${j.model ?? e.model}:out`);
  if (!pin || !pout || cache || tools) return { micros: null, units };
  return { micros: units.tokensIn * pin.micros
    + units.tokensOut * pout.micros, units, rows: e.rows };
}
