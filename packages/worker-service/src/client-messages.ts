// The client's own status messages, queued and never sent here: one
// plain sentence in English and in Arabic, kept in the service's
// outbox with a notice for the client's owner to read. A sender that
// exists (or stays a stub) reads the outbox; nothing leaves from here.
import {
  marketingKeyedId, marketingOwnerTermProblem, marketingStatedSums,
} from "@payroll/marketing/marketing";
import type { ServiceRecords } from "./records";
import type { ServicePorts } from "./types";
import { ownerOf } from "./silence";
import { fileMatter } from "./team-matter";

export type ClientMessage = {
  client: string; key: string; kind: string; at: string;
  en: string; ar: string; queued: true;
  /** Its in-app notice is put. */
  told?: boolean;
  /** A page the client signs in to open (a piece's preview). */
  link?: string;
};

const COLLECTION = "client-message";

/** The second reader of a mail that states a sum: whether a sum in it
 * is given as our price is a question of meaning (5ca). */
export type MarketingMailReader = (i: { client: string; mail: string;
  figures: string[]; job: string; role: string; service: string }) =>
  Promise<{ ok: boolean; reason: string }>;
let reader: MarketingMailReader | undefined;
export const marketingUseMailReader = (r: MarketingMailReader
  | undefined): void => { reader = r; };

