// 5ca: the built host reads every mail that states a sum before it is
// queued; a refused one is never kept.
import { describe, expect, it } from "vitest";
import { queueClientMessage } from "@payroll/marketing-worker-service";
import { CLIENT, freshDb, host } from "./kit";

describe("the host's mail reader", () => {
  it("is in place once the host is built", async () => {
    const h = await host(await freshDb(), { mailReader: async () =>
      ({ ok: false, reason: "our price" }) });
    expect(h).toBeTruthy();
    const e = { records: { get: async () => undefined,
      put: async () => { throw new Error("kept"); } } } as never;
    await expect(queueClientMessage(e, { client: CLIENT, key: "m-1",
      kind: "note", at: "2026-12-20T06:00:00Z",
      en: "Your budget covers AED 3000 for us.",
      ar: "الخطة جاهزة لديكم الآن." })).rejects.toThrow(/our price/);
  });
});
