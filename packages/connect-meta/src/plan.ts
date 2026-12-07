// What a post asks for, read from the product's own record: the
// words, the media, and the platform fields (`platformFields.other`,
// scalars only). Each field is checked here; one that fails refuses
// the whole post before any call is made.
import type { MarketingPost } from "@payroll/contract";
import { isId } from "./graph";

/** One account tagged in a picture: a handle or id and a place in it. */
export type Tag = { who: string; x: number; y: number };

export type Extra = {
  alt: (i: number) => string | undefined; cover?: string;
  thumbOffsetMs?: number; share?: boolean; location?: string;
  collaborators: string[]; tags: Tag[]; title?: string; link?: string;
};
const HANDLE = /^[A-Za-z0-9._]{1,30}$/;
const FILE = /^(?!\/)(?!.*\.\.)[a-z0-9_./-]+$/;

function tagsOf(raw: string, who: RegExp): Tag[] | string {
  const out: Tag[] = [];
  for (const t of raw.split(";").filter(Boolean)) {
    const [w, x, y] = t.split(":");
    const px = Number(x), py = Number(y);
    if (!w || !who.test(w) || !(px >= 0 && px <= 1)
      || !(py >= 0 && py <= 1) || x === "" || y === "") {
      return "tags: name:x:y with x and y between 0 and 1";
    }
    out.push({ who: w, x: px, y: py });
  }
  return out.length <= 20 ? out : "tags: at most 20";
}

/** The platform fields of a post, or the reason one is refused. */
export function extrasOf(post: MarketingPost,
  platform: "instagram" | "facebook"): Extra | string {
  const o = (post.platformFields.other ?? {}) as Record<string,
    string | number | boolean>;
  const str = (k: string, max: number) => typeof o[k] === "string"
    && (o[k] as string).length <= max ? o[k] as string : undefined;
  const alt = (k: string) => str(k, 1000);
  const location = str("locationId", 30);
  if (location !== undefined && !isId(location)) return "locationId";
  const collab = (str("collaborators", 200) ?? "").split(",")
    .filter(Boolean);
  if (collab.length > 3 || collab.some((c) => !HANDLE.test(c))) {
    return "collaborators: at most 3 handles";
  }
  const cover = str("coverFile", 300);
  if (cover !== undefined && !FILE.test(cover)) return "coverFile";
  const t = tagsOf(str("tags", 2000) ?? "",
    platform === "instagram" ? HANDLE : /^\d{1,30}$/);
  if (typeof t === "string") return t;
  const off = o.thumbOffsetMs;
  if (off !== undefined && !(typeof off === "number" && off >= 0
    && Number.isInteger(off))) return "thumbOffsetMs";
  return { alt: (i) => alt(`altText${i + 1}`) ?? (i === 0 ? alt("altText")
    : undefined), collaborators: collab, tags: t,
  ...(cover ? { cover } : {}), ...(location ? { location } : {}),
  ...(typeof off === "number" ? { thumbOffsetMs: off } : {}),
  ...(typeof o.shareToFeed === "boolean" ? { share: o.shareToFeed } : {}),
  ...(str("title", 200) ? { title: str("title", 200)! } : {}),
  ...(str("link", 500) ? { link: str("link", 500)! } : {}) };
}
