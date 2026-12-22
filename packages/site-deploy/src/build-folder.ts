// The built files of a deployed site, kept where the live check reads
// them (LEDGER 4lo): the deploy step writes them, the live check reads
// them, so nothing hand-made stands in for the build.
import {
  cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  readlinkSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import type { SiteFile } from "./adapter";
import type { BuiltPage } from "./live-check";

export type BuildFolder = { root: string; name: string };
const SAFE = /^[a-z0-9][a-z0-9-]{0,60}$/;
const PAGE = /\.(html|txt)$/;
const LIMIT = 500;

const dirOf = (b: BuildFolder) => {
  if (!SAFE.test(b.name)) throw new Error("the build folder's name is not "
    + "a plain lower-case name");
  return path.join(b.root, b.name);
};

/** Writes the deployed files, replacing an earlier build of the name.
 * A path that climbs out of the folder is refused. */
export function writeBuild(b: BuildFolder, files: readonly SiteFile[]):
  string {
  const dir = dirOf(b);
  rmSync(dir, { recursive: true, force: true });
  for (const f of files) {
    const to = path.resolve(dir, `.${f.path.startsWith("/") ? "" : "/"}`
      + f.path);
    if (!to.startsWith(`${path.resolve(dir)}${path.sep}`)) {
      throw new Error(`${f.path} is outside the build folder`);
    }
    mkdirSync(path.dirname(to), { recursive: true });
    writeFileSync(to, f.bytes);
  }
  return dir;
}

const kindOf = (p: string) => lstatSync(p, { throwIfNoEntry: false });

/** Puts a finished build folder where the name is served from, whole.
 * The name is a link that one rename moves from the old copy to the
 * new, so a reader never sees a part of either. */
export function publishBuild(b: BuildFolder, from: string): string {
  const dir = dirOf(b);
  if (!readBuild(from).some((p) => p.path.endsWith("/")
    || p.path.endsWith(".html"))) {
    throw new Error("the finished build has no page to publish");
  }
  mkdirSync(b.root, { recursive: true });
  const copy = mkdtempSync(path.join(b.root, `.${b.name}-`));
  cpSync(from, copy, { recursive: true });
  const was = kindOf(dir);
  const old = was?.isSymbolicLink()
    ? path.resolve(b.root, readlinkSync(dir)) : null;
  const link = `${copy}.link`;
  symlinkSync(path.basename(copy), link);
  // a plain folder cannot be renamed over: it is from before this rule
  if (was && !old) rmSync(dir, { recursive: true, force: true });
  renameSync(link, dir);
  if (old) rmSync(old, { recursive: true, force: true });
  return dir;
}

/** The pages of a build folder: each .html or .txt file, as the
 * address it is served at. */
export function readBuild(dir: string): BuiltPage[] {
  const out: BuiltPage[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = path.join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (PAGE.test(n) && out.length < LIMIT) {
        const rel = path.relative(dir, p).split(path.sep).join("/")
          .replace(/index\.html$/, "");
        out.push({ path: `/${rel}`, bytes: readFileSync(p) });
      }
    }
  };
  walk(dir);
  return out;
}

/** The build of a name under the root. */
export const readBuildOf = (b: BuildFolder) => readBuild(dirOf(b));

const FILES = 2_000;

/** Every file of a build folder, as its path from the folder's root:
 * the pictures, styles and fonts beside the pages. A site handed over
 * as a zip must carry them, not only the pages the live check reads. */
export function readBuildFiles(dir: string):
  { path: string; bytes: Uint8Array }[] {
  const out: { path: string; bytes: Uint8Array }[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(d).sort()) {
      const p = path.join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (out.length < FILES) out.push({ bytes: readFileSync(p),
        path: path.relative(dir, p).split(path.sep).join("/") });
    }
  };
  walk(dir);
  return out;
}

/** All the files of the build of a name under the root. */
export const readBuildFilesOf = (b: BuildFolder) =>
  readBuildFiles(dirOf(b));
