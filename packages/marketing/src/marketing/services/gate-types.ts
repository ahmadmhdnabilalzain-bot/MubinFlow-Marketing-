// The release gate's shapes: the piece it reads, what each check
// left on record, and the answer. See docs/standards/automated-review.md.
import type { ModelSession } from "@payroll/marketing-runner";
import type {
  Piece, Returned, Rewritten,
} from "@payroll/marketing-reader-panel";
import type {
  MarketingTalkSeats, MarketingTalkShelf,
} from "@payroll/engine/marketing";
import type { Brief } from "@payroll/marketing-stranger-test";
import type { CheckInput } from "@payroll/marketing-arabic-check";

/** What a finished piece is: words, a picture, a page, or a logo. */
export type GateKind = "text" | "image" | "page" | "logo";

export type GatePiece = {
  /** Whose piece it is. */
  client: string;
  id: string; kind: GateKind;
  /** The piece's words, one entry per line. */
  lines: string[];
  audience: string; channel: string; intent: string;
  brandSheet?: string;
  /** The job and order the piece is for, where it has them: its
   * talks carry both. */
  job?: string; order?: string;
  /** Jobs of two orders could have made it and nothing tells which. */
  unplaced?: true;
  /** A logo's artwork and what it is meant to read as. */
  svg?: string; brief?: Brief;
  /** How a rendered piece is read back (text, font, page, image). */
  render?: CheckInput;
};

export type GateCheck = "reader-panel" | "arabic-check"
  | "stranger-test";

/** One check's result, kept on the piece. */
export type GateRecord = {
  check: GateCheck; at: string;
  verdict: "passed" | "failed" | "unsure" | "refused" | "refused-risky";
  summary: string;
};

export type GateResult = {
  piece: string;
  /** released: every check passed. held: waits, nothing was decided.
   * left-out: not released; the client is told why. */
  status: "released" | "held" | "left-out";
  /** For a held piece: why, e.g. "held: no model". */
  held?: string;
  records: GateRecord[];
  /** The words to release (the writer may have changed them). */
  lines: string[];
  /** Plain words for the client, when a piece is left out. */
  clientNote?: string;
};

export type GatePorts = {
  /** The model session; none means every model check is held. */
  session?: ModelSession; model?: string;
  /** Rules a reader's talk with the writer that goes up. */
  ruler?: MarketingTalkSeats;
  /** Where the talks are kept; without it they end with the run. */
  talks?: MarketingTalkShelf;
  /** The host's name for the job these seats work in; without one the
   * door refuses a metered call. */
  under?: <T>(piece: Pick<GatePiece, "client" | "job" | "order" | "unplaced">,
    work: () => Promise<T>) => Promise<T>;
  /** The writer, given the findings once more. */
  rewrite?: (piece: Piece, back: Returned) => Promise<Rewritten>;
  /** The machine render check; the default is arabic-check's. */
  checkRender?: (i: CheckInput) => Promise<{ verdict:
    "passed" | "failed" | "unsure"; reasons: string[] }>;
  /** Reads the logo's name back from pixels (stranger-test). */
  readBack?: Parameters<typeof import("@payroll/marketing-stranger-test")
    .strangerTest>[0]["readBack"];
  skillsRoot?: string;
  now?: () => Date;
};
