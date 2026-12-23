// An agency lesson from another client is read without any of that
// client's words.
import { describe, expect, it } from "vitest";
import { uid } from "../kit";
import { ASK, ART, CLIENT, rig } from "./lesson-kit";

describe("lesson_list across clients", () => {
  it("gives the rule, never the other client's words", async () => {
    const x = await rig();
    const put = x.lessons.put({ id: uid(77),
      client: "other-client", scope: "agency", roles:
        ["marketing-strategist"], artifacts: [ART], trigger: "return",
      ground: "rule", rule: "Do state the budget as a range.",
      evidence: "strategy-v1-p1", status: "approved",
      proposedBy: "creative-director", decidedBy: "account-manager",
      decidedAt: "2026-12-06T09:00:00.000Z", reason: "Otter Cafe asked",
      quotes: ["Otter Cafe wants AED 9 coffee"],
      also: ["otter-strategy-v2-p1"],
      createdAt: "2026-12-06T09:00:00.000Z", hits: 0, repeats: 0,
      held: 0 } as never);
    expect(put.ok, JSON.stringify(put)).toBe(true);
    const h = await x.as("marketing-strategist");
    const a = ASK(await h.call("lesson_list", { client: CLIENT }));
    expect(a.ok, a.message).toBe(true);
    const text = JSON.stringify(a.output);
    expect(text).toContain("Do state the budget as a range.");
    expect(text).not.toMatch(/otter|other-client|strategy-v1-p1/i);
  });
});
