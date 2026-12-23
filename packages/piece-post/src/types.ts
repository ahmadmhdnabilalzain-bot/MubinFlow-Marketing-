import type { CityId } from "@payroll/marketing-field-library";
import type { PieceSpec } from "@payroll/marketing-package-plan";

export type Network = "instagram" | "tiktok" | "youtube";

/** An approved piece, as the client saw it: the exact file bytes. */
export interface Piece {
  client: string; period: string; network: Network; spec: PieceSpec;
  file: Uint8Array; cover: Uint8Array | null;
  /** The client's own tags, written without or with the hash. */
  brandTags: string[];
  /** Where the client is; no place is tagged when this is not given. */
  emirate?: CityId;
  /** What the piece is about, in a few words. */
  subject?: string;
}

/** What the client's authorised user approved (LEDGER 4a, 4ez 11). */
export interface Approval {
  client: string; period: string; pieceId: string;
  /** sha-256 of the file the user was shown. */
  fingerprint: string; coverFingerprint?: string;
  by: string; at: string;
}

/** A calendar slot in Gulf time (UTC+4). */
export interface Slot { id: string; date: string; time: string }

export interface ScheduleRequest {
  key: string; network: Network; kind: PieceSpec["kind"];
  fingerprint: string; coverFingerprint: string | null;
  caption: string; title: string | null; hashtags: string[];
  altText: string; publishAt: string; gulf: string;
}
export type ScheduleAnswer = { ok: true; scheduledId: string }
  | { ok: false; reason: string };
export interface PostStatus {
  state: "scheduled" | "published" | "failed";
  address?: string; publishedAt?: string;
}
/** One network's connector. Recorded in tests; live is off. */
export interface Connector {
  network: Network;
  schedule(req: ScheduleRequest): Promise<ScheduleAnswer>;
  status(scheduledId: string): Promise<PostStatus>;
}

/** One row of the publishing log for a piece. */
export interface LogEntry {
  logId: string; client: string; period: string; pieceId: string;
  network: Network; state: "scheduled" | "published";
  planned: string; published: string | null; address: string | null;
  scheduledId: string; fingerprint: string; approvedBy: string;
  approvedAt: string;
}
export interface LogSink {
  /** A piece id repeats from period to period, and one piece may go to
   * more than one network: the post is all four. */
  find(client: string, pieceId: string, period: string, network: Network):
    Promise<LogEntry | undefined>;
  write(entry: LogEntry): Promise<void>;
}

export interface Seams {
  periodPaid(client: string, period: string): Promise<boolean>;
  authorised(client: string, user: string): Promise<boolean>;
  connector(network: Network): Connector;
  log: LogSink;
  now(): Date;
}

export type Refusal = "unpaid" | "not-authorised" | "not-approved"
  | "file-changed" | "no-cover" | "caption-too-long" | "slot-past"
  | "bad-slot" | "wrong-network" | "already-scheduled" | "connector";
export type PostResult = { ok: true; entry: LogEntry }
  | { ok: false; code: Refusal; reason: string };
