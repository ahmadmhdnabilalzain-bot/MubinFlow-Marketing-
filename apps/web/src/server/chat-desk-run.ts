// One turn of a talk, run behind the request (LEDGER 5bz). Whatever
// stopped the last try, the record says what already happened, so no
// message is sent to the agent twice.
import {
  addLine, edit, LEASE_MS, nextTryAt, pending, talkKey, PARK_AFTER,
  type Msg, type Step, type Talk,
} from "./chat-desk-state";
import { marketingIsHeldLine } from "@payroll/marketing/marketing";
import { JUDGE_MS, noting, WAIT_MS }
  from "../../../../tools/lib/file-lock.mjs";
import { inTurn } from "../../../../tools/lib/turn-stop.mjs";
import type {
  DeskDeps, DeskSaid, DeskTurn, Held, Wanted, Why,
} from "./chat-desk";

/** Codes a later try may get past; any other is the client's to read. */
const AGAIN = new Set(["agent-refused", "reply-out-of-step",
  "store-failed", "changed", "no-clock", "unavailable", "thrown",
  "hung"]);

/** A file's lock refused the turn: a killed server's, as a rule. */
const LOCKED = "locked";
/** For how long from the client's words such a turn is no try. */
const LOCKED_MS = JUDGE_MS + WAIT_MS;
/** How soon it is taken up again. */
const LOCKED_AGAIN_MS = 5_000;

/** The messages stay taken and unanswered: no try, no word, no alarm. */
async function waitOut(d: DeskDeps, client: string, service: string) {
  await edit(d.records, client, service, (t) => t.lease?.owner !== d.id
    ? undefined : { ...t, lease: null, run: null,
      nextTry: d.now() + LOCKED_AGAIN_MS });
}

/** The agent said something that answers: the held line does not. */
const answered = (turns: DeskTurn[]) => turns.some((x) =>
  x.from === "agent" && !marketingIsHeldLine(x.text));

/** What may be taken now: the messages in order, and only where none
 * waits, those put aside whose clock is due. */
function ready(t: Talk, now: number) {
  const open = pending(t);
  const live = t.nextTry > now ? [] : open.filter((m) => !m.parked);
  return live.length > 0 ? live
    : open.filter((m) => m.parked && m.parked.due <= now);
}

