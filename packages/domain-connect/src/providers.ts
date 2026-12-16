// Who holds a domain's DNS, read from its name servers, and the
// simplest grant route for each (LEDGER 4mb). The suffixes are the
// providers' own published name-server domains; an unlisted holder is
// "other" and gets the manual steps. Only GoDaddy has a delegate
// invite we know of; the others get manual steps until one is read.
export type ProviderId =
  | "cloudflare" | "godaddy" | "ionos" | "namecheap" | "tasjeel"
  | "aeserver" | "other";

export type Provider = {
  id: ProviderId; name: string; suffixes: readonly string[];
  /** The grant route to try first when Domain Connect is absent. */
  fallback: "oauth-or-token" | "delegate-invite" | "manual-steps";
};

export const PROVIDERS: readonly Provider[] = [
  { id: "cloudflare", name: "Cloudflare", suffixes: ["ns.cloudflare.com"],
    fallback: "oauth-or-token" },
  { id: "godaddy", name: "GoDaddy", suffixes: ["domaincontrol.com"],
    fallback: "delegate-invite" },
  { id: "ionos", name: "IONOS",
    suffixes: ["ui-dns.com", "ui-dns.de", "ui-dns.org", "ui-dns.biz"],
    fallback: "manual-steps" },
  { id: "namecheap", name: "Namecheap",
    suffixes: ["registrar-servers.com"], fallback: "manual-steps" },
  { id: "tasjeel", name: "Tasjeel.ae",
    suffixes: ["tasjeel.ae", "mysecurecloudhost.com"],
    fallback: "manual-steps" },
  { id: "aeserver", name: "AEserver", suffixes: ["aeserver.com"],
    fallback: "manual-steps" },
];

const OTHER: Provider = { id: "other", name: "your DNS provider",
  suffixes: [], fallback: "manual-steps" };

/** The provider that holds the zone; "other" when none is known. */
export function providerOf(nameServers: readonly string[]): Provider {
  for (const p of PROVIDERS) {
    const hit = nameServers.some((ns) => p.suffixes
      .some((s) => ns === s || ns.endsWith(`.${s}`)));
    if (hit) return p;
  }
  return OTHER;
}
