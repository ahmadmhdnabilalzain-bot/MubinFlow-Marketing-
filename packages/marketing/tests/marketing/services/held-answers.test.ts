// One held row, answered by the account manager. A plain "yes" is no
// answer: the row stays open, the same task is asked again on the clock
// and nothing is bought from any other seat.
import { describe, expect, it } from "vitest";
import type { MarketingTask } from "@payroll/contract";
import {
  marketingHeldAlarm,
  type MarketingScript,
} from "../../../src/marketing";
import { CLIENT, m2aRig, PERIOD } from "./m2a-kit";

const SUBJECT = "talk t-1";
const YES = "Yes, fine, go ahead.";
const MINUTE = 60_000;

/** The manager's script: it answers every escalation with a bare yes. */
const plain = (t: MarketingTask): MarketingScript | undefined =>
  t.artifact !== "escalation" ? undefined : { calls: [{
    tool: "alarm_answer", input: { client: CLIENT, kind: "talk-held",
      subject: SUBJECT, answer: { kind: "action", words: YES } } }] };

async function rig() {
  const r = await m2aRig({ script: (t) => plain(t) ?? undefined });
  const now = await r.ports.clock.now();
  if (!now.ok) throw new Error("no clock");
  const filed = await marketingHeldAlarm(r.ports.store, CLIENT, SUBJECT,
    "a team matter", "talk t-1 is held", now.instant, "team");
  expect(filed).toBe(true);
  return r;
}
type R = Awaited<ReturnType<typeof rig>>;

const alarm = async (r: R) => {
  const a = await r.ports.store.get(CLIENT, "alarm",
    `talk-held/${SUBJECT}`);
  if (!a.ok) throw new Error(a.message);
  return a.record;
};

/** Walks for `hours`, the clock ten minutes on each time. */
async function walkFor(r: R, hours: number) {
  for (let m = 0; m < hours * 60; m += 10) {
    await r.make().runClient({ client: CLIENT, period: PERIOD });
    r.host.test.clock.advance(10 * MINUTE);
  }
}

const asked = async (r: R) => {
  const runs = await r.ports.store.list(CLIENT, "agent-run",
    (x) => x.agent === "account-manager");
  return runs.ok ? runs.records.length : -1;
};

const tasks = async (r: R) => {
  const l = await r.ports.store.list(CLIENT, "task",
    (t) => t.artifact === "escalation");
  return l.ok ? l.records.length : -1;
};

describe("a held row answered with a plain yes", () => {
  it("records nothing and keeps one row and one task", async () => {
    const r = await rig();
    await walkFor(r, 2);
    expect((await alarm(r)).answer).toBeUndefined();
    expect(await tasks(r)).toBe(1);
  }, 60_000);

  it("is asked on the clock only, for thirty hours", async () => {
    const r = await rig();
    await walkFor(r, 30);
    // 0, 1, 2; then 10 min, 1 h, 6 h, 12 h, 18 h, 24 h and 30 h
    expect(await asked(r)).toBeLessThanOrEqual(10);
    expect(await asked(r)).toBeGreaterThanOrEqual(9);
    expect(await tasks(r)).toBe(1);
  }, 120_000);
});

