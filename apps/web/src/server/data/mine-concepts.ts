// The concept previews of an order and the client's own pick (LEDGER
// 4qp, 4qu): read from the job's stored documents; the pick is filed
// as a record with the actor `client`, and as the showing every pick
// keeps (4nz). Concepts exist only after payment (4re): an unpaid
// order shows none. "None of these" asks for one more set, once for an
// order, never a revision round (4rf). The Identity port decides who
// may read (the client's owner or member) and who may act (the owner).
import { fileMatter } from "@payroll/marketing-worker-service";
import { serviceRecords } from "../social-view-node";
import { releaseTool } from "../release-load";
import { conceptsWait } from "../talk-shut";
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import { tooLong } from "@payroll/marketing-client-api/limits";
import { createHash, randomUUID } from "node:crypto";
import {
  marketingKeepShownOptions, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { MarketingConceptPick } from "@payroll/contract";
import type { Seat } from "../seat";
import {
  lockTime, orderWithPick, pickProblem, secondsLeft, shownOf,
  splitHeadline,
} from "../../lib/concept-rules";
import { jobsOf } from "./mine-api";
import { cardSetOf } from "./card-concepts";
import { no, seatFor, yes, type Result } from "./common";

const OWN = ["client-owner", "client-member"] as const;
const STEP = "website-concept-pictures";
/** A picked concept is locked (LEDGER 4rk): no change of direction. */
export const LOCKED = "your concept is locked: changes stay within it";

type Preview = { concept: string; headline: string; image?: string;
  outcome: string };
export type More = "available" | "asked" | "used" | "unavailable";
export type ConceptsView = { order: string; job: string | null;
  more: More;
  /** A talk holds them: what was not yet picked waits. */
  finishing: boolean;
  /** The picked picture is no longer the file that was picked. */
  checking?: true;
  /** The card path: five ideas, each with one first screen. */
  cards: boolean;
  concepts: { id: string; headline: { en: string; ar: string };
    image: string; print?: string }[];
  pick: { concept: string; comments: string; at: string;
    by: string; changeUntil: string; secondsLeft: number } | null };

type Doc = { jobNumber?: string; envelope: { artifact: string;
  version: number }; body: Record<string, unknown> };

/** The newest stored document of an artifact on a job. */
async function latest(s: MarketingStoreOps, client: string, job: string,
  artifact: string): Promise<Doc | null> {
  const l = await s.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.artifact === artifact);
  if (!l.ok) return null;
  const docs = l.records.map((r) => r.record as Doc);
  return docs.sort((a, b) => b.envelope.version
    - a.envelope.version)[0] ?? null;
}

/** The job that is this order, among the seat's own client's jobs. */
async function jobOfOrder(seat: Seat, client: string, order: string) {
  const j = await jobsOf(seat, client);
  return j.ok ? j.value.find((x) => x.order === order)?.number ?? null
    : null;
}

/** Whether the order is paid: no concept is shown before (LEDGER 4re). */
async function isPaid(s: MarketingStoreOps, client: string,
  order: string) {
  const g = await s.get(client, "signup-order", order);
  return g.ok && g.record.state === "paid";
}

/** What the client may be shown for a job: passed previews only, and
 * the version of the set they come from. */
async function previewsOf(s: MarketingStoreOps, client: string,
  job: string): Promise<{ rows: Preview[]; version: number;
  cards?: boolean }> {
  const set = await cardSetOf(s, client, job);
  if (set) return { ...set, cards: true };
  const pre = await latest(s, client, job, "concept-preview");
  const rows = pre?.body["previews"];
  const list = Array.isArray(rows) ? rows as Preview[] : [];
  const pics = await latest(s, client, job, STEP);
  const short = pics?.body["shortlist"];
  return { version: pre?.envelope.version ?? 0,
    rows: shownOf(list, Array.isArray(short) ? short as string[] : null) };
}

const readPickV = async (s: MarketingStoreOps, client: string,
  job: string) => {
  const g = await s.get(client, "concept-pick", job);
  return g.ok ? g : null;
};
const readPick = async (s: MarketingStoreOps, client: string,
  job: string) => (await readPickV(s, client, job))?.record ?? null;
