// LEDGER 4ta: the cliché tags of the library (owner items 1 to 25, 44).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_KIT_LOGOS, MARKETING_LOGOS } from "../src/catalogue";
import { BAN_TAGS } from "../src/ban-tags";

const vocab = JSON.parse(fs.readFileSync(path.join(__dirname,
  "../../../org/logo-bans.json"), "utf8")).tags as Record<string, unknown>;

describe("the ban tags", () => {
  it("name only marks of the library", () => {
    const ids = new Set([...MARKETING_LOGOS, ...MARKETING_KIT_LOGOS]
      .map((l) => l.id));
    for (const id of Object.keys(BAN_TAGS)) expect(ids.has(id)).toBe(true);
  });
  it("use only the vocabulary of org/logo-bans.json", () => {
    for (const tags of Object.values(BAN_TAGS)) {
      for (const t of tags) expect(vocab[t], t).toBeDefined();
    }
  });
  it("reach the mark's own tags", () => {
    const star = MARKETING_LOGOS.find((l) => l.id === "north-star")!;
    expect(star.tags).toContain("sparkle");
    const plain = MARKETING_LOGOS.find((l) => l.id === "quad-tan")!;
    expect(plain.tags.some((t) => t in vocab)).toBe(false);
  });
});
