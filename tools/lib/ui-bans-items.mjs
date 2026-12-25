// The banned items as data (4sd-4sh): the 200 of ui-bans-3.md and the
// bullets of ui-bans-2.md B, C and E. Text comes from the standards, so
// the module and the documents cannot drift. Each item: id, text,
// enforced "code" | "judge", the gates that carry it, the judge kind.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
export const STD3 = 'docs/standards/ui-bans-3.md';
export const STD2 = 'docs/standards/ui-bans-2.md';
// Standards written by other units; added by reference once they exist.
export const REFERENCED = [['logo', 'docs/standards/logo-bans.md'],
  ['card', 'docs/standards/card-bans.md'],
  ['seo', 'docs/standards/seo-geo-bans.md']];

const GROUPS = ['layout', 'type', 'colour', 'artwork', 'icons', 'motion',
  'flows', 'copy', 'engineering', 'brand'];
const PICTURE = new Set([63, 64, 65, 68, 70, 73, 74, 75, 79, 80, 54, 58]);
const FLOW = new Set([121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 135,
  137, 138, 139, 140]);

// item number -> the gates that carry it (filled by ui-bans.mjs).
export function itemsOf(std3Text, gateMap) {
  const out = [];
  let cur = null;
  for (const line of std3Text.split('\n')) {
    const m = /^(\d{1,3})\.\s+(.*)$/.exec(line);
    if (m && +m[1] >= 1 && +m[1] <= 200
        && (!cur || +m[1] === cur.n + 1)) {
      cur = { n: +m[1], text: m[2] };
      out.push(cur);
    } else if (cur && /^\s{2,}\S/.test(line)) cur.text += ' ' + line.trim();
    else if (!line.trim() || /^#/.test(line)) cur = null;
  }
  return out.map((it) => {
    const gates = gateMap.get(it.n) ?? [];
    // an item the owner withdrew (5bb) holds nobody: no gate, no judge
    const gone = /^Withdrawn/.test(it.text);
    const judge = PICTURE.has(it.n) ? 'picture'
      : (it.n >= 141 && it.n <= 160 ? 'copy' : (FLOW.has(it.n)
        ? 'flow' : 'visual'));
    return { id: `b3-${String(it.n).padStart(3, '0')}`, n: it.n,
      group: GROUPS[Math.floor((it.n - 1) / 20)], text: it.text,
      enforced: gone ? 'withdrawn' : gates.length ? 'code' : 'judge',
      gates, judge };
  });
}

// The bullets under ui-bans-2 sections B, C and E.
export function itemsTwo(std2Text, rules) {
  const out = [];
  let sec = '';
  let sub = '';
  let cur = null;
  const flush = () => { cur = null; };
  for (const line of std2Text.split('\n')) {
    const h = /^## ([A-E])\./.exec(line);
    if (h) { sec = h[1]; sub = ''; flush(); continue; }
    if (!'BCE'.includes(sec)) continue;
    const b = /^- (.*)$/.exec(line);
    if (b) {
      cur = { sec, sub, text: b[1] };
      out.push(cur);
    } else if (cur && /^\s{2,}\S/.test(line)) cur.text += ' ' + line.trim();
    else if (line.trim() && !/^#/.test(line)) { sub = line.trim(); flush(); }
    else flush();
  }
  return out.map((it, i) => {
    const gates = rules.filter(([re]) => re.test(it.text)).map((r) => r[1]);
    const kind = it.sub.startsWith('Pictures') || it.sub === 'Imagery'
      ? 'picture' : (/^Words/.test(it.sub) ? 'copy' : 'visual');
    return { id: `b2-${it.sec}-${String(i + 1).padStart(2, '0')}`,
      text: it.text, group: `part2-${it.sec}`, enforced: gates.length
        ? 'code' : 'judge', gates, judge: kind };
  });
}

// Numbered lines of a referenced standard (logo, card, SEO and GEO).
export function referencedItems() {
  const out = [];
  for (const [tag, file] of REFERENCED) {
    if (!fs.existsSync(path.join(ROOT, file))) continue;
    let part = 1;
    let last = 0;
    for (const l of read(file).split('\n')) {
      if (/^## Part 2/.test(l)) break;
      const m = /^(\d{1,3})\.\s+(.*)$/.exec(l);
      // a group heading ends with its range, "(1-25)": not an item
      if (!m || /\(\d+[\u2013-]\d+\)\s*$/.test(m[2])) continue;
      // a list that starts again at 1 is a second part: tag2, tag3
      if (+m[1] <= last) part++;
      last = +m[1];
      const t = part > 1 ? `${tag}${part}` : tag;
      out.push({ id: `${t}-${String(m[1]).padStart(3, '0')}`,
        text: m[2], group: t, gates: [],
        enforced: /^Withdrawn/.test(m[2]) ? 'withdrawn' : 'judge',
        judge: tag === 'seo' ? 'copy' : 'visual', source: file });
    }
  }
  return out;
}

export const readStd3 = () => read(STD3);
export const readStd2 = () => read(STD2);
