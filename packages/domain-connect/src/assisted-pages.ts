// The pages the assisted runner may visit, one list per provider
// (LEDGER 4np). A page not on the list stops the run and opens a
// ticket: the agent touches the domain and DNS pages it needs and
// nothing else. A deny list sits on top, so a billing, security or
// account page is refused even where a path would otherwise match.
// The lists follow the screens the guides picture; real addresses are
// to be confirmed by a person in a first supervised run.
export type AssistedProvider = "godaddy" | "cloudflare";
export const MARKETING_ASSISTED_PROVIDERS: readonly AssistedProvider[] =
  ["godaddy", "cloudflare"];

type Pages = { hosts: readonly string[]; paths: readonly RegExp[] };

const PAGES: Record<AssistedProvider, Pages> = {
  godaddy: { hosts: ["sso.godaddy.com", "account.godaddy.com",
    "dcc.godaddy.com"],
  paths: [/^\/$/, /^\/v\d\/?/, /^\/login\/?$/,
    /^\/control\/(portfolio|dns)(\/[a-z0-9.-]+)?\/?$/,
    /^\/domains?(\/|$)/] },
  cloudflare: { hosts: ["dash.cloudflare.com"],
    paths: [/^\/$/, /^\/login(\/code)?\/?$/, /^\/[0-9a-f]{32}\/?$/,
      /^\/[0-9a-f]{32}\/[a-z0-9.-]+\/?$/,
      /^\/[0-9a-f]{32}\/[a-z0-9.-]+\/dns(\/records)?\/?$/,
      /^\/[0-9a-f]{32}\/home\/domains\/?$/] },
};
const DENY = new RegExp("billing|payment|checkout|cart|renew|profile|"
  + "security|password|transfer|delete|cancel|invoice|subscription|"
  + "api-tokens|members", "i");

/** The provider the runner has pages for, from the client's word. */
export function marketingAssistedProvider(name: string):
AssistedProvider | null {
  const n = name.toLowerCase();
  return MARKETING_ASSISTED_PROVIDERS.find((p) => n.includes(p)) ?? null;
}

/** Whether the runner may be on this address. `mockHost` adds the one
 * local host of a test mock (the same path rules apply to it). */
export function marketingPageAllowed(
  p: AssistedProvider, url: string, mockHost?: string,
): boolean {
  let u: URL;
  try { u = new URL(url); } catch { return false; }
  const pages = PAGES[p];
  const real = u.protocol === "https:" && pages.hosts.includes(u.host);
  const mock = mockHost !== undefined && u.host === mockHost
    && u.protocol === "http:";
  if (!real && !mock) return false;
  if (DENY.test(u.pathname)) return false;
  return pages.paths.some((r) => r.test(u.pathname));
}
