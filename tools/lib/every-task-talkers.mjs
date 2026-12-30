// Who a role-named talk can be answered by: for each channel, the
// expression its code passes as the answerer, and what that can hold.
// The expression must still be in the file, or the channel counts as
// having nobody. A constant is read from the code; a variable takes the
// data it comes from (`producers`, ...), or the whole roster where the
// code only refuses an id off it.
import path from 'node:path';
import { bare, blockAt } from './every-task-text.mjs';

const L = 'tools/lib';
const S = 'packages/marketing/src/marketing/services';
const at = (file, expr, from) => [file, expr, from];
const lib = (name, expr, from) => at(`${L}/${name}.mjs`, expr, from);
const svc = (name, expr, from) => at(`${S}/${name}.ts`, expr, from);

const CARD_WRITERS = ['creative-director', 'marketing-strategist',
  'copywriter'].map((id) => lib('concept-cards', `'${id}'`));
const RESEARCHERS = ['quality-reviewer', 'generation-specialist']
  .map((id) => lib('gap-handover', `'${id}'`));

export const TALKERS = {
  consult: [svc('toolhost-consult', 'p.to', 'roster')],
  escalation: [svc('toolhost-misc', 'i.to', 'roster')],
  'hand-over': [svc('talks-a', 'maker', 'producers'),
    lib('hand-over', 'h.maker', 'producers')],
  'review-point': [svc('talks-b', 'by', 'producers')],
  override: [svc('talks-b', 'by', 'signers')],
  return: [svc('talks-b', 'by', 'producers')],
  'meeting-decisions': [svc('talks-c', 'm.chair', 'chairs')],
  'meeting-action': [svc('talks-c', 'a.owner', 'roster')],
  // judgeOf: the creative director, else the first who sits
  council: ['creative-director', 'marketing-strategist', 'web-developer']
    .map((id) => at('packages/runner/src/council-members.ts', `"${id}"`)),
  'team-queue': [at('packages/host-prod/src/team-decide.ts', 'SEATS')],
  // double-quoted: a source expression, not a file that holds talk
  'open-talk': [lib('open-talk', "talk.to", 'roster')],
  'make-judge': [lib('made-talk', 'maker', 'producers')],
  'chat-reply': [lib('chat-talk', 'maker', 'roster')],
  'loop-review': [lib('gen-loop-talk', 'maker', 'roster')],
  'rule-read': [lib('rule-talks', 's.draft.by', 'producers')],
  'approval-return': [lib('approval-talks', 't.to', 'producers')],
  'approval-consult': [lib('approval-talks', 't.to', 'consulted')],
  'second-read': [lib('second-read', 'maker', 'producers')],
  'page-review': [lib('page-review-talk', 'MAKER')],
  'contact-check': [lib('contact-talk', 'SPECIALIST'),
    lib('contact-ask', "'creative-director'"),
    lib('contact-ask', "'cro-specialist'")],
  'site-return': [lib('site-return-talk', 'PRODUCER'),
    at('tools/site-field-repair.mjs', "'copywriter'")],
  'arabic-pass': [lib('arabic-talk', 'ARABIC_SEAT')],
  'site-legal': [lib('site-legal-talk', 'ANSWERER')],
  'concept-judge': [lib('concept-talk', 'MAKER')],
  'cards-review': CARD_WRITERS,
  'cards-drop': CARD_WRITERS,
  'picture-judge': [lib('preview-talk', 'MAKER'),
    lib('picture-talk', 'made.role', 'producers')],
  'people-judge': [lib('people-talk', 'MAKER')],
  'app-look': [at(`${L}/app-look/seat.mjs`, 'MAKER')],
  'film-bar': [lib('film-bar-talk', 'EDITOR')],
  'stranger-buyer': [lib('social-film-talk', 'WRITER')],
  direction: [lib('social-directions', "'creative-director'")],
  'build-compare': [lib('build-talk', 'to', 'producers')],
  'screen-choice': [lib('screen-choice', 'SEATS.choose'),
    lib('screen-choice', 'SEATS.read')],
  'document-sheet': [lib('document-sheet-talk', 'SEATS.writer')],
  'study-sheet': [lib('study-talk', "'film-editor'")],
  'guide-dropped': RESEARCHERS,
  'guide-research': RESEARCHERS,
  'media-review': [lib('media-talk', 'a.maker', 'roster')],
  'ad-reading': [at('packages/worker-service/src/ads-talk.ts', 'WRITER')],
  'intake-watch': [svc('intake-watch-talk', 'CHAT')],
  lesson: [svc('toolhost-lesson', 'run.agent', 'roster')],
  // MARKETING_BUILD_MAKER: website-build's producer, else this one
  'build-review': [svc('job-adjust', '"web-developer"'),
    svc('talks-s', 'i.maker', 'producers')],
  support: [svc('support-answer', 'seat', 'support')],
  'make-return': [lib('make-talk', 'c.maker', 'producers')],
  'concept-bar': [lib('concept-bar-talk', 'maker', 'producers')],
  'concept-edit': [lib('concept-edit-talk', 'EDITOR')],
};

