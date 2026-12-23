// Each record the jobs write for a person is read by the owner's screen.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { retireLesson, serviceNotes } from
  "../src/server/service-notes-node";

const NOW = "2026-12-23T12:00:00.000Z";

describe("what the jobs record for the owner", () => {
  it("reads all five records and retires a lesson", async () => {
    const r = memoryRecords();
    await r.put("heartbeat", "p1", { owner: "p1", at:
      "2026-12-23T09:00:00.000Z", state: "working", aliveFor: 60 });
    await r.put("client-status", "cafe", { client: "cafe", at: NOW,
      state: "waiting", why: "all steps are in use" });
    await r.put("client-status", "shop", { client: "shop", at: NOW,
      state: "walked", why: "up to date" });
    await r.put("order-close", "cafe/o1", { client: "cafe", order: "o1",
      at: NOW, reason: "30 days without the client after payment" });
    await r.put("social-capacity", "cafe/o2", { at: NOW,
      why: "the queue is full", firstDay: "2027-01-05" });
    const id = "11111111-2222-4333-8444-555555555555";
    await r.put("lesson", `demo-cafe/${id}`, { id, client: "demo-cafe",
      scope: "client", roles: ["social-media-manager"],
      artifacts: ["content-calendar"], trigger: "retro", ground: "taste",
      rule: "Do keep lines short.", evidence: "two month reports",
      status: "approved", proposedBy: "marketing-analyst",
      createdAt: NOW, hits: 0, repeats: 0, held: 0 });
    await r.put("lesson-retire-due", `demo-cafe/${id}`, { id,
      why: "no gain in two months" });
    const n = await serviceNotes(NOW, r);
    expect(n.processes).toMatchObject([{ owner: "p1", lost: true }]);
    expect(n.clients.map((c) => c.client)).toEqual(["cafe"]);
    expect(n.closed).toMatchObject([{ order: "o1" }]);
    expect(n.moved).toMatchObject([{ order: "o2", day: "2027-01-05" }]);
    expect(n.lessons).toMatchObject([{ id, rule: "Do keep lines short." }]);
    expect(await retireLesson("demo-cafe", id, r)).toBe(true);
    expect((await serviceNotes(NOW, r)).lessons).toEqual([]);
  });
});
