// Which orders are our own, so no payment is waited for (4re): only the
// ids the owner put on the judged-run list for that service. A flag on an
// order is not enough, since an intake or a client could carry it.
import list from "../../../../../org/judged-runs.json";

type Run = { order?: string; client?: string; service?: string;
  by?: string };

const RUNS = list.runs as Run[];

export const marketingIsOwnOrder = (order: string): boolean =>
  RUNS.some((r) => r.order === order && r.service === "social-content"
    && r.by === "owner");

/** The service whose packs an own order's work takes. */
const PACKS: Record<string, string> = {
  "social-content": "organic-social" };

const ofClient = (client: string) => RUNS.filter((r) =>
  r.client === client && r.order !== undefined
  && marketingIsOwnOrder(r.order));

/** A client whose order is our own counts as set up and paid for its
 * talks. */
export const marketingOwnClient = (client: string): boolean =>
  ofClient(client).length > 0;

export const marketingOwnServices = (client: string): string[] =>
  [...new Set(ofClient(client).flatMap((r) => PACKS[r.service!] ?? []))];
