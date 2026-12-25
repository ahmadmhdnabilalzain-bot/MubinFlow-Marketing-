// The media-review channel (org/talk-channels.json): the creative
// director's judgement of a maker's work is one talk, kept beside the
// review files. A returned work stays open until the director passes a
// new version, or the ruling after three returns settles it.
import path from 'node:path';
import { judgeTalk, latestTalk, ruledStop, talksAt, upSeats }
  from './judge-talk.mjs';

export const VERDICT_NOTE = '\n\n---\nEnd the answer with one line, '
  + 'exactly: Verdict: pass  or  Verdict: returned\n';

/** True unless the answer's last verdict line says pass. */
export const returnedBy = (text) => ([...text.matchAll(
  /^\W*Verdict:\s*(pass|returned)\W*$/gim)].at(-1)?.[1] ?? 'returned')
  .toLowerCase() === 'returned';

/** Runs the talk for one judgement: { talk, line } where `line` goes to
 * the review file's footer. `a`: the command's arguments. */
export async function mediaTalk({ a, text, returned, say }) {
  const { talks, save } = talksAt(path.join(path.dirname(path.resolve(
    a.out)), `${a.job}-${a.step}.talks.json`));
  const lines = text.trim().split('\n').slice(-6).join(' ');
  const base = `${a.job}/${a.step}/media-review`;
  const had = latestTalk(talks, base);
  // a ruling to stop is final: judging again files no new talk over it
  const talk = had?.state === 'confirmed' && ruledStop(had) ? had
    : await judgeTalk(talks, { base, channel: 'media-review',
      opener: a.role, answerer: a.maker, about: `judge ${a.step}`,
      answer: a.media.map((f) => path.basename(f)).join(', ') || a.step,
      look: async () => ({ settled: !returned,
        words: `${returned ? 'returned' : 'passed'}: ${lines}` }),
      up: upSeats(say), save });
  const state = ruledStop(talk) ? 'stopped' : talk.state;
  return { talk, line: `Talk: ${talk.id} ${state}\n` };
}

/** Why a review file's talk still holds its step, or ''. A file with no
 * talk line was written before talks and reads as it did. */
export function reviewTalkFault(text) {
  const m = [...text.matchAll(/^Talk: (\S+) (\S+)\s*$/gm)].at(-1);
  if (!m || m[2] === 'confirmed') return '';
  return m[2] === 'stopped' ? `the ruling of talk ${m[1]} stops the work`
    : `talk ${m[1]} is ${m[2]}, not confirmed`;
}
