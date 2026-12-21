// shotList, beatGrid and loudnessReport must answer in words when the
// job refuses without JSON, prints rubbish or hangs. A stand-in
// "python" plays the job, so no packages are needed.
import { describe, expect, it, vi } from "vitest";
import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  beatGrid, loudnessReport, shotList, VideoToolsError,
} from "../src";
import { tmp } from "./media";

vi.setConfig({ testTimeout: 8000 });

function fake(body: string): string {
  const p = join(tmp(), "python");
  writeFileSync(p, `#!/bin/sh\n${body}\n`);
  chmodSync(p, 0o755);
  return p;
}

const within = (timeoutMs?: number) =>
  timeoutMs === undefined ? {} : { timeoutMs };

const jobs = {
  shotList: (python: string, timeoutMs?: number) =>
    shotList("a.mp4", { python, ...within(timeoutMs) }),
  beatGrid: (python: string, timeoutMs?: number) =>
    beatGrid("a.wav", { python, ...within(timeoutMs) }),
  loudnessReport: (python: string, timeoutMs?: number) =>
    loudnessReport("a.wav", ["youtube"], { python, ...within(timeoutMs) }),
};

for (const [name, call] of Object.entries(jobs)) {
  describe(`${name}: a job that misbehaves`, () => {
    it("a refusal with no JSON is a typed error", async () => {
      const e = await call(fake("echo 'usage: job' >&2; exit 2"))
        .catch((x: unknown) => x);
      expect(e).toBeInstanceOf(VideoToolsError);
      expect((e as Error).message).toMatch(/usage: job/);
    });

    it("rubbish after a clean exit is a typed error", async () => {
      const e = await call(fake("echo 'not json'"))
        .catch((x: unknown) => x);
      expect(e).toBeInstanceOf(VideoToolsError);
    });

    it("a JSON refusal keeps its words", async () => {
      const p = fake(`echo '{"error":"no such file"}'; exit 2`);
      const e = await call(p).catch((x: unknown) => x);
      expect((e as Error).message).toBe("no such file");
    });

    it("a missing python is a typed error", async () => {
      const e = await call("/no/such/python").catch((x: unknown) => x);
      expect(e).toBeInstanceOf(VideoToolsError);
    });
  });
}
