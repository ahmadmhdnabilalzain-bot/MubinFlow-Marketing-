// The replies side of the ads order on this host (CAM-21, LEDGER 4un,
// 4sm): the client's approved facts and never-list read from the
// confirmed client brief, and the step that reads each started order's
// comments and messages, answers what the written limits allow, and
// tells the client of every message it held, within the hour. With no
// confirmed brief every reply is held: nothing is said for the client.
import {
  ADS_ORDER_STATE, queueClientMessage, runReplies,
  type AdsPlatform, type AdsPorts, type AdsRepliesPort, type AdsState,
  type ApprovedFact,
  type ReplyFacts,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { serviceHost } from "./service-host";
import type { RunnerStep } from "./runner-steps";

export type Step = RunnerStep;
const HELD = "ads-reply", SINCE = "ads-replies-since";
const MIN = 60_000;

/** Whether the client's pieces must be released by a person: unless the
 * profile says, outright, that the sector is not regulated. */
export async function regulated(h: ProdHost, client: string):
Promise<boolean> {
  const p = await h.ports.store.get(client, "profile", client);
  const r = p.ok ? (p.record as unknown as { regulated?: { value?:
    unknown } }).regulated : undefined;
  return r?.value !== false;
}

type Sections = Record<string, Record<string, unknown> | undefined>;
const text = (v: unknown): string | undefined => typeof v === "string"
  && v.trim() ? v.trim() : v && typeof v === "object"
    && typeof (v as { value?: unknown }).value === "string"
    ? ((v as { value: string }).value).trim() || undefined : undefined;

/** The client's confirmed brief body of an order, or undefined. */
async function briefOf(h: ProdHost, client: string, order: string):
Promise<Sections | undefined> {
  const jobs = await h.ports.store.list(client, "job",
    (j) => j.order === order);
  const job = jobs.ok ? jobs.records[0]?.record : undefined;
  if (!job) return undefined;
  const docs = await h.ports.store.list(client, "document", (d) =>
    d.jobNumber === job.number && d.envelope.artifact === "client-brief"
    && d.envelope.status === "signed-off");
  const doc = docs.ok ? docs.records[docs.records.length - 1]?.record
    : undefined;
  return doc?.body as Sections | undefined;
}

/** The facts the client's brief approves for a reply (the address and
 * the opening hours, in the client's own words) and the claims the
 * brief forbids; null when no confirmed brief exists. */
export function replyFactsOf(h: ProdHost) {
  return async (client: string, order: string): Promise<ReplyFacts | null> => {
    const b = await briefOf(h, client, order);
    if (!b) return null;
    const address = text(b["snapshot"]?.["address"]);
    const hours = text(b["offerAndSalesProcess"]?.["openingHours"]);
    const approved: ApprovedFact[] = [
      ...(address ? [{ topic: "address" as const, en: `Our address: `
        + address, ar: `عنواننا: ${address}` }] : []),
      ...(hours ? [{ topic: "hours" as const, en: `Our hours: ${hours}`,
        ar: `ساعات عملنا: ${hours}` }] : [])];
    const never = Object.values(b).flatMap((sec) => ["forbiddenClaims",
      "claimsRestrictions"].flatMap((k) => Array.isArray(sec?.[k])
      ? (sec![k] as unknown[]).filter((x): x is string =>
        typeof x === "string") : []));
    const site = text(b["snapshot"]?.["website"]);
    return { approved, never, regulated: await regulated(h, client),
      ...(site ? { officialChannel: site } : {}) };
  };
}

type Held = { state: string; digested?: string; from: { text: string;
  platform: string } };

/** One digest of every message held and not yet reported. */
async function digest(h: ProdHost, client: string, order: string,
  at: string): Promise<number> {
  const rec = pgRecords(h.db, h.time.iso);
  const mine = (await rec.list<Held>(HELD)).filter((x) =>
    x.key.startsWith(`${client}/${order}/`) && x.value.state === "held"
    && !x.value.digested);
  if (mine.length === 0) return 0;
  const n = mine.length;
  await queueClientMessage({ host: serviceHost(h), records: rec }, {
    client, key: `ads/${order}/held/${at.slice(0, 16)}`, kind: "stage", at,
    en: `${n === 1 ? "A message on your ads needs"
      : `${n} messages on your ads need`} your own answer. We did not `
      + `reply to ${n === 1 ? "it" : "them"}. Please read ${n === 1
        ? "it" : "them"} and answer in your own words.`,
    ar: `${n === 1 ? "هناك رسالة على إعلاناتكم تحتاج"
      : `هناك ${n} رسائل على إعلاناتكم تحتاج`} إلى ردكم الشخصي. لم نرد `
      + "عليها. يرجى قراءتها والرد بكلماتكم." });
  for (const x of mine) await rec.put(HELD, x.key,
    { ...x.value, digested: at });
  return n;
}

/** The replies door with no confirmed brief behind it: every message
 * is held and nothing is sent in the client's name. */
export function briefGated(port: AdsRepliesPort,
  facts: ReturnType<typeof replyFactsOf>): AdsRepliesPort {
  return { ...port,
    draft: async (c, o, m) => await facts(c, o) ? port.draft(c, o, m)
      : { text: "", hold: "no-brief" },
    send: async (c, o, to, t) => await facts(c, o)
      ? port.send(c, o, to, t) : { ok: false, why: "refused" } };
}

/** The step: every started order's inbox, each fifteen minutes. */
export function repliesStep(h: ProdHost, ports: AdsPorts): RunnerStep {
  return { id: "ads-replies", everyMs: 15 * MIN, run: async () => {
    const rec = pgRecords(h.db, h.time.iso), out: unknown[] = [];
    const all = await h.ports.store.operatorViewClientIds();
    for (const client of all.ok ? all.clients : []) {
      for (const order of await ports.order.orders(client)) {
        const key = `${client}/${order}`, at = h.time.iso();
        const s = await rec.get<AdsState>(ADS_ORDER_STATE, key);
        if (!s || s.step !== "running") continue;
        const on = Object.keys(s.launched) as AdsPlatform[];
        const since = await rec.get<string>(SINCE, key)
          ?? Object.values(s.launched)[0]?.at ?? at;
        // an inbox that could not be read keeps the window open: the
        // next pass reads it again (a reply already made is skipped)
        let unread = false;
        const replies: AdsRepliesPort = { ...ports.replies,
          inbox: async (...a) => ports.replies.inbox(...a).catch((e) => {
            unread = true;
            throw e;
          }) };
        const r = await runReplies(replies, rec, client, order, on, since);
        if (!unread) await rec.put(SINCE, key, at);
        out.push({ order, ...r, told: await digest(h, client, order, at) });
      }
    }
    return out;
  } };
}