// the service a mail is about, by how its key begins
const SERVICE: [RegExp, string][] = [[/^google-ads\//, "paid-search"],
  [/^ads/, "paid-social"], [/^search\//, "search-optimisation"],
  [/^logo\//, "logo-identity"],
  [/^(schedule|social|comment|pacing)\//, "organic-social"]];

/** The metered number, seat and service a mail's read runs under; the
 * number is the client's mail job, and without one nothing is read. */
function meterOf(m: { client: string; key: string }) {
  const name = m.client.toLowerCase().replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!name) {
    throw new Error(`the mail "${m.key}" has no job number: not sent`);
  }
  return { job: `INT-mail-${name}`, role: "account-manager",
    // a key that names no service runs under one that needs no order
    // file, which a mail does not have
    service: SERVICE.find(([re]) => re.test(m.key))?.[1]
      ?? "organic-social" };
}

async function refusedSum(m: { client: string; key: string },
  texts: string[]): Promise<string | undefined> {
  for (const mail of texts) {
    const figures = marketingStatedSums(mail);
    if (!reader || figures.length === 0) continue;
    const v = await reader({ client: m.client, mail, figures,
      ...meterOf(m) });
    if (!v.ok) return v.reason || "the reader gave no reason";
  }
  return undefined;
}

/** Creative text quoted in a mail sits inside curly quotes: it is the
 * client's own ad wording, not our line, so it is not checked here. */
const QUOTED = /“[^”]*”/g;
export const quoted = (s: string): string => `“${s.replace(/[“”]/g,
  '"')}”`;

/** Why a text is not plain: an id, a rule number, or jargon. Only our
 * own lines are checked: quoted creative text is left out. */
export function plainProblems(whole: string): string[] {
  const text = whole.replace(QUOTED, " ");
  const out: string[] = [];
  const bad: [RegExp, string][] = [
    [/\b[0-9a-f]{8}-[0-9a-f]{4}-/i, "an id"],
    [/\b(?:job|order|slot|run)[-:_ ]?\d{2,}/i, "an id"],
    [/\b[a-z]+(?:-[a-z0-9]+)+:\d+\b/i, "an id"],
    [/\bLEDGER\b|\brule\s+\d|\b4[a-z]{2}\b/, "a rule number"],
    [/\b(?:operator|triage|retry|lease|tick|artifact|api|json|http)\b/i,
      "jargon"],
  ];
  for (const [re, what] of bad) if (re.test(text)) out.push(what);
  return out;
}

// Where a message is read by the owner-terms gate: the scheduling and
// campaigns services post for the client, so their mail keeps 4gl aside.
// The social order's mail is the scheduling service's: its package
// includes scheduling (4ul).
const mailPlace = (m: { key: string }): string =>
  /^(schedule|social)\//.test(m.key) ? "mail:scheduling"
    : /^campaign/.test(m.key) ? "mail:campaigns" : "mail";

/** Why a message may not be sent, thrown; nothing is queued. */
export async function checkClientMessage(m: Omit<ClientMessage, "queued">):
  Promise<void> {
  const bad = [...plainProblems(m.en), ...plainProblems(m.ar)];
  if (bad.length > 0) {
    throw new Error(`client message not plain (${bad.join(", ")})`);
  }
  const terms = [m.en, m.ar]
    .map((t) => marketingOwnerTermProblem(t, mailPlace(m)))
    .filter((x) => x !== null);
  if (terms.length > 0) {
    throw new Error(`client message breaks an owner term: ${terms[0]}`);
  }
  const ours = await refusedSum(m, [m.en, m.ar]);
  if (ours !== undefined) {
    throw new Error(`client message breaks an owner term: 5ca ${ours}`);
  }
}

/** One wait, one reminder a day: true where the daily reminder of every
 * service (`<order>/nudge-n`) went to this order within 24 hours. */
async function remindedToday(e: Sending, m: Omit<ClientMessage, "queued">) {
  const parts = m.key.split("/");
  const got = await e.host.ports.store.list(m.client, "client-message",
    (x) => x.reason === "client-reminder"
      && parts.includes(x.id.split("/")[0]!)
      && Date.parse(m.at) - Date.parse(x.at) < 86_400_000);
  return got.ok && got.records.length > 0;
}

/** Queues a message once per key; false when it was queued already, or is
 * a reminder of an order already reminded today. */
export async function queueClientMessage(
  e: { host: { ports: ServicePorts }; records: ServiceRecords }, m: Omit<
    ClientMessage, "queued">): Promise<boolean> {
  const key = `${m.client}/${m.key}`;
  const had = await e.records.get<ClientMessage>(COLLECTION, key);
  if (had !== undefined) {
    // a death between the two lost the notice: put by the same key
    if (!had.told) await tell(e, key, had);
    return false;
  }
  if (m.kind === "reminder" && await remindedToday(e, m)) return false;
  await checkClientMessage(m);
  await e.records.put(COLLECTION, key, { ...m, queued: true });
  await tell(e, key, { ...m, queued: true });
  return true;
}

type Sending = { host: { ports: ServicePorts }; records: ServiceRecords };

/** Puts a message's in-app notice and marks it put; the same key makes a
 * second put the same notice. */
async function tell(e: Sending, key: string, m: ClientMessage) {
  const owner = await ownerOf(e.host.ports, m.client);
  if (owner === undefined) return;
  const id = marketingKeyedId("client-message", m.client, m.key);
  await e.host.ports.notify.put(m.client, { to: { kind: "user",
    userId: owner, role: "client-owner" }, kind: "to-read",
  refersTo: [id], idempotencyKey: marketingKeyedId("tell-message", id) });
  await e.records.put(COLLECTION, key, { ...m, told: true });
}

/** The notices a death lost: each message queued and not yet told. */
export async function tellMissed(e: Sending, client: string) {
  const all = await e.records.list<ClientMessage>(COLLECTION,
    `${client}/`);
  for (const { key, value: m } of all) {
    if (m.told) continue;
    // each by itself: one that fails gets a row and blocks no other
    await tell(e, key, m).catch((x) => fileMatter(e as never,
      `${client}/notice-lost/${m.key}`, { client, order: "-",
        kind: "notice-lost", at: m.at, reasons: [`the notice of a message `
          + `could not be put: ${String((x as Error)?.message ?? x)}`] }));
  }
}

/** Every message queued so far, for the sender and for tests. */
export async function queuedMessages(records: ServiceRecords,
  client?: string): Promise<ClientMessage[]> {
  const all = await records.list<ClientMessage>(COLLECTION);
  return all.map((x) => x.value).filter((m) =>
    client === undefined || m.client === client);
}

/** `2026-12-23` for a date `days` after an instant. */
export const dateAfter = (at: string, days: number): string =>
  new Date(Date.parse(at) + days * 86_400_000).toISOString()
    .slice(0, 10);
