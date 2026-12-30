// Review points, overrides and returns are talks that end only on the
// opener's confirmation, through the real tool host.
import { changed } from "../change-parts";
import { describe, expect, it } from "vitest";
import { marketingConsultSteps } from "../../../src/marketing";
import { CLIENT, PERIOD } from "./m2a-kit";
import { filedNo } from "./no-after-ruling";
import {
  MAKER, REF, REVIEWER, SIGNER, block, decide, hold, moveOf, note, review,
  major, revise, rigB, seat, statusOf, talks,
} from "./talk-share-b-kit";

const ok = (a: { ok: boolean; message: string }) =>
  expect(a.ok, a.message).toBe(true);
const no = (a: { ok: boolean; message: string }, words: string) => {
  expect(a.ok).toBe(false);
  expect(a.message).toContain(words);
};

describe("review point: the reviewer closes each point and note", () => {
  it("opens a talk a point, holds delivery, frees it on closes",
    async () => {
      const r = await rigB();
      ok(await review(r, 1, { points: [block("p-1"), note("p-2")] }));
      const open = await talks(r, "review-point");
      expect(open.map((t) => [t.asker, t.to, t.state])).toEqual(
        [[REVIEWER, MAKER, "open"], [REVIEWER, MAKER, "open"]]);
      expect(await hold(r)).toContain(MAKER);
      ok(await decide(r, 1, "return", { items: ["Say the budget."] }));
      // a note is answered too, taken or not
      no(await revise(r, 2, ["p-1", "s1-1"]), "p-2");
      ok(await revise(r, 2, ["p-1", "p-2", "s1-1"]));
      expect((await talks(r, "review-point")).map((t) => t.state))
        .toEqual(["answered", "answered"]);
      no(await review(r, 2, { closes: [{ point: "p-1",
        how: "fixed", words: "Seen in this version." }] }), "p-2");
      ok(await review(r, 2, { closes: [{ point: "p-1", how: "fixed",
        words: "Seen in this version." },
        { point: "p-2", how: "fixed", words: "Seen in this version." }] }));
      expect((await talks(r, "review-point")).map((t) => t.state))
        .toEqual(["confirmed", "confirmed"]);
    });

  it("asks again when a point is kept, and nobody closes for another",
    async () => {
      const r = await rigB();
      ok(await review(r, 1, { points: [block("p-1")] }));
      ok(await decide(r, 1, "return", { items: ["Say the budget."] }));
      ok(await revise(r, 2, ["p-1", "s1-1"]));
      const [t] = await talks(r, "review-point");
      const signer = await seat(r, SIGNER, "sign-off", 2);
      no(await signer("talk_close", { talk: t!.id, settled: true,
        words: "Fine." }), "not a talk of yours");
      ok(await review(r, 2, { closes: [{ point: "p-1",
        how: "not-fixed", words: "Seen in this version." }] }));
      const [again] = await talks(r, "review-point");
      expect(again!.state).toBe("open");
      expect(await hold(r)).toContain(again!.id);
    });

  it("gives a carried reviewer one task, up after three rounds, ended",
    async () => {
      const r = await rigB();
      ok(await review(r, 1, { points: [note("p-2")],
        touches: ["kpiTree"] }));
      ok(await decide(r, 1, "return", { items: ["Say the budget."] }));
      ok(await revise(r, 2, ["p-2", "s1-1"]));
      const [t] = await talks(r, "review-point");
      expect(t!.state).toBe("answered");
      for (let n = 1; n <= 3; n += 1) {
        const mine = await moveOf(r, t!.id, REVIEWER);
        no(await mine.call("task_update", { task: mine.task.id,
          status: "done" }), t!.id);
        ok(await mine.call("talk_close", { talk: t!.id, settled: false,
          words: `Not yet ${n}.` }));
        if (n === 3) break;
        const maker = await moveOf(r, t!.id, MAKER);
        ok(await maker.call("consult_answer", { consult: t!.id,
          answer: `Answer ${n}.` }));
      }
      const up = (await talks(r, "review-point"))[0]!;
      const ruler = up.ruler!;
      expect(ruler).toBeDefined();
      ok(await (await moveOf(r, t!.id, ruler)).call("consult_answer",
        { consult: t!.id, answer: "It stands as written.",
          stands: true }));
      for (const who of [REVIEWER, MAKER]) {
        let side = await moveOf(r, t!.id, who);
        if (who === REVIEWER) {
          await filedNo(r.ports.store, CLIENT, t!.id, who, "No.",
            await side.call("talk_close",
              { talk: t!.id, settled: false, words: "No." }));
          ok(await (await moveOf(r, t!.id, ruler)).call("consult_answer",
            { consult: t!.id, answer: "It stands.", stands: true }));
          side = await moveOf(r, t!.id, who);
        }
        ok(await side.call("talk_close",
          { talk: t!.id, settled: true, words: "I have the ruling." }));
      }
      expect((await talks(r, "review-point"))[0]!.state).toBe("confirmed");
    });

  it("takes up the reviewer's lost task", async () => {
    const r = await rigB();
    ok(await review(r, 1, { points: [note("p-2"), note("p-3")],
      touches: ["kpiTree"] }));
    ok(await decide(r, 1, "return", { items: ["Say the budget."] }));
    ok(await revise(r, 2, ["p-2", "p-3", "s1-1"]));
    const [a, b] = await talks(r, "review-point");
    expect(a!.askerTask).toBe(b!.askerTask); // one short task for both
    const t = await r.ports.store.get(CLIENT, "task", a!.askerTask);
    if (t.ok) {
      await r.ports.store.replace(CLIENT, "task",
        { ...t.record, state: "failed" }, t.version);
    }
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      PERIOD);
    expect(steps.filter((s) => s.by === REVIEWER)).toHaveLength(1);
    // closing one of two does not end the task of the other
    const mine = await moveOf(r, a!.id, REVIEWER);
    ok(await mine.call("talk_close", { talk: a!.id, settled: true,
      words: "Taken." }));
    const after = await r.ports.store.get(CLIENT, "task", a!.askerTask);
    expect(after.ok && after.record.state).not.toBe("done");
    ok(await mine.call("talk_close", { talk: b!.id, settled: true,
      words: "Taken." }));
    const end = await r.ports.store.get(CLIENT, "task", a!.askerTask);
    expect(end.ok && end.record.state).toBe("done");
  });

  it("leaves a record from before talks blocking nothing", async () => {
    const r = await rigB();
    await r.ports.store.create(CLIENT, "consult", { id: "old-rp",
      client: CLIENT, asker: REVIEWER, to: MAKER, askerTask: "t-a",
      consultTask: "t-b", n: 1, question: "p-1: old.", channel:
      "review-point", state: "open", askedAt: "2026-12-01T00:00:00Z" });
    expect(await hold(r)).toBeNull();
  });
});

