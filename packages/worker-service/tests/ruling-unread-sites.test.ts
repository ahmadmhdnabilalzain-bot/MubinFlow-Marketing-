// LEDGER 5dp: where the client's words cannot be had, no manager rules,
// at the ad's signature, the ad-reading talk and the search set.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { GATE, preflightMaker, type PanelRead }
  from "../src/ads-preflight";
import { adsPreviewOver } from "../src/ads-preview";
import { signedAds, type AdsSigner } from "../src/ads-signature";
import { searchJobPorts } from "../src/search-adapters";
import { pointedRead } from "../../../tools/lib/points-testkit.mjs";
import { C, ORDER, rig, START, withSigned } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";
import { passClock } from "./pass-clock-kit";
import { chatDown } from "./ruling-unread-kit";

const store = () => chatDown(withSigned(marketingMemoryStore()));
const ad = { id: "cr-meta", platform: "meta" as const,
  text: { en: "Fresh coffee", ar: "" } };
const PLAN = { id: `${ORDER}-p1`, monthlyAed: 0, totalAed: 0,
  startDate: "2026-12-02", platforms: [{ platform: "meta" as const,
    adAccountId: "meta-1", dailyAed: 50, days: 30, totalAed: 1500 }] };

describe("with the client's words unread", () => {
  it.each([["read", false], ["unread", true]] as const)(
    "the ad's signature, words %s, ruled only when read",
    async (_n, unread) => {
    const held = withSigned(marketingMemoryStore());
    const asked: string[] = [], kept = new Map<string, unknown>();
    const signer: AdsSigner = { about: async () => "BRIEF",
      file: async () => new Uint8Array(),
      report: async () => ({ note: {}, bytes: new Uint8Array() }),
      read: () => pointedRead(async (q) => {
        asked.push(q.question);
        return { verdict: "stop", why: "no", costMicros: 0 };
      }) };
    await signedAds({ records: {
      get: async (_c: string, k: string) => kept.get(k),
      put: async (_c: string, k: string, v: unknown) => {
        kept.set(k, v); },
      list: async () => [] } as never, client: C, order: ORDER,
    plan: PLAN as never, signer, now: () => START,
    store: (unread ? chatDown(held) : held) as never,
    form: async () => undefined, write: async () => [ad] }, [ad])
      .catch(() => undefined);
    expect(asked.join("\n")
      .includes("You are the manager above"))
      .toBe(!unread);
  });

  it.each([["read", false], ["unread", true]] as const)(
    "the ad-reading talk, words %s, ruled only when read",
    async (_n, unread) => {
      const r = rig(), asked: string[] = [];
      const held = withSigned(marketingMemoryStore());
      r.e.host.ports.store = (unread ? chatDown(held) : held) as never;
      const read: PanelRead = async (q) => {
        asked.push(q.question);
        const stop = q.question === GATE.question
          ? q.material.includes("best")
          : q.question.startsWith("May the ad");
        return { verdict: stop ? "stop" : "clear", why: "a claim",
          costMicros: 1 };
      };
      const clock = passClock(START);
      const door = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
        async () => [{ ...ad,
          text: { en: "The best bread, guaranteed.", ar: "" } }],
        pointedRead(read), yesSigner, async () => ({ goal: "walk-ins" }),
        clock.now), clock.now);
      door.show = clock.pass(door.show.bind(door));
      await door.show(C, ORDER, PLAN as never).catch(() => undefined);
      expect(asked.some((q) => q.startsWith("May the ad"))).toBe(!unread);
    });

  it("the search set's ruler is shown nothing", async () => {
    const ports = searchJobPorts({ packs: "unused", rules: {} as never,
      store: store() as never });
    await expect(ports.seen!({ client: C, id: ORDER } as never, "SET"))
      .rejects.toThrow(/down/);
  });
});
