import { getLocale } from "next-intl/server";
import {
  ADS_EMIRATES, ADS_GOALS, ADS_LANGUAGES, ADS_PLATFORMS, ADS_SALES_EVENTS,
  ADS_TIERS,
} from "@payroll/contract";
import { Submit } from "../../../components/client/submit";
import { Card, Frame } from "../../../components/signup/frame";
import { requireSeat } from "../../../server/seat";
import { saveAdsForm } from "./actions";

// The words, in English and Arabic (plain Modern Standard Arabic);
// no price is shown anywhere (4ro).
const en = {
  title: "Manage my paid ads",
  lead: "Tell us where to advertise and what you want. You pay the "
    + "ad platforms yourself; our fee is a separate amount.",
  saved: "Saved. We have your ads form.",
  error: "The form could not be saved.",
  platforms: "Where should we advertise?",
  account: "Your ad account (leave empty if you have none)",
  goal: "What do you want most?",
  emirates: "Which emirates should the ads reach?",
  language: "Ad language",
  budget: "Monthly ad budget in AED (paid by you to the platforms)",
  budgetNote: "This is your own money, spent on the ad platforms. "
    + "We never take it.",
  where: "For Facebook and Instagram ads, fill in the one that matches "
    + "your goal (they are your own Page, pixel and app)",
  leadPage: "Enquiries and bookings: your Facebook Page number",
  leadForm: "Enquiries and bookings: your instant form number",
  leadLink: "Enquiries and bookings: the page people go to (https://)",
  pixel: "Sales: your pixel number",
  pixelEvent: "Sales: the event to count",
  appId: "App installs: your app number",
  appStore: "App installs: the store",
  appUrl: "App installs: the store page (https://)",
  tier: "Package",
  tierOpen: "Decide later",
  save: "Save my ads form",
  platform: { meta: "Facebook and Instagram", tiktok: "TikTok",
    google: "Google and YouTube", snapchat: "Snapchat",
    linkedin: "LinkedIn", x: "X", pinterest: "Pinterest" },
  goals: { enquiries: "Enquiries", sales: "Sales", visits: "Visits",
    followers: "Followers", bookings: "Bookings", installs: "App installs",
    awareness: "Awareness" },
  emirate: { "abu-dhabi": "Abu Dhabi", dubai: "Dubai",
    sharjah: "Sharjah", ajman: "Ajman",
    "umm-al-quwain": "Umm Al Quwain", "ras-al-khaimah": "Ras Al Khaimah",
    fujairah: "Fujairah" },
  languages: { english: "English", "modern-standard-arabic":
    "Modern Standard Arabic", "emirati-arabic": "Emirati Arabic" },
  tiers: { start: "Start", grow: "Grow", everywhere: "Everywhere" },
};
const ar: typeof en = {
  title: "إدارة إعلاناتي المدفوعة",
  lead: "أخبرنا أين تريد الإعلان وماذا تريد. أنت تدفع لمنصات الإعلان "
    + "بنفسك، وأتعابنا مبلغ منفصل.",
  saved: "تم الحفظ. وصلنا نموذج إعلاناتك.",
  error: "تعذر حفظ النموذج.",
  platforms: "أين نعلن لك؟",
  account: "حسابك الإعلاني (اتركه فارغاً إن لم يكن لديك)",
  goal: "ما الذي تريده أكثر؟",
  emirates: "أي الإمارات يجب أن تصلها الإعلانات؟",
  language: "لغة الإعلان",
  budget: "ميزانية الإعلان الشهرية بالدرهم (تدفعها أنت للمنصات)",
  budgetNote: "هذا مالك الخاص ينفق على منصات الإعلان. لا نأخذه أبداً.",
  where: "لإعلانات فيسبوك وإنستغرام، املأ ما يناسب هدفك (صفحتك "
    + "وبكسل موقعك وتطبيقك أنت)",
  leadPage: "استفسارات وحجوزات: رقم صفحتك على فيسبوك",
  leadForm: "استفسارات وحجوزات: رقم نموذجك الفوري",
  leadLink: "استفسارات وحجوزات: الصفحة التي يذهب إليها الناس (https://)",
  pixel: "مبيعات: رقم البكسل",
  pixelEvent: "مبيعات: الحدث المراد عدّه",
  appId: "تثبيت التطبيق: رقم تطبيقك",
  appStore: "تثبيت التطبيق: المتجر",
  appUrl: "تثبيت التطبيق: صفحة المتجر (https://)",
  tier: "الباقة",
  tierOpen: "أقرر لاحقاً",
  save: "حفظ نموذج إعلاناتي",
  platform: { meta: "فيسبوك وإنستغرام", tiktok: "تيك توك",
    google: "غوغل ويوتيوب", snapchat: "سناب شات", linkedin: "لينكد إن",
    x: "إكس", pinterest: "بنترست" },
  goals: { enquiries: "استفسارات", sales: "مبيعات", visits: "زيارات",
    followers: "متابعون", bookings: "حجوزات", installs: "تثبيت التطبيق",
    awareness: "الوعي بالعلامة" },
  emirate: { "abu-dhabi": "أبوظبي", dubai: "دبي", sharjah: "الشارقة",
    ajman: "عجمان", "umm-al-quwain": "أم القيوين",
    "ras-al-khaimah": "رأس الخيمة", fujairah: "الفجيرة" },
  languages: { english: "الإنجليزية", "modern-standard-arabic":
    "العربية الفصحى", "emirati-arabic": "العربية الإماراتية" },
  tiers: { start: "البداية", grow: "النمو", everywhere: "في كل مكان" },
};
const WORDS = { en, ar };

