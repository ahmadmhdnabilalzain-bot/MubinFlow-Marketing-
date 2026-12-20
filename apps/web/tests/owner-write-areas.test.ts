// LEDGER 4ra, 4td: the owner's dashboard changes nothing; the owner's
// writes live in two desks of their own, /sign and /decide, each gated
// by the owner's seat. Any other owner path that writes fails here.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const APP = path.resolve(import.meta.dirname, "../src/app");
/** The only places an owner's page may write, and why. */
const WRITE_AREAS: Record<string, string> = {
  "sign": "the owner signs what we will build (4te, 4tm)",
  "decide": "the owner decides what the last seat sent up (4td)",
  "owner/reports/schedule": "one queued report job (4ra)",
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? files(p)
      : /\.(ts|tsx)$/.test(p) ? [p] : [];
  });
}
const rel = (f: string) => path.relative(APP, f).split(path.sep).join("/");
const writes = (t: string) => /["']use server["']/.test(t)
  || /export\s+(async\s+)?function\s+(POST|PUT|PATCH|DELETE)\b/.test(t);
const owners = (t: string) => /requireOwner|isOwnerSeat|ownerData/.test(t);
const inArea = (f: string) => Object.keys(WRITE_AREAS)
  .some((a) => rel(f) === a || rel(f).startsWith(`${a}/`));

describe("the owner's write areas", () => {
  const all = files(APP);
  it("lists the only owner paths that write", () => {
    const found = all.filter((f) => owners(readFileSync(f, "utf8"))
      && writes(readFileSync(f, "utf8"))).map(rel);
    expect(found.filter((f) => !inArea(path.join(APP, f)))).toEqual([]);
    for (const a of Object.keys(WRITE_AREAS)) {
      expect(found.some((f) => f.startsWith(`${a}/`)), a).toBe(true);
    }
  });
  it("keeps the dashboard itself read-only", () => {
    const dash = all.filter((f) => rel(f).startsWith("owner/")
      && !rel(f).startsWith("owner/reports/schedule"));
    expect(dash.filter((f) => writes(readFileSync(f, "utf8")))).toEqual([]);
  });
  it("asks for the owner first in every page and action of the desks",
    () => {
      for (const a of ["sign", "decide"]) {
        for (const f of all.filter((x) => rel(x).startsWith(`${a}/`))) {
          expect(owners(readFileSync(f, "utf8")), rel(f)).toBe(true);
        }
      }
    });
  it("fails on a planted write elsewhere", () => {
    const planted = "\"use server\";\nimport { requireOwner } from 'x';";
    expect(owners(planted) && writes(planted)).toBe(true);
    expect(inArea(path.join(APP, "owner/support/actions.ts"))).toBe(false);
    expect(inArea(path.join(APP, "decide/support/actions.ts"))).toBe(true);
  });
});
