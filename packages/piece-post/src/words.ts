import { checkCopyFor, getCopyLimit } from
  "@payroll/marketing-delivery-profiles";
import { cityById } from "@payroll/marketing-field-library";
import { marketingVisibleOf as seen } from
  "@payroll/marketing-social-templates";
import type { PieceSpec } from "@payroll/marketing-package-plan";
import type { Network, Piece } from "./types";

export interface Words {
  caption: string; title: string | null; hashtags: string[];
  altText: string;
}

const tag = (t: string) => "#" + t.replace(/^#+/, "")
  .replace(/[^\p{L}\p{N}_]/gu, "");

/** The client's emirate, in the piece's first language. */
function placeOf(p: Piece): string {
  const city = p.emirate ? cityById(p.emirate) : undefined;
  if (!city) return "";
  return p.spec.languages[0] === "ar" ? city.ar.replace(/ /g, "_") : city.en;
}

/** A subject longer than a few words makes no hashtag. */
function subjectOf(p: Piece): string {
  const s = p.subject?.trim() ?? "";
  return s.split(/\s+/).length > 3 || s.length > 30 ? "" : s;
}

/** Brand tags, the client's emirate and subject, then the kind, no
 * repeats, up to the network's hashtag limit (the profiles' data). */
function tagsOf(p: Piece): string[] {
  const own = [...p.brandTags, placeOf(p), subjectOf(p), p.spec.kind]
    .map(tag).filter((t) => t.length > 1);
  const max = getCopyLimit(LIMIT[p.network])?.hashtagsMax ?? 30;
  return [...new Set(own)].slice(0, max);
}

const LIMIT: Record<Network, string> = { instagram: "instagram.caption",
  tiktok: "tiktok.caption", youtube: "youtube.description" };

/** What the picture says to someone who cannot see it. */
function altOf(s: PieceSpec): string {
  const pics = s.beats.map((b) => seen(b.picture).trim())
    .filter(Boolean);
  const lead = seen(s.cover).trim();
  const body = s.kind === "carousel"
    ? pics.map((x, i) => `Slide ${i + 1}: ${x}.`).join(" ")
    : (pics[0] ?? "") + ".";
  return `${lead}. ${body}`.slice(0, 1000);
}

/** Caption, hashtags and alt text, written from the spec. */
export function wordsOf(p: Piece): Words {
  const s = p.spec;
  if (s.kind === "story") {
    // Instagram takes no caption on a story (connect-meta refuses one).
    return { caption: "", hashtags: [], altText: altOf(s), title: null };
  }
  const hook = seen(s.hook).trim();
  const last = seen(s.beats.at(-1)?.text ?? "").trim();
  const lines = [hook, last && last !== hook ? last
    : ""].filter(Boolean);
  const hashtags = tagsOf(p);
  const body = lines.join("\n\n");
  const caption = p.network === "youtube" ? body
    : `${body}\n\n${hashtags.join(" ")}`;
  return { caption, hashtags, altText: altOf(s),
    title: p.network === "youtube" ? hook : null };
}

/** The first published limit the words break, or undefined. */
export function overLimit(n: Network, w: Words): string | undefined {
  const checks: [string, string][] = n === "youtube"
    ? [["youtube.title", w.title ?? ""], ["youtube.description",
      `${w.caption}\n\n${w.hashtags.join(" ")}`]]
    : [[LIMIT[n], w.caption]];
  for (const [id, text] of checks) {
    const r = checkCopyFor(id, { text });
    if ("refused" in r) return r.message;
    const f = r.findings.find((x) => x.level === "fault");
    if (f) return f.message;
  }
  return undefined;
}
