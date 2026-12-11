// Functions run inside the page that read its look from computed
// styles: counts only; `brand.ts` turns them into tokens.

export type Style = { bg: string; color: string; radius: number;
  padX: number; padY: number; size: number; weight: number;
  border: string };
export type RawBrand = {
  pageBg: string; bg: Record<string, number>; text: Record<string, number>;
  fonts: Record<"headings" | "body" | "buttons", Record<string, number>>;
  radius: Record<string, number>; space: Record<string, number>;
  buttons: { style: Style; text: string; count: number;
    area: number }[];
  links: { color: string; decoration: string; weight: number;
    count: number; area: number }[];
  logo: { src: string; alt: string; svg: string } | null;
  icons: { href: string; sizes: string; rel: string }[];
  share: string; themeColour: string;
};

/** Reads colours, fonts, shapes and spacing from the shown page. */
export function readBrandRaw(): RawBrand {
  const cvs = document.createElement("canvas").getContext("2d")!;
  const hexes = new Map<string, string>();
  const hex = (c: string) => { const had = hexes.get(c);
    if (had !== undefined) return had;
    cvs.clearRect(0, 0, 1, 1); cvs.fillStyle = "#000"; cvs.fillStyle = c;
    cvs.fillRect(0, 0, 1, 1); const d = cvs.getImageData(0, 0, 1, 1).data;
    const h = d[3]! < 25 ? "" : "#" + [d[0]!, d[1]!, d[2]!].map((n) =>
      n.toString(16).padStart(2, "0")).join("");
    hexes.set(c, h); return h; };
  const add = (m: Record<string, number>, k: string, n: number) => {
    if (k) m[k] = (m[k] ?? 0) + n; };
  const px = (v: string) => Math.round(parseFloat(v) || 0);
  const r: RawBrand = { pageBg: hex(getComputedStyle(document.body)
    .backgroundColor) || hex(getComputedStyle(document.documentElement)
    .backgroundColor) || "#ffffff", bg: {}, text: {},
  fonts: { headings: {}, body: {}, buttons: {} }, radius: {}, space: {},
  buttons: [], links: [], logo: null, icons: [], share: "",
  themeColour: "" };
  const BTN = "button, [role=button], input[type=submit], "
    + "input[type=button], a[class*=btn i], a[class*=button i]";
  const els = Array.from(document.querySelectorAll("body *"))
    .slice(0, 4000);
  const seen = new Map<string, number>();
  for (const e of els) {
    const b = e.getBoundingClientRect();
    if (b.width < 2 || b.height < 2) continue;
    const s = getComputedStyle(e);
    if (s.display === "none" || s.visibility === "hidden") continue;
    add(r.bg, hex(s.backgroundColor), b.width * b.height);
    const own = Array.from(e.childNodes).filter((n) => n.nodeType === 3)
      .map((n) => n.textContent ?? "").join("").trim().length;
    const size = px(s.fontSize);
    if (own > 0) add(r.text, hex(s.color), own * size * size);
    if (own > 0 && b.width > 8 || e.matches(BTN)) {
      const role = /^h[1-6]$/i.test(e.tagName) ? "headings"
        : e.matches(BTN) ? "buttons" : "body";
      const fam = s.fontFamily.split(",")[0]!.replace(/["']/g, "").trim();
      add(r.fonts[role], `${fam}|${size}|${s.fontWeight}`, own + 1);
    }
    if (b.width > 20 && b.height > 20) add(r.radius,
      String(px(s.borderTopLeftRadius)), 1);
    for (const v of [s.paddingTop, s.paddingLeft, s.marginBottom,
      s.rowGap, s.columnGap]) { const n = px(v);
      if (n > 0 && n < 400) add(r.space, String(n), 1); }
    const solid = e.tagName === "A" && hex(s.backgroundColor) !== ""
      && px(s.paddingLeft) >= 8 && b.height <= 90;
    if ((e.matches(BTN) || solid) && (e.textContent || "").trim()) {
      const st: Style = { bg: hex(s.backgroundColor), color: hex(s.color),
        radius: px(s.borderTopLeftRadius), padX: px(s.paddingLeft),
        padY: px(s.paddingTop), size, weight: Number(s.fontWeight) || 400,
        border: px(s.borderTopWidth) > 0 ? hex(s.borderTopColor) : "" };
      const k = JSON.stringify(st), at = seen.get(k);
      if (at === undefined) { seen.set(k, r.buttons.length);
        r.buttons.push({ style: st, text: (e.textContent || "").trim()
          .slice(0, 40), count: 1, area: b.width * b.height }); }
      else { r.buttons[at]!.count += 1;
        r.buttons[at]!.area += b.width * b.height; }
    } else if (e.tagName === "A" && own > 0) {
      const l = { color: hex(s.color), decoration: s.textDecorationLine,
        weight: Number(s.fontWeight) || 400 };
      const f = r.links.find((x) => x.color === l.color
        && x.decoration === l.decoration && x.weight === l.weight);
      if (f) { f.count += 1; f.area += b.width * b.height; }
      else r.links.push({ ...l, count: 1, area: b.width * b.height });
    }
  }
  return ((): RawBrand => {
    const abs = (u: string | null) => { try { return u ? new URL(u,
      location.href).href : ""; } catch { return ""; } };
    const meta = (n: string) => document.querySelector<HTMLMetaElement>(
      `meta[property="${n}"], meta[name="${n}"]`)?.content ?? "";
    r.share = abs(meta("og:image") || meta("twitter:image"));
    r.themeColour = meta("theme-color");
    r.icons = Array.from(document.querySelectorAll<HTMLLinkElement>(
      "link[rel~=icon], link[rel=apple-touch-icon]")).map((l) => ({
      href: abs(l.getAttribute("href")), sizes: l.sizes.value || "",
      rel: l.rel }));
    const c = document.querySelector("header img, a[href='/'] img, "
      + "img[class*=logo i], img[alt*=logo i], [class*=logo i] img");
    const v = document.querySelector("header svg, [class*=logo i] svg, "
      + "a[href='/'] svg");
    if (c) { const i = c as HTMLImageElement; r.logo = { src: i.currentSrc
      || i.src, alt: i.alt, svg: "" }; }
    else if (v) r.logo = { src: "", alt: v.getAttribute("aria-label") ?? "",
      svg: v.outerHTML.slice(0, 20000) };
    return r;
  })();
}
