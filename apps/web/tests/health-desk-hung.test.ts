// A chat desk whose ticks never end is as stopped as one that cannot load
// (LEDGER 5bz): the health address answers red after the set rounds.
import { afterAll, describe, expect, it, vi } from "vitest";

vi.mock("../src/server/chat-desk", () => ({
  chatDesk: () => ({ sweep: () => new Promise(() => {}) }),
}));
vi.mock("../src/server/chat-desk-engine", () => ({
  deskEngine: () => Promise.resolve({}),
}));

const { GET } = await import("../src/app/health/route");
const { startChatDesk } = await import("../src/server/chat-desk-host");
const { HUNG_ROUNDS, TICK_MS, noteDesk } =
  await import("../src/server/desk-health");

afterAll(() => { vi.useRealTimers(); });

describe("a chat desk that hangs", () => {
  it("turns the health address red once no tick ends", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const start = Date.parse("2026-12-07T09:00:00Z");
    vi.setSystemTime(start);
    startChatDesk();
    vi.setSystemTime(start + HUNG_ROUNDS * TICK_MS);
    expect(GET().status).toBe(200);
    vi.setSystemTime(start + HUNG_ROUNDS * TICK_MS + 1);
    expect(GET().status).toBe(503);
    expect(await GET().json())
      .toMatchObject({ ok: false, stopped: ["chat desk"] });
    // a tick that ends clears it
    noteDesk(false);
    expect(GET().status).toBe(200);
  });
});
