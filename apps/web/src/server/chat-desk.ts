// The chat desk (LEDGER 5bz): the road every message of a client takes.
// It is kept at once, the agent's turn runs behind the request under a
// lease (a restart takes it up), no wait is silent, "are you there?" is
// answered from the true state, and nothing of a talk is ever removed.
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import {
  addLine, DESK, edit, fresh, HUNG_MS, LEASE_MS, MAX_RESTARTS, pending,
  STEP_AFTER_MS, talkKey, failedShown,
  WORD_AFTER_MS, type LineCode, type Msg, type Step, type Talk,
} from "./chat-desk-state";
import { runTalk } from "./chat-desk-run";

export type { LineCode, Step };
export type DeskSaid = { ok: boolean; code?: string | undefined;
  message?: string | undefined };
type OnStep = (s: Step) => void;
/** False once the turn was stopped: it may then write nothing. */
export type Wanted = () => boolean;
export type Why = "hung" | "news";
/** A talk running here, and how to stop its turn. */
export type Held = { stop?: ((why: Why) => void) | undefined };
/** The client's words that the record does not hold, and where in it
 * they were said. */
export type Aside = { base: number; text: string };
export type DeskTurn = { from: "client" | "agent"; text: string;
  at?: string;
  /** The client messages a client's turn holds. */
  ids?: string[] | undefined };

/** The chat itself: what the record holds and what moves it. */
export type DeskEngine = {
  turns(client: string, service: string): Promise<DeskTurn[]>;
  start(client: string, service: string, order: string,
    step: OnStep, wanted: Wanted): Promise<DeskSaid>;
  reply(client: string, service: string, text: string,
    step: OnStep, by: string, wanted: Wanted): Promise<DeskSaid>;
  /** Answers the words the record already holds. */
  resume(client: string, service: string, step: OnStep, by: string,
    wanted: Wanted, words?: string): Promise<DeskSaid>;
  /** The messages the record already holds a reply to. */
  answered?(client: string, service: string): Promise<string[]>;
  /** While replies are not reviewed, each message has its own turn. */
  oneByOne?(): boolean;
  /** The replies to these messages are stored for the client: their
   * held talks are marked sent. Safe to say again. */
  stored?(client: string, service: string, ids: string[]): Promise<void>;
  upload(client: string, service: string, text: string,
    files: { name: string; ref: string }[],
    step: OnStep, wanted: Wanted, by: string): Promise<DeskSaid>;
};

export type DeskDeps = { records: ServiceRecords; engine: DeskEngine;
  /** This process's own name, for its leases. */
  id: string; now(): number;
  /** By meaning: is the client asking whether we are there, and does
   * the message also say something new? */
  judge(text: string): Promise<{ check: boolean; more: boolean }>;
  team(client: string, service: string, cause: string): Promise<void>;
  log?(line: string): void;
  /** Reads what the client said for anything our team must have, as
   * each turn starts. */
  stops?(client: string, said: readonly { id: string; text: string;
    ids?: readonly string[] | undefined }[]): Promise<void> };

export type NewMsg = { id: string; text: string;
  kind?: Msg["kind"]; order?: string; secret?: boolean; by?: string;
  files?: Msg["files"] };

/** What a page adds to the record's turns. */
export type Extra = { id: string; at: number; from: "client" | "agent";
  text: string; code?: LineCode; step?: Step; said?: string;
  cause?: string };
export type DeskView = { version: number; busy: boolean;
  /** What is truly being done, once the wait is long. */
  step: Step | null; extras: Extra[];
  /** It failed for now and nothing runs: no waiting sign. */
  quiet: boolean };

/** Keeps the message; the same id again changes nothing. */
async function post(d: DeskDeps, client: string, service: string,
  m: NewMsg, held: Held | undefined): Promise<void> {
  let others = false;
  await edit(d.records, client, service, (t) => {
    others = pending(t).length > 0;
    if (t.said.some((x) => x.id === m.id)) return;
    const msg: Msg = { ...m, kind: m.kind ?? "reply", at: d.now(),
      state: "waiting" };
    // a refused turn does not make new words wait out its clock
    const due = msg.kind !== "start"
      && pending(t).some((x) => x.unanswered);
    if (due) others = false;
    const next = { ...t, said: [...t.said, msg],
      ...(due ? { nextTry: 0 } : {}) };
    return m.secret ? addLine(next, d.now(), "secret") : next;
  });
  if (others && (m.kind ?? "reply") === "reply") {
    await checkIn(d, client, service, m, held);
  }
}

/** Stops the running turn so it takes the new words too: only while
 * the record does not hold its words, or they would be said twice.
 * True when the turn was restarted so often that the words must wait. */
async function restart(d: DeskDeps, client: string, service: string,
  running: Held | undefined): Promise<boolean> {
  if (!running?.stop) return false;
  const t = await d.records.get<Talk>(DESK, talkKey(client, service));
  if (!t) return false;
  if ((t.run?.restarts ?? 0) >= MAX_RESTARTS) return true;
  const taken = pending(t).find((x) => x.state === "taken"
    && x.kind === "reply");
  if (!taken) return false;
  const turns = await d.engine.turns(client, service);
  if (turns.slice(taken.base).some((x) => x.from === "client")) {
    return false;
  }
  running.stop?.("news");
  return false;
}

/** A message sent while we work: "are you there?" is answered now;
 * anything new stops the running turn, which starts again with it. */
