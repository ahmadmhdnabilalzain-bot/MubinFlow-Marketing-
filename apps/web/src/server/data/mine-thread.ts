// The client's message centre on the host: one thread read from the
// records the flow keeps, the replies the client may make, and the
// delivered zip. The seat's own client only; the Identity port decides.
import { jobHeld } from "../made-work";
import { marketingBriefHash, marketingBriefShown, marketingOwedOnce,
  marketingPayNeedName, marketingPayNeeds }
  from "@payroll/marketing/marketing";
import { createHash } from "node:crypto";
import { marketingChatKey, type MarketingClientMessage }
  from "@payroll/contract";
import {
  marketingAdjustmentRefusal, marketingIntakeSet, marketingIsConfirmWord,
  marketingKeyedId,
} from "@payroll/marketing/marketing";
import { sayNow } from "../chat-desk-post";
import {
  askedOfOrders, askOfOrder, elsewhereToAsk, openingService,
  replyToOrder,
} from "./order-chat";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";
import { buildThread, unreadOf, withAsides, type ThreadEntry, type ThreadInput }
  from "../../lib/thread";
import {
  logoDelivery, socialDeliveries, serviceMessages,
  socialDelivery,
}
  from "../social-view";
import { releaseFacts, releaseTool } from "../release-load";
import { orderOfJob } from "./mine-concepts";
import { readZip } from "@payroll/marketing-worker-service/zip-store";
import { releaseGate } from "../build-gate";
import { no, seatFor, yes, type Result } from "./common";

const OWN = ["client-owner", "client-member"] as const;
type To = { kind: "user"; userId: string;
  role: "client-owner" | "client-member" };
type Mark = { to: To; id: string };
export type ReplyTarget = { chat: "intake"; job: null }
  | { chat: "adjust"; job: string }
  /** A paid order with no other chat open: the job is the order. */
  | { chat: "order"; job: string;
    // every open order
    jobs: string[] };
export type Thread = { entries: ThreadEntry[]; unread: number;
  reply: ReplyTarget | null; intake: { status: string; ready: boolean;
    notice: string | null; list: string | null;
    /** The whole brief, shown for the client's one yes. */
    brief: { text: string; hash: string } | null;
    owed: boolean;
    /** What is still open before payment, with our question on it. */
    need: { line: string; name: string }[] } | null };

/** The person's own inbox address, and the owner's, where the live
 * check puts its notices (the same person for an owner). */
async function addresses(k: HostKit, seat: Seat, client: string):
Promise<{ own: To; all: To[] }> {
  const own: To = { kind: "user", userId: seat.signer.userId,
    role: seat.signer.role === "client-member" ? "client-member"
      : "client-owner" };
  const sw = await k.ports.store.get(client, "switch", client);
  const owner: To | null = sw.ok ? { kind: "user",
    userId: sw.record.changedBy.userId, role: "client-owner" } : null;
  return { own, all: owner && owner.userId !== own.userId
    ? [own, owner] : [own] };
}

/** One inbox item for each message, made once (the key repeats), so a
 * message is unread until the client opens the thread. */
export type Said = Pick<MarketingClientMessage, "id" | "jobNumber" | "reason"
  | "text" | "delivery" | "at" | "direction"> & { link?: string };

async function messagesOf(k: HostKit, client: string, to: To,
  all: Said[]) {
  const out: ThreadInput["messages"] = [], marks: Mark[] = [];
  for (const m of all.filter((x) => !x.id.endsWith("/sent"))) {
    let read = m.direction === "in";
    if (!read) {
      const low = m.id.toLowerCase();
      const it = await k.ports.notify.put(client, { to, kind: "to-read",
        refersTo: ["client-message", low],
        idempotencyKey: marketingKeyedId("thread", to.userId, low) });
      // an inbox that cannot be written cannot be cleared: not unread
      read = !it.ok || it.item.read;
      if (it.ok && !read) marks.push({ to, id: it.item.id });
    }
    out.push({ id: m.id, job: m.jobNumber, reason: m.reason,
      text: m.text, delivery: m.delivery, at: m.at,
      direction: m.direction, read,
      ...(m.link ? { link: m.link } : {}) });
  }
  return { out, marks };
}

async function noticesOf(k: HostKit, client: string, tos: To[],
  jobs: string[]) {
  const out: ThreadInput["notices"] = [], marks: Mark[] = [];
  for (const to of tos) {
    const l = await k.ports.notify.list(client, to);
    for (const it of l.ok ? l.items : []) {
      const [what, lower, , service] = it.refersTo;
      if (it.kind === "to-read" && what === "month-ends" && lower) {
        out.push({ id: it.id, kind: "month-ends", end: lower, at: it.at,
          read: it.read, ...(service ? { service } : {}) });
        if (!it.read) marks.push({ to, id: it.id });
        continue;
      }
      if (it.kind !== "to-read" || !lower
        || (what !== "site-live" && what !== "site-waiting")) continue;
      const job = jobs.find((j) => j.toLowerCase() === lower);
      if (!job) continue;
      const h = await k.ports.store.get(client, "job-hosting", job);
      out.push({ id: it.id, kind: what === "site-live" ? "live"
        : "waiting", job, at: it.at, read: it.read,
      domain: h.ok && h.record.domain ? h.record.domain : "your site" });
      if (!it.read) marks.push({ to, id: it.id });
    }
  }
  return { out, marks };
}

