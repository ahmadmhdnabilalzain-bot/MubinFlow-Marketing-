// The probes of the review talks (org/talk-channels.json): each runs its
// channel blocked, confirmed by its opener and past the third round.
import { describe, expect, it } from "vitest";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import {
  MAKER, REVIEWER, SIGNER, block, decide, hold, moveOf, note, review,
  revise, rigB, talks, type Rig,
} from "./talk-share-b-kit";
import { RIG } from "./m2a-kit";

type Talk = Awaited<ReturnType<typeof talks>>[number];
const ok = (a: { ok: boolean; message: string }) =>
  expect(a.ok, a.message).toBe(true);
const say = async (r: Rig, t: Talk, who: string, tool: string,
  input: object) =>
  ok(await (await moveOf(r, t.id, who)).call(tool, input));
const close = (r: Rig, t: Talk, who: string, settled: boolean) =>
  say(r, t, who, "talk_close", { talk: t.id, settled, words: "Said." });
const answer = (r: Rig, t: Talk, who: string, flag = false) =>
  say(r, t, who, "consult_answer", { consult: t.id, answer: "Said.",
    // a ruling may not say the question back ("Said." is what was asked)
    ...(flag ? { answer: "Keep it as it is.", stands: true } : {}) });
const ruled = async (r: Rig, t: Talk, channel: string,
  sides: string[]) => {
  const ruler = (await talks(r, channel))
    .find((x) => x.id === t.id)!.ruler!;
  await answer(r, t, ruler, true);
  for (const who of sides) await close(r, t, who, true);
  return (await talks(r, channel)).find((x) => x.id === t.id);
};

async function reviewPoint() {
  const r = await rigB();
  ok(await review(r, 1, { points: [block("p-1")] }));
  ok(await decide(r, 1, "return", { items: ["Say the budget."] }));
  ok(await revise(r, 2, ["p-1", "s1-1"]));
  const held = [await hold(r) ?? ""];
  ok(await review(r, 2, { closes: [{ point: "p-1", how: "fixed",
    words: "Seen in this version." }] }));
  const confirmed = (await talks(r, "review-point"))[0];
  const s = await rigB();
  ok(await review(s, 1, { points: [note("p-2")], touches: ["kpiTree"] }));
  ok(await decide(s, 1, "return", { items: ["Say the budget."] }));
  ok(await revise(s, 2, ["p-2", "s1-1"]));
  const t = (await talks(s, "review-point"))[0]!;
  for (let n = 1; n <= 3; n += 1) {
    await close(s, t, REVIEWER, false);
    if (n < 3) await answer(s, t, MAKER);
  }
  const third = await ruled(s, t, "review-point", [REVIEWER, MAKER]);
  return { block: held, confirmed, third };
}

/** A decision cannot be refused: the reviewer confirms having it. */
async function override() {
  const r = await rigB();
  ok(await review(r, 1, { points: [note("p-2")] }));
  ok(await decide(r, 1, "pass",
    { items: [{ item: "Later.", point: "p-2" }] }));
  const t = (await talks(r, "override"))[0]!;
  const held = [await hold(r) ?? ""];
  await close(r, t, REVIEWER, true);
  return { block: held, confirmed: (await talks(r, "override"))[0] };
}

async function returned() {
  const two = async () => {
    const r = await rigB();
    ok(await decide(r, 1, "return",
      { items: ["Say the budget.", "Name the channel."] }));
    return r;
  };
  const r = await two();
  ok(await revise(r, 2, ["s1-1", "s1-2"]));
  const held = [await hold(r) ?? ""];
  ok(await review(r, 2, {}));
  ok(await decide(r, 2, "pass", { closes: ["s1-1", "s1-2"].map((point) =>
    ({ point, how: "fixed", words: "Seen in this version." })) }));
  const confirmed = (await talks(r, "return"))[0];
  const s = await two();
  ok(await revise(s, 2, ["s1-1", "s1-2"]));
  ok(await review(s, 2, {}));
  for (let v = 2; v <= 4; v += 1) {
    const closes = [{ point: "s1-1", how: "not-fixed",
      words: "Seen in this version." },
      ...(v === 2 ? [{ point: "s1-2", how: "fixed",
        words: "Seen in this version." }]
        : [{ point: `s${v - 1}-1`, how: "fixed",
          words: "Seen in this version." }])];
    ok(await decide(s, v, "return", { items: [`Still ${v}.`], closes }));
    if (v < 4) ok(await revise(s, v + 1, ["s1-1", `s${v}-1`]));
  }
  const t = (await talks(s, "return")).find(
    (x) => x.question.startsWith("s1-1"))!;
  const third = await ruled(s, t, "return", [SIGNER, MAKER]);
  return { block: held, confirmed, third };
}

describe("the review channels, probed", () => {
  it("review-point", async () => {
    expect(probeFaults("review-point", await reviewPoint())).toEqual([]);
  }, 30000);
  it("override", async () => {
    expect(probeFaults("override", await override(), 0)).toEqual([]);
  }, 30000);
  it("return", async () => {
    expect(probeFaults("return", await returned())).toEqual([]);
  }, 30000);
});

describe("a review talk names the order of the document", () => {
  it.each([["review-point", reviewPoint], ["override", override],
    ["return", returned]] as const)("%s", async (_id, probe) => {
    RIG.job = "C-0001-J001";
    try {
      expect((await probe()).confirmed!.jobNumber).toBe("C-0001-J001");
    } finally {
      delete RIG.job;
    }
  }, 30000);
});
