// The rules of `visual-flow.mjs make` and `signoff` (LEDGER 4lc, 4jz,
// 4lm): which artifact a file order can have made by its agents, what
// must hold before the agent runs, and what the client's sign-off is.
// Pure: each rule returns coded reasons for a refusal, [] when it
// stands. Nothing here runs a model and nothing here writes.
import { against } from './talk-ruling.mjs';
import { ownerJudges } from './judge-by.mjs';
import fs from 'node:fs';
import { filedFile, unreadOf } from './needed-file.mjs';
import { paperPath } from './paper.mjs';
import { parseJson } from './own-record.mjs';
import { holdProblems } from './order-holds.mjs';
import { businessReadProblems } from './business-read.mjs';
import { staleReadProblems } from './read-brief.mjs';
import { startProblems } from './step-loop.mjs';
import { sectorReadyProblems } from './reference-index.mjs';
import { internalOf, split } from './client-lines.mjs';
import { SITE_APPROVED } from './site-approval.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The business read is not an artifact of the lifecycle (it is the
 * rule of 4jz): its writer is the strategist, whose statements the
 * council reads, and the account manager, who holds the read for every
 * agent, signs it. */
export const READ = 'business-read';
export const READ_WRITER = 'marketing-strategist';
export const READ_SIGNER = 'account-manager';

/** The artifacts this command makes, in the order a job needs them. */
export const MAKEABLE = [READ, 'client-brief', 'assessment-website',
  'website-concept', 'concept-preview', 'website-brief',
  'measurement-plan', 'arabic-brand-sheet', 'website-copy'];

/** The statements of a read the council works from (at least five). */
export const READ_STATEMENTS = 5;

/** Why the artifact cannot be made by this command; [] when it can.
 * `row`: its lifecycle row, or undefined when the lifecycle has none. */
export function artifactProblems(artifact, row) {
  if (artifact === READ) return [];
  if (!row) {
    return [`make-unknown: ${artifact} is not an artifact of the `
      + 'lifecycle; nothing is made'];
  }
  if (!MAKEABLE.includes(artifact)) {
    return [`make-unsupported: ${artifact} is not made by this command `
      + `(it makes ${MAKEABLE.join(', ')}); it is not made at all `
      + 'outside the coded flow'];
  }
  return [];
}

/** Why a business read cannot be made again (am-7's remake): it may be
 * while nothing downstream has used it, that is no council record on
 * the order and the client brief not signed off by the client. The old
 * read is then kept in the order's superseded folder. */
export function readExistsProblems(order) {
  if (!order.businessRead?.file) return [];
  // an amendment the read has not seen (4py): the owner or client
  // changed the vision, so the read is written again to carry it
  if (list(order.amendments).length > (order.businessRead.amendmentsSeen
    ?? 0)) return [];
  const council = list(order.records).some((r) =>
    r.artifact === 'council-record') || list(order.signed)
    .includes('council-record');
  const brief = list(order.signed).includes('client-brief');
  if (!council && !brief) return [];
  const why = [council ? 'the council has run on it' : '',
    brief ? 'the client signed the brief built on it' : '']
    .filter(Boolean).join(' and ');
  return ['make-read-exists: the order already has a business read '
    + `(${order.businessRead.file}) and ${why}; it is made again only `
    + 'while nothing downstream has used it (no council record, the '
    + 'client brief not signed off by the client)'];
}

/** Why a concept preview cannot start: it is made from the filed
 * website-concept document (LEDGER 4qe). */
export function previewStartProblems(order, artifact) {
  if (artifact !== 'concept-preview') return [];
  if (!list(order.records).some((r) => r.artifact === 'website-concept')) {
    return ['make-needs: concept-preview needs the filed website-concept'];
  }
  // LEDGER 4xu: written concepts first; no picture until the owner picks
  return ownerJudges(order) && list(order.ownerPick?.ids).length === 0
    ? ['make-needs: the owner has not picked which concepts to make '
      + '(4xu): no picture until owner-pick records the pick'] : [];
}

/** The version an artifact was filed at on the order, or 0 when it
 * was not filed: an unsigned one is made again after it (am-4's remake);
 * a signed one is not (`awaiting` holds the version, else version 1). */
