// The month on the home: one piece leads the first screen at real size,
// the rest follow it smaller, in day order, each in its real shape.
import { PieceNote, PiecePicture, RATIO, type PieceWords }
  from "./home-piece";
import type { Work } from "../../server/data/home-month";

export type MonthWords = PieceWords & { title: string };

/** The piece that leads: the website page, else the first that waits,
 * else the newest. */
export const leadOf = (works: Work[]): Work | null =>
  works.find((w) => w.shape === "page")
  ?? works.find((w) => w.waits) ?? works.at(-1) ?? null;

export function HomeLead({ w, words, locale }: { w: Work;
  words: MonthWords; locale: string }) {
  const r = RATIO[w.shape];
  return <div className="home-arrive mx-auto w-full" data-testid="home-lead"
    data-shape={w.shape} style={{ maxWidth: `calc(${r} * 30rem)` }}>
    <PiecePicture w={w} words={words} lead />
    <PieceNote w={w} words={words} locale={locale} />
  </div>;
}

export function HomeMonth({ works, words, locale }: { works: Work[];
  words: MonthWords; locale: string }) {
  if (works.length === 0) return null;
  return <section data-testid="home-month" aria-labelledby="month-h"
    className="mt-6">
    <h2 id="month-h" className="sr-only">{words.title}</h2>
    <ul className={"m-0 flex list-none flex-wrap gap-x-3 gap-y-5 p-0 "
      + "[--row:9.5rem] md:[--row:10rem]"}>
      {works.map((w, i) => <li key={w.key} data-testid="home-piece"
        data-shape={w.shape} className="home-arrive min-w-0"
        style={{ flex: `${RATIO[w.shape]} 1 calc(${RATIO[w.shape]} * `
          + "var(--row))", ["--i" as string]: i + 1 }}>
        <PiecePicture w={w} words={words} />
        <PieceNote w={w} words={words} locale={locale} />
      </li>)}
      <li aria-hidden style={{ flex: "99 1 0" }} />
    </ul>
  </section>;
}
