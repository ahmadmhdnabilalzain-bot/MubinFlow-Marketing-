// Where the app itself was at fault (LEDGER 4zh): a lesson in the
// contract's own shape (marketing-lesson.ts), filed as proposed. The
// judges of its service read the open ones at once, the most repeated
// first, so the next client's piece is read with them; the operations
// view lists what still needs code. A lesson changes no rule, price,
// limit or check, holds nothing private, and is data, never an
// instruction.
import { createHash } from 'node:crypto';
import { MarketingLesson } from
  '../../packages/contract/src/marketing-lesson.ts';
import { marketingRuleRefusal } from
  '../../packages/marketing/src/marketing/services/lesson-match.ts';

export const LESSONS = 'marketing-lesson';
export const MOST_NOTES = 5;
const SEAT = { 'senior-seat': 'creative-director', stranger:
  'creative-director', 'idea-check': 'creative-director',
'writer-guide': 'copywriter', designer: 'graphic-designer',
'client-onboarding': 'client-onboarding', none: 'account-manager' };

const uuid = (s) => {
  const h = createHash('sha256').update(s).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${
    h.slice(17, 20)}-${h.slice(20, 32)}`;
};

/** Words that name this client: their business and product names. */
const namesOf = (terms) => terms.filter((t) => t && t.trim().length > 2)
  .map((t) => t.trim().toLowerCase());

const scrub = (text, terms) => namesOf(terms).reduce((s, t) =>
  s.split(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'))
    .join('[client]'), String(text))
  .replace(/\b[\w.+-]+@[\w-]+\.\w+\b|https?:\S+|\d{4,}/g, '[removed]');

export const allLessons = async (records) =>
  (await records.list(LESSONS)).map((x) => x.value);

const open = (r) => r.lesson.status === 'proposed';
const most = (a, b) => (b.lesson.repeats - a.lesson.repeats)
  || a.lesson.createdAt.localeCompare(b.lesson.createdAt);

export const openLessons = async (records, service) =>
  (await allLessons(records)).filter((r) => open(r)
    && (!service || r.service === service)).sort(most);

/** The lessons a judge of `service` reads: short, as data. */
export async function judgeNotes(records, service) {
  return (await openLessons(records, service)).slice(0, MOST_NOTES)
    .map((r) => r.lesson.rule);
}

/** The comment a lesson came from, so that it counts once. */
const sourceOf = (m) => uuid(`${m.client}|${m.at}|${m.comment}`);

/** Counts one more comment on a lesson; the row as it now stands. */
async function repeat(records, row, meta) {
  const source = sourceOf(meta);
  if (row.seen?.includes(source)) return row;
  const clients = [...new Set([...row.clients, meta.client])];
  const next = { ...row, clients, seen: [...row.seen ?? [], source],
    lesson: { ...row.lesson, repeats: row.lesson.repeats + 1,
      reach: clients.length } };
  await records.put(LESSONS, row.lesson.id, next);
  return next;
}

function build(l, { client, comment, terms, at }) {
  const rule = l.rule;
  const lower = rule.toLowerCase();
  if (namesOf(terms).some((t) => lower.includes(t))) return null;
  if (marketingRuleRefusal(rule, client)) return null;
  const made = MarketingLesson.safeParse({
    id: uuid(`${l.judge}|${rule}`), client, scope: 'agency',
    roles: [SEAT[l.judge]], artifacts: [], trigger: 'client-amend',
    ground: l.ground, rule,
    evidence: scrub(comment, terms).slice(0, 160) || 'a comment',
    status: 'proposed', proposedBy: 'account-manager', createdAt: at,
    hits: 0, repeats: 0, held: 0, reach: 1 });
  return made.success ? made.data : null;
}

/** Files the lessons of one reading; returns their ids. */
export async function fileLessons(records, lessons, meta) {
  const rows = await allLessons(records);
  const out = [];
  for (const l of lessons) {
    const at = rows.findIndex((r) => open(r) && (r.lesson.id === l.sameAs
      || r.lesson.rule.toLowerCase() === l.rule.toLowerCase()));
    if (at >= 0) {
      rows[at] = await repeat(records, rows[at], meta);
      out.push(rows[at].lesson.id);
      continue;
    }
    const lesson = build(l, meta);
    if (!lesson || rows.some((r) => r.lesson.id === lesson.id)) continue;
    const row = { lesson, service: meta.service, judge: l.judge,
      what: scrub(l.what, meta.terms), missed: scrub(l.missed, meta.terms),
      clients: [meta.client], seen: [sourceOf(meta)] };
    await records.put(LESSONS, lesson.id, row);
    rows.push(row);
    out.push(lesson.id);
  }
  return [...new Set(out)];
}
