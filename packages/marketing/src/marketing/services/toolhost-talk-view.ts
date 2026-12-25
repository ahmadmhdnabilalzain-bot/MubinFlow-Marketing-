// The record of the talks as it is read: one talk whole and in order,
// and the matter with many turns shown to the operator with what it has
// cost. Nothing here stops a talk.
import {
  MARKETING_TALK_MANY_TURNS, type MarketingTalkReadInput,
} from "@payroll/contract";
import { type MarketingTalk } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const byTime = (a: { at: string }, b: { at: string }) =>
  a.at < b.at ? -1 : a.at > b.at ? 1 : 0;

/** One talk, every colleague's part of it, turns in the order said. */
function whole(parts: readonly MarketingTalk[]) {
  const first = parts[0]!;
  return { talk: first.group ?? first.id, from: first.asker,
    to: parts.map((p) => p.to),
    state: parts.every((p) => p.state === "confirmed") ? "confirmed"
      : parts.some((p) => p.state === "open") ? "open" : "answered",
    ...(first.options ? { options: first.options } : {}),
    documents: (first.refs ?? (first.ref ? [first.ref] : []))
      .map((r) => `${r.artifact}@${r.version}`),
    cancelled: parts.flatMap((p) => p.cancelled === undefined ? []
      : [{ with: p.to, by: p.cancelled.by, at: p.cancelled.at }]),
    turns: parts.flatMap((p) => p.turns.map((x, step) =>
      ({ ...x, with: p.to, step })))
      // the question of a talk of several is said once
      .filter((x) => x.kind !== "ask" || x.with === first.to)
      // said at the same instant: each colleague's step before the next
      .sort((a, b) => byTime(a, b) || a.step - b.step)
      .map(({ step: _s, ...x }) => x) };
}

/** The agent is one of the sides: it asked, was asked (in this part or
 * another of the same talk) or ruled. */
const sideOf = (all: readonly MarketingTalk[], agent: string) =>
  (t: MarketingTalk) => all.some((p) => (p.id === t.id
    || (t.group !== undefined && p.group === t.group))
    && [p.asker, p.to, p.ruler].includes(agent as never));

/** `talk_read`: one talk of the agent's, or its talks oldest first. */
export async function marketingToolTalkRead(env: MarketingToolEnv,
  i: MarketingTalkReadInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const l = await ports.store.list(run.client, "consult");
  if (!l.ok) return marketingToolNo("store-failed", l.message);
  const every = l.records.map((r) => r.record).sort((a, b) => a.n - b.n)
    .sort((a, b) => byTime({ at: a.askedAt }, { at: b.askedAt }));
  const all = every.filter(sideOf(every, run.agent));
  if (i.talk === undefined) {
    return marketingOk({ output: { talks: all.map((t) => ({ talk: t.id,
      from: t.asker, to: t.to, state: t.state, askedAt: t.askedAt,
      about: t.question })) } });
  }
  const one = all.find((t) => t.id === i.talk);
  if (one === undefined) {
    return marketingToolNo("no-such-document", "no such talk");
  }
  return marketingOk({ output: whole(one.group === undefined ? [one]
    : all.filter((t) => t.group === one.group)) });
}

/** A matter's turns reached the next mark: the operator is told its
 * name, its turns and its cost. The work goes on. */
export async function marketingTalkShowMany(env: MarketingToolEnv,
  id: string): Promise<void> {
  const { run, ports } = env;
  const c = await ports.store.get(run.client, "consult", id);
  if (!c.ok || c.record.matter === undefined) return;
  const matter = c.record.matter;
  const l = await ports.store.list(run.client, "consult",
    (t) => t.matter === matter);
  if (!l.ok) return;
  const talks = l.records.map((r) => r.record);
  const turns = talks.reduce((n, t) => n + t.turns.length, 0);
  const marks = Math.floor(turns / MARKETING_TALK_MANY_TURNS);
  if (marks === 0) return;
  const tasks = new Set(talks.flatMap((t) => [t.askerTask, t.consultTask]));
  const ids = new Set(talks.map((t) => t.id));
  const made = await ports.store.list(run.client, "task",
    (t) => tasks.has(t.id) || ids.has(t.key ?? ""));
  if (made.ok) for (const t of made.records) tasks.add(t.record.id);
  const runs = await ports.store.list(run.client, "agent-run",
    (r) => tasks.has(r.task));
  const cost = runs.ok
    ? runs.records.reduce((n, r) => n + r.record.actualCost, 0) : 0;
  const first = talks.sort((a, b) => byTime({ at: a.askedAt },
    { at: b.askedAt }))[0]!;
  const shown = new Intl.NumberFormat("en", { useGrouping: false,
    minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cost);
  await ports.notify.put(run.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [first.id,
      `${first.asker}-with-${first.to}`, `turns-${turns}`,
      `cost-${shown}`],
    idempotencyKey: `talk-many-${matter}-${marks}` });
}
