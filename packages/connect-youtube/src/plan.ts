// What a post asks for, read from the product's own record: the words,
// the media and the platform fields (`platformFields`, scalars only).
// Each field is checked here against the Video resource page; one that
// fails refuses the whole post before any call is made.
import type { MarketingPost } from "@payroll/contract";

export type Extra = {
  title: string; description?: string; tags: string[];
  category?: string; privacy: "public" | "unlisted" | "private";
  publishAt?: string; cover?: string; kids: boolean;
  synthetic?: boolean; notify?: boolean;
};
const FILE = /^(?!\/)(?!.*\.\.)[a-z0-9_./-]+$/;
const NO_ANGLE = /^[^<>]*$/;
const PRIVACY = ["public", "unlisted", "private"] as const;

/** Tags: at most 500 characters in all, a separator between tags and
 * two for each tag holding a space (the Video resource page). */
function tagsOf(raw: string): string[] | string {
  const tags = raw.split(",").map((t) => t.trim()).filter(Boolean);
  const len = tags.reduce((n, t) => n + t.length
    + (t.includes(" ") ? 2 : 0), 0) + Math.max(0, tags.length - 1);
  return len > 500 || tags.some((t) => !NO_ANGLE.test(t))
    ? "tags: at most 500 characters in all, no < or >" : tags;
}

/** The longest each text field may be. */
const TEXT = { title: 100, tags: 600, categoryId: 4, coverFile: 300,
  privacyStatus: 10 };

/** A field given in a form that cannot be used is refused, never
 * dropped in silence. */
function unusable(o: Record<string, unknown>): string | undefined {
  for (const [k, max] of Object.entries(TEXT)) {
    const v = o[k];
    if (v !== undefined && (typeof v !== "string" || v.length > max)) {
      return `${k}: text of at most ${max} characters`;
    }
  }
  return o.schedule !== undefined && typeof o.schedule !== "boolean"
    ? "schedule: true or false" : undefined;
}

/** The platform fields of a post, or the reason one is refused. */
export function extrasOf(post: MarketingPost, nowMs: number):
Extra | string {
  const o = (post.platformFields.other ?? {}) as Record<string,
    string | number | boolean>;
  const wrong = unusable(o);
  if (wrong) return wrong;
  const str = (k: keyof typeof TEXT) => o[k] as string | undefined;
  const first = (post.words ?? "").split("\n")[0]!.trim().slice(0, 100);
  const title = str("title") ?? first;
  if (!title || !NO_ANGLE.test(title)) return "title: 1 to 100 "
    + "characters, no < or >";
  if (post.words !== undefined && (post.words.length > 5000
    || !NO_ANGLE.test(post.words))) return "words: at most 5000 "
    + "characters, no < or > (the description)";
  if (typeof o.madeForKids !== "boolean") return "madeForKids: say true "
    + "or false; the audience is the channel owner's to declare";
  const tags = tagsOf(str("tags") ?? "");
  if (typeof tags === "string") return tags;
  const category = str("categoryId");
  if (category !== undefined && !/^\d{1,4}$/.test(category)) {
    return "categoryId";
  }
  const cover = str("coverFile");
  if (cover !== undefined && !FILE.test(cover)) return "coverFile";
  const asked = str("privacyStatus") ?? ({ public: "public",
    private: "private" } as Record<string, string>)[
    post.platformFields.privacy ?? ""];
  if (post.platformFields.privacy === "followers") return "privacy: "
    + "YouTube has no followers-only setting; say unlisted with "
    + "privacyStatus";
  if (asked !== undefined && !(PRIVACY as readonly string[])
    .includes(asked)) return "privacyStatus";
  // Private unless the post says otherwise: the safer default.
  let privacy = (asked ?? "private") as Extra["privacy"];
  let publishAt: string | undefined;
  if (o.schedule === true) {
    if (privacy !== "private" && asked !== undefined) return "a "
      + "scheduled video is private until its time (the page)";
    privacy = "private";
    const at = Date.parse(post.dueAt);
    if (!(at > nowMs)) return "schedule: dueAt is not in the future, "
      + "and a past time would publish at once (the page)";
    publishAt = new Date(at).toISOString();
  }
  return { title, tags, kids: o.madeForKids, privacy,
    ...(post.words ? { description: post.words } : {}),
    ...(category ? { category } : {}), ...(cover ? { cover } : {}),
    ...(publishAt ? { publishAt } : {}),
    ...(typeof post.platformFields.generatedContentLabel === "boolean"
      ? { synthetic: post.platformFields.generatedContentLabel } : {}),
    ...(typeof o.notifySubscribers === "boolean"
      ? { notify: o.notifySubscribers } : {}) };
}

/** The Video resource sent to start an upload. */
export function videoBody(x: Extra): Record<string, unknown> {
  return { snippet: { title: x.title,
    ...(x.description ? { description: x.description } : {}),
    ...(x.tags.length ? { tags: x.tags } : {}),
    ...(x.category ? { categoryId: x.category } : {}) },
  status: { privacyStatus: x.privacy,
    selfDeclaredMadeForKids: x.kids,
    ...(x.publishAt ? { publishAt: x.publishAt } : {}),
    ...(x.synthetic !== undefined ? { containsSyntheticMedia:
      x.synthetic } : {}) } };
}
