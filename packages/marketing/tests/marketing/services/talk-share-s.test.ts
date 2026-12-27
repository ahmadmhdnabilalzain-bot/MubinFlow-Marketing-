// Share S of the closed loop, through the real functions: a lesson
// decision, the check of a changed site, a support matter passed up.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentReviewed, marketingAnswerSupport,
  marketingConsultSteps, MARKETING_BUILD_REVIEWER,
} from "../../../src/marketing";
import { approved, ASK, propose, rig } from "./lesson-kit";
import { CLIENT } from "./m2a-kit";
import { answer, close, moveOf, talkOf, type Rig } from "./talk-kit";
import {
  buildWorld, drafts, hold, lessonTalk, only, ruled, supportTalk,
} from "./talk-kit-s";

const talks = async (r: Rig) => {
  const l = await r.ports.store.list(CLIENT, "consult");
  return l.ok ? l.records.map((x) => x.record) : [];
};
/** The talk is offered again after the run of `who` is lost. */
async function lost(r: Rig, id: string, who: string) {
  const c = await moveOf(r, id, who);
  const t = await r.ports.store.get(CLIENT, "task", c.task.id);
  if (t.ok) await r.ports.store.replace(CLIENT, "task",
    { ...t.record, state: "failed" }, t.version);
  const s = await marketingConsultSteps(r.ports.store, CLIENT,
    c.task.period);
  return s.filter((x) => x.key === id).map((x) => x.by);
}
const checker = { kind: "agent", id: MARKETING_BUILD_REVIEWER } as const;

describe("lesson: the proposer is told and confirms", () => {
  it("holds delivery until the proposer confirms", async () => {
    const { r, id } = await lessonTalk();
    const t = await talkOf(r, id);
    expect([t.asker, t.to, t.state])
      .toEqual(["creative-director", "account-manager", "answered"]);
    // nobody's speech is written by code: the opening is an event, and
    // the answer is the decider's own reason
    expect(t.turns!.map((x) => x.kind)).toEqual(["event", "answer"]);
    expect(t.question).toContain("approved");
    expect(t.answer).not.toContain("It is");
    expect(await hold(r)).toContain(id);
    expect((await close(r, id, "creative-director", true)).ok).toBe(true);
    expect(await hold(r)).toBe("");
  });
  it("is confirmed by nobody else, and taken up when lost", async () => {
    const { r, id } = await lessonTalk();
    const mine = await moveOf(r, id, "creative-director");
    const other = r.tools.forRun({ client: CLIENT,
      agent: "account-manager", task: { ...mine.task,
        agent: "account-manager" }, step: {} as never });
    expect(ASK(await other.call("talk_close", { client: CLIENT, talk: id,
      settled: true, words: "Fine." })).ok).toBe(false);
    expect((await talkOf(r, id)).state).toBe("answered");
    expect(await lost(r, id, "creative-director"))
      .toEqual(["creative-director"]);
  });
  it("tells an agent whose proposal joined the open one", async () => {
    const x = await rig();
    for (const who of ["creative-director", "account-manager"]) {
      const p = ASK(await (await x.as(who, "review"))
        .call("lesson_propose", propose() as never));
      expect(p.ok, p.message).toBe(true);
    }
    const [l] = x.lessons.list(CLIENT);
    const d = ASK(await (await x.as("managing-director", "show",
      "client-update")).call("lesson_decide", { client: CLIENT,
      id: l!.id, decision: "retire", reason: "not needed" }));
    expect(d.ok, d.message).toBe(true);
    expect((await talks(x.r)).map((t) => t.asker).sort())
      .toEqual(["account-manager", "creative-director"]);
  });
  it("opens nothing for a decider's own proposal", async () => {
    const x = await rig();
    await approved(x);
    const [l] = x.lessons.list(CLIENT);
    x.lessons.replace({ ...l!, proposedBy: "account-manager" });
    const before = (await talks(x.r)).length;
    await (await x.as("account-manager", "show", "client-update", CLIENT,
      2)).call("lesson_decide", { client: CLIENT, id: l!.id,
      decision: "retire", reason: "old" });
    expect((await talks(x.r))).toHaveLength(before);
  });
});

describe("build-review: a change asked is confirmed", () => {
  it("is confirmed by the reviewer's own pass", async () => {
    const w = await buildWorld();
    await w.made();
    expect(await talks(w.r)).toHaveLength(0);
    await w.ask("Larger phone number.");
    const t = await only(w.r, "build-review");
    expect([t.state, t.jobNumber]).toEqual(["open", w.k.job]);
    expect(await hold(w.r)).toContain(t.id);
    await w.made();
    expect((await talkOf(w.r, t.id)).state).toBe("answered");
    expect(await hold(w.r)).toContain(t.id);
    await marketingAdjustmentReviewed(w.env, w.k, checker, "approved", "Ok.");
    expect((await talkOf(w.r, t.id)).state).toBe("confirmed");
    expect(await hold(w.r)).toBe("");
  });
  it("counts a repeat of a verdict once", async () => {
    const w = await buildWorld();
    await w.made();
    await w.ask();
    await w.ask();
    expect((await only(w.r, "build-review")).turns).toHaveLength(1);
  });
  it("third round goes up; a pass cannot stand in for the maker",
    async () => {
      const w = await buildWorld();
      await w.made();
      await w.ask();
      for (let n = 1; n <= 3; n += 1) {
        await w.made();
        await w.ask(`Not yet ${n}.`);
      }
      const t = await only(w.r, "build-review");
      expect(t.ruler).toBeDefined();
      expect(await lost(w.r, t.id, t.ruler!)).toEqual([t.ruler]);
    });
  it("stays held while one side has not confirmed the ruling",
    async () => {
      const w = await buildWorld();
      await w.made();
      await w.ask();
      for (let n = 1; n <= 3; n += 1) {
        await w.made();
        await w.ask();
      }
      const id = (await only(w.r, "build-review")).id;
      const to = (await talkOf(w.r, id)).to;
      await ruled(w.r, id, to);
      expect(await hold(w.r)).toContain(id);
      await close(w.r, id, to, true);
      expect(await hold(w.r)).toBe("");
    });
});

