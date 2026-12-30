// org/intake-fields.json (read by tools/lib/intake-gate.mjs), the
// question sets of org/intake/<service>.json and the contract's lists
// must never differ (LEDGER 4pj): a test fails when they do.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_FIELDS, MARKETING_INTAKE_RECORDS,
  MARKETING_INTAKE_SCENARIOS, MARKETING_INTAKE_SERVICES,
  MARKETING_INTAKE_STAGES,
  MARKETING_SIGNUP_SERVICES, marketingClientArabicShown,
  marketingClientLineHeld,
} from "@payroll/contract";
import {
  marketingIntakeFieldsOf, marketingIntakeSet,
  marketingIntakeText,
} from "../../../src/marketing";
import { groupsOf } from "./intake-groups";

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
  it("every chat starts one question set, and no other set exists", () => {
    const chats = json("org/service-chats.json").services.map(
      (s: { intake: string }) => s.intake).sort();
    expect([...MARKETING_INTAKE_SERVICES].sort()).toEqual(chats);
    for (const s of MARKETING_SIGNUP_SERVICES) {
      expect(MARKETING_INTAKE_SERVICES).toContain(s);
    }
    const names = readdirSync(new URL("org/intake/", ROOT))
      .map((f) => f.replace(/\.json$/, ""));
    const shared = new Set(names.flatMap(
      (n) => json(`org/intake/${n}.json`).with ?? []));
    expect(names.filter((n) => !n.startsWith("every-") && !shared.has(n))
      .sort()).toEqual(chats);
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
  it("asks every question in English and in Arabic, and points at "
    + "no knowledge pack", () => {
    const ids = new Set<string>();
    expect(set.stages.flatMap((s) => s.questions).length).toBeGreaterThan(0);
    for (const q of set.stages.flatMap((s) => s.questions)) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      // a held question (4wa) is English until its Arabic is written
      const group = `intake-${groupsOf(service).get(q.id)}`;
      const shown = marketingClientArabicShown(group)
        && !marketingClientLineHeld(`${group}.q.${q.id}`);
      expect(ARABIC.test(marketingIntakeText(q.ar))).toBe(shown);
      if (!shown) expect(q.ar).toEqual(q.en);
      expect(ARABIC.test(marketingIntakeText(q.en))).toBe(false);
      expect(JSON.stringify(q)).not.toMatch(/skills\/|\.md|"source"/);
    }
  });
});

it("the website asks the owner's questions in the owner's order", () => {
  const q = marketingIntakeSet("website").stages.map((s) =>
    s.questions.map((x) => x.id));
  expect(q[0]!.slice(0, 10)).toEqual(["contact", "site", "offer", "action",
    "whyUs",
    "buyer", "today", "annoys", "proof", "notReady"]);
  expect(q[1]!.slice(0, 3)).toEqual(["references", "feel", "assets"]);
  expect(q[2]).toContain("pages");
  expect(q[2]).toContain("tools");
  expect(q[3]!.slice(0, 5)).toEqual(["domain", "traffic", "maintainer",
    "launch",
    "enquiries"]);
  expect(q[4]!.slice(0, 1)).toEqual(["legalName"]);
  expect(q[4]).toContain("licence");
  const feel = marketingIntakeSet("website").stages[1]!.questions
    .find((x) => x.id === "feel")!;
  expect(feel.choices).toHaveLength(3);
});

// Google search is part of the paid ads service (LEDGER 5dk): its
// campaign types are asked before payment.
describe("the paid ads set", () => {
  it("asks which Google campaign types", () => {
    const need = marketingIntakeFieldsOf(marketingIntakeSet("paid-social"));
    expect(need.required).toContain("campaigns");
  });
});
