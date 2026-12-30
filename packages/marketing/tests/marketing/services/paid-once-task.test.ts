// A session with tools is never replayed. What keeps it from being bought
// twice is its task: a finished one is not started again by the next
// pass, and a run that throws is tried a second time and then rests.
import { describe, expect, it } from "vitest";
import { marketingHeldAlarm }
  from "../../../src/marketing";
import { CLIENT, m2aRig, PERIOD } from "./m2a-kit";

const SUBJECT = "talk t-9";

async function rig(throws: boolean) {
  const r = await m2aRig({ script: (t) => {
    if (t.artifact !== "escalation") return undefined;
    if (throws) throw new Error("the run broke");
    return { calls: [{ tool: "alarm_answer", input: { client: CLIENT,
      kind: "talk-held", subject: SUBJECT, answer: { kind: "action",
        words: "I have read it and act on it." } } }] };
  } });
  const now = await r.ports.clock.now();
  if (!now.ok) throw new Error("no clock");
  expect(await marketingHeldAlarm(r.ports.store, CLIENT, SUBJECT, "x",
    "talk t-9 is held", now.instant, "run", "account-manager")).toBe(true);
  return r;
}
type R = Awaited<ReturnType<typeof rig>>;
const runs = async (r: R) => {
  const l = await r.ports.store.list(CLIENT, "agent-run",
    (x) => x.agent === "account-manager");
  return l.ok ? l.records.length : -1;
};
const pass = (r: R) =>
  r.make().runClient({ client: CLIENT, period: PERIOD });

describe("a session with tools", () => {
  it("is not started again once its task is finished", async () => {
    const r = await rig(false);
    await pass(r);
    const first = await runs(r);
    expect(first).toBe(1);
    for (let n = 0; n < 3; n += 1) await pass(r);
    expect(await runs(r)).toBe(first);
  }, 60_000);

  it("that throws is run twice and then rests", async () => {
    const r = await rig(true);
    for (let n = 0; n < 4; n += 1) await pass(r);
    expect(await runs(r)).toBe(2);
  }, 60_000);
});