describe("override: the reviewer passed over has the decision", () => {
  it("tells the reviewer and waits for it to confirm", async () => {
    const r = await rigB();
    ok(await review(r, 1, { points: [note("p-2")] }));
    ok(await decide(r, 1, "pass", { items: [{ item: "Kept for later.",
      point: "p-2" }] }));
    expect(await statusOf(r, 1)).toBe("signed-off");
    expect(await talks(r, "review-point")).toEqual([]);
    const [t] = await talks(r, "override");
    expect([t!.asker, t!.to, t!.state]).toEqual(
      [REVIEWER, SIGNER, "answered"]);
    expect(t!.answer).toContain("Kept for later.");
    expect(await hold(r)).toContain(t!.id);
    const mine = await moveOf(r, t!.id, REVIEWER);
    expect(mine.task.todo).toContain("Kept for later.");
    no(await mine.call("talk_close", { talk: t!.id, settled: false,
      words: "No." }), "confirm having the decision");
    ok(await mine.call("talk_close", { talk: t!.id, settled: true,
      words: "I have it." }));
    expect(await hold(r)).toBeNull();
  });
  it("takes up the lost task of an override", async () => {
    const r = await rigB();
    ok(await review(r, 1, { points: [note("p-2")] }));
    ok(await decide(r, 1, "pass", { items: [{ item: "Later.",
      point: "p-2" }] }));
    const [t] = await talks(r, "override");
    const task = await r.ports.store.get(CLIENT, "task", t!.askerTask);
    if (task.ok) {
      await r.ports.store.replace(CLIENT, "task",
        { ...task.record, state: "failed" }, task.version);
    }
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      PERIOD);
    expect(steps.map((s) => [s.key, s.by])).toContainEqual(
      [t!.id, REVIEWER]);
  });
});