type Q = { order?: string; saved?: string; error?: string; why?: string };
const box = "flex items-center gap-2 app-t-small";
const input = "app-focus rounded-app-control bg-app-sunken px-3 py-2 "
  + "w-full";

/** The ads order form: platforms with their ad accounts, the goal,
 * the emirates, the ad language, the client's own monthly ad budget
 * (typed by them, paid to the platforms) and the package, unpriced. */
export default async function AdsForm({ searchParams }:
  { searchParams: Promise<Q> }) {
  await requireSeat();
  const q = await searchParams;
  const w = WORDS[(await getLocale()) === "ar" ? "ar" : "en"];
  return <Frame title={w.title} lead={w.lead}>
    {q.saved ? <p role="status" className="app-t-small">{w.saved}</p>
      : null}
    {q.error ? <p role="alert" dir="auto" className="app-t-small">
      {w.error} {q.why ?? ""}</p> : null}
    <Card><form action={saveAdsForm} className="flex flex-col gap-5">
      <input type="hidden" name="order" value={q.order ?? ""} />
      <fieldset className="grid gap-3"><legend>{w.platforms}</legend>
        {ADS_PLATFORMS.map((p) => <div key={p} className="grid gap-1">
          <label className={box}><input type="checkbox" name="platform"
            value={p} />{w.platform[p]}</label>
          <input name={`account-${p}`} dir="ltr" className={input}
            placeholder={w.account} aria-label={`${w.platform[p]}: `
            + w.account} /></div>)}
      </fieldset>
      <label className="grid gap-1">{w.goal}
        <select name="goal" required className={input}>
          {ADS_GOALS.map((g) => <option key={g} value={g}>{w.goals[g]}
          </option>)}</select></label>
      <fieldset className="grid gap-2"><legend>{w.emirates}</legend>
        {ADS_EMIRATES.map((e) => <label key={e} className={box}>
          <input type="checkbox" name="emirate" value={e} />
          {w.emirate[e]}</label>)}</fieldset>
      <fieldset className="grid gap-2"><legend>{w.language}</legend>
        {ADS_LANGUAGES.map((l) => <label key={l} className={box}>
          <input type="checkbox" name="language" value={l} />
          {w.languages[l]}</label>)}</fieldset>
      <label className="grid gap-1">{w.budget}
        <input name="budget" inputMode="numeric" required dir="ltr"
          className={input} /></label>
      <p className="app-t-small m-0">{w.budgetNote}</p>
      <fieldset className="grid gap-2"><legend>{w.where}</legend>
        {([["lead-page", w.leadPage], ["lead-form", w.leadForm],
          ["lead-link", w.leadLink], ["pixel-id", w.pixel],
          ["app-id", w.appId], ["app-url", w.appUrl]] as const).map(
          ([n, l]) => <label key={n} className="grid gap-1">{l}
            <input name={n} dir="ltr" className={input} /></label>)}
        <label className="grid gap-1">{w.pixelEvent}
          <select name="pixel-event" className={input}>
            {ADS_SALES_EVENTS.map((e) => <option key={e} value={e}>{e}
            </option>)}</select></label>
        <label className="grid gap-1">{w.appStore}
          <select name="app-store" className={input}>
            <option value="apple">App Store</option>
            <option value="google">Google Play</option></select></label>
      </fieldset>
      <label className="grid gap-1">{w.tier}
        <select name="tier" className={input}>
          <option value="">{w.tierOpen}</option>
          {ADS_TIERS.map((t) => <option key={t} value={t}>{w.tiers[t]}
          </option>)}</select></label>
      <Submit size="lg" block>{w.save}</Submit>
    </form></Card></Frame>;
}
