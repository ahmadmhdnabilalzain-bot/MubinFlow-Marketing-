// The fact reader of a card preview (LEDGER 4yh): a model transcribes
// the picture's lettering; code, not the model, holds it to the card
// and the order's records. The model's own list adds what code cannot
// see (garbled words, a redrawn logo).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AI_WORD, ARABIC } from './preview-prompt.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const SYSTEM = 'You proof-read one website picture. Report only '
  + 'what you can see. Answer with JSON and nothing else.';

export const readerTask = (facts) => 'Read the picture. Answer '
  + '{"lines":[...],"faults":[...]}. "lines": every piece of lettering '
  + 'the designed page draws, each exactly as drawn (keep misspellings), '
  + 'a sentence that wraps as one line. Leave out all text inside the '
  + 'app screenshots. "faults": garbled or half-formed lettering, a '
  + `misspelling, a redrawn or misspelt ${facts.brand ?? 'MubinFlow'} `
  + 'wordmark, another '
  + `company's logo. Expected product names: ${facts.products.join(', ')}.`;

const flat = (s) => String(s).toLowerCase().replace(/[\u2019']/g, '\'')
  .replace(/[^a-z0-9\u00a9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

const PRICE = /\b(?:AED|USD|Dhs?)\b|[$\u00a3\u20ac]\s?\d|per month|\/mo\b/i;

/** What must be drawn and is not, each named. */
function missing(all, card, facts) {
  const want = [['headline', card.headline], ['lead', card.lead],
    ...facts.products.map((p) => ['product name', p]),
    ...facts.actions.map((a) => ['action', a])];
  return want.filter(([, v]) => !all.includes(` ${flat(v)} `))
    .map(([what, v]) => `the ${what} "${v}" is missing or not exact`);
}

/** A licence, copyright or year drawn other than as recorded. */
function footerFaults(lines, facts) {
  const known = facts.footer.map(flat);
  const years = facts.footer.join(' ').match(/\b20\d\d\b/g) ?? [];
  return lines.filter((l) => {
    const fact = /licen[cs]e|\u00a9|copyright/i.test(l);
    const year = (l.match(/\b20\d\d\b/g) ?? [])
      .some((y) => !years.includes(y));
    return year || (fact && !known.some((k) => k.includes(flat(l))));
  }).map((l) => `the line "${l}" is not as the records give it`);
}

/** Banned lettering in the drawn lines. */
function banned(lines, facts) {
  const text = lines.join('\n');
  const rivals = facts.rivals.filter((r) => ` ${flat(text)} `
    .includes(` ${flat(r)} `));
  return [...(PRICE.test(text) ? ['a price is drawn; show no price'] : []),
    ...(AI_WORD.test(text) ? ['the word "AI" is drawn; remove it'] : []),
    ...(ARABIC.test(text) ? ['Arabic lettering is drawn; remove it'] : []),
    ...rivals.map((r) => `another company is named: ${r}`)];
}

/** The faults of a read picture: `read` is the model's JSON. */
export function readFaults(read, card, facts) {
  const lines = list(read.lines).map(String);
  const all = ` ${flat(lines.join(' '))} `;
  return [...missing(all, card, facts), ...footerFaults(lines, facts),
    ...banned(lines, facts), ...list(read.faults).map(String)];
}

/** The reader's JSON, or null when the answer holds none. */
export function parseRead(text) {
  const m = /\{[\s\S]*\}/.exec(String(text));
  try {
    const got = JSON.parse(m[0]);
    return Array.isArray(got.lines) ? got : null;
  } catch { return null; }
}

/** The picture small enough to send (JPEG, 1920 wide); the PNG itself
 * when ffmpeg is not there. */
export function smallOf(png) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'card-read-'));
  try {
    const inp = path.join(tmp, 'in.png');
    const out = path.join(tmp, 'out.jpg');
    fs.writeFileSync(inp, png);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', inp, '-vf',
      'scale=\'min(1920,iw)\':-2', '-q:v', '3', out], { stdio: 'ignore' });
    return { name: 'preview.jpg', bytes: fs.readFileSync(out) };
  } catch { return { name: 'preview.png', bytes: png }; }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
