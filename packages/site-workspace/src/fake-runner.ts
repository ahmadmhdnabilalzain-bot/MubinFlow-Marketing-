// A runner that runs nothing, for tests: it records each job and
// answers as it is told, and may write files (a built `dist/`).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { BuildJob, BuildResult, BuildRunner } from "./runner";

export type FakeRule = (job: BuildJob) => Partial<BuildResult> | void;

export class FakeRunner implements BuildRunner {
  readonly jobs: BuildJob[] = [];

  /** `rule` may answer and may touch the folder; the default is ok. */
  constructor(private readonly rule: FakeRule = () => undefined) {}

  run(job: BuildJob): Promise<BuildResult> {
    this.jobs.push(job);
    const said = this.rule(job) ?? {};
    return Promise.resolve({ ok: true, exitCode: 0, timedOut: false,
      output: "", ...said });
  }
}

/** A rule that makes a plain built site on `build`, and the `vite`
 * file on `install`. */
export function plainSite(files: Record<string, string> = {
  "index.html": "<!doctype html><title>x</title><p>hello</p>" }): FakeRule {
  return (job) => {
    const put = (rel: string, text: string) => {
      const abs = path.join(job.dir, rel);
      mkdirSync(path.dirname(abs), { recursive: true });
      writeFileSync(abs, text);
    };
    if (job.phase === "install") put("node_modules/.bin/vite", "#!/bin/sh");
    else for (const [k, v] of Object.entries(files)) put(`dist/${k}`, v);
  };
}
