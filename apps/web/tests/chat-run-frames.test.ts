// LEDGER 5dp: a ruling in the intake chat's seats, the hand-over's too,
// has that chat's order in hand.
import { describe, expect, it, vi } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { chatAct } from "../src/server/chat-run";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";

const { seen } = vi.hoisted(() => ({ seen: {} as Record<string, string> }));

vi.mock("@payroll/marketing/marketing", async (real) => {
  // what a ruling from inside that act meets
  const probe = (act: string) => async () => {
    seen[act] = await asRuling(async () =>
      chatFirst(async () => ruledTask("q")))
      .then(() => "ruled", (e: Error) => e.message);
    return { ok: act !== "handOver", code: "x", message: "stop here" };
  };
  return { ...await real<object>(), marketingIntakeChat: () => ({
    start: probe("start"), confirm: probe("confirm"),
    handOver: probe("handOver") }) };
});

const act = (a: object) => chatAct({ store: marketingMemoryStore() } as never,
  {} as never, { client: "c1", ...a } as never);

describe("the intake chat's acts", () => {
  it("read the chat's order for the yes and for the hand-over", async () => {
    await act({ kind: "confirm", text: "yes" });
    expect(Object.keys(seen).sort()).toEqual(["confirm", "handOver"]);
    for (const said of Object.values(seen)) {
      expect(said).not.toMatch(/no order in hand/);
    }
  });
  it("name the order a start is for", async () => {
    await act({ kind: "start", order: "order-9" });
    expect(seen["start"]).toMatch(/order-9/);
  });
});
