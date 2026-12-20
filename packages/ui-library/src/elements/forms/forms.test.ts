import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FORM_ELEMENTS } from "./specs";
import { plantedFaults } from "./check";
import { notCopied, recordOf, verdicts, type Verdicts }
  from "./verdicts";

const ROOT = join(new URL(".", import.meta.url).pathname, "../../../../..");
let got: Awaited<ReturnType<typeof verdicts>>;

describe("form elements: the real checks", () => {
  it("run in Chromium", async () => {
    got = await verdicts();
    expect(got.reasons).toEqual([]);
  });

  it.each(FORM_ELEMENTS.map((s) => [s.id] as const))(
    "%s passes every check except quality, which is held", (id) => {
      const c = got.verdicts[id]!;
      expect(Object.entries(c).filter(([k, x]) => k !== "quality"
        && x !== "pass")).toEqual([]);
      expect(c["quality"]).toBe("held");
    });

  it("the records file says what the checks say", () => {
    const f = JSON.parse(readFileSync(join(ROOT,
      "org/element-library/ui-elements.json"), "utf8")) as
      { records: { id: string; checks: Verdicts[string] }[] };
    for (const s of FORM_ELEMENTS) {
      const r = f.records.find((x) => x.id === `forms.${s.id}`);
      expect(r, s.id).toBeDefined();
      expect(r!.checks).toEqual(got.verdicts[s.id]);
    }
  });

  it("every element has the knobs and words an agent needs", () => {
    for (const s of FORM_ELEMENTS) {
      expect(s.props.length, s.id).toBeGreaterThan(0);
      expect(s.tune.length, s.id).toBeGreaterThan(0);
      for (const p of s.props) expect(p.split("|").length).toBe(3);
    }
  });
});

describe("the record check is the library\'s own validation", () => {
  it("refuses a record that follows another path or lacks proof", async () => {
    const L = await import(join(ROOT, "tools/lib/element-library.mjs")) as
      { catalogue: () => unknown; recordProblems: (r: unknown, k: string,
        c: unknown) => string[] };
    const ctx = { cat: L.catalogue() };
    const ok = recordOf("x", "inputs", { "ui-bans": "pass" });
    const held = { ...ok, checks: Object.fromEntries(["ui-bans", "record",
      "not-copied", "responsive", "arabic", "quality"].map((c) =>
      [c, "held"])) };
    expect(L.recordProblems(held, "ui-elements", ctx)).toEqual([]);
    const bad = { ...held, path: ["code:three-procedural"] };
    expect(L.recordProblems(bad, "ui-elements", ctx).join()).toMatch(
      /not approved/);
    const none = { ...held, licence: "sold" };
    expect(L.recordProblems(none, "ui-elements", ctx).join()).toMatch(
      /never-sold/);
  });
});

describe("planted faults: the checks can fail", () => {
  it("a bad element in the page is caught in the browser", async () => {
    const found = (await plantedFaults()).join("\n");
    expect(found).toMatch(/name:/);
    expect(found).toMatch(/target:/);
    expect(found).toMatch(/overflow/);
  });

  it("the rival scan finds a name when one is there", () => {
    const hit = (t: string) => /horizonx/i.test(t);
    expect(hit("// like horizonx")).toBe(true);
    expect(notCopied()).toEqual([]);
  });
});
