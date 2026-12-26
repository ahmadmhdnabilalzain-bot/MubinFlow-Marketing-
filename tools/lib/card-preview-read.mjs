// The fact reader of a card preview (LEDGER 4yh): a model transcribes
// the picture's lettering; code, not the model, holds it to the card
// and the order's records. The model's own list adds what code cannot
// see (garbled words, a redrawn logo).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LATER } from './live-only.mjs';
import { AI_WORD, ARABIC } from './preview-prompt.mjs';
import { HONEST, judged, objectOf, rowsOf } from './strict-answer.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const SYSTEM = 'You proof-read one website picture. Report only '
  + 'what you can see. Answer with JSON and nothing else.';

export const readerTask = (facts, ids = []) => 'The first file is the '
  + 'picture; the second is the real logo file'
  + `${ids.length ? `; then the real screen files ${ids.join(', ')}` : ''}. `
  + 'Answer {"lines":[...],"faults":[...],"logo":{"differences":[...]},'
  + '"screens":[{"id":"...","differences":[...]}]}. "lines": every piece '
  + 'of lettering the designed page draws outside the app screens, each '
  + 'exactly as drawn (keep misspellings), a sentence that wraps as one '
  + 'line. "faults": garbled or half-formed lettering, a misspelling, '
  + 'another company\'s logo. "logo": compare the drawn '
  + `${facts.brand ?? 'MubinFlow'} wordmark with the logo file and name `
  + 'every difference: shape, colour, spacing, shading, shadow, glow, '
  + 'bevel or an added mark. "screens": one entry for each screen file; '
  + 'compare the screen drawn in the picture with that file and name '
  + 'every difference: a word, figure, label, row, control, chart or '
  + 'layout changed, added or missing (angle and light of the scene are '
  + `no difference). Expected product names: ${facts.products.join(', ')}. `
  + HONEST;

const flat = (s) => String(s).toLowerCase().replace(/[\u2019']/g, '\'')
  .replace(/[^a-z0-9\u00a9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

const PRICE = /\b(?:AED|USD|Dhs?)\b|[$\u00a3\u20ac]\s?\d|per month|\/mo\b/i;

/** What must be drawn and is not, each named. */
function missing(all, card, facts) {
  const want = [['headline', card.headline], ['lead', card.lead],
    ...facts.products.map((p) => ['product name', p]),
    ...facts.actions.map((a) => ['action', a]),
    ...list(facts.marks).map((m) => ['status mark', m])];
  return want.filter(([, v]) => !all.includes(` ${flat(v)} `))
    .map(([what, v]) => `the ${what} "${v}" is missing or not exact`);
}

const REGISTRATION = /licen[cs]e|\blic\.|\b(?:DET|TRN)\b|\u00a9|copyright/i;

/** A licence, registration number, copyright or year drawn other than
 * as recorded. A recorded line is matched on whole words only. */
function footerFaults(lines, facts) {
  const known = facts.footer.map(flat);
  const years = facts.footer.join(' ').match(/\b20\d\d\b/g) ?? [];
  const numbers = facts.footer.join(' ').match(/\d{5,}/g) ?? [];
  return lines.filter((l) => {
    const fact = REGISTRATION.test(l);
    const year = (l.match(/\b20\d\d\b/g) ?? [])
      .some((y) => !years.includes(y));
    const number = (l.match(/\d{5,}/g) ?? [])
      .some((n) => !numbers.includes(n));
    return year || number
      || (fact && !known.some((k) => ` ${k} `.includes(` ${flat(l)} `)));
  }).map((l) => `the line "${l}" is not as the records give it`);
}

/** The client's name followed by what is no product of theirs, outside
 * the card's own lettering: a wrong or misspelt product name. */
function wrongNames(lines, card, facts) {
  const brand = flat(facts.brand ?? '');
  if (!brand) return [];
  const known = [card.headline, card.lead, ...facts.products,
    ...facts.actions, ...facts.footer, ...list(facts.domains)].map(flat)
    .filter((k) => k !== brand)
    .sort((a, b) => b.length - a.length);
  return lines.filter((l) => {
    let rest = ` ${flat(l)} `;
    for (const k of known) rest = rest.split(` ${k} `).join(' | ');
    return new RegExp(` ${brand} [a-z]`).test(rest);
  }).map((l) => `the line "${l}" carries a name the records do not give`);
}

/** A later product drawn on a site that shows only live ones (4ya). */
const later = (lines, facts) => (facts.liveOnly ? lines.filter((l) =>
  LATER.test(l))
  .map((l) => `the line "${l}" shows a later product; only live ones`) : []);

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

/** The logo and each real screen compared with its file (4yh, 5bi): not
 * compared, or any difference, holds the picture. */
function fileFaults(read, ids) {
  const logo = Array.isArray(read.logo?.differences)
    ? read.logo.differences.map((d) => `the logo differs from its file: ${d}`)
    : ['the logo was not compared with its file'];
  const screens = ids.flatMap((id) => {
    const row = list(read.screens).find((s) => s?.id === id);
    if (!Array.isArray(row?.differences)) {
      return [`the screen ${id} was not compared with its file`];
    }
    return row.differences.map((d) => `the screen ${id} differs from its `
      + `file: ${d}`);
  });
  return [...logo, ...screens];
}

/** The faults that are the reader's own judgement: likeness to the logo
 * and screen files, and what it found itself. A ruling may settle these;
 * every other fault is held by code, and none lifts it. */
export const judgedFaults = (read, ids) => [
  ...fileFaults(read, ids).filter((f) => f.includes(' differs from its ')),
  ...list(read.faults).map(String)];

/** The faults of a read picture: `read` is the model's JSON, `ids` the
 * screens whose files went with it. */
export function readFaults(read, card, facts, ids = []) {
  const lines = list(read.lines).map(String);
  const all = ` ${flat(lines.join(' '))} `;
  return [...missing(all, card, facts), ...footerFaults(lines, facts),
    ...wrongNames(lines, card, facts), ...later(lines, facts),
    ...banned(lines, facts), ...fileFaults(read, ids),
    ...list(read.faults).map(String)];
}

const drawn = (v) => (typeof v === 'string' ? v : undefined);

/** A comparison asked for says its differences as a list. */
const compared = (v) => rowsOf(v?.differences, 'differences');

/** The reader's JSON, its faults and differences as words; null where it
 * does not say all that was asked: the lines, the faults, the logo and
 * each screen of `ids` compared (where the caller names them). */
export function parseRead(text, ids) {
  const got = objectOf(text);
  if (!got.value) return null;
  const { value } = got;
  try {
    rowsOf(value.lines, 'lines', drawn);
    const faults = rowsOf(value.faults, 'faults');
    const logo = { ...value.logo, differences: compared(value.logo) };
    const screens = rowsOf(value.screens ?? [], 'screens', (s) => (
      s?.id === undefined ? undefined
        : { ...s, differences: compared(s) }));
    const seen = screens.map((s) => s.id);
    if (new Set(seen).size < seen.length
      || (ids && (seen.some((id) => !ids.includes(id))
        || ids.some((id) => !seen.includes(id))))) return null;
    const found = [faults, logo.differences,
      ...screens.map((s) => s.differences)].some((l) => l.length);
    if (judged(got, found ? 'fault' : 'pass',
      ['lines', 'faults', 'logo', 'screens'])) return null;
    return { ...value, faults, logo, screens };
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
