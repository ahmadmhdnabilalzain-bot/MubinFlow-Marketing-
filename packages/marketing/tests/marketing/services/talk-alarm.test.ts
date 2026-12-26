// A late or wrong figure sent up to the operations manager is a talk:
// the operations manager answers in its own words, only the account
// manager ends it, three rounds go up, and until it is confirmed it holds
// the delivery and closing of its own order (org/talk-channels.json).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { MarketingAlarm, MarketingAlarmKind } from "@payroll/contract";
import {
  marketingAlarmTalkId, marketingAlarmUp, marketingFigureSteps,
  marketingLogEvent, marketingOpenJob, marketingTalkHold,
} from "../../../src/marketing";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import { CLIENT, PERIOD, m2aRig, runFor } from "./m2a-kit";
import { answer, call, close, talkOf, type Rig } from "./talk-kit";

const AT = "2026-12-06T09:00:00.000Z";
const AM = "account-manager";
const OM = "operations-manager";
const DID = "I moved the next two reels to the evening window.";

/** An alarm past its time, already sent up, with its talk made. */
async function sentUp(r: Rig, kind: MarketingAlarmKind = "post-behind",
  over: Partial<MarketingAlarm> = {}) {
  const a: MarketingAlarm = { client: CLIENT, kind, subject: "s1",
    raisedAt: AT, answerBy: AT, figures: "reach 30 of a median 100",
    clientWords: "A post did less than usual.", owner: AM,
    escalatedAt: AT, escalatedTo: OM, ...over };
  await r.ports.store.create(CLIENT, "alarm", a);
  await marketingAlarmUp(r.ports.store, a, AT);
  return { a, id: marketingAlarmTalkId(CLIENT, a) };
}

/** The operations manager answers on the figures step it holds. */
const acted = async (r: Rig, words = DID, kind = "post-behind") => {
  const h = await runFor(r, OM, "start", "escalation", 1, { key: "a1" });
  return call(h.host, "alarm_answer", { kind, subject: "s1",
    answer: { kind: "action", words } });
};

