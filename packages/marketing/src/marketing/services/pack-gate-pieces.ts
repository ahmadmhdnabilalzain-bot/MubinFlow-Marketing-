// The words and figures a submitted body holds, as the pack gates read
// them. A body is read defensively: a draft may still be out of shape,
// and its shape is another check's to refuse.

export type Body = Record<string, unknown>;
export type Piece = { where: string; text: string };

export const rec = (v: unknown): Body =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? v as Body : {};
export const list = (v: unknown): Body[] =>
  Array.isArray(v) ? v.map(rec) : [];
export const str = (v: unknown): string => typeof v === "string" ? v : "";

const ARABIC = /[\u0600-\u06FF]/;
export const hasArabicLetters = (s: string) => ARABIC.test(s);

const AR_KEYS = ["ar", "arabic", "titleAr", "descriptionAr"];
const EN_KEYS = ["en", "english", "titleEn", "descriptionEn"];
/** The client's filed legal text is carried whole, never rewritten. */
const LEGAL_PATH = /^\/?(privacy|terms)/i;

export type Line = Piece & { legal: boolean };

/** Every string held under one of `keys`, however deep. */
function under(v: unknown, where: string, keys: string[], legal: boolean,
  out: Line[]) {
  if (Array.isArray(v)) {
    v.forEach((x, i) => under(x, `${where}[${i + 1}]`, keys, legal, out));
    return;
  }
  for (const [k, x] of Object.entries(rec(v))) {
    if (typeof x !== "string") under(x, `${where} ${k}`, keys, legal, out);
    else if (keys.includes(k)) {
      out.push({ where: `${where} ${k}`, text: x, legal });
    }
  }
}

/** The words of a website's pages and first screen, home and form. */
function websiteWords(body: Body, keys: string[]): Line[] {
  const out: Line[] = [];
  list(body.pages).forEach((p, i) => under(p, `pages[${i + 1}]`, keys,
    LEGAL_PATH.test(str(p.path)), out));
  for (const k of ["firstScreen", "home", "contactForm", "turns"]) {
    under(body[k], k, keys, false, out);
  }
  return out;
}

/** A button label has no gloss field, so an Arabic one carries its
 * English in quotes after it: the gloss is not part of the words. */
const unglossed = (s: string) => hasArabicLetters(s)
  ? s.replace(/[,\u060C]?\s*"[^"\u0600-\u06FF]*"\s*$/, "") : s;

/** The copy assets with their words: heading, placement and lines. */
export function assetsOf(body: Body) {
  return list(body.assets).map((a) => {
    const lines = (k: string) => list(a[k]).map((w) => str(w.words))
      .filter(Boolean);
    const placement = typeof a.placement === "string" ? a.placement
      : JSON.stringify(a.placement ?? "");
    return { heading: str(a.heading), placement,
      said: `${str(a.heading)} ${placement}`,
      register: str(rec(a.arabicRegisterDigitsAndRoute).register),
      headlines: lines("headline"), bodies: lines("body"),
      action: unglossed(str(rec(a.callToAction).label)) };
  });
}

const copyWords = (body: Body) => assetsOf(body).flatMap((a) =>
  [...a.headlines, ...a.bodies, a.action].filter(Boolean)
    .map((text) => ({ where: a.heading, text, legal: false,
      register: a.register || "msa" })));

/** Promise words stand in English too, so every line is read. */
export function everyLine(artifact: string, body: Body): Line[] {
  return artifact === "copy-deliverable" ? copyWords(body)
    : websiteWords(body, [...AR_KEYS, ...EN_KEYS]);
}

/** The Arabic the client's public would read, each with its register. */
export function arabicPieces(artifact: string, body: Body):
  (Line & { register: string })[] {
  if (artifact === "copy-deliverable") {
    return copyWords(body).filter((p) => hasArabicLetters(p.text));
  }
  const register = str(rec(rec(body.brief).arabic).register) || "msa";
  return websiteWords(body, AR_KEYS)
    .filter((p) => hasArabicLetters(p.text))
    .map((p) => ({ ...p, register }));
}
