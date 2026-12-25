// The queue worker's gate and the service's own reading, for the one talk
// turn that runs unpaid.
import { describe, expect, it } from "vitest";
import { m2aRig, CLIENT }
  from "../../marketing/tests/marketing/services/m2a-kit";
import { marketingWatched }
  from "../../marketing/src/marketing/services/intake-watch-talk";
import { spendGates } from "../src/spend-gate";
import { readWork } from "../src/work";

const BAD = { ok: false, lost: false, reason: "it asks again",
  words: "I have read it and this is my finding." };
const AT = "2026-12-07T09:00:00.000Z";

async function raised() {
  const r = await m2aRig();
  const run = { cur: { client: CLIENT, order: "o1" } as never, refused: 0 };
  for (let i = 0; i < 2; i++) {
    await marketingWatched(r.ports.store, run, BAD, "Where?", AT);
  }
  const l = await r.ports.store.list(CLIENT, "consult");
  if (!l.ok) throw new Error(l.message);
  return { r, talk: l.records[0]!.record };
}

describe("a talk turn before payment, in the service", () => {
  it("passes the unit gate for that turn and no other unit", async () => {
    const { r, talk } = await raised();
    const { unit } = spendGates(r.ports.store, () => Date.UTC(2031, 0, 1));
    const may = async (id?: string) => (await unit({ client: CLIENT,
      ...(id ? { payload: { task: { id } } } : {}) })).ok;
    // the ruler's turn is the talk's `consultTask` of the manager
    const all = await r.ports.store.list(CLIENT, "task",
      (t) => t.key === talk.id && t.agent === "managing-director");
    if (!all.ok) throw new Error(all.message);
    expect(await may(all.records[0]!.record.id)).toBe(true);
    expect(await may(talk.askerTask)).toBe(false);
    expect(await may("another-task")).toBe(false);
    expect(await may()).toBe(false);
  });

  it("counts an open talk as work of a later period", async () => {
    const { r } = await raised();
    const w = await readWork(r.ports as never, CLIENT, "2031-01-01-31d");
    if (!w.ok) throw new Error(w.message);
    expect(w.work.agent.filter((s) => (s.artifact as string) === "consult")
      .map((s) => s.by)).toEqual(["managing-director"]);
  });
});
