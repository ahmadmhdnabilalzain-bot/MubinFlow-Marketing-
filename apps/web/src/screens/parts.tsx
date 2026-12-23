// What a screen's view may use for text and pictures. A view holds no
// words of its own: every line is passed to it and shown with `Say`, so
// the language and direction of each line travel with it.

export type Line = { text: string; lang: "en" | "ar" };

/** One passed line. `bdi` isolates it without turning its block, so an
 * English line held on an Arabic page stays on the page's side. */
export function Say({ w, className }: { w: Line; className?: string }) {
  return <bdi lang={w.lang} dir={w.lang === "ar" ? "rtl" : "ltr"}
    className={className}>{w.text}</bdi>;
}

export type Pic = { src: string; alt: Line;
  kind: "own" | "trade" };
