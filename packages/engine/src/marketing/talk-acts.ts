// What counts as acting on a ruling "does not stand", for every channel.
// A channel with no line here places no act and takes none as done.
import type { MarketingTalkChannel } from "@payroll/contract";

export type MarketingTalkAct =
  /** A new version of the maker's document; with none, the talk holds. */
  | "version"
  /** As `version`; where the matter is only a question, and only there,
   * the manager's words are the answer once both confirm. */
  | "question"
  /** A new paid attempt with another file, accepted by the reviewer. */
  | "attempt"
  /** The chair closes again, or the owner does the action again. */
  | "meeting"
  /** Changed work, checked by the channel's own code; the ruled-talk
   * road can only hold it. */
  | "changed"
  /** Acted on inside the channel's own code, never by this road. */
  | "own";

export const MARKETING_TALK_ACTS:
Readonly<Record<MarketingTalkChannel, MarketingTalkAct>> = {
  consult: "question", escalation: "question", council: "question",
  "hand-over": "version", "review-point": "version", return: "version",
  override: "version",
  "attempt-judge": "attempt",
  "meeting-decisions": "meeting", "meeting-action": "meeting",
  lesson: "changed", "intake-watch": "changed",
  "intake-review": "own", "build-review": "own", "floor-guide": "own",
  "floor-judge": "own", "team-queue": "own", "arabic-approve": "own",
  "reader-panel": "own", "read-back-page": "own",
  "search-change-set": "own", "ad-reading": "own", "contact-check": "own",
  // a new reply, read by the passing seat, then sent
  support: "own",
  "click-cap": "own",
};

export const marketingTalkAct = (channel: string | undefined):
  MarketingTalkAct | undefined =>
  (MARKETING_TALK_ACTS as Record<string, MarketingTalkAct>)[
    channel ?? "consult"];