/** Whether the job's adjustment chat takes a reply now: a refused
 * third round still gets its plain answer, so it counts as open. */
async function adjustOpen(k: HostKit, client: string, job: string) {
  const why = await marketingAdjustmentRefusal(k.ports.store, client, job);
  return !why || why.code === "rounds-used";
}

async function gather(k: HostKit, seat: Seat, client: string,
  service = "website") {
  const s = k.ports.store, a = await addresses(k, seat, client);
  const [chat, jobs, msgs, dels] = await Promise.all([
    s.get(client, "intake-chat", marketingChatKey(client, service)),
    s.list(client, "job", (j) => j.kind === "website"),
    s.list(client, "client-message"), s.list(client, "job-delivery")]);
  // an unreadable chat is not an empty thread: the page says it failed
  if (!chat.ok && chat.code !== "not-found") {
    throw new Error(`the chat could not be read: ${chat.message}`);
  }
  const numbers = jobs.ok ? jobs.records.map((j) => j.record.number) : [];
  const adjust: ThreadInput["adjust"] = [];
  // the adjustment chat belongs to the website's jobs (LEDGER 4lo)
  for (const job of service === "website" ? numbers : []) {
    const a = await s.get(client, "adjust-chat", job);
    if (a.ok) adjust.push({ job, turns: a.record.turns,
      open: await adjustOpen(k, client, job) });
  }
  const svc = (await serviceMessages(client, k.records)).map((x): Said => ({
    id: `svc/${x.key}`, reason: x.key.endsWith("/delivery") ? "delivery"
      : x.kind, text: { en: x.en, ar: x.ar }, at: x.at,
    direction: "out", ...(x.link ? { link: x.link } : {}),
    ...(x.key.endsWith("/delivery") ? { delivery: `${x.key.split("/")[1]
      }/v1` } : {}) }));
  const m = await messagesOf(k, client, a.own, [...(msgs.ok
    // our own forwarded copy is not the client's
    ? msgs.records.map((x) => x.record)
      .filter((x) => x.reason !== "support-forward") : []), ...svc,
  ...await askedOfOrders(k, client)]);
  const n = await noticesOf(k, client, a.all, numbers);
  const input: ThreadInput = { intake: chat.ok ? { status:
    chat.record.status, turns: chat.record.turns,
    uploads: chat.record.uploads } : null, adjust,
  messages: m.out, notices: n.out, deliveries: [...(dels.ok
    ? dels.records.map((d) => ({ ...d.record, job: d.record.jobNumber,
      of: "website" as const }))
    : []), ...(await socialDeliveries(client)).map((d) => ({
    job: d.order, version: 1, name: d.name, bytes: d.bytes,
    sha256: d.sha256, of: "files" as const }))] };
  return { input, chat: chat.ok ? chat.record : null, numbers,
    marks: [...m.marks, ...n.marks] };
}

/** Nothing is listed once the chat is the client's confirmed one. */
const stillNeeded = (s: Parameters<typeof marketingPayNeeds>[0]) =>
  s.status !== "open" ? [] : marketingPayNeeds(s).map((line) =>
    ({ line, name: marketingPayNeedName(s, line) }));

const shownBrief = (s: Parameters<typeof marketingBriefShown>[0],
  owed: boolean) => s.status === "open" && s.ready || owed
    ? { text: marketingBriefShown(s), hash: marketingBriefHash(s) } : null;

/** The client's thread, newest last, with where a reply may go. */
export async function threadOf(seat: Seat, client: string,
  service = "website", asidesOf: (talk: string) => Promise<{
    base: number; text: string }[]> = async () => []):
  Promise<Result<Thread>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const g = await gather(s.value, seat, client, service);
  const intake = g.input.intake;
  const entries = buildThread({ ...g.input,
    intake: intake && { ...intake,
      turns: withAsides(intake.turns, await asidesOf(service)) },
    adjust: await Promise.all(g.input.adjust.map(async (a) => ({ ...a,
      turns: withAsides(a.turns, await asidesOf(`adjust:${a.job}`)) }))) });
  const job = [...g.input.adjust].reverse().find((a) => a.open)?.job;
  const paid = g.chat ? await s.value.ports.store.get(client, "signup-order",
    g.chat.order) : null;
  const unpaid = g.chat !== null
    && !(paid?.ok && paid.record.state === "paid");
  // an approved chat not yet paid still takes their words: it reopens
  const intakeReply: ReplyTarget = { chat: "intake", job: null };
  // a brief not yet paid takes the words before any older order's chat
  const reply: ReplyTarget | null = g.chat?.status === "open" || unpaid
    ? intakeReply : job ? { chat: "adjust", job }
      : await replyToOrder(s.value, seat, client, service);
  // approved, not paid, and no verdict over all: one press is owed
  const owed = g.chat !== null && unpaid && marketingOwedOnce(g.chat);
  return yes({ entries, unread: unreadOf(entries), reply,
    intake: g.chat ? { status: g.chat.status, ready: g.chat.ready,
      notice: g.chat.notice ?? null,
      list: g.chat.deliverables?.sha256 ?? null,
      brief: shownBrief(g.chat, owed), owed,
      need: stillNeeded(g.chat) } : null });
}

