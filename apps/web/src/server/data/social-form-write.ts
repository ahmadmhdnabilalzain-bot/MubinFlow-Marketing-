// The content order's form, filed from the client's page (SOC-17, LEDGER
// 4uk, 4ul): which platforms and handles, the preset goal, package 1 or
// 2. The checks and the writer are the host's own (host-prod), loaded
// by file address as Node loads it, never bundled; this file holds the
// seat checks and the order check. The record holds no price (4ro).
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { moneyOf } from "./mine-money";
import { no, seatFor, yes, type Result } from "./common";

type Form = typeof import(
  "../../../../../packages/host-prod/src/social-form");
export type FormInput = import(
  "../../../../../packages/host-prod/src/social-form").SocialFormInput;
export type Filed = import(
  "../../../../../packages/host-prod/src/social-form").SocialForm;

const OWN = ["client-owner", "client-member"] as const;
const form = () => loadServer<Form>(
  "../../../../packages/host-prod/src/social-form.ts");

/** The seat's own client and one of its own orders, or why not. */
async function mine(seat: Seat, order: string) {
  const client = seat.client;
  if (!client) return no("not-found", "this is for a client's own order");
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const m = await moneyOf(seat, client);
  if (!m.ok || !m.value.orders.some((o) => o.id === order)) {
    return no("not-found", "that order is not yours");
  }
  return yes({ client, kit: s.value });
}

/** The form already filed for an order of the seat's own client. */
export async function filedForm(seat: Seat, order: string):
Promise<Result<Filed | undefined>> {
  const o = await mine(seat, order);
  if (!o.ok) return o;
  const f = await form();
  const r = f.socialFormRecords(o.value.kit.prod);
  return yes(r ? await f.readSocialForm(r, o.value.client, order)
    : undefined);
}

/** The client's own orders, newest first, for the page to offer. */
export async function ordersOf(seat: Seat): Promise<string[]> {
  if (!seat.client) return [];
  const m = await moneyOf(seat, seat.client);
  return m.ok ? m.value.orders.map((o) => o.id) : [];
}

/** Files the form of one of the seat's own orders, once. Refusals
 * say why in the host's own words and name the platform at fault. */
export async function fileSocialForm(seat: Seat, order: string,
  input: FormInput): Promise<Result<Filed> & { field?: string }> {
  const o = await mine(seat, order);
  if (!o.ok) return o;
  const f = await form();
  const r = f.socialFormRecords(o.value.kit.prod);
  if (!r) return no("not-connected", "the form cannot be kept yet");
  const w = await f.writeSocialForm(r, o.value.client, order, input);
  return w.ok ? yes(w.form) : { ...no(w.code, w.message),
    ...(w.field ? { field: w.field } : {}) };
}
