// A client's chat is never removed or started over (LEDGER 5bz). This
// reads every source file and fails on a removal of a chat record, or
// on a chat record written afresh anywhere but its own service.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const CHATS = "(intake-chat|adjust-chat|scene-chat|concept-chat|"
  + "combo-chat|chat-talk)";
const REMOVES = new RegExp(
  `\\.(remove|delete|del|drop)\\(\\s*[^;]{0,120}?["'\`]${CHATS}`, "s");
const DESK_REMOVES = /\b(remove|delete|del)\w*\(\s*DESK\b/;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    if (n === "node_modules" || n.startsWith(".")) return [];
    const at = path.join(dir, n);
    if (statSync(at).isDirectory()) return sources(at);
    return /\.(ts|tsx|mjs)$/.test(n) ? [at] : [];
  });
}

const all = ["apps/web/src", ...readdirSync(path.join(ROOT, "packages"))
  .map((p) => `packages/${p}/src`)].flatMap((d) => {
  try { return sources(path.join(ROOT, d)); }
  catch { return []; }
});

export const offends = (code: string) =>
  REMOVES.test(code) || DESK_REMOVES.test(code);

describe("a chat is never gone", () => {
  it("catches a removal when one is written", () => {
    expect(offends('await store.remove(c, "intake-chat", key, 2);'))
      .toBe(true);
    expect(offends("await records.delete(DESK, key);")).toBe(true);
    expect(offends('await store.get(c, "intake-chat", key);')).toBe(false);
  });

  it("finds no removal of a chat in any source", () => {
    expect(all.length).toBeGreaterThan(500);
    const bad = all.filter((f) => offends(readFileSync(f, "utf8")));
    expect(bad.map((f) => path.relative(ROOT, f))).toEqual([]);
  });

  it("opens a chat record only in its own service", () => {
    const made = new RegExp(`\\.create\\(\\s*[^;]{0,80}?["']${CHATS}`);
    const bad = all.filter((f) => made.test(readFileSync(f, "utf8")))
      .map((f) => path.basename(f));
    expect(bad.filter((f) => !/-chat(-core)?\.ts$/.test(f))).toEqual([]);
  });
});
