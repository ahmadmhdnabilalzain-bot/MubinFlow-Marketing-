// The help widget's tickets on the host (LEDGER 4np): "I'm stuck" and
// "Raise a complaint" from any client page. The ticket service in the
// marketing package does the rule; this file reads the page and the
// job's state to name the step, and hands over. Loaded by file
// address (load.ts).
import { tooLong } from "@payroll/marketing-client-api/limits";
import {
  marketingOrderFacts, marketingRaiseTicket,
  type MarketingTicketInput,
} from "@payroll/marketing/marketing";
import type { HostKit } from "./kit";

const JOB = /^\/client\/job\/(C-\d{4,}-J\d{3,})\/?$/i;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-")
  .replace(/^-+|-+$/g, "").slice(0, 59);

/** The step a client is at on a job page, read from the job: pay, then
 * hosting until the live check has passed, then approve, then done. */
async function jobStep(k: HostKit, client: string, job: string) {
  const s = k.ports.store;
  const pay = await marketingOrderFacts(s, client, job);
  if (pay.orders.find((o) => o.id === pay.order)?.paid !== true) {
    return "pay";
  }
  const live = await s.list(client, "job-live-check",
    (x) => x.jobNumber === job && x.passed);
  if (!live.ok || live.records.length === 0) return "hosting";
  const ap = await s.list(client, "job-approval",
    (x) => x.jobNumber === job);
  return ap.ok && ap.records.length > 0 ? "done" : "approve";
}

/** The step of a page: the job's step on a job page, else the page's
 * own name; none for the front page. */
export async function stepOfPage(k: HostKit, client: string,
  page: string): Promise<string | undefined> {
  const job = JOB.exec(page)?.[1];
  if (job) return jobStep(k, client, job.toUpperCase());
  const last = slug(page.split("/").filter(Boolean).at(-1) ?? "");
  return last === "" || last === "client" ? undefined : last;
}

const pathOf = (v: string) => v.split(/[?#]/)[0] ?? "";

/** Raises the ticket a form of the widget asks for. */
export async function raiseHelp(k: HostKit, client: string,
  f: FormData, now: () => string = () => new Date().toISOString()) {
  const kind = String(f.get("kind")) === "complaint" ? "complaint"
    : "stuck";
  const page = pathOf(String(f.get("page") ?? ""));
  if (!page.startsWith("/client")) return { ok: false as const,
    code: "bad-page", message: "that page is not one of yours" };
  const words = String(f.get("words") ?? "").trim();
  if (tooLong(words, "support")) return { ok: false as const,
    code: "too-long", message: "shorten the words and send them again" };
  const input: MarketingTicketInput = { kind, page, words,
    lang: String(f.get("lang")) === "ar" ? "ar" : "en",
    ...(await stepOfPage(k, client, page).then((s) => s ? { step: s }
      : {})) };
  const r = await marketingRaiseTicket({ store: k.ports.store,
    notify: k.ports.notify, now }, client, input);
  return r.ok ? { ok: true as const, offers: r.ticket.offers ?? null }
    : { ok: false as const, code: r.code, message: r.message };
}
