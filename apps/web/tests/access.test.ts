import { describe, expect, it } from "vitest";
import { INTERNAL_ARTIFACTS, mayLook, mayRead } from "../src/server/access";

describe("who may read which document", () => {
  it("shows the operator everything", () => {
    for (const a of INTERNAL_ARTIFACTS) {
      expect(mayRead("operator", a)).toBe(true);
    }
  });
  it("keeps the study of rivals from a client's person", () => {
    for (const a of INTERNAL_ARTIFACTS) {
      expect(mayRead("client", a)).toBe(false);
    }
    expect(mayRead("client", "research-dossier")).toBe(false);
    expect(mayRead("client", "competitor-watch")).toBe(false);
    expect(mayRead("client", "win-plan")).toBe(false);
    expect(mayRead("operator", "win-plan")).toBe(true);
  });
  it("shows a client what its own screens name", () => {
    expect(mayRead("client", "client-brief")).toBe(true);
    expect(mayRead("client", "agency-recommendation")).toBe(true);
    expect(mayRead("client", "assessment-social")).toBe(false);
  });
  it("keeps a rival's page for the operator", () => {
    expect(mayLook("client", "Some Rival")).toBe(false);
    expect(mayLook("client", "client")).toBe(true);
    expect(mayLook("operator", "Some Rival")).toBe(true);
  });
});

describe("the agency's own papers", () => {
  it("lists the win plan with the others", () => {
    expect(INTERNAL_ARTIFACTS).toContain("win-plan");
    expect(mayRead("client", "win-plan")).toBe(false);
  });
});
