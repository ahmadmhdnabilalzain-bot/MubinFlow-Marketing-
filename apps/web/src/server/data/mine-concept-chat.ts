// The concept chat on the client's concepts page (LEDGER 4rq): the
// client who hesitates, or wants more, talks to the account manager,
// who asks what is missing and, after the client's yes, files one
// adjustment of one concept (no third set). Only the client's owner
// says anything; the owner or a member reads. After the pick is locked
// (4rn, 4rk) only the picked concept can be adjusted: the agent is
// shown that one alone. The adjustment reaches the order file through
// the flow's own `amend` (tools/lib/concept-adjust-bridge.mjs).
import type { HostKit } from "../kit";
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { secondsLeft } from "../../lib/concept-rules";
import { jobsOf } from "./mine-api";
import { no, seatFor, yes, type Result } from "./common";

type Say = typeof import("../concept-say");
const sayer = () => loadServer<Say>("concept-say.ts");
type Body = Parameters<Say["conceptSay"]>[5];
type Doc = { jobNumber?: string; envelope: { artifact: string;
  version: number }; body: Body & Record<string, unknown> };

export type ConceptChatView = { turns: { from: string; text: string }[];
  pending: { concept: string; change: string } | null };

/** The newest concept document of a job: what the client was shown. */
export async function conceptsBody(k: { ports: { store: {
  list: (c: string, n: "document",
    f: (d: Doc) => boolean) => Promise<{ ok: boolean;
    records?: { record: Doc }[] }> } } }, client: string, job: string) {
  const l = await k.ports.store.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.artifact === "website-concept");
  const docs = l.ok ? (l.records ?? []).map((r) => r.record) : [];
  return docs.sort((a, b) => b.envelope.version
    - a.envelope.version)[0]?.body ?? null;
}

/** The concepts the agent may adjust: all before the lock; once the
 * pick is locked, the picked one alone. */
export function limitedTo(body: Body, picked: string | null): Body {
  if (picked === null) return body;
  const only = <T extends { id: string }>(x: T[] | undefined) =>
    (x ?? []).filter((c) => c.id === picked);
  return { ...body, landingConcepts: only(body.landingConcepts),
    earlierSets: (body.earlierSets ?? []).map(only) };
}

export async function lockedPick(k: HostKit, client: string,
  job: string) {
  const g = await k.ports.store.get(client, "concept-pick", job);
  const now = await k.ports.clock.now();
  if (!g.ok || !now.ok) return null;
  return secondsLeft(g.record.firstAt, now.instant) === 0
    ? g.record.pick : null;
}

/** The chat so far, for the page: null turns when none was begun. */
export async function conceptChatOf(seat: Seat, client: string,
  order: string): Promise<Result<ConceptChatView>> {
  const k = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!k.ok) return k;
  const job = await orderOfJobId(seat, client, order);
  if (!job) return no("not-found", "there is no such order");
  const g = await k.value.ports.store.get(client, "concept-chat", job);
  return yes(g.ok ? { turns: g.record.turns.map((t) => ({ from: t.from,
    text: t.text })), pending: g.record.pending
    ? { concept: g.record.pending.concept,
      change: g.record.pending.change } : null }
    : { turns: [], pending: null });
}

async function orderOfJobId(seat: Seat, client: string, order: string) {
  const j = await jobsOf(seat, client);
  return j.ok ? j.value.find((x) => x.order === order)?.number ?? null
    : null;
}

/** The client's owner says something to the account manager. */
export async function sayConcepts(seat: Seat, client: string,
  order: string, words: string):
  Promise<Result<{ say: string; adjustment?: number }>> {
  const k = await seatFor(seat, client, ["client-owner"]);
  if (!k.ok) return k;
<<<<<<< HEAD
  if (tooLong(words, "chat")) {
    return no("too-long", "shorten the words and send them again");
  }
||||||| merged common ancestors
  if (tooLong(words)) {
    return no("too-long", "shorten the words and send them again");
  }
=======
>>>>>>> origin/claude/w-fourth-join
  const job = await orderOfJobId(seat, client, order);
  if (!job) return no("not-found", "there is no such order");
  const paid = await k.value.ports.store.get(client, "signup-order", order);
  if (!paid.ok || paid.record.state !== "paid") {
    return no("unpaid", "concepts start once the order is paid");
  }
  const body = await conceptsBody(k.value as never, client, job);
  if (!body) return no("no-concepts", "no concepts are ready yet");
  const locked = await lockedPick(k.value, client, job);
  try {
    const r = await (await sayer()).conceptSay(k.value, seat, client, job,
      words, limitedTo(body, locked), locked ?? undefined);
    return r.ok ? yes({ say: r.say, ...(r.adjustment
      ? { adjustment: r.adjustment } : {}) })
      : no(r.code, r.message);
  } catch {
    return no("unavailable", "the chat is not available just now");
  }
}
