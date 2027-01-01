// The study analyst asked for the reel sheets, so the analyst takes
// them or asks the video reader to look again, saying what for. The
// verdict closes the report call the analyst makes anyway; the report is
// handed back only once that talk is confirmed.
import path from 'node:path';
import { orderText } from './ruled-order.mjs';
import { cleared } from './talk-maker.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { settle } from './talks.mjs';
import { askerCheck, bossTalk, checked, fileTalks, nextTalkId, verdictOf }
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
  return { said: said.trim(),
    report: { ...r, text: (body ?? r.text).trimEnd() } };
}

/** { text, model, costUsd } of the study report. `sheets(why)` has the
 * reader watch the reels; `task(parts)` is the report's task. */
export async function studyReport({ dir, sheets, task, stills, claude }) {
  const { talks, save, beside } = fileTalks(path.join(dir, 'talks.json'));
  // sheets made again wait here until the analyst has read them, with the
  // ruling they were made on, where there was one
  const unread = beside('unread-sheets');
  const had = unread.get();
  let parts = had && !had.order ? had.parts : await sheets();
  if (!parts.length) return claude({ task: task(parts), stills });
  const material = () => (unread.get()?.parts ?? parts)
    .map((p) => `${p.title}: ${p.text}`).join('\n');
  const onRuling = (sheet, order) => `${task(sheet)}\n\nThe ruling on the `
    + `reel sheets, to be followed:\n${order}`;
  let report;
  const read = async () => {
    const got = await write(claude, task(parts), stills);
    report = got.report;
    return verdictOf(got.said);
  };
  // new sheets on a ruling, never watched a second time while unread
  const watched = onNewWork(() => parts, async (order) => {
    const made = unread.get();
    const next = made?.order === order ? made.parts : await sheets(order);
    report = undefined;
    if (JSON.stringify(next) === JSON.stringify(parts)) return;
    unread.put({ order, parts: next });
    parts = next;
  });
  // the report call made anyway carries the analyst's verdict on them
  const taken = async (t) => {
    const next = unread.get().parts;
    const had = t.turns.length;
    let got;
    const yes = await askerCheck(t, async () => {
      got = await write(claude, onRuling(next,
        orderText(t, material())), stills);
      return got.said;
    }, {}, save);
    // read in the analyst's place there is no report call: written below
    if (yes) [parts, report] = [next, got?.report];
    else if (!t.turns.slice(had).some((x) => x.silent)) unread.drop();
    return yes;
  };
  const talk = await settle(talks, { id: nextTalkId(talks, 'study-sheet'),
    channel: 'study-sheet', opener: 'marketing-analyst',
    answerer: 'film-editor', event: 'answerer',
    about: `${parts.length} reel sheets handed over to report from`,
    answer: material(), material, save, read,
    again: async (why) => {
      parts = await sheets(why);
      unread.put({ parts });
      return material();
    },
    act: checked(watched, taken),
    ...bossTalk(async (role, step, said, channel) =>
      (await claude({ task: said, role, channel })).text),
    // no made piece: the ruling is the answer
    lift: 'own' });
  cleared(talk);
  const ruled = talk.turns.some((x) => x.kind === 'ruling');
  // taken up after a stop, a ruled talk ends with no report call made:
  // the report is written under the ruling, which ends the matter
  report ??= await claude({ stills,
    task: onRuling(parts, orderText(talk, material())) });
  unread.drop();
  return ruled ? { ...report,
    text: `${report.text}\n\n## Ruling on the sheets\n${talk.answer}` }
    : report;
}