describe("an alarm sent up", () => {
  it("is a talk the account manager opened with the operations manager",
    async () => {
      const r = await m2aRig();
      const { id } = await sentUp(r);
      const t = await talkOf(r, id);
      expect(t).toMatchObject({ asker: AM, to: OM, state: "open" });
      expect(t.question).toContain("reach 30 of a median 100");
    });

  it("takes the operations manager's own words, and only the account "
    + "manager's confirmation ends it", async () => {
    const r = await m2aRig();
    const { id } = await sentUp(r);
    const got = await acted(r);
    expect(got.ok, got.message).toBe(true);
    expect(await talkOf(r, id)).toMatchObject({ state: "answered",
      answer: DID });
    // the operations manager cannot end it for the account manager
    const h = await runFor(r, OM, "start", "escalation", 1, { key: "a2" });
    const other = await call(h.host, "talk_close",
      { talk: id, settled: true, words: "Done." });
    expect(other.ok).toBe(false);
    const c = await close(r, id, AM, true, "Seen, I will check Friday.");
    expect(c.ok, c.message).toBe(true);
    expect((await talkOf(r, id)).state).toBe("confirmed");
  });

  it("goes to the manager above after three rounds, and both confirm",
    async () => {
      const r = await m2aRig();
      const { id } = await sentUp(r);
      await acted(r);
      for (let n = 1; n <= 3; n += 1) {
        const a = await close(r, id, AM, false, `Not yet ${n}.`);
        expect(a.ok, a.message).toBe(true);
        if (n < 3) await answer(r, id, OM, `Try ${n}.`);
      }
      const ruler = (await talkOf(r, id)).ruler!;
      expect(ruler).toBe("managing-director");
      await answer(r, id, ruler, "Keep the evening slot.");
      await close(r, id, AM, true);
      await close(r, id, OM, true);
      expect((await talkOf(r, id)).state).toBe("confirmed");
    });

  it("is made again after a crash, once", async () => {
    const r = await m2aRig();
    const { a, id } = await sentUp(r);
    await marketingAlarmUp(r.ports.store, a, AT);
    await acted(r);
    await marketingAlarmUp(r.ports.store, a, AT);
    expect((await talkOf(r, id)).state).toBe("answered");
  });

  it("still waits for an answer when its cause went away", async () => {
    const r = await m2aRig();
    const { id } = await sentUp(r, "days-not-read", { closedAt: AT });
    const steps = await marketingFigureSteps(r.ports.store, CLIENT,
      PERIOD, AT);
    expect(steps.map((s) => s.by)).toContain(OM);
    const got = await acted(r, "The day was read, nothing is owed.",
      "days-not-read");
    expect(got.ok, got.message).toBe(true);
    expect((await talkOf(r, id)).state).toBe("answered");
  });

  it("is no talk, and no step, when it closed before it went up",
    async () => {
      const r = await m2aRig();
      await r.ports.store.create(CLIENT, "alarm", { client: CLIENT,
        kind: "post-behind", subject: "s1", raisedAt: AT, answerBy: AT,
        figures: "f", clientWords: "w.", owner: AM, closedAt: AT });
      const steps = await marketingFigureSteps(r.ports.store, CLIENT,
        PERIOD, AT);
      expect(steps.filter((s) => s.artifact === "escalation")).toEqual([]);
    });

  it("keeps its own order open until confirmed, and no other order",
    async () => {
      const r = await m2aRig();
      const env = { store: r.ports.store, now: () => AT };
      await r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
        number: "C-0007", strict: false, createdAt: AT });
      const job = async (order: string) => {
        const j = await marketingOpenJob(env, { client: CLIENT,
          kind: "website", title: "Site", order,
          by: { kind: "agent", id: OM } });
        if (!j.ok) throw new Error(j.message);
        return j.job.number;
      };
      const [one, two] = [await job("ord-1"), await job("ord-2")];
      const delivered = (n: string) => marketingLogEvent(env, {
        client: CLIENT, job: n, kind: "delivered", what: "Delivered.",
        by: { kind: "agent", id: OM } });
      const { id } = await sentUp(r, "post-behind", { jobNumber: one });
      expect((await talkOf(r, id)).jobNumber).toBe(one);
      const held = await delivered(one);
      expect(!held.ok && held.message).toContain("not confirmed");
      expect(await marketingTalkHold(r.ports.store, CLIENT, two))
        .toBeNull();
      await acted(r);
      await close(r, id, AM, true);
      expect((await delivered(one)).ok).toBe(true);
    });

  it("holds no order where its subject has none", async () => {
    const r = await m2aRig();
    await sentUp(r, "grant-lapse");
    expect(await marketingTalkHold(r.ports.store, CLIENT, "C-0007-J001"))
      .toBeNull();
    expect(await marketingTalkHold(r.ports.store, CLIENT))
      .toContain("not confirmed");
  });

  it("is asked only at delivery and closing, never at posting", () => {
    const dir = path.resolve(__dirname, "../../../src/marketing/services");
    const callers = fs.readdirSync(dir).filter((f) => /marketingTalkHold\(/
      .test(fs.readFileSync(path.join(dir, f), "utf8"))).sort();
    expect(callers).toEqual(["job.ts", "talks.ts", "zip-deliver.ts"]);
  });

  it("passes the channel's probe", async () => {
    const one = await m2aRig();
    const { id } = await sentUp(one);
    await acted(one);
    const block = [await marketingTalkHold(one.ports.store, CLIENT) ?? ""];
    await close(one, id, AM, true);
    const two = await m2aRig();
    const t = await sentUp(two);
    await acted(two);
    for (let n = 1; n <= 3; n += 1) {
      await close(two, t.id, AM, false, `Not yet ${n}.`);
      if (n < 3) await answer(two, t.id, OM, `Try ${n}.`);
    }
    await answer(two, t.id, "managing-director", "Keep the slot.");
    await close(two, t.id, AM, true);
    await close(two, t.id, OM, true);
    expect(probeFaults("alarm-up", { block,
      confirmed: await talkOf(one, id),
      third: await talkOf(two, t.id) })).toEqual([]);
  });
});
