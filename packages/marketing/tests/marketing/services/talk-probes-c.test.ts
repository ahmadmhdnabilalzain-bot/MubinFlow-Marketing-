// The probes of the meeting and council talks (org/talk-channels.json):
// each runs its channel blocked, confirmed and past the third round.
import { describe, expect, it } from "vitest";
import {
  marketingRunCouncil, marketingTalkHold,
} from "../../../src/marketing";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import { input, three } from "../council-kit";
import {
  CLIENT, answer, callIdeas, close, closeMeeting, confirmDecisions,
  meetingRig, moveOf, talkOf, talksOf, walk, type Rig,
} from "./mt1-kit";

async function proposed() {
  const r = await meetingRig(undefined, { silentClose: true });
  const { id } = await callIdeas(r);
  await walk(r, { only: ["meeting-notes"] });
  expect((await closeMeeting(r, id)).ok).toBe(true);
  return { r, id };
}
const held = async (r: Rig) =>
  [await marketingTalkHold(r.ports.store, CLIENT) ?? ""];
const say = async (r: Rig, id: string, who: string, settled: boolean) =>
  expect((await close((await moveOf(r, id, who)).host, id, settled))
    .ok).toBe(true);
const told = async (r: Rig, id: string, who: string) =>
  expect((await answer(r, id, who, "Said.")).ok).toBe(true);

/** `opener` refuses three answers of `other`, then the ruling. */
async function upward(r: Rig, id: string, opener: string,
  other: string, told1: boolean) {
  for (let n = 1; n <= 3; n += 1) {
    if (n > 1 || told1) await told(r, id, other);
    await say(r, id, opener, false);
  }
  await told(r, id, (await talkOf(r, id)).ruler!);
  for (const who of [opener, other]) await say(r, id, who, true);
  return talkOf(r, id);
}

async function decisions() {
  const a = await proposed();
  const block = await held(a.r);
  await confirmDecisions(a.r, a.id);
  const confirmed = (await talksOf(a.r, "meeting-decisions"))[0];
  const b = await proposed();
  const t = (await talksOf(b.r, "meeting-decisions"))
    .find((x) => x.asker === "copywriter")!;
  const third = await upward(b.r, t.id, "copywriter",
    "creative-director", false);
  return { block, confirmed, third };
}

async function acted() {
  const { r, id } = await proposed();
  await confirmDecisions(r, id);
  const t = (await talksOf(r, "meeting-action"))
    .find((x) => x.to === "copywriter")!;
  await told(r, t.id, "copywriter");
  return { r, id: t.id };
}

async function actions() {
  const a = await acted();
  const block = await held(a.r);
  await say(a.r, a.id, "creative-director", true);
  const confirmed = await talkOf(a.r, a.id);
  const b = await acted();
  await say(b.r, b.id, "creative-director", false);
  for (let n = 2; n <= 3; n += 1) {
    await told(b.r, b.id, "copywriter");
    await say(b.r, b.id, "creative-director", false);
  }
  await told(b.r, b.id, (await talkOf(b.r, b.id)).ruler!);
  for (const who of ["creative-director", "copywriter"]) {
    await say(b.r, b.id, who, true);
  }
  return { block, confirmed, third: await talkOf(b.r, b.id) };
}

/** A council run whose second seat answers its confirmations in turn. */
async function ran(answers: boolean[]) {
  const m = three();
  const real = m[1]!.ask.bind(m[1]);
  const chair = m[0]!.ask.bind(m[0]);
  let n = 0;
  m[1]!.ask = async (a) => a.prompt.startsWith("Confirm the ruling")
    ? { costUsd: 0, text: JSON.stringify({ confirm:
      answers[Math.min(n++, answers.length - 1)], words: "Said." }) }
    : real(a);
  m[0]!.ask = async (a) => a.prompt.startsWith("A seat objects")
    ? { costUsd: 0, text: '{"answer": "Weaker."}' }
    : a.prompt.startsWith("Rule on")
      ? { costUsd: 0, text: '{"ruling": "They stand."}' } : chair(a);
  let k = 0;
  const run = await marketingRunCouncil(input, m,
    { rng: () => ((k += 1) * 0.37) % 1, judge: "alpha" });
  const t = run.talks.find((x) => x.seat === "beta")!;
  return { run, talk: { ...t, asker: t.seat } };
}

async function council() {
  const refused = await ran([false, false, false, false]);
  return { block: [refused.run.refusedWhy ?? ""],
    confirmed: (await ran([true])).talk,
    third: (await ran([false, false, false, true])).talk };
}

describe("the meeting and council channels, probed", () => {
  it("meeting-decisions", async () => {
    expect(probeFaults("meeting-decisions", await decisions()))
      .toEqual([]);
  }, 30000);
  it("meeting-action", async () => {
    expect(probeFaults("meeting-action", await actions())).toEqual([]);
  }, 30000);
  it("council", async () => {
    expect(probeFaults("council", await council())).toEqual([]);
  }, 30000);
});
