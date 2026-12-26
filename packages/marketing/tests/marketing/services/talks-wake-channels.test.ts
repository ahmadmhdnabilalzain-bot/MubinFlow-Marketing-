// Every app channel comes back by itself: one asking of the silent side,
// and nothing made. No asking side is a person, so none is exempt.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkAnswer, marketingTalkOpen, marketingTalkRuler,
  marketingTalkUnheard, marketingTalkWakeAt, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingTalkAskers } from
  "../../../src/marketing/services/talks-ask";
import { marketingTalksWake } from
  "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T09:10:00.000Z";
const FILE = new URL("../../../../../org/talk-channels.json",
  import.meta.url);
const ROWS = (JSON.parse(readFileSync(FILE, "utf8")).channels as
  { id: string; road: string; filedAs?: string; notClocked?: string }[])
  .filter((c) => c.road === "app");
/** Left openly: the read-back and its talk are deleted in merge 3. */
/** Listed by name. read-back-page goes with the read-back.
 * arabic-approve: kept in job files, the tools' clock's, not this one. */
const DELETED = ["read-back-page"];
// click-cap: a row the engine branch added; it has no wake yet.
const NOT_CLOCKED_HERE = ["arabic-approve", "click-cap"];
/** Asked by their own timer's step: talks-wake-own.test.ts. */
const OWN_TIMER = ["reader-panel", "team-queue"];
/** Kept in files, never the client's store: the order's clock asks it
 * (tools/talk-floor-clock.test.mjs). */
const ON_FILE = ["floor-judge"];
/** Kept on the order's own record and asked by the order's job:
 * worker-service's search-talk-wake and ads-talk-wake tests. */
const BY_JOB = ["search-change-set", "ad-reading"];
/** The channels as the store knows them: a row filed as another one is
 * covered by that one. */
const APP = ROWS.filter((c) => !c.filedAs && !DELETED.includes(c.id)
  && !OWN_TIMER.includes(c.id) && !ON_FILE.includes(c.id)
  && !BY_JOB.includes(c.id)
  && !NOT_CLOCKED_HERE.includes(c.id) && !c.notClocked)
  .map((c) => c.id as MarketingTalk["channel"]);
const SIDES = ["answerer", "opener", "manager"] as const;

/** `side` said nothing until its askings were used up. */
function silent(channel: MarketingTalk["channel"],
  side: typeof SIDES[number]): MarketingTalk {
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel, opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT);
  if (side === "manager") {
    t = { ...t, ruler: marketingTalkRuler(t.asker, t.to) };
  }
  if (side === "opener") {
    const m = marketingTalkAnswer(t, t.to, "The first.", AT);
    if (!m.ok) throw new Error(m.why);
    t = m.talk;
  }
  const who = side === "manager" ? t.ruler!
    : side === "opener" ? t.asker : t.to;
  for (let n = 0; n < 9 && !marketingTalkWakeAt(t); n += 1) {
    t = marketingTalkUnheard(t, who, AT);
  }
  if (!marketingTalkWakeAt(t)) throw new Error("not held by silence");
  return t;
}

/** The host's askers over the rig's own runner and tools. */
const askersOf = (r: Awaited<ReturnType<typeof m2aRig>>) =>
  marketingTalkAskers({ ports: r.ports, options: {}, owner: "wake",
    deps: { run: r.host.capabilities.run, tools: r.tools,
      meter: r.meter } });

describe("each app channel, one side silent", () => {
  it("counts the rows, and what covers each one left out", () => {
    expect([ROWS.length, APP.length]).toEqual([25, 15]);
    // an exception stands by name and reason in the table itself
    expect(ROWS.filter((r) => r.notClocked).map((r) => r.id))
      .toEqual(["floor-guide"]);
    for (const c of ROWS.filter((r) => r.filedAs)) {
      expect(APP).toContain(c.filedAs);
    }
  });
  describe.each(APP)("%s", (channel) => {
    it.each(SIDES)("asks the silent %s once and makes nothing",
      async (side) => {
        const r = await m2aRig(), store = r.ports.store;
        expect(await store.create(CLIENT, "consult",
          silent(channel, side))).toMatchObject({ ok: true });
        const count = async (c: "agent-run" | "document") => {
          const l = await store.list(CLIENT, c);
          return l.ok ? l.records.length : -1;
        };
        const before = [await count("agent-run"),
          await count("document")];
        const got = await marketingTalksWake(store, CLIENT, LATER,
          askersOf(r));
        expect(got.unasked).toEqual([]);
        expect(got.failed).toEqual([]);
        expect(await count("agent-run")).toBe(before[0]! + 1);
        expect(await count("document")).toBe(before[1]!);
      });
  });
});
