// What the chain tools are given by their host (round 69, C3): the
// run of steps 1 to 10, the maker of one piece and the poster of an
// approved one. Each is a seam: recorded in tests, live only where its
// switch is on. The marketing package knows no maker and no network:
// a service that is absent answers "not switched on".
import type { ChainResult } from "@payroll/marketing-social-chain";
import type {
  Approval, Piece, PostResult, Slot,
} from "@payroll/marketing-piece-post";

/** What the host reads of the client's intake and clock. */
export type ChainRunAsk = {
  url: string; handle: string; name: string; now: string;
  pkg: "twice-a-week" | "four-a-week" | "daily";
};

/** Steps 1 to 10. It never throws: a stop is a result. */
export type ChainRunner = (ask: ChainRunAsk) => Promise<ChainResult>;

/** One file the maker kept in the client's file store. */
export type MadeFile = { ref: string; sha256: string };

/** What the maker is given: the piece's spec and cost sheet (plain
 * data from the stored record) and the reference dossiers. */
export type MakeAsk = { client: string; month: string;
  record: unknown; piece: string };

export type MakeAnswer =
  | { ok: true; files: MadeFile[]; cover: MadeFile | null; gate: unknown;
    spendMicros: number; sheetMicros: number }
  | { ok: false; stage: string; reason: string; fixes: string[];
    spendMicros: number; sheetMicros: number; gate: unknown };

/** Makes one piece. It never throws and never spends past the sheet. */
export type PieceMaker = (ask: MakeAsk) => Promise<MakeAnswer>;

/** The poster: it holds the paid-month test, the authorised user, the
 * connectors and the publishing log; the tool gives it the piece, the
 * approval the host read, and the slot. */
export type PiecePoster = (piece: Piece, approval: Approval | undefined,
  slot: Slot) => Promise<PostResult>;

/** What the host has switched on. A part left out is "not switched
 * on", and its tool answers so. */
export type ChainHost = {
  run?: ChainRunner; make?: PieceMaker; post?: PiecePoster;
  /** Why a part is off, for the answer (the service, in plain words). */
  off?: { run?: string; make?: string; post?: string };
};
