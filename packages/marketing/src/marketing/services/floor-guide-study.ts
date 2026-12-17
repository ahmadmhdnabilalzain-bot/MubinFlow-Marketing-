// The floor study files (LEDGER 4mg, 4mh, 4mj): every `.md` under the
// floor folder, the owner's sectors and `added/`, read in full except
// the guidelines file itself and notes that name no site. A site is a
// heading of the form `## Name (https://address)`; its sector is the
// file's name without a part number (`consumer-2.md` is `consumer`).
// A hash of the files says which study the guidelines were made from.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingFloorStudySite } from "@payroll/contract";

/** Where the floor lives, from the repository root. */
export const MARKETING_FLOOR_DIR = "skills/web-developer/library/floor";
export const MARKETING_FLOOR_GUIDELINES_MD = "guidelines.md";
export const MARKETING_FLOOR_GUIDELINES_JSON = "guidelines.json";

export type MarketingFloorFile = { path: string; text: string };
export type MarketingFloorSiteRef = MarketingFloorStudySite & {
  name: string; file: string;
};
export type MarketingFloorStudy = {
  files: MarketingFloorFile[]; sites: MarketingFloorSiteRef[];
  hash: string;
};

const OUTPUT = new Set([MARKETING_FLOOR_GUIDELINES_MD]);
const DOMAIN = "(?:www\\.)?[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)+(?:/[^)\\s]*)?";
/** `## domain (what it is) [S47330]`: the added sectors' other form. */
const TAGGED = new RegExp(`^#{2,3} (${DOMAIN}) \\(.*\\) \\[S\\d+\\]`, "i");
const SITE = new RegExp("^#{2,3} (.+?) \\((?:https?://)?((?:www\\.)?"
  + "[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)+(?:/[^)\\s]*)?)\\)", "i");

const walk = (dir: string, rel = ""): string[] =>
  readdirSync(path.join(dir, rel), { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(dir, path.posix.join(rel, e.name))
      : e.name.endsWith(".md") && !OUTPUT.has(path.posix.join(rel, e.name))
        ? [path.posix.join(rel, e.name)] : [])
    .sort();

/** The sector a study file speaks of, from its name. */
export const marketingFloorSectorOf = (file: string): string =>
  path.posix.basename(file, ".md").replace(/-\d+$/, "").toLowerCase();

/** A site's id from its address: no scheme, no `www.`, no trailing
 * slash, lower case. */
export function marketingFloorSiteId(url: string): string {
  const u = new URL(url);
  const p = u.pathname.replace(/\/+$/, "");
  return `${u.hostname.replace(/^www\./, "")}${p}`.toLowerCase();
}

/** The site a heading line names, or null. */
function siteOf(line: string): { name: string; id: string } | null {
  const m = SITE.exec(line);
  const t = m === null ? TAGGED.exec(line) : null;
  const hit = m !== null ? { name: m[1], at: m[2] }
    : t !== null ? { name: t[1], at: t[1] } : null;
  return hit === null ? null : { name: (hit.name as string).trim(),
    id: marketingFloorSiteId(`https://${hit.at}`) };
}

/** The text of each site's own section of a study file: from its
 * heading to the next heading of its level or a higher one. */
export function marketingFloorSections(f: MarketingFloorFile):
  Map<string, string> {
  const out = new Map<string, string>();
  let open: { id: string; level: number; lines: string[] } | null = null;
  const close = () => {
    if (open !== null) out.set(open.id, open.lines.join("\n"));
    open = null;
  };
  for (const line of f.text.split("\n")) {
    const level = /^(#{1,6}) /.exec(line)?.[1]?.length ?? 0;
    const site = siteOf(line);
    if (site !== null) { close(); open = { id: site.id, level,
      lines: [line] }; continue; }
    if (open !== null && level > 0 && level <= open.level) close();
    if (open !== null) open.lines.push(line);
  }
  close();
  return out;
}

/** The sites a file studies, in order. */
export function marketingFloorSitesIn(f: MarketingFloorFile):
  MarketingFloorSiteRef[] {
  const sector = marketingFloorSectorOf(f.path);
  return f.text.split("\n").flatMap((line) => {
    const hit = siteOf(line);
    if (hit === null) return [];
    return [{ id: hit.id, sector,
      name: hit.name, file: f.path }];
  });
}

/** The hash of the study files: each path and its text, in order. */
export function marketingFloorHash(files: readonly MarketingFloorFile[]):
  string {
  const h = createHash("sha256");
  const sorted = [...files].sort((a, b) => a.path.localeCompare(b.path));
  for (const f of sorted) {
    h.update(`${f.path}\0${f.text}\0`);
  }
  return h.digest("hex");
}

/** Reads the study files under `<root>/<floor>`: every `.md` with a
 * site heading. Throws when the folder is missing, a site is named
 * twice, or fewer than two sites are found: nothing is guessed. */
export function marketingReadFloorStudy(root: string,
  floorDir: string = MARKETING_FLOOR_DIR): MarketingFloorStudy {
  const dir = path.join(root, floorDir);
  if (!existsSync(dir)) {
    throw new Error(`floor: no study folder at ${floorDir}`);
  }
  const sites: MarketingFloorSiteRef[] = [];
  const files: MarketingFloorFile[] = [];
  for (const p of walk(dir)) {
    const f = { path: p, text: readFileSync(path.join(dir, p), "utf8") };
    const here = marketingFloorSitesIn(f);
    // a note with no site heading (a list of sources) is not a study
    if (here.length === 0) continue;
    files.push(f);
    for (const s of here) {
      const had = sites.find((x) => x.id === s.id);
      if (had !== undefined) {
        throw new Error(`floor: ${s.id} is studied in ${had.file} and `
          + `${f.path}`);
      }
      sites.push(s);
    }
  }
  if (sites.length < 2) throw new Error("floor: fewer than two sites");
  return { files, sites, hash: marketingFloorHash(files) };
}
