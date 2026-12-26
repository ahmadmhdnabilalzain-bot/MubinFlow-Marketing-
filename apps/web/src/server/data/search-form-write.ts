// The search order's form, filed from the client's page (LEDGER 5di):
// site, sector, UAE areas, goals. The checks and the writer are the
// host's own (host-prod), loaded by file address as Node loads it. A
// filed form is the client's own brief and read-back: it starts the
// search order, which the clock takes on once the payment is verified.
import { closeOpenPage } from "../pay-page";
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { moneyOf } from "./mine-money";
import { no, seatFor, yes, type Result } from "./common";

type Form = typeof import(
  "../../../../../packages/host-prod/src/search-form");
export type SearchFormInput = import(
  "../../../../../packages/host-prod/src/search-form").SearchFormInput;
export type SearchFiled = import(
  "../../../../../packages/host-prod/src/search-form").SearchForm;

/** The service id of the search package at sign-up. */
export const SEARCH_SERVICE = "search-optimisation";
const OWN = ["client-owner", "client-member"] as const;
const form = () => loadServer<Form>(
  "../../../../packages/host-prod/src/search-form.ts");

/** The seat's own client and one of its own search orders, or why not. */
async function mine(seat: Seat, order: string) {
  const client = seat.client;
  if (!client) return no("not-found", "this is for a client's own order");
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const m = await moneyOf(seat, client);
  const o = m.ok ? m.value.orders.find((x) => x.id === order
    && x.service === SEARCH_SERVICE) : undefined;
  if (!o) return no("not-found", "that order is not yours");
  return yes({ client, kit: s.value });
}

/** The client's own search orders, newest first. */
export async function searchOrdersOf(seat: Seat): Promise<string[]> {
  if (!seat.client) return [];
  const m = await moneyOf(seat, seat.client);
  return m.ok ? m.value.orders.filter((o) => o.service === SEARCH_SERVICE)
    .map((o) => o.id) : [];
}

/** The form already filed for one of the seat's own orders. */
export async function filedSearchForm(seat: Seat, order: string):
Promise<Result<SearchFiled | undefined>> {
  const o = await mine(seat, order);
  if (!o.ok) return o;
  const f = await form();
  const r = f.searchFormRecords(o.value.kit.prod);
  return yes(r ? await f.readSearchForm(r, o.value.client, order)
    : undefined);
}

/** Files the form once and starts the order from it. A refusal says
 * why in the host's own words and names the field at fault. */
export async function fileSearchForm(seat: Seat, order: string,
  input: SearchFormInput):
Promise<Result<SearchFiled> & { field?: string }> {
  const o = await mine(seat, order);
  if (!o.ok) return o;
  const f = await form();
  const r = f.searchFormRecords(o.value.kit.prod);
  if (!r) return no("not-connected", "the form cannot be kept yet");
  const open = await closeOpenPage(o.value.client, "search-optimisation");
  if (open) return no(open.code, open.message);
  const w = await f.fileSearchOrder(r, o.value.client, order, input);
  if (!w.ok) return { ...no(w.code, w.message),
    ...(w.field ? { field: w.field } : {}) };
  return yes(w.form);
}
