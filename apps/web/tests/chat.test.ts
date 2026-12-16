// The page's acts of the intake chat (LEDGER 4lm): through the same
// functions the page's actions call, the chat cannot be handed over
// while a required field is empty, whatever the agent says; a host
// with no agent refuses loudly; a full chat ends in the signed intake.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { chatAct, chatView, noChatAgent } from "../src/server/chat-run";

const C = "demo-bakery";
const ALL = [["business", "Dune Bakery"], ["audience", "families"],
  ["goal", "orders"], ["languages", "en"], ["pages", "home"],
  ["brand", "logo"], ["contact", "form"], ["approver", "owner"],
  ["existing-site", "none"], ["legal-pages", "no-special-need"]]
  .map(([field, value]) => ({ field: field!, value: value! }));

function agentOf(...turns: Parameters<MarketingIntakeAgent>[0] extends
  never ? never : Awaited<ReturnType<MarketingIntakeAgent>>[]) {
  let n = 0;
  const seen: unknown[] = [];
  const agent: MarketingIntakeAgent = async (i) => {
    seen.push(i.notice);
    return turns[Math.min(n++, turns.length - 1)]!;
  };
  return { agent, seen };
}

const world = () => marketingMemoryHost({ start: "2026-12-16T09:00:00.000Z" })
  .ports;

describe("the chat page's hand-over gate", () => {
  it("cannot be confirmed or handed over with a field empty", async () => {
    const ports = world();
    const { agent } = agentOf({ say: "Your business?" },
      { say: "Done?", ready: true,
        record: [{ field: "business", value: "Dune Bakery" }] },
      { say: "Who is it for?" });
    expect((await chatAct(ports, agent, { kind: "start", client: C,
      order: "o-1" })).ok).toBe(true);
    await chatAct(ports, agent, { kind: "reply", client: C,
      text: "Dune Bakery" });
    const c = await chatAct(ports, agent, { kind: "confirm", client: C });
    expect(c).toMatchObject({ ok: false, code: "not-ready" });
    const h = await chatAct(ports, agent, { kind: "hand-over", client: C });
    expect(h).toMatchObject({ ok: false, code: "not-ready" });
    expect(await chatView(ports, C)).toMatchObject({ status: "open",
      ready: false });
  });
  it("hands over a complete, confirmed chat", async () => {
    const ports = world();
    const { agent } = agentOf({ say: "Tell me about the business." },
      { say: "Shall I send this?", ready: true, record: ALL });
    await chatAct(ports, agent, { kind: "start", client: C, order: "o-1" });
    await chatAct(ports, agent, { kind: "reply", client: C, text: "all" });
    expect((await chatView(ports, C))?.ready).toBe(true);
    expect((await chatAct(ports, agent, { kind: "hand-over", client: C }))
      .ok).toBe(false);
    expect((await chatAct(ports, agent, { kind: "confirm", client: C }))
      .ok).toBe(true);
    expect((await chatAct(ports, agent, { kind: "hand-over", client: C }))
      .ok).toBe(true);
    expect((await chatView(ports, C))?.status).toBe("handed-over");
  });
  it("says plainly when the host has no agent", async () => {
    const r = await chatAct(world(), noChatAgent, { kind: "start",
      client: C, order: "o-1" });
    expect(r).toMatchObject({ ok: false, code: "agent-refused" });
    expect(r.message).toMatch(/not connected/);
  });
});