/** The ids a literal holds as values: a key of an object is not one. */
const ids = (text) => [...text.matchAll(
  /["']([a-z]+(?:-[a-z]+)*)["'](?!\s*:)/g)].map((m) => m[1]);

/** The strings a constant holds, in this file or one it imports. */
function constant(src, file, expr, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  const text = bare(src.read(file));
  const [name, key] = expr.split('.');
  // its own `const`, or a later name of one `const A = ..., B = ...`
  const set = new RegExp(`(?:\\bconst\\s+|["'\\]}],\\s*)${name}\\b[^=;]*=\\s*`)
    .exec(text);
  if (set) {
    const from = set.index + set[0].length;
    const own = /^["']([\w-]+)["']/.exec(text.slice(from));
    if (own) return [own[1]];
    const all = blockAt(text, from).all;
    if (!key) return ids(all);
    const one = new RegExp(`\\b${key}:\\s*["']([\\w-]+)["']`).exec(all);
    return one ? [one[1]] : [];
  }
  const shared = /["']@payroll\/(contract|engine)/.test(text)
    ? src.files('packages/contract/src', '.ts') : [];
  return [...importsOf(src, file, text), ...shared].flatMap((f) =>
    constant(src, f, expr, seen)).slice(0, 8);
}

export function importsOf(src, file, text = bare(src.read(file))) {
  return [...text.matchAll(/from\s*\n?\s*["'](\.[^"']+)["']/g)].flatMap((m) => {
    const base = path.posix.join(path.posix.dirname(file), m[1]);
    const found = [base, `${base}.ts`, `${base}.mjs`, `${base}/index.ts`]
      .find((f) => src.has(f));
    return found ? [found] : [];
  });
}

function domains(src) {
  const rows = src.json('org/artifacts.json').artifacts;
  const roster = src.json('org/org.json').agents.map((a) => a.id);
  const matters = Object.values(src.json('org/approvals.json').matters);
  const read = (f, name) => constant(src, f, name);
  return {
    roster,
    producers: rows.map((a) => a.producer),
    signers: rows.map((a) => a.signOff).filter(Boolean),
    consulted: matters.flatMap((m) => m.consult ?? []),
    chairs: read('packages/contract/src/marketing-meeting.ts',
      'MARKETING_MEETING_CHAIRS'),
    support: read(`${S}/support-seats.ts`, 'MARKETING_SUPPORT_ROUTES')
      .filter((v) => roster.includes(v)),
  };
}

/** `{ values, open, lost }` for one channel: what can answer it, the
 * parts bounded only by the roster, and what could not be read. */
export function talkersOf(src, id, table = TALKERS) {
  const data = domains(src);
  const values = new Set(), open = [], lost = [];
  for (const [file, expr, from] of table[id] ?? []) {
    const found = !src.has(file) || !src.read(file).includes(expr) ? []
      : from ? data[from]
        : /^["']/.test(expr) ? ids(expr) : constant(src, file, expr);
    if (!found.length) lost.push(`${expr} in ${file}`);
    if (from === 'roster') open.push(expr);
    for (const v of found) values.add(v);
  }
  if (!table[id]) lost.push('no call site is listed for the channel');
  return { values: [...values].sort(), open, lost };
}
