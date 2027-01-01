// A throw at the first reading, before any talk exists, is an unanswered
// ask on the one clock: nothing accepted is bought again, one account
// manager row stands after the third failure and goes when it works.
import { describe, expect, it } from "vitest";
import { preflightMaker, type PanelRead } from "../src/ads-preflight";
import { adsPreviewOver } from "../src/ads-preview";
import type { AdsPlan } from "../src/ads-ports";
import { C, ORDER, rig, START } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";

const PLAN: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
  totalAed: 3000, startDate: "2026-12-02", platforms: [
    { platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
      totalAed: 1500 }] };
const plus = (min: number) =>
  new Date(Date.parse(START) + min * 60_000).toISOString();

describe("the first reading of an ad that throws", () => {
  it("is counted, told once, nothing accepted bought again", async () => {
    const r = rig();
    let at = START, broken = true, asked = 0;
    const read: PanelRead = async (q) => {
      asked += 1;
      if (broken && q.question.startsWith("Are the")) {
        throw new Error("broke");
      }
      return { verdict: "clear", why: "plain", costMicros: 1 };
    };
    const preview = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
      async () => [{ id: "cr-meta", platform: "meta",
        text: { en: "Fresh bread.", ar: "" } }], read,
      yesSigner, async () => undefined, () => at), () => at);
    const run = (min: number) => {
      at = plus(min);
      return preview.show(C, ORDER, PLAN)
        .then(() => "shown", () => "held");
    };
    const rows = async () => {
      const l = await r.e.host.ports.store.list(C, "alarm",
        (a) => a.kind === "talk-held" && a.closedAt === undefined);
      return l.ok ? l.records.length : -1;
    };
    expect(await run(0)).toBe("held");
    const first = asked;
    // talk-calls.ts (b, c): the silent reader's waits run from its last
    // call, 10 minutes after the first, 50 after the second, then 300
    expect(await run(1)).toBe("held");
    expect(asked).toBe(first);
    expect(await run(11)).toBe("held");
    // only what was not accepted is asked again
    expect(asked - first).toBe(1);
    expect(await rows()).toBe(0);
    expect(await run(62)).toBe("held");
    expect(await rows()).toBe(1);
    const silent = asked;
    for (const m of [63, 65, 120, 360]) expect(await run(m)).toBe("held");
    expect(asked).toBe(silent);
    expect(await run(363)).toBe("held");
    expect(await run(365)).toBe("held");
    expect(asked).toBe(silent + 1);
    expect(await rows()).toBe(1);
    broken = false;
    expect(await run(725)).toBe("shown");
    expect(await rows()).toBe(0);
  });
});

describe("a wordless or an older reading", () => {
  const shown = async (read: PanelRead, at = START) => {
    const r = rig();
    const preview = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
      async () => [{ id: "cr-meta", platform: "meta",
        text: { en: "Fresh bread.", ar: "" } }], read,
      yesSigner, async () => undefined, () => at), () => at);
    return { r, show: () => preview.show(C, ORDER, PLAN)
      .then(() => "shown", () => "held") };
  };
  it("a clear with no words passes nothing", async () => {
    const x = await shown(async () =>
      ({ verdict: "clear", why: "", costMicros: 1 }));
    expect(await x.show()).toBe("held");
  });
  it("is read again once the reader's instructions change", async () => {
    let asked = 0;
    const read: PanelRead = Object.assign(async () => {
      asked += 1;
      return { verdict: "clear" as const, why: "plain", costMicros: 1 };
    }, { print: "rules-1" });
    const make = preflightMaker(rig().e as never,
      async () => [{ id: "cr-meta", platform: "meta",
        text: { en: "Fresh bread.", ar: "" } }], read, yesSigner,
      async () => undefined, () => START);
    const show = () => make(C, ORDER, PLAN);
    await show();
    const first = asked;
    await show();
    expect(asked).toBe(first);
    read.print = "rules-2";
    await show();
    expect(asked).toBe(first * 2);
  });
});
