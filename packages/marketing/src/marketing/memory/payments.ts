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
  /** The provider reverses part of a charge by its own act (a
   * chargeback), as it reports it. Not a port call: we never refund or
   * credit (LEDGER 4no); this only lets a test see the report. */
  providerReverses(providerRef: string, amount: string): void;
  /** Whether the provider can hold at all (default yes, 7 days). */
  holdSupport(days: number | null): void;
  /** How many charges really happened. */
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
  let window: number | null = 7;
  const hold = async (client: string, i: { idempotencyKey: string;
    cardRef: string; amount: string }) =>
    once(client, i.idempotencyKey, `a|${i.cardRef}|${i.amount}`,
      async (): Promise<Memo> => {
        if ((queue.shift() ?? "succeed") === "fail") {
          return { code: "declined", keep: false };
        }
        const ch = MarketingProviderCharge.parse({ client,
          providerRef: `ch_${(++n).toString(36)}`, amount: i.amount,
          state: "authorised", refundedAmount: "0.00",
          idempotencyKey: i.idempotencyKey, at: await at() });
        charges.set(ch.providerRef, ch);
        byKey.set(`${client}|${i.idempotencyKey}`, ch.providerRef);
        return { charge: ch, keep: true };
      });
  /** A follow-up on a held charge: take it, or let it go. */
  const follow = async (client: string, kind: "capture" | "release",
    i: { idempotencyKey: string; providerRef: string; amount?: string }) =>
    once(client, i.idempotencyKey, `${kind}|${i.providerRef}|${i.amount}`,
      async (): Promise<Memo> => {
        const ch = charges.get(i.providerRef);
        if (!ch) return { code: "not-found", keep: false };
        if (ch.client !== client) {
          return { code: "client-mismatch", keep: false };
        }
        const want = kind === "capture" ? "succeeded" : "released";
        if (ch.state === want) return { charge: ch, keep: true };
        if (ch.state !== "authorised" || (i.amount !== undefined
          && i.amount !== ch.amount)) {
          return { code: "not-held", keep: false };
        }
        ch.state = want;
        if (kind === "capture") effects++;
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
    authorise: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone holds");
      }
      const x = shapes([i?.idempotencyKey], [i?.cardRef]);
      if (x) return x;
      if (window === null) return marketingRefuse("no-hold",
        "this provider cannot hold a payment");
      if (!MarketingPositiveMoney.safeParse(i.amount).success) {
        return bad("amount");
      }
      if (cards.get(i.cardRef) !== client) {
        return marketingRefuse("not-found", "no such card for this client");
      }
      return hold(client, i);
    },
    captureHold: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone captures");
      }
      const x = shapes([i?.idempotencyKey], [i?.providerRef]);
      return x ?? follow(client, "capture", i);
    },
    releaseHold: async (cap, client, i) => {
      if (!marketingHolds(cap, "billing")) {
        return marketingRefuse("not-permitted", "billing alone lets go");
      }
      const x = shapes([i?.idempotencyKey], [i?.providerRef]);
      return x ?? follow(client, "release", i);
    },
    holdWindow: async () => window === null ? marketingRefuse("no-hold",
      "this provider cannot hold a payment") : marketingOk({ days: window }),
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
      providerReverses: (ref, amount) => {
        const ch = charges.get(ref);
        const want = marketingMoneyToFils(amount);
        const have = ch ? marketingMoneyToFils(ch.amount) : null;
        if (!ch || want === null || have === null
          || marketingMoneyToFils(ch.refundedAmount)! + want > have) {
          throw new Error("no such charge, or more than it holds");
        }
        ch.refundedAmount = marketingFilsToMoney(
          marketingMoneyToFils(ch.refundedAmount)! + want)!;
        if (ch.refundedAmount === ch.amount) ch.state = "refunded";
      },
      holdSupport: (days) => { window = days; },
      effects: () => effects,
      hold: () => {
        let release = () => {};
        holds.push(new Promise<void>((r) => { release = r; }));
        return release;
      } } };
}
