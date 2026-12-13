import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RULES, lintCopy, loadVoice, parseVoice } from "../src/index";
import { words } from "./helpers";

const voice = loadVoice(join(__dirname, "fixtures", "voice-cafe.json"));

describe("per-client voice", () => {
  it("flags avoided and preferred words with the guide's reason", async () => {
    const r = await lintCopy("Cheap coffee for our customers.", { voice });
    expect(words(r.findings, "voice")).toEqual(["Cheap", "customers"]);
    expect(r.findings[0]!.message).toContain("priced, not cheap");
    expect(r.findings[1]!.message).toContain('say "guests"');
  });
  it("flags Arabic avoided words", async () => {
    const r = await lintCopy("قهوة رخيصة للجميع", { voice });
    expect(words(r.findings, "voice")).toEqual([]);
    const r2 = await lintCopy("قهوتنا رخيص جدا", { voice });
    expect(words(r2.findings, "voice")).toEqual(["رخيص"]);
  });
  it("flags shouting, emoji and long sentences", async () => {
    const long = Array.from({ length: 30 }, (_, i) => `word${i}`).join(" ");
    const r = await lintCopy(`Open now! ☕\n${long}.`, { voice });
    const found = words(r.findings, "voice");
    expect(found).toContain("Open now!");
    expect(found).toContain("☕");
    expect(found.some((w) => w.endsWith("…"))).toBe(true);
  });
  it("lets a sign stay when the guide asks for it by name", async () => {
    const t = "We are thrilled to announce a new menu.";
    const plain = await lintCopy(t);
    expect(plain.findings.map((f) => f.rule)).toContain("ai-tell-8");
    const r = await lintCopy(t, { voice });
    expect(r.findings.map((f) => f.rule)).not.toContain("ai-tell-8");
  });
  it("rejects a malformed guide", () => {
    expect(() => parseVoice({ client: "" })).toThrow();
    expect(() => parseVoice({ client: "x", allowSigns: ["nope"] }))
      .toThrow();
  });
});

describe("rule set", () => {
  it("covers every ai-tell family from 1 to 10", () => {
    const fams = new Set(RULES.map((r) => r.family).filter(Boolean));
    expect([...fams].sort((a, b) => a! - b!))
      .toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });
});