export async function openingChat(seat: Seat, client: string):
Promise<string> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return "website";
  const t = await threadOf(seat, client);
  return openingService(s.value, seat, client,
    t.ok && t.value.reply !== null);
}

/** Another order to write about. */
export async function elsewhereChat(seat: Seat, client: string,
  not: string) {
  const s = await seatFor(seat, client, OWN);
  return s.ok ? elsewhereToAsk(s.value, seat, client, not) : null;
}

/** The client has opened the thread: its notices and messages are read. */
export async function markThreadRead(seat: Seat, client: string):
Promise<Result<{ marked: number }>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const g = await gather(s.value, seat, client);
  for (const m of g.marks) await s.value.ports.notify.markRead(client,
    m.to, m.id);
  return yes({ marked: g.marks.length });
}

const NOT_HERE = "that chat is not open to a reply now";

/** The client answers in a chat where an answer is allowed. */
export async function threadSay(seat: Seat, client: string,
  to: { chat: ReplyTarget["chat"]; job?: string | undefined },
  text: string, service = "website"): Promise<Result<true>> {
  const t = await threadOf(seat, client, service);
  if (!t.ok) return t;
  const r = t.value.reply;
  // words from the brief's box, or typed while the brief takes them,
  // are the brief's: a box left open in an old tab loses nothing
  if (to.chat === "intake" || r?.chat === "intake") {
    return said(await sayNow({ ...seat, client }, service, text));
  }
  if (!r || r.chat !== to.chat || (r.chat === "order"
    ? !r.jobs.includes(to.job ?? "") : r.job !== to.job)) {
    return no("not-open", NOT_HERE);
  }
  if (r.chat === "order") return askOfOrder(seat, client, to.job!, text);
  return said(await sayNow({ ...seat, client }, `adjust:${r.job}`, text));
}

const said = (d: Awaited<ReturnType<typeof sayNow>>): Result<true> =>
  d.ok ? yes(true) : no(d.code ?? "refused",
    d.message ?? "that was not accepted");

/** An order's package, from the job's own record: a logo order's own
 * area first, then the older `social-delivery` rows. */
async function socialRow(client: string, order: string) {
  const d = await logoDelivery(client, order)
    ?? await socialDelivery(client, order);
  return d && { name: d.name, ref: d.ref, sha: d.sha256 };
}

/** The delivered zip, for the client it was delivered to and nobody
 * else: the delivery is read under the seat's own client, and the
 * bytes must match the hash the delivery record names. */
export async function zipOf(seat: Seat, client: string, job: string,
  version: number): Promise<Result<{ name: string; bytes: Uint8Array }>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  if (await jobHeld(seat, s.value.ports.store, client, job)) {
    return no("not-found", "there is no such download");
  }
  const d = await s.value.ports.store.get(client, "job-delivery",
    `${job}/v${version}`);
  const mine = d.ok ? { name: d.record.name, ref: d.record.stored,
    sha: d.record.sha256 } : version === 1 ? await socialRow(client, job)
    : undefined;
  if (!mine) return no("not-found", "there is no such download");
  if (d.ok) {
    // a site's zip leaves only while its build is the approved one (4qh)
    const j = await s.value.ports.store.get(client, "job", job);
    // a job we cannot read may be a site: its zip does not leave
    if (!j.ok || j.record.kind === "website"
      && await releaseGate(s.value, client, job)) {
      return no("final-check", "our final checks are not finished");
    }
  }
  // a zip cannot be marked: it leaves only once approved and paid (4kv)
  const store = s.value.ports.store;
  const { jobFacts, packageFacts } = await releaseFacts();
  const facts = d.ok
    ? await jobFacts(store, client, job,
      await orderOfJob(seat, client, job), version)
    : await packageFacts(store, client, job);
  if (!(await releaseTool()).mayGoClean(facts)) {
    return no("not-released", "the download opens once you have approved "
      + "the work and it is paid for");
  }
  const bytes = readZip(client, mine.ref);
  if (!bytes) return no("not-found", "the file is not kept any more");
  const sha = createHash("sha256").update(bytes).digest("hex");
  if (sha !== mine.sha) return no("damaged",
    "the file does not match its record");
  return yes({ name: mine.name, bytes });
}
