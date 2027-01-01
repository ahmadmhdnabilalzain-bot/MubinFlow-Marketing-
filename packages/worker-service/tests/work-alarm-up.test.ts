// An open alarm is work of the day it stands, with the account manager or
// sent up: the tick takes its step without waiting for a day that has
// other work, and a step taken to its end is not asked again.
import { describe, expect, it } from "vitest";
import { marketingFigureSteps } from "@payroll/marketing/marketing";
import { m2aRig, CLIENT } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { readWork } from "../src/work";

const PERIOD = "2027-06-01-1d";
const AT = "2026-12-07T07:30:00.000Z";

async function standing(escalated: boolean) {
  const r = await m2aRig();
  const ports = r.ports as never as Parameters<typeof readWork>[0];
  const put = async (collection: "alarm" | "task", record: object) => {
    const w = await r.ports.store.create(CLIENT, collection,
      record as never);
    if (!w.ok) throw new Error(w.message);
  };
  await put("alarm", { client: CLIENT, kind: "week-behind",
    subject: "instagram/Reach/2026-W48", raisedAt: AT, answerBy: AT,
    ...(escalated ? { escalatedAt: AT } : {}), figures: "Reach is low.",
    clientWords: "Reach is low.",
    owner: "account-manager" });
  const open = async () => {
    const got = await readWork(ports, CLIENT, PERIOD);
    if (!got.ok) throw new Error(got.message);
    return got.work.agent.filter((s) => s.artifact === "escalation");
  };
  return { r, ports, put, open };
}

describe.each([
  ["with the account manager", false, "account-manager"],
  ["sent up", true, "operations-manager"],
])("an alarm %s", (_name, escalated, by) => {
  it("is open work: the step a walk of the day gives", async () => {
    const { r, open } = await standing(escalated);
    const now = await r.ports.clock.now();
    const walks = await marketingFigureSteps(r.ports.store, CLIENT, PERIOD,
      now.ok ? now.instant : AT);
    expect(await open()).toEqual(walks.filter((s) =>
      s.artifact === "escalation"));
    expect(await open()).toMatchObject([{ by }]);
  });

  it("is not work again once its step is over", async () => {
    const { put, open } = await standing(escalated);
    const [step] = await open();
    await put("task", { id: "00000000-0000-4000-8000-00000000000c",
      client: CLIENT, agent: by, artifact: "escalation", key: step!.key,
      step: "start", builtFrom: [], period: PERIOD,
      todo: "Answer the alarm.", version: 1, state: "done", createdAt: AT });
    expect(await open()).toEqual([]);
  });
});

describe("a clock that cannot be read", () => {
  it("is said, never an empty list", async () => {
    const { ports } = await standing(false);
    const clock = { ...ports.clock, now: async () => ({
      ok: false as const, code: "unavailable", message: "no clock" }) };
    const got = await readWork({ ...ports, clock } as never, CLIENT, PERIOD);
    expect(got).toMatchObject({ ok: false });
  });
});
