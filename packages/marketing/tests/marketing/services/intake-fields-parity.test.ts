// org/intake-fields.json (read by tools/lib/intake-gate.mjs), the
// question sets of org/intake/<service>.json and the contract's lists
// must never differ (LEDGER 4pj): a test fails when they do.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_FIELDS, MARKETING_INTAKE_RECORDS,
  MARKETING_INTAKE_SCENARIOS, MARKETING_INTAKE_SERVICES,
  MARKETING_INTAKE_STAGES, MARKETING_SIGNUP_COMING,
  MARKETING_SIGNUP_SERVICES, marketingClientArabicShown,
  marketingClientLineHeld,
} from "@payroll/contract";
import {
  marketingIntakeFieldsOf, marketingIntakeSet, marketingIntakeSource,
  marketingIntakeText,
} from "../../../src/marketing";

const ROOT = new URL("../../../../../", import.meta.url);
const json = (p: string) => JSON.parse(readFileSync(new URL(p, ROOT),
  "utf8"));
const ARABIC = /[\u0600-\u06ff]/;

describe("the intake chat's lists", () => {
  it("scenarios are the same in the contract and in "
    + "org/intake-fields.json", () => {
    const org = json("org/intake-fields.json");
    expect(org.scenarios).toEqual([...MARKETING_INTAKE_SCENARIOS]);
    expect(org.floor).toBeUndefined();
  });
  it("every service of org/services.json that is ordered or coming "
    + "has a question set, and nothing else has one", () => {
    const skip = ["always", "agency-only", "standalone"];
    const ids = json("org/services.json").services.map(
      (s: { id: string }) => s.id).filter((i: string) => !skip.includes(i));
    expect([...ids].sort()).toEqual([...MARKETING_INTAKE_SERVICES].sort());
    for (const s of [...MARKETING_SIGNUP_SERVICES,
      ...MARKETING_SIGNUP_COMING]) {
      expect(MARKETING_INTAKE_SERVICES).toContain(s);
    }
    const files = readdirSync(new URL("org/intake/", ROOT))
      .map((f) => f.replace(/\.json$/, "")).sort();
    expect(files).toEqual([...MARKETING_INTAKE_SERVICES].sort());
  });
});

describe.each([...MARKETING_INTAKE_SERVICES])("the set of %s", (service) => {
  const set = marketingIntakeSet(service);
  // Arabic once the group has a passing record, else the English.
  const arabicShown = marketingClientArabicShown(`intake-${service}`);
  it("has the five stages in order, and the contract's fields", () => {
    expect(set.stages.map((s) => s.id)).toEqual([...MARKETING_INTAKE_STAGES]);
    const mine = marketingIntakeFieldsOf(set);
    const c = MARKETING_INTAKE_FIELDS[service];
    expect(mine.required).toEqual([...c.required]);
    expect(mine.optional).toEqual([...c.optional]);
    expect(set.needs).toEqual({ site: c.site, brandSource: c.brandSource });
    expect(c.required).toContain("contact");
    expect(c.required).not.toContain("sector");
  });
  it("records the sites, the assets and the list, once each", () => {
    const rec = set.stages.flatMap((s) => s.questions)
      .filter((q) => q.records).map((q) => q.records);
    expect([...rec].sort()).toEqual([...MARKETING_INTAKE_RECORDS].sort());
    const last = set.stages.flatMap((s) => s.questions)
      .filter((q) => q.askLast).map((q) => q.records);
    expect(last).toEqual(["deliverables"]);
  });
  it("asks every question in English and in Arabic, and names the "
    + "pack file it came from", () => {
    const ids = new Set<string>();
    for (const q of set.stages.flatMap((s) => s.questions)) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      // a held question (4wa) is English until its Arabic is written
      const shown = arabicShown && !marketingClientLineHeld(
        `intake-${service}.q.${q.id}`);
      expect(ARABIC.test(marketingIntakeText(q.ar))).toBe(shown);
      if (!shown) expect(q.ar).toEqual(q.en);
      expect(ARABIC.test(marketingIntakeText(q.en))).toBe(false);
      expect(existsSync(new URL(`skills/${marketingIntakeSource(q)}`,
        ROOT))).toBe(true);
    }
    expect(set.guardrails.directions).toHaveLength(3);
    for (const d of set.guardrails.directions) {
      expect(ARABIC.test(marketingIntakeText(d.ar))).toBe(arabicShown);
    }
  });
});

it("the website asks the owner's questions in the owner's order", () => {
  const q = marketingIntakeSet("website").stages.map((s) =>
    s.questions.map((x) => x.id));
  expect(q[0]).toEqual(["contact", "site", "offer", "action", "whyUs",
    "buyer", "today", "annoys", "proof", "notReady"]);
  expect(q[1]).toEqual(["references", "feel", "assets"]);
  expect(q[2]).toContain("pages");
  expect(q[2]).toContain("tools");
  expect(q[3]).toEqual(["domain", "traffic", "maintainer", "launch",
    "enquiries"]);
  expect(q[4]).toEqual(["licence"]);
  const feel = marketingIntakeSet("website").stages[1]!.questions[1]!;
  expect(feel.choices).toHaveLength(3);
});