const readMore = async (s: MarketingStoreOps, client: string,
  job: string) => {
  const g = await s.get(client, "concept-more", job);
  return g.ok ? g.record : null;
};

/** The previews of one order, with the pick if it was made. */
export async function conceptsOf(seat: Seat, client: string,
  order: string): Promise<Result<ConceptsView>> {
  const k = await seatFor(seat, client, OWN);
  if (!k.ok) return k;
  const job = await jobOfOrder(seat, client, order);
  if (!job) return no("not-found", "there is no such order");
  const s = k.value.ports.store;
  const paid = await isPaid(s, client, order);
  const [p, shown, more] = await Promise.all([readPick(s, client, job),
    previewsOf(s, client, job), readMore(s, client, job)]);
  const now = (await k.value.ports.clock.now());
  const nowAt = now.ok ? now.instant : new Date().toISOString();
  // a pick already filed stands, whatever was asked beside it
  const waiting = !p && more !== null && more.seenVersion >= shown.version;
  const finishing = paid && await conceptsWait(s, client, job, order);
  // the concept the client picked stays theirs to see, as that file
  const moved = paid && p !== null && !await pickedStands(k.value, client,
    p, shown.rows, finishing);
  const may = !paid || waiting ? [] : (!finishing ? shown.rows
    : shown.rows.filter((r) => r.concept === p?.pick))
    .filter((r) => !moved || r.concept !== p?.pick);
  const show = await readable(k.value, client, job, may);
  return yes({ order, job, finishing,
    ...(moved ? { checking: true as const } : {}), cards: shown.cards === true,
    pick: paid && p ? { concept: p.pick,
    comments: p.comments, at: p.at, by: p.by.name,
    changeUntil: p.lockedAt,
    secondsLeft: secondsLeft(p.firstAt, nowAt) } : null,
  more: !paid || p || finishing ? "unavailable"
    : waiting ? "asked" : more ? "used"
    : show.length > 0 ? "available" : "unavailable",
  concepts: show.map((r) => ({ id: r.concept, print: r.print,
    headline: splitHeadline(r.headline),
    image: `/client/job/${job}/concepts/image/${r.concept}` })) });
}

/** The bytes of one passed preview, for the signed-in client only. */
export async function conceptImage(seat: Seat, client: string,
  job: string, concept: string): Promise<Uint8Array | null> {
  const k = await seatFor(seat, client, OWN);
  if (!k.ok) return null;
  const s = k.value.ports.store;
  const order = await orderOfJob(seat, client, job);
  if (!order || !(await isPaid(s, client, order))) return null;
  const shut = await conceptsWait(s, client, job, order);
  const picked = await readPick(s, client, job);
  if (shut && picked?.pick !== concept) return null;
  const rows = (await previewsOf(s, client, job)).rows;
  if (picked?.pick === concept
    && !await pickedStands(k.value, client, picked, rows, shut)) {
    return null;
  }
  const row = rows.find((r) => r.concept === concept);
  if (!row?.image) return null;
  const f = await k.value.ports.files.read(client, row.image);
  if (!f.ok) return null;
  // a concept is shown before the work is approved: always marked (4kv)
  const { release } = await releaseTool();
  const out = await release({ bytes: Buffer.from(f.bytes),
    type: "image/jpeg", id: job }, { approved: false, paid: true });
  return out?.bytes ?? null;
}

async function printOf(kit: import("../kit").HostKit, client: string,
  ref: string | undefined): Promise<string | undefined> {
  const f = ref ? await kit.ports.files.read(client, ref) : null;
  return f?.ok ? createHash("sha256").update(f.bytes).digest("hex")
    : undefined;
}

/** The previews that can be read, each with its print. One that cannot
 * is not offered, and a person is told. */
async function readable(kit: import("../kit").HostKit, client: string,
  job: string, rows: Preview[]) {
  const out: (Preview & { print: string })[] = [];
  for (const r of rows) {
    const print = await printOf(kit, client, r.image);
    if (print) out.push({ ...r, print });
    else await unprinted(client, job, r.concept, `the preview of `
      + `${r.concept} cannot be read, so it is not offered`);
  }
  return out;
}

