// The ads form as the client's own page saves it (LEDGER 4gr, 4hn).
// Before payment a changed form voids the yes, so nothing is paid on
// it. After payment a lower budget binds at once; a higher one holds the
// old figure until the client's new yes.
import { isDeepStrictEqual } from "node:util";
import { marketingFormChanged } from "@payroll/marketing/marketing";
import {
  parseMarketingAdsForm, type MarketingAdsForm,
} from "@payroll/contract";
import { formInForce, keepAgreed, waitsForYes } from "./ads-agreed";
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

/** A changed form: the brief shows it, and before payment the old yes
 * is void and the open page closed. All of it is done before the form
 * is written, so a failure leaves the form as it was and the next save
 * does it all again. */
async function changed(h: ProdHost, client: string, order: string,
  was: MarketingAdsForm, next: MarketingAdsForm, close: ClosePage) {
  const r = await orderOf(h, client, order);
  if (!r) return undefined;
  const aed = next.adBudget.monthlyAed;
  if (r.record.state === "paid") {
    // what they agreed is kept before the form is written over
    if (r.record.briefYes) await keepAgreed(h, was);
    await lowered(h, client, order, aed);
  }
  else if (r.record.session !== undefined) {
    const shut = await close(client, order);
    if (!shut.ok) {
      return { ok: false as const, code: shut.code, why: shut.message };
    }
  }
  await marketingFormChanged(h.ports.store, { client, order,
    fields: adsFieldsOf(next), at: h.time.iso() });
  return undefined;
}

/** The open payment page's closer, of the sign-up service. */
export type ClosePage = (client: string, order: string) =>
  Promise<{ ok: true } | { ok: false; code: string; message: string }>;

/** The form the fields would be saved as, for what differs. */
function formOfFields(was: MarketingAdsForm, fields: unknown) {
  const p = parseMarketingAdsForm(fields);
  if (!p.ok) return undefined;
  const { monthlyAdBudgetAed: monthlyAed, tier, ...i } = p.input;
  const { destination: _d, accounts: _a, ...kept } = was;
  return { ...kept, platforms: i.platforms, goal: i.goal,
    emirates: i.emirates, languages: i.languages,
    adBudget: { ...was.adBudget, monthlyAed },
    package: { ...was.package, tier },
    ...(i.destination ? { destination: i.destination } : {}),
    ...(i.accounts ? { accounts: i.accounts } : {}) } as MarketingAdsForm;
}

/** A first form filed after the chat's yes was not in that brief: the
 * yes is asked again, or its budget could never be agreed. */
async function unseen(h: ProdHost, client: string, order: string,
  fields: unknown) {
  const r = await orderOf(h, client, order);
  const p = parseMarketingAdsForm(fields);
  if (!p.ok || !r?.record.briefYes || r.record.adYes
    || r.record.state === "paid") return;
  const { monthlyAdBudgetAed, ...i } = p.input;
  await marketingFormChanged(h.ports.store, { client, order,
    fields: { ...i, monthlyAdBudgetAed }, at: h.time.iso() });
}

/** A first save with no yes yet is only kept. */
export async function adsFormSaved(h: ProdHost, client: string,
  order: string, fields: unknown, close: ClosePage) {
  const forms = adsFormStore(h.db, h.time.iso);
  const was = await forms.read(order);
  const next = was?.client === client
    ? formOfFields(was, fields) : undefined;
  if (next && !isDeepStrictEqual(adsFieldsOf(was!), adsFieldsOf(next))) {
    const refused = await changed(h, client, order, was!, next, close);
    if (refused) return refused;
  } else if (!was) await unseen(h, client, order, fields);
  return forms.save(client, order, fields);
}

/** What the page says of the budget, never a bare "saved". */
export async function adsBudgetStanding(h: ProdHost, client: string,
  order: string) {
  const form = await adsFormStore(h.db, h.time.iso).read(order);
  const r = await orderOf(h, client, order);
  if (!r || form?.client !== client) return undefined;
  const typed = form.adBudget.monthlyAed;
  const agreed = r.record.adYes?.aed;
  if (r.record.state === "paid" && agreed !== undefined) {
    const inForce = await formInForce(h, form, !!r.record.briefYes);
    if (waitsForYes(form, inForce)) return { say: "waits" as const,
      aed: Math.min(agreed, typed, inForce.adBudget.monthlyAed), typed };
  }
  if (r.record.state !== "paid") {
    return { say: r.record.briefYes ? "agreed" as const
      : "notAgreed" as const, aed: typed, typed };
  }
  if (agreed === undefined) return { say: "none" as const, aed: 0, typed };
  return { say: typed > agreed ? "higher" as const : "inForce" as const,
    aed: Math.min(agreed, typed), typed };
}
