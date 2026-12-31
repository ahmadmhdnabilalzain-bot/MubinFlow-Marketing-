import { TASTE_LINES } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FIRST_SHOT_AIM, MARKETING_FIRST_SHOT_ALARM,
  marketingDeliveryBlock, marketingFirstShotReport,
  marketingMemoryShotLedger,
} from "../../../src/marketing";
import { said } from "./m2a-kit";
import { ask, judge, make, maker, mkRig, reviewer } from "./mk-kit";

const once = async (r: Awaited<ReturnType<typeof mkRig>>, key: string,
  extra: Record<string, unknown> = {}) =>
  ask(await (await maker(r)).call("media_make",
    make("still-one", key, extra)));

describe("right first time: the gate before a paid call", () => {
  it("refuses an asset whose needs are not confirmed, naming them",
    async () => {
      const r = await mkRig({ confirmed: "brief,words" });
      const a = await once(r, "key-first-1");
      expect(a.ok).toBe(false);
      expect(said(a)).toMatch(/first-shot: nothing was sent; missing: /);
      expect(said(a)).toMatch(/colours confirmed/);
      expect(said(a)).toMatch(/rights confirmed/);
      expect(r.media.log).toHaveLength(0);
    });
  it("asks the media package's gate and obeys its refusal", async () => {
    const seen: string[] = [];
    const firstShot = { async admit(_c: string, s: { asset: string }) {
      seen.push(s.asset);
      return { ok: false as const, missing: ["a locked product"],
        message: "first-shot: nothing was sent; missing: a locked "
          + "product" };
    } };
    const r = await mkRig({ firstShot });
    const a = await once(r, "key-first-2");
    expect(said(a)).toMatch(/a locked product/);
    expect(seen).toEqual(["still-one"]);
    expect(r.media.log).toHaveLength(0);
  });
  it("makes the first attempt once everything is confirmed", async () => {
    const shotLedger = marketingMemoryShotLedger();
    const r = await mkRig({ shotLedger });
    expect((await once(r, "key-first-3")).ok).toBe(true);
    expect(shotLedger.list()).toMatchObject([{ asset: "still-one",
      attempt: 1, outcome: "pending", agent: "generation-specialist",
      service: "marketing" }]);
  });
});

describe("right first time: waste and the second attempt", () => {
  it("logs a refused paid output as waste with its cause", async () => {
    const shotLedger = marketingMemoryShotLedger();
    const r = await mkRig({ shotLedger });
    await once(r, "key-waste-1");
    const rv = await reviewer(r);
    const bare = ask(await rv.call("media_make", { ...judge("still-one",
      1, "refuse", { note: "Light is cold" }), cause: undefined }));
    expect(said(bare)).toMatch(/^bad-input/);
    await rv.call("media_make", judge("still-one", 1, "refuse",
      { note: "Light is cold", cause: "brief-gap" }));
    expect(shotLedger.list()).toMatchObject([{ outcome: "waste",
      cause: "brief-gap", cost: 40_000 }]);
  });
  it("refuses a second paid attempt without a cause and a fix",
    async () => {
      const r = await mkRig();
      await once(r, "key-two-1");
      await (await reviewer(r)).call("media_make", judge("still-one", 1,
        "refuse", { note: "Cold" }));
      const m = await maker(r);
      const raw = (redo: object) => ({ ...make("still-one", "key-two-2"),
        redo, words: "I mended the light." });
      for (const redo of [{ replaces: 1, why: "Cold" },
        { replaces: 1, why: "Cold", cause: "prompt-fault" },
        { replaces: 1, why: "Cold", cause: "prompt-fault",
          fix: "Warm the light" }]) {
        const a = ask(await m.call("media_make", raw(redo)));
        expect(said(a)).toMatch(/^redo-refused: first-shot/);
      }
      expect(r.media.log).toHaveLength(1);
    });
  it("makes the second attempt and proposes its cause as a lesson",
    async () => {
      const r = await mkRig();
      await once(r, "key-three-1");
      await (await reviewer(r)).call("media_make", judge("still-one", 1,
        "refuse", { note: "Cold" }));
      const a = await once(r, "key-three-2", { words: "I mended the light.",
      redo: { replaces: 1,
        why: "Cold light", cause: "prompt-fault",
        fix: "Do name the colour of the light in every prompt" } });
      expect(a.ok).toBe(true);
      expect(r.media.log).toHaveLength(2);
      const l = ask(await (await maker(r)).call("lesson_list",
        { client: "demo-bakery" }));
      expect(JSON.stringify(l.output)).toMatch(/name the colour/);
    });
});

