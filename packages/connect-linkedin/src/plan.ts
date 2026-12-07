// What a post asks for, read from the product's own record: the
// words as LinkedIn's "little" text (reserved characters escaped,
// plain #tags as hashtag templates), the media, and the platform
// fields (`platformFields.other`, scalars only). Each field is
// checked here; one that fails refuses the whole post before any
// call is made.
import type { MarketingPost } from "@payroll/contract";

export type Extra = {
  alt: (i: number) => string | undefined; title?: string;
  description?: string; link?: string; cover?: string;
  captions?: string; thumb?: string; noReshare: boolean;
};
const FILE = /^(?!\/)(?!.*\.\.)[a-z0-9_./-]+$/;
/** Characters the little text page reserves (read 2026-12-07). */
const RESERVED = /[|{}@[\]()<>#\\*_~]/g;
const esc = (s: string) => s.replace(RESERVED, (c) => `\\${c}`);
const TAG = /(^|\s)#([\p{L}\p{N}]{1,100})(?![\p{L}\p{N}_])/gu;

/** Plain words as little text. */
export function little(words: string): string {
  let out = "", at = 0;
  for (const m of words.matchAll(TAG)) {
    const i = m.index! + m[1]!.length;
    out += esc(words.slice(at, i)) + `{hashtag|\\#|${esc(m[2]!)}}`;
    at = i + 1 + m[2]!.length;
  }
  return out + esc(words.slice(at));
}

/** The platform fields of a post, or the reason one is refused. */
export function extrasOf(post: MarketingPost): Extra | string {
  const o = (post.platformFields.other ?? {}) as Record<string,
    string | number | boolean>;
  const str = (k: string, max: number) => typeof o[k] === "string"
    && (o[k] as string).length <= max ? o[k] as string : undefined;
  const file = (k: string) => {
    const v = str(k, 300);
    return v === undefined || FILE.test(v) ? v : null;
  };
  const cover = file("coverFile"), captions = file("captionsFile");
  const thumb = file("thumbFile");
  if (cover === null || captions === null || thumb === null) {
    return "coverFile, captionsFile or thumbFile";
  }
  const link = str("link", 500);
  if (link !== undefined && !/^https:\/\/[^\s]{1,480}$/.test(link)) {
    return "link: an https address";
  }
  const alt = (k: string) => str(k, 4086);
  return { alt: (i) => alt(`altText${i + 1}`) ?? (i === 0
    ? alt("altText") : undefined), noReshare: o.disableReshare === true,
  ...(cover ? { cover } : {}), ...(captions ? { captions } : {}),
  ...(thumb ? { thumb } : {}), ...(link ? { link } : {}),
  ...(str("title", 400) ? { title: str("title", 400)! } : {}),
  ...(str("description", 1000) ? { description: str("description",
    1000)! } : {}) };
}
