// The probes of share C's channels: each runs its real function to the
// block, the opener's confirmation and the third round. Shared by
// talk-channels.test.ts and talk-share-c.test.ts.
import { expect } from "vitest";
import { marketingRunCouncil } from "../../../src/marketing";
import { input, three } from "../council-kit";
import {
  answer, callIdeas, close, closeMeeting, confirmDecisions, hold,
  meetingRig, moveOf, talkOf, walk, type Rig,
} from "./mt1-kit";

/** A meeting whose chair has closed it; the attendees not yet asked. */
export async function proposed(r: Rig) {
  const { id } = await callIdeas(r);
  await walk(r, { only: ["meeting-notes"] });
  const done = await closeMeeting(r, id);
  expect(done.ok, done.message).toBe(true);
  return id;
}

/** The meeting rig with its chair's close not yet in: the script's
 * close says nothing, so the test makes it. */
export const rig = () => meetingRig(undefined, { silentClose: true });

const say = async (r: Rig, id: string, by: string, text: string) => {
  const a = await answer(r, id, by, text);
  expect(a.ok, a.message).toBe(true);
};
const end = async (r: Rig, id: string, by: string, settled: boolean) => {
  const a = await close((await moveOf(r, id, by)).host, id, settled,
    settled ? "Agreed." : "Not yet.");
  expect(a.ok, a.message).toBe(true);
};

/** Three refusals of `opener`, then the ruling and both confirmations. */
async function thirdRound(r: Rig, id: string, opener: string,
  to: string) {
  for (let n = 1; n <= 3; n += 1) {
    await end(r, id, opener, false);
    if (n < 3) await say(r, id, to, `Answer ${n}.`);
  }
  await say(r, id, (await talkOf(r, id)).ruler!, "Final.");
  await end(r, id, opener, true);
  await end(r, id, to, true);
  return talkOf(r, id);
}

const CHAIR = "creative-director";

async function decisions() {
  const r = await rig();
  const id = `${await proposed(r)}-dec-copywriter`;
  const block = [await hold(r) ?? ""];
  await end(r, id, "copywriter", true);
  const s = await rig();
  const two = `${await proposed(s)}-dec-copywriter`;
  return { block, confirmed: await talkOf(r, id),
    third: await thirdRound(s, two, "copywriter", CHAIR) };
}

/** A closed meeting whose first action its owner has reported. */
async function reported() {
  const r = await rig();
  const meeting = await proposed(r);
  await confirmDecisions(r, meeting);
  const id = `${meeting}-act-0`;
  await say(r, id, "copywriter", "Three headlines written.");
  return { r, id };
}

async function action() {
  const { r, id } = await reported();
  const block = [await hold(r) ?? ""];
  await end(r, id, CHAIR, true);
  const s = await reported();
  return { block, confirmed: await talkOf(r, id),
    third: await thirdRound(s.r, s.id, CHAIR, "copywriter") };
}

/** beta answers its confirmations in the order given; the chair and
 * the ruling answer in words. */
export const says = (answers: (boolean | Error)[]) => {
  const m = three();
  const real = m[1]!.ask.bind(m[1]);
  let n = 0;
  m[1]!.ask = async (a) => {
    if (!a.prompt.startsWith("Confirm the ruling")) return real(a);
    const x = answers[Math.min(n++, answers.length - 1)]!;
    if (x instanceof Error) throw x;
    return { costUsd: 0, text: JSON.stringify({ confirm: x,
      words: x ? "Taken." : "My draft was better." }) };
  };
  const chair = m[0]!.ask.bind(m[0]);
  m[0]!.ask = async (a) => {
    if (a.prompt.startsWith("A seat objects")) {
      return { costUsd: 0, text: '{"answer": "Not taken: weaker."}' };
    }
    return chair(a);
  };
  return m;
};

export const seeded = () => {
  let n = 0;
  return () => ((n += 1) * 0.37) % 1;
};
/** The managing director's own seat: it rules, and nothing else. */
export const director = (text = '{"ruling": "The five stand.",'
  + ' "stands": true}') => ({ ...three()[0]!, id: "its-own-seat",
  ask: async () => ({ costUsd: 0, text }) });

export const run = (m = three(), own:
  ReturnType<typeof director> | undefined = director()) =>
  marketingRunCouncil(input, m,
    { rng: seeded(), judge: "alpha", director: own });

/** beta's talk of a run; the seat is the one that opened it. */
const seatTalk = async (answers: boolean[]) => {
  const r = await run(says(answers));
  const t = r.talks!.find((x) => x.seat === "beta")!;
  return { talk: { ...t, asker: t.seat }, why: r.refusedWhy ?? "" };
};

async function council() {
  const open = await seatTalk([false, false, false, false]);
  return { block: [open.why],
    confirmed: (await seatTalk([false, true])).talk,
    third: (await seatTalk([false, false, false, true])).talk };
}

export const PROBES_C = {
  "meeting-decisions": decisions,
  "meeting-action": action,
  council,
};