describe("right first time: the read part", () => {
  const row = (asset: string, outcome: "used" | "waste", agent = "a") =>
    ({ client: "c", piece: "p", asset, attempt: 1, agent,
      service: "s", kind: "picture", estimate: 1, cost: 10, outcome,
      at: "2026-12-11T00:00:00.000Z",
      ...(outcome === "waste" ? { cause: "prompt-fault" as const }
        : {}) });
  it("shows the rate and the waste by agent, service and cause", () => {
    const rows = [row("a1", "used"), row("a2", "waste"),
      row("a3", "used", "b")];
    const rep = marketingFirstShotReport(rows);
    expect(rep).toMatchObject({ assets: 3, firstShot: 2,
      wasteMicros: 10, status: "too-few" });
    expect(rep.byAgent["a"]).toMatchObject({ assets: 2, firstShot: 1 });
    expect(rep.wasteByCause["prompt-fault"]).toEqual({ count: 1,
      micros: 10 });
  });
  it("calls 20 assets at nine in ten the aim, and eight in ten alarm",
    () => {
      const rows = Array.from({ length: 20 }, (_, i) =>
        row(`x${i}`, i < 18 ? "used" : "waste"));
      expect(marketingFirstShotReport(rows).status).toBe("meets-aim");
      expect(marketingFirstShotReport(rows.map((r, i) => i < 15 ? r
        : { ...r, outcome: "waste" as const })).status).toBe("alarm");
    });
  it("pins nine in ten as the aim; a redone fifth is not an alarm (4bd)",
    () => {
      expect(MARKETING_FIRST_SHOT_AIM).toBe(0.9);
      expect(MARKETING_FIRST_SHOT_ALARM).toBe(0.8);
      const bulk = (waste: number) => marketingFirstShotReport(
        Array.from({ length: 20 }, (_, i) =>
          row(`b${i}`, i < 20 - waste ? "used" : "waste")));
      expect(bulk(2).status).toBe("meets-aim");
      expect(bulk(4).status).toBe("below-aim");
      expect(bulk(5).status).toBe("alarm");
    });
});

describe("right first time: before delivery", () => {
  const doc = (verdict: string, points: string[] = []) => ({ envelope: {
    reviews: [{ by: "quality-reviewer", verdict, date: "2026-12-11",
      points: points.map((wrong, i) => ({ id: `p${i}`, wrong })) }] },
  body: {} }) as never;
  it("sends a returned document back with the reviewer's points", () => {
    expect(marketingDeliveryBlock(doc("agree"))).toBeNull();
    const why = marketingDeliveryBlock(doc("change", ["Light is cold"]));
    expect(why).toMatch(/goes back with the reviewer's points/);
    expect(why).toMatch(/Light is cold/);
  });
  const sheeted = (tasteSheet: object) => ({ envelope: { reviews: [] },
    body: { tasteSheet } }) as never;
  const sheet = (score: number) => ({ pieceId: "post-001",
    medium: "copy-en", purpose: "handoff", date: "2026-12-10",
    scorer: "quality-reviewer", makers: ["copywriter"], editors: [],
    blindFirst: true, carriesArabic: false, openTells: [],
    benchmarkParagraph: "The category ships a stock skyline and a promise.",
    lines: TASTE_LINES.map((line) => ({ line, result: "scored", score,
      evidence: "Seen in the piece." })) });
  it("blocks a taste sheet below the pass mark", () => {
    expect(marketingDeliveryBlock(sheeted(sheet(3)))).toBeNull();
    expect(marketingDeliveryBlock(sheeted(sheet(2))))
      .toMatch(/below the pass mark \(2\.7\)/);
  });
  it("blocks a taste sheet that does not read", () => {
    expect(marketingDeliveryBlock(sheeted({}))).toMatch(/not valid/);
  });
});
