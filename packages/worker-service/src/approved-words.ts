// The words of a post: the released copy, whole. Never cut and never
// taken from a copy that is not released; longer than the platform
// takes, the piece waits for new words.
import { marketingLanguageCodes } from "@payroll/contract";
import { checkCopyFor } from "@payroll/marketing-delivery-profiles";

type Body = Record<string, any>;
type Copy = { body: Body; envelope: { status: string } };
export type Words = { words: string } | { why: string };

const NOT_YET = { why: "its words are not approved yet" };
/** The platform's own published limit, by its delivery profile. */
const LIMIT: Record<string, string> = { instagram: "instagram.caption",
  tiktok: "tiktok.caption", facebook: "facebook.post", x: "x.post",
  linkedin: "linkedin.post", threads: "threads.post",
  pinterest: "pinterest.description", youtube: "youtube.description" };

/** `copy` is the newest of the piece in any state; `planned` whether
 * the calendar starts a copy for it; else its hook stands in. */
export function wordsOf(copy: Copy | undefined, planned: boolean,
  said: Body): Words {
  if (!copy) {
    return planned ? NOT_YET : { words: String(said.hook ?? "") };
  }
  if (copy.envelope.status !== "released") return NOT_YET;
  const want = marketingLanguageCodes(String(said.language));
  const assets: Body[] = copy.body.assets ?? [];
  const lines = want.map((lang) => {
    const a = assets.find((x) => x.language === lang);
    const w = a?.body?.[0]?.words ?? a?.headline?.[0]?.words;
    return typeof w === "string" ? w : "";
  });
  return lines.every(Boolean) ? { words: lines.join("\n\n") }
    : { why: "its copy has no words in the slot's language" };
}

/** Why the words do not fit the platform, or null. A capability row
 * that states a character limit is read first. */
export function tooLong(platform: string, words: string,
  rows: readonly Body[]): string | null {
  const stated = rows.filter((r) => r.platform === platform)
    .flatMap((r) => (r.limits ?? []) as Body[])
    .filter((l) => l.unit === "characters").map((l) => Number(l.value));
  const over = "its words are longer than the platform takes";
  if (stated.length) {
    return [...words].length > Math.min(...stated) ? over : null;
  }
  const r = checkCopyFor(LIMIT[platform] ?? platform, { text: words });
  if ("refused" in r) return "no text limit is held for this platform";
  return r.findings.some((f) => f.level === "fault"
    && /over|limit|characters/i.test(f.message)) ? over : null;
}
