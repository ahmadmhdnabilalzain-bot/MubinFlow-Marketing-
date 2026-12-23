// The next service must get as far as the model with the profile: the
// door refuses a call that names no service, so a seat asked through
// askOf has to carry its own.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { askOf } from "../src/model-ask";

let root = "";
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
});

describe("a seat's call through the door", () => {
  it("names its service", async () => {
    root = mkdtempSync(path.join(tmpdir(), "seat-door-"));
    // no command line on the path: nothing is ever sent or spent
    vi.stubEnv("PATH", root);
    const ask = await askOf({ MF_JOBS_ROOT: root },
      { job: "INT-test", service: "seo-geo" });
    const said = await ask!({ role: "seo-specialist", system: "s",
      task: "t" }).then(() => "", (e: Error) => e.message);
    expect(said).not.toMatch(/names no service/);
    expect(said).not.toBe("");
  });
});
