import { describe, expect, it } from "vitest";
import { MarketingContentKind, type MarketingTask }
  from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { scriptOf } from
  "../../marketing/tests/marketing/services/m2a-kit";
import type { Decisions } from "../src/decisions";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { CLIENT, ROOT, answerAll, decisionsOf, scripted, tempRun } from "./kit";
import { withUsed } from
  "../../marketing/tests/marketing/services/used-kit";

/** The scripted model; the calendar's maker first reads the sizing,
 * and every answer it gets is kept. */
function reading(said: string[]): (t: MarketingTask) => ModelSession {
  const inner = scripted();
  return (t) => t.artifact !== "content-calendar" || t.step !== "start"
    ? inner(t) : { run: async (r) => {
      said.push((await r.dispatch("intake_read", { part: "sizing" })).text);
      for (const c of withUsed(t, scriptOf(t))!.calls) {
        said.push((await r.dispatch(c.tool, c.input)).text);
      }
      return { reason: "finished", turns: 2, costMicros: 1000,
        usage: { inputTokens: 100, outputTokens: 50, cachedTokens: 0 } };
    } };
}

/** The owner's price of a piece, set for these tests only (4ml; the
 * product sets none while prices wait, 4ro): AED 40 of every kind. */
const OWNER = Object.fromEntries(MarketingContentKind.options.map(
  (k) => [k, 4_000]));

const rich = { budgets: { contentCreating: "50000.00",
  boostingAndOthers: "0.00" } };

async function calendarSaid(choices: Decisions["choices"]) {
  const said: string[] = [];
  const o = await openPilot({ folder: tempRun(), root: ROOT,
    ownerPriceFils: OWNER, session: reading(said) });
  if (!o.ok) throw new Error(o.message);
  let have = decisionsOf().decisions;
  for (let i = 0; i < 8 && said.length === 0; i += 1) {
    const stop = await drive(o.pilot, decisionsOf({ choices,
      decisions: have }));
    have = answerAll(stop.waiting, have);
  }
  const b = await o.pilot.ports.store.get(CLIENT, "period-budget",
    "2026-12-01-31d");
  await o.pilot.close();
  return { said, days: b.ok ? b.record.days : undefined };
}

describe("the days the client asked for", () => {
  it("reach the sizing, and a longer calendar is refused", async () => {
    const r = await calendarSaid({ days: 7, periodBudget: rich });
    expect(r.days).toBe(7);
    expect(r.said[0]).toMatch(/"days": ?7/);
    expect(r.said[0]).toMatch(/"part": ?"sizing"/);
    expect(r.said.join("\n")).toMatch(
      /over-size: the calendar runs \d+ days and the client asked for 7/);
  }, 120_000);

  it("a calendar of more slots than the budget holds is refused",
    async () => {
      const r = await calendarSaid({ days: 7, periodBudget: { budgets: {
        contentCreating: "100.00", boostingAndOthers: "0.00" } } });
      expect(r.said.join("\n")).toMatch(
        /over-size: the calendar holds \d+ pieces/);
    }, 120_000);

  it("the days asked at intake are kept the same way", async () => {
    const folder = tempRun();
    const o = await openPilot({ folder, root: ROOT, session: scripted() });
    if (!o.ok) throw new Error(o.message);
    const d = decisionsOf();
    await drive(o.pilot, { ...d, intake: { ...d.intake!, days: 7 } });
    const b = await o.pilot.ports.store.get(CLIENT, "period-budget",
      "2026-12-01-31d");
    await o.pilot.close();
    expect(b.ok && b.record.days).toBe(7);
  }, 120_000);
});
