/** One fault in written copy, with its place (UTF-16 offsets, as a
 * JavaScript string counts them) and, where one exists, the text that
 * replaces `text.slice(start, end)`. `advice` does not fail a piece. */
export type MarketingCopyFault = {
  rule: string;
  level: "fault" | "advice";
  message: string;
  start: number;
  end: number;
  excerpt: string;
  fix?: string;
};

/** Builds a fault from its place. */
export function marketingCopyFault(text: string, rule: string,
  level: MarketingCopyFault["level"], start: number, end: number,
  message: string, fix?: string): MarketingCopyFault {
  const f: MarketingCopyFault = { rule, level, message, start, end,
    excerpt: text.slice(start, end) };
  if (fix !== undefined) f.fix = fix;
  return f;
}

/** Arabic letters, as the blocks of the pack's own check hold them. */
export const MARKETING_ARABIC_LETTER = new RegExp(
  "[\\u0621-\\u064A\\u066E-\\u06D3\\u06FA-\\u06FF\\u0750-\\u077F" +
  "\\u08A0-\\u08C9\\uFB50-\\uFDFF\\uFE70-\\uFEFF]");
