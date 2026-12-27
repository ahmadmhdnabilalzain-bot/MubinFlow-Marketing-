// A chat desk that cannot load is said aloud (LEDGER 5bz): the health
// address answers red, never only a line in a log.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";

vi.mock("../src/server/chat-desk-engine", () => ({
  deskEngine: () => Promise.reject(new Error("Cannot find module")),
}));

const { GET } = await import("../src/app/health/route");
const { startChatDesk } = await import("../src/server/chat-desk-host");

afterAll(() => { vi.unstubAllEnvs(); });

describe("a chat desk that cannot load", () => {
  it("turns the health address red", async () => {
    vi.stubEnv("MARKETING_RUN_FOLDER",
      fs.mkdtempSync(path.join(os.tmpdir(), "desk-down-")));
    expect(GET().status).toBe(200);
    vi.spyOn(console, "error").mockImplementation(() => {});
    startChatDesk();
    await vi.waitFor(() => { expect(GET().status).toBe(503); },
      { timeout: 20_000, interval: 500 });
    expect(await GET().json())
      .toMatchObject({ ok: false, stopped: ["chat desk"] });
  }, 30_000);
});
