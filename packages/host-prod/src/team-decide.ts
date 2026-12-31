// Nothing waits for a person who is not there (LEDGER 4er): each open
// matter on the team's queue is read by a senior seat, which decides and
// acts. The account manager first, the managing director when that does
// not settle it, the owner only for money or a legal matter. The team's
// page shows what was done; a matter a person has taken is left to them. Where
// the seat whose matter it is did not decide it, that seat confirms the
// decision before the talk ends (team-talk.ts).
import { actConfirmed, holdAct, waitingMessage, withdrawMessage }
  from "./team-tell";
import type { MarketingStore } from "@payroll/marketing/marketing";
import {
  CLOSES_ITSELF, plainProblems, queueClientMessage, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { TEAM_QUEUE, TEAM_WORK, type QueueSource, type Work }
  from "./team-queue";
import { openTeamTalk, runTeamTalks } from "./team-talk";
import { MARKETING_TALK_ASKS } from "@payroll/contract";
import {
  marketingHolding, marketingPointsAsk, marketingPointsHoles,
} from "@payroll/contract/holding";
import { aloneOf } from "../../../tools/lib/strict-answer.mjs";

/** One senior seat's model call. */
export type Seat = (a: { seat: string; system: string; task: string;
  actions: string[] }) => Promise<{ text: string }>;

export type DecideDeps = { records: ServiceRecords; at: string;
  /** null: no seat may be asked now, so nothing is decided. */
  seat: (client: string, order?: string) => Promise<Seat | null>;
  retry: (client: string, job: string) => boolean;
  host: Parameters<typeof queueClientMessage>[0]["host"];
  /** The client's talks between agents (delivery waits for them). */
  store: MarketingStore;
  owner: (client: string, about: string[]) => Promise<void> };

const SEATS = ["account-manager", "managing-director"] as const;
const NAMES = { "account-manager": "Account manager",
  "managing-director": "Managing director" } as const;
type Act = "retry" | "tell-client" | "hold" | "owner";
/** `words`: what the seat says to the one whose matter it is. */
export type Choice = { act: Act; words: string; en?: string; ar?: string;
  about?: "money" | "legal" };
type Done = Work & { retried?: boolean };

const system = (acts: string[]) => "A matter is waiting on the agency's "
  + "queue and no person will look at it: you decide and it is done. "
  + `Choose one act of: ${acts.join(", ")}, unsettled. "retry" tries the `
  + 'launch again. "tell-client" sends the client the plain message you '
  + 'write in "en" and "ar": the truth, what happens next, never a '
  + 'promise of money, no ids. "hold" leaves it, when the cause clears by '
  + 'itself. "owner" only for money or a legal matter, with "about": '
  + '"money" or "legal". "unsettled" passes it up. In "words" say, in your '
  + 'own words, what you decided and why. Answer with JSON only: '
  + '{"act":"","words":"","en":"","ar":"","about":""}';

/** The seat's answer as a choice; null when it settles nothing. */
export function choiceOf(text: string, acts: string[]): Choice | null {
  const c = (aloneOf(text) ?? {}) as Partial<Choice>;
  if (typeof c.words !== "string" || !c.words.trim()
    || !acts.includes(c.act ?? "")) return null;
  if (c.act === "owner") {
    return c.about === "money" || c.about === "legal" ? c as Choice : null;
  }
  if (c.act !== "tell-client") return c as Choice;
  const plain = c.en && c.ar
    && plainProblems(c.en).length + plainProblems(c.ar).length === 0;
  return plain ? c as Choice : null;
}

/** The first seat that decides. Where the decision is told to another
 * agent it carries the points of an answer: sent back until it does, and
 * `left` says who never did. */
async function decide(ask: Seat, m: QueueSource, acts: string[],
  left: string[]) {
  const task = JSON.stringify({ client: m.client, order: m.order,
    kind: m.kind, since: m.at, recorded: m.reasons ?? [] });
  for (const seat of SEATS) {
    const tied = m.seat !== undefined && m.seat !== seat;
    let why: string[] = [];
    for (let n = 0; n < MARKETING_TALK_ASKS; n += 1) {
      const call = () => ask({ seat, system: system(acts), task,
        actions: ["client-comms"] });
      const { text } = await (tied ? marketingHolding(
        marketingPointsAsk("answering", why), call) : call());
      const choice = choiceOf(text, acts);
      if (!choice) break;
      why = tied ? marketingPointsHoles("answering", choice) : [];
      if (!why.length) return { seat, choice };
    }
    if (why.length) left.push(`${seat} left out: ${why.join(" ")}`);
  }
  return null;
}

/** The act itself. Each is safe to ask twice: a queued message keeps
 * its key, a launch no longer held is left alone, one mail an id. */
export async function actNow(d: DecideDeps, key: string, m: QueueSource,
  c: Choice): Promise<string> {
  if (c.act === "retry") {
    return d.retry(m.client, m.order!) ? "the launch is tried again"
      : "no launch is held: nothing to try again";
  }
  if (c.act === "tell-client") {
    await queueClientMessage({ host: d.host, records: d.records }, {
      client: m.client, key: `team/${key}/${m.at}`, kind: "delay",
      at: d.at, en: c.en!, ar: c.ar! });
    return "the client is told";
  }
  if (c.act === "owner") {
    await d.owner(m.client, ["team-queue", "for-the-owner", m.kind]);
    return `raised to the owner (${c.about})`;
  }
  return "left to clear by itself";
}

const WAITS = {
  retry: "the launch is tried again once this is confirmed",
  "tell-client": "the client is told once this is confirmed",
  owner: "the owner is told once this is confirmed" };

/** `tied` is the seat whose decision a talk must confirm, or null where
 * the matter has no talk. Nothing is done before that confirmation. */
export async function carryOut(d: DecideDeps, key: string, m: QueueSource,
  c: Choice, tied: string | null): Promise<string> {
  if (tied === null) return actNow(d, key, m, c);
  if (c.act === "hold") {
    await withdrawMessage(d, key, m);
    return "left to clear by itself";
  }
  await holdAct(d, key, m, tied, c);
  return WAITS[c.act];
}

async function one(d: DecideDeps, key: string, m: QueueSource) {
  const had = await d.records.get<Done>(TEAM_WORK, key);
  if (had?.of === m.at) return null;
  const ask = await d.seat(m.client, m.order);
  if (!ask) return null;
  const canRetry = m.kind === "launch-stuck" && !had?.retried
    && m.order !== undefined;
  const acts = [...canRetry ? ["retry"] : [], "tell-client", "hold",
    "owner"];
  // a lost run that had decided to tell the client is not asked again
  const left: string[] = [];
  const got = await waitingMessage(d, key, m)
    ?? await decide(ask, m, acts, left);
  if (!got) return unsettled(d, key, m, had, left);
  const { choice } = got;
  const seat = got.seat as typeof SEATS[number];
  const tied = m.seat && m.seat !== seat ? seat : null;
  const did = await carryOut(d, key, m, choice, tied);
  const by = { id: seat, name: NAMES[seat], at: d.at };
  const kept: Done = { of: m.at, takenBy: by,
    retried: had?.retried === true || choice.act === "retry",
    log: [...had?.log ?? [], { at: d.at, by: seat, name: NAMES[seat],
      act: "taken", note: `${did}: ${choice.words}` }] };
  // a waiting message is never without its talk
  await openTeamTalk(d, key, m, seat, did, choice.words,
    (choice as { points?: unknown }).points);
  await d.records.put(TEAM_WORK, key, kept);
  return { key, seat, act: choice.act };
}

/** Neither seat settled it: nothing is filed in a seat's name, so the
 * matter stays open on the team's page. Where a seat raised it, its talk
 * stays open with the managing director and the team is told. */
async function unsettled(d: DecideDeps, key: string, m: QueueSource,
  had: Done | undefined, left: string[]) {
  await d.records.put(TEAM_WORK, key, { of: m.at, log: had?.log ?? [],
    retried: had?.retried === true });
  await openTeamTalk(d, key, m, "managing-director",
    ["neither seat settled it", ...left].join(". "));
  return null;
}

/** Every open matter not yet decided. One matter's fault is logged and
 * asked again at the next turn; the others are still decided. */
export async function decideMatters(d: DecideDeps) {
  const out: { key: string; seat: string; act: Act }[] = [];
  const queue = await d.records.list<QueueSource>(TEAM_QUEUE);
  for (const { key, value: m } of queue) {
    // what no one closes by words, no seat is asked about
    if ((m.status ?? "open") !== "open" || CLOSES_ITSELF.has(m.kind)) {
      continue;
    }
    try {
      const done = await one(d, key, m);
      if (done) out.push(done);
    } catch (x) {
      console.error(`matter not decided: ${key}: ${String(x)}`);
    }
  }
  await runTeamTalks(d, queue);
  await actConfirmed(d);
  return out;
}
