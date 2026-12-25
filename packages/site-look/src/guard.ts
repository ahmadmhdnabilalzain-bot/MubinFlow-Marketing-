// The guard of a look: the address of every request is judged by the
// contract's rule before it goes, and the page itself never leaves the
// client's own hosts. Names are resolved and judged at the door
// (`proxy.ts`), once, where the connection is made.
import { marketingSiteAddressCheck } from "@payroll/contract";

/** How the guard is set. `allowLocal` is for tests only: a site served
 * from the test itself. */
export type GuardOptions = { allowLocal?: boolean };

/** The guard of one look. */
export type Guard = {
  /** Null if the address may be requested, else the reason. */
  request(address: string, isPage: boolean): Promise<string | null>;
};

/** Makes the guard for a look; `hosts` are the page's own hosts. */
export function makeGuard(hosts: readonly string[], o: GuardOptions):
  Guard {
  return {
    request: async (address, isPage) => {
      if (/^(data|blob|about):/.test(address)) return null;
      const a = o.allowLocal ? { ok: true as const,
        host: new URL(address).hostname } : marketingSiteAddressCheck(address);
      if (!a.ok) return a.why;
      if (isPage && !hosts.includes(a.host)) {
        // where it was going is named, so that it can be followed
        return "the page left the client's own site for "
          + address.slice(0, 400);
      }
      return null;
    },
  };
}
