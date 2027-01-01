// LEDGER 5dp: an abandoned checkout's chat is no order to a chat's ruling.
import { expect, it } from "vitest";
import { inChat } from "../src/order-words";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";

const said = (text: string) =>
  [{ from: "client", text, at: "2026-11-01T09:00:00.000Z" }];
const RECORDS: Record<string, object[]> = {
  "intake-chat": [
    { client: "c1", order: "o1", service: "organic-social",
      turns: said("PAID WORD") },
    { client: "c1", order: "o2", service: "website",
      turns: said("ABANDONED WORD") }],
  "signup-order": [
    { id: "o1", client: "c1", service: "organic-social", state: "paid" },
    { id: "o2", client: "c1", service: "website",
      state: "awaiting-payment" }],
};
const h = { time: { iso: () => "2026-11-10T00:00:00Z" }, ports: { store: {
  get: async () => ({ ok: false, code: "not-found", message: "none" }),
  create: async () => ({ ok: true }),
  list: async (_c: string, kind: string,
    keep?: (r: never) => boolean) => ({ ok: true,
    records: (RECORDS[kind] ?? []).filter((r) => !keep || keep(r as never))
      .map((record) => ({ record })) }) } } } as never;

it("takes the paid order where no service is named", async () => {
  const shown = await inChat(h, "c1", { job: "INT-intake-c1" },
    () => asRuling(() => chatFirst(async () => ruledTask("q"))));
  expect(shown).toContain("PAID WORD");
  expect(shown).not.toContain("ABANDONED WORD");
});
