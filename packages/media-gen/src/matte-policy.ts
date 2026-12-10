// Where a cut-out runs: stills on the CPU; a film on the CPU only
// while that finishes within the time the host allows, else on RunPod.
// The CPU rate is a measured one (about 20 s a frame at 1024 px on a
// four-core machine, 2026-12-10), a default the host may overwrite.
import type { MatteJob } from "./matte-types";

export type Policy = {
  /** Seconds one frame takes on the CPU; 20 if unset. */
  cpuSecondsPerFrame?: number;
  /** The most seconds a film may take on the CPU; 300 if unset. */
  cpuBudgetSeconds?: number;
};

/** The place to run `j`, with the reason in words. */
export function chooseMatte(j: MatteJob, p: Policy = {}):
{ where: "cpu" | "runpod"; reason: string; cpuSeconds: number } {
  const per = p.cpuSecondsPerFrame ?? 20;
  const budget = p.cpuBudgetSeconds ?? 300;
  const frames = j.mode === "film" ? j.frames : 1;
  const cpuSeconds = frames * per;
  if (j.mode === "still") return { where: "cpu", cpuSeconds,
    reason: "a still is one frame, which the CPU does" };
  return cpuSeconds <= budget ? { where: "cpu", cpuSeconds,
    reason: `${frames} frames take about ${cpuSeconds} s on the CPU` }
    : { where: "runpod", cpuSeconds, reason: `${frames} frames would `
      + `take about ${cpuSeconds} s on the CPU, over ${budget} s` };
}
