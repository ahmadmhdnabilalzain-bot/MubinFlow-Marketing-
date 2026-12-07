// Silence approves a piece (LEDGER 4bd, 4be): a piece whose preview has
// waited for the client longer than the client's own window is approved
// by the rule. Pure: the caller gives the facts and the instant; the
// answer says yes with the hours waited, or no with the reason. What is
// never approved by silence: the agency's recommendation, a budget, the
// plan, any document that is not a piece, and any piece of a client
// whose public pieces a person must release.
import { marketingIsPieceDocument } from "./gates";

/** The window when the client has not changed it, in hours. */
export const MARKETING_SILENCE_DEFAULT_HOURS = 24;
/** The longest window a client may set, in hours (thirty days). */
export const MARKETING_SILENCE_MAX_HOURS = 720;
/** The word a record carries so that silence can be told from a person. */
export const MARKETING_SILENCE_PROOF = "approved-by-silence";

/** A window in hours, or "never". */
export type MarketingSilenceWindow = number | "never";

/** Why silence did not approve. */
export type MarketingSilenceNo =
  | "not-a-piece" | "person-releases" | "window-never" | "bad-window"
  | "bad-time" | "not-yet" | "no-approval-by-silence";

export type MarketingSilenceFacts = {
  artifact: string;
  /** The step that waits: the client's approval, or the release of a
   * document whose approval the client already gave. */
  step: "client-approve" | "release";
  /** True when the piece's approval on file is itself by silence. */
  approvedBySilence?: boolean;
  /** When the preview began to wait for the client. */
  shownAt: string;
  now: string;
  /** The client's window; the default when unset. */
  window?: MarketingSilenceWindow;
  /** True when a person must release this client's public pieces. */
  regulated: boolean;
  /** True for the plan's own screen (never by silence). */
  planScreen?: boolean;
};

export type MarketingSilenceVerdict =
  | { approved: true; window: number; hoursWaited: number }
  | { approved: false; why: MarketingSilenceNo; message: string };

const NO_MESSAGE: Record<MarketingSilenceNo, string> = {
  "not-a-piece": "Only a piece is approved by silence.",
  "person-releases": "A person releases this client's public pieces.",
  "window-never": "The client asked that silence never approve.",
  "bad-window": "The window is not a number of hours the rule accepts.",
  "bad-time": "The times cannot be read, or run backwards.",
  "not-yet": "The window has not passed.",
  "no-approval-by-silence": "The approval was a person's.",
};

const no = (why: MarketingSilenceNo): MarketingSilenceVerdict =>
  ({ approved: false, why, message: NO_MESSAGE[why] });

const hoursBetween = (from: string, to: string): number | null => {
  const a = Date.parse(from);
  const b = Date.parse(to);
  return Number.isFinite(a) && Number.isFinite(b) && b >= a
    ? (b - a) / 3_600_000 : null;
};

/** Hours waited, to the minute, rounded down. */
const round = (h: number) => Math.floor(h * 60) / 60;

function windowOf(w: MarketingSilenceWindow | undefined): number | null {
  const v = w === undefined ? MARKETING_SILENCE_DEFAULT_HOURS : w;
  return typeof v === "number" && Number.isFinite(v) && v > 0
    && v <= MARKETING_SILENCE_MAX_HOURS ? v : null;
}

/** Whether silence approves this step now. Longer than the window, not
 * as long: a piece that has waited exactly the window still waits. */
export function marketingSilenceVerdict(f: MarketingSilenceFacts):
  MarketingSilenceVerdict {
  try {
    return verdict(f);
  } catch {
    return no("bad-time");
  }
}

function verdict(f: MarketingSilenceFacts): MarketingSilenceVerdict {
  if (f.planScreen === true || !marketingIsPieceDocument(f.artifact)) {
    return no("not-a-piece");
  }
  if (f.regulated !== false) return no("person-releases");
  if (f.window === "never") return no("window-never");
  const win = windowOf(f.window);
  if (win === null) return no("bad-window");
  if (f.step === "release" && f.approvedBySilence !== true) {
    return no("no-approval-by-silence");
  }
  const waited = hoursBetween(f.shownAt, f.now);
  if (waited === null) return no("bad-time");
  return waited > win ? { approved: true, window: win,
    hoursWaited: round(waited) } : no("not-yet");
}

/** The words a client's approval by silence carries as its proof. */
export function marketingSilenceProof(window: number, hours: number): string {
  return `${MARKETING_SILENCE_PROOF}: window ${window} h, waited ${hours} h`;
}

/** True when an approval's proof says it was given by silence. */
export function marketingIsSilenceProof(proof: string | undefined): boolean {
  return typeof proof === "string"
    && proof.startsWith(MARKETING_SILENCE_PROOF);
}
