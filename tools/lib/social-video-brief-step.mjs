// Writing and signing the video-brief of a social video, after its script
// is approved and before anything is bought: the social media manager
// writes it, the Arabic editor reads it where there is Arabic, and the
// creative director signs it through the approval road. What the writer
// could only invent is a question for the account manager, and the piece
// waits.
import fs from 'node:fs';
import path from 'node:path';
import { approve } from './approval-run.mjs';
import { rowGoneIn } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { heldList } from './held-list.mjs';
import { talkProblems, talksAt } from './talks.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { assertBriefed, fileSignedBrief } from './social-video-brief.mjs';
import { scriptOf } from './social-order-script.mjs';

const briefed = (dir, id, w) => {
  try { assertBriefed(dir, id, w); return true; } catch { return false; }
};

/** The question, filed for the account manager, once per piece. */
function ask(dir, order, id, why) {
  const file = path.join(dir, 'held.json');
  // a list that cannot be read is kept aside and told, never written over
  const was = heldList(file, order) ?? [];
  const matter = `video-brief:${id}`;
  fs.mkdirSync(dir, { recursive: true });
  writeAtomic(file, `${JSON.stringify([...was.filter((r) =>
    r.matter !== matter), heldRow({ order, matter, seat: 'account-manager',
    why, at: new Date().toISOString() })], null, 1)}\n`);
  throw new Error(`${id}: the video-brief waits: ${why}`);
}

export function briefStep(k) {
  const { agents, door, matrix, names, dir, briefOf, jobOf, langsOf,
    talkAsk, root } = k;
  return async (c, o, p, w) => {
    const at = dir(c, o);
    if (briefed(at, p.id, w)) return;
    if (!agents.videoBrief) throw new Error(`${p.id}: no seat writes the `
      + 'video-brief of this order');
    const b = await briefOf(c, o);
    const script = scriptOf(w).en;
    const asked = { script, kind: w.kind, platform: w.platform, day: w.day,
      caption: w.caption };
    const write = async (why) => {
      const got = await door('social-video-brief', 'social-media-manager',
        c, o, () => agents.videoBrief(b, asked, why));
      // a paid order puts no question to the client (5dq): the team's
      if (!got.body) ask(at, jobOf(o), p.id, 'fault of our checklist: for '
        + `the video ${p.id} we need: ${got.questions.join(' ')}`);
      return got.body;
    };
    let body = await write([]);
    const read = (seat) => door('social-brief-seat', seat, c, o,
      () => agents.briefSeat(b, asked, body, seat));
    const arabic = (await langsOf(c, o)).includes('ar');
    const { talks, save } = talksAt(path.join(at,
      `talks-brief-${p.id}.json`));
    const review = async (i) => {
      if (i.kind !== 'review') return talkAsk(i, JSON.stringify(body));
      const ar = arabic ? await read('arabic-editor') : { ok: true };
      const a = ar.ok ? await read(i.seat) : ar;
      return { verdict: a.ok ? 'approve' : 'return', reasons: a.reasons };
    };
    const r = await approve({ artifact: 'video-brief', matrix,
      agents: names, ask: review, work: () => body, body, talks, save,
      rework: async (_a, why) => { body = await write([why].flat()); },
      brief: JSON.stringify(b), job: jobOf(o), order: jobOf(o), root });
    const open = talkProblems(talks);
    if (r.status !== 'signed-off' || open.length) {
      ask(at, jobOf(o), p.id, `the video-brief of ${p.id} is not signed `
        + `(${r.by}): ${open.join('; ') || r.status}`);
    }
    fileSignedBrief(at, p.id, script, { by: r.by,
      date: new Date().toISOString().slice(0, 10), body });
    // signed: its question to the account manager is answered
    rowGoneIn(at, `video-brief:${p.id}`);
  };
}
