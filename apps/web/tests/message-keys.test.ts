import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const SRC = join(import.meta.dirname, "..", "src");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return files(p);
    return /\.tsx?$/.test(n) ? [p] : [];
  });
}

function has(tree: unknown, path: string): boolean {
  let at: unknown = tree;
  for (const part of path.split(".")) {
    if (typeof at !== "object" || at === null || !(part in at)) {
      return false;
    }
    at = (at as Record<string, unknown>)[part];
  }
  return true;
}

const DECL = /(\w+)\s*=\s*(?:await\s+)?(?:use|get)Translations\(\s*"([\w.]+)"/g;

type Use = { key: string; full: string };
const LITERAL = '"([\\w.]+)"';
const BRANCH = '`([\\w.]+)\\.\\$\\{';

/** Every key a file passes to a translator it declared; a call belongs
 * to the nearest declaration above it with the same name. */
function calls(src: string, arg: string): Use[] {
  const decls = [...src.matchAll(DECL)].map((m) => ({
    at: m.index as number, name: m[1] as string, ns: m[2] as string }));
  const out: Use[] = [];
  for (const d of decls) {
    const call = new RegExp(`\\b${d.name}(?:\\.\\w+)?\\(\\s*${arg}`, "g");
    for (const c of src.matchAll(call)) {
      const near = decls.filter((x) => x.name === d.name
        && x.at < (c.index as number)).at(-1);
      if (near === d) {
        out.push({ key: c[1] as string, full: `${d.ns}.${c[1]}` });
      }
    }
  }
  return out;
}
const used = (src: string) => calls(src, LITERAL);
/** Keys built with a template (`kind.${x}`): the part before the first
 * `${` must be a branch that exists. */
const branches = (src: string) => calls(src, BRANCH);

/** Page titles: `pageTitle("key")` reads `titles.key`. */
function titles(src: string): { key: string; full: string }[] {
  return [...src.matchAll(/pageTitle\(\s*"([\w]+)"/g)].map((m) => ({
    key: m[1] as string, full: `titles.${m[1]}` }));
}

describe("message keys", () => {
  const all = files(SRC).flatMap((f) => {
    const src = readFileSync(f, "utf8");
    return [...used(src), ...titles(src), ...branches(src)]
      .map((u) => ({ ...u, f }));
  });

  it("finds the keys at all", () => {
    expect(all.length).toBeGreaterThan(100);
  });

  for (const [name, tree] of [["en", en], ["ar", ar]] as const) {
    it(`every key used is present in ${name}`, () => {
      const missing = all.filter((u) => !has(tree, u.full))
        .map((u) => `${u.full} (${u.f.slice(SRC.length)})`);
      expect([...new Set(missing)]).toEqual([]);
    });
  }

  it("both languages hold the same keys", () => {
    const flat = (o: unknown, p = ""): string[] =>
      typeof o === "object" && o !== null
        ? Object.entries(o).flatMap(([k, v]) =>
          flat(v, p ? `${p}.${k}` : k))
        : [p];
    expect(flat(en).sort()).toEqual(flat(ar).sort());
  });
});

describe("page titles", () => {
  const pages = files(join(SRC, "app")).filter((f) =>
    f.endsWith("page.tsx"));
  it("no page has a fixed English title", () => {
    const fixed = pages.filter((f) =>
      /export const metadata\s*=/.test(readFileSync(f, "utf8")));
    expect(fixed.map((f) => f.slice(SRC.length))).toEqual([]);
  });
  it("every title key reads in both languages", () => {
    for (const f of pages) {
      for (const t of titles(readFileSync(f, "utf8"))) {
        expect(has(en, t.full), `${t.full} en`).toBe(true);
        expect(has(ar, t.full), `${t.full} ar`).toBe(true);
      }
    }
  });
});
