// A scripted payment provider: charges succeed, fail or time out as
// told, and no idempotency key acts twice, even for calls made at the
// same moment: the key is claimed before the act. A timeout is a
// charge made whose answer was lost: a retry with the key finds it.
// A declined charge may be tried again with the same key.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import {
  MarketingPaymentEvent, MarketingPositiveMoney, MarketingProviderCharge,
} from "@payroll/contract";
import {
  marketingFilsToMoney, marketingMoneyToFils,
} from "@payroll/engine/marketing";
import {
  marketingCopy, marketingGuard, marketingHolds, marketingOk,
  marketingRefuse, type MarketingClock, type MarketingPayments,
  type MarketingPaymentsCode,
} from "../ports";

/** What the next new charge does. */
export type MarketingPaymentOutcome = "succeed" | "fail" | "timeout";

/** The hands of the demo provider, for tests only. */
export interface MarketingPaymentHands {
  /** Queues outcomes for the next new charges; default is succeed. */
  script(outcomes: MarketingPaymentOutcome[]): void;
  /** Signs an event as the provider would. */
  signEvent(payload: string): string;
  /** How many charges and refunds really happened. */
  effects(): number;
}

type Charge = MarketingProviderCharge;
type Memo = { code?: MarketingPaymentsCode; charge?: Charge;
  keep: boolean; timedOut?: boolean };
type Slot = { shape: string; done: Promise<Memo> };

const digits = (s: string) => (s.match(/\d/g) ?? []).length;
/** Text that could be a card number: eleven digits or more, however
 * they are spaced. */
const cardLike = (s: string) => digits(s) >= 11;
const REF = /^[A-Za-z0-9_-]{4,80}$/;
const text = (v: unknown): v is string => typeof v === "string";

function check(...inputs: unknown[]) {
  if (!inputs.every(text)) {
    return marketingRefuse("invalid-input", "text was expected");
  }
  if ((inputs as string[]).some(cardLike)) {
    return marketingRefuse("card-number-refused",
      "only the provider's reference is kept, never a card number");
  }
  return null;
}

const keyOk = (k: unknown) => text(k) && k.length >= 8 && k.length <= 120;
const bad = (m: string) => marketingRefuse("invalid-input", m);

/** Makes a demo provider; `test` holds its hands. */
export function marketingDemoPayments(clock: MarketingClock):
{ port: MarketingPayments; test: MarketingPaymentHands } {
  const secret = randomBytes(32);
  const queue: MarketingPaymentOutcome[] = [];
  const cards = new Map<string, string>();
  const charges = new Map<string, Charge>();
  const slots = new Map<string, Slot>();
  let effects = 0, n = 0;
  const sign = (p: string) =>
    createHmac("sha256", secret).update(p).digest("hex");
  const at = async () => {
    const t = await clock.now();
    return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
  };
  const answer = (m: Memo, replay: boolean) =>
    m.code && !(replay && m.timedOut)
      ? marketingRefuse(m.code, `the provider said ${m.code}`)
      : marketingOk({ charge: marketingCopy(m.charge!) });
  const once = async (client: string, key: string, shape: string,
    make: () => Promise<Memo>) => {
    const k = `${client}|${key}`, old = slots.get(k);
    if (old) {
      if (old.shape !== shape) return bad("the key was used for another call");
      return answer(await old.done, true);
    }
    const done = make();
    slots.set(k, { shape, done });
    const m = await done;
    if (!m.keep) slots.delete(k);
    return answer(m, false);
  };
  const charge = async (client: string,
    i: { idempotencyKey: string; cardRef: string; amount: string }) =>
    once(client, i.idempotencyKey, `c|${i.cardRef}|${i.amount}`,
      async (): Promise<Memo> => {
        const out = queue.shift() ?? "succeed";
        if (out === "fail") return { code: "declined", keep: false };
        effects++;
        const ch = MarketingProviderCharge.parse({ client,
          providerRef: `ch_${(++n).toString(36)}`, amount: i.amount,
          state: "succeeded", refundedAmount: "0.00",
          idempotencyKey: i.idempotencyKey, at: await at() });
        charges.set(ch.providerRef, ch);
        return out === "timeout"
          ? { code: "timeout", charge: ch, keep: true, timedOut: true }
          : { charge: ch, keep: true };
      });
  const refund = async (client: string, ch: Charge,
    i: { idempotencyKey: string; providerRef: string; amount: string }) =>
    once(client, i.idempotencyKey, `r|${i.providerRef}|${i.amount}`,
      async (): Promise<Memo> => {
        const have = marketingMoneyToFils(ch.amount)!;
        const gone = marketingMoneyToFils(ch.refundedAmount)!;
        const want = marketingMoneyToFils(i.amount)!;
        if (want > have - gone) return { code: "invalid-input", keep: false };
        effects++;
        ch.refundedAmount = marketingFilsToMoney(gone + want)!;
        if (gone + want === have) ch.state = "refunded";
        return { charge: ch, keep: true };
      });
  const port: MarketingPayments = {
    saveCard: async (client, input) => {
      const x = check(input?.providerRef);
      if (x) return x;
      if (!REF.test(input.providerRef)) return bad("not a provider reference");
      const cardRef = `card_${(++n).toString(36)}`;
      cards.set(cardRef, client);
      return marketingOk({ cardRef });
    },
    charge: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone charges");
      }
      const x = check(i?.idempotencyKey, i?.cardRef);
      if (x) return x;
      if (!keyOk(i.idempotencyKey)
        || !MarketingPositiveMoney.safeParse(i.amount).success) {
        return bad("key or amount");
      }
      if (cards.get(i.cardRef) !== client) {
        return marketingRefuse("not-found", "no such card for this client");
      }
      return charge(client, i);
    },
    refund: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone refunds");
      }
      const x = check(i?.idempotencyKey, i?.providerRef);
      if (x) return x;
      if (!keyOk(i.idempotencyKey)
        || !MarketingPositiveMoney.safeParse(i.amount).success) {
        return bad("key or amount");
      }
      const ch = charges.get(i.providerRef);
      if (!ch) return marketingRefuse("not-found", "no such charge");
      if (ch.client !== client) {
        return marketingRefuse("client-mismatch", "another client's charge");
      }
      return refund(client, ch, i);
    },
    readCharge: async (client, ref) => {
      const x = check(ref);
      if (x) return x;
      const ch = charges.get(ref);
      if (!ch) return marketingRefuse("not-found", "no such charge");
      if (ch.client !== client) {
        return marketingRefuse("client-mismatch", "another client's charge");
      }
      return marketingOk({ charge: marketingCopy(ch) });
    },
    verifyEvent: async (payload, signature) => {
      if (!text(payload) || !text(signature)) return bad("text was expected");
      const want = Buffer.from(sign(payload)), got = Buffer.from(signature);
      if (want.length !== got.length || !timingSafeEqual(want, got)) {
        return marketingRefuse("bad-signature", "not signed by the provider");
      }
      try {
        const e = MarketingPaymentEvent.safeParse(
          { ...JSON.parse(payload), verified: true });
        return e.success ? marketingOk({ event: e.data }) : bad("not an event");
      } catch {
        return bad("not an event");
      }
    },
  };
  return { port: marketingGuard(port, "invalid-input"),
    test: { script: (o) => { queue.push(...o); }, signEvent: sign,
      effects: () => effects } };
}
