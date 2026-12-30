import { getLocale, getTranslations } from "next-intl/server";
import {
  ADS_ACCOUNT_MINIMUM_NOTE, ADS_EMIRATES, ADS_GOALS, ADS_LANGUAGES,
  ADS_MEDIA, ADS_NEEDS,
  ADS_PLATFORMS, ADS_TIERS,
} from "@payroll/contract";
import { BASE_PATH } from "../../../lib/base-path";
import { fill } from "../../../lib/fill";
import { kit } from "../../../server/host";
import { loadServer } from "../../../server/load";
import { Submit } from "../../../components/client/submit";
import { Card, Frame } from "../../../components/signup/frame";
import { signedWords } from "../../../server/signed-words";
import { requireSeat } from "../../../server/seat";
import { appArabic } from "../../../lib/app-lines";
import { adsBuilders } from "../../../server/ads-builders";
import { saveAdsForm } from "./actions";
import { AdFiles } from "./files";
import { Needs } from "./needs";

// The words, in English and Arabic (plain Modern Standard Arabic);
// no price is shown anywhere (4ro).
const en = {
  title: "Manage my paid ads",
  lead: "Tell us where to advertise and what you want. You pay the "
    + "ad platforms yourself; our fee is a separate amount.",
  saved: "Saved. We have your ads form.",
  error: "The form could not be saved.",
  standing: {
    agreed: "Monthly ad budget agreed: AED {aed}. Nothing is spent "
      + "before you pay.",
    notAgreed: "AED {aed} a month is not agreed yet: say yes to your "
      + "brief in your ads chat, then pay.",
    inForce: "Monthly ad budget in force: AED {aed} a month.",
    higher: "The budget in force stays AED {aed}. To spend AED {typed} "
      + "a month, say yes to your updated brief in your ads chat.",
    waits: "Your change waits for your yes. Until you say yes to your "
      + "updated brief in your ads chat, your ads run as you agreed "
      + "before, at no more than AED {aed} a month.",
    none: "No ad budget is in force yet: nothing is spent until you say "
      + "yes to your brief in your ads chat.",
  },
  platforms: "Where should we advertise?",
  account: "Your ad account (leave empty if you have none)",
  goal: "What do you want most?",
  emirates: "Which emirates should the ads reach?",
  language: "Ad language",
  lawNote: "UAE consumer law (Federal Law 15 of 2020, article 26) asks "
    + "for Arabic in adverts to consumers, with other languages beside it. "
    + "This is not legal advice. The choice is yours.",
  budget: "Monthly ad budget in AED (paid by you to the platforms)",
  budgetNote: "This is your own money, spent on the ad platforms. "
    + "We never take it.",
  where: "For Facebook and Instagram enquiries or bookings (your own "
    + "Page and instant form)",
  leadPage: "Enquiries and bookings: your Facebook Page number",
  leadForm: "Enquiries and bookings: your instant form number",
  leadLink: "Enquiries and bookings: the page people go to (https://)",
  googleNote: "On Google your ad is a search ad that sends people to "
    + "your page. It promises no enquiry, booking or sale.",
  minimums: "The least your budget must give each platform: TikTok "
    + "AED 184 a day, LinkedIn AED 37 a day, Snapchat AED 5 a day, "
    + "Facebook and Instagram AED 2 a day, YouTube AED 19 a day.",
  accountMinimum: ADS_ACCOUNT_MINIMUM_NOTE,
  filesTop: "We write the ads. The pictures or films are yours: add "
    + "them here.",
  filesAdd: "Add a picture or film",
  logoAdd: "Add your logo, for YouTube",
  filmAdd: "Add the film file your YouTube link plays",
  filmAgain: "Please answer again whether your film file and your "
    + "YouTube link are the same film.",
  filesSending: "Sending {name}: {pct}%",
  filesDone: "{name} is added.",
  fileFor: Object.fromEntries(Object.entries(ADS_MEDIA).map(([p, r]) =>
    [p, `Your file for ${r.name}: ${r.needs}.`])),
  choose: "Choose",
  yes: "Yes",
  no: "No",
  needs: Object.fromEntries(ADS_NEEDS.map((n) =>
    [n.field, { ask: n.ask, help: n.help }])),
  tier: "Package",
  save: "Save my ads form",
  platform: { meta: "Facebook and Instagram", tiktok: "TikTok",
    google: "Google Search", youtube: "YouTube", snapchat: "Snapchat",
    linkedin: "LinkedIn", x: "X", reddit: "Reddit" },
  goals: { enquiries: "Enquiries", sales: "Sales", visits: "Visits",
    followers: "Followers", bookings: "Bookings",
    awareness: "Awareness" },
  emirate: { "abu-dhabi": "Abu Dhabi", dubai: "Dubai",
    sharjah: "Sharjah", ajman: "Ajman",
    "umm-al-quwain": "Umm Al Quwain", "ras-al-khaimah": "Ras Al Khaimah",
    fujairah: "Fujairah" },
  languages: { english: "English", "modern-standard-arabic":
    "Modern Standard Arabic", "emirati-arabic": "Emirati Arabic" },
  tiers: { start: "Start", grow: "Grow", everywhere: "Everywhere" },
};
const ar: typeof en = appArabic("app-start-ads", en);
const WORDS = { en, ar };

const ADS_PAGE = "../../../../packages/host-prod/src/ads-form-page.ts";

