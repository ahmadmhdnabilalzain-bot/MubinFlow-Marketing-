// A website job whose documents cannot be read is never "no build": the
// approval says it cannot be read just now.
import { describe, expect, it } from "vitest";
import { approveFinal } from "../src/server/job-delivery";

const store = (documents: unknown) => ({
  list: async () => documents,
  get: async () => ({ ok: false, code: "not-found", message: "none" }),
  create: async () => ({ ok: true, version: 1 }),
  replace: async () => ({ ok: true, version: 1 }),
  transaction: async () => ({ ok: true, count: 1 }),
});
const down = { ok: false, code: "transaction-failed", message: "down" };
const ask = (documents: unknown) => approveFinal(
  { ports: { store: store(documents) } } as never,
  { signer: { role: "client", name: "A" } } as never, "demo-bakery",
  "C-9999-J001");

describe("approving over unread documents", () => {
  it("says it cannot be read", async () => {
    expect(await ask(down)).toMatchObject({ ok: false, code: "unread" });
  });
  it("with a good empty read there is no build", async () => {
    expect(await ask({ ok: true, records: [] }))
      .toMatchObject({ ok: false, code: "no-build" });
  });
});
