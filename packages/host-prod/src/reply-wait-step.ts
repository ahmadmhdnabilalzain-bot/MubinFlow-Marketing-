// A held reply past its deadline is asked of no agent again: it is a
// person's. It goes on the team's queue, which tells the team once, and
// leaves it when the row is answered or closed.
import {
  clearMatter, fileMatter, TEAM_MATTERS,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { RunnerStep } from "./runner-steps";

const KIND = "reply-waits";

type Env = Parameters<typeof fileMatter>[0];

async function ofClient(h: ProdHost, env: Env, client: string,
  waiting: Set<string>) {
  const now = h.time.iso();
  const got = await h.ports.store.list(client, "alarm", (a) =>
    a.draft !== undefined && a.answer === undefined
    && a.closedAt === undefined && a.answerBy <= now);
  if (!got.ok) throw new Error(got.message);
  for (const { record: a } of got.records) {
    const key = `${client}/${KIND}/${a.subject}`;
    waiting.add(key);
    // `at` is the deadline, so one opening is told once
    await fileMatter(env, key, { client, kind: KIND, at: a.answerBy,
      reasons: [`waits for a person, no agent is asked again: ${
        a.figures}`] });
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
      if (value.kind === KIND && !waiting.has(key)) {
        await clearMatter(env, key);
      }
    }
  } };
}
