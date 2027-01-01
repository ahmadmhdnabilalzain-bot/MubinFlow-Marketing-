// A ruled document that make does not rewrite (LEDGER 5dp): its maker
// writes it again and, once the one who asked takes it, it is filed as the
// next round beside the old one. That yes is its sign-off, unless the
// document needs another approver or the client: then it waits unsigned,
// and nobody uses it, or builds on the ruled one, before it is signed.
import { BROKE, recorded } from './talk-ask.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JUDGED_STEPS } from './judged-steps.mjs';
import { loadLifecycle } from './split.mjs';
import { objectOf, readSaid, saidWords } from './strict-answer.mjs';
import { isSilence } from './seat-silence.mjs';
import { latest, rework } from './talk-rework.mjs';
import { LATER, worded } from './talks.mjs';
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

/** `name`, or the next beside it that holds nothing else: a file another
 * wrote is never written over, one this round left behind is. */
function freeName(c, name, text) {
  const taken = (f) => fs.existsSync(onDisk(c, f))
    && fs.readFileSync(onDisk(c, f), 'utf8') !== text;
  let got = name;
  for (let n = 2; taken(got); n += 1) {
    got = name.replace(/(\.[^./\\]*)?$/, `-${n}$1`);
  }
  return got;
}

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
    const name = freeName(c, roundName(f, round), texts[i]);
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
const DECLARE = 'Answer one JSON object only, in one of two forms: '
  + '{"kind":"document","document":"the whole new text"} or '
  + '{"kind":"cannot","why":"your reason"}. Any other shape is no answer.';

/** The maker's answer in its closed form: { document } or { why }; else
 * undefined, which is no answer. Data beside the kind is taken only where
 * the record it replaces is data. */
function answerIn(got, record) {
  const read = objectOf(got).value;
  // closed: nothing beside what was asked
  const value = read && Object.keys(read).every((k) => ['kind', 'document',
    'why'].includes(k)) ? read : undefined;
  if (value?.kind === 'cannot') {
    const why = saidWords(value.why);
    return why ? { why } : undefined;
  }
  if (value?.kind !== 'document') return undefined;
  const doc = value.document;
  if (typeof doc === 'string') {
    return saidWords(doc) || worded(doc) && !/^\s*<[^>]*>\s*$/.test(doc)
      ? { document: doc } : undefined;
  }
  const data = (v) => v !== null && typeof v === 'object';
  return data(doc) && data(objectOf(record).value)
    ? { document: JSON.stringify(doc, null, 2) } : undefined;
}

/** The two seats of a rework as the talk takes them. The writer declares
 * its document or why it cannot; a silent or unreadable seat is no try:
 * `silent(id, who, text)` files it, `text` what was already paid for.
 * `shape(document)`: the document as it is kept, '' where it cannot be. */
export function closedSeats({ c, record, reader, write, check, silent,
  shape = (x) => x, extra = '' }) {
  if (!silent) {
    throw new Error('a rework names where a silent seat is filed (silent)');
  }
  const unread = (e) => {
    c.broke ??= e;
  };
  return {
    unchecked: (t, made) => silent(t.id, reader(t), { record, made }),
    // one ask: a verdict that cannot be read is no answer
    // '' is a reply that cannot be read: a silence. BROKE: the call failed
    check: async (task) => {
      let got;
      try {
        got = await check(task);
      } catch (e) {
        unread(e);
        return isSilence(e) ? '' : BROKE;
      }
      return got !== undefined && readSaid(got).kind !== 'unreadable'
        && saidWords(readSaid(got).words) ? got : '';
    },
    write: async (task, t) => {
      const end = await recorded(t, t.to);
      await c.save();
      let got;
      let failed = false;
      try {
        got = answerIn(await write(`${task}${extra}\n${DECLARE}`), record);
      } catch (e) {
        failed = true;
        unread(e);
      }
      end(got ? 'answered' : failed ? 'failed' : 'silent');
      if (got?.why) {
        t.turns.push({ by: t.to, kind: 'event',
          text: `Gave no new document: ${got.why}`,
          at: new Date().toISOString() });
        return '';
      }
      if (!got) {
        silent(t.id, t.to);
        return LATER;
      }
      return shape(got.document);
    } };
}

/** The talk's `act`: the rework. `fileRound` files what it made. */
export function nextRound(c, h, { record, write, check, silent, shape }) {
  // what is not text no seat can write again: the talk holds
  const text = !record.includes('\0');
  const one = h.files.length === 1;
  const keep = one ? '' : ' Keep every "--- file ---" heading line.';
  const old = bare(h, record);
  const seats = closedSeats({ c, record: old, check, silent, extra: keep,
    reader: () => h.reader, write,
    shape: (doc) => {
      const got = shape ? shape(doc) : doc;
      if (!one && !split(h.files, got)) return '';
      return one ? got.replace(new RegExp(HEAD, 'm'), '') : got;
    } });
  return rework({ record: old, save: c.save, ...seats,
    ...(!text && { write: async () => '' }) });
}
