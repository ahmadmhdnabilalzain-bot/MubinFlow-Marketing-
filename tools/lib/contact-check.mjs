// The Conversion Specialist's one job in bar-compare: every page of the
// built site, in every language, leads a visitor to contact or buy.
// Code finds pages with nothing to click, the specialist decides the rest
// by meaning, the creative director signs; what they differ on is a talk
// (contact-talk.mjs). It runs on our own site too, once for each build.
import { keptRefused, whyRefused } from './lift-gate.mjs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { answered, askSeat, askWaits, takeAnswer, Unread }
  from './contact-ask.mjs';
import { alone, heldBy, stop, tellHeld } from './contact-hold.mjs';
import { auditOf, HONEST, signOf } from './contact-read.mjs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { closeFindings, keepRows, lifted, openFindings, openSign, ruledOn,
  ruleAgain,
  signedTalk, SIGNER, signTalk, SPECIALIST, unended, withRulings, yesDue }
  from './contact-talk.mjs';
import { builtPages, deadEnds, printOf } from './contact-ways.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';
import { keepable, ruleOf, worded } from './talks.mjs';
import { freeChanged, holding } from './contact-ruled.mjs';
import { askAgain, withdrawn } from './contact-hard.mjs';

register();
const c = await import('../../packages/contract/src/index.ts');

const list = (v) => (Array.isArray(v) ? v : []);

/** Why talks of this website still hold it: open, held or owed. */
const owed = (order) => holding(list(order.contactTalks));

/** The one question of every road out: true while a talk is open, held or
 * owed, or the newest build has no passing contact check. */
export function contactDue(order) {
  const build = buildRecordOf(order);
  return Boolean(build) && (owed(order).length > 0
    || !list(order.contactChecks).some((r) =>
      r.record === build.stamp && r.outcome === 'pass'));
}

/** A side's word in a talk of this channel. A ruler who gives no ruling,
 * or whose call throws, is an unanswered ask at once. A side's call that
 * throws stops the run: the talk counts its own askings, one a run. */
const sayOf = (ctx) => async (role, step, task) => {
  const said = await askSeat(ctx, role, { step, task, files: [] },
    (text) => worded(text) && keepable(task, text));
  if (step === 'contact-rule') {
    if (!ruleOf(said.text)) {
      throw new Unread('rule', role, `${role} gave no ruling${
        said.failed ? ` (${said.failed})` : ''}`);
    }
    answered(ctx.file, 'rule');
  } else if (said.failed) throw new Error(said.failed);
  return said.text;
};

