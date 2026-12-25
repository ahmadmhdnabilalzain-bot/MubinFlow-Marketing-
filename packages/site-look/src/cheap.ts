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
  // logo hints: a logo in the header or navigation, the icons, og:image
  const LOGO = /logo/i;
  const url = (v: string | null | undefined) => {
    if (!v || v.trim() === "") return "";
    try {
      const u = new URL(v, location.href);
      // a Next.js image proxy address names the real file in `url`
      const real = u.pathname === "/_next/image" ? u.searchParams.get("url")
        : null;
      return (real ? new URL(real, location.href) : u).href.slice(0, 400);
    } catch { return ""; }
  };
  const logos: { address: string; hint: "header-image" | "header-svg"
    | "header-background" | "icon" | "og-image" }[] = [];
  const hint = (address: string, h: (typeof logos)[number]["hint"]) => {
    if (address !== "" && logos.length < 10
      && !logos.some((l) => l.address === address && l.hint === h)) {
      logos.push({ address, hint: h });
    }
  };
  for (const e of document.querySelectorAll(
    "header img, nav img, [role=banner] img")) {
    const i = e as HTMLImageElement;
    if (LOGO.test(`${i.className} ${i.id} ${i.alt} ${i.src}`)) {
      hint(url(i.currentSrc || i.src), "header-image");
    }
  }
  for (const e of document.querySelectorAll(
    "header svg, nav svg, [role=banner] svg")) {
    const c = `${(e as SVGElement).getAttribute("class")} ${e.id} `
      + `${e.closest("a")?.className ?? ""}`;
    if (LOGO.test(c) || e.querySelector("title")?.textContent
      ?.match(LOGO)) hint(`${location.href}#inline-svg-logo`, "header-svg");
  }
  // the brand link: a header link named logo or brand, or the one that
  // goes to the site's own home, holding an image or an svg
  const BRAND = /logo|brand/i;
  const goesHome = (a: HTMLAnchorElement) => a.origin === location.origin
    && /^(\/|\/[a-z]{2}(-[a-z]{2})?\/?)$/i.test(a.pathname);
  for (const e of document.querySelectorAll(
    "header a[href], nav a[href], [role=banner] a[href]")) {
    const a = e as HTMLAnchorElement;
    const named = `${a.id} ${a.className} ${a.getAttribute("aria-label")} `
      + `${a.getAttribute("data-testid")}`;
    if (!BRAND.test(named) && !goesHome(a)) continue;
    const img = a.querySelector("img");
    if (img && (img.currentSrc || img.src)) {
      hint(url(img.currentSrc || img.src), "header-image");
    } else if (a.querySelector("svg")) {
      hint(`${location.href}#inline-svg-logo`, "header-svg");
    }
  }
  // a logo drawn as a CSS background of the brand link or of an element
  // named logo or brand in the header
  const bg = (e: Element) => /url\((["']?)(.*?)\1\)/.exec(
    getComputedStyle(e).backgroundImage)?.[2];
  for (const e of document.querySelectorAll("header *, nav *, "
    + "[role=banner] *")) {
    const named = `${e.id} ${(e as HTMLElement).className} `
      + `${e.getAttribute("aria-label")}`;
    const link = e.closest("a");
    if (!BRAND.test(named) && !(link && goesHome(link))) continue;
    const u = bg(e);
    if (u) hint(url(u), "header-background");
  }
  for (const e of document.querySelectorAll(
    "link[rel~=icon],link[rel=apple-touch-icon]")) {
    hint(url(e.getAttribute("href")), "icon");
  }
  hint(url(document.querySelector("meta[property='og:image']")
    ?.getAttribute("content")), "og-image");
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
    text: say(document.body?.innerText).slice(0, 8000),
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
    links, forms: document.forms.length, logos,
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
