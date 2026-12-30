"use server";
import { closeOpenPage } from "../../../server/pay-page";
import { redirect } from "next/navigation";
import { marketingAdsFormFields } from "@payroll/contract";
import { kit } from "../../../server/host";
import { loadServer } from "../../../server/load";
import { signWords } from "../../../server/signed-words";
import { requireSeat } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import { moneyOf } from "../../../server/data/mine-money";

type Saved = { ok: true } | { ok: false; code: string; why: string };
<<<<<<< HEAD
type Store = { save(client: string, order: string, fields: unknown,
  beforeChange: (was: unknown, now: unknown) =>
    Promise<{ code: string; why: string } | undefined>): Promise<Saved> };
const ADS_FORM = "../../../../packages/host-prod/src/ads-form.ts";
const ADS_TILL = "../../../../packages/host-prod/src/ads-checkout.ts";
||||||| merged common ancestors
type Store = { save(client: string, order: string, fields: unknown):
  Promise<Saved> };
const ADS_FORM = "../../../../packages/host-prod/src/ads-form.ts";
=======
const ADS_PAGE = "../../../../packages/host-prod/src/ads-form-page.ts";
>>>>>>> origin/claude/w-fourth-join

/** The most characters of typed words an address carries safely. */
const CARRIED = 6000;

/** What the client typed, carried back so a refused form is not
 * emptied. A value goes back whole or not at all: an empty box is seen,
 * a cut address is not. */
function keepTyped(u: URLSearchParams, f: FormData) {
  let left = CARRIED;
  for (const [k, v] of f) {
    // the word that film and video are the same is for the link it was
    // given with: never carried back beside a link that may be changed
    if (k === "youtube-film-same") continue;
    if (k === "order" || k.startsWith("$") || typeof v !== "string"
      || v === "") continue;
    const size = new URLSearchParams([[k, v]]).toString().length;
    if (size > left) continue;
    left -= size;
    u.append(k, v);
  }
}

/** Keeps the ads order form as the order's one record, through the
 * production host. A client keeps its own order only (one its sign-up
 * opened, checked first, then claimed in one insert); a form that is
 * not valid comes back with the first problem named. */
export async function saveAdsForm(form: FormData) {
  const seat = await requireSeat();
  const order = String(form.get("order") ?? "").trim();
  const back = (q: Record<string, string>, typed = false) => {
    // a reason is signed: the page shows no other words from its address
    const u = new URLSearchParams({ ...(order ? { order } : {}), ...q,
      ...(q.why ? { sig: signWords(q.why) } : {}) });
    if (typed) keepTyped(u, form);
    return redirect(`/start/ads?${u}`);
  };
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
  const session = (own.record as { session?: string } | undefined)?.session;
  // loaded by file address, as the host is: never bundled
<<<<<<< HEAD
  const m = await loadServer<{ adsFormStore(db: unknown,
    now: () => string): Store }>(ADS_FORM);
  const till = await loadServer<{ adsPageMustClose(h: unknown,
    client: string, was: unknown, now: unknown): Promise<boolean> }>(ADS_TILL);
  const client = seat.client;
  const r = await m.adsFormStore(prod.db, prod.time.iso).save(client,
    order, marketingAdsFormFields(form), async (was, now) => {
      if (!session || !await till.adsPageMustClose(prod, client, was, now)) {
        return undefined;
      }
      const open = await closeOpenPage(client, "paid-social");
      return open && { code: open.code, why: open.message };
    });
  if (!r.ok) return back({ error: r.code, why: r.why }, true);
||||||| merged common ancestors
  const m = await loadServer<{ adsFormStore(db: unknown,
    now: () => string): Store }>(ADS_FORM);
  const r = await m.adsFormStore(prod.db, prod.time.iso).save(seat.client,
    order, marketingAdsFormFields(form));
  if (!r.ok) return back({ error: r.code, why: r.why }, true);
=======
  const m = await loadServer<{ adsFormSaved(h: unknown, client: string,
    order: string, fields: unknown, close: (c: string, o: string) =>
    Promise<unknown>): Promise<Saved> }>(ADS_PAGE);
  const r = await m.adsFormSaved(prod, seat.client, order,
    marketingAdsFormFields(form),
    async (c, o) => (await signupWorld()).closePage(c, o));
  if (!r.ok) {
    return back({ error: r.code, why: r.why,
      ...(form.get("youtube-film-same") ? { again: "film" } : {}) }, true);
  }
>>>>>>> origin/claude/w-fourth-join
  return back({ saved: "1" });
}
