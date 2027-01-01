// LEDGER 5dp: where the client's words cannot be read, neither the gate's
// ruler nor the intake's is given a case.
import { describe, expect, it } from "vitest";
import {
  marketingIntakeAsked, marketingIntakeJudged,
  type MarketingIntakeRuler,
} from "../../../src/marketing";
import { marketingGateSeen } from
  "../../../src/marketing/services/gate-seen";
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { CLIENT, m2aRig } from "./m2a-kit";

const down = <S extends object>(store: S): S => {
  const list = (store as { list: (...a: unknown[]) => unknown }).list
    .bind(store);
  return { ...store, list: async (...a: unknown[]) => a[1] === "intake-chat"
    ? { ok: false, message: "down" } : list(...a) };
};

const post = { id: "p1", words: "Come in.", builtFrom: [] };
const action = { id: "a1", client: CLIENT,
  payload: { type: "post", ref: "p1" } };
const gate = { get: async (_c: string, kind: string) => {
  const record = kind === "post" ? post : kind === "action" ? action
    : undefined;
  return record ? { ok: true, record } : { ok: false };
}, list: async (_c: string, kind: string) => ({ ok: true, records:
  (kind === "intake-chat" ? [{ client: CLIENT, turns: [{ from: "client",
    text: "no red", at: "2026-12-01T00:00:00Z" }] }]
    : kind === "post" ? [post] : []).map((record) => ({ record })) }),
create: async (_c: string, _k: string, v: unknown) =>
  ({ ok: true, record: v }) };

describe("with the client's words unread", () => {
  it("the gate's ruler is given no case", async () => {
    await expect(marketingGateSeen(gate as never, CLIENT, "a1"))
      .resolves.toMatchObject({ work: "Come in." });
    await expect(marketingGateSeen(down(gate) as never, CLIENT, "a1"))
      .rejects.toThrow(/down/);
  });

  it.each([["read", false], ["unread", true]] as const)(
    "the intake's ruler, words %s, is asked only when read",
    async (_n, unread) => {
      const r = await m2aRig(), asked: unknown[] = [];
      const ruler: MarketingIntakeRuler = pointedSeats({
        rule: async (_t, seen) => {
          asked.push(seen);
          return { enough: true, words: "Go on." };
        },
        have: async (who) => ({ confirmed: true, words: `${who} has it.` }),
      });
      const store = unread ? down(r.ports.store) : r.ports.store;
      for (let n = 1; n <= 4; n += 1) {
        const c = { client: CLIENT, order: "ord-1",
          at: "2026-12-26T09:00:00.000Z" };
        await marketingIntakeAsked(store, { work: 1, ...c, words: `v${n}` });
        await marketingIntakeJudged(store, { work: 1, ...c, enough: false,
          words: "No audience.", gaps: ["no audience is named"],
          draft: "THE DRAFT", form: [], said: [] }, ruler)
          .catch(() => undefined);
      }
      expect(asked.length > 0).toBe(!unread);
    });
});
