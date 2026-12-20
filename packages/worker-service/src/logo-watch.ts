// What the scheduler's due rules (LEDGER 4rg) need to know of a logo
// order, read from its events: whether it waits on the client, since
// when, whether it is paid or approved, and the revision rounds used.
// Fact corrections are not rounds (4rl). The close marks the order's
// record closed, so the order job runs no further step.
import { logoState, roundsUsed, CLIENT_STEPS, type LogoEvent }
  from "./logo-order";
import type { LogoEvents } from "./logo-ports";
import type { ServiceRecords } from "./records";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/worker-service-logo-watch.json";
const arIn = marketingArabicIn("worker-service-logo-watch", arGroup);

type Words = { en: string; ar: string };
export type LogoFacts = { order: string; paid: boolean; waiting: boolean;
  owes?: Words; waitingSince: string; lastClientActionAt: string;
  approved: boolean; roundsUsed: number; lastRoundAt?: string };

const ASK: Record<string, Words> = {
  "intake": { en: "answer our questions about your business",
    ar: arIn("k001", "answer our questions about your business") },
  "brief-confirm": { en: "confirm your brief",
    ar: arIn("k002", "confirm your brief") },
  "payment": { en: "complete your payment",
    ar: arIn("k003", "complete your payment") },
  "pick": { en: "pick your logo", ar: arIn("k004", "pick your logo") },
  "review": { en: "approve your logo kit or tell us what to change",
    ar: arIn("k005", "approve your logo kit or tell us what to change") },
};

const stamp = (e: LogoEvent | undefined, fallback: string) =>
  e && "at" in e ? e.at : fallback;

/** The facts of every open order of a client. `since` is when the
 * order began to wait at its present step (the job's own record). */
export function logoOrderWatch(ev: LogoEvents, records: ServiceRecords,
  now: () => string) {
  return {
    async facts(client: string): Promise<LogoFacts[]> {
      const out: LogoFacts[] = [];
      for (const order of await ev.orders(client)) {
        const seen = await records.get<{ step: string; since: string;
          closed?: boolean }>("logo-order", `${client}/${order}`);
        if (!seen || seen.closed) continue;
        const list = await ev.list(client, order);
        const st = logoState(list, now());
        const asks = !st.done && (CLIENT_STEPS as readonly string[])
          .includes(st.step);
        const rounds = list.filter((e) => e.kind === "revision-asked"
          && e.matter === "taste");
        out.push({ order, paid: list.some((e) => e.kind === "paid"),
          waiting: asks, ...(asks ? { owes: ASK[st.step]! } : {}),
          waitingSince: seen.since, lastClientActionAt: seen.since,
          approved: list.some((e) => e.kind === "accepted"),
          roundsUsed: roundsUsed(list),
          ...(rounds.length ? { lastRoundAt: stamp(rounds.at(-1),
            seen.since) } : {}) });
      }
      return out;
    },
    async close(client: string, order: string, at: string) {
      const key = `${client}/${order}`;
      const seen = await records.get<{ step: string; since: string }>(
        "logo-order", key);
      await records.put("logo-order", key, { ...(seen ?? { step:
        "closed", since: at }), closed: true });
    },
  };
}
