// The answers a person may press on a row, by what the row is, and the
// answer each press stands for. Every open held row takes words.
import type { MarketingAlarm } from "@payroll/contract";
import {
  marketingDeclaredRow, marketingNeedsGoOn, marketingRound,
} from "./figures-learning";
import {
  marketingClosedByHand, marketingHeldByTwo, marketingRoundRow,
} from "./consent-row";
import { MARKETING_DATE_ROW } from "./date-row";
import { marketingTakeRow } from "./orchestrator-keep";
import { marketingRowChecked } from "./row-recheck";
import { marketingReplyRow, marketingSilentRow } from "./support-row";

export type MarketingRowPress = "goOn" | "settled" | "stop" | "go-on"
  | "remake" | "do-not-send" | "date" | "words" | "send-draft" | "change"
  | "own-reply" | "no-answer-needed" | "dealt" | "done";
export type MarketingRowButton = { press: MarketingRowPress;
  /** Pressing buys the piece once more. */
  paid: boolean };

/** Settling such a row tells the client: theirs may be a written line. */
export const marketingRowTells = (a: MarketingAlarm) =>
  /^(maker|unmade|held|sent back) /.test(a.subject);

/** An order's own held row, where a stop is only noted. */
export const marketingStopNoted = (a: MarketingAlarm) =>
  marketingNeedsGoOn(a) && a.subject.startsWith("run ")
  && !marketingTakeRow(a.subject) && !marketingRoundRow(a.subject);

const button = (press: MarketingRowPress, paid = false) => ({ press, paid });
const BUY = button("goOn", true), DONE = button("settled");
const STOP = button("stop");

/** A held reply to a client: the answers `marketingReplyRefusal` takes
 * for it, and no other. */
function replyChoices(a: MarketingAlarm): MarketingRowButton[] {
  const nothing = a.waits === true || marketingSilentRow(a);
  return [...a.draft && !a.waits ? [button("send-draft")] : [],
    button("change"), button("own-reply"),
    ...a.waits ? [] : [button("do-not-send")],
    ...nothing ? [button("no-answer-needed")] : []];
}

/** What a row takes beside words. */
function choices(a: MarketingAlarm): MarketingRowButton[] {
  const s = a.subject;
  // a lowered ad budget ends only by the daily figure now set
  if (a.agreedAed !== undefined) return [button("done")];
  if (marketingReplyRow(a) || marketingSilentRow(a)) return replyChoices(a);
  if (s.startsWith(MARKETING_DATE_ROW)) return [button("date")];
  // a lost take's own card holds the press that buys
  if (marketingTakeRow(s)) return [];
  if (s.startsWith("film ") || marketingRoundRow(s)) return [BUY, DONE, STOP];
  if (/ part-missing\//.test(s)) return [BUY, DONE, STOP];
  if (marketingDeclaredRow(s)) {
    return [...s.includes(" set-face/") ? [button("remake", true)] : [],
      button("go-on"), STOP];
  }
  if (marketingNeedsGoOn(a)) {
    // on an order's own row a stop would only be noted: none is offered
    if (!s.startsWith("list ")) return [BUY];
    const stopped = ["stop", "do-not-send"]
      .includes(a.answer?.reply?.do ?? "");
    return [BUY, ...stopped ? [] : [STOP]];
  }
  if (marketingHeldByTwo(s) || /^(held|sent back) /.test(s)) {
    return [BUY, DONE];
  }
  if (a.shelf === "chat") {
    return [button("own-reply"), button("do-not-send")];
  }
  return marketingClosedByHand(s) ? [DONE] : [];
}

export const marketingRowButtons = (a: MarketingAlarm):
  MarketingRowButton[] => {
  if (a.closedAt !== undefined) return [];
  // a row about figures: a real check again, where one can be made
  if (a.kind !== "talk-held") {
    return [...marketingRowChecked(a) ? [button("dealt")] : [],
      button("words")];
  }
  return [...choices(a), button("words")];
};

export type MarketingPressed = { words: string;
  /** The daily figure now set on the platform, for a budget's row. */
  dailyAed?: number | undefined;
  /** The draft a yes is to. */
  print?: string | undefined;
  forClient?: string | undefined; date?: string | undefined;
  /** The row's round as the person saw it. */
  round?: number | undefined };

/** The answer a press stands for, with the person's line. */
export function marketingPressAnswer(press: MarketingRowPress,
  p: MarketingPressed) {
  const said = { kind: press === "stop" || press === "do-not-send"
    || press === "no-answer-needed"
    ? "reason" as const : "action" as const, words: p.words,
  ...p.forClient ? { forClient: p.forClient } : {} };
  if (press === "goOn") {
    return { ...said, goOn: true as const, round: p.round ?? 0 };
  }
  if (press === "settled") return { ...said, settled: true as const };
  if (press === "date") return { ...said, date: p.date };
  // "dealt" answers nothing: it asks for the check of the cause
  if (press === "words" || press === "dealt") return said;
  if (press === "send-draft") {
    return { ...said, reply: { do: press, print: p.print ?? "" } };
  }
  if (press === "done") {
    return { ...said, reply: { do: press, dailyAed: p.dailyAed ?? NaN } };
  }
  return { ...said, reply: { do: press } };
}

/** What a person saw when they pressed: a second press finds it moved. */
export const marketingRowSeen = (a: MarketingAlarm) => [a.closedAt ?? "",
  a.answer?.at ?? "", a.goOns ?? 0, a.askings?.length ?? 0,
  marketingRound(a), a.raisedAt, a.noted?.length ?? 0,
  a.draft?.print ?? "", a.waits ?? ""].join("|");
