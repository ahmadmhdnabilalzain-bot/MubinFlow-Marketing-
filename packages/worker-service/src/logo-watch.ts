// What the scheduler's due rules (LEDGER 4rg) need to know of a logo
// order, read from its events: whether it waits on the client, since
// when, whether it is paid or approved, and the revision rounds used.
// Fact corrections are not rounds (4rl). The close marks the order's
// record closed, so the order job runs no further step.
import { marketingClientLine } from "@payroll/contract";
import { logoState, openFact, roundsUsed, CLIENT_STEPS, type LogoEvent }
  from "./logo-order";
import type { LogoEvents } from "./logo-ports";
import type { ServiceRecords } from "./records";

type Words = { en: string; ar: string };
export type LogoFacts = { order: string; paid: boolean; waiting: boolean;
  owes?: Words; waitingSince: string; lastClientActionAt: string;
  approved: boolean; roundsUsed: number; lastRoundAt?: string };

// each reads after "we need you to" and "we asked you to"
const ASK = (step: string, fact?: string): Words =>
  step === "facts" ? marketingClientLine("logo-watch.facts", {
    items: marketingClientLine(
      `order.fact.${fact!.toLowerCase().replaceAll(" ", "-")}`).en })
<<<<<<< HEAD
    : marketingClientLine(`logo-watch.${step === "brief-approval"
      ? "brief-confirm" : step}`);
||||||| merged common ancestors
    : step === "brief-approval" ? marketingClientLine("order.confirm-brief")
    : marketingClientLine(`logo-watch.${step}`);
=======
    : marketingClientLine(`logo-watch.${step}`);
>>>>>>> origin/claude/w-fourth-join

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
          waiting: asks,
          ...(asks ? { owes: ASK(st.step, openFact(list)) } : {}),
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
