// Lane shader-a's source runs through the owner's UI-ban gates (4sd).
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
// @ts-expect-error the gate runner is plain JavaScript
import { scanText } from "../../../tools/check-ui-bans.mjs";

const DIR = path.resolve(__dirname, "../src/looks");
const scan = scanText as (p: string, t: string) => { why: string }[];

describe("shader-a designs pass the ban gates", () => {
  for (const f of readdirSync(DIR).filter((n) => n.startsWith("shader-a")))
    it(f, () => {
      expect(scan(`packages/shader-library/src/looks/${f}`,
        readFileSync(path.join(DIR, f), "utf8"))).toEqual([]);
    }, 60_000);
  it("planted: a code-drawn orb in a design file fails", () => {
    const bad = "const m = new SphereGeometry(1);\n";
    expect(scan("packages/shader-library/src/looks/shader-a-x.ts", bad))
      .not.toEqual([]);
  });
});