export function filedVersion(order, artifact) {
  // a signed brief made again starts after the version that was signed
  if (artifact === 'client-brief' && briefAmended(order)) {
    return briefEnvelope(order).version ?? 1;
  }
  const wait = list(order.awaiting).find((a) => a.artifact === artifact);
  // returned by the client: that version is still its maker's to revise,
  // with the note; it is not passed over for a new one
  const back = list(order.docChanges).findLast((c) => c.artifact
    === artifact);
  if (!wait && back && !list(order.signed).includes(artifact)) {
    return back.version - 1;
  }
  const have = list(order.records).some((r) => r.artifact === artifact);
  return wait ? wait.version ?? 1 : have ? 1 : 0;
}

/** The envelope of the filed client brief ({} where none is filed). One
 * that cannot be read throws: it never reads as "not amended". */
function briefEnvelope(order) {
  const f = filedFile(order, 'client-brief');
  if (!f) return {};
  const why = unreadOf('client brief', f, order);
  if (why) throw Object.assign(new Error(why), { unprepared: true });
  return f.endsWith('.json')
    ? parseJson(fs.readFileSync(paperPath(order, f), 'utf8'))
      .envelope ?? {} : {};
}

/** True when an amendment is dated after the filed client brief. */
export function briefAmended(order) {
  const date = briefEnvelope(order).date ?? '';
  return date !== '' && list(order.amendments).some((a) =>
    String(a.date ?? '') > date);
}

/** Why an artifact already made for the order is not made again: only
 * one signed off (by the client too) stays; an unsigned one is remade,
 * the old document and records kept in the order's superseded folder. */
export function existsProblems(order, artifact) {
  // a signed brief older than an amendment is made again (a new
  // version, signed by the client again): LEDGER 4py, 4te
  if (artifact === 'client-brief' && briefAmended(order)) return [];
  // a preview is made again while its concept is not yet signed
  if (artifact === 'concept-preview' && !list(order.signed)
    .includes('website-concept')) return [];
  if (against(order.talks, `${artifact}@${
    filedVersion(order, artifact)}`).length) return [];
  return list(order.signed).includes(artifact)
    ? [`make-exists: ${artifact} is already made and signed off for this `
      + 'order; a signed document is not made again'] : [];
}

/** The names of the client's profile (en and ar): the order's own, or
 * the ones given. The Arabic one is in Arabic script, or it is exactly
 * the English name, the brand kept as written (LEDGER 4pu: a brand is
 * never translated or transliterated). */
export function nameProblems(order, opts) {
  const ar = opts['name-ar'] ?? order.names?.ar;
  const en = opts['name-en'] ?? order.names?.en ?? order.client;
  const ok = typeof ar === 'string' && en
    && (/[\u0600-\u06FF]/.test(ar) || ar === en);
  return ok ? [] : ['make-no-name: the client\'s Arabic trade name is '
    + 'needed (--name-ar): either in Arabic script, or the brand name '
    + 'exactly as written (the same as the English name, kept in Latin '
    + 'letters); it is not guessed and not transliterated'];
}

/** True when the Arabic name is the brand kept as written. */
export const arabicKept = (names) => typeof names?.ar === 'string'
  && names.ar === names.en && !/[\u0600-\u06FF]/.test(names.ar);

/** Why a model named for a trial is refused: Claude only (LEDGER 4na). */
export const modelProblems = (model) => model === undefined
  || /^claude-[a-z0-9.-]+$/.test(String(model)) ? []
  : [`make-model: "${model}" is not a Claude model; only Claude runs `
    + 'the agents (LEDGER 4na)'];

/** Every refusal of a `make` that the order alone decides, read before
 * any paid call. `ctx`: { row, needs, jobNumber, jobFolder }. */
