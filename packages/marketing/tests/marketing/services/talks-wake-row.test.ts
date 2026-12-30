// A talk held by silence is asked again, and being asked closes nothing:
// the work stays held and its one row stays open until the silent seat
// confirms in its own words.
import { describe, expect, it } from "vitest";
import {
  marketingTalkAnswer, marketingTalkConfirm, marketingTalkOpen,
  marketingTalkUnheard, marketingTalkWaits, marketingTalkWakeAt,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingTalksWake, type MarketingTalkAsker,
} from "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";

/** Answered, and the opener said nothing in every asking. */
function unconfirmed(): MarketingTalk {
  const open = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT);
  const m = marketingTalkAnswer(open, open.to, "The first.", AT);
  if (!m.ok) throw new Error(m.why);
  let t = m.talk;
  for (let n = 0; n < 3; n += 1) {
    t = marketingTalkUnheard(t, t.asker, AT);
  }
  return t;
}

describe("a talk asked again after a silent hold", () => {
  it("stays held with its one open row until the own-words yes",
    async () => {
      const { ports: { store } } = await m2aRig();
      expect(await store.create(CLIENT, "consult", unconfirmed()))
        .toMatchObject({ ok: true });
      const talk = async () => {
        const got = await store.get(CLIENT, "consult", "talk-1");
        if (!got.ok) throw new Error(got.message);
        return got;
      };
      const rows = async () => {
        const l = await store.list(CLIENT, "alarm");
        return l.ok ? l.records.map((x) => x.record) : [];
      };
      const open = { kind: "talk-held", subject: "talk talk-1" };
      const wake = (ask: MarketingTalkAsker) => marketingTalksWake(store,
        CLIENT, marketingTalkWakeAt(before)!, { consult: ask });
      let before = (await talk()).record;
      // asked twice more, and nothing comes back either time
      for (let n = 0; n < 2; n += 1) {
        before = (await talk()).record;
        const got = await wake(async () => undefined);
        expect(got.woken).toEqual([{ id: "talk-1", who: "copywriter" }]);
        const now = (await talk()).record;
        expect(now.state).toBe("answered");
        expect(marketingTalkWaits(now)).toEqual(["copywriter"]);
        // a yes with no words is no confirmation
        expect(marketingTalkConfirm(now, now.asker, " - ", AT).ok)
          .toBe(false);
        expect(await rows()).toMatchObject([open]);
        expect((await rows())[0]).not.toHaveProperty("closedAt");
        expect((await rows())[0]).not.toHaveProperty("answer");
      }
      before = (await talk()).record;
      await wake(async (client, t, who) => {
        const m = marketingTalkConfirm(t, who, "Yes, the first offer.",
          marketingTalkWakeAt(before)!);
        if (!m.ok) throw new Error(m.why);
        await store.replace(client, "consult", m.talk,
          (await talk()).version);
      });
      const done = (await talk()).record;
      expect(done.state).toBe("confirmed");
      expect(marketingTalkWakeAt(done)).toBeUndefined();
    });
});
