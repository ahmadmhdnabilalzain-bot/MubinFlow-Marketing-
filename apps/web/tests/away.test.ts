// The database away: a signed-in person is told it cannot be shown,
// with 503 and their session kept, never sent to sign in.
import { marketingMemoryIdentity } from "@payroll/marketing/marketing";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

const seat = vi.hoisted(() => ({ now: "away" as "away" | "in" | "out" }));
vi.mock("../src/server/seat", () => {
  class SeatUnreadable extends Error {}
  return { SeatUnreadable, currentSeat: async () => {
    if (seat.now === "away") throw new SeatUnreadable();
    return seat.now === "in" ? { client: "demo" } : null;
  } };
});
vi.mock("next-intl/server", () => ({
  getLocale: async () => "en",
  getTranslations: async () => () =>
    "We can't show this right now. Please try again in a few minutes.",
}));

const ask = async (to: string) => (await import("../src/app/away/route"))
  .GET(new NextRequest(`http://x.test/away?to=${encodeURIComponent(to)}`));

describe("a sessions store that fails", () => {
  it("does not say the person is signed out", async () => {
    const store = { put: async () => {}, del: async () => {},
      get: async () => { throw new Error("connection refused"); } };
    const { port } = marketingMemoryIdentity(() => "id", { store });
    expect(await port.current("abc")).toMatchObject({ ok: false,
      code: "unreadable" });
  });
});

describe("the page said meanwhile", () => {
  it("is a 503 that comes back by itself, the session kept", async () => {
    seat.now = "away";
    const r = await ask("/client/chat");
    expect(r.status).toBe(503);
    expect(await r.text()).toMatch(/can&#39;t|can't show this right now/);
    expect(r.headers.get("set-cookie")).toBeNull();
  });
  it("goes back once it can tell, and only inside the client's pages",
    async () => {
      seat.now = "in";
      expect((await ask("/client/chat")).headers.get("location"))
        .toBe("/marketing/client/chat");
      expect((await ask("https://evil.example")).headers.get("location"))
        .toBe("/marketing/client");
      expect((await ask("/client/chat?q=a+b")).headers.get("location"))
        .toBe("/marketing/client/chat?q=a+b");
      for (const out of ["/client/../team", "/client/%2e%2e/team",
        "/client/.."]) {
        expect((await ask(out)).headers.get("location"))
          .toBe("/marketing/client");
      }
      seat.now = "out";
      expect((await ask("/client")).headers.get("location"))
        .toBe("/marketing/sign-in");
    });
});
