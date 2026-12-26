// The clock: a second reading that failed is tried again at 10 minutes,
// one hour, then six, with one row; an unanswered question about a
// picture goes to the account manager without anyone asking again.
import { describe, expect, it } from "vitest";
import {
  marketingConsentDue, marketingPrint, marketingReadSaid,
} from "../../../src/marketing";
import { CLIENT, picture, rig } from "./order-pictures-rig";

const AT = "2026-12-06T10:00:00.000Z";
const after = (min: number) =>
  new Date(Date.parse(AT) + min * 60_000).toISOString();

async function world() {
  const t = await rig();
  const bytes = picture("y.png", "testsrc", "900x600");
  await t.asked("picture", marketingPrint(bytes));
  const rows = async (start: string) => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith(start));
    return l.ok ? l.records.length : 0;
  };
  return { t, rows };
}

describe("the clock reads again", () => {
  it("at 10 minutes, 1 hour and 6 hours, with one row", async () => {
    const { t, rows } = await world();
    let calls = 0;
    let up = false;
    const ports = { ...t.r.ports, second: async () => {
      calls += 1;
      if (!up) throw new Error("down");
      return [{ picture: "*", says: "yes" as const, condition: false }];
    } };
    await marketingReadSaid(ports, { client: CLIENT, at: AT, words: "yes",
      chat: "intake-chat/website",
      first: [{ picture: "*", says: "yes" }] });
    const due = (min: number) =>
      marketingConsentDue(ports, CLIENT, after(min), 72);
    await due(9);
    expect(calls).toBe(1);
    await due(10);
    expect(calls).toBe(2);
    await due(69);
    expect(calls).toBe(2);
    await due(70);
    expect(calls).toBe(3);
    await due(429);
    expect(calls).toBe(3);
    up = true;
    await due(430);
    expect(calls).toBe(4);
    await due(2000);
    expect(calls).toBe(4);
    expect(await rows("consent words ")).toBe(1);
  });

  it("an unanswered question goes to the account manager", async () => {
    const { t, rows } = await world();
    await marketingConsentDue(t.r.ports, CLIENT,
      "2026-12-06T12:00:00.000Z", 72);
    expect(await rows("consent asks ")).toBe(0);
    await marketingConsentDue(t.r.ports, CLIENT,
      "2026-12-10T12:00:00.000Z", 72);
    await marketingConsentDue(t.r.ports, CLIENT,
      "2026-12-11T12:00:00.000Z", 72);
    expect(await rows("consent asks ")).toBe(1);
  });
});
