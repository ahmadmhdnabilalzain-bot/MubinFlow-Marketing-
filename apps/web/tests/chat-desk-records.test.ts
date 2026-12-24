// What a client sent is kept on disk, not in one process's memory, so
// a restart loses none of it (LEDGER 5bz).
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { deskRecords } from "../src/server/chat-desk-host";

const folder = mkdtempSync(path.join(tmpdir(), "desk-records-"));
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true, force: true });
});

describe("the desk's records", () => {
  it("live in the run folder when no service folder is named", async () => {
    vi.stubEnv("MARKETING_SERVICE_FOLDER", undefined);
    vi.stubEnv("MARKETING_RUN_FOLDER", folder);
    const r = await deskRecords();
    if (!r.change) throw new Error("these records cannot change");
    await r.change("chat-talk", "c1/website", () => ({ v: 1 }));
    expect(readdirSync(path.join(folder, "service"))).toContain(
      "chat-talk");
  });
});

describe("a production server with nowhere to keep a talk", () => {
  it("fails loudly instead of holding it in memory", async () => {
    vi.stubEnv("MARKETING_SERVICE_FOLDER", undefined);
    vi.stubEnv("MARKETING_RUN_FOLDER", undefined);
    vi.stubEnv("MARKETING_HOST", "file");
    vi.stubEnv("NODE_ENV", "production");
    await expect(deskRecords()).rejects.toThrow(/kept in memory/);
  });
});
