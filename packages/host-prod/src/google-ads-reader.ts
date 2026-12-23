// The options of the Google reader and writer for one client's link.
// The developer token is not asked for (Google ended them on
// 2026-09-09).
import type { AdsOptions, Http }
  from "@payroll/marketing-connect-google";
import type { SessionDeps } from "./google-ads-session";
import type { AppRefs } from "./google-ads-signin";

export type GadsDeps = SessionDeps & { app: AppRefs; http?: Http;
  /** Pauses the client's running campaigns before a disconnect and
   * answers how many of them did not answer paused. */
  beforeUnlink?: (client: string) => Promise<number>;
  /** Whether a campaign of ours is switched on. */
  running?: (client: string) => Promise<boolean>;
  /** Told when a link ends with campaigns we could not stop. */
  orphaned?: (client: string) => Promise<void>;
  /** Told when an account is connected. */
  relinked?: (client: string) => Promise<void> };

/** `refreshRef` is sealed for the client; the application's id and
 * secret for the operator, so one reader opens both. */
export function readerOptions(d: GadsDeps, refreshRef: string,
  client: string, session = false): AdsOptions {
  const { secrets } = d;
  return { cap: d.adapter, holder: d.app.holder,
    app: { idRef: d.app.idRef, secretRef: d.app.secretRef }, refreshRef,
    now: () => Date.now(), ...(d.http ? { http: d.http } : {}),
    secrets: { ...secrets, open: async (holder, ref, cap) => {
      if (ref !== refreshRef) return secrets.open(holder, ref, d.app.adapter);
      const r = await secrets.open(client, ref, cap);
      if (!session || !r.ok) return r;
      // the link's sealed value holds the token among other things
      return { ...r, value: (JSON.parse(r.value) as { refresh: string })
        .refresh };
    } } } as AdsOptions;
}
