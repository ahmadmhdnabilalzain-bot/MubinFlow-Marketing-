import { describe, expect, it } from "vitest";
import { check, normaliseMobile, validDay, validEmail, validName,
  type FormValues } from "../src/validate";

const now = new Date(2026, 11, 11);
const SERVICES = ["checkup", "whitening"];
const good: FormValues = { name: "Aisha Khan", mobile: "050 123 4567",
  email: "", service: "checkup", day: "2026-12-14", slot: "evening",
  consent: true };

describe("mobile", () => {
  it.each([
    ["050 123 4567", "+971501234567"],
    ["0501234567", "+971501234567"],
    ["+971 50 123 4567", "+971501234567"],
    ["00971-55-123-4567", "+971551234567"],
    ["٠٥٠ ١٢٣ ٤٥٦٧", "+971501234567"],
  ])("accepts %s", (raw, out) => expect(normaliseMobile(raw)).toBe(out));

  it.each(["", "12345", "051 123 4567", "050 123 456", "+44 7700 900123",
    "abc"])("rejects %s", (raw) => expect(normaliseMobile(raw)).toBeNull());
});

describe("name, email, day", () => {
  it("checks names", () => {
    expect(validName("Aisha Khan")).toBe(true);
    expect(validName("مريم العلي")).toBe(true);
    expect(validName("A")).toBe(false);
    expect(validName("12345")).toBe(false);
    expect(validName("  ")).toBe(false);
  });
  it("treats email as optional but checked", () => {
    expect(validEmail("")).toBe(true);
    expect(validEmail("a@b.ae")).toBe(true);
    expect(validEmail("a@b")).toBe(false);
  });
  it("limits the day to the next 60 days", () => {
    expect(validDay("2026-12-11", now)).toBe(true);
    expect(validDay("2026-12-10", now)).toBe(false);
    expect(validDay("2027-02-09", now)).toBe(true);
    expect(validDay("2027-02-10", now)).toBe(false);
    expect(validDay("2026-02-30", now)).toBe(false);
    expect(validDay("", now)).toBe(false);
  });
});

describe("the whole form", () => {
  it("passes a good form", () => {
    expect(check(good, SERVICES, now)).toEqual({});
  });
  it("flags every empty required field", () => {
    const empty: FormValues = { name: "", mobile: "", email: "",
      service: "", day: "", slot: "", consent: false };
    expect(Object.keys(check(empty, SERVICES, now)).sort()).toEqual(
      ["consent", "day", "mobile", "name", "service", "slot"]);
  });
  it("rejects an unknown service", () => {
    expect(check({ ...good, service: "x" }, SERVICES, now).service)
      .toBe(true);
  });
});
