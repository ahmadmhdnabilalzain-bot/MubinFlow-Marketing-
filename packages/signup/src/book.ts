// The records of sign-up, orders, payment and invoices, behind one
// interface. `memoryBook` is the scripted one; the PostgreSQL host
// gives another, and its unique keys are the ones noted here.
import type { Acceptance } from "./terms";
import type { Order } from "./order";
import type { Invoice } from "./invoice";

export type Client = {
  id: string; business: string; email: string; acceptance: Acceptance;
  createdAt: string;
};
export type PeriodState = "awaiting-payment" | "payment-failed" | "paid";
export type Period = {
  id: string; client: string; month: string; order: Order;
  state: PeriodState; session?: string;
  /** Who said the period is paid without the provider: the operator. */
  markedBy?: string; paidAt?: string; invoice?: string;
};
export type Notice = {
  client: string; period: string; kind: "payment-failed" | "paid";
  text: string; at: string;
};

export interface Book {
  /** A running number for an invoice: unique for (issuer, year). */
  nextNumber(issuer: string, year: number): number;
  /** True the first time an event id is claimed, false after. */
  claimEvent(id: string): boolean;
  clients: Map<string, Client>;
  periods: Map<string, Period>;
  invoices: Map<string, Invoice>;
  notices: Notice[];
  /** Verified e-mails waiting for a business name and acceptance. */
  verified: Map<string, string>;
}

export function memoryBook(): Book {
  const counters = new Map<string, number>();
  const events = new Set<string>();
  return {
    nextNumber(issuer, year) {
      const k = `${issuer}/${year}`;
      const n = (counters.get(k) ?? 0) + 1;
      counters.set(k, n);
      return n;
    },
    claimEvent(id) {
      if (events.has(id)) return false;
      events.add(id);
      return true;
    },
    clients: new Map(), periods: new Map(), invoices: new Map(),
    notices: [], verified: new Map(),
  };
}
