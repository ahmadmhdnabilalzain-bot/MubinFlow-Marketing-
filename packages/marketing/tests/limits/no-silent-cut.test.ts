// Owner rule 4za: no limit that makes no sense. Two things may not come
// back without a listed reason: a silent cut of words (`.slice(0, N)`
// with N from 40 up, or with a named ceiling) and a money stop (work
// that ends because a cost passed a figure; 4ys, 4ui).
<<<<<<< HEAD
// A new cut fails here. Keep the words whole, or refuse aloud at a real
// maximum; a cut that shortens no words is listed in `allowed-cuts.json`.
||||||| merged common ancestors
// A new cut fails here. Keep the words whole, or use `marketingToldCut`
// at a real maximum; only then list the file in `allowed-cuts.json`.
=======
// A new cut fails here. Keep the words whole; a cut that is not of words
// (an address, an id) is listed in `allowed-cuts.json` with its reason.
>>>>>>> origin/claude/w-fourth-join
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import allowed from "./allowed-cuts.json";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../org/prices.json", () =>
  import("../../../engine/tests/marketing/frozen-prices.json"));

const ROOT = resolve(import.meta.dirname, "../../../..");
const PACKAGES = ["marketing", "client-api", "intake-reader", "signup",
  "runner", "queue", "worker-service", "studio", "captions", "media-gen",
  "host-prod", "host-file", "pilot"];
/** Held by other units of work, so not judged here. */
const NOT_HERE = /\/social-[^/]*$|host-file\/src\/(store|journal)\.ts$/;

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return sources(path);
    return /\.tsx?$/.test(e.name) && !NOT_HERE.test(path) ? [path] : [];
  });
}

const FILES = [...PACKAGES.map((p) => `packages/${p}/src`), "apps/web/src"]
  .flatMap((d) => sources(join(ROOT, d)));

const CUT = /\.(?:slice|substring)\(0, ?(\d[\d_]*|[A-Z][A-Z0-9_]+)\b/g;
const isCut = (n: string) =>
  !/^\d/.test(n) || Number(n.replace(/_/g, "")) >= 40;
export const cutsIn = (text: string): number =>
  [...text.matchAll(CUT)].filter((m) => isCut(m[1]!)).length;

const MONEY = new RegExp("\\b(spent|cost)\\w*\\s*(>=|>)\\s*[\\w.]*"
  + "(max|cap|limit|ceiling)|\\bhold\\([^)]*[\"`](budget|cost)", "i");
const files = allowed.files as unknown as
  Record<string, [number, keyof typeof allowed.reasons]>;

describe("no silent cut and no money stop (4za)", () => {
  it("sees a new cut and leaves a short id alone", () => {
    expect(cutsIn("words.slice(0, 500); a.slice(0, MAX_X)")).toBe(2);
    expect(cutsIn("hash.slice(0, 12); rows.slice(1)")).toBe(0);
  });

  it("finds no cut beyond those listed with a reason", () => {
    const over = FILES.flatMap((path) => {
      const name = path.slice(ROOT.length + 1);
      const n = cutsIn(readFileSync(path, "utf8"));
      const [may, why] = files[name] ?? [0, "d"];
      if (n > may) return [`${name}: ${n} cuts, ${may} listed`];
      return n > 0 && !allowed.reasons[why] ? [`${name}: no reason`] : [];
    });
    expect(over).toEqual([]);
  });

  it("sees a money stop", () => {
    expect(MONEY.test('await hold(db, u, "budget: spent")')).toBe(true);
    expect(MONEY.test("if (cost > n.ceiling) return;")).toBe(true);
    expect(MONEY.test("spent + next >= dailyCap")).toBe(false);
    expect(MONEY.test("if (spentMicros >= capMicros) hold();")).toBe(true);
  });

  it("finds no money stop", () => {
    const stops = FILES.map((p) => p.slice(ROOT.length + 1)).filter((n) =>
      MONEY.test(readFileSync(join(ROOT, n), "utf8")));
    expect(stops).toEqual([]);
  });
});
