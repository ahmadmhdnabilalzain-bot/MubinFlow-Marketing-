// A task that exists to carry a talk names one the store holds.
import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";
const task = (more: object = {}) => ({ id: B, client: CLIENT,
  agent: "copywriter", artifact: "consult", step: "start", version: 1,
  todo: "Answer.", builtFrom: [], period: "2026-12-01-31d",
  state: "queued", createdAt: AT, ...more });

describe("a talk task", () => {
  it.each([["no talk", {}], ["a talk not held", { key: A }]])(
    "is refused naming %s", async (_name, more) => {
      const r = await m2aRig();
      const w = await r.ports.store.create(CLIENT, "task",
        task(more) as never);
      expect(!w.ok && w.message).toContain("talk");
    });
  it("is kept when its talk is held", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "consult", { id: A, client: CLIENT,
      asker: "project-manager", to: "copywriter", askerTask: A,
      consultTask: B, n: 1, question: "Warm?", state: "open",
      channel: "consult", askedAt: AT, turns: [{ by: "project-manager",
        kind: "ask", text: "Warm?", at: AT }] } as never);
    const w = await r.ports.store.create(CLIENT, "task",
      task({ key: A }) as never);
    expect(w.ok).toBe(true);
  });
});
