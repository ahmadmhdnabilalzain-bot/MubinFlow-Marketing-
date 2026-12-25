// The floors reports: one section each, entries grouped by reason. No
// file may name a removed seat (tools/org-23.test.mjs), so such a name
// is written as a code; the page itself is in git history.
import crypto from 'node:crypto';
import { namesGone } from './gone-names.mjs';

const code = (name) => 'removed-seat-'
  + crypto.createHash('sha256').update(name).digest('hex').slice(0, 6);
export const unnamed = (text) => text.replace(/[A-Za-z]+(?:-[A-Za-z]+)*/g,
  (w) => (namesGone(w) ? code(w.toLowerCase()) : w));

export const wrap = (text, pad = '') => text.split(' ').reduce((lines, w) => {
  const last = lines.at(-1);
  if (last !== undefined && `${last} ${w}`.length <= 78) {
    lines[lines.length - 1] = `${last} ${w}`;
  } else lines.push(`${lines.length ? pad : ''}${w}`);
  return lines;
}, []).join('\n');

export function section(title, gone) {
  const by = new Map();
  for (const g of gone) {
    const why = g.why && unnamed(g.why);
    by.set(why, [...(by.get(why) ?? []), unnamed(g.id)]);
  }
  const rows = [...by].map(([w, ids]) => wrap(
    `- ${w}: ${ids.map((i) => i.replace(/:$/, '')).join(', ')}`, '  '));
  return `${wrap(`## ${unnamed(title)}`, '  ')}\n\n`
    + `${rows.join('\n') || '- every question is still asked, moved'}\n`;
}

export function parts(sections, size = 260) {
  return sections.reduce((out, s) => {
    const n = s.split('\n').length;
    if (!out.length || out.at(-1).n + n > size) out.push({ n: 0, text: [] });
    out.at(-1).text.push(s);
    out.at(-1).n += n;
    return out;
  }, []).map((p) => p.text.join('\n'));
}