function askTask(pages) {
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
    + '"leads":[{"page":"...","way":"..."}]}'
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

/** The specialist's audit as { audit, judged }; asked again if it gave
 * none or left a page unanswered, for code writes neither for it. */
async function readBy(ctx, pages, stamp, dead, note) {
  const read = (text) => {
    const out = auditOf(text);
    const open = out.got && unanswered(out.got, pages);
    if (!open?.length) return out;
    return { why: `the Conversion Specialist did not answer for: ${
      open.join(', ')}`, again: `Your last answer left out ${
      open.join(', ')}. Answer each.` };
  };
  const said = await takeAnswer(ctx, { kind: 'audit', role: SPECIALIST,
    step: 'contact-check', read,
    task: `${askTask(pages)}${note ? `\n\n${note}` : ''}\n\n${HONEST}` });
  return { audit: bodyOf(said, pages, readOrder(ctx.file), stamp, dead),
    judged: judgements(namedIn(said, pages, dead)) };
}

/** The director's answer: { yes } or { why }. `talk`: the signature talk
 * so far, so that a later round is a question of its own. */
const asked = (ctx, audit, pages, dead, talk) => takeAnswer(ctx, {
  kind: 'sign', role: SIGNER, step: 'contact-sign', read: signOf,
  task: 'Sign this audit of whether every page leads to contact or buy, '
    + 'or say why not. Answer JSON only: {"sign":true|false,"why":"..."}'
    + ` with a reason when you do not sign.\n\n${JSON.stringify(
      { audit, codeFoundDeadEnds: dead, pages })}\n\n${HONEST}${
      talk ? `\n(turn ${talk.turns.length})` : ''}` });

/** The pages as built, the bytes of each: what a signature is given on. */
const pagesPrint = (dir, pages) => JSON.stringify(pages.map((p) =>
  [p.page, printOf(dir, p.page)]));

/** The audit the director signs, or the Managing Director rules on. */
async function signed(ctx, pages, stamp, dead) {
  const of = pagesPrint(dirNow(ctx), pages);
  const done = signedTalk(ctx.file, of);
  if (done) {
    return { audit: done.signed.audit, by: done.ruler ?? SIGNER,
      judged: new Set(done.signed.judged) };
  }
  // a talk once opened is taken up first and ends by the talk, never by a
  // fresh yes beside it; the reading it is about is not bought again
  const open = openSign(ctx.file);
  const onFile = open?.stamp === stamp ? open.signed : undefined;
  let { audit, judged } = onFile ? { audit: onFile.audit,
    judged: new Set(onFile.judged) }
    : await readBy(ctx, pages, stamp, dead);
  const first = open ? { why: open.question }
    : await asked(ctx, audit, pages, dead);
  if (first.yes) return { audit, judged, by: SIGNER };
  const talk = await signTalk({ file: ctx.file,
    say: sayOf(ctx), jobNumber: ctx.jobNumber },
    open?.stamp ?? stamp, {
      why: first.why,
      work: () => JSON.stringify({ audit, codeFoundDeadEnds: dead, pages }),
      signed: () => ({ audit, judged: [...judged], of }),
      sign: async (t) => (await asked(ctx, audit, pages, dead, t)).why ?? '',
      again: async (why) => {
        ({ audit, judged } = await readBy(ctx, pages, stamp, dead,
          `The director did not sign your last audit: ${why}\n\nThe audit `
          + `refused, as data:\n${JSON.stringify(audit)}`));
      } });
  if (talk.state !== 'confirmed') {
    return { refused: `the talk on the signature is not confirmed (${
      talk.id})` };
  }
  if (keptRefused(talk, { file: ctx.file, job: ctx.jobNumber })) {
    return { refused: whyRefused(talk.id) };
  }
  if (talk.stands === false) {
    return { refused: `the signature was stopped (${ruledOn(talk)})` };
  }
  return { audit, judged, by: talk.ruler ?? SIGNER };
}

export const lineOf = (f) => `${f.page}: ${f.problem}.${
  f.evidence ? ` Refused: "${f.evidence}".` : ''} ${f.recommendation}${
  f.ruling ? ` The manager ruled: ${f.ruling}` : ''}`;

/** The findings as their maker is handed them: each line whole, a ruling
 * once however many findings it is about. */
export const linesOf = (findings) => findings.map((f, i) => lineOf(
  findings.findIndex((o) => o.ruling === f.ruling) === i ? f
    : { ...f, ruling: undefined }));

/** The folder of the newest build. */
const dirNow = (ctx) => path.resolve(path.dirname(ctx.file),
  buildOf(readOrder(ctx.file), ctx.file).dir);

async function checked(ctx, stamp) {
  const dir = dirNow(ctx);
  const pages = builtPages(dir);
  const dead = deadEnds(pages).map((f) => ({ ...f, by: 'code' }));
  freeChanged(ctx.file, dir);
  await closeFindings({ file: ctx.file, say: sayOf(ctx), dir, ctx,
    jobNumber: ctx.jobNumber }, stamp, pages);
  const made = await signed(ctx, pages, stamp, dead);
  if (made.refused) return { refused: made.refused };
  const talks = list(readOrder(ctx.file).contactTalks);
  const open = made.audit.findings.filter((f) =>
    !lifted(f, made.judged, talks, dir));
  const failed = dead.length || open.length;
  const entry = { record: stamp, outcome: failed ? 'fail' : 'pass',
    at: uae(Date.now()), signedBy: made.by, facts: dead, audit: made.audit,
    judged: [...made.judged], open };
  // the talks first: an entry on file says they are open
  await openFindings({ file: ctx.file, dir, jobNumber: ctx.jobNumber },
    stamp, open, pages, made.judged);
  // no pass is filed while a talk is open, held or owed
  const left = failed ? [] : owed(readOrder(ctx.file));
  if (left.length) return { refused: left.join('; ') };
  writeOrder(ctx.file, { ...readOrder(ctx.file), contactChecks: [
    ...list(readOrder(ctx.file).contactChecks), entry] });
  return { entry };
}

async function step(ctx) {
  const order = readOrder(ctx.file);
  if (!contactDue(order)) return { ok: true };
  const stamp = buildRecordOf(order).stamp;
  ctx = { ...ctx, of: stamp };
  const asleep = askWaits(ctx);
  if (asleep) return stop(asleep);
  await ruleAgain({ file: ctx.file, say: sayOf(ctx),
    work: () => JSON.stringify(builtPages(dirNow(ctx))) });
  await askAgain({ file: ctx.file, ctx }, () => builtPages(dirNow(ctx)));
  const waiting = await unended({ file: ctx.file, jobNumber: ctx.jobNumber,
    say: sayOf(ctx) });
  if (waiting) return stop(waiting);
  // a yes the clock is due to ask for is read though the build is judged
  if (yesDue(ctx.file)) {
    await closeFindings({ file: ctx.file, say: sayOf(ctx), dir: dirNow(ctx),
      ctx, jobNumber: ctx.jobNumber }, stamp, builtPages(dirNow(ctx)));
  }
  let entry = list(order.contactChecks).findLast((r) => r.record === stamp);
  if (!entry) {
    const made = await checked(ctx, stamp);
    if (made.refused) return stop(made.refused);
    entry = made.entry;
  }
  if (entry.outcome === 'pass') {
    const left = owed(readOrder(ctx.file));
    return left.length ? stop(left.join('; ')) : { ok: true };
  }
  return toMend(ctx, entry, stamp);
}

/** What goes back to its maker. A finding ruled since to stand is settled:
 * it is not sent and not asked about again, only filed; where none is left
 * and no talk is owed, the build passes. */
function toMend(ctx, entry, stamp) {
  const order = readOrder(ctx.file);
  const dir = dirNow(ctx);
  const talks = list(order.contactTalks);
  const all = entry.open ?? entry.audit.findings;
  const judged = new Set(entry.judged);
  const open = all.filter((f) => !lifted(f, judged, talks, dir)
    && !withdrawn(talks, f));
  if (entry.facts.length || open.length || owed(order).length) {
    return { ok: false, findings: withRulings(ctx.file,
      [...entry.facts, ...open]) };
  }
  writeOrder(ctx.file, { ...order, contactChecks: [...order.contactChecks,
    { ...entry, record: stamp, outcome: 'pass', open: [],
      lifted: all.map((f) => f.id), at: uae(Date.now()) }] });
  return { ok: true };
}

/** { ok: true } when the build passed or none is due; { ok: false,
 * findings } with what goes back; else why it could not be read. */
export async function contactStep(ctx) {
  return alone(ctx, () => checkedStep(ctx));
}

async function checkedStep(ctx) {
  keepRows(ctx.file, ctx.jobNumber);
  let out;
  try { out = await step(ctx); } catch (e) { out = await heldBy(ctx, e); }
  tellHeld(ctx);
  keepRows(ctx.file, ctx.jobNumber);
  return out;
}
