// Nothing waits for a person who is not there (LEDGER 4er): each open
// matter on the team's queue is read by a senior seat, which decides and
// acts. The account manager first, the managing director when that does
// not settle it, the owner only for money or a legal matter. The team's
// page shows what was done; a matter a person has taken is left to them.
import {
  plainProblems, queueClientMessage, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { Seat } from "./read-back-website";
import type { Fix } from "./team-fixes";
import { TEAM_QUEUE, TEAM_WORK, type QueueSource, type Work }
  from "./team-queue";

export type DecideDeps = { records: ServiceRecords; at: string;
  /** null: no seat may be asked now, so nothing is decided. */
  seat: (client: string) => Promise<Seat | null>;
  fixes: Record<string, Fix>;
  host: Parameters<typeof queueClientMessage>[0]["host"];
  owner: (client: string, about: string[]) => Promise<void> };

const SEATS = ["account-manager", "managing-director"] as const;
const NAMES = { "account-manager": "Account manager",
  "managing-director": "Managing director" } as const;
/** An act that does not mend the matter is weighed again after an
 * hour; after three of them it is no longer offered. */
export const MOST_TRIES = 3;
const AGAIN_MS = 3_600_000;
type Act = string;
type Choice = { act: Act; why: string; en?: string; ar?: string;
  about?: "money" | "legal" };
type Done = Work &
  { tries?: number; again?: string };

const system = (acts: string[], fix?: Fix) => "A matter is waiting on "
  + "the agency's "
  + "queue and no person will look at it: you decide and it is done. "
  + `Choose one act of: ${acts.join(", ")}, unsettled. `
  + (fix ? `"${fix.act}" ${fix.says}. ` : "")
  + '"tell-client" sends the client the plain message you '
  + 'write in "en" and "ar": the truth, what happens next, never a '
  + 'promise of money, no ids. "hold" leaves it, when the cause clears by '
  + 'itself. "owner" only for money or a legal matter, with "about": '
  + '"money" or "legal". "unsettled" passes it up. Answer with JSON only: '
  + '{"act":"","why":"","en":"","ar":"","about":""}';

/** The seat's answer as a choice; null when it settles nothing. */
function choiceOf(text: string, acts: string[]): Choice | null {
  const found = /\{[\s\S]*\}/.exec(text)?.[0];
  let c: Partial<Choice>;
  try {
    c = JSON.parse(found ?? "null") ?? {};
  } catch (x) {
    console.warn(`a seat's answer could not be read: ${String(x)}`);
    return null;
  }
  if (!c.why || !acts.includes(c.act ?? "")) return null;
  if (c.act === "owner") {
    return c.about === "money" || c.about === "legal" ? c as Choice : null;
  }
  if (c.act !== "tell-client") return c as Choice;
  const plain = c.en && c.ar
    && plainProblems(c.en).length + plainProblems(c.ar).length === 0;
  return plain ? c as Choice : null;
}

async function decide(ask: Seat, m: QueueSource, acts: string[],
  fix?: Fix) {
  const task = JSON.stringify({ client: m.client, order: m.order,
    kind: m.kind, since: m.at, recorded: m.reasons ?? [] });
  for (const seat of SEATS) {
    const { text } = await ask({ seat, system: system(acts, fix), task,
      actions: ["client-comms"] });
    const choice = choiceOf(text, acts);
    if (choice) return { seat, choice };
  }
  return null;
}

async function carryOut(d: DecideDeps, key: string, m: QueueSource,
  c: Choice, fix?: Fix): Promise<string> {
  if (fix && c.act === fix.act) {
    try {
      return await fix.run(m, key);
    } catch (x) {
      console.error(`act failed: ${fix.act} on ${key}: ${String(x)}`);
      return `${fix.act} failed: ${String(x).slice(0, 200)}`;
    }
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

async function settle(d: DecideDeps, m: QueueSource, fix?: Fix) {
  // a price is the owner's: no seat is asked
  if (m.kind === "price-not-set") {
    return { seat: "managing-director" as const, choice: { act: "owner",
      about: "money", why: "a price is the owner's" } as Choice };
  }
  const ask = await d.seat(m.client);
  if (!ask) return null;
  const acts = [...fix ? [fix.act] : [], "tell-client", "hold", "owner"];
  // neither seat settling it: it is held and said so, never dropped
  return await decide(ask, m, acts, fix) ?? {
    seat: "managing-director" as const,
    choice: { act: "hold", why: "neither seat settled it" } as Choice };
}

async function one(d: DecideDeps, key: string, m: QueueSource) {
  const had = await d.records.get<Done>(TEAM_WORK, key);
  const due = had?.again !== undefined && had.again <= d.at;
  if (had?.of === m.at && !due) return null;
  // a matter a person holds stays theirs
  if (had?.of === m.at && had.takenBy
    && !(had.takenBy.id in NAMES)) return null;
  const tries = had?.tries ?? 0;
  const fix = tries < MOST_TRIES ? d.fixes[m.kind] : undefined;
  const got = await settle(d, m, fix);
  if (!got) return null;
  const { seat, choice } = got;
  const tried = fix !== undefined && choice.act === fix.act;
  const did = await carryOut(d, key, m, choice, fix);
  const by = { id: seat, name: NAMES[seat], at: d.at };
  const kept: Done = { of: m.at, takenBy: by,
    tries: tries + (tried ? 1 : 0),
    ...(tried ? { again: new Date(Date.parse(d.at) + AGAIN_MS)
      .toISOString() } : {}),
    log: [...had?.log ?? [], { at: d.at, by: seat, name: NAMES[seat],
      act: "taken", note: `${did}: ${choice.why}`.slice(0, 500) }] };
  await d.records.put(TEAM_WORK, key, kept);
  return { key, seat, act: choice.act };
}

/** Every open matter not yet decided. One matter's fault is logged and
 * asked again at the next turn; the others are still decided. */
export async function decideMatters(d: DecideDeps) {
  const out: { key: string; seat: string; act: Act }[] = [];
  for (const { key, value: m } of
    await d.records.list<QueueSource>(TEAM_QUEUE)) {
    if ((m.status ?? "open") !== "open") continue;
    try {
      const done = await one(d, key, m);
      if (done) out.push(done);
    } catch (x) {
      console.error(`matter not decided: ${key}: ${String(x)}`);
    }
  }
  return out;
}