async function checkIn(d: DeskDeps, client: string, service: string,
  m: NewMsg, running: Held | undefined) {
  const v = await d.judge(m.text).catch((e) => {
    d.log?.(`chat check-in: ${String(e)}`);
    return { check: false, more: true };
  });
  // one at a time: newer words do not stop the turn under way
  const waits = v.more && !d.engine.oneByOne?.()
    && await restart(d, client, service, running);
  if (!v.check && !waits) return;
  await edit(d.records, client, service, (t) => {
    const held = t.said.find((x) => x.id === m.id);
    // taken already: the running turn's answer is the reply
    if (held?.state !== "waiting") return;
    const next = addLine(t, d.now(), "still-here", t.run?.step);
    const base = t.said.find((x) => x.state === "taken")?.base;
    return v.more ? next : { ...next, said: next.said.map((x) =>
      x.id === m.id ? { ...x, state: "aside" as const, base } : x) };
  });
}

/** Keeps a live turn's lease, and writes before a wait grows silent. */
async function tick(d: DeskDeps, mine: Map<string, Held>,
  client: string, service: string) {
  const running = mine.get(talkKey(client, service));
  let hung = false;
  await edit(d.records, client, service, (t) => {
    const now = d.now(), open = pending(t);
    if (open.length === 0) return;
    let next: Talk | undefined;
    const ours = running !== undefined && t.lease?.owner === d.id;
    hung = ours && t.run !== null
      && now - (t.run.beat ?? t.run.since) >= HUNG_MS;
    if (ours && t.lease && t.lease.until - now < LEASE_MS / 2) {
      next = { ...t, lease: { owner: d.id, until: now + LEASE_MS } };
    }
    const last = Math.max(open[0]!.at, ...t.lines.map((l) => l.at));
    // nothing runs while a failed turn waits its time: nothing to say
    const waits = t.lease === null
      && (t.fails > 0 || t.quiet !== undefined
        || open.every((m) => m.parked));
    // a retry of a message put aside says nothing again
    const again = open.some((m) => m.state === "taken")
      && open.every((m) => m.state !== "taken" || m.parked);
    if (!waits && !again && now - last >= WORD_AFTER_MS) {
      next = addLine(next ?? t, now, "still-working", t.run?.step);
    }
    return next;
  });
  if (hung) running?.stop?.("hung");
}

/** What the talk shows beyond the record's own turns. */
async function view(d: DeskDeps, client: string,
  service: string): Promise<DeskView> {
  const t = await d.records.get<Talk>(DESK, talkKey(client, service))
    ?? fresh(client, service);
  // the record is read only to tell whether a taken message is in it
  const turns = t.said.some((m) => m.state === "taken" || m.parked
    && m.state !== "done") ? await d.engine.turns(client, service) : [];
  const failed = failedShown(t, turns);
  // an answered question leaves here for its place in the talk
  const open = pending(t).length > 0;
  const shown = t.said.filter((m) =>
    (m.state === "aside" && open && !m.settled)
    || m.state === "waiting" || (m.state === "taken"
    && !turns.slice(m.base).some((x) => x.from === "client")));
  const extras: Extra[] = [...shown.filter((m) => m.text || m.files)
    .map((m) => ({ id: m.id, at: m.at, from: "client" as const,
      text: m.text || m.files!.map((f) => f.name).join(", ") })),
  ...t.lines.filter((l, i) => l.code === "failed" ? l.id === failed
    : i >= (t.cleared ?? 0) || l.code === "secret"
      || l.code === "refused")
    .map((l) => ({ ...l, from: "agent" as const, text: "" }))];
  extras.sort((a, b) => a.at - b.at);
  const busy = open;
  const running = busy && t.lease !== null;
  return { version: t.version, busy, extras,
    quiet: busy && !running && (t.quiet !== undefined
      || pending(t).every((m) => m.parked)),
    step: running && t.run && d.now() - t.run.since >= STEP_AFTER_MS
      ? t.run.step : null };
}

/** The answered questions of a talk, for the page to place. */
async function asides(d: DeskDeps, client: string,
  service: string): Promise<Aside[]> {
  const t = await d.records.get<Talk>(DESK, talkKey(client, service));
  if (!t) return [];
  const idle = pending(t).length === 0;
  return t.said.flatMap((m) => m.state === "aside" && (m.settled || idle)
    ? [{ base: m.base ?? 0, text: m.text }] : []);
}

export function chatDesk(d: DeskDeps) {
  const mine = new Map<string, Held>();
  // the talks that throw, each told to the team once while it does
  const broken = new Set<string>();
  const said = async (client: string, service: string, e: unknown) => {
    const key = talkKey(client, service);
    d.log?.(`chat talk ${key}: ${String(e)}`);
    if (broken.has(key)) return;
    broken.add(key);
    await d.team(client, service, String(e))
      .catch(() => { broken.delete(key); });
  };
  const run = async (client: string, service: string) => {
    const key = talkKey(client, service);
    if (mine.has(key)) return;
    const held: Held = {};
    mine.set(key, held);
    try { await runTalk(d, client, service, held); }
    finally { mine.delete(key); }
  };
  return {
    post: (client: string, service: string, m: NewMsg) =>
      post(d, client, service, m, mine.get(talkKey(client, service))),
    asides: (client: string, service: string) =>
      asides(d, client, service),
    view: (client: string, service: string) => view(d, client, service),
    tick: (client: string, service: string) =>
      tick(d, mine, client, service),
    run,
    /** Every talk with words still unanswered: a word if it is due,
     * and its turn taken up if nobody holds it. */
    async sweep() {
      const all = await d.records.list<Talk>(DESK);
      const open = all.filter((r) => pending(r.value).length > 0);
      // each talk by itself: one that throws stops nobody else
      await Promise.all(open.map(async ({ value: t }) => {
        const key = talkKey(t.client, t.service);
        try {
          await tick(d, mine, t.client, t.service);
          await run(t.client, t.service);
          broken.delete(key);
        } catch (e) { await said(t.client, t.service, e); }
      }));
    },
  };
}
export type ChatDesk = ReturnType<typeof chatDesk>;
