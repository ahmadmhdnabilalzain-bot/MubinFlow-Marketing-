// An ad that waits for its film's report (ads-signature.ts): it is tried
// again each run, and it holds back its own platform alone.
import { MAX_TRIES, type AdsRun, type AdsState } from "./ads-core";
import type { AdsPlatform } from "./ads-ports";

export const waitsOn = (s: AdsState, platform: AdsPlatform) =>
  Object.values(s.creatives).some((c) => c.creative.waiting !== undefined
    && c.creative.platform === platform);

/** The ads the client can be asked about. */
export const readyAds = (s: AdsState) =>
  Object.values(s.creatives).filter((c) => !c.creative.waiting);

export async function signWaiting(r: AdsRun) {
  for (const [id, c] of Object.entries(r.s.creatives)) {
    if (!c.creative.waiting) continue;
    r.s.held[id] = [c.creative.waiting];
    const n = `sign/${id}`;
    // each signing is a paid reading: a refused ad is not asked forever
    if ((r.s.failures[n] ?? 0) >= MAX_TRIES) continue;
    try {
      const made = await r.p.preview.sign?.(r.client, r.order, r.s.plan!,
        c.creative) ?? c.creative;
      c.creative = made;
      if (made.waiting) { r.s.held[id] = [made.waiting]; continue; }
      delete r.s.held[id];
      Object.assign(c, { status: "shown", shownAt: r.at });
      delete c.told;
      delete c.print;
      c.late = true;
    } catch (e) {
      r.s.failures[n] = (r.s.failures[n] ?? 0) + 1;
      r.s.held[id] = [String((e as Error).message)];
    }
  }
}
