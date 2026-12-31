// The small rules of the sign-up flow: a client's folder name, the
// mobile number, the service picked and a job's one price.
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import type { Order } from "./book";

export const slug = (s: string) => s.toLowerCase().normalize("NFKD")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

/** A guard on the name, well above any registered one (4za). */
export const BUSINESS_NAME_MAX = 300;

/** A UAE mobile number as +9715xxxxxxxx, or null: it is written
 * 05x, 5x, 9715x, +9715x or 009715x, with spaces or dashes. */
export function normalMobile(raw: string): string | null {
  const d = raw.trim().replace(/[\s\-().]/g, "");
  const m = /^(?:\+971|00971|971|0)?(5\d{8})$/.exec(d);
  return m ? `+971${m[1]}` : null;
}

/** The service a client picked at sign-up: none, one of the
 * services on offer, or "bad". */
export function serviceOf(s: string | undefined) {
  if (s === undefined) return undefined;
  const hit = MARKETING_SIGNUP_SERVICES.find((x) => x === s);
  return hit ?? "bad";
}

/** An order at a job's one full price (LEDGER 4re): one line. */
export function atJobPrice(o: Order, netFils: number): Order {
  return { ...o, lines: [{ kind: "service",
    description: `Your ${o.service}, full price`, quantity: 1,
    unitFils: netFils, netFils }], netFils, grossFils: netFils };
}

/** The order of a named service: one line at its full price. */
export function serviceDraft(service: NonNullable<Order["service"]>,
  netFils: number) {
  const { lines, grossFils } = atJobPrice({ service } as Order, netFils);
  return { service, lines, netFils, grossFils };
}
