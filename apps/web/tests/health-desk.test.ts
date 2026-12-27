// A chat desk that cannot load is said aloud (LEDGER 5bz): the health
// address names it, still answering 200, and the team is told once.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";

vi.mock("../src/server/chat-desk-engine", () => ({
  deskEngine: () => Promise.reject(new Error("Cannot find module")),
}));

// the host's alert book, the one the owner's screen lists
const alerts: { subject: string; client: string | null }[] = [];
vi.mock("../src/server/host", () => ({
  kit: async () => ({ prod: { alerts: { book: {
    put: async (a: (typeof alerts)[number]) => { alerts.push(a); } } } } }),
}));

const { GET } = await import("../src/app/health/route");
const { startChatDesk } = await import("../src/server/chat-desk-host");

afterAll(() => { vi.unstubAllEnvs(); });

describe("a chat desk that cannot load", () => {
  it("is named by the health address, which stays 200", async () => {
    vi.stubEnv("MARKETING_RUN_FOLDER",
      fs.mkdtempSync(path.join(os.tmpdir(), "desk-down-")));
    expect(GET().status).toBe(200);
    vi.spyOn(console, "error").mockImplementation(() => {});
    startChatDesk();
    await vi.waitFor(async () => {
      expect(await GET().json())
        .toMatchObject({ stopped: ["chat desk"] });
    }, { timeout: 20_000, interval: 500 });
    expect(GET().status).toBe(200);
    // one alert, however many ticks fail after it
    await new Promise((r) => setTimeout(r, 6_000));
    expect(alerts).toMatchObject([
      { subject: "chat desk stopped", client: null }]);
  }, 40_000);
});
