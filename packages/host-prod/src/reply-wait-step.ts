// What only a person can move goes on the team's queue, which tells the
// team once, and leaves it when the row is answered or closed: a held
// reply past its deadline (no agent is asked again), a matter answered
// three times without success, and any row unanswered a day after it went
// up to the Operations Manager.
import { TEAM_QUEUE } from "@payroll/contract";
import { apart } from "./each-record";
import {
  answersOf, clearMatter, fileMatter,
} from "@payroll/marketing-worker-service";
import type { MarketingAlarm } from "@payroll/contract";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { RunnerStep } from "./runner-steps";

const KIND = "reply-waits", STUCK = "tried-three-times", UP = "row-waits";
const DAY = 86_400_000;

type Env = Parameters<typeof fileMatter>[0];

const TRIES = 3;

/** What one row waits for, and since when; undefined where it does not. */
function waits(a: MarketingAlarm, now: string) {
  if (a.answer !== undefined || a.closedAt !== undefined) return undefined;
  if (a.draft !== undefined && a.answerBy <= now) {
    return { kind: KIND, at: a.answerBy,
      why: "waits for a person, no agent is asked again" };
  }
  // the day a client was told has passed: a person's matter now
  if (a.subject.startsWith("support person ")) {
    return { kind: KIND, at: a.raisedAt,
      why: "the day promised to the client has passed" };
  }
  if (answersOf(a).times >= TRIES) {
    return { kind: STUCK, at: a.raisedAt,
      why: "answered three times without success" };
  }
  const paged = a.escalatedAt === undefined ? undefined
    : new Date(Date.parse(a.escalatedAt) + DAY).toISOString();
  if (a.draft === undefined && paged !== undefined && paged <= now) {
    return { kind: UP, at: paged,
      why: "unanswered a day after it was sent up" };
  }
  return undefined;
}

async function ofClient(h: ProdHost, env: Env, client: string,
  waiting: Set<string>) {
  const now = h.time.iso();
  const got = await h.ports.store.list(client, "alarm",
    (a) => waits(a, now) !== undefined);
  if (!got.ok) throw new Error(got.message);
  for (const { record: a } of got.records) {
    const w = waits(a, now)!;
    // two kinds of row may share a subject
    const of = w.kind === UP ? `${a.kind}/` : "";
    const key = `${client}/${w.kind}/${of}${a.subject}`;
    waiting.add(key);
    // `at` is fixed for one opening, so each is told once
    await fileMatter(env, key, { seat: "operations-manager",
      client, kind: w.kind, at: w.at,
      reasons: [`${w.why}: ${a.figures}`] });
  }
}

export function replyWaitStep(h: ProdHost): RunnerStep {
  return { id: "reply-waits", agent: "operations-manager",
    everyMs: 10 * 60_000, run: async () => {
    const env = { records: pgRecords(h.db, h.time.iso) } as unknown as Env;
    const all = await h.ports.store.operatorViewClientIds();
    if (!all.ok) throw new Error("the clients could not be listed");
    const waiting = new Set<string>();
    const unread: string[] = [];
    for (const client of all.clients) {
      if (!await apart(h, client, { kind: "reply-waits", id: client },
        () => ofClient(h, env, client, waiting))) unread.push(`${client}/`);
    }
    for (const { key, value } of await env.records.list<{ kind: string }>(
      TEAM_QUEUE)) {
      if ([KIND, STUCK, UP].includes(value.kind) && !waiting.has(key)
        && !unread.some((c) => key.startsWith(c))) {
        await clearMatter(env, key);
      }
    }
  } };
}
