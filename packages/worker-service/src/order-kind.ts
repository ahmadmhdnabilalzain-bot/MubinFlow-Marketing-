// What an order job is made of: its record, its kind, its one message
// door and the spend rule before a paid step.
import { TEAM_QUEUE } from "@payroll/contract";
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";
import { timeLeft } from "./order-timing";
import * as say from "./order-texts";
import type { Waiting } from "./order-waiting";
import type { JobResult, WebsiteOrderPorts } from "./types";

export type OrderRecord = {
  step: string; since: string; done?: boolean;
  /** When the step really began (the run's own clock), for the build
   * bar's time left; `since` is the scheduler's tick time. */
  began?: string;
  /** The automatic steps still to come, as the flow counted them
   * (a static site has no motion step), for the build bar. */
  ahead?: string[];
  /** Who the order waits for, and why; absent while it works. */
  waiting?: Waiting;
  /** A pick may still be changed until then (4rn): the order waits. */
  until?: string;
  /** The alarm a held run waits on; absent: not held. */
  held?: { alarm: string; matter: string; clock?: boolean;
    since?: string; tries?: number; woken?: boolean; stopped?: boolean;
    goOns?: number;
    said?: string;
    /** Released by a "go on": held again, its row opens again. */
    released?: boolean }[];
  /** Closed by the scheduler after 30 silent days: no step runs. */
  closed?: boolean;
};

const NOT_A_PAYMENT =
  /^(premake|held-by-read-back|missing-tool)/;

/** What differs between one kind of order and another: where its
 * record is kept, its door, and which steps are the client's or paid. */
export type OrderKind = { record: string; ports: WebsiteOrderPorts;
  isClient: (step: string) => boolean; paid: readonly string[];
  /** The words the client reads; absent: the website's own. */
  words?: Pick<typeof say, "working" | "needsYou" | "finished">;
  /** Milliseconds now, for timing a step; absent: the real clock. */
  now?: () => number };

export const tell = (e: JobEnv, client: string, key: string, at: string,
  kind: string, w: say.Words, link?: string) =>
  queueClientMessage(e, { client, key, kind, at, ...w,
    ...(link ? { link } : {}) });

const paymentUnread = async (e: JobEnv, client: string) =>
  (await e.records.list<{ status?: string }>(TEAM_QUEUE,
    `${client}/cannot-read/payment/`)).some((m) => m.value.status === "open");

/** A paid step is held until the spend rule lets it through; `begin`
 * is called only when the step's run really starts. */
export async function guarded(e: JobEnv, k: OrderKind, client: string,
  order: string, step: string, at: string,
  begin?: () => Promise<void>): Promise<JobResult> {
  const p = k.ports;
  if (k.paid.includes(step)) {
    const m = await p.maySpend(client, order, step);
    // a pre-make refusal (4tr, the pause) or a hold on the signed brief
    // (read-back, open questions) is no payment the client owes: the
    // client is told nothing here
    if (!m.ok && NOT_A_PAYMENT.test(m.reason)) {
      return { ok: false, code: "not-connected", message: m.reason };
    }
    if (!m.ok) {
      // a payment record of theirs waits for a person: we say nothing of
      // paid or not paid until it is looked at
      if (!await paymentUnread(e, client)) await tell(e, client, `order/${
        order}/payment/${step}`, at, "stage",
        (k.words ?? say).needsYou("payment", await timeLeft(e, [step])));
      return { ok: false, code: "not-connected", message: m.reason };
    }
  }
  await begin?.();
  return p.run(client, order, step, at);
}

export const keep = (e: JobEnv, k: OrderKind, rk: string,
  rec: OrderRecord, waiting: Waiting) =>
  e.records.put(k.record, rk, { ...rec, waiting });
