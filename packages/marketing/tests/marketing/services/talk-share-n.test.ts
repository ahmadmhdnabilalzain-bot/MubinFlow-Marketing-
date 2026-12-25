// Share N's five channels, run for real: intake-review, attempt-judge,
// floor-judge, arabic-approve, reader-panel. For each: the three ways
// of the talk list, then what the three ways do not show: nobody
// confirms for another, a lost run is taken up again, and records made
// before talks still read.
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkMemory,
} from "@payroll/engine/marketing";
import {
  MarketingConsult, MarketingFloorVerdict, marketingVerdictCounts,
} from "@payroll/contract";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import { marketingTalkHold } from "../../../src/marketing";
import {
  marketingFloorTalkId,
} from "../../../src/marketing/services/talks-n-judge";
import { CLIENT, m2aRig } from "./m2a-kit";
import { ask, judge, make } from "./mk-kit";
import {
  call, close, done, moveOf, talkOf, type Rig,
} from "./talk-kit";
import {
  ATTEMPT_JUDGE, ATTEMPT_MAKER, arabicRun, floorRound, INTAKE_RULER,
  intakeRound, intakeTalk, N_PROBES, panelRun, refusedAttempt, remake,
  RULER,
} from "./talk-n-probes";

const AT = "2026-12-17T09:00:00.000Z";

describe("share N channels block, confirm and go up", () => {
  it.each(Object.entries(N_PROBES))("%s", async (id, probe) => {
    expect(probeFaults(id, await probe())).toEqual([]);
  }, 30000);
});

describe("intake-review", () => {
  it("holds the brief and delivery until the reviewer passes it",
    async () => {
      const r = await m2aRig();
      expect((await intakeRound(r, false, 1)).enough).toBe(false);
      expect(await marketingTalkHold(r.ports.store, CLIENT))
        .toContain("account-manager with client-onboarding");
      const next = await intakeRound(r, true, 2);
      // the reviewer is told what is still open
      expect(next.open[0]).toContain("no audience");
      expect(next).toMatchObject({ enough: true, held: null });
      expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
    });
  it("goes on with what the ruling says once the third round ends",
    async () => {
      const r = await m2aRig();
      let last = await intakeRound(r, false, 1, INTAKE_RULER);
      for (let n = 2; n <= 4; n += 1) {
        last = await intakeRound(r, false, n, INTAKE_RULER);
      }
      expect(last).toMatchObject({ enough: true, held: null });
      expect((await intakeTalk(r)).state).toBe("confirmed");
    });
  it("takes a lost ruling up on the next turn", async () => {
    const r = await m2aRig();
    for (let n = 1; n <= 3; n += 1) await intakeRound(r, false, n);
    const lost = { ...INTAKE_RULER,
      have: async () => { throw new Error("the run stopped"); } };
    await expect(intakeRound(r, false, 4, lost)).rejects.toThrow();
    expect((await intakeTalk(r)).state).not.toBe("confirmed");
    expect(await marketingTalkHold(r.ports.store, CLIENT)).not.toBeNull();
    await intakeRound(r, false, 5, INTAKE_RULER);
    expect((await intakeTalk(r)).state).toBe("confirmed");
  });
});

describe("attempt-judge", () => {
  it("keeps the reviewer's task and the order open until it confirms",
    async () => {
      const a = await refusedAttempt();
      const rig = a.r as never as Rig;
      const c = await talkOf(rig, a.id);
      expect(c).toMatchObject({ asker: ATTEMPT_JUDGE, to: ATTEMPT_MAKER,
        state: "open" });
      const q = await moveOf(rig, a.id, ATTEMPT_JUDGE);
      const early = await call(q.host, "task_update",
        { task: q.task.id, status: "done" });
      expect(early.ok).toBe(false);
      await remake(a.r, a.id);
      const after = await moveOf(rig, a.id, ATTEMPT_JUDGE);
      const gated = await done(after as never);
      expect(gated.message).toContain("talk_close");
      ask(await a.q.call("media_make", judge("still-one", 2, "accept")));
      expect((await talkOf(rig, a.id)).state).toBe("confirmed");
      expect(await marketingTalkHold(a.r.ports.store, CLIENT)).toBeNull();
    });
  it("lets the maker confirm nothing", async () => {
    const a = await refusedAttempt();
    const rig = a.r as never as Rig;
    await remake(a.r, a.id);
    const no = await close(rig, a.id, ATTEMPT_MAKER, true);
    expect(no.ok).toBe(false);
    expect((await talkOf(rig, a.id)).state).toBe("answered");
  });
  it("leaves the maker a queued task, so a lost run is taken up",
    async () => {
      const a = await refusedAttempt();
      const at = await moveOf(a.r as never as Rig, a.id, ATTEMPT_MAKER);
      expect(at.task).toMatchObject({ state: "queued",
        artifact: "consult", agent: ATTEMPT_MAKER });
      expect(at.task.todo).toContain("media_make");
    });
  it("closes the maker's task once answered, so nothing is made twice",
    async () => {
      const a = await refusedAttempt();
      const rig = a.r as never as Rig;
      const at = await moveOf(rig, a.id, ATTEMPT_MAKER);
      // the maker remakes from the task it was already in
      ask(await a.m.call("media_make", make("still-one", "key-own-2",
        { redo: { replaces: 1, why: "Cold light" } })));
      const now = await rig.ports.store.get(CLIENT, "task", at.task.id);
      expect(now.ok && now.record.state).toBe("done");
    });
});

