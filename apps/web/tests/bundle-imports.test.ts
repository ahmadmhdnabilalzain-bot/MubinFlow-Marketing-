// The worker service reaches the queue and the database folders, which
// the bundler cannot follow: one file under src that imports it by value
// and is reached from a page breaks the build of every page that reaches
// that file (it happened twice). So: a file that imports it by value is
// Node-loaded only (named *-node.ts, or listed here and loaded through
// loadServer), and no other file under src imports such a file by value.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.join(import.meta.dirname, "..", "src");
const PKG = "@payroll/marketing-worker-service";
/** Node-loaded or test-only files that may import it (and why). */
const ALLOWED = new Set([
  "server/search-start.ts", // loaded by loadServer from chat-run, chat
  "server/social-test-kit.ts", // the test kit: no page imports it
]);
const isNode = (f: string) => /-node\.tsx?$/.test(f) || ALLOWED.has(f);

type Src = Record<string, string>;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*$/gm, "");

/** Whether the text imports the package by value (not `import type`,
 * not a type position `typeof import(..)`). */
export const valueImportsWorker = (text: string) => {
  const t = code(text);
  const IMPORT = /^\s*import\s+(?!type\b)[^;]*?from\s*["']([^"']+)["']/gms;
  const from = [...t.matchAll(IMPORT)].some((m) => m[1] === PKG);
  const bare = new RegExp(`^\\s*import\\s*["']${PKG}["']`, "m").test(t);
  const dyn = new RegExp(`await\\s+import\\(\\s*["']${PKG}["']`).test(t);
  return from || bare || dyn;
};

/** The relative files the text imports by value, as src-relative names. */
const valueImports = (file: string, text: string, all: string[]) => {
  const t = code(text);
  const out: string[] = [];
  for (const m of t.matchAll(
    /^\s*(?:import|export)\s+(?!type\b)[^;]*?from\s*["'](\.[^"']+)["']/gms)) {
    const base = path.posix.normalize(path.posix.join(
      path.posix.dirname(file), m[1]!));
    const hit = all.find((a) => a === `${base}.ts` || a === `${base}.tsx`
      || a === `${base}/index.ts`);
    if (hit) out.push(hit);
  }
  return out;
};

/** What breaks the bundle: names of files, with the reason. */
export function bundleProblems(src: Src): string[] {
  const names = Object.keys(src);
  const holders = names.filter((f) => valueImportsWorker(src[f]!));
  const out = holders.filter((f) => !isNode(f)).map((f) =>
    `${f}: imports ${PKG} by value; make it Node-loaded (*-node.ts)`);
  const node = new Set(holders.filter(isNode));
  for (const f of names) {
    if (isNode(f)) continue;
    for (const to of valueImports(f, src[f]!, names)) {
      if (node.has(to)) out.push(`${f}: imports ${to} by value; `
        + "load it with loadServer");
    }
  }
  return out;
}

const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name))
    : /\.(ts|tsx)$/.test(e.name) ? [path.join(d, e.name)] : []);
const real = (): Src => Object.fromEntries(walk(SRC).map((f) =>
  [path.relative(SRC, f).split(path.sep).join("/"),
    readFileSync(f, "utf8")]));

describe("nothing bundled imports the worker service", () => {
  it("apps/web/src has no such import", () => {
    expect(bundleProblems(real())).toEqual([]);
  });
  it("planted: a server file that imports it by value is found", () => {
    const src = { ...real(), "server/planted.ts":
      `import { fileRecords } from "${PKG}";\nexport const x = fileRecords;` };
    expect(bundleProblems(src).join()).toMatch(/planted.ts: imports/);
  });
  it("planted: a page that imports a Node-loaded file is found", () => {
    const src = { ...real(), "app/client/planted/page.tsx":
      'import { startSearchFromChat } from "../../../server/search-start";'
      + "\nexport default () => startSearchFromChat;" };
    expect(bundleProblems(src).join())
      .toMatch(/planted\/page.tsx: imports server\/search-start.ts/);
  });
  it("types and loadServer are fine", () => {
    const src = { ...real(), "server/ok.ts": `import type { A } from "${PKG}";
const n = () => loadServer<typeof import("./search-start")>("x");
export type T = A; export { n };` };
    expect(bundleProblems(src)).toEqual([]);
  });
  it("a *-node file may import it", () => {
    const src = { ...real(), "server/x-node.ts":
      `import { fileRecords } from "${PKG}";\nexport { fileRecords };` };
    expect(bundleProblems(src)).toEqual([]);
  });
});
