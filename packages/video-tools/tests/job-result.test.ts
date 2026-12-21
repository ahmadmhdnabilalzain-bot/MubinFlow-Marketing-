// The two Python jobs (face hold, sync check) must answer in words
// whatever the job does: a usage error, rubbish on stdout, or a hang.
// A stand-in "python" script plays the job, so no packages are needed.
import { describe, expect, it, vi } from "vitest";
import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { faceHold, syncCheck, VideoToolsError } from "../src";
import { tmp } from "./media";

vi.setConfig({ testTimeout: 8000 });

function fake(body: string): string {
  const p = join(tmp(), "python");
  writeFileSync(p, `#!/bin/sh\n${body}\n`);
  chmodSync(p, 0o755);
  return p;
}

const jobs = {
  "face hold": (python: string, timeoutMs = 600_000) =>
    faceHold("ref.png", ["a.mp4"], { python, timeoutMs }),
  "sync check": (python: string, timeoutMs = 600_000) =>
    syncCheck("a.mp4", { python, timeoutMs }),
};

for (const [name, call] of Object.entries(jobs)) {
  describe(`${name}: a job that misbehaves`, () => {
    it("a usage error with nothing on stdout", async () => {
      const p = fake("echo 'usage: job' >&2; exit 2");
      const e = await call(p).catch((x: unknown) => x);
      expect(e).toBeInstanceOf(VideoToolsError);
      expect((e as Error).message).toMatch(/usage: job/);
    });

    it("rubbish on stdout after a clean exit", async () => {
      const e = await call(fake("echo 'not json'")).catch((x) => x);
      expect(e).toBeInstanceOf(VideoToolsError);
    });

    it("a refusal whose line is not JSON", async () => {
      const e = await call(fake("echo 'oops'; exit 2")).catch((x) => x);
      expect(e).toBeInstanceOf(VideoToolsError);
    });

    it("a job that outlives the time limit says so", async () => {
      const e = await call(fake("sleep 10"), 300).catch((x) => x);
      expect(e).toBeInstanceOf(VideoToolsError);
      expect((e as Error).message).toMatch(/did not finish within/);
    });
  });
}