describe("return: the signer says of each reason", () => {
  const twoReasons = async () => {
    const r = await rigB();
    ok(await decide(r, 1, "return",
      { items: ["Say the budget.", "Name the channel."] }));
    return r;
  };
  it("opens a talk a reason, answered by the maker's version",
    async () => {
      const r = await twoReasons();
      expect((await talks(r, "return")).map((t) => [t.asker, t.to,
        t.state])).toEqual([[SIGNER, MAKER, "open"],
        [SIGNER, MAKER, "open"]]);
      expect(await hold(r)).toContain(MAKER);
      ok(await revise(r, 2, ["s1-1", "s1-2"]));
      expect(await hold(r)).toContain(SIGNER);
    });
  it("refuses a return that leaves a reason unsaid", async () => {
    const r = await twoReasons();
    ok(await revise(r, 2, ["s1-1", "s1-2"]));
    ok(await review(r, 2, {}));
    no(await decide(r, 2, "return", { items: ["Say it again."] }),
      "s1-1");
    ok(await decide(r, 2, "return", { items: ["Say it again."], closes: [
      { point: "s1-1", how: "not-fixed", words: "Seen in this version." },
      { point: "s1-2", how: "fixed", words: "Seen in this version." }] }));
    const by = Object.fromEntries((await talks(r, "return")).map(
      (t) => [t.question.split(":")[0], t.state]));
    expect(by).toMatchObject({ "s1-1": "open", "s1-2": "confirmed" });
  });
  it("goes up after three rounds not settled, and ends", async () => {
    const r = await twoReasons();
    ok(await revise(r, 2, ["s1-1", "s1-2"]));
    ok(await review(r, 2, {}));
    let open = ["s1-1"];
    for (let v = 2; v <= 4; v += 1) {
      ok(await decide(r, v, "return", { items: [`Still ${v}.`],
        closes: open.map((point) => ({ point, how: "not-fixed",
          words: "Seen in this version." }))
          .concat(v === 2 ? [{ point: "s1-2", how: "fixed",
            words: "Seen in this version." }] : [])
          .concat(v > 2 ? [{ point: `s${v - 1}-1`, how: "fixed",
            words: "Seen in this version." }]
            : []) }));
      if (v === 4) break;
      ok(await revise(r, v + 1, [...open, `s${v}-1`]));
    }
    const t = (await talks(r, "return")).find(
      (x) => x.question.startsWith("s1-1"))!;
    expect(t.ruler).toBeDefined();
    ok(await (await moveOf(r, t.id, t.ruler!)).call("consult_answer",
      { consult: t.id, answer: "Enough as it is.", stands: true }));
    for (const who of [SIGNER, MAKER]) {
      ok(await (await moveOf(r, t.id, who)).call("talk_close",
        { talk: t.id, settled: true, words: "I have the ruling." }));
    }
    expect((await talks(r, "return")).find((x) => x.id === t.id)!.state)
      .toBe("confirmed");
  });
  it("is settled by the signer's pass, by no one else", async () => {
    const r = await twoReasons();
    ok(await revise(r, 2, ["s1-1", "s1-2"]));
    ok(await review(r, 2, {}));
    const t = (await talks(r, "return"))[0]!;
    const maker = await seat(r, MAKER, "submit", 2);
    no(await maker("talk_close", { talk: t.id, settled: true,
      words: "Done." }), "not a talk of yours");
    ok(await decide(r, 2, "pass", { closes: ["s1-1", "s1-2"].map((point) =>
      ({ point, how: "fixed", words: "Seen in this version." })) }));
    expect((await talks(r, "return")).map((x) => x.state))
      .toEqual(["confirmed", "confirmed"]);
    expect(await hold(r)).toBeNull();
  });
  it("counts the approver's return as a signer's", async () => {
    const r = await rigB();
    await major(r);
    ok(await review(r, 1, {}));
    ok(await decide(r, 1, "pass"));
    const md = await seat(r, "managing-director", "approve", 1);
    ok(await md("signoff_decide", { ref: REF(1), kind: "approval",
      decision: "return", openItems: changed([{ item: "Cut the budget.",
        owner: MAKER }]) }));
    const [t] = await talks(r, "return");
    expect([t!.asker, t!.to]).toEqual(["managing-director", MAKER]);
    ok(await revise(r, 2, ["s1-1"]));
    expect(await hold(r)).toContain("managing-director");
  });
});
