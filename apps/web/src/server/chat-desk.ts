// The chat desk (LEDGER 5bz): the road every message of a client takes.
// It is kept at once, the agent's turn runs behind the request under a
// lease (a restart takes it up), no wait is silent, "are you there?" is
// answered from the true state, and nothing of a talk is ever removed.
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import {
  addLine, DESK, edit, fresh, LEASE_MS, pending, STEP_AFTER_MS, talkKey,
  WORD_AFTER_MS, type LineCode, type Msg, type Step, type Talk,
} from "./chat-desk-state";
import { runTalk } from "./chat-desk-run";

export type { LineCode, Step };
export type DeskSaid = { ok: boolean; code?: string | undefined;
  message?: string | undefined };
type OnStep = (s: Step) => void;
export type DeskTurn = { from: "client" | "agent"; text: string };

/** The chat itself: what the record holds and what moves it. */
export type DeskEngine = {
  turns(client: string, service: string): Promise<DeskTurn[]>;
  start(client: string, service: string, order: string,
    step: OnStep): Promise<DeskSaid>;
  reply(client: string, service: string, text: string,
    step: OnStep, by: string): Promise<DeskSaid>;
  /** Answers the words the record already holds. */
  resume(client: string, service: string,
    step: OnStep, by: string): Promise<DeskSaid>;
  upload(client: string, service: string, text: string,
    files: { name: string; ref: string }[],
    step: OnStep): Promise<DeskSaid>;
};

export type DeskDeps = { records: ServiceRecords; engine: DeskEngine;
  /** This process's own name, for its leases. */
  id: string; now(): number;
  /** By meaning: is the client asking whether we are there, and does
   * the message also say something new? */
  judge(text: string): Promise<{ check: boolean; more: boolean }>;
  team(client: string, service: string, cause: string): Promise<void>;
  log?(line: string): void };

export type NewMsg = { id: string; text: string;
  kind?: Msg["kind"]; order?: string; secret?: boolean; by?: string;
  files?: Msg["files"] };

/** What a page adds to the record's turns. */
export type Extra = { id: string; at: number; from: "client" | "agent";
  text: string; code?: LineCode; step?: Step; said?: string };
export type DeskView = { version: number; busy: boolean;
  /** What is truly being done, once the wait is long. */
  step: Step | null; extras: Extra[] };

/** Keeps the message; the same id again changes nothing. */
async function post(d: DeskDeps, client: string, service: string,
  m: NewMsg): Promise<void> {
  let others = false;
  await edit(d.records, client, service, (t) => {
    others = pending(t).length > 0;
    if (t.said.some((x) => x.id === m.id)) return;
    const msg: Msg = { ...m, kind: m.kind ?? "reply", at: d.now(),
      state: "waiting" };
    const next = { ...t, said: [...t.said, msg] };
    return m.secret ? addLine(next, d.now(), "secret") : next;
  });
  if (others && (m.kind ?? "reply") === "reply") {
    await checkIn(d, client, service, m);
  }
}

/** A message sent while we work: "are you there?" is answered now. */
async function checkIn(d: DeskDeps, client: string, service: string,
  m: NewMsg) {
  const v = await d.judge(m.text).catch((e) => {
    d.log?.(`chat check-in: ${String(e)}`);
    return { check: false, more: true };
  });
  if (!v.check) return;
  await edit(d.records, client, service, (t) => {
    const held = t.said.find((x) => x.id === m.id);
    // taken already: the running turn's answer is the reply
    if (held?.state !== "waiting") return;
    const next = addLine(t, d.now(), "still-here", t.run?.step);
    return v.more ? next : { ...next, said: next.said.map((x) =>
      x.id === m.id ? { ...x, state: "aside" as const } : x) };
  });
}

/** Keeps a live turn's lease, and writes before a wait grows silent. */
async function tick(d: DeskDeps, mine: Set<string>, client: string,
  service: string) {
  await edit(d.records, client, service, (t) => {
    const now = d.now(), open = pending(t);
    if (open.length === 0) return;
    let next: Talk | undefined;
    if (mine.has(talkKey(client, service)) && t.lease?.owner === d.id
      && t.lease.until - now < LEASE_MS / 2) {
      next = { ...t, lease: { owner: d.id, until: now + LEASE_MS } };
    }
    const last = Math.max(open[0]!.at, ...t.lines.map((l) => l.at));
    if (now - last >= WORD_AFTER_MS) {
      next = addLine(next ?? t, now, "still-working", t.run?.step);
    }
    return next;
  });
}

/** What the talk shows beyond the record's own turns. */
async function view(d: DeskDeps, client: string,
  service: string): Promise<DeskView> {
  const t = await d.records.get<Talk>(DESK, talkKey(client, service))
    ?? fresh(client, service);
  // the record is read only to tell whether a taken message is in it
  const turns = t.said.some((m) => m.state === "taken")
    ? await d.engine.turns(client, service) : [];
  const shown = t.said.filter((m) => m.state === "aside"
    || m.state === "waiting" || (m.state === "taken"
    && !turns.slice(m.base).some((x) => x.from === "client")));
  const extras: Extra[] = [...shown.filter((m) => m.text || m.files)
    .map((m) => ({ id: m.id, at: m.at, from: "client" as const,
      text: m.text || m.files!.map((f) => f.name).join(", ") })),
  ...t.lines.map((l) => ({ ...l, from: "agent" as const, text: "" }))];
  extras.sort((a, b) => a.at - b.at);
  const busy = pending(t).length > 0;
  return { version: t.version, busy, extras, step: busy && t.run
    && d.now() - t.run.since >= STEP_AFTER_MS ? t.run.step : null };
}

export function chatDesk(d: DeskDeps) {
  const mine = new Set<string>();
  const run = async (client: string, service: string) => {
    const key = talkKey(client, service);
    if (mine.has(key)) return;
    mine.add(key);
    try { await runTalk(d, client, service); }
    finally { mine.delete(key); }
  };
  return {
    post: (client: string, service: string, m: NewMsg) =>
      post(d, client, service, m),
    view: (client: string, service: string) => view(d, client, service),
    tick: (client: string, service: string) =>
      tick(d, mine, client, service),
    run,
    /** Every talk with words still unanswered: a word if it is due,
     * and its turn taken up if nobody holds it. */
    async sweep() {
      const all = await d.records.list<Talk>(DESK);
      const open = all.filter((r) => pending(r.value).length > 0);
      await Promise.all(open.map(async ({ value: t }) => {
        await tick(d, mine, t.client, t.service);
        await run(t.client, t.service);
      }));
    },
  };
}
export type ChatDesk = ReturnType<typeof chatDesk>;
