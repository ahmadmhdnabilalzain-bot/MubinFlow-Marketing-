import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Card, CardHeader } from "../../../components/app";
import { num, pct } from "../../../lib/format";
import { appLine } from "../../../lib/app-lines";
import { pageTitle } from "../../../lib/page-title";
import { AutoRefresh } from "../../../components/client/auto-refresh";
import { ordersOf, studyOf, type StudyView }
  from "../../../server/data/social-form-write";
import { requireClientPerson } from "../../../server/seat";

// The profile study of a content order (LEDGER 4um): while the step
// reads the client's page and the rivals', a few words turn; when it
// is done, the report is shown: what the client made, the pages opened
// and the bar to beat. Plain words in English and Modern Standard
// Arabic. It names no price (4ro) and offers no reply or ad (4uo).
/** The Arabic line of this page (English until its group is gated). */
const A = (k: string) => appLine("app-study", k, "ar");

const WORDS = {
  en: ["Opening your page", "Reading your latest posts and reels",
    "Looking at what your neighbours post", "Finding the bar to beat",
    "Writing your report"],
  ar: [0, 1, 2, 3, 4].map((i) => A(`words-${i}`)),
};
const TITLE = { en: "Studying your page", ar: A("studying-your-page") };
const DONE = { en: "Your page study", ar: A("your-page-study") };
const T = {
  made: { en: "What you made", ar: A("what-you-made") },
  bar: { en: "The bar to beat", ar: A("the-bar-to-beat") },
  opened: { en: "Pages read", ar: A("pages-read") },
  failed: { en: "We could not read your page",
    ar: A("we-could-not-read-your-page") },
  notRead: { en: "not read", ar: A("not-read") },
  pieces: { en: "pieces read", ar: A("pieces-read") },
  perWeek: { en: "posts a week", ar: A("posts-a-week") },
  unreadable: { en: "Could not be read", ar: A("could-not-be-read") },
};
/** Why a study failed, in Arabic by the host's code; English keeps
 * the host's own words. */
const WHY_AR: Record<string, string> = {
  "no-form": A("why-no-form"),
  "no-handle": A("why-no-handle") };
const CYCLE_S = 15;

export const generateMetadata = pageTitle("clientStudy");

type L = "en" | "ar";
type Q = Record<string, string | undefined>;
type Report = { made: { handle: string; total: number;
  perWeek: number | null } | null;
  opened: { handle: string; role: string; posts: number;
    reels: number }[];
  bars: { metric: string; words: string; client: number | null;
    rivalBest: number | null; bar: number }[];
  unreadable: { handle: string; role: string; reason: string }[];
  limits: string[] };

/** The report's metric words and limits, in Arabic; a word the host
 * adds later keeps its own English. */
const METRIC_AR: Record<string, string> = Object.fromEntries(
  Object.keys({ perWeek: 0, reelShare: 0, medianLikes: 0, hookShare: 0,
    medianShots: 0 }).map((k) => [k, A(`metric-${k}`)]));
const LIMIT_AR: Record<string, string> = {
  "Only the newest posts of a page are read.":
    A("limit-0"),
  "No reach and no comment text are read.":
    A("limit-1"),
  "Sound is as heard by the reading model and is unverified.":
    A("limit-2") };
const SHARES = new Set(["reelShare", "hookShare"]);

const n = (x: number | null, l: L, share = false) => x === null
  ? T.notRead[l] : share ? pct(l, x) : num(l, x);

function Done({ r, lang }: { r: Report; lang: L }) {
  return <div className="mt-6 grid gap-4" data-testid="study-report">
    <Card><CardHeader title={T.made[lang]} />
      <p data-testid="study-made">{r.made ? `@${r.made.handle}: ${
        r.made.total} ${T.pieces[lang]}, ${n(r.made.perWeek, lang)} ${
        T.perWeek[lang]}` : T.failed[lang]}</p></Card>
    <Card><CardHeader title={T.bar[lang]} />
      <ul className="m-0 list-none p-0" data-testid="study-bars">
        {r.bars.map((b) => { const sh = SHARES.has(b.metric);
          return <li key={b.metric}>{lang === "ar"
            ? METRIC_AR[b.metric] ?? b.words : b.words}: {n(b.client, lang,
            sh)}{" → "}{n(b.bar, lang, sh)}</li>; })}</ul></Card>
    <Card><CardHeader title={T.opened[lang]} />
      <ul className="m-0 list-none p-0">{r.opened.map((o) =>
        <li key={o.handle} dir="ltr">@{o.handle} ({o.role}): {o.posts} +{" "}
          {o.reels}</li>)}
      {r.unreadable.map((u) => <li key={u.handle} dir="ltr">
        @{u.handle}: {T.unreadable[lang]}</li>)}</ul></Card>
    <ul className="app-t-small m-0 list-none p-0">{r.limits.map((x) =>
      <li key={x}>{lang === "ar" ? LIMIT_AR[x] ?? x : x}</li>)}</ul>
  </div>;
}

function Waiting({ lang }: { lang: L }) {
  const words = WORDS[lang];
  const step = CYCLE_S / words.length;
  const share = 100 / words.length;
  const css = `@keyframes study-word{0%{opacity:0;transform:translateY(6px)}`
    + `6%{opacity:1;transform:none}${share - 6}%{opacity:1;transform:none}`
    + `${share}%,100%{opacity:0}}`
    + `.study-word{opacity:0;animation:study-word ${CYCLE_S}s infinite}`
    + `@media (prefers-reduced-motion:reduce){.study-word{animation:none;`
    + `opacity:1;display:none}.study-word:first-child{display:block}}`;
  return <div role="status" aria-live="polite" data-testid="study-wait">
    <AutoRefresh seconds={10} />
    <style>{css}</style>
    <h1 className="app-t-h1">{TITLE[lang]}</h1>
    <p className="relative mt-6 h-8 text-lg">
      {words.map((w, i) => <span key={w}
        className="study-word absolute inset-x-0"
        style={{ animationDelay: `${Math.round(i * step * 100) / 100}s` }}>
        {w}</span>)}
    </p></div>;
}

/** The study of the client's own content order: the order named in
 * the address when it is theirs, else their first content order. */
export default async function Study({ searchParams }:
  { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const seat = await requireClientPerson();
  const lang: L = (await getLocale()) === "ar" ? "ar" : "en";
  const orders = await ordersOf(seat);
  const order = q["order"] && orders.includes(q["order"]) ? q["order"]
    : orders[0];
  if (!order) redirect("/client/orders");
  const s = await studyOf(seat, order);
  const rec: StudyView | undefined = s.ok ? s.value : undefined;
  return <div className="rise">
    {rec?.state === "done" ? <>
      <h1 className="app-t-h1">{DONE[lang]}</h1>
      <Done r={rec.report as Report} lang={lang} /></>
      : rec?.state === "failed" ? <>
        <h1 className="app-t-h1">{T.failed[lang]}</h1>
        <p className="mt-4" role="alert" data-testid="study-failed">
          {lang === "ar" ? WHY_AR[rec.code] ?? T.failed.ar
            : rec.message}</p></>
        : <Waiting lang={lang} />}
  </div>;
}
