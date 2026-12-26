// The flow of a new client: prove an e-mail, give the business name
// and accept the terms, choose a tier, pay on the hosted page. The
// client is made in the Store; its owner's session is the host's.
import {
  marketingOrderPlanKey, marketingPeriodKey, marketingPeriodOrderId,
} from "@payroll/contract";
import {
  marketingStepAgent, type MarketingStepAgent,
} from "@payroll/marketing/marketing";
import type { Book, Order } from "./book";
import {
  atJobPrice, BUSINESS_NAME_MAX, normalMobile, serviceOf, slug,
} from "./flow-parts";
import type { EmailProof } from "./email-proof";
import type { Supplier } from "./invoice";
import { STUDY } from "./gate";
import { buildOrder, studyOrder } from "./order";
import { settleCovered, startPaid, stillOwed } from "./by-credit";
import { type ListMissing, tierServices } from "./list-door";
import { changedOrder, releaseCredit, replaceOrder, unclaim }
  from "./replace";
import { marketingPayAsk } from "./pay-ask";
import { keyed, openPages, pageKey } from "./held";
import { closePages } from "./close-page";
import { stampPackage } from "./package";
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
  /** As the call-back's: hands a paid order's work to the host. */
  onPaid?: (order: Order) => Promise<void>;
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
  listMissing?: ListMissing;
  /** WLA-06: a reason the order cannot be paid yet (a form that is
   * not filled), in plain words for the client, with its own code
   * when it is another hold; absent or undefined: nothing stands in
   * the way. */
  readyToPay?: (client: string, order: Order) =>
  Promise<string | { code: string; message: string } | undefined>;
  /** WLA-05: called once an order is saved, so the host may carry
   * forward what an earlier order of the client already holds (the
   * ads form, as the content package is carried). */
  opened?: (client: string, order: Order) => Promise<void>;
  /** MARKETING_PAYMENTS (LEDGER 4qq). Absent: on. */
  paymentsOn?: () => boolean;
  /** The owner's price table (4qs, 4qy). Absent: empty. */
  prices?: PriceTable;
  /** Whether this is a practice client (its profile is a sample):
   * its orders run through at 0 while no price is set (5ca). */
  practice?: (client: string) => Promise<boolean>;
  /** A live order stopped because its price is not set: the host
   * tells the team (5ca). */
  unpriced?: (client: string, order: Order) => Promise<void>;
  /** The key of the plan the client last filed, if any. */
  planned?: (client: string) => Promise<string | undefined>;
};

export { normalMobile };

/** The owner a new client gets; the host opens its session. */
export type Owner = { userId: string; name: string };

const replaced = () => refuse("order-replaced", "You changed the dates: "
  + "pay the newer order instead.");
const paidAlready = () =>
  refuse("already-paid", "This order is paid.");

