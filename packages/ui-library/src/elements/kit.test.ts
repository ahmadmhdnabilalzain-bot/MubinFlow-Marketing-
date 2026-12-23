import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { plantedFaults, type Verdicts } from "./check";
import { ELEMENT_CATALOGUE, elementFamilies, pickElements }
  from "./catalogue";
import { UNIT as ACTIONS, verdicts as actions } from "./actions/unit";
import { ACTION_ELEMENTS } from "./actions";
import { UNIT as FEEDBACK, verdicts as feedback } from "./feedback/unit";
import { FEEDBACK_ELEMENTS } from "./feedback";
import { UNIT as LAYOUT, verdicts as layout } from "./layout/unit";
import { LAYOUT_ELEMENTS } from "./layout";
import { UNIT as PRESS, verdicts as press } from "./bank-press/unit";
import { PRESS_ELEMENTS } from "./bank-press";
import { UNIT as CONTROL, verdicts as control } from "./bank-control/unit";
import { CONTROL_ELEMENTS } from "./bank-control";
import { UNIT as MOTION, verdicts as motion } from "./bank-motion/unit";
import { MOTION_ELEMENTS } from "./bank-motion";
import { UNIT as SURFACE, verdicts as surface } from "./bank-surface/unit";
import { SURFACE_ELEMENTS } from "./bank-surface";
import { FORM_ELEMENTS } from "./forms";
import { K } from "./kit-words";
import { UNIT as CHARTS, verdicts as charts } from "./charts/unit";
import { CHART_ELEMENTS } from "./charts";
import { CW } from "./charts/words";

const ROOT = join(new URL(".", import.meta.url).pathname, "../../../..");
const UNITS = [
  { name: "layout", unit: LAYOUT, run: layout, specs: LAYOUT_ELEMENTS },
  { name: "actions", unit: ACTIONS, run: actions, specs: ACTION_ELEMENTS },
  { name: "feedback", unit: FEEDBACK, run: feedback,
    specs: FEEDBACK_ELEMENTS },
  { name: "press", unit: PRESS, run: press, specs: PRESS_ELEMENTS },
  { name: "control", unit: CONTROL, run: control,
    specs: CONTROL_ELEMENTS },
  { name: "motion", unit: MOTION, run: motion, specs: MOTION_ELEMENTS },
  { name: "surface", unit: SURFACE, run: surface,
    specs: SURFACE_ELEMENTS },
  { name: "charts", unit: CHARTS, run: charts, specs: CHART_ELEMENTS },
] as const;
const FORM_FAMILIES = new Set<string>(FORM_ELEMENTS.map((s) => s.family));

describe.each(UNITS)("$name elements: the real checks", (u) => {
  let got: Awaited<ReturnType<typeof layout>>;
  it("run in Chromium with no reason to fail", async () => {
    got = await u.run();
    expect(got.reasons).toEqual([]);
  });

  it.each(u.specs.map((s) => [s.id] as const))(
    "%s passes every check except quality, which is held", (id) => {
      const c = got.verdicts[id]!;
      expect(Object.entries(c).filter(([k, x]) => k !== "quality"
        && x !== "pass")).toEqual([]);
      expect(c["quality"]).toBe("held");
    });

  it("the records file says what the checks say", () => {
    const f = JSON.parse(readFileSync(u.unit.recordFile, "utf8")) as
      { records: { id: string; checks: Verdicts[string] }[] };
    expect(f.records.length).toBe(u.specs.length);
    for (const s of u.specs) {
      const r = f.records.find((x) => x.id === `${u.unit.prefix}.${s.id}`);
      expect(r, s.id).toBeDefined();
      expect(r!.checks).toEqual(got.verdicts[s.id]);
    }
  });

  it("every element has knobs, moods, words and a keyboard note", () => {
    for (const s of u.specs) {
      expect(s.props.length, s.id).toBeGreaterThan(0);
      expect(s.tune.length, s.id).toBeGreaterThan(0);
      expect(s.mood.length, s.id).toBeGreaterThan(0);
      expect(s.keyboard.length, s.id).toBeGreaterThan(0);
      for (const p of s.props) expect(p.split("|").length).toBe(3);
    }
  });
});

describe("the catalogue a maker asks", () => {
  const fresh = UNITS.flatMap((u) => u.specs.map((s) => s.family));
  it("holds at least twelve new families beside the form ones", () => {
    const set = new Set(fresh);
    expect(set.size).toBeGreaterThanOrEqual(12);
    for (const f of set) expect(FORM_FAMILIES.has(f), f).toBe(false);
  });

  it("lists every element once, under a unit-prefixed id", () => {
    const ids = ELEMENT_CATALOGUE.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(FORM_ELEMENTS.length
      + UNITS.reduce((n, u) => n + u.specs.length, 0));
    expect(elementFamilies()).toContain("navigation");
  });

  it("answers by family, by mood and by both", () => {
    expect(pickElements({ family: "navigation" }).map((e) => e.id).sort())
      .toEqual(["layout.dock-nav", "layout.section-rail"]);
    const calm = pickElements({ mood: "calm" });
    expect(calm.length).toBeGreaterThan(3);
    expect(calm.every((e) => e.mood.includes("calm"))).toBe(true);
    const both = pickElements({ family: "buttons", mood: "bold" });
    expect(both.map((e) => e.id)).toEqual(["actions.press-button"]);
    expect(pickElements({ family: "no-such-family" })).toEqual([]);
  });

  it("is reachable through the element library's own counts", async () => {
    const L = await import(join(ROOT, "tools/lib/element-library.mjs")) as {
      records: (k: string) => { records: { id: string }[] };
      recordFiles: (k: string) => string[] };
    const ids = L.records("ui-elements").records.map((r) => r.id);
    for (const e of ELEMENT_CATALOGUE) expect(ids, e.id).toContain(e.id);
    for (const u of UNITS) expect(L.recordFiles("ui-elements"))
      .toContain(u.unit.recordFile.split("/").pop());
  });

  it("has Arabic for every English word the samples use", () => {
    expect(Object.keys(K["ar"]!).sort()).toEqual(Object.keys(K["en"]!)
      .sort());
    expect(Object.keys(CW["ar"]!).sort()).toEqual(Object.keys(CW["en"]!)
      .sort());
  });
});

describe("planted faults: the checks can fail on these pages", () => {
  it.each(UNITS)("a bad element on the $name page is caught", async (u) => {
    const found = (await plantedFaults(u.unit.entry)).join("\n");
    expect(found).toMatch(/name:/);
    expect(found).toMatch(/target:/);
    expect(found).toMatch(/overflow/);
    expect(found).toMatch(/contrast:/);
  });
});
