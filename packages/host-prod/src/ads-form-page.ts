// The ads form as the client's own page saves it (LEDGER 4gr, 4hn).
// Before payment a changed form voids the yes, so nothing is paid on
// it. After payment a lower budget binds at once; a higher one holds the
// old figure until the client's new yes.
import { isDeepStrictEqual } from "node:util";
import { marketingFormChanged } from "@payroll/marketing/marketing";
import type { MarketingAdsForm } from "@payroll/contract";
import { adsFieldsOf } from "./ads-checkout";
import { adsFormStore } from "./ads-form";
import type { ProdHost } from "./build";

async function orderOf(h: ProdHost, client: string, order: string) {
  const r = await h.ports.store.get(client, "signup-order", order);
  if (!r.ok && r.code !== "not-found") throw new Error(r.message);
  return r.ok ? r : undefined;
}

/** The client's own save of a lower figure is the figure in force. */
async function lowered(h: ProdHost, client: string, order: string,
  aed: number) {
  const r = await orderOf(h, client, order);
  const yes = r?.record.adYes;
  if (!r || !yes || aed >= yes.aed) return;
  const w = await h.ports.store.replace(client, "signup-order", {
    ...r.record, adYes: { ...yes, aed, at: h.time.iso(), by: client } },
  r.version);
  if (!w.ok) throw new Error(w.message);
}

async function changed(h: ProdHost, client: string, order: string,
  form: MarketingAdsForm) {
  const r = await orderOf(h, client, order);
  if (!r) return;
  const paid = r.record.state === "paid";
  const aed = form.adBudget.monthlyAed;
  // after payment only a higher figure needs a new yes; a brief still
  // waiting for one is brought up to date as well
  if (paid && aed <= (r.record.adYes?.aed ?? 0)) {
    await lowered(h, client, order, aed);
    if (r.record.briefYes) return;
  }
  await marketingFormChanged(h.ports.store, { client, order,
    fields: adsFieldsOf(form), at: h.time.iso() });
}

/** The open payment page's closer, of the sign-up service. */
export type ClosePage = (client: string, order: string) =>
  Promise<{ ok: true } | { ok: false; code: string; message: string }>;

/** A changed form closes the unpaid order's page first; a page that
 * cannot be closed keeps the old form, and says so. */
export async function adsFormSaved(h: ProdHost, client: string,
  order: string, fields: unknown, close: ClosePage) {
  const forms = adsFormStore(h.db, h.time.iso);
  const was = await forms.read(order);
  const saved = await forms.save(client, order, fields);
  if (!saved.ok || (was && isDeepStrictEqual(adsFieldsOf(was),
    adsFieldsOf(saved.record)))) return saved;
  const r = await orderOf(h, client, order);
  // with no earlier form nothing could be paid: there is no page
  if (was && r && r.record.state !== "paid") {
    const shut = await close(client, order);
    if (!shut.ok) {
      await forms.save(client, order, adsFieldsOf(was));
      return { ok: false as const, code: shut.code, why: shut.message };
    }
  }
  await changed(h, client, order, saved.record);
  return saved;
}

/** What the page says of the budget, never a bare "saved". */
export async function adsBudgetStanding(h: ProdHost, client: string,
  order: string) {
  const form = await adsFormStore(h.db, h.time.iso).read(order);
  const r = await orderOf(h, client, order);
  if (!r || form?.client !== client) return undefined;
  const typed = form.adBudget.monthlyAed;
  const agreed = r.record.adYes?.aed;
  if (r.record.state !== "paid") {
    return { say: r.record.briefYes ? "agreed" as const
      : "notAgreed" as const, aed: typed, typed };
  }
  if (agreed === undefined) return { say: "none" as const, aed: 0, typed };
  return { say: typed > agreed ? "higher" as const : "inForce" as const,
    aed: Math.min(agreed, typed), typed };
}
