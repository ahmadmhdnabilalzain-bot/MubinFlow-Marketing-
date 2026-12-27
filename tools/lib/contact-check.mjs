// The Conversion Specialist's one job in bar-compare: every page of the
// built site, in every language, leads a visitor to contact or buy.
// Code finds pages with nothing to click, the specialist decides the rest
// by meaning, the creative director signs; what they differ on is a talk
// (contact-talk.mjs). It runs on our own site too, once for each build.
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { modelOfSeat } from './talk-say.mjs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { closeFindings, letGo, openFindings, openSign, ruledOn, SIGNER,
  signTalk, SPECIALIST, unended, withRulings } from './contact-talk.mjs';
import { builtPages, deadEnds } from './contact-ways.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';
import { talkProblems } from './talks.mjs';
import { withUsage } from './usage.mjs';

register();
const c = await import('../../packages/contract/src/index.ts');

const list = (v) => (Array.isArray(v) ? v : []);

/** True while the newest build has no passing contact check. */
export function contactDue(order) {
  const build = buildRecordOf(order);
  return Boolean(build) && !list(order.contactChecks).some((r) =>
    r.record === build.stamp && r.outcome === 'pass');
}

const metered = ({ file, jobNumber, deps }, role) => (q) => withUsage({
  job: jobNumber, step: 'contact-check', role, service: 'website',
  root: deps.jobsRoot, spend: readOrder(file).spend }, () => deps.ask({
  model: modelOfSeat(role,
    path.resolve(import.meta.dirname, '../../org/runtime.json')),
  ...q }));

const jsonIn = (text) => JSON.parse(String(text)
  .slice(String(text).indexOf('{'), String(text).lastIndexOf('}') + 1));

function askTask(pages, again) {
  return 'You check one thing only: does every page below lead a visitor to '
    + 'contact the business or to buy? "ways" and "other" are everything '
    + 'to click that the page holds; "ways" are the likely ones, but judge '
    + 'both by meaning. Name a fault only for a page whose way is missing, '
    + 'hidden in its words or unclear. For each page with an empty "ways" '
    + 'you must answer: a fault, or a "leads" entry naming the thing in '
    + '"other" that leads to contact or buying. Owner web-developer '
    + 'for structure, links, buttons and forms; copywriter for the words of '
    + 'the call. "kind" is "fact" for a way that is missing or dead, or a '
    + 'button that does not lead to the business\'s own action; "judgement" '
    + 'for all else. Answer JSON only: {"summary":"...","findings":[{"page":'
    + '"...","problem":"...","evidence":"...","recommendation":"...",'
    + '"owner":"web-developer|copywriter","kind":"fact|judgement"}],'
    + `"leads":[{"page":"...","way":"..."}]}${again ? `\n\n${again}` : ''}`
    + `\n\n${JSON.stringify(pages)}`;
}

/** The pages with no likely way that the specialist left unanswered. */
function unanswered(said, pages) {
  const answered = new Set([...list(said.findings).map((f) => f.page),
    ...list(said.leads).filter((l) => String(l.way ?? '').trim())
      .map((l) => l.page)]);
  const dead = new Set(deadEnds(pages).map((d) => d.page));
  return pages.filter((p) => p.ways.length === 0 && !dead.has(p.page)
    && !answered.has(p.page)).map((p) => p.page);
}

/** The specialist's findings on the pages read, but none on a page code
 * found dead: that is code's fact, not said again in their name. */
function namedIn(said, pages, dead) {
  const known = new Set(pages.map((p) => p.page));
  return list(said.findings).filter((f) => known.has(f.page)
    && !dead.some((d) => d.page === f.page));
}

/** The ids of the findings a ruling may lift: what the specialist did not
 * call a judgement is a fact. */
const judgements = (named) => new Set(named.flatMap((f, i) => (f.kind
  === 'judgement' ? [`F${i + 1}`] : [])));

/** The specialist's own findings, as the audit's body. */
function bodyOf(said, pages, order, stamp, dead) {
  const findings = namedIn(said, pages, dead)
    .map((f, i) => ({ id: `F${i + 1}`, page: f.page, problem: f.problem,
      evidence: f.evidence, recommendation: f.recommendation,
      owner: f.owner }));
  return c.MarketingCroAuditBody.parse({
    scope: { business: String(order.client ?? 'the client'),
      build: String(stamp), pages: pages.map((p) => p.page) },
    verdict: { result: findings.length ? 'fail' : 'pass',
      summary: said.summary },
    findings });
}

/** The specialist's audit as { audit }; asked once more if it gave no
 * summary or left a page unanswered, for code writes neither for it. */
async function readBy(ctx, pages, stamp, dead, note) {
  let again = note;
  let refused;
  for (let n = 0; n < 2; n += 1) {
    const read = await metered(ctx, SPECIALIST)({ step: 'contact-check',
      task: askTask(pages, again), files: [] });
    const said = jsonIn(read.text);
    const open = unanswered(said, pages);
    if (!String(said.summary ?? '').trim()) {
      refused = 'the Conversion Specialist gave no summary';
      again = 'Your last answer had no summary. Answer with one.';
    } else if (open.length) {
      refused = `the Conversion Specialist did not answer for: ${
        open.join(', ')}`;
      again = `Your last answer left out ${open.join(', ')}. Answer each.`;
    } else {
      return { audit: bodyOf(said, pages, readOrder(ctx.file), stamp, dead),
        judged: judgements(namedIn(said, pages, dead)) };
    }
  }
  return { refused };
}

