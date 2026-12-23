// The help widget's tickets (LEDGER 4np). "I'm stuck" and "Raise a
// complaint" each open a ticket on the job with the page, the step
// and the client's own words, and tell the operator's inbox. A stuck
// ticket at the hosting step offers the assisted path; a complaint is
// held for a person, never answered by an agent (LEDGER 4gj).
import { marketingCardRefusal } from "./card-words";
import type {
  MarketingHelpTicket, MarketingTicketKind,
} from "@payroll/contract";
import { MarketingHelpTicket as Ticket } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "../ports/common";
import type { MarketingNotify } from "../ports/notify";
import type { MarketingStore } from "../ports/store";

/** What raising a ticket works with. */
export type MarketingHelpEnv = { store: MarketingStore;
  notify: MarketingNotify; now: () => string };
export type MarketingTicketInput = { kind: MarketingTicketKind;
  page: string; step?: string | undefined; words: string;
  lang: "en" | "ar" };
type A = Promise<MarketingAnswer<{ ticket: MarketingHelpTicket },
  string>>;

/** The step a stuck ticket at which the assisted path is offered. */
export const MARKETING_ASSISTED_STEP = "hosting";
const JOB_PAGE = /^\/client\/job\/(C-\d{4,}-J\d{3,})(?:[/?#]|$)/i;

/** The job a client page belongs to, from its path; none for a page
 * that is no job's. */
export function marketingJobOfPage(page: string): string | undefined {
  return JOB_PAGE.exec(page)?.[1]?.toUpperCase();
}

/** Whether a ticket offers the assisted path: a stuck ticket, at the
 * hosting step. The only place that rule is written. */
export function marketingOffersAssisted(
  kind: MarketingTicketKind, step: string | undefined,
): boolean {
  return kind === "stuck" && step === MARKETING_ASSISTED_STEP;
}

/** Whether an open ticket of the job's has asked for the assisted
 * path (so the job page shows it as a choice). */
export function marketingAssistedAsked(
  tickets: readonly MarketingHelpTicket[],
): boolean {
  return tickets.some((t) => t.state === "open"
    && t.offers === "assisted-path");
}

/** Opens a ticket on the job and tells the operator. The client's
 * words are kept as they were written, and go nowhere else. */
export async function marketingRaiseTicket(
  env: MarketingHelpEnv, client: string, i: MarketingTicketInput,
): A {
  const card = marketingCardRefusal(i.words);
  if (card) return card;
  const step = i.step === undefined || i.step === "" ? undefined : i.step;
  const jobNumber = marketingJobOfPage(i.page);
  for (let tries = 0; tries < 5; tries += 1) {
    const all = await env.store.list(client, "help-ticket");
    if (!all.ok) return marketingRefuse("store-failed", all.message);
    const id = `tk-${client.toLowerCase()}-`
      + String(all.records.length + 1 + tries).padStart(4, "0");
    const parsed = Ticket.safeParse({ id, client, kind: i.kind,
      ...(jobNumber ? { jobNumber } : {}), page: i.page,
      ...(step ? { step } : {}), words: i.words, lang: i.lang,
      at: env.now(), state: "open", heldForPerson: i.kind === "complaint",
      ...(marketingOffersAssisted(i.kind, step)
        ? { offers: "assisted-path" as const } : {}) });
    if (!parsed.success) return marketingRefuse("invalid-input",
      parsed.error.issues.map((x) => x.message).join("; "));
    const put = await env.store.create(client, "help-ticket", parsed.data);
    if (!put.ok && put.code === "exists") continue;
    if (!put.ok) return marketingRefuse("store-failed", put.message);
    const told = await env.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: [id], idempotencyKey: id });
    if (!told.ok) return marketingRefuse("notify-failed", told.message);
    return marketingOk({ ticket: parsed.data });
  }
  return marketingRefuse("store-failed", "no free ticket number");
}

/** The tickets on a job, oldest first. */
export async function marketingTicketsOf(
  store: MarketingStore, client: string, job: string,
): Promise<MarketingHelpTicket[]> {
  const r = await store.list(client, "help-ticket",
    (x) => x.jobNumber === job);
  return r.ok ? r.records.map((x) => x.record) : [];
}
