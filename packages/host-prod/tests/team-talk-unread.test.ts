// The decider of a team matter is told even where reading the talk back
// fails: the telling needs nothing the read would give.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { openTeamTalk } from "../src/team-talk";

const AT = "2026-12-06T09:00:00.000Z";

describe("opening a team talk over a failed read", () => {
  it("still tells the decider", async () => {
    const base = marketingMemoryStore() as any;
    const store = { ...base, get: async () => ({ ok: false,
      code: "transaction-failed", message: "down" }) };
    const sent: string[] = [];
    const kept = new Map<string, unknown>();
    await openTeamTalk({ store, at: AT,
      records: { get: async (_c: string, k: string) => kept.get(k),
        put: async (_c: string, k: string, v: unknown) => {
          kept.set(k, v);
        } },
      host: { ports: { notify: { put: async (_c: string, n: any) => {
        sent.push(n.refersTo.at(-1));
        return { ok: true };
      } } } } } as never, "k1", { client: "demo-bakery", at: AT,
      seat: "copywriter", kind: "launch", reasons: ["it failed"] } as never,
    "operations-manager", "noted");
    expect(sent).toEqual(["operations-manager"]);
  });
});
