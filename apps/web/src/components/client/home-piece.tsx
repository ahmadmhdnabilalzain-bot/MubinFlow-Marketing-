// One piece of the client's work in its real shape: the picture, the
// yellow tag when it waits, the play mark on a film.
import Link from "next/link";
import { Play } from "lucide-react";
import { cn } from "../../lib/cn";
import { withBase } from "../../lib/base-path";
import type { Shape, Work } from "../../server/data/home-month";

export const RATIO: Record<Shape, number> =
  { post: 4 / 5, square: 1, film: 9 / 16, page: 16 / 9 };
const PLACES: Record<string, string> = { instagram: "Instagram",
  tiktok: "TikTok", facebook: "Facebook", linkedin: "LinkedIn", x: "X",
  youtube: "YouTube", snapchat: "Snapchat", pinterest: "Pinterest",
  threads: "Threads" };

export type PieceWords = { website: string; waiting: string;
  film: string;
  /** "en" while the two lines above await their Arabic. */
  held: "en" | "ar" };

export const dayOf = (locale: string, iso: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB",
    { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(`${iso}T00:00:00Z`));

export function PiecePicture({ w, words, lead = false }: { w: Work;
  words: PieceWords; lead?: boolean }) {
  return <Link href={w.href} className="app-focus home-frame block"
    style={{ aspectRatio: RATIO[w.shape] }}>
    {lead ? // eslint-disable-next-line @next/next/no-img-element
      <img src={withBase(w.src)} alt="" aria-hidden
        className="home-glow" /> : null}
    <span className="block size-full overflow-hidden rounded-[inherit]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase(w.src)} alt={w.alt} lang={w.altLang}
        loading={lead ? "eager" : "lazy"}
        className="size-full object-cover object-top" /></span>
    {w.shape === "film" ? <span aria-label={words.film} role="img"
        lang={words.held}
      className={"absolute end-2 bottom-2 grid size-9 place-items-center "
        + "rounded-full bg-black/55 text-white backdrop-blur"}>
      <Play size={16} fill="currentColor" aria-hidden /></span> : null}
    {w.waits ? <span className={cn(
      "absolute start-1.5 top-1.5 flex items-center "
      + "gap-1 whitespace-nowrap rounded-full bg-black/65 px-2 py-1 "
      + "font-semibold leading-tight text-white backdrop-blur",
      lead ? "text-[1rem]" : "text-[0.75rem]")}>
      <span aria-hidden className="size-2 rounded-full bg-app-mark" />
      <span lang={words.held} dir="auto"
        className={!lead && w.shape === "film" ? "sr-only" : ""}>
        {words.waiting}</span></span> : null}
  </Link>;
}

export function PieceNote({ w, words, locale }: { w: Work;
  words: PieceWords; locale: string }) {
  return <p className={"m-0 mt-2 flex flex-wrap gap-x-2 text-[0.9375rem] "
    + "leading-snug md:text-[1.125rem]"}>
    <span className="font-semibold">{dayOf(locale, w.day)}</span>
    <span className="text-app-text-3"
      lang={w.place === "website" ? undefined : "en"}>{w.place === "website"
      ? words.website : PLACES[w.place] ?? w.place}</span></p>;
}
