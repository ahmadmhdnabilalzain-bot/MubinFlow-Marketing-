// 4sh item 117: no preloader curtain. The runtime exports and ships
// none, and a planted preloader export must be caught.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const SRC = path.join(__dirname, "..", "src");
const BAN = /preload|curtain/i;

export const bannedNames = (text: string): string[] =>
  text.split("\n").filter((l) => BAN.test(l));

describe("no preloader", () => {
  it("the index exports no preloader or curtain", () => {
    const index = fs.readFileSync(path.join(SRC, "index.ts"), "utf8");
    expect(bannedNames(index)).toEqual([]);
  });
  it("no source file is named for one", () => {
    const files = fs.readdirSync(SRC, { recursive: true }) as string[];
    expect(files.filter((f) => BAN.test(String(f)))).toEqual([]);
  });
  it("a planted preloader export is caught", () => {
    expect(bannedNames("export { mountPreloader } from './p';"))
      .toHaveLength(1);
  });
});
