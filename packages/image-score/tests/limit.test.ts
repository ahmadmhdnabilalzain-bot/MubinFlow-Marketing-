// A scorer that hangs is stopped, with words that say so.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { pythonRunner } from "../src/run";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "score-limit-"));
const fake = path.join(dir, "python");
fs.writeFileSync(fake, "#!/bin/sh\nexec sleep 30\n", { mode: 0o755 });
const before = { ...process.env };
afterAll(() => { process.env = before; });

describe("a scorer that never answers", () => {
  it("is stopped at its time limit", async () => {
    process.env.IMAGE_SCORE_PYTHON = fake;
    process.env.IMAGE_SCORE_TIMEOUT_MS = "200";
    const from = Date.now();
    await expect(pythonRunner(["a.png"], "heuristic")).rejects
      .toThrow("timed out");
    expect(Date.now() - from).toBeLessThan(5000);
  });
});
