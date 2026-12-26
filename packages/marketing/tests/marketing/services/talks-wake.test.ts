// The due-talks reader: one asking a wake, of one seat, nothing made.
import { describe, expect, it } from "vitest";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import {
  marketingTalksWake, type MarketingTalkWakeRule,
} from "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T09:10:00.000Z";

/** Stands for the shared rule: due once, at `LATER`. */
const rule: MarketingTalkWakeRule = {
  wakeAt: (t) => t.turns?.some((x) => x.text === "asked")
    ? undefined : LATER,
  wake: (t, at) => ({ who: t.to, talk: { ...t, turns: [...t.turns ?? [],
    { by: t.to, kind: "event", text: "asked", at }] } as MarketingTalk }),
};

async function rig() {
  const r = await m2aRig();
  const t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT);
  await r.ports.store.create(CLIENT, "consult", t);
  const asked: string[] = [];
  const pass = (at: string) => marketingTalksWake(r.ports.store, CLIENT,
    at, rule, { consult: async (_c, _t, who) => { asked.push(who); } });
  return { r, asked, pass };
}

describe("the due-talks reader", () => {
  it("asks nobody before the time", async () => {
    const { asked, pass } = await rig();
    await pass(AT);
    expect(asked).toEqual([]);
  });
  it("asks the silent seat once, though two passes run", async () => {
    const { asked, pass } = await rig();
    const got = await pass(LATER);
    await pass(LATER);
    expect(asked).toEqual(["creative-director"]);
    expect(got.woken).toEqual([{ id: "talk-1",
      who: "creative-director" }]);
  });
  it("leaves a channel with no asker untouched and names it", async () => {
    const { r } = await rig();
    const got = await marketingTalksWake(r.ports.store, CLIENT, LATER,
      rule, {});
    expect(got.unasked).toEqual(["talk-1"]);
    const l = await r.ports.store.list(CLIENT, "consult");
    expect(l.ok && l.records[0]!.record.turns?.length).toBe(
      marketingTalkOpen({ id: "x", client: CLIENT, n: 1,
        channel: "consult", opener: "copywriter",
        to: "creative-director", askerTask: "a1", consultTask: "c1",
        question: "Which offer?" }, AT).turns?.length);
  });
});
