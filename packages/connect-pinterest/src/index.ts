// Pinterest's connector: link a client's own account with an access
// token, publish a Pin (a picture or a video) held until the post's
// `dueAt`, remove a Pin, list boards and create one. Everything else
// the port names is refused `operation-not-offered`. Pages read
// 2026-12-10 (`pages.ts`); no live call was made in building it.
import {
  MARKETING_WRITING_METHODS, marketingHolds, marketingRefuse,
} from "@payroll/marketing/marketing";
import { pinAds, type PinAdsOptions } from "./ads-write";
import { listBoards } from "./boards";
import { memoryConnections, type PinCtx, type PinOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { pinLinks } from "./link";
import { memoryLedger } from "./ledger";
import { pinWrites } from "./write";

export type { PinOptions, FileCheck, PinConnection, PinConnections } from
  "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export type { PinLedger } from "./ledger";
export type { PinAdsOptions } from "./ads-write";
export type { PinCapability } from "./pages";
export { capabilityRecords } from "./pages";
export { HELD } from "./publish";

/** The port's operations that this connector does not offer. */
const NOT_OFFERED = ["read", "readResults", "readSpend", "readInvoices",
  "listConversations", "reply", "moderate", "boost",
  "handleCallback"] as const;

/** Makes the connector. */
export function createPinterestConnector(
  o: PinOptions & PinAdsOptions) {
  const ctx: PinCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map(),
  connections: o.connections ?? memoryConnections() };
  const refused = (name: string) => async (...a: unknown[]) =>
    (MARKETING_WRITING_METHODS as readonly string[]).includes(name)
      && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: this `
        + "connector does not offer it in this release");
  const no = Object.fromEntries(NOT_OFFERED.map((n) =>
    [n, refused(n)]));
  const w = pinWrites(ctx);
  return { ...no, ...pinLinks(ctx), ...pinAds(ctx), publish: w.publish,
    removePost: w.removePost,
    /** Boards: reading is open, creating takes the worker capability. */
    createBoard: w.createBoard,
    listBoards: (client: string, i?: Parameters<typeof listBoards>[2]) =>
      listBoards(ctx, client, i) };
}
