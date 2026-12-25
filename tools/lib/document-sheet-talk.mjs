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
  + 'fact sheet did not agree. Answer JSON only: {"stands": true (the sheet '
  + 'is used as it is) or false, "words": "your decision", "facts": [lines '
  + 'the sheet must still gain, or none]}.';

const pointsOf = (c) => ({ lost: c.lost ?? [], wrong: c.wrong ?? [] });
const clean = (p) => p.lost.length === 0 && p.wrong.length === 0;

/** `io`: { check(sheet) -> the reader's answer, mend(sheet, asked) ->
 * the writer's lines, keep(raw) -> the facts code keeps, ask }. `held`:
 * { talks, sheet, save }. Returns the sheet the talk ended on. */
export async function sheetTalk(held, id, name, io) {
  let points;
  const read = async () => {
    points = pointsOf(await io.check(held.sheet));
    return clean(points) ? { settled: true,
      words: 'Nothing is lost or wrong.' }
      : { settled: false, words: `Lost or wrong: ${JSON.stringify(points)}` };
  };
  const say = seatSay(io.ask, 'document-sheet');
  // the ruling says what the sheet must still gain
  const rule = async (t) => {
    const text = await say(t.ruler, RULING,
      dataOf({ turns: t.turns.map((x) => x.text), sheet: held.sheet }));
    const got = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? '{}');
    // what a ruling against the sheet names is added as it is filed
    if (got.stands === false) {
      held.sheet = [...held.sheet, ...io.keep({ facts: got.facts ?? [] })];
      await held.save?.();
    }
    return got;
  };
  await seatTalk(held.talks, { id, channel: 'document-sheet',
    opener: SEATS.checker, answerer: SEATS.writer,
    about: `What did the fact sheet of ${name} lose or get wrong?`,
    handed: `The sheet, ${held.sheet.length} lines.`, read,
    say, rule, act: null, save: held.save,
    again: async (words) => {
      const got = await io.mend(held.sheet,
        `${MEND}\n${points ? dataOf(points) : dataOf(words)}`);
      held.sheet = io.keep(got);
      await held.save?.();
      return { event: `The mended sheet, ${held.sheet.length} lines.` };
    } });
  const open = talkProblems(held.talks);
  if (open.length) throw new Error(open.join('; '));
  return held.sheet;
}
