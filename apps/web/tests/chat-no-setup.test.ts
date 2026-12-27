// A client with no set-up record at all writes in the chat and is
// answered: the chat asks nothing of the walk's view of the client.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { chatAct, chatView } from "../src/server/chat-run";
import { holding }
  from "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const C = "new-bakery";
const agent: MarketingIntakeAgent = async () =>
  ({ say: "Tell me about your bakery." });

describe("the chat of a client with no set-up", () => {
  it("answers what they write", async () => {
    const ports = marketingMemoryHost({ start: "2026-12-16T09:00:00.000Z" })
      .ports;
    for (const c of ["switch", "settings", "profile", "content-choice"]) {
      expect((await ports.store.get(C, c as never, C)).ok).toBe(false);
    }
    const who = { agent: holding(agent),
      reviewer: async () => ({ enough: false, gaps: ["more"] }) };
    await chatAct(ports, who, { kind: "start", client: C, order: "o-1" });
    const r = await chatAct(ports, who, { kind: "reply", client: C,
      text: "We sell bread." });
    expect(r).toMatchObject({ ok: true });
    const v = await chatView(ports, C);
    expect(JSON.stringify(v)).toContain("Tell me about your bakery.");
  });
});
