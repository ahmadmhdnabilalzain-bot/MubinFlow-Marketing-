import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const here = path.dirname(new URL(import.meta.url).pathname);
const dirs = [path.join(here, "../src"),
  path.join(here, "../../site-deploy/src")];

// telling our team what happened is not work: nobody has to answer it,
// and nothing waits (4qp). Only a `to-read` notice is let through.
const NOTICE = /to:\s*\{\s*kind:\s*"operator"\s*\},\s*kind:\s*"to-read"/g;
const names = (source: string) => BAD.test(source.replace(NOTICE, ""));

const BAD = new RegExp(["kind:\\s*\"operator\"", "\"operator-advice\"",
  "\"operator\"\\s*[|\\]),]", "next:\\s*[\"'`]operator[\"'`]"].join("|"));

describe("no code path sends work to an operator", () => {
  it("no source of the service or of site deploy names one", () => {
    const hits: string[] = [];
    for (const d of dirs) {
      for (const f of readdirSync(d, { recursive: true }) as string[]) {
        if (!f.endsWith(".ts")) continue;
        const t = readFileSync(path.join(d, f), "utf8");
        if (names(t)) hits.push(f);
      }
    }
    expect(hits).toEqual([]);
  });
  it("still catches work sent to an operator", () => {
    const to = 'put(c, { to: { kind: "operator" }, kind: ';
    expect(names(`${to}"to-read" })`)).toBe(false);
    expect(names(`${to}"to-approve" })`)).toBe(true);
    expect(names(`${to}"to-read" }); ${to}"to-do" })`)).toBe(true);
    expect(names('return { next: "operator" };')).toBe(true);
    expect(names('assign({ kind: "operator" });')).toBe(true);
  });
});