async function unprinted(client: string, job: string, concept: string,
  why: string) {
  const records = serviceRecords();
  if (!records) return;
  await fileMatter({ records } as never,
    `${client}/concept-print/${job}/${concept}`, { client, order: "-",
      kind: "concept-print", at: new Date().toISOString(),
      reasons: [why] });
}

/** Whether the picked concept's picture is the file that was picked. A
 * pick with no print cannot be told, so it waits while a talk is open. */
async function pickedStands(kit: import("../kit").HostKit, client: string,
  p: MarketingConceptPick, rows: Preview[], shut: boolean) {
  if (p.print === undefined) return !shut;
  const row = rows.find((r) => r.concept === p.pick);
  return await printOf(kit, client, row?.image) === p.print;
}

type Ground = { s: MarketingStoreOps; job: string; at: string;
  kit: import("../kit").HostKit };

/** What an act of the client owner on an order stands on, or why not. */
async function groundOf(seat: Seat, client: string, order: string):
Promise<Result<Ground>> {
  const k = await seatFor(seat, client, ["client-owner"]);
  if (!k.ok) return k;
  const job = await jobOfOrder(seat, client, order);
  if (!job) return no("not-found", "there is no such order");
  const s = k.value.ports.store;
  if (!(await isPaid(s, client, order))) {
    return no("unpaid", "concepts start once the order is paid");
  }
  if (await conceptsWait(s, client, job, order)) {
    return no("finishing", "your team is still finishing this");
  }
  const at = await k.value.ports.clock.now();
  if (!at.ok) return no("unavailable", "no clock");
  return yes({ s, job, at: at.instant, kit: k.value });
}

/** Files the client's own pick: one per job, never changed. */
export async function pickConcept(seat: Seat, client: string,
  order: string, i: { concept: string; comments: string;
    print?: string }): Promise<Result<true>> {
  const g = await groundOf(seat, client, order);
  if (!g.ok) return g;
  const { s, job, at } = g.value;
  const set = await previewsOf(s, client, job);
  const more = await readMore(s, client, job);
  if (more && more.seenVersion >= set.version) {
    return no("remaking", "new ideas are being made; pick once they show");
  }
  const shown = set.rows.map((r) => r.concept);
  const bad = pickProblem(i.concept, shown);
  if (bad) return no(bad.code, bad.message);
  if (tooLong(i.comments, "concept")) return no("too-long", TOO_LONG);
  const seen = marketingCardRefusal(i.comments);
  if (seen) return no(seen.code, seen.message);
  const held = await readPickV(s, client, job);
  const print = await printOf(g.value.kit, client,
    set.rows.find((r) => r.concept === i.concept)?.image);
  // the yes covers the picture the page showed, and no other
  if (!print || !i.print) {
    await unprinted(client, job, i.concept, `a pick of ${i.concept} came `
      + "without the print of its picture: it is held");
  }
  if (!print || i.print !== print) {
    return no("changed", "a new version is being checked");
  }
  const rec = { ...pickRecord(held?.record ?? null, { client, job, at,
    seat, shown, i }), print };
  if (held) {
    const bad2 = changeProblem(held.record, i.concept, at);
    if (bad2) return bad2.code === "same" ? yes(true as const)
      : no(bad2.code, bad2.message);
  }
  if (!held && await turnOf(g.value, client, set.version, "pick")
    !== "pick") {
    return no("remaking", "new ideas are being made; pick once they show");
  }
  const w = held ? await s.replace(client, "concept-pick", rec,
    held.version) : await s.create(client, "concept-pick", rec);
  if (!w.ok) return lostWrite(s, client, job, i.concept, w);
  const kept = await marketingKeepShownOptions(s, client, { order,
    step: STEP, shown, picked: i.concept }, at);
  if (kept.ok) await startAtPick(g.value.kit, client, order);
  return kept.ok ? yes(true as const) : no(kept.code, kept.message);
}

/** LEDGER 4xm: the pick puts the unit that takes the order forward at
 * once (the same unit a payment puts), so the build waits for no tick.
 * The order's own port decides what runs: our own site takes the pick
 * at once on a website order, which has no change window (4yc). A host
 * with no queue leaves it to the tick; a refusal never undoes it. */
