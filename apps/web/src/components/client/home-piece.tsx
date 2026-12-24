// One piece of the client's work in its real shape: the picture, the
// yellow tag when it waits, the play mark on a film.
import Link from "next/link";
import { Play } from "lucide-react";
import { withBase } from "../../lib/base-path";
import { srcSetOf } from "../../lib/viewer";
import type { Shape, Work } from "../../server/data/home-month";

export const RATIO: Record<Shape, number> =
  { post: 4 / 5, square: 1, film: 9 / 16, page: 16 / 9 };
export const PLACES: Record<string, string> = { instagram: "Instagram",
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
  // on a phone a leading page is cropped tall, to fill half the screen
  return <Link href={w.href} className={"app-focus home-frame block "
    + "aspect-[var(--ratio)]" + (lead && w.shape === "page"
      ? " home-lead-page" : "")}
    data-view={w.key} style={{ ["--ratio" as string]: RATIO[w.shape],
      backgroundImage: w.blur ? `url(${w.blur})` : undefined }}>
    {lead ? // eslint-disable-next-line @next/next/no-img-element
      <img src={withBase(w.src)} alt="" aria-hidden
        className="home-glow" /> : null}
    <span className={"home-clip block size-full overflow-hidden "
      + "rounded-[inherit]"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase(w.src)} alt={w.alt} lang={w.altLang} data-fade
        srcSet={srcSetOf(withBase(w.src))}
        sizes={lead ? "(min-width: 1024px) 60vw, 92vw" : "20rem"}
        loading={lead ? "eager" : "lazy"}
        className="size-full object-cover object-top" /></span>
    {w.film ? <span aria-label={words.film} role="img"
        lang={words.held}
      className={"home-glass absolute end-2 bottom-2 grid size-9 "
        + "place-items-center rounded-full"}>
      <Play size={16} fill="currentColor" aria-hidden /></span> : null}
    {/* said once beside the month; here only the mark */}
    {w.waits ? <span className={"home-glass absolute start-1.5 top-1.5 "
      + "grid size-6 place-items-center rounded-full"}>
      <span aria-hidden className="size-2.5 rounded-full bg-app-mark" />
      <span lang={words.held} dir="auto" className="sr-only">
        {words.waiting}</span></span> : null}
  </Link>;
}

export function PieceNote({ w, words, locale }: { w: Work;
  words: PieceWords; locale: string }) {
  return <p className={"home-label m-0 mt-2 flex "
    + "gap-x-1.5 text-[0.8125rem] leading-snug md:text-[0.875rem]"}>
    <span className="font-semibold">{dayOf(locale, w.day)}</span>
    <span className="text-app-text-3"
      lang={w.place === "website" ? undefined : "en"}>{w.place === "website"
      ? words.website : PLACES[w.place] ?? w.place}</span></p>;
}
