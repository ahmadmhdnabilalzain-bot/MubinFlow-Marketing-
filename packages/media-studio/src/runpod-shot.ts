// Blender shots on the RunPod studio worker, as the host wires them:
// the key is opened when a render starts (never held), and a render
// goes out only with a measured seconds per frame and a price under
// the host's cap for the whole render. The host's own numbers: none
// is fixed here.
import {
  runpodBlenderRenderer, type ShotRenderer,
} from "@payroll/marketing-studio-three-d";

export type RunpodShotConfig = {
  endpointId: string;
  /** Opens the RunPod key for one render, or null if it is missing. */
  openKey: () => Promise<string | null>;
  /** Measured GPU seconds one frame takes; without it nothing is sent. */
  secondsPerFrame?: number | undefined;
  /** Millionths of a dollar for one GPU second, from the price table. */
  microsPerSecond: number;
  /** The Cycles samples the seconds per frame were measured at; a
   * render at more samples is priced up in proportion. 64 if unset. */
  samplesMeasured?: number | undefined;
  /** The most one render may cost, in millionths of a dollar. */
  capMicros: number;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
};

/** The guard: words to refuse the render, or undefined to go on. */
export function runpodShotGuard(c: RunpodShotConfig, frames: number,
  samples?: number): string | undefined {
  if (!c.secondsPerFrame) return "no measured GPU seconds per frame is "
    + "set, so a RunPod Blender render is not estimated or started";
  // Conservative: when the host did not say at which samples the
  // seconds per frame were measured, assume 64 and price any render at
  // more samples up in proportion, so a high-sample shot cannot slip
  // under the cap.
  const base = c.samplesMeasured ?? 64;
  const scale = samples && samples > base ? samples / base : 1;
  const est = Math.ceil(frames * c.secondsPerFrame * scale
    * c.microsPerSecond);
  return est > c.capMicros ? `the RunPod render is estimated at ${est} `
    + `micros for ${frames} frames, over the cap of ${c.capMicros}`
    : undefined;
}

const renderer = (c: RunpodShotConfig, key: string) =>
  runpodBlenderRenderer({ endpointId: c.endpointId, key,
    guard: (n, s) => runpodShotGuard(c, n, s),
    ...(c.fetch ? { fetch: c.fetch } : {}),
    ...(c.sleep ? { sleep: c.sleep } : {}) });

/** A shot renderer that opens its key at the moment of a render. */
export function runpodShotEngine(c: RunpodShotConfig): ShotRenderer {
  return {
    name: "blender",
    available: async () => c.endpointId ? { ok: true } : { ok: false,
      reason: "the RunPod studio endpoint is not set" },
    async render(shot, o) {
      const key = await c.openKey();
      if (!key) throw new Error("the RunPod key is not stored");
      return renderer(c, key).render(shot, o);
    },
    async model(shot, outDir) {
      const key = await c.openKey();
      if (!key) throw new Error("the RunPod key is not stored");
      return renderer(c, key).model!(shot, outDir);
    },
  };
}
