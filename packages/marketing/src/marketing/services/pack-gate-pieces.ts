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

/** Every string held under `ar` or `arabic`, however deep. */
function arabicUnder(v: unknown, where: string, out: Piece[]) {
  if (Array.isArray(v)) {
    v.forEach((x, i) => arabicUnder(x, `${where}[${i + 1}]`, out));
    return;
  }
  for (const [k, x] of Object.entries(rec(v))) {
    if (typeof x !== "string") arabicUnder(x, `${where} ${k}`, out);
    else if (k === "ar" || k === "arabic" || k === "titleAr"
      || k === "descriptionAr") out.push({ where: `${where} ${k}`, text: x });
  }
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

/** The Arabic the client's public would read, each with its register. */
export function arabicPieces(artifact: string, body: Body):
  (Piece & { register: string })[] {
  if (artifact === "copy-deliverable") {
    return assetsOf(body).flatMap((a) =>
      [...a.headlines, ...a.bodies, a.action].filter(hasArabicLetters)
        .map((text) => ({ where: a.heading, text,
          register: a.register || "msa" })));
  }
  const out: Piece[] = [];
  for (const k of ["pages", "firstScreen", "home", "contactForm"]) {
    arabicUnder(body[k], k, out);
  }
  const register = str(rec(rec(body.brief).arabic).register) || "msa";
  return out.filter((p) => hasArabicLetters(p.text))
    .map((p) => ({ ...p, register }));
}
