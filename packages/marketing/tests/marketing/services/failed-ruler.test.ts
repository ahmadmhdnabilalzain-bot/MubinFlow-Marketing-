// LEDGER 5dp: a ruler whose calls throw is never gone over; the team gets
// one row and it says that the service failed.
import { expect, it, vi } from "vitest";
import {
  marketingMemoryStore, marketingTeamTalkId, marketingTeamTalkOpen,
  type MarketingTeamSeats,
} from "../../../src/marketing";
import { marketingTeamTalkRun } from "./pointed-host";

const C = "cafe", KEY = "cafe/launch/J1";
const day = (n: number) =>
  new Date(Date.parse("2026-12-20T09:00:00Z") + n * 86_400_000)
    .toISOString();

it("asks the same ruler for ten days, one row", async () => {
  const s = marketingMemoryStore();
  await marketingTeamTalkOpen(s, { client: C, key: KEY, filed: day(0),
    raiser: "operations-manager", decider: "account-manager",
    matter: "launch-stuck: it failed", words: "I try it again",
    fact: "the launch is tried", now: day(0) });
  const rulers: string[] = [];
  const seats: MarketingTeamSeats = {
    async decide(t, seat) {
      if (t.ruler === undefined) return { words: "again", fact: "done" };
      rulers.push(seat);
      throw new Error("the service is down");
    },
    async confirm() { return { settled: false, words: "not settled" }; } };
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const real = s.replace.bind(s);
  let written = 0;
  s.replace = (async (c, k, v, at) => {
    if (k === "alarm") written += 1;
    return real(c, k, v as never, at);
  }) as typeof s.replace;
  for (let n = 0; n < 40; n += 1) {
    await marketingTeamTalkRun(s, C, seats, day(n / 4));
  }
  // written only when something on it changes, never once a pass
  expect(written).toBeLessThanOrEqual(2);
  expect(rulers.length).toBeGreaterThan(3);
  expect(new Set(rulers).size).toBe(1);
  const got = await s.get(C, "consult",
    marketingTeamTalkId(C, KEY, day(0)));
  expect(got.ok && (got.record as { ruler?: string }).ruler)
    .toBe(rulers[0]);
  const rows = await s.list(C, "alarm", () => true);
  const figures = rows.ok ? rows.records.map((r) =>
    (r.record as { figures: string }).figures) : [];
  expect(figures).toHaveLength(1);
  expect(figures[0]).toContain(
    `${rulers[0]} gave no answer: the service failed`);
  expect(figures[0]).not.toContain("said nothing");
});
