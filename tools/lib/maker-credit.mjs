// The maker credit of an order's signed footer, "MubinFlow is made by
// <maker>, Dubai, United Arab Emirates.": a sentence the owner signed,
// the one place the brand stands alone (4sv names apps). Only that whole
// sentence, word for word, is set aside before the brand check. Pure.
const CREDIT = /^MubinFlow is made by [^.!?"]+, Dubai, United Arab Emirates\.$/;

/** The signed footer lines that are a maker credit. */
export const makerCredits = (lines = []) => lines.filter((l) =>
  CREDIT.test(l));

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The credits of an order: from the footer its signed intake quotes. */
export function creditsOfIntake(intake) {
  const footer = (intake?.deliverables?.list ?? [])
    .find((d) => /^Footer:/i.test(d)) ?? '';
  return makerCredits([...footer.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
}

/** `text` without each signed credit that stands as its own sentence. */
export function withoutCredits(text, credits = []) {
  return credits.reduce((t, c) => t.replace(new RegExp(
    `(^|[\\n"“]|[.!?]\\s)${esc(c)}(?=$|[\\s"”])`, 'g'), '$1'),
  String(text));
}
