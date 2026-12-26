// Every app channel comes back by itself: one asking of the silent side,
// and nothing made. No asking side is a person, so none is exempt.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkAnswer, marketingTalkOpen, marketingTalkRuler,
  marketingTalkWaits, type MarketingTalk,
} from "@payroll/engine/marketing";
import * as wake from "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T09:10:00.000Z";
const FILE = new URL("../../../../../org/talk-channels.json",
  import.meta.url);
const APP = (JSON.parse(readFileSync(FILE, "utf8")).channels as
  { id: MarketingTalk["channel"]; road: string }[])
  .filter((c) => c.road === "app").map((c) => c.id);
const SIDES = ["answerer", "opener", "manager"] as const;

const rule: wake.MarketingTalkWakeRule = {
  wakeAt: () => LATER,
  wake: (talk) => ({ talk, who: marketingTalkWaits(talk)[0] }),
};

function silent(channel: MarketingTalk["channel"],
  side: typeof SIDES[number]): MarketingTalk {
  const t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel, opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT);
  if (side === "answerer") return t;
  if (side === "manager") {
    return { ...t, ruler: marketingTalkRuler(t.asker, t.to) };
  }
  const m = marketingTalkAnswer(t, t.to, "The first.", AT);
  if (!m.ok) throw new Error(m.why);
  return m.talk;
}

/** The host's askers for `r`: not written yet. */
const askersOf = (r: Awaited<ReturnType<typeof m2aRig>>) =>
  (wake as unknown as { marketingTalkAskers?: (x: unknown) =>
    wake.MarketingTalkAskers }).marketingTalkAskers?.(r) ?? {};

describe("each app channel, one side silent", () => {
  it("counts the channels", () => expect(APP).toHaveLength(24));
  describe.each(APP)("%s", (channel) => {
    it.each(SIDES)("asks the silent %s once and makes nothing",
      async (side) => {
        const r = await m2aRig(), store = r.ports.store;
        await store.create(CLIENT, "consult", silent(channel, side));
        const count = async (c: "agent-run" | "document") => {
          const l = await store.list(CLIENT, c);
          return l.ok ? l.records.length : -1;
        };
        const before = [await count("agent-run"),
          await count("document")];
        const got = await wake.marketingTalksWake(store, CLIENT, LATER,
          rule, askersOf(r));
        expect(got.unasked).toEqual([]);
        expect(got.failed).toEqual([]);
        expect(await count("agent-run")).toBe(before[0]! + 1);
        expect(await count("document")).toBe(before[1]!);
      });
  });
});
