// When a reference site counts as studied (LEDGER 5aj): its study is on
// file, stands on the site the owner named, holds all 21 points, says
// how many picture sheets were made and that the same number were
// opened, and has no point left open, in its points or in its own open
// list. A mark set too early is refused here, whoever set it.
import fs from 'node:fs';
import path from 'node:path';
import { openList } from './open-list.mjs';

export const POINTS = 21;
const DONE = 'checked|tried|timed|measured|confirmed|verified|tested';
const OPEN = [
  `not (?:re-?)?(?:${DONE})\\b`,
  `(?:could|can) ?not be (?:${DONE}|judged|seen|told|read)\\b`,
  'unverified\\b', 'not seen \\|', 'stills only\\b',
  'only (?:two |three |a few )?stills\\b',
].map((s) => new RegExp(`\\b${s}`, 'gi'));

const flat = (text) => text.replace(/\s+/g, ' ');

/** The phrases that say a point is still open, with their words. */
export function openPoints(text) {
  const t = flat(text);
  return OPEN.flatMap((re) => [...t.matchAll(re)].map((m) =>
    t.slice(Math.max(0, m.index - 45), m.index + m[0].length + 10).trim()));
}

/** The sheet counts of the "Second look": "147 of 147", in order, from
 * the sentences that speak of sheets. */
export function sheetCounts(text) {
  const at = text.search(/^## Second look/m);
  if (at < 0) return null;
  const said = flat(text.slice(at)).split(/[.|]/)
    .filter((s) => /sheet/i.test(s)).join(' ');
  return [...said.matchAll(/\b(\d+) of (\d+)\b/g)]
    .map((m) => [Number(m[1]), Number(m[2])]);
}

/** A site that is offline or refuses visitors may be known from desktop
 * films alone. Its study says so in these words and gives one count. */
const filmsOnly = (text) => /desktop films only; no phone film exists/i
  .test(flat(text.slice(text.search(/^## Second look/m))));

const host = (url) => new URL(url).hostname.replace(/^www\./, '');

/** What keeps one study from counting; empty when nothing does. */
export function faults(ref, text) {
  const out = [];
  if (ref.url && !text.includes(host(ref.url))) {
    out.push(`does not name the owner's address ${host(ref.url)}`);
  }
  for (let n = 1; n <= POINTS; n += 1) {
    if (!new RegExp(`^## ${n}\\. `, 'm').test(text)) {
      out.push(`point ${n} is missing`);
    }
  }
  const counts = sheetCounts(text);
  if (!counts) out.push('no "Second look" section');
  else if (counts.length < (filmsOnly(text) ? 1 : 2)) {
    out.push('the second look gives no sheet counts for desktop and phone'
      + ' ("147 of 147")');
  }
  for (const [opened, made] of counts ?? []) {
    if (opened !== made) out.push(`${opened} of ${made} sheets opened`);
  }
  const open = [...openPoints(text), ...openList(text)];
  return [...out, ...open.map((w) => `still open: ${w}`)];
}

/** Every reference marked studied, with what is wrong with its mark. */
export function wrongMarks(bar, root) {
  const out = [];
  for (const ref of bar.sectors.flatMap((s) => s.references)) {
    if (!ref.studied) continue;
    const file = ref.study && path.join(root, ref.study);
    const why = !file ? ['no "study" path beside the mark']
      : !fs.existsSync(file) ? [`${ref.study} is not on file`]
        : faults(ref, fs.readFileSync(file, 'utf8'));
    if (why.length) out.push({ name: ref.name, why });
  }
  return out;
}
