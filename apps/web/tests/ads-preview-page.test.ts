// The ads plan page the client is mailed to (rival-gap unit ads-walk;
// LEDGER 4np, 4un): it sits in the client's frame, every answer it
// redirects with is a line in both languages, and only the account's
// owner may write an act. The screen itself is walked on a phone in
// tests/journeys/front-walk.test.ts.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";

const SRC = path.resolve(import.meta.dirname, "../src/app");
const DIR = path.join(SRC, "ads-preview/[order]/[plan]");
const read = (f: string) => fs.readFileSync(path.join(DIR, f), "utf8");
const ARABIC = /[\u0600-\u06FF]/;

describe("the ads plan page", () => {
  it("sits in the client's frame, with its language switch and help",
    () => {
      const layout = fs.readFileSync(path.join(SRC,
        "ads-preview/layout.tsx"), "utf8");
      expect(layout).toContain('export { default } from '
        + '"../client/layout"');
    });
  it("says in both languages what each tap did, and when it failed",
    () => {
      const kinds = [...read("actions.ts").matchAll(/act\(f, "(\w+)"/g)]
        .map((m) => m[1]);
      expect(kinds.sort()).toEqual(["ad", "change", "money"]);
      for (const m of [en, ar]) {
        const t = m.me.adsPreview as unknown as Record<string, unknown> & {
          said: Record<string, string> };
        for (const k of kinds) expect(t.said[k as string]).toBeTruthy();
        expect(t["failed"]).toBeTruthy();
        expect(t["refused"]).toBeTruthy();
      }
      for (const k of kinds) {
        expect(ARABIC.test((ar.me.adsPreview.said as Record<string,
          string>)[k as string]!)).toBe(true);
      }
      expect(ARABIC.test(ar.me.adsPreview.failed)).toBe(true);
      expect(ARABIC.test(ar.me.adsPreview.refused)).toBe(true);
    });
  it("lets only the account's owner write an act, before any door", () => {
    const a = read("actions.ts");
    const refuse = a.indexOf('role !== "client-owner"');
    expect(refuse).toBeGreaterThan(0);
    expect(refuse).toBeLessThan(a.indexOf("await adsDoor()"));
    expect(read("page.tsx")).toContain('role="alert"');
    expect(read("page.tsx")).toContain('role="status"');
  });
});