describe("support: a matter passed up is confirmed back", () => {
  it("tells the passing seat what was done, and holds", async () => {
    const x = await supportTalk();
    const t = await only(x.r, "support");
    expect([t.asker, t.to]).toEqual([x.entry.seat, x.entry.escalatesTo]);
    expect(t.answer).toContain("We have sent it again.");
    expect(await hold(x.r)).toContain(t.id);
    expect(await lost(x.r, t.id, t.asker)).toEqual([t.asker]);
  });
  const mail = async (x: Awaited<ReturnType<typeof supportTalk>>) => {
    await marketingAnswerSupport(x.env, drafts(true));
    const m = await x.r.ports.store.list(CLIENT, "client-message",
      (y) => y.reason === "support-reply");
    return m.ok ? m.records.map((y) => y.record.text.en) : [m.message];
  };
  it.each([true, false])("writes to the client only once the passing seat "
    + "has confirmed (settled %s)", async (settled) => {
    const x = await supportTalk(settled);
    expect(await mail(x)).toEqual([]);
    const t = await only(x.r, "support");
    expect((await close(x.r, t.id, t.asker, true)).ok).toBe(true);
    expect((await mail(x))[0]).toContain("We have sent it again.");
    expect(await mail(x)).toHaveLength(1);
  });
  const spoken = (t: { turns?: { kind: string; text: string }[]
    | undefined }) => (t.turns ?? []).filter((x) => x.kind !== "event");
  it("to management: the passing seat reads all the client would",
    async () => {
      const x = await supportTalk(false);
      const t = await only(x.r, "support");
      const [said] = spoken(t).map((u) => u.text);
      expect(said).toMatch(/^We have sent it again\..*management/);
      expect(said).toContain("\nArabic: ");
    });
  it("asks a seat with no words on the clock, told after the third",
    async () => {
    let asked = 0;
    const x = await supportTalk(true, async (a) => {
      if (a.round === 1) {
        return { ok: true, en: "Passing it up.", ar: "أرفعه.",
          settled: false };
      }
      asked += 1;
      return { ok: true, en: " ", ar: " ", settled: true };
    });
    const rows = async () => {
      const l = await x.r.ports.store.list(CLIENT, "alarm");
      return l.ok ? l.records.map((y) => y.record.kind) : [];
    };
    const writer = async () => {
      asked += 1;
      return { ok: true as const, en: " ", ar: " ", settled: true };
    };
    expect([asked, await rows()]).toEqual([1, []]);
    for (const minute of [5, 10, 60]) {
      x.env.now = () => new Date(Date.parse("2026-12-06T09:00:00.000Z")
        + minute * 60_000).toISOString();
      await marketingAnswerSupport(x.env, writer);
    }
    expect([asked, await rows()]).toEqual([3, ["talk-held"]]);
    const sent = await x.r.ports.store.list(CLIENT, "client-message",
      (y) => y.reason === "support-reply");
    // the line that management decides goes with the row, once
    expect(sent.ok && sent.records).toHaveLength(1);
    expect((await only(x.r, "support")).state).toBe("open");
  });
  it("files no answer for a seat that drafted nothing", async () => {
    const x = await supportTalk(true, async (a) => a.round === 1
      ? { ok: true, en: "Passing it up.", ar: "أرفعه.", settled: false }
      : { ok: false, code: "over-cap", message: "over its cap" });
    for (let day = 7; day < 12; day += 1) {
      await marketingAnswerSupport({ ...x.env,
        now: () => `2026-12-${String(day).padStart(2, "0")}T09:00:00.000Z` },
      async () => ({ ok: false, code: "over-cap", message: "over" }));
    }
    const t = await only(x.r, "support");
    expect(spoken(t)).toEqual([]);
    expect(t.state).toBe("open");
    // the order holds, and the account manager is told once
    expect(await hold(x.r)).toContain(t.id);
    const got = await x.r.ports.store.list(CLIENT, "alarm");
    expect(got.ok && got.records.map((a) => [a.record.kind,
      a.record.owner])).toEqual([["talk-held", "account-manager"]]);
  });
  it("tells it once, a first seat's own reply too", async () => {
    const x = await supportTalk();
    await marketingAnswerSupport(x.env, drafts(true));
    expect(await talks(x.r)).toHaveLength(1);
    const y = await supportTalk(true, async () => ({ ok: true,
      en: "Here it is.", ar: "تفضل.", settled: true }));
    const [own] = await talks(y.r);
    expect([await talks(y.r).then((l) => l.length), own!.asker !== own!.to])
      .toEqual([1, true]);
  });
  it("the seat above asked again answers again", async () => {
    const x = await supportTalk();
    const t = await only(x.r, "support");
    await close(x.r, t.id, t.asker, false, "Was it opened?");
    expect((await answer(x.r, t.id, t.to, "Yes.\nArabic: نعم.")).ok).toBe(true);
    expect((await close(x.r, t.id, t.asker, true)).ok).toBe(true);
    expect(await hold(x.r)).toBe("");
  });
});
