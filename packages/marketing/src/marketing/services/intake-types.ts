// What the intake service takes and answers with.
import type {
  MarketingFilePurpose, MarketingReadField, MarketingRole,
} from "@payroll/contract";
import type { z } from "zod";
import type {
  MarketingPorts, MarketingRefusal,
} from "../ports";
import type {
  MarketingIntakeScreen, MarketingIntakeSorter,
} from "./intake-sort";

/** The ports intake needs and nothing else. */
export type MarketingIntakePorts = Pick<MarketingPorts,
  "store" | "files" | "identity" | "audit" | "notify" | "clock">;

/** One kind of file a client may hand over. */
export type MarketingIntakePurpose = z.infer<typeof MarketingFilePurpose>;

/** Why a file could not be read into text. */
export type MarketingReaderReason =
  "unsupported" | "unreadable" | "image-only" | "too-large";

/** A field a paper states, as the reader found it. */
export type MarketingReadFieldFound = {
  field: MarketingReadField["field"]; value: string; page: number;
};

// ports: missing. No port turns a file into text; this is the smallest
// reader, given to the factory. It is told the bytes and the kind, and
// answers text or a reason. Intake parses no file format itself.
/** Turns a file's bytes into text. */
export type MarketingIntakeReader = (input: {
  client: string; bytes: Uint8Array; extension: string; purpose:
      MarketingIntakePurpose;
}) => Promise<{ ok: true; text: string; truncated?: boolean;
  fields?: MarketingReadFieldFound[] }
  | { ok: false; reason: MarketingReaderReason }>;

/** What the factory is given besides the ports. */
export type MarketingIntakeOptions = {
  reader: MarketingIntakeReader;
  /** Most files kept for one client. Default 20: what the intake
   * record holds the reading of. */
  maxFiles?: number;
  /** Most bytes in one file. Default 8 MiB, the reader's own guard. */
  maxBytes?: number;
  /** Most characters kept from one file, at most 2000. Default 2000. */
  maxText?: number;
  /** Extensions allowed, lower case. */
  allowedExtensions?: readonly string[];
  /** Most characters of a paper's whole text kept in parts; a host that
   * sets one is told of a cut. Default: none, the whole text. */
  maxFullText?: number;
  /** Characters in one part of a paper's text. Default 4000; grows for
   * a paper so long that the record's 200 parts would not hold it. */
  partChars?: number;
  /** Longest text the verdict on a licence will read. Default: all. */
  maxJudgeChars?: number;
  /** Milliseconds the reader may take for one file. Default 30000. */
  readerTimeoutMs?: number;
  /** Milliseconds reading the stored table may take. Default 30000. */
  tableTimeoutMs?: number;
  /** Sorts the notes by what each statement is. None: not sorted. */
  sorter?: MarketingIntakeSorter;
  /** Lets the flagger judge the words first. None: all held. */
  screen?: MarketingIntakeScreen;
};

/** The options with their defaults filled in. */
export type MarketingIntakeSettings = Required<Omit<MarketingIntakeOptions,
  "sorter" | "screen">> & Pick<MarketingIntakeOptions, "sorter" | "screen">;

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
  | "audit-failed" | "store-failed" | "internal-error" | "no-sorter"
  | "no-intake";

/** An intake answer: success with its data, or a refusal. */
export type MarketingIntakeAnswer<T extends object> =
  ({ readonly ok: true } & T) | MarketingRefusal<MarketingIntakeCode>;

/** Who may act at set-up. */
export const MARKETING_INTAKE_ROLES: readonly MarketingRole[] =
  ["client-owner", "client-member", "operator"];
