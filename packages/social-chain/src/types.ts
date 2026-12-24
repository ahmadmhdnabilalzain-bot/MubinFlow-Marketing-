// Shapes of the social chain (LEDGER 4ez steps 1 to 10): the input,
// the seams, the typed result of each step and the record that keeps
// every step's output for the account manager's proposal.
import type { Comparison } from "@payroll/marketing-beat-gate";
import type { Account, Dimension, PieceKind, Seams }
  from "@payroll/marketing-ig-study";
import type { PackageId, PieceSpec, StudyFindings, Writer }
  from "@payroll/marketing-package-plan";
import type { FindOptions, RivalResult }
  from "@payroll/marketing-rival-find";
import type { ClientProfile, ShopOptions }
  from "@payroll/marketing-shop-read";
import type { Coverage, MonthCost, Settings, ShotLine }
  from "@payroll/marketing-spec-cost";

export type StepName = "shop" | "rivals" | "study" | "bars" | "plan"
  | "spec" | "cost" | "price";

export interface ChainInput {
  /** The client's site address (its home page). */
  url: string;
  /** The client's Instagram handle, without the @. */
  handle: string;
  /** The languages the client chose (5bf); never assumed. */
  languages: readonly ("en" | "ar")[];
  /** 9, 17 or 30 posts a month. */
  pkg: PackageId;
  /** Trading name; defaults to the host. */
  name?: string;
  now: Date;
  /** Where downloads, reports and dossiers go; outside git. */
  workDir: string;
  /** Estimated cost of one second of film watched (one unit). */
  ratePerSecond: number;
  /** Rivals that must be studied (default 5). */
  minRivals?: number;
  /** Extra ranked rivals kept in reserve against a wall (default 2). */
  spare?: number;
  /** Stories sold beside the package count (default 0; LEDGER 4nm). */
  stories?: number;
}

/** Every outside service, behind its interface. */
export interface ChainSeams {
  shop: ShopOptions;
  rivals: Pick<FindOptions, "search" | "sites" | "instagram">;
  /** The study seams of one account (recorded or live). */
  study(handle: string, role: "client" | "rival"): Seams;
  writer: Writer;
  /** Operator settings for the cost (edit rate, network, rate). */
  settings: Settings;
}

export interface Done<T> {
  ok: true; stopped: false; step: StepName; value: T;
}
/** A wall, too few rivals, no posts of a kind: the chain stops here. */
export interface Stopped {
  ok: false; stopped: true; step: StepName; reason: string;
}
export type Step<T> = Done<T> | Stopped;

export type RivalState = "studied" | "walled" | "gave-up" | "not-found"
  | "no-posts" | "error" | "reserve";

export interface RivalStudy {
  handle: string; host: string; state: RivalState;
  /** Why it was not studied, or a note on a short account. */
  reason: string | null;
  posts: number;
}

export interface StudiedAccount {
  account: Account; report: string;
  /** Posts studied, and a note when fewer than the limit exist. */
  posts: number; note: string | null;
}

export interface StudyOutput {
  client: StudiedAccount;
  rivals: { handle: string; study: StudiedAccount }[];
  /** One line per shortlisted rival, in ranked order. */
  roster: RivalStudy[];
  /** Cost of watching the films, in the rate's unit. */
  watch: WatchCost;
}

export interface WatchCost {
  /** Seconds sent to the paid describe call (cache hits excluded). */
  secondsPaid: number; estimate: number;
  films: number; cacheHits: number;
}

/** The best score on a dimension, and the piece that set it. */
export interface Bar { value: number; setBy: string }

export type BarSet = Partial<Record<Dimension, Bar>>;
export interface BarsOutput {
  bars: Record<PieceKind, BarSet>;
  counts: Record<PieceKind, { client: number; rivals: number }>;
  /** Every measured piece, ready for beat-gate's `gate`. */
  comparison: Comparison;
}

export interface PlanOutput {
  findings: StudyFindings; mix: Record<PieceKind, number>;
  specs: PieceSpec[];
}

export interface SpecOutput {
  pieces: { id: string; shots: ShotLine[]; takes: Coverage[] }[];
}

export interface PriceOutput {
  costAedMicros: number; floor: boolean; text: string;
}

/** Every step's output; a stopped chain holds the steps that ran. */
export interface ChainRecord {
  input: ChainInput;
  steps: { step: StepName; ok: boolean; note: string }[];
  profile: ClientProfile;
  shortlist: RivalResult;
  study: StudyOutput;
  bars: BarsOutput;
  plan: PlanOutput;
  spec: SpecOutput;
  cost: MonthCost;
  price: PriceOutput;
  /** Cost of watching the films, for the proposal. */
  watchCost: WatchCost;
}

export type ChainResult =
  | { ok: true; stopped: null; record: ChainRecord }
  | { ok: false; stopped: Stopped;
      record: Partial<ChainRecord> & Pick<ChainRecord, "input" | "steps"> };
