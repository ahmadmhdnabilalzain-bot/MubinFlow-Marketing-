// The record of a card picture's prompt (LEDGER 4ty, 4tz, 4yh): the guides
// its writer and second reading were handed, the two calls and the mark of
// the exact words. The writing itself is in card-prompt-write.mjs.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../../', import.meta.url);

export const GUIDES = [
  'docs/benchmarks/makers/picture-nano-banana-3.md',
  'docs/benchmarks/makers/picture-nano-banana-3-road.md',
  'skills/generation-specialist/frameworks/makers-picture-nano-banana.md',
  'skills/media-generation/still-requests.md',
  'skills/website-guide/minimum-bar.md',
  'skills/website-guide/owner-guide.md',
  'skills/website-guide/owner-guide-2.md'];
export const WRITER_SEAT = 'generation-specialist';
export const writerModel = () => JSON.parse(fs.readFileSync(new URL(
  'org/runtime.json', ROOT), 'utf8')).models[WRITER_SEAT];

export const list = (v) => (Array.isArray(v) ? v : []);
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const flat = (s) => String(s).replace(/[*_`>#-]+/g, ' ')
  .replace(/\s+/g, ' ').trim().toLowerCase();
export const guideText = () => GUIDES.map((f) => ({ file: f,
  text: fs.readFileSync(new URL(f, ROOT), 'utf8') }));
export const recordPath = (dir) => path.join(dir, 'prompt-record.json');

/** The record of the reviewed prompt `final` and its two calls. */
export const cardRecord = (final, calls) => ({ seat: WRITER_SEAT,
  model: writerModel(), writerCallId: calls.writerCallId,
  reviewCallId: calls.reviewCallId,
  guides: guideText().map((g) => ({ file: g.file, sha256: sha(g.text) })),
  followed: final.followed, adjustments: calls.adjustments,
  crops: list(final.crops), promptSha: sha(final.prompt),
  ...(calls.direction ? { direction: calls.direction } : {}) });

/** Why a picture may not be paid: its prompt has no record of a writer
 * and a second reading on the guides. */
export function recordFaults(record, prompt) {
  if (!record) return ['the prompt has no written record (4ty, 4tz)'];
  const have = list(record.guides).map((g) => g.file);
  return [...GUIDES.filter((g) => !have.includes(g))
    .map((g) => `the prompt's record lacks the guide ${g} (4tz)`),
  ...(record.model === writerModel() ? []
    : ['the prompt was not written on the generation specialist\'s model']),
  ...(record.writerCallId && record.reviewCallId ? []
    : ['the prompt\'s record lacks its writer or second-reading call']),
  ...(list(record.followed).length ? []
    : ['the prompt\'s record names no guide line followed']),
  ...(record.promptSha === sha(prompt) ? []
    : ['the prompt sent is not the prompt on record'])];
}
