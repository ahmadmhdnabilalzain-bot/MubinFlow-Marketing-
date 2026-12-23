// A blog post as the client's own words, and the checks a draft must
// pass. UAE only (4fq): English, or Modern Standard Arabic written for
// the Emirates; a stamp is Gulf Standard Time (+04:00, no clock change).
// There is no price field anywhere (4ro).
import { hashOf } from "@payroll/marketing-site-deploy";
import { type Answer, ok, refuse } from "./answer";

export type Lang = "en" | "ar";
export const LANGS: readonly Lang[] = ["en", "ar"];
export type PostStatus = "draft" | "shown" | "approved" | "published";
export type Approval = {
  by: "client-owner"; contentHash: string; at: string;
};
export type PostBody = {
  lang: Lang; slug: string; title: string; summary: string;
  paragraphs: string[]; author: string;
  /** When it is dated, in Gulf Standard Time: 2026-12-20T09:00:00+04:00 */
  at: string;
};
export type Post = PostBody & {
  id: string; client: string; status: PostStatus;
  /** The hash of what the client was shown. */
  shownHash?: string; approval?: Approval;
  /** What the client asked to change, when they sent it back. */
  note?: string;
};

const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/;
export const STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+04:00$/;
const ARABIC = /[\u0600-\u06FF\u0750-\u077F]/;
const LATIN = /[A-Za-z]/;
// Control characters, and the bidi overrides and embeddings that make
// text read differently from how it is stored (Trojan Source).
const BAD = new RegExp("[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F"
  + "\\u202A-\\u202E\\u2066-\\u2069]");

const within = (s: string, min: number, max: number) =>
  s.trim().length >= min && s.length <= max;

/** What is wrong with a body, in plain words; empty when it is fine. */
export function bodyProblems(b: PostBody): string[] {
  const bad: string[] = [];
  if (!LANGS.includes(b.lang)) bad.push("the language is English or Arabic");
  if (!SLUG.test(b.slug)) bad.push("the address is lower-case letters, "
    + "digits and hyphens");
  if (!within(b.title, 3, 120)) bad.push("the title is 3 to 120 characters");
  if (!within(b.summary, 1, 300)) bad.push("the summary is up to 300 "
    + "characters");
  if (!within(b.author, 1, 80)) bad.push("the author is named");
  if (b.paragraphs.length < 1 || b.paragraphs.length > 60
    || b.paragraphs.some((p) => !within(p, 1, 2000))) {
    bad.push("a post has 1 to 60 paragraphs of up to 2000 characters");
  }
  if (!STAMP.test(b.at) || Number.isNaN(Date.parse(b.at))) {
    bad.push("the date is a Gulf Standard Time stamp (+04:00)");
  }
  const all = [b.title, b.summary, b.author, ...b.paragraphs];
  if (all.some((s) => BAD.test(s))) bad.push("the text holds a control or "
    + "direction-override character");
  if (b.lang === "ar" && !(ARABIC.test(b.title) && ARABIC.test(b.summary)
    && ARABIC.test(b.paragraphs[0] ?? ""))) {
    bad.push("an Arabic post has its title, summary and opening in Arabic");
  }
  if (b.lang === "en" && !LATIN.test(b.title)) {
    bad.push("an English post has an English title");
  }
  return bad;
}

const bodyOf = (p: PostBody): PostBody => ({ lang: p.lang, slug: p.slug,
  title: p.title, summary: p.summary, paragraphs: [...p.paragraphs],
  author: p.author, at: p.at });

/** A stable hash of the words and the address, nothing else: what the
 * client approves is exactly what is hashed. */
export const contentHash = (p: PostBody): string => hashOf(bodyOf(p));

/** Step one: a draft, not yet shown to anyone. */
export function draftPost(
  client: string, id: string, body: PostBody,
): Answer<{ post: Post }> {
  if (!client.trim() || !id.trim()) return refuse("draft-owner",
    "a post belongs to a client and has an id", "retry");
  const bad = bodyProblems(body);
  if (bad.length) return refuse("draft-invalid", bad.join("; "), "retry");
  return ok({ post: { ...bodyOf(body), id, client, status: "draft" } });
}

/** An edit puts the post back to a draft: whatever was shown or
 * approved no longer holds for the changed words. */
export function editPost(
  p: Post, change: Partial<PostBody>,
): Answer<{ post: Post }> {
  const body = bodyOf({ ...bodyOf(p), ...change });
  const bad = bodyProblems(body);
  if (bad.length) return refuse("draft-invalid", bad.join("; "), "retry");
  return ok({ post: { ...body, id: p.id, client: p.client,
    status: "draft" } });
}
