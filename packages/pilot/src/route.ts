// One connector from two: a platform linked for real goes to the real
// connector in every call, so that what it refuses it refuses (the
// demonstration never acts for a platform that is really linked);
// every other platform goes to the demonstration connector. A call
// that names no platform (a campaign by its id) goes to the
// demonstration, where such campaigns exist.
import type { MarketingConnector } from "@payroll/marketing/marketing";

type Where = (a: unknown[]) => unknown;
const at = (i: number, ...path: string[]): Where => (a) =>
  path.reduce<any>((v, k) => v?.[k], a[i]);

/** Where each method's platform is among its arguments. */
const WHERE: Record<string, Where> = {
  capabilities: at(1), link: at(2, "platform"), refresh: at(2),
  unlink: at(2), accountState: at(1), publish: at(2, "post", "platform"),
  removePost: at(2, "platform"), setAccountLimit: at(2, "platform"),
  boost: at(2, "platform"), reply: at(2, "platform"),
  moderate: at(2, "platform"), read: at(1, "platform"),
  readResults: at(1, "platform"), readSpend: at(1, "platform"),
  readInvoices: at(1, "platform"), listConversations: at(1),
  handleCallback: at(0),
};

/** Routes `real` platforms to `connector`, the rest to `demo`. */
export function routeConnector(demo: MarketingConnector,
  connector: MarketingConnector, real: ReadonlySet<string>):
MarketingConnector {
  const out: Record<string, unknown> = {};
  for (const name of Object.keys(demo)) {
    const call = (to: MarketingConnector, a: unknown[]) =>
      ((to as unknown as Record<string, (...x: unknown[]) => unknown>)
        [name] as (...x: unknown[]) => unknown)(...a);
    out[name] = (...a: unknown[]) => {
      const p = WHERE[name]?.(a);
      return call(typeof p === "string" && real.has(p) ? connector
        : demo, a);
    };
  }
  return out as unknown as MarketingConnector;
}
