// What our team said of one film: who, when, for exactly this file and
// this version of the piece. Written once, so of two answers one stands;
// a new version or other bytes have no record and are unwatched.
import {
  marketingClientOrders, marketingRowsOf, type MarketingWork,
} from "./order-of";
import {
  MarketingClientId, marketingProse, Timestamp,
} from "@payroll/contract";
import { z } from "zod";
import { marketingSlotKey } from "./piece-id";
import type { MarketingStoreOps } from "../ports/store";

export const MarketingFilmWatch = z.strictObject({
  client: MarketingClientId,
  /** The slot's key, with hyphens. */
  piece: z.string().min(1).max(120),
  version: z.number().int().positive(),
  /** The stored file, named by its bytes. */
  file: z.string().min(1).max(300),
  verdict: z.enum(["goes-on", "not-good"]),
  /** The team's own words: never shown to a client. */
  words: marketingProse(600).optional(),
  /** Watched after its date: it is not sent. */
  late: z.literal(true).optional(),
  /** Sent back to its maker for the one round. */
  sentBack: z.literal(true).optional(),
  /** The action of the post it was about. */
  action: z.string().min(1),
  by: z.strictObject({ userId: z.string().min(1),
    name: z.string().min(1) }),
  at: Timestamp,
});
export type MarketingFilmWatch = z.infer<typeof MarketingFilmWatch>;

export const marketingFilmWatchKey = (w: { piece: string;
  version: number; file: string }) =>
  `${marketingSlotKey(w.piece)}/${w.version}/${w.file}`;

type Reads = Pick<MarketingStoreOps, "get" | "list">;

/** The newest released version of the piece's film, if any. */
export async function marketingFilmVersion(r: Reads, client: string,
  piece: string, work: MarketingWork = {}):
  Promise<number | "unread" | undefined> {
  const key = marketingSlotKey(piece);
  const l = await r.list(client, "document", (d) =>
    d.envelope.artifact === "video-deliverable"
    && d.envelope.status === "released"
    && d.key !== undefined && marketingSlotKey(d.key) === key);
  if (!l.ok) return "unread";
  const orders = await marketingClientOrders(r, client);
  const all = marketingRowsOf(l.records.map((x) => x.record), work,
    orders).mine
    .map((d) => d.envelope.version);
  return all.length === 0 ? undefined : Math.max(...all);
}

/** Whether a stored file is the one meant: its reference, or the
 * SHA-256 of bytes sent from elsewhere (the reference names the bytes). */
export const marketingIsFile = (ref: string, meant: string) => ref === meant
  || /^[a-f0-9]{64}$/.test(meant) && ref.includes(meant.slice(0, 24));

/** True where our team, or the client's own yes, passed exactly this
 * file of the version that stands now. Anything unread is unwatched. */
export async function marketingFilmWatched(r: Reads, client: string,
  piece: string, file: string, work?: MarketingWork): Promise<boolean> {
  const version = await marketingFilmVersion(r, client, piece, work);
  if (version === undefined || version === "unread") return false;
  const key = marketingSlotKey(piece);
  const l = await r.list(client, "film-watch", (w) => w.piece === key
    && w.version === version && w.verdict === "goes-on"
    && marketingIsFile(w.file, file));
  return l.ok && l.records.length > 0;
}

/** True where someone passed exactly these bytes, named by their
 * SHA-256: a film sent from outside the store. */
export async function marketingSentWatched(r: Reads, client: string,
  sha: string): Promise<boolean> {
  const l = await r.list(client, "film-watch",
    (w) => w.file === sha && w.verdict === "goes-on");
  return l.ok && l.records.length > 0;
}

/** True where our team turned this file down: it never goes out, whatever
 * anyone else says of it. Unread counts as refused. */
export async function marketingFilmRefused(r: Reads, client: string,
  file: string): Promise<boolean> {
  const l = await r.list(client, "film-watch",
    (w) => w.verdict === "not-good" && marketingIsFile(w.file, file));
  return !l.ok || l.records.length > 0;
}
