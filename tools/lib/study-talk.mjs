// The study analyst asked for the reel sheets, so the analyst takes
// them or asks the video reader to look again, saying what for. The
// verdict closes the report call the analyst makes anyway; the report is
// handed back only once that talk is confirmed.
import path from 'node:path';
import { settle } from './talks.mjs';
import { bossTalk, fileTalks, nextTalkId, verdictOf }
  from './talk-seat.mjs';

const VERDICT = 'Last, on a line of its own, say whether the reel sheets '
  + 'are enough to report from, or what the video reader must look at '
  + 'again and why: SHEETS: {"settled":true|false,"words":"one line"}';

/** The report call and the verdict that closes it. */
async function write(claude, task, stills) {
  const r = await claude({ task: `${task}\n\n${VERDICT}`, stills });
  const at = r.text.lastIndexOf('SHEETS:');
  const verdict = verdictOf(at < 0 ? '' : r.text.slice(at));
  return { report: { ...r, text: r.text.slice(0, at).trimEnd() }, verdict };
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
    answerer: 'film-editor', about: 'Are the sheets enough to report from?',
    answer: material().slice(0, 6000), save, read,
    again: async (why) => {
      parts = await sheets(why);
      return material().slice(0, 6000);
    },
    ...bossTalk(async (role, step, said) =>
      (await claude({ task: said, role })).text) });
  // taken up after a stop, the talk can end with no report call made
  if (!report) await read();
  const ruled = talk.turns.some((x) => x.kind === 'ruling');
  return ruled ? { ...report,
    text: `${report.text}\n\n## Ruling on the sheets\n${talk.answer}` }
    : report;
}
