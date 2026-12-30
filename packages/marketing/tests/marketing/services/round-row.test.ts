// The row of an adjust round that is held: "goOn" buys exactly one round
// more, "stop" keeps it held, "settled" closes it with nothing bought.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingHeldAlarm,
} from "../../../src/marketing";
import { CLIENT, rig } from "./order-pictures-rig";

const AT = "2026-12-06T09:00:00.000Z";

async function world(matter: string) {
  const t = await rig();
  const store = t.r.ports.store;
  const subject = `run C-0001-J001 ${matter} ${AT}`;
  await marketingHeldAlarm(store, CLIENT, subject, "job C-0001-J001",
    "job C-0001-J001: round 2 is held", AT, "run", "account-manager");
  const row = async () => {
    const got = await store.get(CLIENT, "alarm", `talk-held/${subject}`);
    if (!got.ok) throw new Error(got.message);
    return got.record;
  };
  const answer = (more: object) => marketingAnswerAlarm(store, CLIENT,
    "talk-held", subject, AT, "account-manager",
    { kind: "action", words: "Looked at it.", ...more });
  return { row, answer };
}

describe.each(["build-review/2", "change-picture/2"])(
  "a held round, %s", (matter) => {
    it("goOn is one round more, and again only when asked", async () => {
      const w = await world(matter);
      expect(await w.answer({ goOn: true })).toEqual({ ok: true });
      expect(await w.row()).toMatchObject({ goOns: 1 });
      expect((await w.row()).closedAt).toBeUndefined();
      expect(await w.answer({ goOn: true })).toEqual({ ok: true });
      expect((await w.row()).goOns).toBe(2);
    });

    it("stop keeps it held; settled closes with nothing bought",
      async () => {
        const w = await world(matter);
        expect(await w.answer({ reply: { do: "stop" } }))
          .toEqual({ ok: true });
        expect((await w.row()).closedAt).toBeUndefined();
        expect((await w.row()).goOns).toBeUndefined();
        expect(await w.answer({ settled: true })).toEqual({ ok: true });
        expect((await w.row()).closedAt).toBeDefined();
        expect((await w.row()).goOns).toBeUndefined();
      });

    it("a note alone is refused: the row would wait for nobody",
      async () => {
        const w = await world(matter);
        const no = await w.answer({});
        expect(no.ok ? "" : no.why).toContain("goOn");
        expect((await w.row()).answer).toBeUndefined();
      });
  });
