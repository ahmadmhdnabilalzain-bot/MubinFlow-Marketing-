// The held piece in the queue and the ruling manager's work are each
// read for their own order.
import { describe, expect, it, vi } from "vitest";
import { marketingClientQueue }
  from "../../../src/marketing/services/queue-list";
import { marketingRulerTodo }
  from "../../../src/marketing/services/talk-ruler-view";
import { CLIENT, doc, fakeStore, J1, J2 } from "./fake-kit";

const asked: unknown[] = [];
vi.mock("../../../src/marketing/services/toolhost-review", async (load) => ({
  ...await load<object>(),
  marketingAttentionShown: async (_r: unknown, _c: string, _i: unknown,
    work: unknown) => {
    asked.push(work);
    return null;
  } }));
vi.mock("../../../src/marketing/services/queue-facts", async (load) => ({
  ...await load<object>(),
  marketingGatherFacts: async () => ({ ok: true, facts: { usage: [],
    items: new Map([["a1", { flags: ["f"],
      facts: { attentionHold: true } }]]) } }) }));
vi.mock("@payroll/engine/marketing", async (load) => ({
  ...await load<object>(),
  marketingMayCarryOutBatch: () => ({ ok: true, results: [{ action: "a1",
    answer: { ok: false, persons: ["operator"], code: "flagged",
      message: "m" } }] }) }));

it("the queue shows what was seen of the action's own order", async () => {
  const store = fakeStore({ action: [{ id: "a1", state: "held",
    jobNumber: J2, allowedBy: { by: "awaiting" }, item: { type: "post",
      id: "p1" }, payload: { hash: "h" }, kind: "publish" }] });
  const clock: any = { now: async () => ({ ok: true, instant: "t" }),
    localDate: async () => ({ ok: true, date: "2027-02-01" }) };
  await marketingClientQueue(store, clock, CLIENT, { role: "operator" },
    "2027-02-01").catch(() => undefined);
  expect(asked).toEqual([{ jobNumber: J2 }]);
});

describe("the ruling manager", () => {
  it("reads the work of the talk's own order", async () => {
    const store = fakeStore({ task: [{ id: "t1", artifact:
      "copy-deliverable", version: 1, key: "rim-202702-001",
      todo: "make it" }], document: [doc(J2, 1, "draft",
      { body: { says: "of the second" } }), doc(J1, 1, "draft",
      { body: { says: "of the first" } }), { jobNumber: J1, body: {},
      envelope: { artifact: "client-brief", version: 1,
        status: "signed-off", clientApproval: {} } }] });
    const read = await marketingRulerTodo(store, { id: "talk", client:
      CLIENT, jobNumber: J1, askerTask: "t1", askedIn: "t1",
    question: "q", turns: [] } as never, "todo");
    expect(read).toContain("of the first");
    expect(read).not.toContain("of the second");
  });
});
