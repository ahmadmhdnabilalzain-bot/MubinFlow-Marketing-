// What a post asks for, or why it is refused, from the create-Pin
// page and the guide (read 2026-12-10): a Pin is one picture or one
// video on a board; title up to 100 characters, description up to
// 800, link up to 2048, alt text up to 500.
import type { MarketingPost } from "@payroll/contract";
import { marketingIsPlainText } from "@payroll/marketing/marketing";
import { isId } from "./call";

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 800;
export const LINK_MAX = 2048;
export const ALT_MAX = 500;

export type Plan = {
  kind: "image" | "video"; file: string; board: string;
  section?: string; title?: string; description?: string;
  link?: string; alt?: string; ai: boolean; cover?: string;
};

const IMAGE = /\.jpe?g$/i;
const VIDEO = /\.(mp4|mov|m4v)$/i;
const STATES = ["ready", "scheduled", "publishing"];
const url = (v: string) => v.length <= LINK_MAX && /^https?:\/\/\S+$/.test(v);

function field(o: Record<string, string | number | boolean>, k: string,
  max: number): string | undefined | false {
  const v = o[k];
  if (v === undefined) return undefined;
  return typeof v === "string" && v.length > 0 && [...v].length <= max
    && marketingIsPlainText(v) ? v : false;
}

function kindProblem(p: MarketingPost): string | undefined {
  if (p.kind !== "image" && p.kind !== "short-video") {
    return `the pages read offer no "${p.kind}" Pin: a Pin is a picture `
      + "or a video";
  }
  if (p.media.length !== 1) return "a Pin holds one picture or one video";
  const f = p.media[0]!;
  if (p.kind === "image" && !IMAGE.test(f)) return "a picture goes up as "
    + "JPEG: the page shows only image/jpeg as a content type";
  if (p.kind === "short-video" && !VIDEO.test(f)) return "a video is "
    + ".mp4, .mov or .m4v, as the guide says";
  if (p.platformFields.privacy && p.platformFields.privacy !== "public") {
    return "a Pin takes its board's privacy; none is set on the Pin";
  }
  return STATES.includes(p.state) ? undefined
    : `a post in state "${p.state}" is not published`;
}

/** The plan, or the reason it is refused. */
export function plan(p: MarketingPost): Plan | string {
  const bad = kindProblem(p);
  if (bad) return bad;
  const o = (p.platformFields.other ?? {}) as Record<string,
    string | number | boolean>;
  if (typeof o.boardId !== "string" || !isId(o.boardId)) {
    return "boardId: the board's id, digits only";
  }
  const section = o.boardSectionId;
  if (section !== undefined && !(typeof section === "string"
    && isId(section))) return "boardSectionId: digits only";
  const title = field(o, "title", TITLE_MAX);
  const alt = field(o, "altText", ALT_MAX);
  if (title === false || alt === false) return `title is up to ${
    TITLE_MAX} and altText up to ${ALT_MAX} characters, plain`;
  if (p.words !== undefined && [...p.words].length > DESCRIPTION_MAX) {
    return `words over ${DESCRIPTION_MAX} characters: the page's limit `
      + "for a description";
  }
  const link = o.link === undefined ? undefined : String(o.link);
  if (link !== undefined && !url(link)) return "link: an http or https "
    + `address of at most ${LINK_MAX} characters`;
  const cover = o.coverImageUrl === undefined ? undefined
    : String(o.coverImageUrl);
  if (p.kind === "short-video" && !(cover && url(cover))) {
    return "a video Pin needs coverImageUrl: the guide asks for a valid "
      + "image address, or Pinterest answers 400";
  }
  return { kind: p.kind === "image" ? "image" : "video",
    file: p.media[0]!, board: o.boardId, ai: p.platformFields
      .generatedContentLabel === true,
    ...(section ? { section: String(section) } : {}),
    ...(title ? { title } : {}), ...(alt ? { alt } : {}),
    ...(p.words ? { description: p.words } : {}),
    ...(link ? { link } : {}), ...(cover && p.kind === "short-video"
      ? { cover } : {}) };
}
