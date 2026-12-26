// A ruled document that make does not rewrite (LEDGER 5dp): its maker
// writes it again and, once the reader takes it, it is filed as the next
// round beside the old one, unsigned. Nobody uses it, or builds on the
// ruled one, before it is signed off.
import fs from 'node:fs';
import path from 'node:path';
import { latest, rework } from './talk-rework.mjs';

/** True for a record filed on a ruling that no sign-off has reached. */
export const unsigned = (order, r) => !!r.reworked && !(order.records ?? [])
  .some((s) => s.kind === 'sign-off' && s.verdict === 'approved'
    && s.artifact === r.artifact && (s.round ?? s.version) >= r.round);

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

function file(c, h, talk, texts) {
  const round = h.version + 1;
  const files = h.files.map((f, i) => {
    const name = roundName(f, round);
    fs.writeFileSync(path.resolve(fs.existsSync(path.resolve(f))
      ? '.' : c.dir, name), texts[i]);
    return name;
  });
  c.order.records.push({ kind: 'make', artifact: h.artifact, role: h.maker,
    round, files, reworked: talk.id });
}

/** The talk's `act`: the rework, then the next round filed. */
export function nextRound(c, h, { record, write, check }) {
  // what is not text no seat can write again: the talk holds
  const text = !record.includes('\0');
  // one file is read and answered bare, without its heading
  const one = h.files.length === 1;
  const had = one ? record.replace(new RegExp(HEAD, 'm'), '').trim() : record;
  const made = rework({ record: had, save: c.save, check,
    write: async (task) => {
      const got = text ? String(await write(task) ?? '') : '';
      return one ? got.replace(new RegExp(HEAD, 'm'), '') : got;
    } });
  return Object.assign(async (order, t) => {
    const got = await made(order, t);
    if (!got?.event) return got;
    const now = latest(t, had);
    const texts = one ? [now] : split(h.files, now);
    if (!texts) return { nothing: true, why: 'not every file came back' };
    file(c, h, t, texts);
    return got;
  }, made);
}
