// Functions run inside the page to cut it into sections. They are
// passed to the browser whole, so each one stands alone.
import type { Box, SectionImage, SectionLink } from "./types";

export type RawSection = {
  role: "header" | "hero" | "band" | "footer"; box: Box;
  background: string; heading: string; text: string;
  links: SectionLink[]; buttons: string[]; images: SectionImage[];
};

/** Cuts the page into its visual sections, top to bottom. */
export function readSections(): RawSection[] {
  const vw = innerWidth, vh = innerHeight;
  const rect = (e: Element): Box => { const r = e.getBoundingClientRect();
    return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY),
      w: Math.round(r.width), h: Math.round(r.height) }; };
  const big = (e: Element, min = 110) => { const b = rect(e);
    const s = getComputedStyle(e);
    return b.w >= vw * 0.6 && b.h >= min && s.display !== "none"
      && s.visibility !== "hidden" && !/^(script|style|link)$/i.test(
        e.tagName); };
  const kids = (e: Element) => Array.from(e.children).filter(big);
  const down = (e: Element): Element[] => { let c = e;
    for (let k = 0; k < 6 && kids(c).length === 1; k++) c = kids(c)[0]!;
    return kids(c); };
  let blocks = down(document.querySelector("main") ?? document.body);
  const marks = Array.from(document.querySelectorAll(
    "header, footer, [role=banner], [role=contentinfo]")).filter((e) =>
    !e.closest("main, article, section, aside") && big(e, 40));
  const split = (e: Element, d: number): Element[] => {
    const k = down(e);
    return rect(e).h > vh * 1.6 && k.length >= 2 && d < 2
      ? k.flatMap((x) => split(x, d + 1)) : [e]; };
  blocks = [...new Set([...marks, ...blocks])].flatMap((e) => split(e, 0));
  const inside = (a: Box, b: Box) => a.x >= b.x - 2 && a.y >= b.y - 2
    && a.x + a.w <= b.x + b.w + 2 && a.y + a.h <= b.y + b.h + 2;
  blocks = blocks.filter((e, i) => !blocks.some((o, j) => o !== e
    && inside(rect(e), rect(o)) && (!inside(rect(o), rect(e)) || j < i)));
  blocks.sort((a, b) => rect(a).y - rect(b).y);
  if (blocks.length === 0) blocks = [document.body];
  const cvs = document.createElement("canvas").getContext("2d")!;
  const hex = (c: string) => { cvs.clearRect(0, 0, 1, 1);
    cvs.fillStyle = "#000"; cvs.fillStyle = c; cvs.fillRect(0, 0, 1, 1);
    const d = cvs.getImageData(0, 0, 1, 1).data;
    return d[3]! < 8 ? "" : "#" + [d[0]!, d[1]!, d[2]!].map((n) =>
      n.toString(16).padStart(2, "0")).join(""); };
  const back = (e: Element | null): string => { for (; e; e = e.parentElement) {
    const h = hex(getComputedStyle(e).backgroundColor);
    if (h) return h; } return "#ffffff"; };
  const clean = (s: string | null | undefined) => (s ?? "")
    .replace(/\s+/g, " ").trim();
  const abs = (e: Element) => rect(e);
  const last = blocks.length - 1;
  return blocks.map((e, i) => {
    const tag = e.tagName.toLowerCase(), role = e.getAttribute("role");
    const top = abs(e).y < vh, end = i === last && i > 0;
    const named = (t: string, r: string) => tag === t || role === r;
    const kind: RawSection["role"] = named("header", "banner") && top
      ? "header" : named("footer", "contentinfo") && end
        || end && abs(e).y > vh ? "footer" : "band";
    const h = e.querySelector("h1, h2, h3");
    const btn = Array.from(e.querySelectorAll("button, [role=button], "
      + "input[type=submit], input[type=button], a[class*=btn i], "
      + "a[class*=button i], a[class*=cta i]"));
    return { role: kind, box: abs(e), background: back(e),
      heading: clean(h?.textContent).slice(0, 200),
      text: clean((e as HTMLElement).innerText).slice(0, 1200),
      links: Array.from(e.querySelectorAll("a[href]")).slice(0, 30)
        .map((a) => ({ text: clean(a.textContent || a.getAttribute(
          "aria-label") || a.querySelector("img")?.getAttribute("alt")
          ).slice(0, 80), href: (a as HTMLAnchorElement).href }))
        .filter((l) => !/^javascript:/i.test(l.href)),
      buttons: btn.slice(0, 20).map((b) => clean(
        (b as HTMLInputElement).value || b.textContent
        || b.getAttribute("aria-label")).slice(0, 60)).filter(Boolean),
      images: Array.from(e.querySelectorAll("img")).slice(0, 30)
        .map((i) => ({ src: i.currentSrc || i.src, alt: i.alt,
          box: abs(i) })) };
  }).map((s, i, all) => { const first = all.findIndex((x) =>
    x.role === "band");
  return i === first && (blocks[i]!.querySelector("h1") !== null
    || i <= 1) ? { ...s, role: "hero" as const } : s; });
}

