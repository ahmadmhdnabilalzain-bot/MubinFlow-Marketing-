// A card number typed into a form is never stored and never sent.
import { describe, expect, it } from "vitest";
import { createFormHandler, hasCard, type InboxNote } from "../src";
import { post, spec, world } from "./kit";

const VISA = "4111 1111 1111 1111";

describe("card numbers", () => {
  it("knows a card in any spacing or digits", () => {
    for (const t of [VISA, "4111-1111-1111-1111", "378282246310005",
      "card: 5555555555554444.", "٤١١١ ١١١١ ١١١١ ١١١١"]) {
      expect(hasCard(t), t).toBe(true);
    }
  });
  it("leaves phones, order numbers and dates alone", () => {
    for (const t of ["+971 50 123 4567", "00971501234567",
      "order 4111111111111112", "12/12/2026 10:30",
      "TRN 100123456700003"]) expect(hasCard(t), t).toBe(false);
  });
  it("refuses the send, hands nothing over and tells the visitor",
    async () => {
      const notes: InboxNote[] = [];
      const { doors } = await world();
      const form = createFormHandler(spec({ destination: "inbox",
        crm: undefined }), { cap: doors.cap, clock: doors.clock,
        inbox: { deliver: async (_c, _n, n) => {
          notes.push(n);
          return { ok: true, ref: "r" };
        } } });
      for (const over of [{ message: `pay with ${VISA}` },
        { name: `Amal ${VISA}` }]) {
        const a = await form.submit(post(over));
        expect(a.ok).toBe(false);
        if (a.ok) continue;
        expect(a.code).toBe("card-number");
        expect(a.notice).toMatch(/card number/i);
        expect(JSON.stringify(a)).not.toContain("4111");
      }
      expect(notes).toHaveLength(0);
    });
});