/** Takes the waiting messages under a lease, or nothing. */
async function claim(d: DeskDeps, client: string, service: string) {
  const base = (await d.engine.turns(client, service)).length;
  let mine: Msg[] = [];
  await edit(d.records, client, service, (t) => {
    const now = d.now();
    mine = [];
    if (t.lease && t.lease.until > now) return;
    const open = ready(t, now);
    const held = open.filter((m) => m.state === "taken");
    // a start or an upload goes alone; words go together
    // newer words take a refused message along: one answer for both
    const more = held.some((m) => m.unanswered)
      ? open.filter((m) => m.state === "waiting" && m.kind === "reply")
      : [];
    // while the reply is not reviewed, one reply for one message
    const single = d.engine.oneByOne?.();
    const next = single ? open.slice(0, 1)
      : held.length > 0 ? [...held, ...more]
      : open[0]?.kind !== "reply"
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

/** The record holds the message: a client turn carries its id. A turn
 * from before ids counts only with its whole text and the same time. */
function recorded(key: string, m: Msg, after: DeskTurn[]) {
  const id = `${key}/${m.id}`;
  return after.some((x) => x.from === "client" && (x.ids
    ? x.ids.includes(id)
    : x.text === m.text && Date.parse(x.at ?? "") === m.at));
}

/** What the agent is told when it is given a message put aside. */
function retryNote(mine: Msg[], after: DeskTurn[]) {
  const since = after.filter((x) => x.from === "agent"
    && !marketingIsHeldLine(x.text)).map((x) => x.text).join(" | ");
  return `--- an earlier message, not yet answered ---\nAnswer this one `
    + `now: ${mine.map((m) => m.text || m.files?.map((f) => f.name)
      .join(", ")).join(" | ")}\nIt came before what has been answered `
    + `since: ${since || "nothing"}`;
}

/** What the agent still owes for these messages, then does it. */
async function perform(d: DeskDeps, client: string, service: string,
  mine: Msg[], step: (s: Step) => void, wanted: Wanted,
  turn: Turn): Promise<DeskSaid> {
  const first = mine[0]!;
  // what the record says the client has is not answered again
  const had = new Set(await d.engine.answered?.(client, service));
  if (mine.every((m) => had.has(`${talkKey(client, service)}/${m.id}`))) {
    return { ok: true };
  }
  const turns = await d.engine.turns(client, service);
  turn.before = turns.length;
  if (mine.some((m) => m.parked)) {
    turn.retry = retryNote(mine, turns.slice(first.base));
  }
  if (first.kind === "start") {
    return turns.length > 0 ? { ok: true }
      : d.engine.start(client, service, first.order ?? "", step,
        wanted);
  }
  const after = turns.slice(first.base);
  // these messages' own words and files, not any later client turn
  const key = talkKey(client, service);
  const missing = mine.filter((m) => !recorded(key, m, after));
  turn.saying = missing.map((m) => `${key}/${m.id}`);
  if (missing.length === 0) {
    const from = after.findIndex((x) => x.ids?.includes(
      `${key}/${first.id}`));
    if (!first.unanswered && answered(after.slice(from))) {
      return { ok: true };
    }
    return d.engine.resume(client, service, step, first.by ?? "", wanted,
      mine.map((m) => m.text).join(" "));
  }
  const text = missing.map((m) => m.text).filter(Boolean).join(" ");
  return first.kind === "upload"
    ? d.engine.upload(client, service, text, first.files ?? [], step,
      wanted)
    : d.engine.reply(client, service, text, step, first.by ?? "",
      wanted);
}

const settle = (t: Talk, ids: Set<string>): Talk => ({ ...t, fails: 0,
  since: undefined, nextTry: 0, lease: null, run: null,
  // the notice about a message still put aside stays
  cleared: pending(t).some((m) => m.parked && !ids.has(m.id))
    ? t.cleared : t.lines.length,
  said: t.said.map((m) =>
    m.state === "aside" ? { ...m, settled: true }
      : ids.has(m.id) ? { ...m, state: "done" as const, text: "" } : m) });

/** Each message is on the record and, where it was owed, answered by
 * this try or marked answered there. */
async function stands(d: DeskDeps, client: string, service: string,
  mine: Msg[], turn: Turn) {
  const had = new Set(await d.engine.answered?.(client, service));
  const turns = await d.engine.turns(client, service);
  const fresh = turns.slice(turn.before ?? 0)
    .some((x) => x.from === "agent" && !marketingIsHeldLine(x.text));
  return mine.every((m) => m.kind === "start"
    || had.has(`${talkKey(client, service)}/${m.id}`)
    || (recorded(talkKey(client, service), m, turns.slice(m.base))
      && (!m.unanswered || fresh)));
}

/** Writes how the turn went, unless another worker now holds it. A turn
 * that answered only some of `mine` leaves the rest unanswered. */
async function finish(d: DeskDeps, client: string, service: string,
  mine: Msg[], said: DeskSaid, turn: Turn = {}) {
  const made = (m: Msg) => !said.ok || !turn.answered || turn.answered
    .includes(`${talkKey(client, service)}/${m.id}`);
  if (said.ok && !await stands(d, client, service, mine.filter(made),
    turn)) {
    said = { ok: false, code: "unavailable",
      message: "the message is not on record and answered" };
  }
  const ids = new Set(mine.filter(made).map((m) => m.id));
  // the reply is on record for the client: only now is it marked sent
  if (said.ok) {
    await d.engine.stored?.(client, service, [...ids].map((id) =>
      `${talkKey(client, service)}/${id}`));
  }
  // did the refused turn leave the client a held line of its own?
  const after = said.ok ? []
    : (await d.engine.turns(client, service)).slice(mine[0]!.base);
  const heard = after.findIndex((x) => x.from === "client");
  const held = heard >= 0
    && after.slice(heard).some((x) => x.from === "agent");
  let tell = false;
  await edit(d.records, client, service, (t) => {
    tell = false;
    if (t.lease?.owner !== d.id) return;
    const now = d.now();
    if (said.ok) {
      const next = settle(t, ids);
      return { ...next, said: next.said.map((m) => mine.some((x) =>
        x.id === m.id) && !ids.has(m.id) ? { ...m, unanswered: true } : m) };
    }
    if (!AGAIN.has(said.code ?? "")) {
      return addLine(settle(t, ids), now, "refused", undefined,
        said.message);
    }
    const refused = said.code === "agent-refused";
    const failed = failedOnce(t.said, ids, refused, now);
    tell = failed.newly;
    const live = failed.said.some((m) => ids.has(m.id) && !m.parked);
    const fails = live ? t.fails + 1 : 0;
    // words that came while this try ran are answered at once
    const news = pending(t).some((m) => !ids.has(m.id)
      && m.state === "waiting");
    const out = { ...t, fails, lease: null, said: failed.said,
      nextTry: fails === 0 || (news && refused) ? 0
        : nextTryAt(fails, now, now) };
    // a client that has had the held line hears no second one
    return tell && !held ? addLine(out, now, "failed") : out;
  });
  if (tell) {
    await d.team(client, service, `${said.code}: ${said.message ?? ""}`);
  }
}

/** The messages of a failed turn: one more try each. Once one is out of
 * short tries the turn's messages, answered together, are put aside on
 * their own clock (`newly`: just now). */
function failedOnce(all: Msg[], ids: Set<string>, refused: boolean,
  now: number) {
  const mine = all.filter((m) => ids.has(m.id));
  const top = Math.max(0, ...mine.map((m) => m.tries ?? 0)) + 1;
  const since = Math.min(now, ...mine.flatMap((m) => m.parked?.since ?? []));
  const parked = top < PARK_AFTER ? undefined
    : { since, due: nextTryAt(top, since, now) };
  const said = all.map((m) => !ids.has(m.id) ? m : { ...m, tries: top,
    ...(refused || parked ? { unanswered: true } : {}),
    ...(parked ? { parked } : {}) });
  return { said, newly: parked !== undefined && !mine.some((m) => m.parked) };
}

/** New words arrived: the stopped turn's messages wait again, so the
 * next try takes them all. If it had answered already, it stands. */
async function requeue(d: DeskDeps, client: string, service: string,
  mine: Msg[]) {
  const after = (await d.engine.turns(client, service))
    .slice(mine[0]!.base);
  const heard = after.findIndex((x) => x.from === "client");
  if (mine.every((m) => recorded(talkKey(client, service), m, after))
    && answered(after.slice(heard))) {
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

/** What a try says of itself: the messages it made its reply for. */
type Turn = { messages?: string[]; answered?: string[];
  /** Turns the record held as this try began. */
  before?: number; retry?: string;
  saying?: string[] };

/** One try of the turn, which the desk may stop while it runs. */
function attempt(d: DeskDeps, client: string, service: string,
  mine: Msg[], held: Held, turn: Turn): Promise<DeskSaid> {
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
  // a retry answers the same message; a newer one is a new draft
  const messages = mine.map((m) => `${talkKey(client, service)}/${m.id}`);
  turn.messages = messages;
  const done = inTurn(Object.assign(turn, { signal: ctl.signal, beat,
    texts: mine.map((m) => m.text), message: messages.at(-1)! }), () =>
    noting(() => perform(d, client, service, mine, step, () => live,
      turn))).then(({ got, box }) => got.ok || !box.refused ? got
    : { ...got, code: LOCKED }).catch((e: unknown): DeskSaid => ({
    ok: false, code: (e as { lockWait?: boolean })?.lockWait ? LOCKED
      : "thrown", message: e instanceof Error ? e.message : String(e) }));
  return Promise.race([done, stopped]);
}

/** Runs turns while there are words waiting and none holds the talk. */
export async function runTalk(d: DeskDeps, client: string,
  service: string, held: Held): Promise<void> {
  for (;;) {
    const mine = await claim(d, client, service);
    if (mine.length === 0) return;
    const turn: Turn = {};
    const said = await attempt(d, client, service, mine, held, turn);
    held.stop = undefined;
    if (!said.ok) d.log?.(`chat turn ${said.code}: ${said.message}`);
    if (said.code === "news") {
      await requeue(d, client, service, mine);
      continue;
    }
    if (said.code === LOCKED && d.now() - mine[0]!.at < LOCKED_MS) {
      return waitOut(d, client, service);
    }
    await finish(d, client, service, mine, said.code === LOCKED
      ? { ...said, code: "unavailable" } : said, turn);
    if (!said.ok) return;
  }
}
