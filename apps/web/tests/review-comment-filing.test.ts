// A change request is kept for the reading agent, which is paid for:
// never an empty one, nor one too long to be taken (LEDGER 4zh, 4za).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { CLIENT_WORDS_MAX } from "@payroll/marketing-client-api/limits";
import { askChange } from "../src/server/job-delivery";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "filing-"));
vi.stubEnv("MARKETING_SERVICE_FOLDER", dir);
afterAll(() => vi.unstubAllEnvs());

const filed = (): number => (fs.readdirSync(dir, { recursive: true,
  withFileTypes: true }).filter((f) => f.isFile())).length;
const ask = (words: string) => {
  const f = new FormData();
  f.set("request", words);
  // nothing past the filing is reached without a host
  return askChange({} as never, {} as never, "demo", "J1", f)
    .catch((e: unknown) => e);
};

describe("what is filed of a change request", () => {
  it("is nothing for empty words or words too long", async () => {
    await ask("   ");
    await ask("a".repeat(CLIENT_WORDS_MAX + 1));
    expect(filed()).toBe(0);
    await ask("Make the photo bigger");
    expect(filed()).toBeGreaterThan(0);
  }, 60_000);
});
