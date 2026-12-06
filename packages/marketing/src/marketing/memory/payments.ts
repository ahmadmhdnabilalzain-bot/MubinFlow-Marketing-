// A scripted payment provider: charges succeed, fail or time out as
// told, and no idempotency key acts twice. A timeout is a charge
// made whose answer was lost: a retry with the key finds it.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { MarketingPositiveMoney } from "@payroll/contract";
import {
  marketingCopy, marketingHolds, marketingOk, marketingRefuse,
  type MarketingClock, type MarketingPayments,
  type MarketingPaymentsCode, type MarketingProviderCharge,
} from "../ports";

/** What the next new charge does. */
export type MarketingPaymentOutcome = "succeed" | "fail" | "timeout";

/** The demo provider, with its script and a signer for events. */
export interface MarketingDemoPayments extends MarketingPayments {
  /** Queues outcomes for the next new charges; default is succeed. */
  script(outcomes: MarketingPaymentOutcome[]): void;
  /** Signs an event as the provider would. */
  signEvent(payload: string): string;
  /** How many charges and refunds really happened. */
  effects(): number;
}

const CARD_LIKE = (s: string) => (s.match(/\d/g) ?? []).length >= 12;
const REF = /^[A-Za-z0-9_-]{4,80}$/;
const KEY = /^.{8,120}$/;
const cents = (m: string) => Math.round(Number(m) * 100);
const money = (c: number) => (c / 100).toFixed(2);

type Memo = { code?: MarketingPaymentsCode; charge?: MarketingProviderCharge;
  shape: string };

/** Makes a demo provider. */
export function marketingDemoPayments(clock: MarketingClock):
MarketingDemoPayments {
  const secret = randomBytes(32);
  const queue: MarketingPaymentOutcome[] = [];
  const cards = new Map<string, string>();
  const charges = new Map<string, MarketingProviderCharge>();
  const memo = new Map<string, Memo>();
  let effects = 0, n = 0;
  const sign = (p: string) =>
    createHmac("sha256", secret).update(p).digest("hex");
  const at = async () => {
    const t = await clock.now();
    return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
  };
  const once = async (client: string, key: string, shape: string,
    make: () => Promise<Memo>) => {
    const k = `${client}|${key}`, old = memo.get(k);
    if (old) {
      if (old.shape !== shape) {
        return marketingRefuse("invalid-input", "key used for another call");
      }
      return answer(old);
    }
    const fresh = await make();
    // After a timeout the charge exists: a retry finds it.
    const { code, ...kept } = fresh;
    memo.set(k, code === "timeout" ? { ...kept, shape }
      : { ...fresh, shape });
    return answer(fresh);
  };
  const answer = (m: Memo) => m.code
    ? marketingRefuse(m.code, `the provider said ${m.code}`)
    : marketingOk({ charge: marketingCopy(m.charge!) });
  return {
    script: (o) => { queue.push(...o); },
    signEvent: sign,
    effects: () => effects,
    saveCard: async (client, { providerRef }) => {
      if (typeof providerRef !== "string") {
        return marketingRefuse("invalid-input", "a reference");
      }
      if (CARD_LIKE(providerRef)) {
        return marketingRefuse("card-number-refused",
          "only the provider's reference is kept, never a card number");
      }
      if (!REF.test(providerRef)) {
        return marketingRefuse("invalid-input", "not a provider reference");
      }
      const cardRef = `card_${(++n).toString(36)}`;
      cards.set(cardRef, client);
      return marketingOk({ cardRef });
    },
    charge: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone charges");
      }
      if (!KEY.test(i.idempotencyKey)
        || !MarketingPositiveMoney.safeParse(i.amount).success) {
        return marketingRefuse("invalid-input", "key or amount");
      }
      if (cards.get(i.cardRef) !== client) {
        return marketingRefuse("not-found", "no such card for this client");
      }
      return once(client, i.idempotencyKey, `c|${i.cardRef}|${i.amount}`,
        async () => {
          const out = queue.shift() ?? "succeed";
          if (out === "fail") return { code: "declined", shape: "" };
          effects++;
          const ch: MarketingProviderCharge = { client,
            providerRef: `ch_${(++n).toString(36)}`, amount: i.amount,
            state: "succeeded", refundedAmount: "0.00", at: await at() };
          charges.set(ch.providerRef, ch);
          return out === "timeout" ? { code: "timeout", charge: ch, shape: "" }
            : { charge: ch, shape: "" };
        });
    },
    refund: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone refunds");
      }
      const ch = charges.get(i.providerRef);
      if (!KEY.test(i.idempotencyKey)
        || !MarketingPositiveMoney.safeParse(i.amount).success) {
        return marketingRefuse("invalid-input", "key or amount");
      }
      if (!ch) return marketingRefuse("not-found", "no such charge");
      if (ch.client !== client) {
        return marketingRefuse("client-mismatch", "another client's charge");
      }
      return once(client, i.idempotencyKey, `r|${i.providerRef}|${i.amount}`,
        async () => {
          const room = cents(ch.amount) - cents(ch.refundedAmount);
          if (cents(i.amount) > room) {
            return { code: "invalid-input", shape: "" };
          }
          effects++;
          ch.refundedAmount = money(cents(ch.refundedAmount)
            + cents(i.amount));
          if (cents(ch.refundedAmount) === cents(ch.amount)) {
            ch.state = "refunded";
          }
          return { charge: ch, shape: "" };
        });
    },
    readCharge: async (client, ref) => {
      const ch = charges.get(ref);
      if (!ch) return marketingRefuse("not-found", "no such charge");
      if (ch.client !== client) {
        return marketingRefuse("client-mismatch", "another client's charge");
      }
      return marketingOk({ charge: marketingCopy(ch) });
    },
    verifyEvent: async (payload, signature) => {
      const want = Buffer.from(sign(payload)), got = Buffer.from(signature);
      if (want.length !== got.length || !timingSafeEqual(want, got)) {
        return marketingRefuse("bad-signature", "not signed by the provider");
      }
      try {
        const e = JSON.parse(payload) as Record<string, unknown>;
        if (typeof e.id !== "string" || typeof e.type !== "string") {
          return marketingRefuse("invalid-input", "not an event");
        }
        return marketingOk({ event: { id: e.id, type: e.type,
          ...(typeof e.providerRef === "string"
            ? { providerRef: e.providerRef } : {}) } });
      } catch {
        return marketingRefuse("invalid-input", "not an event");
      }
    },
  };
}
