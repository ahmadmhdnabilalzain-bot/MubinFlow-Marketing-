// The maker credit of a signed footer ("MubinFlow is made by ...") names
// the company, not a product. Only that whole signed sentence, standing
// as its own line, is taken out before the owner terms read a text. A
// caller without a signed footer gets no exemption.
import { intakeFile } from './need-sources.mjs';

const CREDIT = /^MubinFlow is made by .+\.$/;

/** The maker sentence among the signed footer lines, or null. */
export const makerLineOf = (lines) => (Array.isArray(lines) ? lines : [])
  .find((l) => CREDIT.test(l)) ?? null;

/** The maker sentence of the order's own signed and confirmed intake. */
export function signedMakerLine(order) {
  const footer = (intakeFile(order)?.deliverables?.list ?? [])
    .find((d) => /^Footer:/i.test(d)) ?? '';
  return makerLineOf([...footer.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
}

/** `text` without the lines that are exactly the signed maker line. */
export const withoutMakerLine = (text, line) => (line ? String(text)
  .split('\n').filter((l) => l.trim() !== line).join('\n') : String(text));
