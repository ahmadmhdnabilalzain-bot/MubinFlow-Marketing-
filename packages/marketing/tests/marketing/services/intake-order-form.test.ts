// The order's form as the chat holds it (LEDGER 5dp): asked until it
// files, filed at the yes, never asked of a client who filled it before;
// and the address of a list with no site survey is kept.
import { describe, expect, it } from "vitest";
import {
  marketingFormFault, marketingFormFiled, marketingFormGuide,
  type MarketingFormPort,
} from "../../../src/marketing/services/intake-chat-order-form";
import { marketingSiteKept }
  from "../../../src/marketing/services/intake-chat-study";
import { t9Rig } from "./t9-kit";

function port(filed = false, has = true) {
  const sent: unknown[] = [];
  const p: MarketingFormPort = {
    asks: () => has ? "goal: a | b" : undefined,
    fault: (_s, f) => f["goal"] ? undefined : "choose a goal",
    filed: async () => filed,
    file: async (_c, _o, _s, f) => { sent.push(f); return { ok: true }; },
  };
  return { p, sent };
}
const st = (orderForm?: Record<string, unknown>) => ({ client: "c",
  order: "o", service: "organic-social",
  ...(orderForm ? { orderForm } : {}) }) as never;

describe("the order's form in the chat", () => {
  it("holds the brief until the fields would file", async () => {
    const { p, sent } = port();
    expect(await marketingFormFault(p, st())).toContain("choose a goal");
    expect(await marketingFormFiled(p, st())).toContain("choose a goal");
    expect(await marketingFormFault(p, st({ goal: "a" }))).toBeUndefined();
    expect(await marketingFormFiled(p, st({ goal: "a" }))).toBeUndefined();
    expect(sent).toEqual([{ goal: "a" }]);
  });
  it("asks nothing of a form filled before, or of none", async () => {
    expect(await marketingFormGuide(port(true).p, st())).toBeUndefined();
    expect(await marketingFormFault(port(false, false).p, st()))
      .toBeUndefined();
    expect(await marketingFormFault(undefined, st())).toBeUndefined();
  });
  it("keeps the address a client gave, and nothing that is not one",
    async () => {
      const { ports } = await t9Rig({});
      const keep = (value: string) => marketingSiteKept(ports,
        { client: "demo-bakery", floor: { site: { value } } },
        "2026-12-07T09:00:00.000Z");
      const held = async () => {
        const r = await ports.store.get("demo-bakery", "intake",
          "demo-bakery");
        return r.ok ? r.record.website : undefined;
      };
      await keep("none yet");
      expect(await held()).toBeUndefined();
      await keep("flourandfig.ae");
      expect(await held()).toBe("https://flourandfig.ae");
    });
});
