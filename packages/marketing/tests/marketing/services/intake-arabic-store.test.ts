// LEDGER 4me: the intake sets hold no Arabic of their own. A set's Arabic
// is read from the gated store (org/client-arabic/groups/intake-<service>)
// and is the English until the group has a passing gate record.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { marketingClientLineHeld } from "@payroll/contract";
import { groupsOf } from "./intake-groups";

const LETTERS = /[\u0600-\u06FF]/;
const ROOT = new URL("../../../../../", import.meta.url);
const SERVICES = ["website", "organic-social", "paid", "paid-social",
  "paid-search", "search-keywords", "search-optimisation",
  "logo-identity"];

const load = async (gated: string[]) => {
  vi.resetModules();
  vi.doMock("../../../../../org/client-arabic/gated.json", () => ({
    default: { gated } }));
  return import("../../../src/marketing");
};
// a held question (4wa) reads English until its Arabic is written
const texts = (set: { service: string; name: { ar: string };
  stages: { title: { ar: string }; questions: { id: string; ar: string[];
    choices?: { ar: string }[] }[] }[];
  guardrails: { directions: { ar: string[] }[] } }) => [
  set.name.ar,
  ...set.stages.flatMap((s) => [s.title.ar, ...s.questions.filter((q) =>
    !marketingClientLineHeld(
      `intake-${groupsOf(set.service).get(q.id)}.q.${q.id}`)).flatMap(
    (q) => [q.ar.join(" "), ...(q.choices ?? []).map((c) => c.ar)])]),
  ...set.guardrails.directions.map((d) => d.ar.join(" "))];

describe("the intake sets read their Arabic from the gated store", () => {
  it("holds no Arabic letters in the set files", () => {
    for (const s of SERVICES) {
      const raw = readFileSync(new URL(`org/intake/${s}.json`, ROOT),
        "utf8");
      expect(LETTERS.test(raw), s).toBe(false);
    }
  });
  it("shows the English while no record passes", async () => {
    const m = await load([]);
    for (const s of SERVICES) {
      const set = m.marketingIntakeSet(s as never);
      for (const t of texts(set as never)) {
        expect(LETTERS.test(t), `${s}: ${t}`).toBe(false);
      }
      for (const q of set.stages.flatMap((st) => st.questions)) {
        expect(q.ar, `${s}.${q.id}`).toEqual(q.en);
      }
    }
  });
  it("shows the stored Arabic once the group has passed", async () => {
    const m = await load([...SERVICES, "every"].map((s) => `intake-${s}`));
    for (const s of SERVICES) {
      const set = m.marketingIntakeSet(s as never);
      for (const t of texts(set as never)) {
        expect(LETTERS.test(t), `${s}: ${t}`).toBe(true);
      }
    }
  });
});
