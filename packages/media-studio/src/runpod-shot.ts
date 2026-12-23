// Blender shots on the RunPod studio worker, as the host wires them:
// the key is opened when a render starts (never held), and a render
// goes out only with a measured seconds per frame. No money figure
// stops one (4ys). The host's own numbers: none is fixed here.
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
  /** A figure from the host's settings. It stops nothing (4ys): the
   * usage gateway files what each render costs. */
  capMicros?: number;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
};

/** The guard: words to refuse the render, or undefined to go on. Only
 * a render that cannot be estimated is refused; no money figure stops
 * one (4ys). */
export function runpodShotGuard(c: RunpodShotConfig, _frames: number,
  _samples?: number): string | undefined {
  return c.secondsPerFrame ? undefined : "no measured GPU seconds per "
    + "frame is set, so a RunPod Blender render is not estimated or "
    + "started";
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
