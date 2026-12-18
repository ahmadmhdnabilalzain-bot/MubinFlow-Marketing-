// LEDGER 4pd: every input field of every allowed fal endpoint is typed,
// none dropped. The types are generated from the snapshot of fal's own
// schemas (src/fal-schemas.json, its read date recorded); these tests
// fail when a snapshot field is missing from the types, when a type
// has a field the snapshot lacks, or when the files are not what the
// generator writes from the snapshot.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import list from "../../../org/gen-models.json";
import schemas from "../src/fal-schemas.json";
import { FAL_ENDPOINTS, FAL_READ_ON } from "../src";

const SRC = path.join(__dirname, "../src");
const TAG: Record<string, string> = { nano_banana_3: "nb3",
  muse_video_2_0: "muse", happy_wan: "wan" };
const typeText = (tag: string) => fs.readFileSync(
  path.join(SRC, `fal-types-${tag}.ts`), "utf8");

/** The fields a generated type block declares, by endpoint. */
function declared(tag: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  let at = "";
  for (const line of typeText(tag).split("\n")) {
    const head = /^\/\*\* (.+) \*\/$/.exec(line);
    if (head) { at = head[1]!; out[at] = []; continue; }
    if (/^};/.test(line)) { at = ""; continue; }
    const f = /^ {2}(\w+)\??:/.exec(line);
    if (f && at) out[at]!.push(f[1]!);
  }
  return out;
}

describe("the schema snapshot", () => {
  it("records the day fal's schemas were read", () => {
    expect(FAL_READ_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeText("muse")).toContain(FAL_READ_ON);
    expect(typeText("nb3")).toContain(FAL_READ_ON);
    expect(typeText("wan")).toContain(FAL_READ_ON);
  });
  it("holds every endpoint of the allow-list and Prime, as recorded", () => {
    for (const m of [...list.picture, ...list.video]) {
      for (const f of m.functions) {
        expect(Object.keys(schemas.endpoints)).toContain(f.endpoint);
      }
    }
  });
});

describe("the types hold every field of the schema", () => {
  for (const [model, tag] of Object.entries(TAG)) {
    const eps = Object.entries(FAL_ENDPOINTS).filter(([, v]) =>
      v.model === model);
    it(`${model}: ${eps.length} endpoints, every field typed, none extra`,
      () => {
        const got = declared(tag);
        expect(Object.keys(got).sort()).toEqual(eps.map(([e]) => e).sort());
        for (const [ep, v] of eps) {
          expect(got[ep]!.slice().sort(), ep)
            .toEqual(Object.keys(v.params).sort());
        }
      });
  }
  it("types no endpoint of a model that is not allowed (Prime)", () => {
    for (const tag of Object.values(TAG)) {
      expect(typeText(tag)).not.toMatch(/prime/i);
    }
  });
  it("is what the generator writes from the snapshot", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fal-types-"));
    execFileSync("node", [path.join(__dirname, "../scripts/fal-types.mjs"),
      "--out", dir]);
    for (const tag of Object.values(TAG)) {
      expect(fs.readFileSync(path.join(dir, `fal-types-${tag}.ts`), "utf8"))
        .toBe(typeText(tag));
    }
    fs.rmSync(dir, { recursive: true });
  });
  it("keeps every line at 80 characters at most", () => {
    for (const tag of Object.values(TAG)) {
      for (const l of typeText(tag).split("\n")) {
        expect(l.length, l).toBeLessThanOrEqual(80);
      }
    }
  });
});
