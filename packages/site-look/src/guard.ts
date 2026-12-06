// The guard of a look: no request goes to a private or local address,
// whatever its name resolves to, and the page itself never leaves the
// client's own hosts. The check runs before every request and again
// on the address the answer came from.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import {
  marketingSiteAddressCheck, marketingSiteIpPrivate,
} from "@payroll/contract";

/** How the guard is set. `allowLocal` is for tests only: a site served
 * from the test itself. `trustProxy` is for the proof only: names are
 * resolved by an egress proxy that enforces its own rules. */
export type GuardOptions = { allowLocal?: boolean; trustProxy?: boolean };

/** The guard of one look. */
export type Guard = {
  /** Null if the address may be requested, else the reason. */
  request(address: string, isPage: boolean): Promise<string | null>;
  /** Null if the server's address is a public one, else the reason. */
  served(ip: string | undefined): string | null;
};

/** Makes the guard for a look; `hosts` are the page's own hosts. */
export function makeGuard(hosts: readonly string[], o: GuardOptions):
  Guard {
  const known = new Map<string, string | null>();
  const resolved = async (host: string): Promise<string | null> => {
    if (o.allowLocal) return null;
    if (isIP(host.replace(/^\[|\]$/g, ""))) return null;
    if (o.trustProxy) return null;
    try {
      const all = await lookup(host, { all: true });
      return all.length > 0 && all.every((a) =>
        !marketingSiteIpPrivate(a.address)) ? null
        : "the name resolves to a private or local address";
    } catch {
      return "the name could not be resolved";
    }
  };
  return {
    request: async (address, isPage) => {
      if (/^(data|blob|about):/.test(address)) return null;
      const a = o.allowLocal ? { ok: true as const,
        host: new URL(address).hostname } : marketingSiteAddressCheck(address);
      if (!a.ok) return a.why;
      if (isPage && !hosts.includes(a.host)) {
        return "the page left the client's own site";
      }
      if (!known.has(a.host)) known.set(a.host, await resolved(a.host));
      return known.get(a.host) ?? null;
    },
    served: (ip) => !ip || o.allowLocal || o.trustProxy ? null
      : marketingSiteIpPrivate(ip) ? "the answer came from a private "
        + "or local address" : null,
  };
}
