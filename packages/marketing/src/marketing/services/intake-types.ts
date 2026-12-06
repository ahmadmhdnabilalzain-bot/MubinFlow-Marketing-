// What the intake service takes and answers with.
import type { MarketingFilePurpose, MarketingRole } from "@payroll/contract";
import type { z } from "zod";
import type {
  MarketingPorts, MarketingRefusal,
} from "../ports";

/** The ports intake needs and nothing else. */
export type MarketingIntakePorts = Pick<MarketingPorts,
  "store" | "files" | "identity" | "audit" | "notify" | "clock">;

/** One kind of file a client may hand over. */
export type MarketingIntakePurpose = z.infer<typeof MarketingFilePurpose>;

/** Why a file could not be read into text. */
export type MarketingReaderReason =
  "unsupported" | "unreadable" | "image-only";

// ports: missing. No port turns a file into text; this is the smallest
// reader, given to the factory. It is told the bytes and the kind, and
// answers text or a reason. Intake parses no file format itself.
/** Turns a file's bytes into text. */
export type MarketingIntakeReader = (input: {
  bytes: Uint8Array; extension: string; purpose: MarketingIntakePurpose;
}) => Promise<{ ok: true; text: string; truncated?: boolean }
  | { ok: false; reason: MarketingReaderReason }>;

// ports: missing. The regulated-sector table has a contract record
// but no collection holds it. This reads the latest table record the
// operator keeps (any shape; the engine checks it), or null.
/** Reads the latest regulated-sector table record. */
export type MarketingIntakeTable = () => Promise<unknown>;

/** What the factory is given besides the ports. */
export type MarketingIntakeOptions = {
  reader: MarketingIntakeReader;
  table?: MarketingIntakeTable;
  /** Most files kept for one client. Default 10. */
  maxFiles?: number;
  /** Most bytes in one file. Default 2 MiB. */
  maxBytes?: number;
  /** Most characters kept from one file, at most 2000. Default 2000. */
  maxText?: number;
  /** Extensions allowed, lower case. */
  allowedExtensions?: readonly string[];
  /** Longest text the verdict on a licence will read. Default 100000. */
  maxJudgeChars?: number;
  /** Milliseconds the reader may take for one file. Default 30000. */
  readerTimeoutMs?: number;
  /** Milliseconds the table read may take. Default 30000. */
  tableTimeoutMs?: number;
};

/** The options with their defaults filled in. */
export type MarketingIntakeSettings = Required<
  Omit<MarketingIntakeOptions, "table">> & Pick<MarketingIntakeOptions,
  "table">;

/** Why a file was not kept; the client is shown the reason. */
export type MarketingIntakeFileReason =
  | "not-found" | "too-large" | "kind-not-allowed" | "unreadable"
  | "empty" | "too-many" | "card-number" | "purpose-conflict";

/** What became of one file. */
export type MarketingIntakeFileResult = {
  ref: string;
  status: "stored" | "already-stored" | "refused";
  reason?: MarketingIntakeFileReason;
  message: string;
  material?: string | undefined;
  leftOut: number;
  cut: boolean;
};

/** Why a method refused. */
export type MarketingIntakeCode =
  | "bad-input" | "card-number-refused" | "not-signed-in"
  | "not-this-client" | "wrong-role" | "agent-not-signer" | "no-clock"
  | "no-profile" | "file-not-found" | "purpose-conflict"
  | "audit-failed" | "store-failed" | "internal-error";

/** An intake answer: success with its data, or a refusal. */
export type MarketingIntakeAnswer<T extends object> =
  ({ readonly ok: true } & T) | MarketingRefusal<MarketingIntakeCode>;

/** Who may act at set-up. */
export const MARKETING_INTAKE_ROLES: readonly MarketingRole[] =
  ["client-owner", "client-member", "operator"];
