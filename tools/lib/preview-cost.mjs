// The cost line of a concept-preview run (LEDGER 4qf): what each call is
// likely to cost, from tools/lib/usage-prices.json, and the most five
// concepts can cost: two rounds each, a prompt written again in each
// round, every prompt read a second time, one image and one judgement a
// round. The token counts are
// allowances (the writer reads about 9 000 tokens and writes 1 500; the
// image prompt and 2 references take about 3 000 tokens in and 1 680
// tokens out at 2K, thought about at length; the judge reads four pictures
// and a long task); the prices are the table's. Printed before any paid
// call.
import fs from 'node:fs';
import { HIGH_ALLOWANCE }
  from '../../packages/media-gen/src/nb3-rule.mjs';

const ALLOW = { writer: { in: 9000, out: 1500 }, image: { in: 3000,
  out: 1680, text: HIGH_ALLOWANCE }, judge: { in: 14000, out: 2500 } };

/** The price of one unit of a row, in micros. */
function priceOf(rows, key) {
  const r = rows[key];
  if (!r || typeof r.micros !== 'number') {
    throw new Error(`tools/lib/usage-prices.json has no price for ${key}`);
  }
  return r.micros;
}

/** The table's price of `n` units of a row, in USD; throws if absent. */
const usd = (rows, key, n) => priceOf(rows, key) * n / 1e6;

/** The cost of one call of each kind, and the worst case of a run of
 * `n` concepts. `writer` and `judge` are model ids from the runtime. */
export function estimate(table, { writer, judge, n = 5, writerChars }) {
  const rows = table.rows;
  // the real task's characters / 4 as input tokens (am-34)
  const tokensIn = writerChars === undefined ? ALLOW.writer.in
    : Math.ceil(writerChars / 4);
  const w = usd(rows, `anthropic/${writer}:in`, tokensIn)
    + usd(rows, `anthropic/${writer}:out`, ALLOW.writer.out);
  const img = usd(rows, 'fal/google/nano-banana-3:in', ALLOW.image.in)
    + usd(rows, 'fal/google/nano-banana-3:out-image', ALLOW.image.out)
    + usd(rows, 'fal/google/nano-banana-3:out-text', ALLOW.image.text);
  const j = usd(rows, `anthropic/${judge}:in`, ALLOW.judge.in)
    + usd(rows, `anthropic/${judge}:out`, ALLOW.judge.out);
  // every prompt is read a second time: the same pages, the same seat
  const reading = w;
  const perConcept = 2 * (2 * (w + reading) + img + j);
  const base = n * (w + reading + img + j);
  return { writer: w, reading, image: img, judge: j, perConcept, base,
    worst: n * perConcept, n };
}

/** The line printed before a paid run. */
export function costLine(e) {
  const f = (x) => x.toFixed(2);
  return `ESTIMATE concept-preview (USD, from tools/lib/usage-prices.json)`
    + `: a prompt ${f(e.writer)} and its second reading `
    + `${f(e.reading)}, an image ${f(e.image)}, a judgement `
    + `${f(e.judge)}; ${e.n} concepts at worst (two rounds each, a `
    + `prompt written twice a round): ${f(e.worst)}`;
}

/** Reads the price table the gateway uses. */
export const readPrices = (file) => JSON.parse(fs.readFileSync(file,
  'utf8'));
