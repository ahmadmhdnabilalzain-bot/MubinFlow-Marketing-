// One matter is one open row, and a talk that ends well leaves none: the
// ad-reading talk, held, answered by a person, held again, then passed.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { adsPreviewOver } from "../src/ads-preview";
import { GATE, preflightMaker, type PanelRead } from "../src/ads-preflight";
import type { AdsPlan } from "../src/ads-ports";
import { ADS_TALKS } from "../src/ads-talk";
import { C, ORDER, rig, START } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";
import { passClock } from "./pass-clock-kit";

const PLAN: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
  totalAed: 3000, startDate: "2026-12-02", platforms: [{ platform: "meta",
    adAccountId: "meta-1", dailyAed: 50, days: 30, totalAed: 1500 }] };
const ANSWERED = "2026-12-01T10:00:00.000Z";

/** An ad stopped once; the reader then has no words until `speak()`. */
function world() {
  let down = false, mended = false, spoke = false;
  const read: PanelRead = async (q) => {
    if (down && !spoke) return { verdict: "clear", why: "", costMicros: 1 };
    return q.question === GATE.question && q.material.includes("best")
      ? { verdict: "stop", why: "not passed", costMicros: 1 }
      : { verdict: "clear", why: "plain", costMicros: 1 };
  };
  const r = rig();
  const put = r.records.put.bind(r.records);
  r.records.put = async (k, key, v) => {
    await put(k, key, v);
    if (k === ADS_TALKS && mended) down = true;
  };
  const clock = passClock(START);
  const preview = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
    async (_c, _o, _p, change) => {
      if (change) mended = true;
      return [{ id: "cr-meta", platform: "meta", text: {
        en: change ? "Fresh bread." : "The best bread.", ar: "" } }];
    }, read, yesSigner,
    async () => ({ goal: "more walk-ins" }), clock.now), clock.now);
  const store = r.e.host.ports.store;
  const rows = async () => {
    const got = await store.list(C, "alarm", (a) => a.kind === "talk-held");
    if (!got.ok) throw new Error(got.message);
    return got.records.map((x) => x.record);
  };
  const open = async () => (await rows()).filter((a) => !a.closedAt);
  const answer = async (at = ANSWERED) => expect((clock.anew(), await
    marketingAnswerAlarm(store, C,
    "talk-held", (await open())[0]!.subject, at, "account-manager",
    { kind: "action", words: "The reader is back." })).ok).toBe(true);
  const show = clock.pass(() => preview.show(C, ORDER, PLAN));
  /** To the hold: one asking a pass, three of them. */
  const hold = async () => {
    for (let i = 0; i < 3; i += 1) await expect(show()).rejects.toThrow();
  };
  return { show, hold, rows, open, answer, speak: () => { spoke = true; } };
}

describe("the ad-reading talk's row", () => {
  it("is closed once the talk is passed after an answer", async () => {
    const w = world();
    await w.hold();
    await w.answer();
    w.speak();
    await w.show();
    expect(await w.open()).toEqual([]);
    expect((await w.rows()).map((a) => a.closedWhy))
      .toEqual(["done: the new version was accepted"]);
  });

  it("is the one open row when the talk is held again", async () => {
    const w = world();
    await w.hold();
    await w.answer();
    for (let i = 0; i < 3; i += 1) await expect(w.show()).rejects.toThrow();
    const open = await w.open();
    expect(open).toHaveLength(1);
    expect(open[0]!.figures).toContain(
      'Answered before: "The reader is back."');
    await w.answer("2026-12-01T11:00:00.000Z");
    w.speak();
    await w.show();
    expect(await w.open()).toEqual([]);
  });
});
