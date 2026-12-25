// The stored files a post of one piece takes: for a carousel or a story
// set every picture in its order, each in one size; else one file.
import { marketingLanguageCodes } from "@payroll/contract";

type Row = Record<string, any>;
export type Job = { result?: string };

const SETS = new Set(["carousel", "story-set"]);
const MEDIA = new Set(["image", "carousel", "video", undefined]);

/** The picture a file is of, whatever its size or version. */
const pictureOf = (r: Row, i: number) => String(r.fileName
  ?? r.assetId ?? i).toLowerCase().replace(/\.[a-z0-9]+$/, "")
  .replace(/_\d+x\d+/g, "").replace(/_v\d+$/, "");

/** The language tags a file name may carry: the languages clients here
 * write in (5bf). Other two-letter words in a name are not languages. */
const TAGGED = /_(ar|en|fr|hi|ur|ru|zh|tl|ml|fa|de|es|bn|ta)(?=_|\.|$)/;

const otherLanguage = (r: Row, lang: string) => {
  const tag = TAGGED.exec(
    String(r.fileName ?? "").toLowerCase())?.[1];
  return !!tag && !marketingLanguageCodes(lang).includes(tag);
};

const kept = (r: Row, jobs: Job[]) => {
  const hash = String(r.fileHash ?? "").slice(0, 24);
  return hash ? jobs.find((j) => j.result?.includes(hash))?.result : "";
};

export function filesOf(rows: Row[], jobs: Job[], type: string,
  lang: string): { media: string[] } | { why: string } {
  const pictures = new Map<string, string | undefined>();
  rows.forEach((r, i) => {
    if (!MEDIA.has(r.mediaType) || otherLanguage(r, lang)) return;
    const p = pictureOf(r, i);
    pictures.set(p, pictures.get(p) || kept(r, jobs) || undefined);
  });
  const got = [...pictures.values()];
  if (!got.some(Boolean)) return { why: "no rendered file is kept" };
  if (!SETS.has(type)) return { media: [got.find(Boolean)!] };
  return got.every(Boolean) ? { media: got as string[] }
    : { why: "a picture of the set has no kept file" };
}
