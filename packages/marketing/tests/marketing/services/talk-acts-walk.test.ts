// Every channel has a line in the acts table. Ruled "does not stand"
// with nothing done, only a plain question is ever taken as acted.
import { describe, expect, it } from "vitest";
import { MARKETING_TALK_CHANNELS } from "@payroll/contract";
import {
  MARKETING_TALK_ACTS, marketingTalkAct, type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingActAsk } from
  "../../../src/marketing/services/talks-acted";
import { m2aRig, CLIENT } from "./m2a-kit";

const AT = { now: "2026-12-26T09:00:00.000Z", period: "2026-12-01-31d" };
const ruled = (channel: string) => ({
  id: "00000000-0000-4000-8000-0000000000c1", client: CLIENT, channel,
  asker: "account-manager", to: "client-onboarding", state: "confirmed",
  stands: false, consultTask: "00000000-0000-4000-8000-0000000000c2",
  askerTask: "00000000-0000-4000-8000-0000000000c3",
  turns: [{ by: "operations-manager", kind: "ruling", text: "Again.",
    at: AT.now }] }) as unknown as MarketingTalk;

// the meeting's redo needs a meeting on file: talk-meeting-ruled.test.ts
const HERE = MARKETING_TALK_CHANNELS.filter((c) =>
  !["meeting", "own", "attempt"].includes(MARKETING_TALK_ACTS[c]));

describe("the acts table", () => {
  it("has a line for every channel", () => {
    expect(MARKETING_TALK_CHANNELS.filter((c) => !marketingTalkAct(c)))
      .toEqual([]);
  });
  it.each(HERE)("%s, with nothing done", async (channel) => {
    const r = await m2aRig();
    const t = ruled(channel);
    for (const _run of [1, 2]) {
      await r.ports.store.transaction(CLIENT, async (tx) => {
        await marketingActAsk(tx, t, AT, []);
        return { ok: true as const };
      });
    }
    expect(t.acted !== undefined)
      .toBe(MARKETING_TALK_ACTS[channel] === "question");
  });
  it("refuses a channel it does not list", async () => {
    const r = await m2aRig();
    const t = ruled("no-such-channel");
    let asked: boolean | undefined;
    await r.ports.store.transaction(CLIENT, async (tx) => {
      asked = await marketingActAsk(tx, t, AT, []);
      return { ok: true as const };
    });
    expect(asked).toBe(false);
    expect(t.acted).toBeUndefined();
  });
});
