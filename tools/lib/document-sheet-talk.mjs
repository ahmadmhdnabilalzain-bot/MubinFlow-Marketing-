// The document-sheet channel (org/talk-channels.json): the second reader
// holds the sheet against the document, the writer mends what it lost,
// and the reader reads the mended sheet again. The sheet is not filed
// until the reader says nothing is lost, or the manager above both has
// ruled and both have it.
import { dataOf, seatSay, seatTalk } from './talk-say.mjs';
import { talkProblems } from './talks.mjs';

export const SEATS = { writer: 'client-onboarding',
  checker: 'account-manager' };

const MEND = 'The second reader held your sheet against the document and '
  + 'found the points below. Answer with the whole mended sheet, JSON '
  + 'only: {"facts":[..],"leftOut":[".."]}, each fact shaped as before.';
const RULING = 'Rule on this talk: the writer and the second reader of a '
  + 'fact sheet did not agree. Answer JSON only: {"words":"your decision",'
  + '"facts":[lines the sheet must still gain, or none]}.';

const pointsOf = (c) => ({ lost: c.lost ?? [], wrong: c.wrong ?? [] });
const clean = (p) => p.lost.length === 0 && p.wrong.length === 0;

/** `io`: { check(sheet) -> the reader's answer, mend(sheet, asked) ->
 * the writer's lines, keep(raw) -> the facts code keeps, ask }. `held`:
 * { talks, sheet, save }. Returns the sheet the talk ended on. */
export async function sheetTalk(held, id, io) {
  let points;
  const read = async () => {
    const got = await io.check(held.sheet);
    points = pointsOf(got);
    return { settled: clean(points), words: JSON.stringify(got) };
  };
  const say = seatSay(io.ask, 'document-sheet');
  // the ruling says what the sheet must still gain
  const rule = async (t) => {
    const text = await say(t.ruler, RULING,
      dataOf({ turns: t.turns.map((x) => x.text), sheet: held.sheet }));
    const ruled = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? '{}');
    held.sheet = [...held.sheet, ...io.keep({ facts: ruled.facts ?? [] })];
    await held.save?.();
    return ruled.words;
  };
  await seatTalk(held.talks, { id, channel: 'document-sheet',
    opener: SEATS.checker, answerer: SEATS.writer,
    // the talk is on file, as an event, before the reader is paid
    event: true, about: JSON.stringify({ sheet: id }),
    answer: JSON.stringify(held.sheet), read,
    say, rule, save: held.save,
    again: async (words) => {
      const mended = await io.mend(held.sheet,
        `${MEND}\n${points ? dataOf(points) : dataOf(words)}`);
      held.sheet = io.keep(mended);
      await held.save?.();
      return JSON.stringify(held.sheet);
    } });
  const open = talkProblems(held.talks);
  if (open.length) throw new Error(open.join('; '));
  return held.sheet;
}
