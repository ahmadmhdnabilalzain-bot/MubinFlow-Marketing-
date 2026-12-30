// The ads order's form at the till (WLA-05, WLA-06, LEDGER 4un): an ads
// order is not paid until its form is filled, and a renewal begins with
// the form of the client's earlier ads order, as a content renewal
// begins with its package. Both are the sign-up flow's own hooks; the
// form itself is kept by `ads-form`. A form that no longer fits what the
// form asks today (a Meta goal with no destination) is not carried: the
// client is asked to fill it.
import {
  adsBudgetRefusal, adsGoalRefusal, adsMediaRefusal, adsNeedsRefusal,
  adsNameRefusal, adsOffRefusal,
  adsSiteRefusal,
  type MarketingAdsForm,
} from "@payroll/contract";
import type { ProdHost } from "./build";
import { adsDoorsOf } from "./ads-doors";
import { clientAssets } from "./ads-assets";
import { adsAnswerLost, adsFormStore } from "./ads-form";

export const ADS_SERVICE = "paid-social";

/** What the client reads when the form is not filled. */
export const FILL_THE_FORM = "Your ads order needs its form first: the "
  + "platforms you want, your goal, where in the UAE, the languages and "
  + "your own monthly ad budget. Fill it in, then pay.";

/** The package is chosen before payment. */
export const CHOOSE_PACKAGE = "Choose your package on your ads form, "
  + "save it, then pay.";

/** A saved form as the fields that would save it again. */
<<<<<<< HEAD
/** The form as its client filled it. */
export const fieldsOf = (f: MarketingAdsForm) => ({ platforms: f.platforms,
||||||| merged common ancestors
const fieldsOf = (f: MarketingAdsForm) => ({ platforms: f.platforms,
=======
export const adsFieldsOf = (f: MarketingAdsForm) => ({ platforms: f.platforms,
>>>>>>> origin/claude/w-fourth-join
  goal: f.goal, emirates: f.emirates, languages: f.languages,
  monthlyAdBudgetAed: f.adBudget.monthlyAed, tier: f.package.tier,
  destination: f.destination ?? null,
  ...(f.accounts ? { accounts: f.accounts } : {}) });

type Opened = { id: string; service?: string | undefined;
  createdAt: string };

/** The platforms this host has a campaign writer for, now. */
export const adsBuildable = async (h: ProdHost):
Promise<ReadonlySet<string>> =>
  new Set(Object.keys((await adsDoorsOf(h)).ports.writers));

/** Why a saved form would not be let to pay, or undefined: a form
 * saved before a rule is not paid for either. */
export async function adsPayFault(h: ProdHost, client: string,
  f: MarketingAdsForm): Promise<string | undefined> {
  const on = f.platforms.map((p) => p.platform);
  const own = await clientAssets(h).business(client);
  return adsGoalRefusal(f.goal, on)
    ?? adsNeedsRefusal(on, f.accounts)
    ?? adsBudgetRefusal(f.adBudget.monthlyAed, on)
    ?? adsOffRefusal(on, await adsBuildable(h))
    ?? adsSiteRefusal(on, f.goal, own.site)
    ?? adsNameRefusal(on, own.name)
    ?? adsMediaRefusal(on, await clientAssets(h).files(client));
}

/** True where saving `now` over `was` must close an open payment page:
 * an answer goes missing, or the change stops the form being payable. */
export async function adsPageMustClose(h: ProdHost, client: string,
  was: MarketingAdsForm, now: MarketingAdsForm): Promise<boolean> {
  if (adsAnswerLost(was, now)) return true;
  const fault = await adsPayFault(h, client, now);
  return fault !== undefined
    && fault !== await adsPayFault(h, client, was);
}

/** The sign-up flow's two hooks for the ads service. */
export function adsFormGate(h: ProdHost) {
  const forms = adsFormStore(h.db, h.time.iso);
  return {
    readyToPay: async (client: string, o: { id: string;
      service?: string | undefined }): Promise<string | undefined> => {
      if (o.service !== ADS_SERVICE) return undefined;
      const f = await forms.read(o.id);
      if (f?.client !== client) return FILL_THE_FORM;
<<<<<<< HEAD
      return adsPayFault(h, client, f);
||||||| merged common ancestors
      // a form saved before a rule is not paid for either
      const on = f.platforms.map((p) => p.platform);
      const own = await clientAssets(h).business(client);
      return adsGoalRefusal(f.goal, on)
        ?? adsNeedsRefusal(on, f.accounts)
        ?? adsBudgetRefusal(f.adBudget.monthlyAed, on)
        ?? adsOffRefusal(on, await adsBuildable(h))
        ?? adsSiteRefusal(on, f.goal, own.site)
        ?? adsNameRefusal(on, own.name)
        ?? adsMediaRefusal(on, await clientAssets(h).files(client));
=======
      // a form saved before a rule is not paid for either
      const on = f.platforms.map((p) => p.platform);
      const own = await clientAssets(h).business(client);
      return adsGoalRefusal(f.goal, on)
        ?? adsNeedsRefusal(on, f.accounts)
        ?? adsBudgetRefusal(f.adBudget.monthlyAed, on)
        ?? adsOffRefusal(on, await adsBuildable(h))
        ?? adsSiteRefusal(on, f.goal, own.site)
        ?? adsNameRefusal(on, own.name)
        ?? adsMediaRefusal(on, await clientAssets(h).files(client))
        ?? (f.package.tier === null ? CHOOSE_PACKAGE : undefined);
>>>>>>> origin/claude/w-fourth-join
    },
    opened: async (client: string, o: Opened): Promise<void> => {
      if (o.service !== ADS_SERVICE || await forms.read(o.id)) return;
      const all = await h.ports.store.list(client, "signup-order",
        (x) => x.service === ADS_SERVICE && x.id !== o.id
          && x.createdAt <= o.createdAt);
      const before = (all.ok ? all.records.map((r) => r.record) : [])
        .sort((a, b) => a.createdAt < b.createdAt ? 1 : -1);
      for (const x of before) {
        const f = await forms.read(x.id);
        if (f?.client !== client) continue;
        // an earlier form that no longer fits is left: the client fills
        await forms.save(client, o.id, adsFieldsOf(f));
        return;
      }
    },
  };
}
