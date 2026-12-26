// A change of a site ruled not to stand is acted on only by a build
// unlike every one judged before, handed to the reviewer by the code,
// and the reviewer's pass of it. A pass not accepted closes nothing.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentMade, marketingAdjustmentReviewed,
  marketingAnswerAlarm, MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER,
} from "../../../src/marketing";
import type { MarketingBuildMove } from
  "../../../src/marketing/services/talks-s";
import {
  marketingBuildTalk, type MarketingBuildMove,
} from "../../../src/marketing/services/talks-s";
import { buildWorld, hold, only } from "./talk-kit-s";

const OLD = "1".repeat(64);
const NEW = "2".repeat(64);
const maker = { kind: "agent", id: MARKETING_BUILD_MAKER } as const;
const checker = { kind: "agent", id: MARKETING_BUILD_REVIEWER } as const;

async function refused() {
  const w = await buildWorld();
  const made = async () => {
    const m = await marketingAdjustmentMade(w.env, w.k, maker, "Done.");
    expect(m.ok, m.ok ? "" : m.message).toBe(true);
  };
  const review = async (verdict: "approved" | "changes-asked",
    handed?: string) => {
    const r = await marketingAdjustmentReviewed(w.env, w.k, checker,
      verdict, "The number reads well.", "Made larger.", handed);
    if (!r.ok) throw new Error(r.message);
    return r;
  };
  for (let n = 0; n < 4; n += 1) {
    await made();
    await review("changes-asked", OLD);
  }
  const t = () => only(w.r, "build-review");
  const move = async (m: MarketingBuildMove, said: string, by: string,
    stands?: boolean) => {
    const got = await marketingBuildTalk(w.r.ports.store, { ...w.k,
      now: w.env.now(), maker: MARKETING_BUILD_MAKER,
      reviewer: MARKETING_BUILD_REVIEWER }, m, said, by, stands);
    expect(got.ok).toBe(true);
  };
  const { ruler, asker, to } = await t();
  await move("ruled", "The number must be larger.", ruler!, false);
  await move("confirmed", "I have the ruling.", asker);
  await move("confirmed", "I have the ruling.", to);
  const round = async () => {
    const l = await w.r.ports.store.list(w.k.client, "job-adjustment");
    return l.ok && l.records[0]!.record.done;
  };
  const alarms = async () => {
    const a = await w.r.ports.store.list(w.k.client, "alarm", (x) =>
      x.kind === "talk-held" && x.answer === undefined
      && x.closedAt === undefined);
    return a.ok ? a.records : [];
  };
  return { ...w, made, review, t, round, alarms };
}

describe("build-review: after a ruling against", () => {
  it.each([["the same build", OLD], ["no build", undefined]])(
    "a pass on %s closes nothing and somebody is told", async (_, h) => {
      const w = await refused();
      await w.made();
      const r = await w.review("approved", h);
      expect(r.backToClient).toBe(false);
      expect(r.held).toContain("build");
      expect([await w.round(), (await w.t()).acted])
        .toEqual([false, undefined]);
      expect(await hold(w.r)).not.toBe("");
      expect(await w.alarms()).toHaveLength(1);
    });
  it("a pass in normal words on a new build is a pass", async () => {
    const w = await refused();
    await w.made();
    expect((await w.review("approved", NEW)).backToClient).toBe(true);
    expect([await w.round(), (await w.t()).acted !== undefined])
      .toEqual([true, true]);
  });
  it("goes on after a refused pass, and after the alarm's answer",
    async () => {
      const w = await refused();
      await w.made();
      await w.review("approved", OLD);
      const [a] = await w.alarms();
      expect(await marketingAnswerAlarm(w.r.ports.store, w.k.client,
        "talk-held", a!.record.subject, w.env.now(), "account-manager",
        { kind: "action", words: "Make it anew." })).toMatchObject(
        { ok: true });
      await w.made();
      expect((await w.review("approved", NEW)).backToClient).toBe(true);
      expect(await hold(w.r)).toBe("");
    });
});