type Say = keyof (typeof en)["standing"];
/** The budget as the host holds it now, never read from the address. */
async function standing(client: string, order: string) {
  const prod = (await kit()).prod;
  if (!prod) return undefined;
  const m = await loadServer<{ adsBudgetStanding(h: unknown,
    client: string, order: string):
    Promise<{ say: Say; aed: number; typed: number } | undefined> }>(
    ADS_PAGE);
  return m.adsBudgetStanding(prod, client, order);
}

type Q = { order?: string; saved?: string; error?: string; why?: string }
  & Record<string, string | string[] | undefined>;
const box = "flex items-center gap-2 app-t-small";
const input = "app-focus rounded-app-control bg-app-sunken px-3 py-2 "
  + "w-full";

/** The ads order form: platforms with their ad accounts, the goal,
 * the emirates, the ad language, the client's own monthly ad budget
 * (typed by them, paid to the platforms) and the package, unpriced. */
export default async function AdsForm({ searchParams }:
  { searchParams: Promise<Q> }) {
  const seat = await requireSeat();
  const ready = await adsBuilders();
  const soon = (await getTranslations("me.setup"))("soon");
  const q = await searchParams;
  const w = WORDS[(await getLocale()) === "ar" ? "ar" : "en"];
  const was = (k: string) => [q[k] ?? []].flat()[0] ?? "";
  const had = (k: string, v: string) => [q[k] ?? []].flat().includes(v);
  const at = q.saved && seat.client && q.order
    ? await standing(seat.client, q.order) : undefined;
  return <Frame title={w.title} lead={w.lead}>
    {q.saved ? <p role="status" className="app-t-small">{w.saved}{" "}
      {at ? fill(w.standing[at.say], { aed: at.aed, typed: at.typed })
        : null}</p> : null}
    {q.error ? <p role="alert" dir="auto" className="app-t-small">
      {w.error} {signedWords(was("why"), was("sig"))}</p> : null}
    {was("again") === "film" ? <p role="alert" className="app-t-small">
      {w.filmAgain}</p> : null}
    <Card><form action={saveAdsForm} className="flex flex-col gap-5">
      <input type="hidden" name="order" value={q.order ?? ""} />
      <AdFiles base={BASE_PATH} w={w} logo={ready.has("youtube")} />
      <fieldset className="grid gap-3"><legend>{w.platforms}</legend>
        {ADS_PLATFORMS.map((p) => <div key={p}
          className="group/p grid gap-1">
          <label className={box}><input type="checkbox" name="platform"
            value={p} disabled={!ready.has(p)}
            defaultChecked={had("platform", p)} />{w.platform[p]}
            {ready.has(p) ? null : <span data-testid={`soon-${p}`}
              className="rounded-full bg-app-sunken px-2 text-xs">{soon}
            </span>}</label>
          <input name={`account-${p}`} dir="ltr" className={input}
            defaultValue={was(`account-${p}`)}
            placeholder={w.account} aria-label={`${w.platform[p]}: `
            + w.account} />
          {p === "google" && ready.has(p)
            ? <p className="app-t-small m-0">{w.googleNote}</p> : null}
          {ready.has(p) ? <Needs platform={p} w={w} was={was} /> : null}
          {ADS_MEDIA[p] && ready.has(p)
            ? <p className="app-t-small m-0 hidden
              group-has-[[name=platform]:checked]/p:block">{w.fileFor[p]}
            </p> : null}
        </div>)}
      </fieldset>
      <label className="grid gap-1">{w.goal}
        <select name="goal" required className={input}
          defaultValue={was("goal") || undefined}>
          {ADS_GOALS.map((g) => <option key={g} value={g}>{w.goals[g]}
          </option>)}</select></label>
      <fieldset className="grid gap-2"><legend>{w.emirates}</legend>
        {ADS_EMIRATES.map((e) => <label key={e} className={box}>
          <input type="checkbox" name="emirate" value={e}
            defaultChecked={had("emirate", e)} />
          {w.emirate[e]}</label>)}</fieldset>
      <fieldset className="grid gap-2"><legend>{w.language}</legend>
        <p className="app-t-small m-0" data-testid="law-note">{w.lawNote}</p>
        {ADS_LANGUAGES.map((l) => <label key={l} className={box}>
          <input type="checkbox" name="language" value={l}
            defaultChecked={had("language", l)} />
          {w.languages[l]}</label>)}</fieldset>
      <label className="grid gap-1">{w.budget}
        <input name="budget" inputMode="numeric" required dir="ltr"
          defaultValue={was("budget")} className={input} /></label>
      <p className="app-t-small m-0">{w.budgetNote}</p>
      <p className="app-t-small m-0">{w.minimums}</p>
      <p className="app-t-small m-0">{w.accountMinimum}</p>
      <fieldset className="grid gap-2"><legend>{w.where}</legend>
        {([["lead-page", w.leadPage], ["lead-form", w.leadForm],
          ["lead-link", w.leadLink]] as const).map(
          ([n, l]) => <label key={n} className="grid gap-1">{l}
            <input name={n} dir="ltr" className={input}
              defaultValue={was(n)} /></label>)}
      </fieldset>
      <label className="grid gap-1">{w.tier}
        <select name="tier" required className={input}
          defaultValue={was("tier")}>
          <option value="">{w.choose}</option>
          {ADS_TIERS.map((t) => <option key={t} value={t}>{w.tiers[t]}
          </option>)}</select></label>
      <Submit size="lg" block>{w.save}</Submit>
    </form></Card></Frame>;
}
