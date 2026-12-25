// The media-review channel (org/talk-channels.json): the creative
// director's judgement of a maker's work is one talk, kept beside the
// review files. A returned work stays open until the director passes a
// new version, or the ruling after three returns settles it.
import fs from 'node:fs';
import path from 'node:path';
import { judgeTalk, ruledStop, talksAt, upSeats } from './judge-talk.mjs';
import { LATER } from './talks.mjs';

export const VERDICT_NOTE = '\n\n---\nEnd the answer with one line, '
  + 'exactly: Verdict: pass  or  Verdict: returned\n';

/** True unless the answer's last verdict line says pass. */
export const returnedBy = (text) => ([...text.matchAll(
  /^\W*Verdict:\s*(pass|returned)\W*$/gim)].at(-1)?.[1] ?? 'returned')
  .toLowerCase() === 'returned';

/** The line of a review that passed with nothing ever refused. */
const NO_TALK = 'none nothing-refused';

/** The footer line that says where the review's talk stands. */
export const talkLine = (talk) => (talk ? `Talk: ${talk.id} ${
  ruledStop(talk) ? 'stopped' : talk.state}\n` : `Talk: ${NO_TALK}\n`);

/** Ends the review file with the talk's line, replacing an earlier one. */
export function stampTalk(file, talk) {
  const text = fs.readFileSync(file, 'utf8')
    .replace(/Talk: \S+ \S+\s*$/, '');
  fs.writeFileSync(file, text + talkLine(talk));
}

/** Runs the talk for one judgement: { talk, line } where `line` goes to
 * the review file's footer. `a`: the command's arguments. */
export async function mediaTalk({ a, text, returned, say }) {
  const { talks, save } = talksAt(path.join(path.dirname(path.resolve(
    a.out)), `${a.job}-${a.step}.talks.json`));
  const lines = text.trim().split('\n').slice(-6).join(' ');
  const files = a.media.map((f) => path.basename(f)).join(', ') || a.step;
  const talk = await judgeTalk(talks, {
    base: `${a.job}/${a.step}/media-review`, channel: 'media-review',
    opener: a.role, answerer: a.maker, event: 'opener',
    about: `Handed over for the ${a.step} judgement: ${files}.`,
    look: async () => ({ settled: !returned, words: lines }),
    // no code asks for the next take, so none can be shown to carry the
    // ruling: the talk holds and is never recorded as acted
    up: { ...upSeats(say), act: async () => LATER }, save });
  return { talk, line: talkLine(talk) };
}

/** Why a review file's talk still holds its step, or ''. The talk line
 * is the file's last line; a file without one is refused. */
export function reviewTalkFault(text) {
  const m = /(?:^|\n)Talk: (\S+) (\S+)\s*$/.exec(text);
  if (!m) return 'the review file has no Talk: line';
  if (`${m[1]} ${m[2]}` === NO_TALK || m[2] === 'confirmed') return '';
  return m[2] === 'stopped' ? `the ruling of talk ${m[1]} stops the work`
    : `talk ${m[1]} is ${m[2]}, not confirmed`;
}
