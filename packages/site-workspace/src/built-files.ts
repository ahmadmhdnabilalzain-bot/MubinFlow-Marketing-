// The text files of a built `dist/`: pages, styles, scripts and the
// headers file. Links are not followed.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

export type BuiltFile = { path: string; content: string; unread?: true };

const TEXT = /(\.(html|css|js)|(^|\/)_headers)$/;
// TODO: a file over this is not read, and the page checks refuse it by
// name; a landing page's pages, sheets and bundles are far under it.
const MAX_BYTES = 2 * 1024 * 1024;

export function readBuilt(dist: string): BuiltFile[] {
  if (!existsSync(dist)) return [];
  return readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.join(e.parentPath, e.name))
    .filter((f) => TEXT.test(f))
    .map((f): BuiltFile => {
      const name = path.relative(dist, f);
      return statSync(f).size > MAX_BYTES
        ? { path: name, content: "", unread: true }
        : { path: name, content: readFileSync(f, "utf8") };
    });
}