/** The director's answer: { yes } or { why }. A refusal without words is
 * asked again, then it is no answer at all. */
async function asked(ctx, audit, pages, dead) {
  for (let n = 0; n < 2; n += 1) {
    const answer = jsonIn((await metered(ctx, SIGNER)({
      step: 'contact-sign', files: [],
      task: 'Sign this audit of whether every page leads to contact or buy, '
        + 'or say why not. Answer JSON only: {"sign":true|false,"why":"..."}'
        + ` with a reason when you do not sign.\n\n${JSON.stringify(
          { audit, codeFoundDeadEnds: dead, pages })}` })).text);
    if (answer.sign === true) return { yes: true };
    if (String(answer.why ?? '').trim()) return { why: String(answer.why) };
  }
  return {};
}

/** The audit the director signs, or the Managing Director rules on. */
async function signed(ctx, pages, stamp, dead) {
  const say = (role, step, task) => metered(ctx, role)({ step, task,
    files: [] }).then((r) => r.text);
  const read = await readBy(ctx, pages, stamp, dead);
  if (read.refused) return read;
  let { audit, judged } = read;
  const first = await asked(ctx, audit, pages, dead);
  // a talk once opened ends by the talk, never by a fresh yes beside it
  const open = openSign(ctx.file);
  if (first.yes && !open) return { audit, judged, by: SIGNER };
  const none = { refused: 'the creative director refused to sign without '
    + 'a reason' };
  if (!first.why && !open) return none;
  const talk = await signTalk({ file: ctx.file, say,
    jobNumber: ctx.jobNumber }, open?.stamp ?? stamp, {
    why: first.why ?? open.question,
    work: () => JSON.stringify({ audit, codeFoundDeadEnds: dead, pages }),
    sign: async () => {
      const got = await asked(ctx, audit, pages, dead);
      if (got.yes) return '';
      if (!got.why) throw new Error(none.refused);
      return got.why;
    },
    again: async (why) => {
      const next = await readBy(ctx, pages, stamp, dead,
        `The director did not sign your last audit: ${why}`);
      if (next.audit) ({ audit, judged } = next);
    } });
  if (talk.state !== 'confirmed') {
    return { refused: `the talk on the signature is not confirmed (${
      talk.id})` };
  }
  if (talk.stands === false) {
    return { refused: `the signature was stopped (${ruledOn(talk)})` };
  }
  return { audit, judged, by: talk.ruler ?? SIGNER };
}

export const lineOf = (f) => `${f.page}: ${f.problem}.${
  f.evidence ? ` Refused: "${f.evidence}".` : ''} ${f.recommendation}${
  f.ruling ? ` The manager ruled: ${f.ruling}` : ''}`;

async function checked(ctx, stamp) {
  const order = readOrder(ctx.file);
  const dir = path.resolve(path.dirname(ctx.file),
    buildOf(order, ctx.file).dir);
  const pages = builtPages(dir);
  const dead = deadEnds(pages).map((f) => ({ ...f, by: 'code' }));
  const say = (role, step, task) => metered(ctx, role)({ step, task,
    files: [] }).then((r) => r.text);
  await closeFindings({ file: ctx.file, say, dir,
    jobNumber: ctx.jobNumber }, stamp, pages);
  const made = await signed(ctx, pages, stamp, dead);
  if (made.refused) return { refused: made.refused };
  const talks = list(readOrder(ctx.file).contactTalks);
  const open = made.audit.findings.filter((f) => !(made.judged.has(f.id)
    && letGo(talks, f)));
  const failed = dead.length || open.length;
  const entry = { record: stamp, outcome: failed ? 'fail' : 'pass',
    at: uae(Date.now()), signedBy: made.by, facts: dead, audit: made.audit,
    open };
  writeOrder(ctx.file, { ...readOrder(ctx.file), contactChecks: [
    ...list(readOrder(ctx.file).contactChecks), entry] });
  await openFindings({ file: ctx.file }, stamp, open, pages);
  return { entry };
}

/** { ok: true } when the build passed or none is due; { ok: false,
 * findings } with what goes back; else why it could not be read. */
export async function contactStep(ctx) {
  const order = readOrder(ctx.file);
  if (!contactDue(order)) return { ok: true };
  const stamp = buildRecordOf(order).stamp;
  const waiting = await unended({ file: ctx.file, jobNumber: ctx.jobNumber,
    say: (role, step, task) => metered(ctx, role)({ step, task, files: [] })
      .then((r) => r.text) });
  if (waiting) {
    return { ok: false, code: 'failed', told: true, message: waiting };
  }
  let entry = list(order.contactChecks).findLast((r) => r.record === stamp);
  if (!entry) {
    const made = await checked(ctx, stamp);
    if (made.refused) {
      return { ok: false, code: 'failed', told: true, message: made.refused };
    }
    entry = made.entry;
  }
  if (entry.outcome === 'pass') {
    const held = talkProblems(list(readOrder(ctx.file).contactTalks));
    return held.length ? { ok: false, code: 'failed', told: true,
      message: held.join('; ') } : { ok: true };
  }
  return { ok: false, findings: withRulings(ctx.file, [...entry.facts,
    ...entry.open ?? entry.audit.findings]) };
}
