// The month's pieces as the viewer takes them: plain values only.
import { dayOf, PLACES, RATIO, type PieceWords } from "./home-piece";
import type { ViewItem } from "./home-viewer";
import type { Work } from "../../server/data/home-month";

export const viewItems = (works: Work[], words: PieceWords,
  locale: string, go: { waits: string; open: string }): ViewItem[] =>
  works.map((w) => ({ key: w.key, src: w.src, film: w.film,
    ratio: RATIO[w.shape], alt: w.alt, altLang: w.altLang, blur: w.blur,
    href: w.href, action: w.waits ? go.waits : go.open,
    note: `${dayOf(locale, w.day)} · ${w.place === "website"
      ? words.website : PLACES[w.place] ?? w.place}` }));
