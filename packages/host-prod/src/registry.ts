// The connector port as a registry by platform. A call goes to the
// connector that owns its platform; a platform whose connector is off
// or has no secret is answered `not-linked` (the port has no other
// code) with the words "not connected" and the part named. The
// demonstration connector is never behind it: nothing here acts for a
// platform that is not really connected.
import {
  marketingHolds, marketingRefuse, MARKETING_WRITING_METHODS,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { ConnectorId } from "./config";
import type { Part } from "./parts";

/** Which connector owns each platform id. */
export const OWNER: Record<string, ConnectorId> = {
  instagram: "meta", facebook: "meta", "meta-ads": "meta",
  tiktok: "tiktok", youtube: "youtube", linkedin: "linkedin",
  x: "x", snapchat: "snapchat", "google-business-profile": "gbp",
  "tiktok-ads": "tiktok", "linkedin-ads": "linkedin",
  "snapchat-ads": "snapchat", threads: "threads",
  "google-ads": "google-ads",
};

type Where = (a: unknown[]) => unknown;
const at = (i: number, ...path: string[]): Where => (a) =>
  path.reduce<any>((v, k) => v?.[k], a[i]);

/** Where each method's platform is among its arguments. A method not
 * listed has none (a campaign by its id): the advertising connector,
 * Meta's, takes it. */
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

export type Registry = {
  connector: MarketingConnector;
  /** The platforms a part is the owner of, for the report. */
  owners: Record<string, ConnectorId>;
};

/** Builds the port from the connectors that are on. `shape` lists the
 * port's method names (any port of the product has them all). */
export function registry(shape: MarketingConnector,
  on: Partial<Record<ConnectorId, MarketingConnector>>,
  parts: (id: ConnectorId) => Part | undefined): Registry {
  const out: Record<string, unknown> = {};
  for (const name of Object.keys(shape)) {
    out[name] = async (...a: unknown[]) => {
      const p = WHERE[name]?.(a);
      const id = typeof p === "string" ? OWNER[p] : "meta" as const;
      const to = id ? on[id] : undefined;
      if (to) return ((to as unknown as Record<string,
        (...x: unknown[]) => unknown>)[name]!)(...a);
      return refuse(name, a, typeof p === "string" ? p : "meta-ads", id,
        id ? parts(id) : undefined);
    };
  }
  return { connector: out as unknown as MarketingConnector,
    owners: OWNER };
}

function refuse(name: string, a: unknown[], platform: string,
  id: ConnectorId | undefined, part: Part | undefined) {
  const writes = (MARKETING_WRITING_METHODS as readonly string[])
    .includes(name);
  if (writes && !marketingHolds(a[0], "worker")) {
    return marketingRefuse("not-permitted",
      "the action worker alone writes");
  }
  const why = id ? `connector:${id} is ${part?.state === "off"
    ? "off" : "not connected"}${part ? ` (${part.note})` : ""}`
    : `no connector serves ${platform}`;
  return marketingRefuse("not-linked", `not connected: ${name}: ${why}`);
}
