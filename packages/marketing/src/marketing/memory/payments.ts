// A scripted payment provider: charges succeed, fail or time out as
// told, and no idempotency key acts twice, even for calls made at the
// same moment: the key is claimed before the act. A timeout is a
// charge made whose answer was lost: a retry with the key finds it.
// A declined charge may be tried again with the same key.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import {
  MarketingPaymentEvent, MarketingPositiveMoney, MarketingProviderCharge,
  marketingLooksLikeCardNumber,
} from "@payroll/contract";
import {
  marketingFilsToMoney, marketingMoneyToFils,
} from "@payroll/engine/marketing";
import {
  marketingCopy, marketingGuard, marketingHolds, marketingIsKey,
  marketingIsRef, marketingOk,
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
  /** Makes the next charge slow: it waits until the returned function
   * is called, and nothing exists at the provider before. */
  hold(): () => void;
}

type Charge = MarketingProviderCharge;
type Memo = { code?: MarketingPaymentsCode; charge?: Charge;
  keep: boolean; timedOut?: boolean };
type Slot = { shape: string; done: Promise<Memo> };

const text = (v: unknown): v is string => typeof v === "string";

/** Ids and keys are checked by shape, and a card number has none. */
function shapes(keys: unknown[], refs: unknown[]) {
  return keys.every(marketingIsKey) && refs.every(marketingIsRef)
    ? null : marketingRefuse("invalid-input", "a key or a reference "
      + "is not in its shape");
}
const bad = (m: string) => marketingRefuse("invalid-input", m);

/** Makes a demo provider; `test` holds its hands. */
export function marketingDemoPayments(clock: MarketingClock):
{ port: MarketingPayments; test: MarketingPaymentHands } {
  const secret = randomBytes(32);
  const queue: MarketingPaymentOutcome[] = [];
  const cards = new Map<string, string>();
  const charges = new Map<string, Charge>();
  const slots = new Map<string, Slot>();
  const byKey = new Map<string, string>();
  const holds: Promise<void>[] = [];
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
        const wait = holds.shift();
        if (wait) await wait;
        effects++;
        const ch = MarketingProviderCharge.parse({ client,
          providerRef: `ch_${(++n).toString(36)}`, amount: i.amount,
          state: "succeeded", refundedAmount: "0.00",
          idempotencyKey: i.idempotencyKey, at: await at() });
        charges.set(ch.providerRef, ch);
        byKey.set(`${client}|${i.idempotencyKey}`, ch.providerRef);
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
      if (text(input?.providerRef)
        && marketingLooksLikeCardNumber(input.providerRef)) {
        return marketingRefuse("card-number-refused",
          "only the provider's reference is kept, never a card number");
      }
      const x = shapes([], [input?.providerRef]);
      if (x) return x;
      const cardRef = `card_${(++n).toString(36)}`;
      cards.set(cardRef, client);
      return marketingOk({ cardRef });
    },
    charge: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone charges");
      }
      const x = shapes([i?.idempotencyKey], [i?.cardRef]);
      if (x) return x;
      if (!MarketingPositiveMoney.safeParse(i.amount).success) {
        return bad("amount");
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
      const x = shapes([i?.idempotencyKey], [i?.providerRef]);
      if (x) return x;
      if (!MarketingPositiveMoney.safeParse(i.amount).success) {
        return bad("amount");
      }
      const ch = charges.get(i.providerRef);
      if (!ch) return marketingRefuse("not-found", "no such charge");
      if (ch.client !== client) {
        return marketingRefuse("client-mismatch", "another client's charge");
      }
      return refund(client, ch, i);
    },
    readCharge: async (client, ref) => {
      const x = shapes([], [ref]);
      if (x) return x;
      const ch = charges.get(ref);
      if (!ch) return marketingRefuse("not-found", "no such charge");
      if (ch.client !== client) {
        return marketingRefuse("client-mismatch", "another client's charge");
      }
      return marketingOk({ charge: marketingCopy(ch) });
    },
    readByKey: async (client, key) => {
      if (!marketingIsKey(key)) return bad("a key in its shape");
      const ref = byKey.get(`${client}|${key}`);
      const ch = ref === undefined ? undefined : charges.get(ref);
      return ch ? marketingOk({ charge: marketingCopy(ch) })
        : marketingRefuse("not-found", "nothing was charged under it");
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
      effects: () => effects,
      hold: () => {
        let release = () => {};
        holds.push(new Promise<void>((r) => { release = r; }));
        return release;
      } } };
}
