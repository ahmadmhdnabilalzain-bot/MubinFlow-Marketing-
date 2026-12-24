// The month as a wall of pictures in their real shapes, each with its
// day and place; what waits for the client is marked in the brand
// yellow. Rows are justified: every picture keeps its shape and a row
// shares one height.
import Link from "next/link";
import { Play } from "lucide-react";
import { withBase } from "../../lib/base-path";
import type { Shape, Work } from "../../server/data/home-month";

const RATIO: Record<Shape, number> =
  { post: 4 / 5, square: 1, film: 9 / 16, page: 16 / 9 };
const PLACES: Record<string, string> = { instagram: "Instagram",
  tiktok: "TikTok", facebook: "Facebook", linkedin: "LinkedIn", x: "X",
  youtube: "YouTube", snapchat: "Snapchat", pinterest: "Pinterest",
  threads: "Threads" };

export type MonthWords = { title: string; website: string;
  waiting: string; film: string };

const dayOf = (locale: string, iso: string) => new Intl.DateTimeFormat(
  locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB",
  { day: "numeric", month: "short", timeZone: "UTC" })
  .format(new Date(`${iso}T00:00:00Z`));

function Piece({ w, words, locale }: { w: Work; words: MonthWords;
  locale: string }) {
  const r = RATIO[w.shape];
  const place = w.place === "website" ? words.website
    : PLACES[w.place] ?? w.place;
  return <li className="min-w-0" style={{ flex:
    `${r} 1 calc(${r} * var(--row))` }} data-testid="home-piece"
  data-shape={w.shape}>
    <Link href={w.href} className={"app-focus home-piece relative block "
      + "overflow-hidden rounded-app-card bg-app-sunken"}
    style={{ aspectRatio: r }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase(w.src)} alt={w.alt} loading="lazy"
        className="size-full object-cover object-top" />
      {w.shape === "film" ? <span aria-label={words.film} role="img"
        className={"absolute end-3 bottom-3 grid size-10 place-items-center "
          + "rounded-full bg-black/55 text-white"}>
        <Play size={18} fill="currentColor" aria-hidden /></span> : null}
      {w.waits ? <span className={"absolute start-3 top-3 rounded-full "
        + "bg-app-mark px-3 py-1.5 text-[1rem] font-semibold leading-tight "
        + "text-[oklch(0.2_0_0)] md:text-[1.25rem]"}>{words.waiting}</span>
        : null}
    </Link>
    <p className={"mt-2 flex flex-wrap gap-x-2 text-[0.9375rem] "
      + "leading-snug md:text-[1.25rem]"}>
      <span className="font-semibold">{dayOf(locale, w.day)}</span>
      <span className="text-app-text-3">{place}</span></p>
  </li>;
}

export function HomeMonth({ works, words, locale }: { works: Work[];
  words: MonthWords; locale: string }) {
  if (works.length === 0) return null;
  return <section data-testid="home-month" aria-labelledby="month-h"
    className="mt-6 md:mt-8">
    <h2 id="month-h" className={"m-0 mb-3 text-[1.5rem] font-semibold "
      + "leading-tight tracking-tight md:text-[2.5rem]"}>{words.title}</h2>
    <ul className={"m-0 flex list-none flex-wrap gap-x-4 gap-y-6 p-0 "
      + "[--row:12.5rem] md:[--row:20rem]"}>
      {works.map((w) => <Piece key={w.key} w={w} words={words}
        locale={locale} />)}
      <li aria-hidden style={{ flex: "99 1 0" }} />
    </ul>
  </section>;
}
