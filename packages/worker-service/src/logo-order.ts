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

export type LogoEvent =
  | { kind: "intake" } | { kind: "brief-confirmed" } | { kind: "paid" }
  | { kind: "routes"; set: number; routes: number; at: string }
  | { kind: "more-asked"; at: string }
  | { kind: "picked"; concept: string; at: string }
  | { kind: "adjusted"; at: string }
  | { kind: "revision-asked"; matter: "taste" | "fact"; at: string }
  | { kind: "revision-made"; at: string }
  | { kind: "kit"; languages: readonly string[] }
  | { kind: "kit-gates" } | { kind: "approved" } | { kind: "delivered" };

/** Steps only the client moves. */
export const CLIENT_STEPS = ["intake", "brief-confirm", "payment",
  "pick"] as const;
/** Steps that spend on a paid call: held until the order is paid. */
export const PAID_STEPS = ["routes", "adjust", "revise", "kit"] as const;

const has = (ev: LogoEvent[], k: LogoEvent["kind"]) =>
  ev.some((e) => e.kind === k);
const all = <K extends LogoEvent["kind"]>(ev: LogoEvent[], k: K) =>
  ev.filter((e): e is Extract<LogoEvent, { kind: K }> => e.kind === k);

/** The sets of five made so far. A set short of five does not count:
 * it is remade (4rf). */
export const setsMade = (ev: LogoEvent[]) =>
  all(ev, "routes").filter((r) => r.routes === SET_SIZE).length;

/** Revision rounds used: only taste changes count; a correction of the
 * client's own facts never does (4rl). */
export const roundsUsed = (ev: LogoEvent[]) =>
  all(ev, "revision-asked").filter((r) => r.matter === "taste").length;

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

/** May the client take this action now? */
export function mayAsk(ev: LogoEvent[], now: string,
  what: "more" | "pick" | "revision-taste" | "revision-fact"):
{ ok: true } | Refusal {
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
  return roundsUsed(ev) >= MAX_ROUNDS ? no("no-more-rounds",
    "two revision rounds are used (4rl)") : { ok: true };
}

const done = (ev: LogoEvent[]) => has(ev, "delivered");

/** Where the order stands: the next step, and the steps ahead of it. */
export function logoState(ev: LogoEvent[], now: string): OrderState {
  if (done(ev)) return { step: "done", done: true };
  const ladder: string[] = [];
  const add = (cond: boolean, step: string) => { if (cond) ladder.push(step); };
  add(!has(ev, "intake"), "intake");
  add(!has(ev, "brief-confirmed"), "brief-confirm");
  add(!has(ev, "paid"), "payment");
  add(setsMade(ev) === 0, "routes");
  const p = pickState(ev, now);
  // "none of these" asked: one more set of five is owed (4rf)
  add(setsMade(ev) > 0 && setsMade(ev) < 1 + all(ev, "more-asked").length
    && setsMade(ev) < MAX_SETS, "routes");
  add(p.picked === null, "pick");
  // no work starts on a pick before its five minutes are over (4rn)
  add(p.picked !== null && p.open, "pick-window");
  add(!has(ev, "kit"), "kit");
  add(!has(ev, "kit-gates"), "kit-gates");
  add(!has(ev, "approved"), "approval");
  ladder.push("delivery");
  return { step: ladder[0]!, ahead: ladder.slice(1) };
}
