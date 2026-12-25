// The Conversion Specialist's one job in bar-compare: every page of the
// built site, in every language, leads a visitor to contact or buy.
// Code finds pages with nothing to click, the specialist decides the rest
// by meaning, the creative director signs. It runs on our own site too,
// once for each build.
import { enquiryWaysOf } from './enquiry-ways.mjs';
import { wayFaults } from './main-way.mjs';
import { intakeFile } from './need-sources.mjs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { seatModelOf } from './approval-seats.mjs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { builtPages, deadEnds } from './contact-ways.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';
import { withUsage } from './usage.mjs';

register();
const c = await import('../../packages/contract/src/index.ts');

const list = (v) => (Array.isArray(v) ? v : []);
const SPECIALIST = 'cro-specialist';
const SIGNER = 'creative-director';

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
    + 'contact the business or to buy? "ways" and "other" are everything '
    + 'to click that the page holds; "ways" are the likely ones, but judge '
    + 'both by meaning. Name a fault only for a page whose way is missing, '
    + 'hidden in its words or unclear. For each page with an empty "ways" '
    + 'you must answer: a fault, or a "leads" entry naming the thing in '
    + '"other" that leads to contact or buying. Owner web-developer '
    + 'for structure, links, buttons and forms; copywriter for the words of '
    + 'the call. Answer JSON only: {"summary":"...","findings":[{"page":'
    + '"...","problem":"...","evidence":"...","recommendation":"...",'
    + '"owner":"web-developer|copywriter"}],'
    + `"leads":[{"page":"...","way":"..."}]}${again ? `\n\n${again}` : ''}`
    + `\n\n${JSON.stringify(pages)}`;
}

/** The client's action and numbers, from the signed intake. */
function actionFacts(order) {
  const { whatsapp, phone } = enquiryWaysOf(order);
  return { action: intakeFile(order)?.floor?.action?.value,
    enquiryWhatsapp: whatsapp, callPhone: phone };
}

/** Code's dead ends and the specialist's findings, as the audit's body. */
function bodyOf(said, pages, order, stamp) {
  const dead = deadEnds(pages);
  const known = new Set(pages.map((p) => p.page));
  const away = wayFaults(pages, actionFacts(order));
  const found = [...dead, ...away];
  const own = list(said.findings).filter((f) => known.has(f.page)
    && !found.some((d) => d.page === f.page));
  const findings = [...found, ...own].map((f, i) => ({ id: `F${i + 1}`,
    page: f.page, problem: f.problem, evidence: f.evidence,
    recommendation: f.recommendation, owner: f.owner }));
  return c.MarketingCroAuditBody.parse({
    scope: { business: String(order.client ?? 'the client').slice(0, 300),
      build: String(stamp), pages: pages.map((p) => p.page) },
    verdict: { result: findings.length ? 'fail' : 'pass',
      summary: said.summary },
    findings });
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

/** The audit the director signs, asked for once again if refused or if
 * the specialist gave no summary: code writes none for it. */
async function signed(ctx, pages, stamp) {
  const order = readOrder(ctx.file);
  let again;
  let why;
  for (let n = 0; n < 2; n += 1) {
    const read = await metered(ctx, SPECIALIST)({ step: 'contact-check',
      task: askTask(pages, again), files: [] });
    const said = jsonIn(read.text);
    if (!String(said.summary ?? '').trim()) {
      why = 'the Conversion Specialist gave no summary';
      again = 'Your last answer had no summary. Answer with one.';
      continue;
    }
    const open = unanswered(said, pages);
    if (open.length) {
      why = `the Conversion Specialist did not answer for: ${open.join(', ')}`;
      again = `Your last answer left out ${open.join(', ')}. Answer each.`;
      continue;
    }
    const audit = bodyOf(said, pages, order, stamp);
    const answer = jsonIn((await metered(ctx, SIGNER)({ step: 'contact-sign',
      task: 'Sign this audit of whether every page leads to contact or buy, '
        + 'or say why not. Answer JSON only: {"sign":true|false,"why":"..."}'
        + `\n\n${JSON.stringify({ audit, pages })}`, files: [] })).text);
    if (answer.sign === true) return { audit };
    const no = String(answer.why ?? 'no reason given');
    why = `the creative director did not sign the contact check: ${no}`;
    again = `The director did not sign your last audit: ${no}`;
  }
  return { refused: why };
}

export const lineOf = (f) => `${f.page}: ${f.problem}. ${f.recommendation}`;

/** One talk for each who must answer, in the talk channel's shape
 * (channel `contact-check`): the lead joins these to the shared talks. */
export function contactTalks(entry) {
  return ['web-developer', 'copywriter'].flatMap((who) => {
    const mine = list(entry.audit.findings).filter((f) => f.owner === who);
    if (mine.length === 0) return [];
    const words = mine.map(lineOf).join(' | ');
    return [{ channel: 'contact-check', opener: SPECIALIST, answerer: who,
      about: `[build ${entry.record}] ${words}`, settled: false, words }];
  });
}

async function checked(ctx, stamp) {
  const order = readOrder(ctx.file);
  const dir = path.resolve(path.dirname(ctx.file),
    buildOf(order, ctx.file).dir);
  const made = await signed(ctx, builtPages(dir), stamp);
  if (made.refused) return { refused: made.refused };
  const entry = { record: stamp, outcome: made.audit.verdict.result,
    at: uae(Date.now()), signedBy: SIGNER, audit: made.audit };
  writeOrder(ctx.file, { ...readOrder(ctx.file), contactChecks: [
    ...list(readOrder(ctx.file).contactChecks), entry] });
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
  if (entry.outcome === 'pass') return { ok: true };
  return { ok: false, findings: entry.audit.findings };
}
