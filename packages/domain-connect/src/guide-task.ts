// A provider with no guide gets one made for it (LEDGER 4mb): when the
// client's provider has no checked guide, a guide task opens on the
// job. The client reads one plain sentence until a guide made from the
// provider's own help pages has been checked; a general guide never
// goes out. Only checked guides are kept, under the operator's own
// client, and served for the next client.
import type { MarketingGuideTask } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { marketingProviderId, marketingSetupGuide } from "./guide";
import type { Guide, Lang } from "./guide-types";

/** The two rounds the drafter and the checker get (LEDGER 4mb). */
export const MARKETING_GUIDE_ROUNDS = 2;

/** What the client reads while their guide is made or held. The
 * Arabic is fixed text: it is served only once the Arabic gate has
 * passed it (LEDGER 4me); until then the English stands. */
export const MARKETING_GUIDE_SENTENCES = {
  preparing: { en: "Your set-up guide for this provider is being "
    + "prepared. We will show it here as soon as it has been checked.",
  ar: "يجري إعداد دليل الإعداد الخاص بمزوّدك. سنعرضه هنا فور التحقق "
    + "منه." },
  held: { en: "Your set-up guide is taking longer than expected. Our "
    + "team is looking at it and will write to you here.",
  ar: "إعداد دليلك يستغرق وقتًا أطول من المتوقع. فريقنا يتابعه وسيكتب "
    + "إليك هنا." },
} as const;

const PROBE = [{ type: "A" as const, name: "@", value: "192.0.2.1",
  ttl: 3600 }, { type: "CNAME" as const, name: "www",
  value: "site.host.test", ttl: 3600 }];

/** The guides built and checked so far, for `GuideOptions.extra`. A
 * record that is not checked, built and valid is not returned. */
export async function marketingKeptGuides(env: MarketingJobEnv,
  operator: string): Promise<Guide[]> {
  const all = await env.store.list(operator, "provider-guide");
  if (!all.ok) return [];
  return all.records.map((r) => r.record)
    .filter((g) => g.checked && g.built === true) as Guide[];
}

export type NeedGuide = { state: "ready" | "preparing" | "held";
  text: string };

/** The plain sentence for a state, in the client's language. */
export const marketingGuideSentence = (state: "preparing" | "held",
  lang: Lang, arabicOk = false): string =>
  MARKETING_GUIDE_SENTENCES[state][lang === "ar" && arabicOk ? "ar"
    : "en"];

/** The client's provider has no guide: open the task that makes one.
 * Called when `marketingSetupGuide` refuses "guide needed for ...";
 * it does nothing if a checked guide already serves the provider, and
 * opens one task for the provider on the job, however often it is
 * asked. */
export async function marketingNeedGuide(env: MarketingJobEnv,
  operator: string, client: string, job: string, provider: string,
  domain: string, lang: Lang = "en", arabicOk = false):
  Promise<MarketingAnswer<NeedGuide, string>> {
  const kept = await marketingKeptGuides(env, operator);
  const r = marketingSetupGuide(provider, domain, PROBE, "en",
    { extra: kept });
  if (r.ok) return marketingOk({ state: "ready" as const, text: "" });
  if (!/^guide needed for|not yet checked/.test(r.refusal)) {
    return marketingRefuse("not-a-guide-case", r.refusal);
  }
  const providerId = marketingProviderId(provider);
  const key = `${job}/${providerId}`;
  const had = await env.store.get(client, "guide-task", key);
  if (had.ok) {
    const state = had.record.state === "held" ? "held" as const
      : "preparing" as const;
    return marketingOk({ state, text: marketingGuideSentence(state, lang,
      arabicOk) });
  }
  const task: MarketingGuideTask = { client, jobNumber: job,
    provider: provider.trim().slice(0, 80), providerId, domain,
    state: "drafting", rounds: 0, checks: [], openedAt: env.now() };
  const put = await env.store.create(client, "guide-task", task);
  if (!put.ok) return put;
  return marketingOk({ state: "preparing" as const,
    text: marketingGuideSentence("preparing", lang, arabicOk) });
}
