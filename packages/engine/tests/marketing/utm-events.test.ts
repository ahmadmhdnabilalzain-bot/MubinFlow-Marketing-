import { describe, expect, it } from "vitest";
import {
  MARKETING_EVENT_TAXONOMY, marketingCheckEvent, marketingCheckPrimary,
} from "../../src/marketing/utm-events";

const codes = (name: string, params?: Record<string, unknown>,
  plan?: string[]) => marketingCheckEvent({ name,
  ...(params ? { params } : {}) }, plan).faults
  .map((f) => `${f.where}:${f.code}`);

describe("event checker", () => {
  it("passes events the taxonomy holds, with what they carry", () => {
    expect(codes("generate_lead", { service: "laser", currency: "AED",
      value: 120 })).toEqual([]);
    expect(codes("purchase", { currency: "AED", value: 99.5,
      transaction_id: "T1", items: [{ item_id: "a" }] })).toEqual([]);
    expect(marketingCheckEvent({ name: "booking_confirmed", params:
      { service: "x", value: 5 } }).known).toBe(true);
  });
  it("names a missing required parameter", () => {
    expect(codes("purchase", { currency: "AED", value: 5 })).toEqual([
      "transaction_id:missing-param", "items:missing-param"]);
    expect(codes("search")).toEqual(["search_term:missing-param"]);
  });
  it("names names that break the rules", () => {
    expect(codes("Generate-Lead")).toContain("name:not-snake-case");
    expect(codes("a".repeat(41))).toContain("name:too-long");
    expect(codes("ga_thing")).toContain("name:reserved-prefix");
    expect(codes("first_open")).toContain("name:reserved");
    expect(codes("google_x", {}, ["google_x"])).toContain(
      "name:reserved-prefix");
  });
  it("names an event not in the taxonomy unless the plan holds it", () => {
    expect(codes("click_brochure")).toEqual(["name:not-in-taxonomy"]);
    expect(codes("click_brochure", {}, ["click_brochure"])).toEqual([]);
  });
  it("names parameter faults: count, length, prefix, personal data", () => {
    const many = Object.fromEntries(Array.from({ length: 26 }, (_, i) =>
      [`p${i}`, 1]));
    expect(codes("page_view", many)).toContain("params:too-many");
    expect(codes("page_view", { note: "x".repeat(101) })).toContain(
      "note:value-too-long");
    expect(codes("page_view", { page_title: "x".repeat(300) })).toEqual(
      []);
    expect(codes("page_view", { page_title: "x".repeat(301) })).toContain(
      "page_title:value-too-long");
    expect(codes("page_view", { ga_x: 1, _y: 1 })).toEqual([
      "ga_x:reserved-prefix", "_y:not-snake-case", "_y:reserved-prefix"]);
    expect(codes("generate_lead", { email: "a@b.com" })).toEqual([
      "email:personal", "email:personal"]);
    expect(codes("generate_lead", { note: "write a@b.com" })).toEqual([
      "note:personal"]);
  });
  it("names value and currency written wrongly", () => {
    expect(codes("generate_lead", { value: "AED 5" })).toEqual([
      "value:value-not-number"]);
    expect(codes("generate_lead", { currency: "aed" })).toEqual([
      "currency:bad-currency"]);
  });
  it("holds every taxonomy name itself within the rules", () => {
    for (const e of MARKETING_EVENT_TAXONOMY) {
      expect(e.name).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(e.name.length).toBeLessThanOrEqual(40);
    }
  });
});

describe("primary conversions", () => {
  it("allows one to three that are real outcomes", () => {
    expect(marketingCheckPrimary(["generate_lead"])).toEqual([]);
    expect(marketingCheckPrimary(["purchase", "generate_lead"])).toEqual([]);
  });
  it("names none, four, and a signal on the way", () => {
    expect(marketingCheckPrimary([]).map((f) => f.code)).toEqual([
      "primary-count"]);
    expect(marketingCheckPrimary(["a", "b", "c", "d"])[0]?.code).toBe(
      "primary-count");
    expect(marketingCheckPrimary(["page_view", "generate_lead"])
      .map((f) => `${f.where}:${f.code}`)).toEqual(["page_view:weak-primary"]);
  });
});
