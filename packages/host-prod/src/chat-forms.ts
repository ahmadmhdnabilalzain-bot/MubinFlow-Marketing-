// The intake chat's port over the order forms (LEDGER 5di, 5dp): the
// same records and the same checks as the form pages, so the pay door
// and the makers read one thing whichever way it was answered.
import {
  ADS_EMIRATES, ADS_GOALS, ADS_LANGUAGES, ADS_NEEDS, ADS_PLATFORMS,
  ADS_TIERS, MarketingAdsFormInput,
} from "@payroll/contract";
import type { MarketingFormPort }
  from "@payroll/marketing/marketing";
import { adsFieldsOf } from "./ads-checkout";
import { adsFormStore } from "./ads-form";
import type { ProdHost } from "./build";
import {
  checkSearchForm, readSearchForm, searchFormRecords, SEARCH_AREAS,
  SEARCH_FORM, SEARCH_GOALS, SEARCH_SECTORS, type SearchFormInput,
} from "./search-form";
import {
  checkSocialForm, fileSocialAnswers, readSocialForm, socialFormRecords,
  SOCIAL_GOALS, SOCIAL_PLATFORMS, type SocialFormInput,
} from "./social-form";

const one = (xs: readonly string[]) => xs.join(" | ");

const ASKS: Record<string, () => string> = {
  "organic-social": () => `platforms: [{platform: ${
    one(SOCIAL_PLATFORMS)}, handle}]; goal: ${one(SOCIAL_GOALS)}; `
    + "package: 1 (12 pieces a month) | 2 (24); languages: [en, ar]",
  "search-optimisation": () => `site; sector: ${one(SEARCH_SECTORS)}; `
    + `areas (1 to 5): [${one(SEARCH_AREAS)}]; goals (1 to 3): [${
      one(SEARCH_GOALS)}]; languages: [en, ar]`,
  "paid-social": () => `platforms: [{platform: ${one(ADS_PLATFORMS)
  }}]; goal: ${one(ADS_GOALS)}; emirates: [${one(ADS_EMIRATES)}]; `
    + `languages: [${one(ADS_LANGUAGES)}]; monthlyAdBudgetAed: a whole `
    + `number; tier (the package): ${one(ADS_TIERS)}; destination (Meta, for `
    + "enquiries or bookings): {kind: instant-form, pageId, formId, "
    + `link}; accounts: {${ADS_NEEDS.map((n) =>
      `"${n.field}" for ${n.platform}`).join(", ")}, "youtube-film-same" `
    + "(yes, or no-file while the file is not added)}",
};

const searchInput = (f: Record<string, unknown>) => ({ site: "",
  sector: "", areas: [], goals: [], languages: [],
  ...f }) as SearchFormInput;
const socialInput = (f: Record<string, unknown>) => ({ platforms: [],
  goal: "", package: 0, ...f }) as SocialFormInput;

const FAULTS: Record<string,
  (f: Record<string, unknown>) => string | undefined> = {
    "organic-social": (f) => {
      const c = checkSocialForm(socialInput(f));
      if (!c.ok) return c.message;
      // no work starts without it (5bf): asked before the link
      return c.form.answers.languages ? undefined
        : "languages: ask which: en, ar or both";
    },
    "search-optimisation": (f) => {
      const c = checkSearchForm(searchInput(f));
      return c.ok ? undefined : c.message;
    },
    "paid-social": (f) => {
      const c = MarketingAdsFormInput.safeParse(f);
      // the pay door needs the package (CHOOSE_PACKAGE): asked here
      if (c.success) {
        return c.data.tier ? undefined
          : `tier: ask which package: ${one(ADS_TIERS)}`;
      }
      const i = c.error.issues[0]!;
      return `${i.path.join(".")}: ${i.message}`;
    },
  };

type Host = Pick<ProdHost, "db" | "time"> | undefined;

/** Where each service's form is read and written. */
function doors(prod: Host) {
  const social = socialFormRecords(prod);
  const search = searchFormRecords(prod);
  const ads = prod ? adsFormStore(prod.db, prod.time.iso) : undefined;
  return {
    "organic-social": social && {
      filed: async (c: string, o: string) =>
        await readSocialForm(social, c, o) !== undefined,
      file: async (c: string, o: string, f: Record<string, unknown>) =>
        fileSocialAnswers(social, c, o, socialInput(f)) },
    "search-optimisation": search && {
      filed: async (c: string, o: string) =>
        await readSearchForm(search, c, o) !== undefined,
      file: async (c: string, o: string, f: Record<string, unknown>) => {
        const checked = checkSearchForm(searchInput(f));
        if (!checked.ok) return checked;
        await search.put(SEARCH_FORM, `${c}/${o}`, checked.form);
        return { ok: true as const };
      } },
    "paid-social": ads && {
      held: async (c: string, o: string) => {
        const f = await ads.read(o);
        return f?.client === c ? adsFieldsOf(f) : undefined;
      },
      filed: async (c: string, o: string) =>
        (await ads.read(o))?.client === c,
      file: async (c: string, o: string, f: Record<string, unknown>) => {
        const kept = await ads.save(c, o, f);
        return kept.ok ? { ok: true as const }
          : { ok: false as const, message: kept.why };
      } },
  } as const;
}

export function chatFormsPort(prod: Host): MarketingFormPort {
  const at = doors(prod);
  const of = (s: string) => at[s as keyof typeof at];
  return {
    asks: (s) => of(s) ? ASKS[s]?.() : undefined,
    fault: (s, f) => FAULTS[s]?.(f),
    held: async (c, o, s) => s === "paid-social"
      ? at["paid-social"]?.held(c, o) : undefined,
    filed: async (c, o, s) => await of(s)?.filed(c, o) ?? false,
    file: async (c, o, s, f) => {
      const door = of(s);
      if (!door) return { ok: false, message: "no form is kept here" };
      const w = await door.file(c, o, f);
      return w.ok ? { ok: true }
        : { ok: false, message: "message" in w ? String(w.message) : "" };
    },
  };
}