export function createFlow(d: FlowDeps) {
  const today = () => uaeDay(d.now());
  /** Proved addresses, by the proof that proved them: a finish must
   * name the proof, so no one finishes for an address another proved. */
  const verified = new Map<string, string>();
  const settleByCredit = settleCovered(d);
  /** LEDGER 4re: a job order is asked for only after the brief is
   * confirmed, and for its full price from the table (no deposit):
   * the order is rewritten to that one line. Other orders: as is. */
  async function priceOfJob(o: Order): Promise<R<{ order: Order }>> {
    if (o.tier !== STUDY) {
      const owed = await stillOwed(d, o);
      if (owed) {
        return { ...refuse(owed.code, owed.message),
          ...(owed.short ? { short: owed.short } : {}) };
      }
    }
    if (o.service === undefined) return unsetTier(o);
    const ask = marketingPayAsk(o, {
      paymentsOn: d.paymentsOn?.() ?? true,
      prices: d.prices ?? MARKETING_PRICE_TABLE,
      practice: await d.practice?.(o.client) ?? false });
    if (!ask.ok) return ask;
    return { ok: true, order: atJobPrice(o, ask.netFils) };
  }
  /** A tier order (no service) is not charged while the owner's table
   * holds no price at all (5ca). */
  async function unsetTier(o: Order): Promise<R<{ order: Order }>> {
    if (o.tier === STUDY || !d.prices
      || Object.keys(d.prices).length > 0) return { ok: true, order: o };
    if (await d.practice?.(o.client)) {
      return { ok: true, order: atJobPrice(o, 0) };
    }
    return refuse("no-price",
      "The price is not set yet. Your order waits at payment.");
  }
  /** With a study fee set, the order that asks for it (once). With
   * none, null: the study starts at sign-up. */
  async function startStudy(client: string):
  Promise<R<{ order: Order | null }>> {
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
  }

  /** The plan the client filed for an earlier start, unless it has been
   * paid for already. */
  async function movedPlan(client: string, start: string, id: string) {
    const key = await d.planned?.(client);
    if (!key || key.slice(0, 10) >= start) return {};
    const paid = (await d.book.orders(client)).some((o) => o.id !== id
      && o.state === "paid" && o.tier !== STUDY
      && marketingOrderPlanKey(o) === key);
    return paid ? {} : { planned: key };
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
      // a study that costs is asked for now, so none starts unpaid
      await startStudy(client);
      return { ok: true, client, number: (await d.book.number(client))!,
        owner: { userId: `owner-${i.email}`.slice(0, 80),
          name: business }, receivedBy: marketingStepAgent("sign-up") };
    },
    startStudy,
    /** The order of a chosen tier for the period the client chose (a
     * start and its days); not once it is paid. A paid study fee is
     * credited to the first order. */
    async choose(client: string, tier: string, choice: PeriodChoice,
      service?: string, changes?: string):
    Promise<R<{ order: Order; job?: string;
      watchedBy: MarketingStepAgent }>> {
      // a social service is a month in full whatever days came with it
      // (LEDGER 4uo): the gate decides, not the page that sent the form
      const period = periodOfChoice(isMonthly(service)
        ? { start: choice.start, month: true } : choice);
      if (!period) return refuse("bad-period",
        "Give the day the plan starts and how many days it runs.");
      // no one pays for days already over; the day is the UAE's
      if (period.start < today()) return refuse("past-start",
        "The plan cannot start before today.");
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
      if (had?.state === "paid" || had?.held) {
        return refuse("already-paid", had.held ? had.held.why
          : "This period is paid.");
      }
      // only the order whose dates the client says it is changing is
      // closed; a further order of the same service stays payable
      const old = changedOrder(await d.book.orders(client), changes, id);
      if (old) {
        const gone = await replaceOrder(d, old, id);
        if (!gone.ok) return gone;
        await releaseCredit(d.book, old, await d.book.order(client,
          `${client}-${STUDY}`));
      }
      const study = await d.book.order(client, `${client}-${STUDY}`);
      const free = study?.state === "paid"
        && (!study.creditedTo || study.creditedTo === id);
      let creditFils = free ? Math.min(study.grossFils,
        draft.grossFils) : 0;
      // a payment page already made for the same sum stays this order's:
      // a payment on it must still find the order
      const owed = draft.grossFils - creditFils;
      const carried = picked && picked === had?.service
        && had.package ? { package: had.package } : {};
      const next = { ...draft, ...carried, ...(picked
        ? { service: picked } : tierServices(t!)) } as Order;
      const samePage = had?.session
        && had.grossFils - had.creditFils === owed
        && had.pages?.[had.session] === pageKey(next);
      // every page made for anything else, or for another sum, is closed
      // with the provider first, so that no old page takes money
      let closed = had?.closedPages ?? [];
      const made = had ? keyed(had) : undefined;
      for (const page of made ? openPages(made) : []) {
        if (made!.pages?.[page] === pageKey(next)
          && (page !== had!.session || samePage)) continue;
        if (!(await d.pay.expire?.(page))?.ok) {
          return refuse("payment-page-open", "Your payment page could "
            + "not be closed. Finish paying there, or try again.");
        }
        closed = [...closed, page];
      }
      // the credit is taken before the order is written: of two orders
      // chosen at once, one gets it and the other asks the full sum
      if (creditFils > 0 && study
        && !await d.book.claimCredit(client, study.id, id)) creditFils = 0;
      const open = had?.session && samePage
        ? { session: had.session } : {};
      const order: Order = { ...draft, id, client, period, ...open,
        ...(picked ? { service: picked } : tierServices(t!)), creditFils,
        ...(creditFils > 0 && study ? { creditFrom: study.id } : {}),
        ...(closed.length ? { closedPages: closed } : {}),
        ...carried, ...(made?.pages ? { pages: made.pages } : {}),
        ...(had?.differs ? { differs: had.differs } : {}),
        ...await movedPlan(client, period.start, id),
        state: "awaiting-payment", notices: had?.notices ?? [],
        createdAt: d.now().toISOString() };
      // chosen elsewhere meanwhile: its page must not be written over
      const now = await d.book.order(client, id);
      if (now?.session !== had?.session || now?.state === "paid") {
        if (old) await unclaim(d.book, old, id);
        return refuse("payment-page-open", "This order changed while you "
          + "were choosing. Try again.");
      }
      await d.book.saveOrder(order).catch(async (e) => {
        if (old) await unclaim(d.book, old, id);
        // a credit claimed for an order never written is given back
        if (creditFils > 0 && study && !study.creditedTo) {
          await d.book.claimCredit(client, study.id, id, true);
        }
        throw e;
      });
      await d.opened?.(client, order);
      // credit is money taken: nothing starts while something is owed
      const covered = creditFils === order.grossFils
        && !(await stillOwed(d, order));
      if (covered) await settleByCredit(client, id);
      // the pick opens the matching job, named by this order (4lm)
      const job = picked ? await d.book.openJob(client, id, picked,
        `Your ${picked}`) : null;
      // covered by credit: its work starts as a verified payment's does,
      // once its job stands; a failed start is made good by the runner
      if (covered) await startPaid(d, client, id);
      return { ok: true, order: (await d.book.order(client, id))!,
        ...(job ? { job } : {}), watchedBy: marketingStepAgent("payment") };
    },
    /** What the client still owes this order, for the call-back. */
    owed: async (order: Order) => order.tier === STUDY
      ? undefined : stillOwed(d, order),
    /** Called before a client's answer or form changes: the open page
     * of that service is closed, or the change is not taken. */
    closePage: (client: string, service?: string) =>
      closePages(d, client, service),
    stampPackage: (client: string, id: string, pkg: 1 | 2) =>
      stampPackage(d, client, id, pkg),
    /** Whether the order may be paid now, or the code that says it
     * waits (LEDGER 4re): used by the page before it shows a button. */
    async payState(client: string, id: string):
    Promise<R<object> & { short?: number }> {
      const o = await d.book.order(client, id);
      if (!o) return refuse("no-order", "No such order.");
      if (o.state === "paid") return paidAlready();
      if (o.replacedBy) return replaced();
      if (o.held) return refuse("paid-waiting", o.held.why);
      const r = await priceOfJob(o);
      // the pages hide the pay button then, so the team hears from here
      if (!r.ok && r.code === "no-price") await d.unpriced?.(client, o);
      return r.ok ? { ok: true } : r;
    },
    async pay(client: string, id: string,
      urls: { success: string; cancel: string }):
    Promise<R<{ url: string; watchedBy: MarketingStepAgent }>> {
      const o = await d.book.order(client, id);
      const a = o && await d.book.account(client);
      if (!o || !a) return refuse("no-order", "No such order.");
      if (o.state === "paid") return paidAlready();
      if (o.replacedBy) return replaced();
      if (o.held) return refuse("paid-waiting", o.held.why);
      const priced = await priceOfJob(o);
      if (!priced.ok) {
        if (priced.code === "no-price") await d.unpriced?.(client, o);
        return priced;
      }
      const p = priced.order;
      const due = p.grossFils - p.creditFils;
      // nothing to charge, a practice order at 0 (5ca) or one the study
      // credit covers: it opens with no provider called
      if (due === 0) {
        await d.book.amend(client, id, { lines: p.lines,
          netFils: p.netFils, grossFils: p.grossFils,
          creditFils: p.creditFils });
        const free = await settleByCredit(client, id);
        if (!free.ok) return free;
        await startPaid(d, client, id);
        return { ok: true, url: urls.success,
          watchedBy: marketingStepAgent("payment") };
      }
      // a page that failed or ran out is not handed out again
      const failures = p.notices
        .filter((n) => n.kind === "payment-failed").length;
      const r = await d.pay.create({ client, period: p.id,
        email: a.email, idempotencyKey: `${p.id}:${due}`
          + (failures ? `:${failures}` : "")
          + (p.closedPages?.length ? `:c${p.closedPages.length}` : ""),
        amount: due, successUrl: urls.success,
        cancelUrl: urls.cancel, lines: p.creditFils > 0
          ? [{ description: `${p.tier} ${p.period.start}, after the credit `
            + "for the study fee", quantity: 1, unit: due }]
          : [...p.lines.map((l) => ({ description: l.description,
            quantity: l.quantity, unit: l.unitFils }))] });
      if (!r.ok) return r;
      // only what paying owns is written: an order that changed while
      // the page was made never gets it, and that page is closed
      const sum = (x: Order) => x.grossFils - x.creditFils;
      let lost: "paid" | "replaced" | "changed" | undefined;
      await d.book.amend(client, id, (now) => {
        lost = now.state === "paid" || now.held ? "paid"
          : now.replacedBy ? "replaced"
          : pageKey(now) !== pageKey(o) || sum(now) !== sum(o)
            ? "changed" : undefined;
        const pages = { ...now.pages, [r.session]: pageKey(p) };
        // a lost page is on record as closed: its money buys no work
        return lost ? { pages, closedPages: [...(now.closedPages ?? []),
          r.session], ...(now.session === r.session
          ? { session: undefined } : {}) }
          : { lines: p.lines, netFils: p.netFils, grossFils: p.grossFils,
            creditFils: p.creditFils, session: r.session, pages,
            state: "awaiting-payment" as const };
      });
      if (lost) {
        await d.pay.expire?.(r.session);
        if (lost === "paid") return paidAlready();
        return lost === "replaced" ? replaced() : refuse("payment-page-open",
          "Your order changed while the payment page was made. Try again.");
      }
      return { ok: true, url: r.url,
        watchedBy: marketingStepAgent("payment") };
    },
  };
}
