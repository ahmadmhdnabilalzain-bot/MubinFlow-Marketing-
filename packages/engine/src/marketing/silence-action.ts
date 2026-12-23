// Silence on a held piece (LEDGER 4be): a post shown to the client and
// neither released nor returned within the client's hours is released
// by the rule: 48 hours unless the client chose longer, or never.
// Pure: the caller gives the facts and the instant. Never
// for a regulated client (a verdict of yes or unsure both count), for
// money, for a reply or for a message to customers: those wait for a
// person. A piece whose latest time passes first still expires.
import {
  MARKETING_SILENCE_DEFAULT_HOURS, MARKETING_SILENCE_MAX_HOURS,
  type MarketingSilenceWindow,
} from "./silence";

/** The client's hours, never below the default (48). */
const hoursOf = (w: number) =>
  Math.max(w, MARKETING_SILENCE_DEFAULT_HOURS);

/** The setting as a number of hours, or null when it is not one. */
function setting(w: MarketingSilenceWindow | undefined): number | null {
  const n = w ?? MARKETING_SILENCE_DEFAULT_HOURS;
  return typeof n === "number" && Number.isInteger(n) && n >= 1
    && n <= MARKETING_SILENCE_MAX_HOURS ? n : null;
}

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
  /** The date the client was told; "never": told it will not. */
  toldUntil?: string | undefined;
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
  const chosen = setting(f.window);
  if (chosen === null) return no("bad-window");
  const win = hoursOf(chosen);
  if (f.shownAt === undefined) return no("not-shown");
  const from = Date.parse(f.shownAt);
  const now = Date.parse(f.now);
  if (!Number.isFinite(from) || !Number.isFinite(now) || now < from) {
    return no("bad-time");
  }
  // told it will not: they are shown the new date before it counts
  if (f.toldUntil === "never") return no("not-shown");
  const at = Math.max(from + win * 3_600_000,
    f.toldUntil === undefined ? 0 : Date.parse(f.toldUntil));
  const last = f.notAfter === undefined ? Infinity : Date.parse(f.notAfter);
  if (at > last || now > last) return no("lapsed");
  if (now <= at) return no("not-yet");
  return { approved: true, window: win, at: new Date(at)
    .toISOString(), hoursWaited: Math.floor((now - from) / 60_000) / 60 };
}

/** When silence would release it, for a screen: the instant, or why not. */
export function marketingSilenceWhen(f: MarketingSilenceActionFacts):
  { at: string; hours: number } | { never: MarketingSilenceActionNo;
    message: string } {
  const g = gate(f);
  const bad = g ?? (f.window === "never" ? "window-never" : null);
  if (bad) return { never: bad, message: MESSAGE[bad] };
  const w = setting(f.window);
  if (w === null) {
    return { never: "bad-window", message: MESSAGE["bad-window"] };
  }
  const win = hoursOf(w);
  // told "never" before: the new window runs from this showing
  const from = Date.parse(f.toldUntil === "never" ? f.now
    : f.shownAt ?? f.now);
  const at = Math.max(from + win * 3_600_000,
    f.toldUntil === undefined || f.toldUntil === "never" ? 0
      : Date.parse(f.toldUntil));
  if (f.notAfter !== undefined && at > Date.parse(f.notAfter)) {
    return { never: "lapsed", message: "Its latest time comes first, so it "
      + "will lapse." };
  }
  return { at: new Date(at).toISOString(), hours: win };
}