export function makeProblems(order, artifact, ctx) {
  const out = artifactProblems(artifact, ctx.row);
  if (out.length > 0) return out;
  if (!order.intake) {
    return ['make-no-intake: the order has no intake; the agents read '
      + 'the signed intake or the recorded stand-in brief'];
  }
  if (!ctx.jobNumber) {
    out.push('make-no-job: a model call is metered under the order\'s '
      + 'job number (LEDGER 4la): give --job-number');
  } else if (!ctx.jobFolder) {
    out.push(`make-no-job-folder: job ${ctx.jobNumber} has no folder `
      + 'under MF_JOBS_ROOT; its usage cannot be metered');
  }
  out.push(...holdProblems(order, artifact),
    ...nameProblems(order, ctx.opts ?? {}),
    ...modelProblems(ctx.opts?.model));
  if (artifact === READ) return [...out, ...readExistsProblems(order)];
  // a card pick is written from its card and brief, not a business read
  const picked = Boolean(order.ownerPick?.card);
  const read = picked ? [] : businessReadProblems(artifact,
    order.businessRead, order.businessRead?.version)
    .map((p) => `make-no-read: ${p}`);
  const sector = sectorReadyProblems(order);
  const stale = artifact === 'website-concept' && !picked
    ? staleReadProblems(order, ctx.file) : [];
  return [...out, ...existsProblems(order, artifact), ...read, ...stale,
    ...previewStartProblems(order, artifact),
    ...sector.map((p) => `make-sector: ${p}`),
    ...startProblems(artifact, ctx.signed ?? order.signed ?? [], ctx.needs)
      .map((p) => `make-needs: ${p}`), ...(ctx.extra ?? [])];
}

/** Why a read an agent wrote is not a business read the council can
 * work from: five statements, each its own `S<n>` paragraph. */
export function readShapeProblems(text, statements) {
  const out = [];
  if (typeof text !== 'string' || text.trim().length < 200) {
    out.push('make-read-shape: the business read is empty or too short');
  }
  if (statements.length < READ_STATEMENTS) {
    out.push(`make-read-shape: ${statements.length} statements; the `
      + `council needs ${READ_STATEMENTS} (paragraphs starting S1, S2...)`);
  }
  return out;
}

/** The verdict of a reviewer's reply: its first line says it. */
export function verdictOf(text) {
  const m = /^\s*VERDICT:\s*(approved|changes-asked)\b/i.exec(text ?? '');
  return m ? m[1].toLowerCase() : null;
}

/** A concept review's number, `SCORE: n/100`; null when it gives none. */
export function scoreOf(text) {
  const m = /^\s*SCORE:\s*(\d{1,3})\s*\/\s*100\b/im.exec(text ?? '');
  return m && Number(m[1]) <= 100 ? Number(m[1]) : null;
}

export const SCORE_FLOOR = 90;

/** An approval counts only with a number of 90 or more. */
export const passedReview = (text) => verdictOf(text) === 'approved'
  && (scoreOf(text) ?? 0) >= SCORE_FLOOR;

/** Roles a client's sign-off is never typed as: an agent or the lead. */
const NOT_CLIENT = ['lead', 'operator', 'agent'];

/** Why the client's sign-off is refused: the artifact waits for it,
 * and only the typed confirming word signs (the rule of the intake's
 * confirm, org/intake `confirmWords`). `ctx`: { isWord, agents,
 * ownSite }. Each problem is in two voices: `internal` for the record,
 * `client` for the client. */
export function signoffProblemLines(order, artifact, typed, by, ctx) {
  const out = [];
  const waits = list(order.awaiting).some((a) => a.artifact === artifact);
  // a website document a seat signed still takes the client's own word
  if (list(order.signed).includes(artifact)
    && !(waits && SITE_APPROVED.includes(artifact))) {
    return [split('signoff', 'signed',
      `signoff-signed: ${artifact} is already signed off`)];
  }
  if (!waits) {
    out.push(split('signoff', 'not-awaiting', `signoff-not-awaiting: ` +
      `${artifact} is not waiting for the client's sign-off`));
  }
  if (typeof typed !== 'string' || typed.trim() === '') {
    out.push(split('signoff', 'no-word', 'signoff-no-word: the client ' +
      'signs by typing the confirming word (--typed <word>); nothing ' +
      'else signs'));
  } else if (!ctx.isWord(typed)) {
    out.push(split('signoff', 'wrong-word', `signoff-wrong-word: ` +
      `"${typed}" is not the confirming word of the intake`));
  }
  const who = String(by ?? 'client').toLowerCase();
  const own = who === 'owner' && ctx.ownSite;
  if (ctx.agents.includes(who) || NOT_CLIENT.includes(who)
    || (who === 'owner' && !own)) {
    out.push(split('signoff', 'self-signed', `signoff-self-signed: ` +
      `"${by}" is not the client; an agent, the lead or the operator ` +
      'never signs for the client'));
  }
  return out;
}

/** The same problems as the precise sentences. */
export const signoffProblems = (...a) =>
  internalOf(signoffProblemLines(...a));
