// The document-sheet channel (org/talk-channels.json): the second reader
// holds the sheet against the document, the writer mends what it lost,
// and the reader reads the mended sheet again. The sheet is not filed
// until the reader says nothing is lost, or the manager above both has
// ruled and both have it.
import { WORDS_AGAIN } from './said-words.mjs';
import { Refused } from './talk-ruling.mjs';
import { dataOf, seatSay, seatTalk } from './talk-say.mjs';
import { holds } from './talk-content.mjs';
import { alike, ruledWork } from './talk-baseline.mjs';
import { talkProblems } from './talks.mjs';
import { readFaultLists, saidWords, wholeOf }
  from './strict-answer.mjs';
import { ASKINGS } from './talk-hollow.mjs';
import { Unreadable } from './unread-ask.mjs';

export const SEATS = { writer: 'client-onboarding',
  checker: 'account-manager' };

const MEND = 'The second reader held your sheet against the document and '
  + 'found the points below. Answer with the whole mended sheet, JSON '
  + 'only: {"facts":[..],"leftOut":[".."]}, each fact shaped as before.';
const RULING = 'Rule on this talk: the writer and the second reader of a '
  + 'fact sheet did not agree. Answer JSON only: {"stands": true (the sheet '
  + 'is used as it is) or false, "words": "your decision; where it does not '
  + `stand, what the writer must now put into the sheet"}. ${
    holds('decision', 'decision')}`;

const fact = (v) => (v && typeof v === 'object' && !Array.isArray(v)
  ? v : saidWords(v));

/** The second reader's answer, both lists said (strict-answer.mjs). */
const readLists = (said) => readFaultLists(said,
  ['lost', 'wrong'], { rows: { lost: fact, wrong: wholeOf },
    keys: ['leftOut', 'facts', 'words'] });

/** `words`, the one key allowed beside the lists, is text or nothing. */
export function readSheetCheck(said) {
  const got = readLists(said);
  const words = got.value?.words;
  return words === undefined || typeof words === 'string' ? got
    : { kind: 'unreadable', why: '"words" is not text' };
}

/** The reader's answer as taken, asked again where it cannot be read; a
 * sheet nobody read is never filed. */
async function checked(io, sheet, more = '') {
  for (let n = 1; ; n += 1) {
    try {
      const got = await io.check(sheet, more);
      if (Array.isArray(got.lost) && Array.isArray(got.wrong)) return got;
      throw new Unreadable('"lost" and "wrong" are not both lists');
    } catch (e) {
      if (!(e instanceof Unreadable) || n === ASKINGS) throw e;
    }
  }
}

const pointsOf = (c) => ({ lost: c.lost, wrong: c.wrong });
const clean = (p) => p.lost.length === 0 && p.wrong.length === 0;

/** The sheet as a reader has it: one line a fact, each whole. */
const linesOf = (sheet) => sheet.map((x) => (typeof x === 'string' ? x
  : JSON.stringify(x))).join('\n');

/** `io`: { check(sheet) -> the reader's answer and its own `said`,
 * mend(sheet, asked) ->
 * the writer's lines, keep(raw) -> the facts code keeps, ask }. `held`:
 * { talks, sheet, save }. Returns the sheet the talk ended on. */
export async function sheetTalk(held, id, name, io) {
  let points;
  const read = async (_t, _answer, again) => {
    const got = await checked(io, held.sheet,
      again?.wordsWanted ? `\n\n${WORDS_AGAIN}` : '');
    points = pointsOf(got);
    return { settled: clean(points), words: got.said, json: true };
  };
  const say = seatSay(io.ask, 'document-sheet');
  // the ruling says what the sheet must still gain
  const rule = (t) => say(t.ruler, RULING,
    dataOf({ turns: t.turns.map((x) => x.text), sheet: held.sheet }));
  const mend = async (asked) => {
    const got = await io.mend(held.sheet, `${MEND}\n${dataOf(asked)}`);
    held.sheet = io.keep(got);
    await held.save?.();
  };
  await seatTalk(held.talks, { id, channel: 'document-sheet',
    opener: SEATS.checker, answerer: SEATS.writer, event: 'opener',
    about: `What did the fact sheet of ${name} lose or get wrong?`,
    handed: `The sheet, ${held.sheet.length} lines.`, read,
    say, rule, save: held.save, material: () => linesOf(held.sheet),
    // held.ruledOn: the sheet each ruling was made on, kept with the talk
    act: ruledWork({ before: () => held.ruledOn?.[id] ?? held.sheet,
      now: () => held.sheet, make: async (order) => {
        (held.ruledOn ??= {})[id] ??= held.sheet;
        await held.save?.();
        if (alike(held.sheet, held.ruledOn[id])) {
          await mend({ ruling: order, points });
        }
      } }),
    again: async (words) => {
      await mend(points ?? words);
      return { event: `The mended sheet, ${held.sheet.length} lines.` };
    } });
  const open = talkProblems(held.talks);
  if (open.length) throw new Refused(open.join('; '));
  return held.sheet;
}
