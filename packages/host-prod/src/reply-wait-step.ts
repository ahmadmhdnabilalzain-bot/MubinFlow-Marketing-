// The rows a person has to take up, put on the team's queue, which tells
// the team once: a held reply past its deadline, of which no agent is
// asked again, and any row unanswered a day after it went up to the
// Operations Manager. Each leaves it when the row is answered or closed.
import {
  clearMatter, fileMatter, TEAM_MATTERS,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { RunnerStep } from "./runner-steps";

const REPLY = "reply-waits";
const UP = "row-waits";
const DAY = 86_400_000;

type Env = Parameters<typeof fileMatter>[0];

async function ofClient(h: ProdHost, env: Env, client: string,
  waiting: Set<string>) {
  const now = h.time.iso();
  const dayAgo = new Date(Date.parse(now) - DAY).toISOString();
  const got = await h.ports.store.list(client, "alarm", (a) =>
    a.answer === undefined && a.closedAt === undefined
    && (a.draft !== undefined ? a.answerBy <= now
      : a.escalatedAt !== undefined && a.escalatedAt <= dayAgo));
  if (!got.ok) throw new Error(got.message);
  for (const { record: a } of got.records) {
    const reply = a.draft !== undefined;
    const kind = reply ? REPLY : UP;
    const key = `${client}/${kind}/${reply ? "" : `${a.kind}/`}${a.subject}`;
    waiting.add(key);
    // `at` is when it became a person's, so one opening is told once
    const at = reply ? a.answerBy : new Date(Date.parse(a.escalatedAt!)
      + DAY).toISOString();
    await fileMatter(env, key, { client, kind, at, reasons: [reply
      ? `waits for a person, no agent is asked again: ${a.figures}`
      : a.figures] });
  }
}

export function replyWaitStep(h: ProdHost): RunnerStep {
  return { id: "reply-waits", everyMs: 10 * 60_000, run: async () => {
    const env = { records: pgRecords(h.db, h.time.iso) } as unknown as Env;
    const all = await h.ports.store.operatorViewClientIds();
    if (!all.ok) throw new Error("the clients could not be listed");
    const waiting = new Set<string>();
    for (const client of all.clients) {
      await ofClient(h, env, client, waiting);
    }
    for (const { key, value } of await env.records.list<{ kind: string }>(
      TEAM_MATTERS)) {
      if ([REPLY, UP].includes(value.kind) && !waiting.has(key)) {
        await clearMatter(env, key);
      }
    }
  } };
}
