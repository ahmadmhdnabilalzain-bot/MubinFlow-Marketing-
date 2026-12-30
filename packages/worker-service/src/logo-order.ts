// The logo order's rules as one pure function of what has happened
// (LEDGER 4re, 4rf, 4rl, 4rn, 4rp, 4rq, 4rs, 4rx). From the events of
// an order it says which step is next, who moves it, and what is
// refused. Nothing here calls a tool: the flow's ports do the work and
// record an event; this decides what comes after. The service id is
// kept here, in this file (U1 owns the shared lists).
import type { OrderState } from "./types";

export const LOGO = "logo";
export const SET_SIZE = 5;
export const MAX_SETS = 2;
export const MAX_ROUNDS = 2;
export const PICK_CHANGE_MS = 5 * 60_000;
export const LANGUAGES = ["en", "ar"] as const;

/** `at` is when it happened; events filed without it stay so. */
type Dated = { at?: string };

export type LogoEvent =
  | ({ kind: "intake" | "brief-confirmed" | "paid" } & Dated)
  | { kind: "routes"; set: number; routes: number; at: string }
  | { kind: "more-asked"; at: string }
  /** A fact the kit needs and the intake lacks, and the client's own
   * answer to it. */
  | { kind: "facts-asked"; fact: string; at: string }
  | { kind: "facts-given"; fact: string; text: string; at: string }
  /** The logo brief the onboarding agent wrote and the account manager
   * passed, and the client's own words approving it. */
  | { kind: "brief-written"; text: string; by: string; at: string }
  | { kind: "brief-approved"; said: string; at: string }
  | { kind: "picked"; concept: string; at: string }
  | { kind: "feedback"; at: string; text?: string; concept?: string }
  /** `through`: how many feedbacks the making had read. */
  | { kind: "adjusted"; at: string; through?: number }
  | { kind: "fixed"; at: string } | { kind: "accepted"; at: string }
  | { kind: "revision-asked"; matter: "taste" | "fact"; at: string;
    piece?: string; text?: string }
  | { kind: "revision-made"; at: string }
  | ({ kind: "kit"; languages: readonly string[] } & Dated)
  | ({ kind: "kit-gates" | "approved" | "delivered" } & Dated);

/** Steps only the client moves. */
export const CLIENT_STEPS = ["intake", "brief-confirm", "payment",
  "facts", "brief-approval", "pick", "review"] as const;
/** Steps that spend on a paid call: held until the order is paid. */
export const PAID_STEPS = ["brief", "routes", "routes-more", "adjust",
  "revise", "kit"] as const;

const has = (ev: LogoEvent[], k: LogoEvent["kind"]) =>
  ev.some((e) => e.kind === k);
const all = <K extends LogoEvent["kind"]>(ev: LogoEvent[], k: K) =>
  ev.filter((e): e is Extract<LogoEvent, { kind: K }> => e.kind === k);

/** The sets of five made so far. A set short of five does not count:
 * it is remade (4rf). */
export const setsMade = (ev: LogoEvent[]) =>
  all(ev, "routes").filter((r) => r.routes === SET_SIZE).length;

/** Revision rounds used, of one piece or of all: only taste changes
 * count; a correction of the client's own facts never does (4rl). An
 * ask filed without its piece counts against every piece. */
export const roundsUsed = (ev: LogoEvent[], piece?: string) =>
  all(ev, "revision-asked").filter((r) => r.matter === "taste"
    && (piece === undefined || (r.piece ?? piece) === piece)).length;

/** The last pick, and whether the client may still change it: for five
 * minutes only (4rn). */
export function pickState(ev: LogoEvent[], now: string) {
  const p = all(ev, "picked").at(-1);
  if (!p) return { picked: null, open: false, secondsLeft: 0 };
  const left = Date.parse(p.at) + PICK_CHANGE_MS - Date.parse(now);
  return { picked: p.concept, open: left > 0,
    secondsLeft: Math.max(0, Math.ceil(left / 1000)) };
}

export type Refusal = { ok: false; code: string; message: string };
const no = (code: string, message: string): Refusal =>
  ({ ok: false, code, message });

