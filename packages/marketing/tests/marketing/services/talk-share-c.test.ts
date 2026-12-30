// Share C of the closed loop: a meeting closes only when each attendee
// has confirmed its decisions (or recorded dissent), and each action is
// done only when the chair has confirmed the owner's report.
import { describe, expect, it } from "vitest";
import { MarketingCouncilRun } from "@payroll/contract";
import {
  marketingConsultSteps, marketingRunCouncil, marketingTalkHold,
} from "../../../src/marketing";
import { input, member, three } from "../council-kit";
import {
  ACTIONS, CLIENT, PERIOD, answer, callIdeas, close, closeMeeting,
  confirmDecisions, confirmed, hold, meetingOf, meetingRig, moveOf,
  setTask, talkOf, talksOf, tasksOf, walk, type Rig,
} from "./mt1-kit";
import { filedNo } from "./no-after-ruling";
import { proposed, rig, run, says, seeded } from "./talk-probes-c";

describe("meeting decisions: each attendee confirms", () => {
  it("keeps the record open, holds delivery, then closes it", async () => {
    const r = await rig();
    const id = await proposed(r);
    expect((await meetingOf(r, id)).state).toBe("open");
    expect(await tasksOf(r, "meeting-action")).toHaveLength(0);
    const open = await talksOf(r, "meeting-decisions");
    expect(open).toHaveLength(3);
    expect(await hold(r)).toContain(open[0]!.id);
    await confirmDecisions(r, id, ["copywriter", "graphic-designer"]);
    expect((await meetingOf(r, id)).state).toBe("open");
    await confirmDecisions(r, id, ["social-media-manager"]);
    const m = await meetingOf(r, id);
    expect(m.state).toBe("closed");
    expect(m.closed?.dissent).toEqual([]);
    expect(await tasksOf(r, "meeting-action"))
      .toHaveLength(ACTIONS.length);
  });

  it("lets no one confirm for another", async () => {
    const r = await rig();
    await proposed(r);
    const [first, second] = await talksOf(r, "meeting-decisions");
    const other = await moveOf(r, second!.id, second!.asker);
    const a = await close(other.host, first!.id, true);
    expect(a.ok).toBe(false);
    expect((await talkOf(r, first!.id)).state).toBe("answered");
  });

  it("records dissent, which the chair answers and the attendee "
    + "confirms", async () => {
    const r = await rig();
    const id = await proposed(r);
    const t = (await talksOf(r, "meeting-decisions")).find((x) =>
      x.asker === "copywriter")!;
    const d = await close((await moveOf(r, t.id, "copywriter")).host,
      t.id, false, "I prefer the first route.");
    expect(d.ok, d.message).toBe(true);
    expect((await answer(r, t.id, "creative-director",
      "Second route, for the deadline.")).ok).toBe(true);
    await confirmDecisions(r, id);
    const m = await meetingOf(r, id);
    expect(m.state).toBe("closed");
    expect(m.closed?.dissent).toEqual([{ attendee: "copywriter",
      why: "I prefer the first route." }]);
  });

  it("records a dissent of two lines whole", async () => {
    const r = await rig();
    const id = await proposed(r);
    const t = (await talksOf(r, "meeting-decisions")).find((x) =>
      x.asker === "copywriter")!;
    const two = "I prefer the first route.\nIt fits the deadline.";
    const d = await close((await moveOf(r, t.id, "copywriter")).host,
      t.id, false, two);
    expect(d.ok, d.message).toBe(true);
    expect((await answer(r, t.id, "creative-director", "No.\nWhy."))
      .ok).toBe(true);
    await confirmDecisions(r, id);
    const m = await meetingOf(r, id);
    expect(m.state).toBe("closed");
    expect(m.closed?.dissent).toEqual([{ attendee: "copywriter",
      why: two }]);
  });

  it("goes up after three rounds, ends on the ruling", async () => {
    const r = await rig();
    await proposed(r);
    const t = (await talksOf(r, "meeting-decisions")).find((x) =>
      x.asker === "copywriter")!;
    for (let n = 1; n <= 3; n += 1) {
      const host = (await moveOf(r, t.id, "copywriter")).host;
      expect((await close(host, t.id, false, `No ${n}.`)).ok).toBe(true);
      if (n < 3) {
        await answer(r, t.id, "creative-director", `Yes ${n}.`);
      }
    }
    const ruler = (await talkOf(r, t.id)).ruler!;
    expect(ruler).toBeDefined();
    expect((await answer(r, t.id, ruler, "Second route.")).ok).toBe(true);
    for (const who of ["copywriter", "creative-director"]) {
      let host = (await moveOf(r, t.id, who)).host;
      if (who === "copywriter") {
        await filedNo(r.ports.store, CLIENT, t.id, who, "Still no.",
          await close(host, t.id, false, "Still no."));
        expect((await answer(r, t.id, ruler, "It stands.")).ok).toBe(true);
        host = (await moveOf(r, t.id, who)).host;
      }
      expect((await close(host, t.id, true)).ok).toBe(true);
    }
    expect((await talkOf(r, t.id)).state).toBe("confirmed");
  });

  it("takes up a confirmation whose run was lost", async () => {
    const r = await rig();
    await proposed(r);
    const t = (await talksOf(r, "meeting-decisions"))[0]!;
    await setTask(r, t.askerTask, "failed");
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      PERIOD);
    expect(steps.map((s) => [s.key, s.by])).toContainEqual([t.id, t.asker]);
  });

  it("refuses a second close while the attendees decide", async () => {
    const r = await rig();
    const id = await proposed(r);
    const again = await closeMeeting(r, id);
    expect(again.ok).toBe(false);
  });
});

