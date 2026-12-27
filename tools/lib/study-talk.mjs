// The study analyst asked for the reel sheets, so the analyst takes
// them or asks the video reader to look again, saying what for. The
// verdict closes the report call the analyst makes anyway; the report is
// handed back only once that talk is confirmed.
import path from 'node:path';
import { orderText } from './ruled-order.mjs';
import { cleared } from './talk-maker.mjs';
import { onNewWork, Refused } from './talk-ruling.mjs';
import { settle } from './talks.mjs';
import { askerCheck, bossTalk, fileTalks, nextTalkId, verdictOf }
  from './talk-seat.mjs';
import { holds } from './talk-say.mjs';

const VERDICT = 'Last, on a line of its own, say whether the reel sheets '
  + 'are enough to report from, or what the video reader must look at '
  + 'again and why: SHEETS: {"settled":true|false,"words":"…"} '
  + holds('approval', 'change');

/** The report call and the verdict that closes it. */
async function write(claude, task, stills) {
  const r = await claude({ task: `${task}\n\n${VERDICT}`, stills });
  // the report, then the last SHEETS line; neither is shortened
  const [, body, said = ''] = /^([\s\S]*)SHEETS:([\s\S]*)$/.exec(r.text) ?? [];
  return { verdict: verdictOf(said),
    report: { ...r, text: body.trimEnd() } };
}

/** { text, model, costUsd } of the study report. `sheets(why)` has the
 * reader watch the reels; `task(parts)` is the report's task. */
export async function studyReport({ dir, sheets, task, stills, claude }) {
  let parts = await sheets();
  if (!parts.length) return claude({ task: task(parts), stills });
  const { talks, save } = fileTalks(path.join(dir, 'talks.json'));
  const material = () => parts.map((p) => `${p.title}: ${p.text}`)
    .join('\n');
  let report;
  const read = async () => {
    const got = await write(claude, task(parts), stills);
    report = got.report;
    return got.verdict;
  };
  const talk = await settle(talks, { id: nextTalkId(talks, 'study-sheet'),
    channel: 'study-sheet', opener: 'marketing-analyst',
    answerer: 'film-editor', event: 'answerer',
    about: `${parts.length} reel sheets handed over to report from`,
    answer: material(), material, save, read,
    again: async (why) => {
      parts = await sheets(why);
      return material();
    },
    // new sheets, and the report call made anyway carries the verdict
    act: onNewWork(() => parts, async (order, t) => {
      const was = JSON.stringify(parts);
      parts = await sheets(order);
      report = undefined;
      if (JSON.stringify(parts) === was) return;
      let got;
      const taken = await askerCheck(t, async () => {
        got = await write(claude, `${task(parts)}\n\nThe ruling on the reel `
          + `sheets, to be followed:\n${order}`, stills);
        return JSON.stringify(got.verdict);
      }, {}, save);
      if (!taken) {
        const No = t.turns.at(-1).silent ? Error : Refused;
        throw new No(`${t.asker} did not take the work on the ruling`);
      }
      report = got.report;
    }),
    ...bossTalk(async (role, step, said, channel) =>
      (await claude({ task: said, role, channel })).text),
    // no made piece: the ruling is the answer
    lift: 'own' });
  cleared(talk);
  const ruled = talk.turns.some((x) => x.kind === 'ruling');
  // taken up after a stop, a ruled talk ends with no report call made:
  // the report is written under the ruling, which ends the matter
  report ??= await claude({ stills, task: `${task(parts)}\n\nThe ruling `
    + `on the reel sheets, to be followed:\n${orderText(talk,
      material())}` });
  return ruled ? { ...report,
    text: `${report.text}\n\n## Ruling on the sheets\n${talk.answer}` }
    : report;
}
