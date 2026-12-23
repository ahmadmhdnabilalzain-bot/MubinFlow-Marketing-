// What a stranger may hold or send through a client's pages: no address
// or second line in a name, a modest count, and only a few orders or
// bookings open for one phone, mailbox, address or connection.
import { createHash } from "node:crypto";
import type { Booking } from "@payroll/marketing-site-booking";
import type { Cart, Order } from "@payroll/marketing-site-shop";

export const MOST_OF_ONE = 10;
const OPEN_EACH = 2, OPEN_FROM = 3;

const TOPS = "com|net|org|ae|io|ru|cn|co|info|biz|xyz|top|link|me|example";
const LINK = new RegExp(`://|www\\.|[\\p{L}\\d-]+\\.(?:${TOPS})\\b`, "iu");
const CONTROL = /[\u0000-\u001f\u007f\u2028\u2029]/;

export const plainWords = (v: string): boolean =>
  !CONTROL.test(v) && !LINK.test(v);

export const contactOk = (v: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[\d ()-]{7,20}$/.test(v);

export const smallCart = (c: Cart): boolean =>
  c.lines.every((l) => l.qty <= MOST_OF_ONE);

export const fromOf = (client: string, ip: string): string =>
  createHash("sha256").update(`${client}/${ip}`).digest("hex").slice(0, 16);

const flat = (v: string) => v.toLowerCase().replace(/\s+/g, " ").trim();

export function ordersFull(all: Order[], b: { phone: string;
  email?: string; address: string }, from: string): boolean {
  const open = all.filter((o) => o.state === "awaiting-payment"
    && !o.confirmedAt);
  const same = [(o: Order) => o.buyer.phone === b.phone,
    (o: Order) => !!b.email && o.buyer.email === b.email,
    (o: Order) => flat(o.buyer.address) === flat(b.address)];
  return same.some((is) => open.filter(is).length >= OPEN_EACH)
    || open.filter((o) => o.from === from).length >= OPEN_FROM;
}

export function bookingsFull(all: Booking[], contact: string, from: string,
  now: number): boolean {
  const open = all.filter((b) => b.status !== "cancelled"
    && !b.confirmedAt && b.end > now);
  return open.filter((b) => flat(b.contact) === flat(contact)).length
    >= OPEN_EACH || open.filter((b) => b.from === from).length >= OPEN_FROM;
}