describe("meeting actions: the chair confirms the report", () => {
  const acted = async (r: Rig) => {
    const id = await proposed(r);
    await confirmDecisions(r, id);
    return (await talksOf(r, "meeting-action")).find((x) =>
      x.to === "copywriter")!;
  };

  it("holds the owner's finish until reported, then delivery until "
    + "confirmed", async () => {
    const r = await rig();
    const t = await acted(r);
    const own = await moveOf(r, t.id, "copywriter");
    const early = await own.host.call("task_update",
      { client: CLIENT, task: own.task.id, status: "done" }) as
      { ok: boolean; message: string };
    expect(early.ok).toBe(false);
    expect(early.message).toContain("consult_answer");
    expect((await answer(r, t.id, "copywriter", "Three headlines."))
      .ok).toBe(true);
    expect(await hold(r)).toContain(t.id);
    const chair = await moveOf(r, t.id, "creative-director");
    expect((await close(chair.host, t.id, true)).ok).toBe(true);
    expect((await talkOf(r, t.id)).state).toBe("confirmed");
  });

  it("takes up a report whose action task ended without one", async () => {
    const r = await rig();
    const t = await acted(r);
    await setTask(r, t.consultTask, "done");
    await walk(r);
    expect((await talkOf(r, t.id)).state).toBe("confirmed");
  });
});

