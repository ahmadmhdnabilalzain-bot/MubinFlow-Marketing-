// One turn of a talk, run behind the request (LEDGER 5bz). Whatever
// stopped the last try, the record says what already happened, so no
// message is sent to the agent twice.
import {
  addLine, edit, LEASE_MS, pending, retryIn, TOLD_AFTER_FAILS,
  type Msg, type Step, type Talk,
} from "./chat-desk-state";
import { inTurn } from "../../../../tools/lib/turn-stop.mjs";
import type {
  DeskDeps, DeskSaid, Held, Wanted, Why,
} from "./chat-desk";

/** Codes a later try may get past; any other is the client's to read. */
const AGAIN = new Set(["agent-refused", "reply-out-of-step",
  "store-failed", "changed", "no-clock", "unavailable", "thrown",
  "hung"]);

/** Takes the waiting messages under a lease, or nothing. */
async function claim(d: DeskDeps, client: string, service: string) {
  const base = (await d.engine.turns(client, service)).length;
  let mine: Msg[] = [];
  await edit(d.records, client, service, (t) => {
    const now = d.now();
    mine = [];
    if ((t.lease && t.lease.until > now) || t.nextTry > now) return;
    const open = pending(t);
    const held = open.filter((m) => m.state === "taken");
    // a start or an upload goes alone; words go together
    const next = held.length > 0 ? held : open[0]?.kind !== "reply"
      ? open.slice(0, 1) : open.filter((m) => m.kind === "reply");
    if (next.length === 0) return;
    const ids = new Set(next.map((m) => m.id));
    mine = next.map((m) => ({ ...m, base: m.base ?? base }));
    return { ...t, lease: { owner: d.id, until: now + LEASE_MS },
      run: { since: t.run?.since ?? now, step: "studying", beat: now,
        restarts: t.run?.restarts ?? 0 },
      said: t.said.map((m) => ids.has(m.id)
        ? { ...m, state: "taken" as const, base: m.base ?? base } : m) };
  });
  return mine;
}

/** What the agent still owes for these messages, then does it. */
async function perform(d: DeskDeps, client: string, service: string,
  mine: Msg[], step: (s: Step) => void,
  wanted: Wanted): Promise<DeskSaid> {
  const first = mine[0]!;
  const turns = await d.engine.turns(client, service);
  if (first.kind === "start") {
    return turns.length > 0 ? { ok: true }
      : d.engine.start(client, service, first.order ?? "", step,
        wanted);
  }
  const after = turns.slice(first.base);
  const heard = after.findIndex((x) => x.from === "client");
  if (heard >= 0) {
    return after.slice(heard).some((x) => x.from === "agent")
      ? { ok: true }
      : d.engine.resume(client, service, step, first.by ?? "", wanted);
  }
  const text = mine.map((m) => m.text).filter(Boolean).join(" ");
  return first.kind === "upload"
    ? d.engine.upload(client, service, text, first.files ?? [], step,
      wanted)
    : d.engine.reply(client, service, text, step, first.by ?? "",
      wanted);
}

const settle = (t: Talk, ids: Set<string>): Talk => ({ ...t, fails: 0,
  nextTry: 0, lease: null, run: null, cleared: t.lines.length,
  said: t.said.map((m) =>
    m.state === "aside" ? { ...m, settled: true }
      : ids.has(m.id) ? { ...m, state: "done" as const, text: "" } : m) });

/** Writes how the turn went, unless another worker now holds it. */
async function finish(d: DeskDeps, client: string, service: string,
  mine: Msg[], said: DeskSaid) {
  const ids = new Set(mine.map((m) => m.id));
  let tell = false;
  await edit(d.records, client, service, (t) => {
    tell = false;
    if (t.lease?.owner !== d.id) return;
    const now = d.now();
    if (said.ok) return settle(t, ids);
    if (!AGAIN.has(said.code ?? "")) {
      return addLine(settle(t, ids), now, "refused", undefined,
        said.message);
    }
    const fails = t.fails + 1;
    const out = { ...t, fails, lease: null, nextTry: now + retryIn(fails) };
    tell = fails === TOLD_AFTER_FAILS;
    return tell ? addLine(out, now, "failed") : out;
  });
  if (tell) {
    await d.team(client, service, `${said.code}: ${said.message ?? ""}`);
  }
}

/** New words arrived: the stopped turn's messages wait again, so the
 * next try takes them all. If it had answered already, it stands. */
async function requeue(d: DeskDeps, client: string, service: string,
  mine: Msg[]) {
  const after = (await d.engine.turns(client, service))
    .slice(mine[0]!.base);
  const heard = after.findIndex((x) => x.from === "client");
  if (heard >= 0 && after.slice(heard).some((x) => x.from === "agent")) {
    return finish(d, client, service, mine, { ok: true });
  }
  // words the record already holds stay taken: they are only resumed
  const ids = new Set(heard < 0 ? mine.map((m) => m.id) : []);
  await edit(d.records, client, service, (t) => {
    if (t.lease?.owner !== d.id) return;
    return { ...t, lease: null, run: t.run
      && { ...t.run, restarts: (t.run.restarts ?? 0) + 1 },
    said: t.said.map((m) => ids.has(m.id)
      ? { ...m, state: "waiting" as const, base: undefined } : m) };
  });
}

/** One try of the turn, which the desk may stop while it runs. */
function attempt(d: DeskDeps, client: string, service: string,
  mine: Msg[], held: Held): Promise<DeskSaid> {
  let live = true, beaten = d.now();
  const ctl = new AbortController();
  // the model's own sign of life, written at most once a second
  const beat = () => {
    if (!live || d.now() - beaten < 1_000) return;
    beaten = d.now();
    void edit(d.records, client, service, (t) => t.run
      ? { ...t, run: { ...t.run, beat: beaten } } : undefined)
      .catch((e) => d.log?.(`chat beat: ${String(e)}`));
  };
  const step = (s: Step) => {
    if (!live) return;
    void edit(d.records, client, service, (t) => t.run
      ? { ...t, run: { ...t.run, step: s, beat: d.now() } } : undefined)
      .catch((e) => d.log?.(`chat step: ${String(e)}`));
  };
  const stopped = new Promise<DeskSaid>((resolve) => {
    held.stop = (why: Why) => {
      live = false;
      ctl.abort();
      resolve({ ok: false, code: why, message: `the turn was ${why}` });
    };
  });
  const done = inTurn({ signal: ctl.signal, beat }, () =>
    perform(d, client, service, mine, step, () => live)).catch(
    (e: unknown): DeskSaid => ({ ok: false, code: "thrown",
      message: e instanceof Error ? e.message : String(e) }));
  return Promise.race([done, stopped]);
}

/** Runs turns while there are words waiting and none holds the talk. */
export async function runTalk(d: DeskDeps, client: string,
  service: string, held: Held): Promise<void> {
  for (;;) {
    const mine = await claim(d, client, service);
    if (mine.length === 0) return;
    const said = await attempt(d, client, service, mine, held);
    held.stop = undefined;
    if (!said.ok) d.log?.(`chat turn ${said.code}: ${said.message}`);
    if (said.code === "news") {
      await requeue(d, client, service, mine);
      continue;
    }
    await finish(d, client, service, mine, said);
    if (!said.ok) return;
  }
}
