// The two tools that judge a document: a reviewer's verdict and a
// signer's or approver's pass or return.
import { marketingClientAsked, marketingUnsaid } from "./client-asked";
import type {
  MarketingReviewRecordInput, MarketingSignoffDecideInput,
} from "@payroll/contract";
import { marketingOk } from "../ports";
import {
  marketingNotRead, marketingUnread,
} from "./toolhost-reading";
import {
  marketingLessonOnReturn, marketingLessonOnSignoff,
} from "./toolhost-lesson";
import { marketingThirdReturn } from "./toolhost-revision";
import { marketingPointTalks } from "./talks-b";
import {
  marketingFindDoc, marketingMoveStored, marketingRunAt,
} from "./toolhost-moves";
import { refusal } from "./toolhost-refusal";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

function stepDoor(env: MarketingToolEnv, client: string,
  ref: { artifact: string; version: number }, kinds: readonly string[]):
  MarketingToolAnswer | null {
  const { run } = env;
  if (client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const s = run.step;
  const mine = s.by === run.agent && kinds.includes(s.kind)
    && s.artifact === ref.artifact && s.version === ref.version;
  return mine ? null : marketingToolNo("not-your-step", "not your step");
}

/** A refusal when the seat has not read what its decision rests on. */
async function unreadBy(env: MarketingToolEnv,
  ref: { artifact: string; version: number }, extra: string[]):
  Promise<MarketingToolAnswer | null> {
  const got = await marketingFindDoc(env.ports.store, env.run.client, ref,
    marketingRunAt(env.run));
  if (!got) return null;
  const missing = marketingUnread(env, got.record, extra);
  return missing.length === 0 ? null : marketingNotRead(missing);
}

/** `review_record`: a required reviewer's verdict, through the status
 * machine. */
export async function marketingToolReview(env: MarketingToolEnv,
  i: MarketingReviewRecordInput): Promise<MarketingToolAnswer> {
  const early = stepDoor(env, i.client, i.ref, ["review"]);
  if (early) return early;
  const now = await env.ports.clock.localDate();
  if (!now.ok) return marketingToolNo("facts-unreadable", "no date");
  const unread = await unreadBy(env, i.ref, [...(i.touches ?? []),
    ...(i.points ?? []).flatMap((p) => p.section ?? [])]);
  if (unread) return unread;
  const move = { kind: "review" as const,
    by: env.run.agent, date: now.date,
    ...(i.verdict === undefined ? {} : { verdict: i.verdict }),
    ...(i.note === undefined ? {} : { note: i.note }),
    ...(i.points === undefined ? {} : { points: i.points }),
    ...(i.closes === undefined ? {} : { closes: i.closes }),
    ...(i.touches === undefined ? {} : { touches: i.touches }) };
  const r = await marketingMoveStored(env, i.ref, move, {},
    marketingPointTalks(env, move, []));
  if (!r.ok) return refusal(r.code, r.message);
  const up = await marketingLessonOnReturn(env, i);
  return up ?? marketingOk({ output: { status: r.status } });
}

/** `signoff_decide`: the signer's or approver's pass or return. */
export async function marketingToolDecide(env: MarketingToolEnv,
  i: MarketingSignoffDecideInput): Promise<MarketingToolAnswer> {
  const kinds = i.kind === "sign-off" ? ["sign-off"]
    : i.kind === "release" ? ["release"] : ["approve"];
  const early = stepDoor(env, i.client, i.ref, kinds);
  if (early) return early;
  const now = await env.ports.clock.localDate();
  if (!now.ok) return marketingToolNo("facts-unreadable", "no date");
  const by = env.run.agent;
  const unread = await unreadBy(env, i.ref, []);
  if (unread) return unread;
  const undated = i.decision === "pass"
    && i.openItems.find((o) => o.point !== undefined && o.due === undefined);
  if (undated) {
    return marketingToolNo("bad-input", `the open item for ${undated.point}`
      + " needs an owner and a date");
  }
  if (i.kind === "release") return seatRelease(env, i, now.date);
  const unsaid = i.decision === "pass" ? marketingUnsaid(
    await marketingClientAsked(env.ports.store, env.run.client,
      { ...i.ref, key: env.run.step.key }), i.changeMade) : undefined;
  if (unsaid) return marketingToolNo("not-ready", unsaid);
  const move = i.decision === "return"
    ? { kind: "return" as const, by, date: now.date,
      items: i.openItems.flatMap((o) => o.change ?? []),
      ...(i.closes === undefined ? {} : { closes: i.closes }) }
    : i.kind === "sign-off"
      ? { kind: "sign-off" as const, by, date: now.date,
        recorded: i.openItems.flatMap((o) => o.point ?? []) }
      : { kind: "approve" as const, by, date: now.date };
  const r = await marketingMoveStored(env, i.ref, move,
    { openItems: i.openItems }, marketingPointTalks(env, move,
      i.openItems, i.closes));
  if (!r.ok) return refusal(r.code, r.message);
  if (i.decision === "return") {
    const k = await marketingFindDoc(env.ports.store, env.run.client,
      i.ref, marketingRunAt(env.run));
  }
  await marketingLessonOnSignoff(env, i);
  const up = await marketingThirdReturn(env, i);
  return up ?? marketingOk({ output: { status: r.status } });
}

/** LEDGER 4qp: a document whose row names a releasing seat is released
 * by that seat's agent, never by a person of ours. */
async function seatRelease(env: MarketingToolEnv,
  i: MarketingSignoffDecideInput, date: string):
  Promise<MarketingToolAnswer> {
  const sw = await env.ports.store.get(i.client, "switch", i.client);
  if (!sw.ok) return marketingToolNo("facts-unreadable", "no switch");
  const r = await marketingMoveStored(env, i.ref, { kind: "release",
    by: env.run.agent, date, level: sw.record.level });
  return r.ok ? marketingOk({ output: { status: r.status } })
    : refusal(r.code, r.message);
}
