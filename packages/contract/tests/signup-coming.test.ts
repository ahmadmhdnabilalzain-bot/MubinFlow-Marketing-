import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_SIGNUP_COMING, MARKETING_SIGNUP_SERVICES,
} from "../src";

// LEDGER 4lm step 1: the live service is orderable; the others are
// shown as coming, and each is a real service the catalogue marks as
// not yet available.
const file = path.join(import.meta.dirname, "..", "..", "..", "org",
  "services.json");
const services = (JSON.parse(readFileSync(file, "utf8")) as
  { services: { id: string; available: boolean }[] }).services;

describe("the services of sign-up", () => {
  it("the live ones are available in the catalogue", () => {
    for (const id of MARKETING_SIGNUP_SERVICES) {
      expect(services.find((s) => s.id === id)?.available).toBe(true);
    }
  });
  it("the coming ones are in the catalogue and not available", () => {
    for (const id of MARKETING_SIGNUP_COMING) {
      expect(services.find((s) => s.id === id)?.available).toBe(false);
    }
  });
  it("email and messaging is not shown as coming", () => {
    expect(MARKETING_SIGNUP_COMING as readonly string[])
      .not.toContain("email-and-messaging");
    for (const f of ["en.json", "ar.json"]) {
      const text = readFileSync(path.join(import.meta.dirname, "..", "..",
        "..", "apps", "web", "src", "messages", f), "utf8");
      expect(text).not.toMatch(/"email-and-messaging": "[^"]*(soon|قريب)/);
    }
  });
  it("no service is both live and coming", () => {
    for (const id of MARKETING_SIGNUP_COMING) {
      expect(MARKETING_SIGNUP_SERVICES as readonly string[])
        .not.toContain(id);
    }
  });
});
