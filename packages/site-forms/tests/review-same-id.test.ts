import { describe, expect, it } from "vitest";
import {
  marketingIsKey,
} from "@payroll/marketing/marketing";
import { createFormHandler, type InboxNote } from "../src";
import { post, spec, world } from "./kit";

async function door() {
  const keys: string[] = [];
  const { doors } = await world();
  const form = createFormHandler(spec({ destination: "inbox",
    crm: undefined }), { cap: doors.cap, clock: doors.clock,
    inbox: { deliver: async (_c, _n, note: InboxNote) => {
      keys.push(note.idempotencyKey);
      return { ok: true, ref: "r" };
    } } });
  return { keys, form };
}

describe("two enquiries that arrive with one id", () => {
  it("never share a key, and a resend keeps its own", async () => {
    const { keys, form } = await door();
    const id = "sub-same-moment-0001";
    await form.submit(post({ submissionId: id }));
    await form.submit(post({ submissionId: id, name: "Omar Said",
      email: "omar@customers.example" }));
    await form.submit(post({ submissionId: id }));
    expect(keys).toHaveLength(3);
    expect(keys[0]).not.toBe(keys[1]);
    expect(keys[2]).toBe(keys[0]);
  });
  it("makes a key the connectors accept for the longest ids",
    async () => {
      const { keys, form } = await door();
      await form.submit(post({ submissionId: "a".repeat(64) }));
      expect(marketingIsKey(keys[0])).toBe(true);
    });
});
