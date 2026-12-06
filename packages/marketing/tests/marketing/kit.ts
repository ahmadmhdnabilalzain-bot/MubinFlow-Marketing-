import {
  marketingFixture, marketingMemoryHost, marketingSeedClient,
  type MarketingHostOptions, type MarketingMemoryHost,
} from "../../src/marketing";

/** A fixture of the contract, for a given client. */
export function fx(name: string, client = "demo-bakery", more = {}) {
  return { ...marketingFixture(name), client, ...more } as any;
}

/** The nth id, not any of the fixture's own. */
export const uid = (n: number) =>
  `00000000-0000-4000-8000-${(0xa00000 + n).toString(16).padStart(12, "0")}`;

/** An action of the fixture, as the nth one for a client. */
export function action(n: number, client = "demo-bakery", more = {}) {
  return fx("action", client, { id: uid(n),
    idempotencyKey: `key-${client}-${n}`, ...more });
}

/** A media job of the fixture, as the nth one. */
export function job(n: number, client = "demo-bakery", more = {}) {
  return fx("media-job", client, { id: uid(n), ...more });
}

/** A host with one invented client seeded. */
export async function seededHost(options: MarketingHostOptions = {}):
Promise<{ host: MarketingMemoryHost; client: string }> {
  const host = marketingMemoryHost(options);
  const { client } = await marketingSeedClient(host);
  return { host, client };
}

/** A random string no fixture holds, as a demo token. */
export function demoToken(): string {
  return `tok-${crypto.randomUUID()}-${crypto.randomUUID()}`;
}
