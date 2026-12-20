import { getLocale } from "next-intl/server";
import { requireClientPerson } from "../../../server/seat";

// The loading screen of the profile study (LEDGER 4um): a few words
// that turn while the client's page and the rivals' pages are read.
// Plain words in English and Modern Standard Arabic; no figure is
// shown, since none exists until the report is made.
const WORDS = {
  en: ["Opening your page", "Reading your latest posts and reels",
    "Looking at what your neighbours post", "Finding the bar to beat",
    "Writing your report"],
  ar: ["نفتح صفحتك", "نقرأ آخر منشوراتك ومقاطعك",
    "ننظر فيما ينشره منافسوك", "نحدد المستوى الذي نتفوق عليه",
    "نكتب تقريرك"],
};
const TITLE = { en: "Studying your page", ar: "ندرس صفحتك" };
const CYCLE_S = 15;

export const metadata = { title: "Studying your page" };

export default async function Study() {
  await requireClientPerson();
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const words = WORDS[lang];
  const step = CYCLE_S / words.length;
  const share = 100 / words.length;
  const css = `@keyframes study-word{0%{opacity:0;transform:translateY(6px)}`
    + `6%{opacity:1;transform:none}${share - 6}%{opacity:1;transform:none}`
    + `${share}%,100%{opacity:0}}`
    + `.study-word{opacity:0;animation:study-word ${CYCLE_S}s infinite}`
    + `@media (prefers-reduced-motion:reduce){.study-word{animation:none;`
    + `opacity:1;display:none}.study-word:first-child{display:block}}`;
  return <div className="rise" role="status" aria-live="polite">
    <style>{css}</style>
    <h1 className="app-t-h1">{TITLE[lang]}</h1>
    <p className="relative mt-6 h-8 text-lg">
      {words.map((w, i) => <span key={w}
        className="study-word absolute inset-x-0"
        style={{ animationDelay: `${(i * step).toFixed(2)}s` }}>
        {w}</span>)}
    </p>
  </div>;
}
