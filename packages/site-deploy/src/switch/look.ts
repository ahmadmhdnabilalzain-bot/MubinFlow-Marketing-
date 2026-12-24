// What the host shows now. Nothing here is remembered between runs: the
// block in their `.htaccess` names our folder, and the folder's marker
// says whether it is ours.
import type { SiteFile } from "../adapter";
import type { Http } from "../http";
import { shaOf } from "./hash";
import { pagesOf } from "../launch/checks";
import { findBlocks, MARKER, type Found, type Redirect }
  from "./block";
import { encoded, fetched, readFile, type Root } from "./folder";

export const HTACCESS = ".htaccess";
/** A folder of ours, named on the order before anything was in it. */
export type Folder = { name: string; id: string; print: string };

export type Seen = Found & { bytes: Uint8Array | null };

export async function look(r: Root): Promise<Seen> {
  const bytes = await readFile(r, HTACCESS);
  return { bytes, ...findBlocks(bytes ?? new Uint8Array()) };
}

export async function ours(r: Root, f: Folder): Promise<boolean> {
  const got = await readFile(r, `${f.name}/${MARKER}`);
  return got !== null && new TextDecoder().decode(got) === f.id;
}

/** What the live address is held against: kept on the order, so that a
 * later run makes the same checks as the one that wrote. */
export type Sent = { path: string; sha: string };
export type Checks = { pages: Sent[]; redirects: Redirect[] };
export const checksOf = (files: SiteFile[], redirects: Redirect[]):
  Checks => ({ redirects, pages: files.filter((f) =>
    f.path.endsWith(".html")).map((f) => ({ path: f.path,
    sha: shaOf(f.bytes) })) });
export const UNCHECKABLE = "its pages cannot be checked from the record";

/** Faults on the live address, asked for past every cache. */
export async function liveFaults(http: Http, base: string, id: string,
  checks: Checks, fresh: () => string): Promise<string[]> {
  const { pages: files, redirects } = checks;
  const get = (path: string) => fetched(http, `${base}${path}?mf=${fresh()}`);
  const mark = await get(`/${MARKER}`);
  if (mark?.status !== 200 || new TextDecoder().decode(mark.body) !== id) {
    return [`${base} does not serve the new version`];
  }
  const bad: string[] = [];
  for (const page of pagesOf(files)) {
    const fileOf = (at: string) => files.find((f) => `/${f.path}`
      .replace(/(^\/|\/)index\.html$/, "$1") === at);
    // a page the build redirects from shows the page it sends to, where
    // the host reads that rule, and its own where it does not
    const to = redirects.find((r) => r.from === page)?.to;
    const shown = [fileOf(page), ...(to ? [fileOf(to)] : [])];
    const got = await get(encoded(page));
    if (got?.status !== 200) bad.push(`${page} did not answer`);
    else if (!shown.some((f) => f && shaOf(got.body) === f.sha)) {
      bad.push(`${page} is not the page that was sent`);
    }
  }
  return bad;
}