describe("through the orchestrator", () => {
  it("ends every talk confirmed and holds nothing", async () => {
    const r = await meetingRig();
    const { id } = await callIdeas(r);
    const w = await walk(r);
    expect(w.ok).toBe(true);
    expect((await meetingOf(r, id)).state).toBe("closed");
    expect(await confirmed(r)).toBe(true);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
  it("withheld, the meeting stays open and delivery held", async () => {
    const r = await meetingRig(undefined, { withhold: true });
    const { id } = await callIdeas(r);
    await walk(r);
    expect((await meetingOf(r, id)).state).toBe("open");
    expect(await marketingTalkHold(r.ports.store, CLIENT))
      .toContain("waits for");
  });
});

describe("council: each seat confirms the chair's ruling", () => {
  it("refuses an agreed record that carries no talk", async () => {
    const r = await run();
    expect(r.status, r.refusedWhy).toBe("accepted");
    expect(MarketingCouncilRun.safeParse({ ...r, talks: [] }).success)
      .toBe(false);
    expect(MarketingCouncilRun.safeParse({ ...r, talks: [],
      status: "refused", refusedWhy: "stopped" }).success).toBe(true);
  });
  const talk = (r: MarketingCouncilRun, seat = "beta") =>
    r.talks!.find((t) => t.seat === seat)!;

  it("ends each other seat's talk confirmed by that seat", async () => {
    const r = await run();
    expect(r.status).toBe("accepted");
    expect(r.talks!.map((t) => t.seat).sort()).toEqual(["beta", "gamma"]);
    for (const t of r.talks!) {
      expect(t.state).toBe("confirmed");
      expect(t.turns.at(-1)).toMatchObject({ by: t.seat, kind: "confirm" });
    }
  });
  it("lets the chair answer an objection, then the seat confirms",
    async () => {
      const r = await run(says([false, true]));
      expect(r.status).toBe("accepted");
      expect(talk(r).turns.map((x) => x.kind))
        .toEqual(["event", "answer", "again", "answer", "confirm"]);
    });
  it("goes up after three objections and both confirm the ruling",
    async () => {
      const r = await run(says([false, false, false, true]));
      expect(r.status).toBe("accepted");
      expect(talk(r).turns.slice(-3).map((x) => x.kind))
        .toEqual(["ruling", "confirm", "confirm"]);
      expect(talk(r).turns.at(-3)!.by).toBe("managing-director");
    });
  it("is held where the director has no seat: the chair never rules",
    async () => {
      const r = await marketingRunCouncil(input,
        says([false, false, false, true]), { rng: seeded(),
          judge: "alpha" });
      expect(r.status).toBe("refused");
      expect(talk(r).turns.map((x) => x.kind)).not.toContain("ruling");
    });
  it("refuses the run while a seat has not confirmed", async () => {
    const r = await run(says([false, false, false, false]));
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toContain("beta");
    expect(MarketingCouncilRun.safeParse({ ...r, status: "accepted",
      refusedWhy: undefined }).success).toBe(false);
  });
  it("files the ruling as the chair's own speech", async () => {
    const r = await run(says([true]));
    const [first, second] = talk(r).turns;
    expect(first).toMatchObject({ kind: "event",
      text: "The chair ruled on this seat's points." });
    expect(second).toMatchObject({ by: "alpha", kind: "answer" });
  });
  it("keeps a no to the final ruling, and stays unconfirmed", async () => {
    const r = await run(says([false, false, false, false]));
    expect(talk(r).turns.at(-1)).toMatchObject({ kind: "again" });
    expect(talk(r).state).not.toBe("confirmed");
  });
  it("takes up a lost seat with a fresh member of the seat", async () => {
    const m = says([new Error("lost")]);
    m[1]!.renew = () => three()[1]!;
    const r = await run(m);
    expect(r.status).toBe("accepted");
    expect(talk(r).state).toBe("confirmed");
  });
  it("chairs with a sitting seat where the judge's dropped out",
    async () => {
      const m = [member("alpha", { fail: "review" }), member("beta", {
        vendor: "google" }), member("gamma"), member("delta")];
      const real = m[2]!.ask.bind(m[2]);
      let objected = false;
      m[2]!.ask = async (q) => {
        if (q.prompt.startsWith("A seat objects")) {
          return { costUsd: 0, text: '{"answer": "Not taken: weaker."}' };
        }
        return real(q);
      };
      const delta = m[3]!.ask.bind(m[3]);
      m[3]!.ask = async (q) => {
        if (!q.prompt.startsWith("Confirm the ruling") || objected) {
          return delta(q);
        }
        objected = true;
        return { costUsd: 0,
          text: '{"confirm": false, "words": "Mine was better."}' };
      };
      const beta = m[1]!.ask.bind(m[1]);
      m[1]!.ask = async (q) => q.prompt.startsWith("A seat objects")
        ? { costUsd: 0, text: '{"answer": "Not taken: weaker."}' }
        : beta(q);
      const r = await marketingRunCouncil(input, m, { rng: seeded(),
        judge: "alpha", ownerJudged: true });
      expect(r.status, r.refusedWhy).toBe("accepted");
      expect(r.talks!.map((t) => t.seat)).not.toContain("alpha");
      expect(r.talks!.map((t) => `${t.seat} ${t.state}`).sort())
        .toEqual(["delta confirmed", "gamma confirmed"]);
      expect(r.seats[0]!.failures).not.toEqual([]);
      expect(r.talks!.find((t) => t.seat === "delta")!.turns.map((t) =>
        t.kind)).toContain("again");
    });
});
