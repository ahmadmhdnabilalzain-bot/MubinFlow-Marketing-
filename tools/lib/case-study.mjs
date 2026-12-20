// Evidence rules of skills/seo-specialist/playbooks/case-study-
// evidence.md (LEDGER 4nj), as a check on a case page in the
// `case-study` template. An empty list is a pass.
const DATE = /\d{4}-\d{2}-\d{2}/;
const field = (md, name) => new RegExp(`^- ${name}:\\s*(.*)$`, 'im')
  .exec(md)?.[1].trim() ?? '';
const section = (md, name) => new RegExp(
  `^## ${name}\\s*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'im')
  .exec(md)?.[1] ?? '';
const PROMISE = /\b(guarantee[sd]?|assured|certified|approved by|will rank)\b/i;
const PERCENT_ONLY = /^\s*\d+(\.\d+)?\s*%\s*$/;

function headerProblems(md) {
  const e = [];
  const consent = field(md, 'Consent');
  if (!DATE.test(consent) || !/approved:\s*yes/i.test(consent)) {
    e.push('consent: needs a date and "figures approved: yes"');
  }
  if (!/^(yes|no)\b/i.test(field(md, 'Named'))) e.push('named: yes or no');
  const w = field(md, 'Window').match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  if (w.length !== 2) e.push('window: needs a start and an end date');
  else if (w[0] >= w[1]) e.push('window: ends before it starts');
  const r = field(md, 'Reviewed').match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  if (r.length !== 2) e.push('reviewed: needs a date and a next review');
  else if (r[1] <= r[0]) e.push('reviewed: next review is not later');
  if (!field(md, 'Sector and city')) e.push('sector and city: empty');
  return e;
}

function resultProblems(md) {
  const rows = section(md, 'Results').split('\n')
    .filter((l) => l.trim().startsWith('|') && !/^\s*\|[-\s|]+$/.test(l))
    .slice(1).map((l) => l.trim().replace(/^\||\|$/g, '').split('|')
      .map((c) => c.trim()));
  if (rows.length === 0) return ['results: no rows'];
  const e = [];
  for (const [i, c] of rows.entries()) {
    const n = `results row ${i + 1}`;
    if (c.length !== 5 || c.some((x) => x === '')) {
      e.push(`${n}: needs measure, before, after, source and range`);
    } else if (c.slice(1, 3).some((x) => PERCENT_ONLY.test(x))) {
      e.push(`${n}: a percentage with no counts`);
    } else if (!/\d/.test(c[4])) e.push(`${n}: range has no length`);
  }
  return e;
}

/** Problems of one case page in markdown. */
export function checkCaseStudy(md) {
  const e = headerProblems(md);
  e.push(...resultProblems(md));
  if (!DATE.test(section(md, 'What we did'))) {
    e.push('what we did: no dated change');
  }
  for (const s of ['What else moved', 'What we did not achieve',
    'The problem']) {
    if (section(md, s).replace(/[-\s]/g, '') === '') e.push(`${s}: empty`);
  }
  if (!DATE.test(section(md, 'Sign-off'))) e.push('sign-off: no date');
  if (PROMISE.test(md)) e.push('a promise or approval claim is made');
  return e;
}
