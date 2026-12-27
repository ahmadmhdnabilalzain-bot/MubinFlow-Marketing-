// A meta campaign of AED 400 a day, running since hour 4, and the doors
// the budget row's proofs use. Each change of budget is by the month's
// sum, so the daily figure asked is that share of AED 400.
import type { MarketingAlarmReply } from "@payroll/contract";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { expect } from "vitest";
import { running } from "./ads-decisions-kit";
import { at, C, ORDER } from "./ads-kit";

/** A meta campaign of AED 400 a day, running since hour 4. */
export async function live() {
  const r = await running(["meta"]);
  let h = 4;
  // a pass of the worker: the spend is read, then the order is taken on
  const tick = async (hours = 1) => {
    await r.run(at(h += hours), false);
    await r.tick(at(h));
  };
  // the kit's form is shared: each change is a copy of its own
  const budget = (share: number) => {
    r.st.form = { ...r.st.form!, adBudget: { ...r.st.form!.adBudget,
      monthlyAed: Math.round(12001 * share) } };
  };
  const store = r.e.host.ports.store;
  const rows = async () => {
    const l = await store.list(C, "alarm");
    return (l.ok ? l.records.map((x) => x.record) : [])
      .filter((a) => a.subject.startsWith("ads budget"));
  };
  const open = async () => (await rows()).filter((a) =>
    !a.closedAt && !a.answer);
  const answer = async (reply?: MarketingAlarmReply) => {
    const [a] = await open();
    expect(await marketingAnswerAlarm(store, C, a!.kind, a!.subject, at(h),
      "account-manager", { kind: "action", words: "I have seen to it.",
        ...reply && { reply } })).toEqual({ ok: true });
  };
  const state = async () => (await r.records.get<{ step: string }>(
    "ads-order", `${C}/${ORDER}`))!;
  const starts = () => r.log.filter((x) => x.startsWith("start:")).length;
  /** An answer as given, and what the door said of it. */
  const say = async (reply: unknown, by: "account-manager"
    | "operations-manager" = "account-manager") => {
    const [a] = await open();
    return marketingAnswerAlarm(store, C, a!.kind, a!.subject, at(h), by,
      { kind: "action", words: "I have seen to it.",
        reply: reply as MarketingAlarmReply });
  };
  const now = () => at(h);
  /** The platform now says each campaign's state: live until paused. */
  const reads = () => {
    let seen: "live" | "paused" = "live";
    const pause = r.ports.run.pause;
    r.ports.run.pause = async (...a) => {
      await pause(...a);
      seen = "paused";
    };
    r.ports.run.status = async () => seen;
  };
  return { ...r, tick, budget, rows, open, answer, say, state, starts,
    now, store, reads };
}
