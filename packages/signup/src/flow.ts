// The flow of a new client: prove an e-mail, give the business name
// and accept the terms, choose a tier, pay on the hosted page. The
// client is made in the Store; its owner's session is the host's.
import {
  MARKETING_SIGNUP_COMING, MARKETING_SIGNUP_SERVICES,
  marketingPeriodKey, marketingPeriodOrderId,
} from "@payroll/contract";
import {
  marketingStepAgent, type MarketingStepAgent,
} from "@payroll/marketing/marketing";
import type { Book, Order } from "./book";
import type { EmailProof } from "./email-proof";
import { ensureInvoice, type Supplier } from "./invoice";
import { STUDY } from "./gate";
import { buildOrder, studyOrder } from "./order";
import { marketingPayAsk } from "./pay-ask";
import {
  dayPeriod, isMonthly, periodOfChoice, uaeDay, type PeriodChoice,
} from "./period";
import {
  MARKETING_PRICE_TABLE, marketingPriceOf, priceKeyOf, type PriceTable,
} from "./prices";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";
import type { Text } from "./terms";
import { marketingTermsPlainProblems } from "./terms-plain";
import type { Tiers } from "./tiers";

export type FlowDeps = {
  book: Book; proof: EmailProof; pay: PayPort; supplier: Supplier;
  texts: Record<Text["id"], Text>; now: () => Date;
  /** The client's tiers, and the service prices a choice writes. */
  tiers: Tiers;
  /** The study fee in fils, or null for none (the default). */
  studyFee: () => Promise<number | null>;
  /** With true, the folder of a new client is strict: every record
   * of a job names its job (LEDGER 4ki). Off by default, until the
   * ongoing work opens a job as well. */
  strictJobs?: boolean;
  /** LEDGER 4re: whether the client of a job order has finished the
   * intake and confirmed the brief. Absent: not confirmed. */
  briefConfirmed?: (client: string, order: Order) => Promise<boolean>;
  /** WLA-06: a reason the order cannot be paid yet (a form that is
   * not filled), in plain words for the client; absent or undefined:
   * nothing stands in the way. */
  readyToPay?: (client: string, order: Order) =>
  Promise<string | undefined>;
  /** WLA-05: called once an order is saved, so the host may carry
   * forward what an earlier order of the client already holds (the
   * ads form, as the content package is carried). */
  opened?: (client: string, order: Order) => Promise<void>;
  /** MARKETING_PAYMENTS (LEDGER 4qq). Absent: on. */
  paymentsOn?: () => boolean;
  /** The owner's price table (4qs, 4qy). Absent: empty. */
  prices?: PriceTable;
};

const slug = (s: string) => s.toLowerCase().normalize("NFKD")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

/** A guard on the name, well above any registered one (4za). */
const BUSINESS_NAME_MAX = 300;

/** A UAE mobile number as +9715xxxxxxxx, or null: it is written
 * 05x, 5x, 9715x, +9715x or 009715x, with spaces or dashes. */
export function normalMobile(raw: string): string | null {
  const d = raw.trim().replace(/[\s\-().]/g, "");
  const m = /^(?:\+971|00971|971|0)?(5\d{8})$/.exec(d);
  return m ? `+971${m[1]}` : null;
}

/** The service a client picked at sign-up: none, one of the
 * services on offer, or "bad". */
function serviceOf(s: string | undefined) {
  if (s === undefined) return undefined;
  const hit = MARKETING_SIGNUP_SERVICES.find((x) => x === s);
  return hit ?? "bad";
}

/** An order at a job's one full price (LEDGER 4re): one line, the
 * credit held to the new total. */
function atJobPrice(o: Order, netFils: number): Order {
  const priced: Order = { ...o, lines: [{ kind: "service",
    description: `Your ${o.service}, full price`, quantity: 1,
    unitFils: netFils, netFils }], netFils, grossFils: netFils };
  return { ...priced, creditFils: Math.min(o.creditFils,
    priced.grossFils) };
}

/** The owner a new client gets; the host opens its session. */
export type Owner = { userId: string; name: string };

const paidAlready = () =>
  refuse("already-paid", "This order is paid.");

