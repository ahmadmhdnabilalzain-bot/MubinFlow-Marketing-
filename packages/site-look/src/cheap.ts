// What a cheap read takes from a page: text, headings, links with the
// place each sits in, forms and metadata; no picture. It runs in the
// page, reads it as it is, and writes nothing to it.

/** The reading of one page, or of a profile's public page. */
export const readCheap = () => {
  const say = (s: string | null | undefined) =>
    (s ?? "").replace(/\s+/g, " ").trim();
  const own = location.hostname.replace(/^www\./, "");
  const place = (a: Element) =>
    a.closest("footer,[role=contentinfo]") ? "footer" as const
      : a.closest("header,nav,[role=banner]") ? "header" as const
        : "body" as const;
  const rows = [...document.querySelectorAll("a[href]")]
    .map((a) => a as HTMLAnchorElement)
    .filter((a) => /^https?:/.test(a.href)).map((a) => ({
      text: say(a.textContent).slice(0, 80), address: a.href.slice(0, 400),
      own: a.hostname.replace(/^www\./, "") === own, place: place(a) }));
  const seen = new Set<string>();
  const links = [...rows.filter((r) => r.place !== "body"),
    ...rows.filter((r) => r.place === "body")].filter((r) => {
    const k = `${r.place}|${r.address}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 120);
  const POST = /\/(p|reels?|videos?|status|posts?|shorts|photo)\/[^/?]+/;
  const time = (e: Element | null) => e?.querySelector("time[datetime]")
    ?.getAttribute("datetime") ?? "";
  const posts = rows.filter((r) => POST.test(new URL(r.address).pathname))
    .slice(0, 30).map((r) => {
      const a = [...document.querySelectorAll("a[href]")].find((x) =>
        (x as HTMLAnchorElement).href.slice(0, 400) === r.address);
      return { address: r.address, date: say(time(a ?? null)
        || time(a?.closest("article,li") ?? null)).slice(0, 30) };
    });
  return {
    title: say(document.title).slice(0, 300),
    description: say(document.querySelector("meta[name=description i],"
      + "meta[property='og:description']")?.getAttribute("content"))
      .slice(0, 500),
    language: say(document.documentElement.getAttribute("lang"))
      .slice(0, 12),
    headings: [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")]
      .map((h) => ({ level: Number(h.tagName.slice(1)),
        text: say(h.textContent).slice(0, 160) }))
      .filter((h) => h.text !== "").slice(0, 40),
    words: (document.body?.innerText ?? "").split(/\s+/)
      .filter((w) => /[\p{L}\p{N}]/u.test(w)).length,
    links, forms: document.forms.length,
    canonical: document.querySelector("link[rel=canonical]")
      ?.getAttribute("href")?.slice(0, 400) ?? null,
    hreflang: [...document.querySelectorAll(
      "link[rel=alternate][hreflang]")].slice(0, 20).map((l) => ({
      language: say(l.getAttribute("hreflang")).slice(0, 12),
      address: (l as HTMLLinkElement).href.slice(0, 400) })),
    dates: [...document.querySelectorAll("time[datetime]")].slice(0, 30)
      .map((t) => say(t.getAttribute("datetime")).slice(0, 30)),
    posts,
  };
};
