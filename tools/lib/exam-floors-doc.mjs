// The floors report: one section a file, questions grouped by reason.
const wrap = (text, pad = '') => text.split(' ').reduce((lines, w) => {
  const last = lines.at(-1);
  if (last !== undefined && `${last} ${w}`.length <= 78) {
    lines[lines.length - 1] = `${last} ${w}`;
  } else lines.push(`${lines.length ? pad : ''}${w}`);
  return lines;
}, []).join('\n');

export function section({ file, main, now, gone }) {
  const by = new Map();
  for (const g of gone) by.set(g.why, [...(by.get(g.why) ?? []), g.id]);
  const rows = [...by].map(([w, ids]) => wrap(
    `- ${w}: ${ids.map((i) => i.replace(/:$/, '')).join(', ')}`, '  '));
  const head = `## ${file.replace(/^evals\/|\.md$/g, '')}: ${main} to ${now}`;
  return `${wrap(head.slice(3), '  ').replace(/^/, '## ')}\n\n`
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
