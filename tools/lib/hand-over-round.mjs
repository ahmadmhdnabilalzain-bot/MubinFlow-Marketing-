// A ruled document that make does not rewrite (LEDGER 5dp): its maker
// writes it again and, once the one who asked takes it, it is filed as the
// next round beside the old one. That yes is its sign-off, unless the
// document needs another approver or the client: then it waits unsigned,
// and nobody uses it, or builds on the ruled one, before it is signed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JUDGED_STEPS } from './judged-steps.mjs';
import { loadLifecycle } from './split.mjs';
import { latest, rework } from './talk-rework.mjs';
import { askerSignOff } from './visual-flow-records.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** True where the asker's yes signs the new version of `artifact`: the
 * client approves none of it and no signing step of its own reads it. */
export function askerSigns(artifact) {
  const org = JSON.parse(fs.readFileSync(
    path.join(ROOT, 'org/org.json'), 'utf8'));
  return loadLifecycle(ROOT, org).data.artifacts[artifact]?.clientApproval
    === 'none' && !JUDGED_STEPS.includes(artifact);
}

/** True for a record filed on a ruling that no sign-off has reached. */
export const unsigned = (order, r) => !!r.reworked && !(order.records ?? [])
  .some((s) => s.kind === 'sign-off' && s.verdict === 'approved'
    && s.artifact === r.artifact && (s.round ?? s.version) >= r.round);

/** True where talk `t` met its ruling and the round it made is not filed:
 * the run died between the two. */
export const unfiled = (order, t) => !!t?.acted && t.stands === false
  && !(order.records ?? []).some((r) => r.kind === 'make'
    && r.reworked === t.id);

/** True where `artifact` is signed as it stands now: a round filed on a
 * ruling after the signature is signed afresh. */
export const signedNow = (order, artifact) => {
  if (!(order.signed ?? []).includes(artifact)) return false;
  const last = (order.records ?? []).findLast((r) => r.kind === 'make'
    && r.artifact === artifact);
  return !last || !unsigned(order, last);
};

/** Why such a round holds the order. */
export const awaitsSign = (order) => (order.records ?? [])
  .filter((r) => r.kind === 'make' && unsigned(order, r))
  .map((r) => `hand-over: ${r.artifact} v${r.round} awaits sign-off; no one `
    + `builds on it or on v${r.round - 1} (hand-overs)`);

const HEAD = /^--- (.+) ---$/m;

/** Each file's new text from `text`, or undefined where one is missing. */
function split(files, text) {
  const parts = text.split(new RegExp(HEAD, 'gm'));
  const by = new Map(files.map((_f, i) => [parts[2 * i + 1],
    parts[2 * i + 2]?.replace(/^\n|\n$/g, '')]));
  const out = files.map((f) => by.get(f));
  return out.every(Boolean) ? out : undefined;
}

const roundName = (f, round) => f.replace(/(\.[^./\\]*)?$/,
  `.r${round}$1`);

const onDisk = (c, f) => path.resolve(fs.existsSync(path.resolve(f))
  ? '.' : c.dir, f);

/** The record as the maker reads it; one file is read and answered bare. */
const bare = (h, record) => (h.files.length === 1
  ? record.replace(new RegExp(HEAD, 'm'), '').trim() : record);

/** Files the next round of a talk that ruled and was acted on, once: the
 * files, then the order's records in one save. A run that died between
 * them files it from the talk. `by`: who asked. */
export async function fileRound(c, h, talk, { record, by }) {
  if (!talk?.acted || talk.stands !== false) return false;
  if ((c.order.records ?? []).some((r) => r.kind === 'make'
    && r.reworked === talk.id)) return false;
  const now = latest(talk, bare(h, record));
  const texts = h.files.length === 1 ? [now] : split(h.files, now);
  if (!texts) return false;
  const round = h.version + 1;
  const files = h.files.map((f, i) => {
    const name = roundName(f, round);
    fs.writeFileSync(onDisk(c, name), texts[i]);
    return name;
  });
  const made = { kind: 'make', artifact: h.artifact, role: h.maker,
    round, files, reworked: talk.id };
  c.order.records.push(made);
  if (askerSigns(h.artifact)) c.order.records.push(askerSignOff(made, by));
  await c.save();
  return true;
}

// a maker's no, in the first words of it
const REFUSAL = new RegExp('^\\W*(sorry\\b|no\\b[,.]|i\\s*(am\\s+|\'m\\s+)?'
  + '(will not|won\'t|cannot|can\'t|can not|refuse|unable|not able|do not|'
  + 'don\'t))', 'i');

const jsonOf = (s) => {
  try { return JSON.parse(s.trim().replace(/^```(json)?|```$/g, '')); } catch {
    return undefined;
  }
};

/** True where `got` can stand in `record`'s place: words, no refusal, and
 * data only where the record is data of the same shape. */
export function isDocument(got, record) {
  if (!/[\p{L}\p{N}]/u.test(got) || REFUSAL.test(got)) return false;
  const [now, was] = [jsonOf(got), jsonOf(record)];
  const data = (v) => v !== null && typeof v === 'object';
  if (!data(was)) return !data(now);
  return data(now) && Object.keys(was).some((k) => k in now);
}

/** The talk's `act`: the rework. `fileRound` files what it made. */
export function nextRound(c, h, { record, write, check }) {
  // what is not text no seat can write again: the talk holds
  const text = !record.includes('\0');
  const one = h.files.length === 1;
  const keep = one ? '' : ' Keep every "--- file ---" heading line.';
  const old = bare(h, record);
  return rework({ record: old, save: c.save, check,
    write: async (task, t) => {
      const got = text ? String(await write(`${task}${keep}`) ?? '') : '';
      if (!one && !split(h.files, got)) return '';
      const made = one ? got.replace(new RegExp(HEAD, 'm'), '') : got;
      if (!made.trim() || isDocument(made, old)) return made;
      // what it said instead is its answer of the talk, never a document
      t.turns.push({ by: t.to, kind: 'event',
        text: `Gave no new document but: ${made.trim().slice(0, 2000)}`,
        at: new Date().toISOString() });
      return '';
    } });
}
