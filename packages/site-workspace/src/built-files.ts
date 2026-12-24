// The text files of a built `dist/`: pages, styles, scripts and the
// headers file. Links are not followed.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

export type BuiltFile = { path: string; content: string };

const TEXT = /(\.(html|css|js)|(^|\/)_headers)$/;
// TODO: a file over this is left out of the page checks; a built page,
// sheet or bundle of a landing page is far under it.
const MAX_BYTES = 2 * 1024 * 1024;

export function readBuilt(dist: string): BuiltFile[] {
  if (!existsSync(dist)) return [];
  return readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.join(e.parentPath, e.name))
    .filter((f) => TEXT.test(f) && statSync(f).size <= MAX_BYTES)
    .map((f) => ({ path: path.relative(dist, f),
      content: readFileSync(f, "utf8") }));
}
