// The call on one thing: rising only when two rules from two kinds
// of source are met; one rule is a sign and goes to watch. Strength
// and the posts rule are one kind. A gap is never counted as met or
// as zero. Every call, even watch, names the one figure that would
// move it, and a re-read hour in Gulf time is the caller's to add.
import type { TrendKindOfSource, TrendRuleResult } from "./trend-rules";

export type TrendCall = "rising" | "sign" | "none" | "calendar";
export type TrendCallResult = {
  call: TrendCall;
  kindsMet: TrendKindOfSource[];
  rulesMet: string[];
  gaps: string[];
  /** Met by the least margin: one post, one day. Say so in the note. */
  thin: boolean;
  /** Words for the note: what stands, and what would move it. */
  say: string;
};
export type TrendCallInput = { rules: TrendRuleResult[];
  /** A seasonal return (the same weeks a year ago rose alike): goes
   * to the calendar, not to rising. */
  seasonal?: boolean;
  /** A regime change sits between the windows (Ramadan, Eid, a
   * sale): no call of rising is made. */
  regimeChange?: boolean };

/** Rising needs two rules met from two different kinds of source. */
export function trendCall(i: TrendCallInput): TrendCallResult {
  const met = i.rules.filter((r) => r.state === "met");
  const kinds = [...new Set(met.map((r) => r.kind))];
  const gaps = i.rules.filter((r) => r.state === "gap")
    .map((r) => r.rule);
  const base = { kindsMet: kinds, rulesMet: met.map((r) => r.rule), gaps,
    thin: met.some((r) => r.figures.creators === 3
      || r.figures.daysAbove === 3) };
  if (i.seasonal) return { ...base, call: "calendar", say: "a seasonal "
    + "return, not new: goes to the calendar" };
  if (i.regimeChange && kinds.length > 0) return { ...base, call: "sign",
    say: "a regime change sits between the windows: watch, not rising" };
  if (kinds.length >= 2) return { ...base, call: "rising",
    say: `rising: ${met.map((r) => r.rule).join(" and ")} met, two `
    + "kinds of source" };
  if (met.length > 0) return { ...base, call: "sign", say: "a sign: "
    + `${met.map((r) => r.rule).join(" and ")} met, one kind of source; `
    + `needs: ${need(i.rules, kinds)}` };
  return { ...base, call: "none", say: "no rule met" };
}

/** The one figure that would move a sign to rising. */
function need(rules: TrendRuleResult[], have: TrendKindOfSource[]) {
  const open = rules.find((r) => r.state !== "met"
    && !have.includes(r.kind));
  return open ? `${open.rule} rule (${open.note})`
    : "a rule from another kind of source";
}
