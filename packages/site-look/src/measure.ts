// What is measured in the page itself, one fact at a time. Each
// function runs in the page and reads it as it is; none writes to it,
// types into it or follows a link.

/** Title, description, language and the direction the text runs. */
export const readPage = () => ({
  title: document.title,
  description: document.querySelector("meta[name=description i]")
    ?.getAttribute("content") ?? "",
  language: (document.documentElement.getAttribute("lang") ?? "")
    .slice(0, 40),
  direction: getComputedStyle(document.documentElement).direction === "rtl"
    ? "rtl" as const : "ltr" as const,
});

/** The headings in order. */
export const readHeadings = () => [...document.querySelectorAll(
  "h1,h2,h3,h4,h5,h6")].map((h) => ({ level: Number(h.tagName.slice(1)),
  text: (h.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160) }))
  .filter((h) => h.text !== "").slice(0, 60);

/** The words the page shows, counted in its visible text. */
export const readWords = () => (document.body?.innerText ?? "")
  .split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** The links, and how many go to the page's own site. */
export const readLinks = () => {
  const own = location.hostname.replace(/^www\./, "");
  const all = [...document.querySelectorAll("a[href]")]
    .map((a) => a as HTMLAnchorElement)
    .filter((a) => /^https?:/.test(a.href));
  const isOwn = (a: HTMLAnchorElement) =>
    a.hostname.replace(/^www\./, "") === own;
  return { total: all.length, own: all.filter(isOwn).length,
    listed: all.slice(0, 40).map((a) => ({
      text: (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80),
      address: a.href, own: isOwn(a) })) };
};

/** The pictures: size shown, size made, and whether they say what
 * they show to a person who cannot see them. */
export const readPictures = () => {
  const all = [...document.images];
  return { total: all.length,
    withoutAlt: all.filter((i) => !(i.getAttribute("alt") ?? "").trim())
      .length,
    listed: all.slice(0, 30).map((i) => ({ address: i.currentSrc || i.src,
      alt: (i.getAttribute("alt") ?? "").trim() !== "",
      shownWidth: Math.round(i.getBoundingClientRect().width),
      naturalWidth: i.naturalWidth })) };
};

/** The forms and their fields: types, names and labels. Never a value. */
export const readForms = () => [...document.forms].slice(0, 10).map((f) => ({
  method: (f.getAttribute("method") ?? "get").toLowerCase(),
  fields: [...f.querySelectorAll("input,select,textarea")]
    .filter((e) => (e as HTMLInputElement).type !== "hidden").slice(0, 40)
    .map((e) => {
      const x = e as HTMLInputElement;
      const lab = x.labels?.[0]?.textContent ?? x.getAttribute("aria-label")
        ?? x.getAttribute("placeholder") ?? "";
      return { type: (x.type || e.tagName.toLowerCase()).slice(0, 30),
        name: (x.name ?? "").slice(0, 60),
        label: lab.replace(/\s+/g, " ").trim().slice(0, 80),
        required: x.required }; }) }));

/** The words on the buttons. */
export const readButtons = () => [...document.querySelectorAll(
  "button,input[type=submit],input[type=button],[role=button]")]
  .map((b) => ((b as HTMLInputElement).value || b.textContent || "")
    .replace(/\s+/g, " ").trim().slice(0, 80)).filter((t) => t !== "")
  .slice(0, 40);

/** The structured data blocks and the kinds of thing they describe. */
export const readStructured = () => {
  const types: string[] = [];
  const blocks = [...document.querySelectorAll(
    "script[type='application/ld+json']")];
  for (const b of blocks) {
    try {
      const walk = (v: unknown): void => {
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object") {
          const t = (v as Record<string, unknown>)["@type"];
          if (typeof t === "string") types.push(t.slice(0, 60));
          else if (Array.isArray(t)) {
            types.push(...t.map((x) => String(x).slice(0, 60)));
          }
          Object.values(v).forEach(walk);
        }
      };
      walk(JSON.parse(b.textContent ?? ""));
    } catch { /* a block that does not parse still counts */ }
  }
  return { blocks: blocks.length, types: [...new Set(types)].slice(0, 20) };
};

/** The canonical mark, the robots mark and the language alternates. */
export const readMarks = () => ({
  canonical: document.querySelector("link[rel=canonical]")
    ?.getAttribute("href") ?? null,
  robots: document.querySelector("meta[name=robots i]")
    ?.getAttribute("content")?.slice(0, 120) ?? null,
  hreflang: [...document.querySelectorAll("link[rel=alternate][hreflang]")]
    .map((l) => (l.getAttribute("hreflang") ?? "").slice(0, 40))
    .slice(0, 20),
});

/** When the page loaded, by the browser's own timings. */
export const readTiming = () => {
  const n = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  const p = performance.getEntriesByName("first-contentful-paint")[0];
  if (!n) throw new Error("the browser gave no navigation timing");
  return { domContentLoadedMs: Math.round(n.domContentLoadedEventEnd),
    loadMs: Math.round(n.loadEventEnd),
    firstPaintMs: p ? Math.round(p.startTime) : null };
};

/** The font families the page uses, and those that really loaded. */
export const readFonts = async () => {
  await document.fonts.ready;
  const used = new Set<string>();
  for (const e of document.querySelectorAll("body,h1,h2,p,a,button")) {
    const f = getComputedStyle(e).fontFamily.split(",")[0] ?? "";
    used.add(f.replace(/["']/g, "").trim().slice(0, 60));
  }
  return [...used].filter((f) => f !== "").slice(0, 12);
};

/** The main colours: the shown colour of what is on the page, by the
 * area it covers, rounded to a coarse step. */
export const readColours = () => {
  const area = new Map<string, number>();
  const hex = (c: string) => {
    const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(c);
    if (!m || (m[4] !== undefined && Number(m[4]) < 0.5)) return null;
    const q = (v: string) => Math.min(255, Math.round(Number(v) / 32) * 32);
    return "#" + [m[1], m[2], m[3]].map((v) =>
      q(v as string).toString(16).padStart(2, "0")).join("");
  };
  for (const e of [...document.querySelectorAll("body *")].slice(0, 1500)) {
    const r = e.getBoundingClientRect();
    const a = Math.max(0, r.width) * Math.max(0, r.height);
    const s = getComputedStyle(e);
    for (const c of [hex(s.backgroundColor), hex(s.color)]) {
      if (c) area.set(c, (area.get(c) ?? 0) + a);
    }
  }
  const sum = [...area.values()].reduce((x, y) => x + y, 0) || 1;
  return [...area.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6)
    .map(([c, a]) => ({ hex: c, share: Math.round(a / sum * 100) / 100 }));
};

/** The height of the page, in pixels. */
export const readHeight = () => Math.max(
  document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0);

/** Whether a password field is shown, whether it sits in a dialog,
 * and how many words the page shows besides. */
export const readSignIn = () => {
  const shown = [...document.querySelectorAll("input[type=password]")]
    .filter((p) => p.getBoundingClientRect().width > 0);
  return { password: shown.length > 0,
    dialog: shown.some((p) => p.closest("[role=dialog],[aria-modal=true]")
      !== null),
    words: (document.body?.innerText ?? "").split(/\s+/)
      .filter((w) => /[\p{L}\p{N}]/u.test(w)).length };
};
