// An ad that waits for its film's report (ads-signature.ts): it is tried
// again each run, and it holds back its own platform alone.
import { noTry } from "../../../tools/lib/seat-silence.mjs";
import { MAX_TRIES, type AdsRun, type AdsState } from "./ads-core";
import type { AdsPlatform } from "./ads-ports";
import { oursHeld } from "./ads-waits";
import { clearMatter, fileMatter } from "./team-matter";

export const waitsOn = (s: AdsState, platform: AdsPlatform) =>
  Object.values(s.creatives).some((c) => c.creative.waiting !== undefined
    && c.creative.platform === platform);

/** The ads the client can be asked about. */
export const readyAds = (s: AdsState) =>
  Object.values(s.creatives).filter((c) => !c.creative.waiting);

export async function signWaiting(r: AdsRun) {
  for (const [id, c] of Object.entries(r.s.creatives)) {
    if (!c.creative.waiting) continue;
    const n = `sign/${id}`;
    // each signing is a paid reading: a refused ad is not asked forever
    if ((r.s.failures[n] ?? 0) >= MAX_TRIES) continue;
    r.s.held[id] = [c.creative.waiting];
    try {
      const made = await r.p.preview.sign?.(r.client, r.order, r.s.plan!,
        c.creative) ?? c.creative;
      c.creative = made;
      // a signing that ran through ends its row of failures
      delete r.s.failures[n];
      if (made.waiting) { r.s.held[id] = [made.waiting]; continue; }
      delete r.s.held[id];
      Object.assign(c, { status: "shown", shownAt: r.at });
      delete c.told;
      delete c.print;
      c.late = true;
    } catch (e) {
      // a seat that did not answer refused nothing: it is asked again
      if (!noTry(e)) r.s.failures[n] = (r.s.failures[n] ?? 0) + 1;
      r.s.held[id] = [String((e as Error).message)];
    }
  }
}

/** One team matter for each ad held on our side, naming why; closed once
 * the ad goes on, or waits for the client. */
export async function waitMatters(r: AdsRun) {
  const ours = oursHeld(r.s);
  for (const [id, c] of Object.entries(r.s.creatives)) {
    const key = `${r.client}/${r.order}/ad-waits/${id}`;
    if (!ours.includes(id)) { await clearMatter(r.e, key); continue; }
    await fileMatter(r.e, key, { seat: "ppc-specialist",
      client: r.client, order: r.order, kind: "ads-held", at: r.at,
      reasons: [`the ${c.creative.platform} ad waits: `
        + `${r.s.held[id]?.[0] ?? c.creative.waiting}`] });
  }
}
