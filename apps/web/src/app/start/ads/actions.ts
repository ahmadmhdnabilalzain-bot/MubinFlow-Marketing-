"use server";
import { redirect } from "next/navigation";
import { marketingAdsFormFields } from "@payroll/contract";
import { kit } from "../../../server/host";
import { loadServer } from "../../../server/load";
import { requireSeat } from "../../../server/seat";
import { moneyOf } from "../../../server/data/mine-money";

type Saved = { ok: true } | { ok: false; code: string; why: string };
type Store = { save(client: string, order: string, fields: unknown):
  Promise<Saved> };
const ADS_FORM = "../../../../packages/host-prod/src/ads-form.ts";

/** Keeps the ads order form as the order's one record, through the
 * production host. A client keeps its own order only (one its sign-up
 * opened, checked first, then claimed in one insert); a form that is
 * not valid comes back with the first problem named. */
export async function saveAdsForm(form: FormData) {
  const seat = await requireSeat();
  const order = String(form.get("order") ?? "").trim();
  const back = (q: Record<string, string>) =>
    redirect(`/start/ads?${new URLSearchParams({ ...(order ? { order } : {}),
      ...q })}`);
  if (!seat.client || !order) return back({ error: "no-order" });
  // the order must be one of this client's own: an order id typed by
  // hand never claims another client's (nor a made-up one)
  const mine = await moneyOf(seat, seat.client);
  if (!mine.ok || !mine.value.orders.some((o) => o.id === order)) {
    return back({ error: "not-yours", why: "that order is not yours" });
  }
  const prod = (await kit()).prod;
  if (!prod) return back({ error: "no-host" });
  // the id comes from a hidden field: only an order the client's own
  // sign-up opened may take a record, checked before anything is written
  const own = await prod.ports.store.get(seat.client, "signup-order", order);
  if (!own.ok) return back({ error: "not-yours",
    why: "this order is not one of yours" });
  // loaded by file address, as the host is: never bundled
  const m = await loadServer<{ adsFormStore(db: unknown,
    now: () => string): Store }>(ADS_FORM);
  const r = await m.adsFormStore(prod.db, prod.time.iso).save(seat.client,
    order, marketingAdsFormFields(form));
  if (!r.ok) return back({ error: r.code, why: r.why });
  return back({ saved: "1" });
}