export function createFlow(d: FlowDeps) {
  const today = () => uaeDay(d.now());
  /** Proved addresses, by the proof that proved them: a finish must
   * name the proof, so no one finishes for an address another proved. */
  const verified = new Map<string, string>();
  /** An order the study credit covers whole has nothing to pay: it
   * opens at once. The only path to paid besides the verified event
   * (LEDGER 4qx); no person can reach it. */
  async function settleByCredit(client: string, id: string):
  Promise<R<{ invoice: string }>> {
    const o = await d.book.order(client, id);
    if (!o) return refuse("no-order", "No such order.");
    const at = d.now().toISOString();
    const paid: Order = { ...o, state: "paid", paidAt: at };
    await d.book.saveOrder(paid);
    const inv = await ensureInvoice({ book: d.book,
      supplier: d.supplier, order: paid, at });
    if (!inv) return refuse("no-invoice", "No invoice number yet.");
    await d.book.saveOrder({ ...paid, invoice: inv.number });
    return { ok: true, invoice: inv.number };
  }
  /** LEDGER 4re: a job order is asked for only after the brief is
   * confirmed, and for its full price from the table (no deposit):
   * the order is rewritten to that one line. Other orders: as is. */
  async function priceOfJob(o: Order): Promise<R<{ order: Order }>> {
    if (o.service === undefined) return { ok: true, order: o };
    const wait = await d.readyToPay?.(o.client, o);
    if (wait) return refuse("form-not-filled", wait);
    const ask = marketingPayAsk(o, {
      briefConfirmed: await (d.briefConfirmed?.(o.client, o) ?? false),
      paymentsOn: d.paymentsOn?.() ?? true,
      prices: d.prices ?? MARKETING_PRICE_TABLE });
    if (!ask.ok) return ask;
    return { ok: true, order: atJobPrice(o, ask.netFils) };
  }
  return {
    start: (email: string) => d.proof.start(email),
    /** The tiers a client may choose, by name. */
    tierNames: async (client: string) =>
      (await d.tiers.of(client)).map((t) => t.tier),
    async confirm(proof: string, code: string):
    Promise<R<{ email: string }>> {
      const r = await d.proof.check(proof, code);
      if (r.ok) verified.set(proof, r.email);
      return r;
    },
    /** Spends a proof once for the address it proved, for a sign-up
     * that makes no client (talent, LEDGER 4wc): true the first time
     * the proof is claimed for that address, never again. */
    claim(proof: string, email: string): boolean {
      if (!proof || verified.get(proof) !== email) return false;
      verified.delete(proof);
      return true;
    },
    /** Whether the proof was read back for this address (not spent). */
    proved: (proof: string, email: string) =>
      Boolean(proof) && verified.get(proof) === email,
    /** Makes the client once the e-mail is proved, the name given
     * and both texts accepted at their current versions. */
    async complete(i: { email: string; proof: string; business: string;
      mobile: string; terms: string; privacy: string }):
    Promise<R<{ client: string; number: string; owner: Owner;
      receivedBy: MarketingStepAgent }>> {
      if (!i.proof || verified.get(i.proof) !== i.email) {
        return refuse("email-not-proved", "Prove the e-mail first.");
      }
      const business = i.business.trim();
      if (business.length < 2) {
        return refuse("bad-business", "Give the business's name.");
      }
      if (business.length > BUSINESS_NAME_MAX) {
        return refuse("too-long", `The business's name is over ${
          BUSINESS_NAME_MAX} characters; shorten it.`);
      }
      if (i.terms !== d.texts.terms.version
        || i.privacy !== d.texts.privacy.version) {
        return refuse("terms-not-accepted",
          "Accept the current terms and privacy notice.");
      }
      if (marketingTermsPlainProblems(d.texts.terms.body, "en").length) {
        return refuse("terms-incomplete",
          "The terms do not state the plain points yet.");
      }
      if (!i.mobile?.trim()) {
        return refuse("mobile-required",
          "Give your mobile number.");
      }
      const mobile = normalMobile(i.mobile);
      if (!mobile) {
        return refuse("bad-mobile", "Give a UAE mobile number.");
      }
      const at = d.now().toISOString();
      // the proof is spent before the client is made: one makes one
      verified.delete(i.proof);
      const client = await d.book.newClient(slug(business) || "client",
        { business, email: i.email, mobile, createdAt: at },
        { version: `${i.terms}+${i.privacy}`, at,
          wording: d.texts.terms.body + "\n" + d.texts.privacy.body,
          by: { userId: `owner-${i.email}`.slice(0, 80),
            name: business } },
        { registry: d.supplier.issuer, strict: d.strictJobs === true })
        .catch((e) => { verified.set(i.proof, i.email); throw e; });
      return { ok: true, client, number: (await d.book.number(client))!,
        owner: { userId: `owner-${i.email}`.slice(0, 80),
          name: business }, receivedBy: marketingStepAgent("sign-up") };
    },
    /** With a study fee set, the order that asks for it (once). With
     * none, null: the study starts at sign-up. */
    async startStudy(client: string): Promise<R<{ order: Order | null }>> {
      const fee = await d.studyFee();
      if (fee === null) return { ok: true, order: null };
      const id = `${client}-${STUDY}`;
      const had = await d.book.order(client, id);
      if (had) return { ok: true, order: had };
      const order: Order = { ...studyOrder(fee), id, client,
        period: dayPeriod(today()), creditFils: 0,
        state: "awaiting-payment",
        notices: [], createdAt: d.now().toISOString() };
      await d.book.saveOrder(order);
      return { ok: true, order };
    },
    /** The order of a chosen tier for the period the client chose (a
     * start and its days); not once it is paid. A paid study fee is
     * credited to the first order. */
    async choose(client: string, tier: string, choice: PeriodChoice,
      service?: string):
    Promise<R<{ order: Order; job?: string;
      watchedBy: MarketingStepAgent }>> {
      if ((MARKETING_SIGNUP_COMING as readonly string[])
        .includes(service ?? "")) {
        return refuse("service-coming", "That service is coming soon.");
      }
      // a social service is a month in full whatever days came with it
      // (LEDGER 4uo): the gate decides, not the page that sent the form
      const period = periodOfChoice(isMonthly(service)
        ? { start: choice.start, month: true } : choice);
      if (!period) return refuse("bad-period",
        "Give the day the plan starts and how many days it runs.");
      const picked = serviceOf(service);
      if (picked === "bad") return refuse("bad-service",
        "That service cannot be ordered.");
      if (!(await d.book.account(client))) {
        return refuse("no-client", "No such client.");
      }
      const t = (await d.tiers.of(client)).find((x) => x.tier === tier);
      const services = t && await d.tiers.prices(client,
        marketingPeriodKey(period), t);
      const tiered = t && services
        && buildOrder({ ...t, services }, period.days);
      if (!tiered) return refuse("bad-tier",
        "That tier cannot be ordered.");
      // a job is for its own price at every step, never the tier's
      // lines (a content order is priced by its package, later)
      const jobKey = priceKeyOf({ service: picked });
      const jobNet = jobKey
        && marketingPriceOf(d.prices ?? MARKETING_PRICE_TABLE, jobKey);
      const draft = picked && jobNet
        ? atJobPrice({ ...tiered, service: picked } as Order, jobNet)
        : tiered;
      const id = marketingPeriodOrderId(client, period);
      const had = await d.book.order(client, id);
      if (had?.state === "paid") {
        return refuse("already-paid", "This period is paid.");
      }
      const study = await d.book.order(client, `${client}-${STUDY}`);
      const free = study?.state === "paid"
        && (!study.creditedTo || study.creditedTo === id);
      const creditFils = free ? Math.min(study.grossFils,
        draft.grossFils) : 0;
      // a payment page already made for the same sum stays this order's:
      // a payment on it must still find the order
      const owed = draft.grossFils - creditFils;
      const sameSum = had?.session
        && had.grossFils - had.creditFils === owed;
      // a page open for another sum would take a payment no order
      // matches: the client cancels that page before changing the sum
      if (had?.session && had.state === "awaiting-payment" && !sameSum) {
        return refuse("payment-page-open", "A payment page is open for "
          + "this period. Cancel it before you change the plan or the "
          + "period.");
      }
      const open = had?.session && sameSum
        ? { session: had.session } : {};
      const order: Order = { ...draft, id, client, period, ...open,
        ...(picked ? { service: picked } : {}), creditFils,
        ...(creditFils > 0 && study ? { creditFrom: study.id } : {}),
        state: "awaiting-payment", notices: had?.notices ?? [],
        createdAt: d.now().toISOString() };
      await d.book.saveOrder(order);
      await d.opened?.(client, order);
      if (creditFils > 0 && study && study.creditedTo !== id) {
        await d.book.saveOrder({ ...study, creditedTo: id });
      }
      if (creditFils === order.grossFils) {
        await settleByCredit(client, id);
      }
      // the pick opens the matching job, named by this order (4lm)
      const job = picked ? await d.book.openJob(client, id, picked,
        `Your ${picked}`) : null;
      return { ok: true, order: (await d.book.order(client, id))!,
        ...(job ? { job } : {}), watchedBy: marketingStepAgent("payment") };
    },
    /** Whether the order may be paid now, or the code that says it
     * waits (LEDGER 4re): used by the page before it shows a button. */
    async payState(client: string, id: string):
    Promise<R<object>> {
      const o = await d.book.order(client, id);
      if (!o) return refuse("no-order", "No such order.");
      if (o.state === "paid") return paidAlready();
      const r = await priceOfJob(o);
      return r.ok ? { ok: true } : r;
    },
    async pay(client: string, id: string,
      urls: { success: string; cancel: string }):
    Promise<R<{ url: string; watchedBy: MarketingStepAgent }>> {
      const o = await d.book.order(client, id);
      const a = o && await d.book.account(client);
      if (!o || !a) return refuse("no-order", "No such order.");
      if (o.state === "paid") return paidAlready();
      const priced = await priceOfJob(o);
      if (!priced.ok) return priced;
      const p = priced.order;
      const due = p.grossFils - p.creditFils;
      // a page that failed or ran out is not handed out again
      const failures = p.notices
        .filter((n) => n.kind === "payment-failed").length;
      const r = await d.pay.create({ client, period: p.id,
        email: a.email, idempotencyKey: `${p.id}:${due}`
          + (failures ? `:${failures}` : ""),
        amount: due, successUrl: urls.success,
        cancelUrl: urls.cancel, lines: p.creditFils > 0
          ? [{ description: `${p.tier} ${p.period.start}, after the credit `
            + "for the study fee", quantity: 1, unit: due }]
          : [...p.lines.map((l) => ({ description: l.description,
            quantity: l.quantity, unit: l.unitFils }))] });
      if (!r.ok) return r;
      await d.book.saveOrder({ ...p, session: r.session,
        state: "awaiting-payment" });
      return { ok: true, url: r.url,
        watchedBy: marketingStepAgent("payment") };
    },
  };
}