describe("floor-judge", () => {
  it("does not count a pass while the talk is open", async () => {
    const talks = marketingTalkMemory();
    const first = await floorRound(1, 5, { talks });
    expect(first.talk).toMatchObject({ state: "open",
      asker: "creative-director", to: "web-developer" });
    expect(marketingVerdictCounts({ ...first, outcome: "pass" }))
      .toBe(false);
    const good = await floorRound(2, 9, { talks });
    expect(good.talk?.state).toBe("confirmed");
    expect(marketingVerdictCounts(good)).toBe(true);
  });
  it("sends a held piece up on the third judging", async () => {
    const talks = marketingTalkMemory();
    for (let n = 1; n <= 2; n += 1) {
      await floorRound(n, 5, { talks, seats: RULER });
    }
    const v = await floorRound(3, 5, { talks, seats: RULER });
    expect(v.outcome).toBe("held");
    expect(v.talk?.state).toBe("confirmed");
    expect(v.talk?.turns?.map((t) => t.kind)).toContain("ruling");
  });
  it("leaves a held talk open, by name, with no ruler's seat", async () => {
    const talks = marketingTalkMemory();
    for (let n = 1; n <= 2; n += 1) await floorRound(n, 5, { talks });
    const v = await floorRound(3, 5, { talks });
    expect(v.talk).toMatchObject({ ruler: "managing-director" });
    expect(v.talk?.state).not.toBe("confirmed");
  });
  it("confirms a piece that passes at once", async () => {
    const v = await floorRound(1, 9, {});
    expect(v.talk).toMatchObject({ state: "confirmed" });
    expect(v.talk?.turns?.map((t) => t.kind))
      .toEqual(["ask", "answer", "confirm"]);
  });
  it("never lets two long matters share a talk", () => {
    const long = "v".repeat(200);
    const ids = [`${long}a`, `${long}b`].map((s) =>
      marketingFloorTalkId("pair", s, "rival"));
    expect(new Set(ids).size).toBe(2);
    expect(marketingFloorTalkId("pair", "orb", "x")).toBe("pair:orb:x");
  });
  it("reads a verdict made before talks", async () => {
    const v = await floorRound(1, 9, {});
    const { talk: _t, ...old } = v;
    expect(MarketingFloorVerdict.safeParse(old).success).toBe(true);
    expect(marketingVerdictCounts(old)).toBe(true);
  });
});

describe("arabic-approve and reader-panel", () => {
  it("holds the Arabic text while its talk is not confirmed", async () => {
    const r = await arabicRun(["VERDICT: faults\nFAULT a: wrong"]);
    expect(r.approved).toBe(false);
    expect(r.record.talks?.[0]?.state).not.toBe("confirmed");
  });
  it("lets only the reader that refused confirm", async () => {
    const r = await arabicRun(
      ["VERDICT: faults\nFAULT a: wrong", "VERDICT: pass"]);
    const by = r.record.talks?.[0]?.turns
      ?.filter((t) => t.kind === "confirm").map((t) => t.by);
    expect(by).toEqual(["arabic-editor"]);
    const t = r.record.talks![0]!;
    expect(marketingTalkConfirm({ ...t, state: "answered" }, "copywriter",
      "done", AT).ok).toBe(false);
  });
  it("carries an open panel talk into the next reading", async () => {
    const talks = marketingTalkMemory();
    // the run is lost while the writer is at work
    await expect(panelRun(9, { talks, rewrite: async () => {
      throw new Error("the run stopped");
    } })).rejects.toThrow("stopped");
    const next = await panelRun(0, { talks, rewritten: true });
    expect(next.status).toBe("passed");
    expect(next.talks?.every((t) => t.state === "confirmed")).toBe(true);
  });
});

describe("old records", () => {
  it("a consult with no turns reads and holds nothing", async () => {
    const r = await m2aRig();
    const old = MarketingConsult.parse({ id: "old-1", client: CLIENT,
      asker: "copywriter", to: "marketing-strategist", askerTask: "t1",
      consultTask: "t2", n: 1, question: "Tone?", state: "open",
      askedAt: AT });
    await r.ports.store.create(CLIENT, "consult", old);
    const got = await r.ports.store.get(CLIENT, "consult", "old-1");
    expect(got.ok).toBe(true);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
});
