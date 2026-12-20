// The client's Search Console door for the month report (SEO-L3): the
// client has connected it when its `search-console` connection is
// linked and names a property. The read is the connect-google reader
// (read only, a refresh token sealed by the host); the Google
// application's id and secret are the operator's, sealed in the vault.
// Without them, or without the client's link, the report says plainly
// that Search Console is not connected.
import type { MarketingStore } from "@payroll/marketing/marketing";
import {
  searchConsole, type GscQuery, type OauthOptions,
} from "@payroll/marketing-connect-google";
import type { ProdHost } from "./build";
import type { GscDoor } from "./search-facts";

export const GOOGLE_APP_SECRETS = { id: "google-oauth-id",
  secret: "google-oauth-secret" } as const;

const PROPERTY = /^(sc-domain:[a-z0-9.-]+|https?:\/\/\S+)$/i;
type Base = Omit<OauthOptions, "refreshRef" | "now">;

export type GscDoorDeps = { store: MarketingStore;
  /** The operator's Google application; null when it is not set up. */
  base: () => Base | null; now: () => number;
  make?: typeof searchConsole };

/** The door over a store and the operator's application. */
export function gscDoor(d: GscDoorDeps): GscDoor {
  const link = async (client: string) => {
    const c = await d.store.get(client, "connection", "search-console");
    if (!c.ok || c.record.state !== "linked" || !c.record.secretRef) {
      return null;
    }
    const label = String(c.record.accountLabelData ?? "");
    return PROPERTY.test(label) ? { property: label,
      refresh: c.record.secretRef as string } : null;
  };
  return {
    connected: async (client) => {
      const l = await link(client);
      return l ? { property: l.property } : null;
    },
    query: async (client, q: GscQuery) => {
      const l = await link(client);
      const base = d.base();
      if (!l) return { ok: false, message: "Search Console is not "
        + "connected" };
      if (!base) return { ok: false, message: "the Google application "
        + "is not set up" };
      return (d.make ?? searchConsole)({ ...base, refreshRef: l.refresh,
        now: d.now }).query(client, q);
    },
  };
}

/** The host's door: the vault holds the operator's application. */
export function gscOf(h: ProdHost): GscDoor {
  const s = GOOGLE_APP_SECRETS;
  return gscDoor({ store: h.ports.store, now: () => Date.parse(h.time.iso()),
    base: () => h.vault.has(s.id) && h.vault.has(s.secret)
      ? { secrets: h.ports.secrets, cap: h.pg.capabilities.adapter as never,
        holder: h.config.holder, app: { idRef: h.vault.ref(s.id)!,
          secretRef: h.vault.ref(s.secret)! } } : null });
}
