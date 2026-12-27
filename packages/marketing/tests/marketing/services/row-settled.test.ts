// The rows no later event closes: "noted" keeps them open, the account
// manager's "settled" closes them. No other row can be closed by hand.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingClientRow,
} from "../../../src/marketing";
import { CLIENT, rig } from "./order-pictures-rig";

const AT = "2026-12-06T09:00:00Z";

async function row(subject: string) {
  const t = await rig();
  const store = t.r.ports.store;
  await marketingClientRow(store, CLIENT, subject, "Something.", AT);
  const read = async () => {
    const got = await store.get(CLIENT, "alarm", `talk-held/${subject}`);
    if (!got.ok) throw new Error(got.message);
    return got.record;
  };
  const answer = (words: string, settled?: true) => marketingAnswerAlarm(
    store, CLIENT, "talk-held", subject, AT, "account-manager",
    { kind: "action", words, ...settled ? { settled } : {} });
  return { read, answer };
}

describe("a row only the account manager can close", () => {
  it.each(["past allowance abc", "picture 0123"])(
    "noted keeps it open, settled closes it: %s", async (subject) => {
      const x = await row(subject);
      expect((await x.read()).figures).toContain("with settled");
      expect(await x.answer("We have told the client")).toEqual(
        { ok: true });
      expect((await x.read()).closedAt).toBeUndefined();
      expect(await x.answer("Again, only noted")).toMatchObject(
        { ok: false });
      expect(await x.answer("Dealt with on the phone", true)).toEqual(
        { ok: true });
      expect(await x.read()).toMatchObject({ closedAt: AT,
        answer: { words: "Dealt with on the phone" } });
    });

  it("a row the client settles is not closed by hand", async () => {
    const x = await row("consent words 1");
    expect(await x.answer("Settled, I think", true)).toMatchObject(
      { ok: false });
    const still = await x.read();
    expect(still.closedAt).toBeUndefined();
    expect(still.answer).toBeUndefined();
  });
});
