// Silence on a held piece (LEDGER 4be): a post shown to the client and
// neither released nor returned within the client's hours is released
// by the rule. Pure: the caller gives the facts and the instant. Never
// for a regulated client (a verdict of yes or unsure both count), for
// money, for a reply or for a message to customers: those wait for a
// person. A piece whose latest time passes first still expires.
import {
  MARKETING_SILENCE_MAX_HOURS, type MarketingSilenceWindow,
} from "./silence";

/** An action's own floor stays 24 h (LEDGER 4ft); 4ry changes pieces. */
const ACTION_WINDOW_HOURS = 24;

/** The client's hours, never below the final window (LEDGER 4ft). */
const hoursOf = (w: number | undefined) => w === undefined
  ? ACTION_WINDOW_HOURS
  : Math.max(w, ACTION_WINDOW_HOURS);

/** Why silence did not release the action. */
export type MarketingSilenceActionNo =
  | "not-a-piece" | "spends-money" | "is-a-reply" | "to-customers"
  | "person-releases" | "operator-too" | "window-never" | "bad-window"
  | "bad-time" | "not-shown" | "not-yet" | "lapsed";

export type MarketingSilenceActionFacts = {
  payloadType: string;
  classKind: string;
  classId: string;
  amount?: string | undefined;
  /** The kinds of person the engine asks for this action. */
  persons: readonly string[];
  /** When the client was first shown it. */
  shownAt?: string | undefined;
  now: string;
  /** The client's setting; the default when unset. */
  window?: MarketingSilenceWindow | undefined;
  /** True unless the licence verdict is a plain no. */
  regulated: boolean;
  notAfter?: string | undefined;
};

export type MarketingSilenceActionVerdict =
  | { approved: true; window: number; hoursWaited: number; at: string }
  | { approved: false; why: MarketingSilenceActionNo; message: string };

const MESSAGE: Record<MarketingSilenceActionNo, string> = {
  "not-a-piece": "Only a post is released by silence.",
  "spends-money": "An action that spends money waits for a person.",
  "is-a-reply": "A reply waits for a person.",
  "to-customers": "A message to customers waits for a person.",
  "person-releases": "A person releases this client's public pieces.",
  "operator-too": "The operator's release is asked as well.",
  "window-never": "The client asked that silence never releases.",
  "bad-window": "The hours are not a number the rule accepts.",
  "bad-time": "The times cannot be read.",
  "not-shown": "The client has not yet been shown it.",
  "not-yet": "The hours have not passed.",
  "lapsed": "Its latest time has passed.",
};
const no = (why: MarketingSilenceActionNo): MarketingSilenceActionVerdict =>
  ({ approved: false, why, message: MESSAGE[why] });

const REPLY = /^(send-reply|reply-to|moderate-comment)/;
const money = (a: string | undefined) => a !== undefined
  && Number(a) !== 0;

function gate(f: MarketingSilenceActionFacts) {
  if (f.classKind === "paid" || money(f.amount)) return "spends-money";
  if (f.classKind === "sent-to-people") return "to-customers";
  if (REPLY.test(f.classId)) return "is-a-reply";
  if (f.payloadType !== "post" || f.classKind !== "public") {
    return "not-a-piece";
  }
  if (f.regulated !== false) return "person-releases";
  if (f.persons.length !== 1 || f.persons[0] !== "client") {
    return "operator-too";
  }
  return null;
}

/** Whether silence releases this held post now. The hours are whole
 * and run from the first showing; longer than the hours, not as long. */
export function marketingSilenceOnAction(f: MarketingSilenceActionFacts):
  MarketingSilenceActionVerdict {
  const g = gate(f);
  if (g) return no(g);
  if (f.window === "never") return no("window-never");
  if (!Number.isInteger(f.window ?? 24) || (f.window ?? 24) < 1
    || (f.window ?? 24) > MARKETING_SILENCE_MAX_HOURS) {
    return no("bad-window");
  }
  const win = hoursOf(f.window as number | undefined);
  if (f.shownAt === undefined) return no("not-shown");
  const from = Date.parse(f.shownAt);
  const now = Date.parse(f.now);
  if (!Number.isFinite(from) || !Number.isFinite(now) || now < from) {
    return no("bad-time");
  }
  const at = from + (win as number) * 3_600_000;
  const last = f.notAfter === undefined ? Infinity : Date.parse(f.notAfter);
  if (at > last || now > last) return no("lapsed");
  if (now <= at) return no("not-yet");
  return { approved: true, window: win as number, at: new Date(at)
    .toISOString(), hoursWaited: Math.floor((now - from) / 60_000) / 60 };
}

/** When silence would release it, for a screen: the instant, or why not. */
export function marketingSilenceWhen(f: MarketingSilenceActionFacts):
  { at: string; hours: number } | { never: MarketingSilenceActionNo;
    message: string } {
  const g = gate(f);
  const bad = g ?? (f.window === "never" ? "window-never" : null);
  if (bad) return { never: bad, message: MESSAGE[bad] };
  const w = f.window === undefined ? 24 : f.window as number;
  if (!Number.isInteger(w) || w < 1 || w > MARKETING_SILENCE_MAX_HOURS) {
    return { never: "bad-window", message: MESSAGE["bad-window"] };
  }
  const win = hoursOf(w);
  const from = Date.parse(f.shownAt ?? f.now);
  const at = from + win * 3_600_000;
  if (f.notAfter !== undefined && at > Date.parse(f.notAfter)) {
    return { never: "lapsed", message: "Its latest time comes first, so it "
      + "will lapse." };
  }
  return { at: new Date(at).toISOString(), hours: win };
}
