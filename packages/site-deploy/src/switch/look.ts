// What the host shows now. Nothing here is remembered between runs: the
// block in their `.htaccess` names our folder, and the folder's marker
// says whether it is ours.
import type { SiteFile } from "../adapter";
import type { Http } from "../http";
import { shaOf } from "../sent";
import { pagesOf } from "../launch/checks";
import { findBlocks, MARKER, type Found, type Redirect }
  from "./block";
import { at, encoded, fetched, readFile, type Root } from "./folder";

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

/** Faults on the live address, asked for past every cache. */
export async function liveFaults(http: Http, base: string, id: string,
  files: SiteFile[], fresh: () => string, redirects: Redirect[] = []):
  Promise<string[]> {
  const get = (path: string) => fetched(http, `${base}${path}?mf=${fresh()}`);
  const mark = await get(`/${MARKER}`);
  if (mark?.status !== 200 || new TextDecoder().decode(mark.body) !== id) {
    return [`${base} does not serve the new version`];
  }
  const bad: string[] = [];
  for (const page of pagesOf(files)) {
    // a page the build redirects from shows the page it sends to
    const shown = redirects.find((r) => r.from === page)?.to ?? page;
    const file = files.find((f) => `/${f.path}`
      .replace(/(^\/|\/)index\.html$/, "$1") === shown);
    const got = await get(encoded(page));
    if (got?.status !== 200) bad.push(`${page} did not answer`);
    else if (file && shaOf(got.body) !== shaOf(file.bytes)) {
      bad.push(`${page} is not the page that was sent`);
    }
  }
  return bad;
}

/** Writes `bytes` as their `.htaccess`, or takes the file away. */
export async function putHtaccess(r: Root, bytes: Uint8Array | null) {
  const path = at(r, HTACCESS);
  if (bytes) await r.ops.write(path, bytes);
  else if (await readFile(r, HTACCESS) !== null) await r.ops.remove(path);
}
