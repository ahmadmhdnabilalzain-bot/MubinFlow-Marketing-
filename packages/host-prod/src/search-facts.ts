// What the search order's month report is made from (SEO-L3): figures
// that were read, never made up. Search Console's clicks, impressions
// and average position for the period, read through the connect-google
// reader when the client has connected it; and the AI-answer check: the
// questions agreed in the client's brief put to the model through the
// door (no key of ours: 4us), recording whether the client was named.
// No paid rank tool is used. Each part says plainly when it could not
// be read, and the plan caps the questions in a month.
import { isBatchPending } from "@payroll/marketing-worker-service";
import { scopeOf } from "./batch-scope";
import { marketingClientLine, marketingPeriodOf } from "@payroll/contract";
import type {
  AnswerFacts, ConsoleFacts, ReportFacts, SearchOrder,
} from "@payroll/marketing-worker-service";
import type { GscQuery } from "@payroll/marketing-connect-google";
import type { Ask } from "./search-doors";

// answerCap lives with the order's plan (worker-service)
import { answerCap } from "../../worker-service/src/search-report";

/** The client's Search Console door: whether the client has connected
 * it (and the property), and the reader's query. */
export type GscDoor = {
  connected(client: string): Promise<{ property: string } | null>;
  query(client: string, q: GscQuery): Promise<any>;
};

export type FactsOpts = { ask: Ask; now: () => string; gsc?: GscDoor;
  /** Other names the client is known by (its trade name). */
  names?: (o: SearchOrder) => Promise<string[]> };

const en = (id: string) => marketingClientLine(`search.${id}`).en;

/** The questions the client agreed in the brief: for each area of the
 * UAE, the best of the sector there. At most `cap`. */
export function agreedQuestions(b: { sector: string; areas: string[] },
  cap: number): string[] {
  const kind = b.sector === "other" ? "local businesses"
    : `${en(`form.sector.${b.sector}`).toLowerCase()} options`;
  return b.areas.slice(0, Math.max(0, cap)).map((a) => `What are the `
    + `best ${kind} in ${en(`form.area.${a}`)}? Name specific businesses.`);
}

const fold = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** Whether the answer names any of the names, ignoring case, spaces
 * and punctuation. */
export const namedIn = (text: string, names: string[]): boolean =>
  names.map(fold).some((n) => n.length >= 3 && fold(text).includes(n));

/** The names a site is known by: its host without `www` and its first
 * label, when that is a word. */
export function siteNames(site: string): string[] {
  const h = new URL(site).hostname.replace(/^www\./, "");
  const first = h.split(".")[0] ?? "";
  return [h, ...(/\p{L}/u.test(first) ? [first] : [])];
}

const day = (iso: string) => iso.slice(0, 10);

async function consoleOf(o: FactsOpts, order: SearchOrder):
Promise<ConsoleFacts> {
  const link = o.gsc ? await o.gsc.connected(order.client)
    .catch(() => null) : null;
  if (!o.gsc || !link) return { state: "not-connected" };
  const p = marketingPeriodOf(order.id.slice(order.client.length + 1));
  if (!p) return { state: "failed", why: "the period is not known" };
  const to = day(o.now()) < p.end ? day(o.now()) : p.end;
  try {
    const r = await o.gsc.query(order.client, { site: link.property,
      startDate: p.start, endDate: to, rowLimit: 1 });
    const row = r?.ok ? r.report?.rows?.[0] : undefined;
    if (!r?.ok) return { state: "failed", why: String(r?.message
      ?? "not read").slice(0, 200) };
    if (!row) return { state: "read", from: p.start, to, clicks: 0,
      impressions: 0 };
    return { state: "read", from: p.start, to, clicks: row.clicks,
      impressions: row.impressions,
      ...(typeof row.position === "number" ? { position: row.position }
        : {}) };
  } catch (e) {
    return { state: "failed", why: (e as Error).message.slice(0, 200) };
  }
}

const SYSTEM = "Answer as an AI assistant would for a person in the UAE "
  + "who asks this question. Be brief: at most 120 words.";

async function answersOf(o: FactsOpts, order: SearchOrder):
Promise<AnswerFacts> {
  const cap = answerCap(order);
  const qs = order.brief ? agreedQuestions(order.brief, cap) : [];
  if (qs.length === 0) return { state: "none" };
  const names = [...siteNames(order.site), ...(await o.names?.(order)
    .catch(() => []) ?? [])];
  const questions: { question: string; named: boolean }[] = [];
  let why = "", pending: unknown;
  // every question is sent before the first wait, so they wait together
  for (const question of qs) {
    try {
      const text = await o.ask({ role: "marketing-analyst",
        system: SYSTEM, task: question,
        batch: scopeOf(order, "monthly-report") });
      questions.push({ question, named: namedIn(text, names) });
    } catch (e) {
      if (isBatchPending(e)) pending = e;
      else why = (e as Error).message.slice(0, 200);
    }
  }
  if (pending) throw pending;
  if (questions.length === 0) return { state: "failed", why };
  return { state: "checked", asked: questions.length, cap,
    named: questions.filter((q) => q.named).length, questions };
}

/** One week's Search Console figures (the weekly note): the same
 * reader as the month report, over the week's days. */
export function weekFacts(o: FactsOpts) {
  return async (order: SearchOrder, r: { from: string; to: string }):
  Promise<ConsoleFacts> => {
    const link = o.gsc ? await o.gsc.connected(order.client)
      .catch(() => null) : null;
    if (!o.gsc || !link) return { state: "not-connected" };
    const to = day(o.now()) < r.to ? day(o.now()) : r.to;
    try {
      const q = await o.gsc.query(order.client, { site: link.property,
        startDate: r.from, endDate: to, rowLimit: 1 });
      const row = q?.ok ? q.report?.rows?.[0] : undefined;
      if (!q?.ok) return { state: "failed", why: String(q?.message
        ?? "not read").slice(0, 200) };
      return { state: "read", from: r.from, to,
        clicks: row?.clicks ?? 0, impressions: row?.impressions ?? 0,
        ...(typeof row?.position === "number" ? { position: row.position }
          : {}) };
    } catch (e) {
      return { state: "failed", why: (e as Error).message.slice(0, 200) };
    }
  };
}

/** The facts of one month's report. */
export function reportFacts(o: FactsOpts) {
  return async (order: SearchOrder): Promise<ReportFacts> => ({
    searchConsole: await consoleOf(o, order),
    answers: await answersOf(o, order) });
}
