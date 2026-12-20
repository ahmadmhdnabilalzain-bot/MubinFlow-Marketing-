// The client's site the blog sits in: its name, its address and the
// language its pages are written in.
import type { Lang } from "./post";

export type BlogSite = {
  client: string; name: string;
  /** https://example.ae, no trailing slash. */
  baseUrl: string; lang: Lang;
  /** The folder the blog lives in, `blog` by default. */
  folder?: string;
};

const BASE = /^https:\/\/[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/;
const FOLDER = /^[a-z0-9][a-z0-9-]{0,30}$/;

export const folderOf = (s: BlogSite): string => s.folder ?? "blog";

export function siteProblems(s: BlogSite): string[] {
  const bad: string[] = [];
  if (!s.client.trim()) bad.push("the site has a client");
  if (!s.name.trim() || s.name.length > 80) bad.push("the site has a name");
  if (!BASE.test(s.baseUrl)) bad.push("the address is https, with no path "
    + "and no closing slash");
  if (!FOLDER.test(folderOf(s))) bad.push("the blog folder is a plain "
    + "lower-case name");
  return bad;
}

/** The page address of a post, from the site root. */
export const postPath = (s: BlogSite, slug: string): string =>
  `/${folderOf(s)}/${slug}/`;
export const indexPath = (s: BlogSite): string => `/${folderOf(s)}/`;
export const feedPath = (s: BlogSite): string =>
  `/${folderOf(s)}/feed.xml`;
