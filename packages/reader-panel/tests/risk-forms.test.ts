import { describe, expect, it } from "vitest";
import { riskHits } from "../src/risk";

const risk = (s: string) => riskHits([s])[0]?.risk;

describe("a risk word with something attached", () => {
  it.each([
    // prefixes
    ["وبالعلاج", "health"], ["للعلاج", "health"], ["ولعلاج", "health"],
    ["سيعالج", "health"], ["وستشفي", "health"], ["للشيخ", "royal"],
    ["وللشيخ", "royal"], ["لله", "religious"], ["وبالقانون", "legal"],
    // pronouns
    ["علاجنا", "health"], ["علاجهم", "health"], ["يعالجك", "health"],
    ["شفاؤك", "health"], ["شفائها", "health"], ["بركتها", "religious"],
    ["غرامتك", "legal"], ["محكمتهم", "legal"], ["دعواه", "legal"],
    ["فتواه", "religious"], ["سموه", "royal"], ["وطننا", "national"],
    ["شيخنا", "royal"], ["نبينا", "religious"], ["ورسولكم", "religious"],
  ])("is found: %s", (word, kind) => {
    expect(risk(`نص ${word} هنا`)).toBe(kind);
  });

  it.each([
    "تصميم حديث وحديثنا عن الأثاث", "منتج وطني من مصنعنا",
    "للوطن العربي", "وبإذن الله نفتتح", "علامة تجارية", "اللهم",
    "معلومات عن المحل", "سكر وقهوة", "موعدا للحديث", "وللحديث معنا",
  ])("is not seen in an ordinary line: %s", (line) => {
    expect(riskHits([line])).toEqual([]);
  });
});

describe("talk about the Prophet's sayings", () => {
  it.each(["الشريف", "النبوي", "القدسي"])("is still found: %s", (w) => {
    expect(risk(`مجلس للحديث ${w}`)).toBe("religious");
  });
});
