// One turn of a talk, run behind the request (LEDGER 5bz). Whatever
// stopped the last try, the record says what already happened, so no
// message is sent to the agent twice.
import {
  addLine, edit, LEASE_MS, pending, retryIn, TOLD_AFTER_FAILS,
  type Msg, type Step, type Talk,
} from "./chat-desk-state";
import type { DeskDeps, DeskSaid } from "./chat-desk";

/** Codes a later try may get past; any other is the client's to read. */
const AGAIN = new Set(["agent-refused", "reply-out-of-step",
  "store-failed", "changed", "no-clock", "unavailable", "thrown"]);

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
      run: { since: t.run?.since ?? now, step: "studying" },
      said: t.said.map((m) => ids.has(m.id)
        ? { ...m, state: "taken" as const, base: m.base ?? base } : m) };
  });
  return mine;
}

/** What the agent still owes for these messages, then does it. */
async function perform(d: DeskDeps, client: string, service: string,
  mine: Msg[], step: (s: Step) => void): Promise<DeskSaid> {
  const first = mine[0]!;
  const turns = await d.engine.turns(client, service);
  if (first.kind === "start") {
    return turns.length > 0 ? { ok: true }
      : d.engine.start(client, service, first.order ?? "", step);
  }
  const after = turns.slice(first.base);
  const heard = after.findIndex((x) => x.from === "client");
  if (heard >= 0) {
    return after.slice(heard).some((x) => x.from === "agent")
      ? { ok: true }
      : d.engine.resume(client, service, step, first.by ?? "");
  }
  const text = mine.map((m) => m.text).filter(Boolean).join(" ");
  return first.kind === "upload"
    ? d.engine.upload(client, service, text, first.files ?? [], step)
    : d.engine.reply(client, service, text, step, first.by ?? "");
}

const settle = (t: Talk, ids: Set<string>): Talk => ({ ...t, fails: 0,
  nextTry: 0, lease: null, run: null, said: t.said.map((m) =>
    ids.has(m.id) ? { ...m, state: "done" as const, text: "" } : m) });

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

/** Runs turns while there are words waiting and none holds the talk. */
export async function runTalk(d: DeskDeps, client: string,
  service: string): Promise<void> {
  for (;;) {
    const mine = await claim(d, client, service);
    if (mine.length === 0) return;
    const step = (s: Step) => {
      void edit(d.records, client, service, (t) => t.run
        ? { ...t, run: { ...t.run, step: s } } : undefined)
        .catch((e) => d.log?.(`chat step: ${String(e)}`));
    };
    const said = await perform(d, client, service, mine, step).catch(
      (e: unknown): DeskSaid => ({ ok: false, code: "thrown",
        message: e instanceof Error ? e.message : String(e) }));
    if (!said.ok) d.log?.(`chat turn ${said.code}: ${said.message}`);
    await finish(d, client, service, mine, said);
    if (!said.ok) return;
  }
}
