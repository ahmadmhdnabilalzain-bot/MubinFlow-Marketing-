import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, marketingArtifact, marketingSeatsAbove,
} from "../src";
import { readFileSync } from "node:fs";
import { z } from "zod";

describe("4rd: who may sign a document after three returns", () => {
  it("lists the seats above a seat, lowest first, never a person", () => {
    expect(marketingSeatsAbove("creative-director"))
      .toEqual(["managing-director"]);
    expect(marketingSeatsAbove("managing-director")).toEqual([]);
    expect(marketingSeatsAbove(null)).toEqual([]);
  });

  const fx = JSON.parse(readFileSync(new URL(
    "./fixtures/marketing/copy-deliverable.json", import.meta.url),
  "utf8"));
  const e = MARKETING_ARTIFACTS.find((a) => a.id === "copy-deliverable")!;
  const parses = (by: string, returns: number) => {
    const doc = { ...fx, envelope: { ...fx.envelope, status: "signed-off",
      returns,
      signOff: { by, date: "2026-12-07" } } };
    const r = marketingArtifact(e.id, z.unknown()).safeParse(doc);
    return r.success || !r.error.issues.some(
      (i) => i.path.join(".") === "envelope.signOff.by");
  };

  it("the signer signs; the seat above only after three returns", () => {
    expect(parses("creative-director", 0)).toBe(true);
    expect(parses("managing-director", 2)).toBe(false);
    expect(parses("managing-director", 3)).toBe(true);
    expect(parses("web-developer", 3)).toBe(false);
  });
});