/** The fact the client has been asked for and not yet given. */
export function openFact(ev: LogoEvent[]): string | undefined {
  const asks = all(ev, "facts-asked");
  return asks.length > all(ev, "facts-given").length
    ? asks.at(-1)!.fact : undefined;
}

/** May the client take this action now? */
export function mayAsk(ev: LogoEvent[], now: string,
  what: "more" | "pick" | "revision-taste" | "revision-fact",
  piece?: string): { ok: true } | Refusal {
  if (!has(ev, "paid")) return no("unpaid", "pay first (4rp)");
  if (what === "revision-fact") return { ok: true };
  if (what === "more") {
    return setsMade(ev) >= MAX_SETS
      ? no("no-third-set", "no third set: adjust one concept (4rq)")
      : has(ev, "more-asked") ? no("more-used", "one more set only (4rf)")
        : { ok: true };
  }
  if (what === "pick") {
    const p = pickState(ev, now);
    return p.picked && !p.open ? no("pick-locked",
      "the pick is locked after 5 minutes (4rn)") : { ok: true };
  }
  return roundsUsed(ev, piece) >= MAX_ROUNDS ? no("no-more-rounds",
    "two revision rounds are used (4rl)") : { ok: true };
}

const idx = (ev: LogoEvent[], ...k: LogoEvent["kind"][]) =>
  ev.reduce((n, e, i) => k.includes(e.kind) ? i : n, -1);
const count = (ev: LogoEvent[], k: LogoEvent["kind"]) =>
  ev.filter((e) => e.kind === k).length;

/** Feedbacks a making has read, in order: each is taken once. */
export const feedbackTaken = (ev: LogoEvent[]) =>
  all(ev, "adjusted").reduce((n, e) => e.through ?? n + 1, 0);

/** Where the order stands: the next step, and the steps ahead of it.
 * The first unmet step wins, so a change after the kit sends the order
 * back to rebuild it, and the gates, approval and review run again. */
export function logoState(ev: LogoEvent[], now: string): OrderState {
  if (has(ev, "delivered")) return { step: "done", done: true };
  const p = pickState(ev, now);
  const sets = setsMade(ev);
  const owed = sets > 0 && sets < 1 + count(ev, "more-asked")
    && sets < MAX_SETS;
  const kit = idx(ev, "kit"), gates = idx(ev, "kit-gates");
  const changed = idx(ev, "revision-made", "fixed");
  const needGates = gates < kit;
  const need: [boolean, string][] = [
    [!has(ev, "intake"), "intake"],
    [!has(ev, "brief-confirmed"), "brief-confirm"],
    [!has(ev, "paid"), "payment"],
    [openFact(ev) !== undefined, "facts"],
    // no design call before the signed brief the client approved
    [sets === 0 && !has(ev, "brief-written"), "brief"],
    [sets === 0 && !has(ev, "brief-approved"), "brief-approval"],
    [sets === 0, "routes"],
    // a different name: the job never runs the same slot twice in a row
    [owed, "routes-more"],
    [count(ev, "feedback") > feedbackTaken(ev), "adjust"],
    // the window is a wait for the client's pick: no work starts on a
    // pick before its five minutes are over (4rn)
    [p.picked === null || p.open, "pick"],
    [revisionsPending(ev, "fact") > 0, "fix"],
    [revisionsPending(ev, "taste") > 0, "revise"],
    [kit < 0 || kit < changed, "kit"],
    [needGates, "kit-gates"],
    [needGates || idx(ev, "approved") < gates, "approval"],
    [needGates || idx(ev, "approved") < gates
      || idx(ev, "accepted") < idx(ev, "approved"), "review"],
  ];
  const ladder = need.filter(([n]) => n).map(([, s]) => s);
  ladder.push("delivery");
  return { step: ladder[0]!, ahead: ladder.slice(1) };
}

/** Asked and not yet made, by kind of matter. */
export function revisionsPending(ev: LogoEvent[], m: "taste" | "fact") {
  const asked = ev.filter((e) => e.kind === "revision-asked"
    && e.matter === m).length;
  return asked - (m === "taste" ? count(ev, "revision-made")
    : count(ev, "fixed"));
}
