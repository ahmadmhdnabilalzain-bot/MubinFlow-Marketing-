// A post whose planned time passed waits for a date. Its row offers the
// next free day of the order's own plan and closes only when a date
// after now is stored on the post; no date is ever made up.
import { marketingLiveSlots } from "./slot-live";
import { marketingPostIdFor } from "./piece-work";
import {
  marketingPayloadHash, type MarketingAction, type MarketingPost,
} from "@payroll/contract";
import { marketingClientRow } from "./consent-row";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingHeldOver } from "./talks-held";

export const MARKETING_DATE_ROW = "new date ";

const HOUR = 3_600_000;
/** A post still to be released this long after its date is not sent. */
const LATE_HOURS = 168;
/** Gulf time of an instant, as `YYYY-MM-DD HH:mm`. */
const gulf = (at: number) => new Date(at + 4 * HOUR).toISOString()
  .slice(0, 16).replace("T", " ");
const instant = (g: string) => Date.parse(`${g.replace(" ", "T")}+04:00`);

type Slot = { id: string; slot: string; platform: string };

/** The plan's slots that hold this post's own. */
async function planOf(s: MarketingStoreOps, post: MarketingPost) {
  const l = await s.list(post.client, "document", (d) =>
    d.envelope.artifact === "content-calendar"
    && d.envelope.status === "released");
  if (!l.ok) return "unread" as const;
  for (const { record } of l.records) {
    const slots = (record.body as { postSlots?: Slot[] }).postSlots ?? [];
    for (const x of slots) {
      if (await marketingPostIdFor(s, post.client, record, x) === post.id) {
        return { slots, record };
      }
    }
  }
  return { slots: [] as Slot[], record: undefined };
}

/** The days (Gulf) on which this post's platform already has a piece:
 * a made post by its own date, one not yet made by its planned slot. */
async function takenDays(s: MarketingStoreOps, post: MarketingPost,
  plan: Exclude<Awaited<ReturnType<typeof planOf>>, "unread">) {
  const l = await s.list(post.client, "post", (p) =>
    p.platform === post.platform);
  if (!l.ok) return "unread" as const;
  const made = new Set(l.records.map((r) => r.record.id));
  const planned: string[] = [];
  const cals = await s.list(post.client, "document", (d) =>
    d.envelope.artifact === "content-calendar");
  if (!cals.ok) return "unread" as const;
  const live = plan.record ? marketingLiveSlots<Slot>(plan.record,
    cals.records.map((r) => r.record)) : [];
  for (const x of live) {
    if (x.platform === post.platform && !made.has(await marketingPostIdFor(
      s, post.client, plan.record!, x))) planned.push(x.slot.slice(0, 10));
  }
  const stand = l.records.map((r) => r.record).filter((p) =>
    p.id !== post.id && !p.undated && p.state !== "removed")
    .map((p) => gulf(Date.parse(p.dueAt)).slice(0, 10));
  return new Set([...planned, ...stand]);
}

/** The first day after now, inside the days the plan runs, on which its
 * platform has no other piece, at this post's planned hour. */
export async function marketingFreeSlot(s: MarketingStoreOps,
  post: MarketingPost, now: string):
  Promise<string | undefined | "unread"> {
  const plan = await planOf(s, post);
  // unread is never "no free day"
  if (plan === "unread") return "unread";
  const used = await takenDays(s, post, plan);
  if (used === "unread") return "unread";
  const { slots } = plan;
  if (slots.length === 0) return undefined;
  const days = slots.map((x) => x.slot.slice(0, 10)).sort();
  const time = gulf(Date.parse(post.dueAt)).slice(11);
  const from = [days[0]!, gulf(Date.parse(now)).slice(0, 10)].sort()[1]!;
  for (let d = Date.parse(`${from}T00:00:00Z`); ; d += 24 * HOUR) {
    const day = new Date(d).toISOString().slice(0, 10);
    if (day > days.at(-1)!) return undefined;
    const at = instant(`${day} ${time}`);
    if (!used.has(day) && at > Date.parse(now) + HOUR) {
      return new Date(at).toISOString();
    }
  }
}

/** Why this day cannot be taken, or undefined. */
async function dayRefused(s: MarketingStoreOps, post: MarketingPost,
  at: number) {
  const plan = await planOf(s, post);
  const used = plan === "unread" ? plan
    : await takenDays(s, post, plan);
  if (used === "unread") return "the plan could not be read: try again";
  const day = gulf(at).slice(0, 10);
  return used.has(day) ? `${day} already has a piece on this platform: `
    + "give another day" : undefined;
}

/** Raises the row of an undated post, with the day it offers. */
export async function marketingNewDateRow(s: MarketingStoreOps,
  client: string, change: string, post: MarketingPost, now: string) {
  const free = await marketingFreeSlot(s, post, now);
  if (free === "unread") return false;
  const subject = `${MARKETING_DATE_ROW}${change}`;
  const text = "A post waits for a date: its planned time has passed. "
    + (free ? `The plan's next free day: ${gulf(Date.parse(free))}, Dubai `
      + "time. Answer with that date, or another."
      : "No free day is left in the plan: answer with a date.");
  if (!await marketingClientRow(s as MarketingStore, client, subject, text,
    now)) return false;
  const got = await s.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok) return false;
  const { offered: _o, ...row } = got.record;
  return (await s.replace(client, "alarm",
    { ...row, ...free ? { offered: free } : {} }, got.version)).ok;
}

const WAITS = ["held", "stored", "leased"];

/** The date on the post's own publishing, which stays one action. */
async function dated(s: MarketingStoreOps, post: MarketingPost) {
  const l = await s.list(post.client, "action", (a) =>
    a.payload.type === "post" && a.payload.ref === post.id
    && WAITS.includes(a.state));
  if (!l.ok) return false;
  const { state: _s, platformPostId: _p, ...body } = post;
  for (const { record, version } of l.records) {
    const next = { ...record, dueAt: post.dueAt,
      notAfter: new Date(Date.parse(post.dueAt) + LATE_HOURS * HOUR)
        .toISOString(),
      payload: { ...record.payload,
        hash: marketingPayloadHash("post", body as never) } };
    const w = await s.replace(post.client, "action",
      next as MarketingAction, version);
    if (!w.ok) return false;
  }
  return true;
}

/** Stores `date` on the row's post and closes the row. A cut leaves the
 * row open, and the same answer again finishes it. */
export async function marketingDatePost(s: MarketingStoreOps,
  client: string, subject: string, date: string, now: string):
  Promise<{ ok: true } | { ok: false; why: string }> {
  const no = (why: string) => ({ ok: false as const, why });
  const at = Date.parse(date);
  if (!(at > Date.parse(now))) {
    return no("that date has passed: give one after now");
  }
  const change = await s.get(client, "client-change",
    subject.slice(MARKETING_DATE_ROW.length));
  if (!change.ok || change.record.about.type !== "piece") {
    return no("the post of this row could not be read");
  }
  const p = await s.get(client, "post", change.record.about.post);
  if (!p.ok) return no("the post of this row could not be read");
  const { undated, ...post } = p.record;
  if (undated) {
    const taken = await dayRefused(s, p.record, at);
    if (taken) return no(taken);
    const next = { ...post, dueAt: new Date(at).toISOString(),
      dated: true as const };
    // the action first: until the post says it is dated, nothing sends
    if (!await dated(s, next)) return no("the date could not be stored");
    if (!(await s.replace(client, "post", next, p.version)).ok) {
      return no("the date could not be stored");
    }
  }
  return await marketingHeldOver(s, client, subject, "a date is stored", now)
    ? { ok: true } : no("the row could not be closed");
}
