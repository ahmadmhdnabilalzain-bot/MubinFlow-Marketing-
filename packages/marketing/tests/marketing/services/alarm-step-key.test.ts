// The step key of a row is a task key: 80 characters, whatever the row is
// called, how often it came back or was asked again. Two rows never share
// one.
import { describe, expect, it } from "vitest";
import {
  marketingFigureSteps, marketingMemoryStore,
} from "../../../src/marketing";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { marketingHeldAlarm }
  from "../../../src/marketing/services/talks-held";
import { PERIOD } from "./m2a-kit";

const CLIENT = "rimal-cafe";
const NOW = "2026-12-07T09:00:00.000Z";
const LONG = "list 0123456789ab INT-social-o-9f3a2b7c4d1e talk-held-"
  + `matter-of-the-second-take ${NOW}`;

/** One open row a subject, each come back `opened` times. */
async function world(opened: number, subjects: string[], asked = 0) {
  const store = marketingMemoryStore();
  await store.create(CLIENT, "client-number", { client: CLIENT, n: 7,
    owner: CLIENT, at: NOW });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: NOW } as never);
  for (const subject of subjects) {
    await marketingHeldAlarm(store, CLIENT, subject, "a held talk", "why",
      NOW, "run", "account-manager");
    const got = await store.get(CLIENT, "alarm", `talk-held/${subject}`);
    if (!got.ok) throw new Error(got.message);
    const history = Array.from({ length: opened }, () =>
      ({ raisedAt: NOW, closedAt: NOW, figures: "why" }));
    const put = await store.replace(CLIENT, "alarm",
      { ...got.record, history, ...(asked ? { askings: Array.from(
        { length: asked }, () => ({ at: NOW, until: NOW, figures: "why" })) }
        : {}) } as never, got.version);
    if (!put.ok) throw new Error(put.message);
  }
  const steps = await marketingFigureSteps(store, CLIENT, PERIOD, NOW);
  const tasks = async () => {
    const got: boolean[] = [];
    for (const s of steps) {
      got.push((await marketingEnsureTask(store, CLIENT, s,
        { docs: [], period: PERIOD } as never, NOW)).ok);
    }
    return got;
  };
  return { keys: steps.map((s) => s.key!), tasks };
}

describe("the step key of a row", () => {
  it.each([0, 1, 10, 100])("makes a task after %i openings", async (n) => {
    const w = await world(n, [LONG]);
    expect(w.keys).toHaveLength(1);
    expect(await w.tasks()).toEqual([true]);
    // room for the number of a later asking
    expect(`${w.keys[0]}-ask9999`.length).toBeLessThanOrEqual(80);
  });

  // 74 of the name, "-o10" and "-a1": 81 before, refused as a task
  it("makes a task after it came back and was asked again", async () => {
    const w = await world(10, [LONG], 1);
    expect(await w.tasks()).toEqual([true]);
  });

  it("is not shared by two rows that begin alike", async () => {
    const w = await world(0, [`${LONG} one`, `${LONG} two`]);
    expect(new Set(w.keys).size).toBe(2);
    expect(await w.tasks()).toEqual([true, true]);
  });

  it("is the name itself where nothing of it has to change", async () => {
    const w = await world(1, ["talk-J1"]);
    expect(w.keys).toEqual(["alarm-talk-held-talk-J1-o1"]);
  });

  it.each([["a b", "a-b"], ["صورة المحل", "صورة المطعم"]])(
    "is not shared by %s and %s", async (one, two) => {
      const w = await world(0, [one, two]);
      expect(new Set(w.keys).size).toBe(2);
      expect(await w.tasks()).toEqual([true, true]);
    });

  it("is not made twice for one name", async () => {
    const w = await world(0, [LONG, LONG]);
    expect(w.keys).toHaveLength(1);
  });
});
