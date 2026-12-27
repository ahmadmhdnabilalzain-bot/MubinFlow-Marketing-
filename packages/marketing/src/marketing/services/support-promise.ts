// The day a client was promised is kept by a clock (LEDGER 4td): half
// way the operations manager has a row; a passed day puts the matter on
// a person's row and tells the client one honest line, three at most;
// the last names no day. An answer, on the desk or on a row, ends it.
import {
  marketingClientLine, type MarketingOwnerDecision,
  type MarketingSupportEntry,
} from "@payroll/contract";
import { marketingAddWorkingDays } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingApart } from "./record-apart";
import type { MarketingSupportDrafter } from "./support-answer";
import { marketingSupportSettled, marketingSupportRowOf as rowOf }
  from "./support-close";
import { marketingDecide } from "./support-decide";
import { marketingSupportLater } from "./support-later";
import { marketingSupportQueue } from "./support-release";
import { marketingSupportRead } from "./support-words";
import { marketingHeldAlarm, marketingHeldToldUp } from "./talks-held";

type Env = { store: MarketingStore; now: () => string };

const LINES = 3;
const UAE_MS = 4 * 3_600_000;
const uaeDay = (at: string) =>
  new Date(Date.parse(at) + UAE_MS).toISOString().slice(0, 10);
const endOf = (day: string) => Date.parse(`${day}T20:00:00.000Z`);
const named = (day: string) => new Intl.DateTimeFormat("en-GB",
  { day: "numeric", month: "long", timeZone: "UTC" })
  .format(new Date(`${day}T00:00:00Z`));

/** The promised days so far: each passed one, and the next. */
function promised(od: MarketingOwnerDecision, today: string) {
  const step = (day: string) =>
    marketingAddWorkingDays(day, od.promisedDays)!;
  const first = step(uaeDay(od.at));
  let next = first, passed = 0;
  while (next < today) {
    next = step(next);
    passed += 1;
  }
  return { first, next, passed };
}

/** A row on an entry, raised once and told to the operations manager. */
async function row(env: Env, e: MarketingSupportEntry,
  name: "wait" | "person", why: string) {
  const subject = rowOf(name, e.id);
  const had = await env.store.get(e.client, "alarm", `talk-held/${subject}`);
  if (had.ok) return;
  await marketingHeldAlarm(env.store, e.client, subject, "your message",
    `support entry ${e.id}: ${why}. Answer on /decide/support.`,
    env.now(), "run", undefined, undefined,
    undefined, undefined, e.order);
  await marketingHeldToldUp(env.store, e.client, subject, 1, env.now());
}

/** An own reply written on either row, filed as the owner's answer. */
async function fromRow(env: Env, e: MarketingSupportEntry,
  od: MarketingOwnerDecision): Promise<boolean> {
  for (const name of ["person", "wait"] as const) {
    const got = await env.store.get(e.client, "alarm",
      `talk-held/${rowOf(name, e.id)}`);
    const said = got.ok ? got.record.answer : undefined;
    const words = said?.reply?.do === "own-reply"
      ? marketingSupportRead(said.words) : null;
    if (said && words) {
      return (await marketingDecide(env, { client: e.client, decision: od.id,
        by: said.by, kind: "reply", ...words })).ok;
    }
  }
  return false;
}

/** One line to the client for a passed day, three in all. */
async function line(env: Env, e: MarketingSupportEntry, passed: number,
  next: string) {
  let sent = 0;
  while (sent < LINES && (await env.store.get(e.client, "client-message",
    `msg-wait-${e.id}-${sent + 1}`)).ok) sent += 1;
  if (sent >= Math.min(LINES, passed)) return;
  // nothing is sent after the last line: it promises no day
  const words = sent + 1 < LINES
    ? marketingClientLine("support-answer.stillWorking",
      { date: named(next) })
    : marketingClientLine("support-answer.stillWorkingLast");
  await marketingSupportQueue(env, e, `msg-wait-${e.id}-${sent + 1}`, words);
}

async function one(env: Env, draft: MarketingSupportDrafter,
  od: MarketingOwnerDecision): Promise<void> {
  const got = await env.store.get(od.client, "support-entry", od.entry);
  if (!got.ok || got.record.state === "closed") return;
  const e = got.record;
  const told = await env.store.get(e.client, "owner-answer", `oa-${e.id}`);
  if (told.ok) {
    await marketingSupportSettled(env.store, e, env.now());
    return;
  }
  if (await fromRow(env, e, od)) return;
  const day = promised(od, uaeDay(env.now()));
  const from = Date.parse(od.at);
  const half = Date.parse(env.now()) >= from + (endOf(day.first) - from) / 2;
  if (!half) return;
  const later = await marketingSupportLater(env, draft, e, od,
    1 + day.passed);
  if (later) {
    await marketingSupportSettled(env.store, e, env.now());
    return;
  }
  await row(env, e, "wait", "no answer yet, half the promised time is gone");
  if (day.passed === 0) return;
  await row(env, e, "person",
    `the day promised to the client (${day.first}) has passed`);
  await line(env, e, day.passed, day.next);
}

/** One pass over every decision still waited for: each client, and each
 * of its decisions, on its own, so a record that does not read stops no
 * other. */
export async function marketingSupportPromises(env: Env,
  draft: MarketingSupportDrafter): Promise<void> {
  const all = await env.store.operatorViewClientIds();
  if (!all.ok) return;
  for (const client of all.clients) {
    const apart = { store: env.store, now: env.now, holder: client };
    await marketingApart(apart, client, { kind: "support", id: client },
      async () => {
        const open = await env.store.list(client, "owner-decision",
          (d) => d.state === "open");
        if (!open.ok) return;
        for (const { record } of open.records) {
          await marketingApart(apart, client,
            { kind: "owner-decision", id: record.id },
            () => one(env, draft, record));
        }
      });
  }
}
