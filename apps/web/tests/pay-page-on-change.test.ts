// A change the client makes closes the open payment page first; when
// it cannot be closed, the change is not taken.
import { describe, expect, it, vi } from "vitest";

const w = vi.hoisted(() => ({ asked: [] as unknown[][], ok: false }));
vi.mock("../src/server/signup", () => ({ signupWorld: async () => ({
  flow: { closePage: async (...a: unknown[]) => { w.asked.push(a);
    return w.ok ? { ok: true } : { ok: false, code: "payment-page-open",
      message: "Your change was not saved." }; } } }) }));

describe("a chat change while a payment page is open", () => {
  it.each(["reply", "confirm", "reopen"] as const)(
    "%s is refused when the page will not close", async (kind) => {
      w.asked = [];
      const { runChat } = await import("../src/server/chat");
      const r = await runChat({ kind, client: "demo", text: "x",
        service: "website" });
      expect(r).toEqual({ ok: false, code: "payment-page-open",
        message: "Your change was not saved." });
      expect(w.asked).toEqual([["demo", "website"]]);
    });
});
