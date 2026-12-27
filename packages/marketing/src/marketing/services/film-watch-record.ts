// What our team said of one film: who, when, for exactly this file and
// this version of the piece. Written once, so of two answers one stands;
// a new version or other bytes have no record and are unwatched.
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

/** The newest released version of the piece's film, with its files'
 * hashes. */
async function released(r: Reads, client: string, piece: string) {
  const key = marketingSlotKey(piece);
  const l = await r.list(client, "document", (d) =>
    d.envelope.artifact === "video-deliverable"
    && d.envelope.status === "released"
    && d.key !== undefined && marketingSlotKey(d.key) === key);
  if (!l.ok) return "unread" as const;
  const top = l.records.map((x) => x.record)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  if (!top) return undefined;
  const files = (top.body as { files?: { fileHash?: string }[] }).files;
  return { version: top.envelope.version,
    hashes: (files ?? []).flatMap((f) => f.fileHash
      ? [f.fileHash.slice(0, 24)] : []) };
}

export async function marketingFilmVersion(r: Reads, client: string,
  piece: string): Promise<number | "unread" | undefined> {
  const top = await released(r, client, piece);
  return typeof top === "object" ? top.version : top;
}

/** True where our team, or the client's own yes, passed the film of the
 * version that stands now. `latest` is the newest render: another file
 * of that version needs its own watch, a render no version holds is not
 * what goes out. Anything unread is unwatched. */
export async function marketingFilmWatched(r: Reads, client: string,
  piece: string, latest: string): Promise<boolean> {
  const top = await released(r, client, piece);
  if (typeof top !== "object") return false;
  const l = await r.list(client, "film-watch", (w) =>
    w.verdict === "goes-on" && w.version === top.version
    && w.piece === marketingSlotKey(piece));
  if (!l.ok || l.records.length === 0) return false;
  return l.records.some((x) => x.record.file === latest)
    || !top.hashes.some((h) => latest.includes(h));
}