/** Presses a refusal or a plain close on a cookie banner, nothing
 * else: never an accept. Tells whether a banner was there, and the
 * buttons it offered. */
export function dismissConsent(): { seen: boolean;
  dismissedWith: string | null; buttons: string[] } {
  const SAY = new RegExp("^(reject( all| optional| non-essential)?"
    + "( cookies)?( and close)?|decline( all| optional)?( cookies)?|"
    + "refuse( all)?|deny( all)?|i decline|(use |allow )?(only )?"
    + "(strictly )?(necessary|essential)( cookies)?( only)?|"
    + "continue without accepting|no,? thanks?|not now|close|dismiss|"
    + "rejeitar( todos)?|recusar( todos)?|rechazar( todo| todas)?|"
    + "rifiuta( tutti)?|refuser( tout)?|tout refuser|(alle )?ablehnen|"
    + "weigeren|رفض( الكل| الجميع)?|×|✕|x)$", "i");
  // Buttons that consent platforms mark as a refusal, by their own id.
  const CMP = "#onetrust-reject-all-handler, "
    + "#CybotCookiebotDialogBodyButtonDecline, "
    + "#didomi-notice-disagree-button, .cky-btn-reject, "
    + "button[data-testid=uc-deny-all-button], "
    + "[data-cookiefirst-action=reject], .cc-deny, .cm__btn--secondary";
  const NEVER = /accept|allow all|agree|got it|^ok|^yes|save|confirm/i;
  const shown = (e: Element) => { const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(e)
      .visibility !== "hidden"; };
  const over = (e: Element) => /^(fixed|sticky)$/.test(
    getComputedStyle(e).position) || /dialog/.test(e.getAttribute("role")
    ?? "");
  const label = (x: Element) => ((x as HTMLInputElement).value
    || x.textContent || x.getAttribute("aria-label") || "").trim();
  const boxes = Array.from(document.querySelectorAll(
    "[id*=cookie i], [class*=cookie i], [id*=consent i], [class*=consent i],"
    + " [id*=gdpr i], [class*=gdpr i], [aria-label*=cookie i], "
    + "[role=dialog], [role=alertdialog]")).filter((e) => shown(e) && over(e)
    && /cookie|consent|gdpr|privacy/i.test((e as HTMLElement).innerText
      || ""));
  if (boxes.length === 0) return { seen: false, dismissedWith: null,
    buttons: [] };
  const buttons: string[] = [];
  for (const b of boxes) {
    const all = Array.from(b.querySelectorAll("button, [role=button], "
      + "input[type=button], a:not([href]), a[href^='#']")).filter(shown);
    for (const x of all) buttons.push(label(x).slice(0, 40));
    const ok = all.find((x) => x.matches(CMP)) ?? all.find((x) =>
      SAY.test(label(x)) && !NEVER.test(label(x)));
    if (ok) { const t = label(ok);
      (ok as HTMLElement).click();
      return { seen: true, dismissedWith: t, buttons }; }
  }
  return { seen: true, dismissedWith: null, buttons };
}

/** The words of a bot check, if the page is showing one; else null.
 * Only read: a check is never answered or got round. */
export function readBotCheck(): string | null {
  const text = `${document.title} ${document.body?.innerText ?? ""}`
    .replace(/\s+/g, " ");
  const m = new RegExp("one moment, please|just a moment|checking your "
    + "browser|request is being verified|verify you are (a )?human|"
    + "attention required", "i").exec(text);
  return m ? m[0] : null;
}

/** Hides every canvas; returns how many. For a page too heavy to
 * draw in time with them moving. */
export function hideCanvases(): number {
  const all = Array.from(document.querySelectorAll("canvas"));
  for (const c of all) c.style.visibility = "hidden";
  return all.length;
}

/** Takes fixed and sticky parts out of the flow so a tall picture
 * shows each once; returns how many were held. */
export function holdFixed(): number {
  const w = window as unknown as { __held?: [HTMLElement, string, string][] };
  w.__held = [];
  for (const e of Array.from(document.querySelectorAll<HTMLElement>("*"))) {
    const s = getComputedStyle(e).position;
    if (s !== "fixed" && s !== "sticky") continue;
    const box = e.getBoundingClientRect();
    // A tall sticky part is a pinned scene: making it plain would
    // fold the page up, so it stays as it is.
    if (s === "sticky" && box.height > innerHeight * 0.5) continue;
    const low = box.top > innerHeight / 2;
    w.__held.push([e, e.style.cssText, s]);
    if (low && s === "fixed") e.style.setProperty("visibility", "hidden",
      "important");
    else e.style.setProperty("position", s === "fixed" ? "absolute"
      : "relative", "important");
  }
  return w.__held.length;
}

/** Puts the fixed and sticky parts back as they were. */
export function releaseFixed(): void {
  const w = window as unknown as { __held?: [HTMLElement, string, string][] };
  for (const [e, css] of w.__held ?? []) e.style.cssText = css;
  w.__held = [];
}
