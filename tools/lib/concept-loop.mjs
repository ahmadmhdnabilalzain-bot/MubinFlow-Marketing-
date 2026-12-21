// The concept loop (LEDGER 4kz, 4ll). Written, reviewed, fixed or
// replaced until five are approved. A stored round may hold fewer than
// five approved (E); a whole set (made for sign-off, or signed off)
// has eight written and exactly five approved. Each approved concept is
// a whole page design, true to the fixed facts and the suite, and the
// five differ. Build rules are not checked here: they belong to the
// review of the chosen design and its pictures (conceptPictureProblems).
import { breadthProblems, wholeDesignProblems } from './concept-breadth.mjs';
import { brandProblems, factProblems, suiteProblems }
  from './concept-facts.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const WRITTEN_MIN = 8;
const COUNT = 5;

function approvedProblems(c, comments, job, kept, suite) {
  const at = `concept ${c.id}`;
  const out = [];
  if (c.fit !== 'fit') out.push(`${at}: approved but not fit`);
  for (const m of comments.filter((x) => x.concept === c.id)) {
    if (m.status === 'open') out.push(`${at}: a comment is unanswered`);
    else if (!m.answer) out.push(`${at}: a comment has no answer`);
  }
  out.push(...wholeDesignProblems(c), ...factProblems(c),
    ...brandProblems(c, kept));
  // Our own site shows MubinFlow's suite as the site has it; another
  // business shows more than one of its own products (the schema).
  if (job === 'agency-only') out.push(...suiteProblems(c, suite));
  else if (list(c.suite?.live).length + list(c.suite?.next).length < 2) {
    out.push(`${at}: it covers a single product; the suite is shown`);
  }
  return out;
}

/** Why the concepts of a document do not hold; [] when they do.
 * `whole`: the set is complete (awaiting the go, or signed off). */
export function conceptLoopProblems(body, { whole = true, job, brand,
  suite, counts = { written: WRITTEN_MIN, approved: COUNT } } = {}) {
  const all = list(body?.landingConcepts);
  const comments = list(body?.conceptComments);
  const approved = all.filter((c) => c.status === 'approved');
  const out = [];
  if (whole && all.length < counts.written) {
    out.push(`concepts: ${all.length} written, at least ${counts.written}`);
  }
  if (whole && approved.length !== counts.approved) {
    out.push(`concepts: ${approved.length} approved, ${counts.approved} `
      + 'needed');
  }
  for (const c of approved) {
    out.push(...approvedProblems(c, comments, job, brand, suite));
  }
  out.push(...breadthProblems(approved));
  // one concept (the card path) cannot carry several statements
  return whole && counts.approved > 1 ? out
    : out.filter((p) => !/strategy statements/.test(p));
}
