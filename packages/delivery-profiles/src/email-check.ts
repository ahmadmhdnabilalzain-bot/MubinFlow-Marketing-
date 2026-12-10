// The checker for email: the size of the body, the width of the body,
// and whether every picture has alt text.
import { EMAIL_BODY } from "./email-data";
import type { ExtraProfile } from "./market-core";

export type EmailReport = {
  ok: boolean; differences: string[]; advice: string[];
};

const IMG = /<img\b[^>]*>/gi;
const hasAlt = (tag: string) => /\balt\s*=\s*("[^"]+"|'[^']+')/i.test(tag);

/** Holds the html of a message to the body row. The size is a
 * third-party figure, so over it is advice; a picture with no alt
 * text is a difference (the product's own rule for every message). */
export function checkEmailHtml(html: string,
  p: ExtraProfile = EMAIL_BODY): EmailReport {
  const differences: string[] = [], advice: string[] = [];
  const bytes = Buffer.byteLength(html, "utf8");
  const max = p.fileBytes?.max;
  if (max !== undefined && bytes > max) advice.push(`the message is `
    + `${bytes} bytes; over ${max} it may be clipped (third-party `
    + `figure: confirm with the platform)`);
  const pics = html.match(IMG) ?? [];
  const bare = pics.filter((t) => !hasAlt(t)).length;
  if (bare) differences.push(`${bare} of ${pics.length} pictures have `
    + `no alt text`);
  const wide = /<(?:table|div)\b[^>]*\bwidth\s*=\s*["']?(\d+)/i
    .exec(html)?.[1];
  const limit = p.widthPx?.max;
  if (wide && limit !== undefined && Number(wide) > limit) advice.push(
    `the body is ${wide} px wide; ${p.widthPx?.deliver} is the width `
    + `to deliver`);
  return { ok: differences.length === 0, differences, advice };
}
