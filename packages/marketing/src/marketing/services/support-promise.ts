// The day a client was promised is kept by a clock (LEDGER 4td): half
// way the operations manager has a row; a passed day puts the matter on
// a person's row and tells the client one honest line naming no new day,
// one a matter and one a day; after it only the team is reminded. An
// answer, or a person's word on a row, ends it.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import {
  marketingSupportKeyed as keyed, marketingSupportNotAsked as notAsked,
} from "./support-asked";
import {
  marketingClientLine, type MarketingOwnerDecision,
  type MarketingSupportEntry,
} from "@payroll/contract";
import { marketingAddWorkingDays } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingApart } from "./record-apart";
import type { MarketingSupportDrafter } from "./support-answer";
import { marketingSupportNo } from "./support-matter";
import { marketingSupportSettled, marketingSupportRowOf as rowOf }
  from "./support-close";
import { marketingDecide } from "./support-decide";
import { marketingSupportLater } from "./support-later";
import { marketingSupportQueue } from "./support-release";
import { marketingSupportRead } from "./support-words";
import { marketingHeldAlarm, marketingHeldToldUp } from "./talks-held";

type Env = { store: MarketingStore; now: () => string };

const UAE_MS = 4 * 3_600_000;
const uaeDay = (at: string) =>
  new Date(Date.parse(at) + UAE_MS).toISOString().slice(0, 10);
const endOf = (day: string) => Date.parse(`${day}T20:00:00.000Z`);

/** The day first promised, and how many promised days have passed. */
function promised(od: MarketingOwnerDecision, today: string) {
  const step = (day: string) =>
    marketingAddWorkingDays(day, od.promisedDays)!;
  const first = step(uaeDay(od.at));
  let next = first, passed = 0;
  while (next < today) {
    next = step(next);
    passed += 1;
  }
  return { first, passed };
}

/** A row on an entry, raised once; told to the operations manager, and
 * again for each `count` more. */
async function row(env: Env, e: MarketingSupportEntry,
  name: "wait" | "person", why: string, count = 1) {
  const subject = rowOf(name, e.id);
  const had = await env.store.get(e.client, "alarm", `talk-held/${subject}`);
  if (!had.ok) {
    await marketingHeldAlarm(env.store, e.client, subject, "your message",
      `support entry ${e.id}: ${why}. Answer on /decide/support.`,
      env.now(), "run", HELD_TO, undefined,
      undefined, undefined, e.order);
  }
  await marketingHeldToldUp(env.store, e.client, subject, count, env.now());
}

/** What a person said on either row: an own reply is filed as the owner's
 * answer; "no answer needed" or "do not send" ends the matter unsaid. */
async function fromRow(env: Env, e: MarketingSupportEntry,
  od: MarketingOwnerDecision): Promise<boolean> {
  for (const name of ["person", "wait"] as const) {
    const got = await env.store.get(e.client, "alarm",
      `talk-held/${rowOf(name, e.id)}`);
    const said = got.ok ? got.record.answer : undefined;
    if (marketingSupportNo(said)) {
      return marketingSupportSettled(env.store, e, env.now());
    }
    const words = said?.reply?.do === "own-reply"
      ? marketingSupportRead(said.words) : null;
    if (said && words) {
      return (await marketingDecide(env, { client: e.client, decision: od.id,
        by: said.by, kind: "reply", ...words })).ok;
    }
  }
  return false;
}

/** The one honest line of a matter. A line queued to the client since
 * this matter's day passed already speaks for it: one a day, not one a
 * message. */
async function line(env: Env, e: MarketingSupportEntry, passedDay: string) {
  const had = await env.store.list(e.client, "client-message",
    (m) => m.id.startsWith("msg-wait-") && uaeDay(m.at) > passedDay);
  if (!had.ok || had.records.length) return;
  await marketingSupportQueue(env, e, `msg-wait-${e.id}`,
    marketingClientLine("support-answer.stillWorking"));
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
  // a seat never asked gives no answer: the client still gets the line
  const later = await marketingSupportLater(env, draft, e, od,
    1 + day.passed).catch((x) => { notAsked(x); return false; });
  if (later) {
    await marketingSupportSettled(env.store, e, env.now());
    return;
  }
  await row(env, e, "wait", "no answer yet, half the promised time is gone");
  if (day.passed === 0) return;
  await row(env, e, "person",
    `the day promised to the client (${day.first}) has passed`, day.passed);
  await line(env, e, day.first);
}

/** One pass over every decision still waited for: each client, and each
 * of its decisions, on its own, so a record that does not read stops no
 * other. */
export async function marketingSupportPromises(env: Env,
  draft: MarketingSupportDrafter): Promise<void> {
  const seat = keyed(env, draft);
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
            () => one(env, seat, record));
        }
      });
  }
}
