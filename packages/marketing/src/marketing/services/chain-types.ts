// What the chain tools are given by their host (round 69, C3): the
// run of steps 1 to 10, the maker of one piece and the poster of an
// approved one. Each is a seam: recorded in tests, live only where its
// switch is on. The marketing package knows no maker and no network:
// a service that is absent answers "not switched on".
//
// The shapes are the host's own, with the fields it reads; the packages'
// types are structurally the same, and a check in host-prod (tests/
// chain-shapes.ts) fails the compile where they drift.

type Kind = "reel" | "motion" | "carousel" | "picture";
type Net = "instagram" | "tiktok" | "youtube";

/** The record of a run, as far as the summary reads it. */
export type ChainRecordView = {
  steps: { step: string; ok: boolean; note: string }[];
  profile?: { counts: { total: number }; method: string;
    categories: { name: string }[] };
  shortlist?: { top: { name: string; host: string; handle?: string;
    niche: number; nicheEvidence: string[]; uaeSignals: string[];
    verified: boolean | "unknown" }[] };
  study?: { roster: { handle: string; state: string; posts: number;
    reason: string | null }[] };
  bars?: { bars: Record<string, Record<string,
    { value: number; setBy: string } | undefined>>;
  counts: Record<string, { client: number; rivals: number }> };
  plan?: { mix: Record<string, number>;
    specs: { id: string; kind: string }[] };
  cost?: { costAedMicros: number; pieces: unknown[] };
  price?: { priceAed: number; floor: boolean; text: string };
};

/** The result of a run: complete, or stopped at a step. */
export type ChainResultView =
  | { ok: true; stopped: null; record: ChainRecordView }
  | { ok: false; stopped: { step: string; reason: string };
    record: ChainRecordView };

/** A piece of the plan, as the poster is given it. */
export type PieceSpecView = {
  id: string; kind: Kind; durationS: number | null; slides: number | null;
  hook: string; cover: string; languages: ("ar" | "en")[];
  voice: { gender: "female" | "male"; lang: "ar" | "en" } | null;
  music: boolean;
  beats: { t: number; picture: string; voice: string; text: string }[];
};
export type PieceView = { client: string; month: string; network: Net;
  spec: PieceSpecView; file: Uint8Array; cover: Uint8Array | null;
  brandTags: string[] };
export type ApprovalView = { client: string; month: string;
  pieceId: string; fingerprint: string; coverFingerprint?: string;
  by: string; at: string };
export type SlotView = { id: string; date: string; time: string };
export type LogEntryView = { logId: string; client: string; month: string;
  pieceId: string; network: Net; state: "scheduled" | "published";
  planned: string; published: string | null; address: string | null;
  scheduledId: string; fingerprint: string; approvedBy: string;
  approvedAt: string };
export type PostResultView = { ok: true; entry: LogEntryView }
  | { ok: false; code: string; reason: string };

/** What the host reads of the client's intake and clock. */
export type ChainRunAsk = {
  url: string; handle: string; name: string; now: string;
  pkg: "twice-a-week" | "four-a-week" | "daily";
};

/** Steps 1 to 10. It never throws: a stop is a result. */
export type ChainRunner = (ask: ChainRunAsk) => Promise<ChainResultView>;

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
export type PiecePoster = (piece: PieceView,
  approval: ApprovalView | undefined, slot: SlotView) =>
  Promise<PostResultView>;

/** What the host has switched on. A part left out is "not switched
 * on", and its tool answers so. */
export type ChainHost = {
  run?: ChainRunner; make?: PieceMaker; post?: PiecePoster;
  /** Why a part is off, for the answer (the service, in plain words). */
  off?: { run?: string; make?: string; post?: string };
};
