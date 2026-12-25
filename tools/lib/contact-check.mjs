// The Conversion Specialist's one job in bar-compare: every page of the
// built site, in every language, leads a visitor to contact or buy.
// Code finds the dead ends, the specialist reads the rest, the creative
// director signs; what they differ on is a talk (contact-talk.mjs). It
// runs on our own site too, once for each build.
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { seatModelOf } from './approval-seats.mjs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { closeFindings, letGo, openFindings, ruledOn, SIGNER, signTalk,
  SPECIALIST } from './contact-talk.mjs';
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
  model: seatModelOf(path.resolve(import.meta.dirname, '../..'), role),
  ...q }));

const jsonIn = (text) => JSON.parse(String(text)
  .slice(String(text).indexOf('{'), String(text).lastIndexOf('}') + 1));

function askTask(pages, again) {
  return 'You check one thing only: does every page below lead a visitor to '
    + 'contact the business or to buy? "ways" are the links, forms and '
    + 'buttons the page really holds. Name a fault only for a page whose '
    + 'way is missing, hidden in its words or unclear. Owner web-developer '
    + 'for structure, links, buttons and forms; copywriter for the words of '
    + 'the call. Answer JSON only: {"summary":"...","findings":[{"page":'
    + '"...","problem":"...","evidence":"...","recommendation":"...",'
    + `"owner":"web-developer|copywriter"}]}${again ? `\n\n${again}` : ''}`
    + `\n\n${JSON.stringify(pages)}`;
}

/** The specialist's own findings, as the audit's body. A page code found
 * dead is code's fact and is not said again in the specialist's name. */
function bodyOf(said, pages, order, stamp, dead) {
  const known = new Set(pages.map((p) => p.page));
  const findings = list(said.findings).filter((f) => known.has(f.page)
    && !dead.some((d) => d.page === f.page))
    .map((f, i) => ({ id: `F${i + 1}`, page: f.page, problem: f.problem,
      evidence: f.evidence, recommendation: f.recommendation,
      owner: f.owner }));
  return c.MarketingCroAuditBody.parse({
    scope: { business: String(order.client ?? 'the client').slice(0, 300),
      build: String(stamp), pages: pages.map((p) => p.page) },
    verdict: { result: findings.length ? 'fail' : 'pass',
      summary: said.summary },
    findings });
}

/** The specialist's audit; asked once more if it gave no summary, for
 * code writes none for it. null where it gave none twice. */
async function readBy(ctx, pages, stamp, dead, note) {
  let again = note;
  for (let n = 0; n < 2; n += 1) {
    const read = await metered(ctx, SPECIALIST)({ step: 'contact-check',
      task: askTask(pages, again), files: [] });
    const said = jsonIn(read.text);
    if (String(said.summary ?? '').trim()) {
      return bodyOf(said, pages, readOrder(ctx.file), stamp, dead);
    }
    again = 'Your last answer had no summary. Answer with one.';
  }
  return null;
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
  let audit = await readBy(ctx, pages, stamp, dead);
  if (!audit) return { refused: 'the Conversion Specialist gave no summary' };
  const first = await asked(ctx, audit, pages, dead);
  if (first.yes) return { audit, by: SIGNER };
  const none = { refused: 'the creative director refused to sign without '
    + 'a reason' };
  if (!first.why) return none;
  const talk = await signTalk({ file: ctx.file, say }, stamp, {
    why: first.why,
    sign: async () => {
      const got = await asked(ctx, audit, pages, dead);
      if (got.yes) return '';
      if (!got.why) throw new Error(none.refused);
      return got.why;
    },
    again: async (why) => {
      audit = await readBy(ctx, pages, stamp, dead,
        `The director did not sign your last audit: ${why}`) ?? audit;
    } });
  if (talk.state !== 'confirmed') {
    return { refused: `the talk on the signature is not confirmed (${
      talk.id})` };
  }
  if (ruledOn(talk).startsWith('stop:')) {
    return { refused: `the signature was stopped (${ruledOn(talk).slice(6)})` };
  }
  return { audit, by: talk.ruler ?? SIGNER };
}

export const lineOf = (f) => `${f.page}: ${f.problem}. ${f.recommendation}`;

async function checked(ctx, stamp) {
  const order = readOrder(ctx.file);
  const dir = path.resolve(path.dirname(ctx.file),
    buildOf(order, ctx.file).dir);
  const pages = builtPages(dir);
  const dead = deadEnds(pages).map((f) => ({ ...f, by: 'code' }));
  const say = (role, step, task) => metered(ctx, role)({ step, task,
    files: [] }).then((r) => r.text);
  await closeFindings({ file: ctx.file, say }, stamp, pages);
  const made = await signed(ctx, pages, stamp, dead);
  if (made.refused) return { refused: made.refused };
  const talks = list(readOrder(ctx.file).contactTalks);
  const open = made.audit.findings.filter((f) => !letGo(talks, f));
  const failed = dead.length || open.length;
  const entry = { record: stamp, outcome: failed ? 'fail' : 'pass',
    at: uae(Date.now()), signedBy: made.by, facts: dead, audit: made.audit,
    open };
  writeOrder(ctx.file, { ...readOrder(ctx.file), contactChecks: [
    ...list(readOrder(ctx.file).contactChecks), entry] });
  await openFindings({ file: ctx.file }, stamp, open);
  return { entry };
}

/** { ok: true } when the build passed or none is due; { ok: false,
 * findings } with what goes back; else why it could not be read. */
export async function contactStep(ctx) {
  const order = readOrder(ctx.file);
  if (!contactDue(order)) return { ok: true };
  const stamp = buildRecordOf(order).stamp;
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
  return { ok: false, findings: [...entry.facts,
    ...entry.open ?? entry.audit.findings] };
}