export async function startAtPick(k: { prod?: { queue: { enqueue(w: {
  client: string; kind: string; key: string; payload: unknown }):
  Promise<unknown> } } }, client: string, order: string) {
  if (!k.prod) return;
  try {
    await k.prod.queue.enqueue({ client, kind: "website-order-start",
      key: `pick:${order}`, payload: { order } });
  } catch { /* the pick stays filed; the tick takes the order on */ }
}

const TOO_LONG = "shorten the words and send them again";

/** A write another click or tab got to first: the same card is the
 * client's pick already; another one is told the pick is made. */
async function lostWrite(s: MarketingStoreOps, client: string,
  job: string, concept: string,
  w: { code: string; message: string }): Promise<Result<true>> {
  const now = await readPick(s, client, job);
  if (now?.pick === concept) return yes(true as const);
  return now ? no("already-picked", LOCKED) : no(w.code, w.message);
}

/** Takes the set's one turn for `act`; the act that holds it. */
async function turnOf(g: Ground, client: string, setVersion: number,
  act: "pick" | "more"): Promise<"pick" | "more"> {
  const w = await g.s.create(client, "concept-turn", { client,
    jobNumber: g.job, setVersion, act, at: g.at });
  if (w.ok) return act;
  const had = await g.s.get(client, "concept-turn",
    `${g.job}/${setVersion}`);
  if (!had.ok) throw new Error(`concept turn: ${had.message}`);
  return had.record.act;
}

/** The pick record: locked as it is made, a website order having no
 * change window (LEDGER 4yc). */
function pickRecord(was: MarketingConceptPick | null, g: { client: string;
  job: string; at: string; seat: Seat; shown: string[];
  i: { concept: string; comments: string } }): MarketingConceptPick {
  return { client: g.client, jobNumber: g.job, pick: g.i.concept,
    order: orderWithPick(g.i.concept, g.shown),
    comments: g.i.comments.trim(),
    by: { name: g.seat.signer.name, role: "client" },
    firstAt: was?.firstAt ?? g.at, lockedAt: was?.lockedAt
      ?? lockTime(g.at), changes: was ? was.changes + 1 : 0, at: g.at };
}

/** Why a second pick is not taken: the first is final (4yc), or, were
 * a window set, the same concept again (nothing to change). */
function changeProblem(was: MarketingConceptPick, pick: string,
  now: string) {
  if (was.pick === pick) return { code: "same", message: "unchanged" };
  return secondsLeft(was.firstAt, now) === 0
    ? { code: "locked", message: LOCKED } : null;
}

/** "None of these": one more set of five, once for an order, filed as
 * the client's request and as its own record; not a revision round. */
export async function moreConcepts(seat: Seat, client: string,
  order: string, why: string): Promise<Result<true>> {
  const g = await groundOf(seat, client, order);
  if (!g.ok) return g;
  const { s, job, at } = g.value;
  const seen = await previewsOf(s, client, job);
  if (seen.rows.length === 0) {
    return no("nothing-to-refuse", "there are no concepts shown to refuse");
  }
  if (await readPick(s, client, job)) {
    return no("already-picked", LOCKED);
  }
  const words = why.trim();
  if (tooLong(words, "concept")) return no("too-long", TOO_LONG);
  const card = marketingCardRefusal(words);
  if (card) return no(card.code, card.message);
  if (await turnOf(g.value, client, seen.version, "more") !== "more") {
    return no("already-picked", LOCKED);
  }
  const w = await s.create(client, "concept-more", { client,
    jobNumber: job, by: { name: seat.signer.name, role: "client" },
    why: words, seenVersion: seen.version, countsAsRevision: false, at });
  if (!w.ok) return no(w.code === "exists" ? "already-asked" : w.code,
    w.code === "exists" ? "one more set was already asked for"
      : w.message);
  const r = await s.create(client, "client-request", { id: randomUUID(),
    client, by: seat.signer, at, wordsData: "[five new concepts for "
      + `${job}, not a revision round] ${words}` });
  return r.ok ? yes(true as const) : no(r.code, r.message);
}

/** The order a job of the seat's own client is, for the job's page. */
export async function orderOfJob(seat: Seat, client: string,
  job: string): Promise<string | null> {
  const j = await jobsOf(seat, client);
  return j.ok ? j.value.find((x) => x.number === job)?.order ?? null
    : null;
}
