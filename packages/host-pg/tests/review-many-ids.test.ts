// More ids at once than the blocks in hand: every one is given, none
// twice, and the database blocks carry on afterwards.
import { describe, expect, it } from "vitest";
import { migrate, pgIds } from "../src";
import { freshDb } from "./kit";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89][0-9a-f]{3}-/;

describe("very many ids in one go", () => {
  it("never throws and never repeats", async () => {
    const db = await freshDb();
    await migrate(db, () => "2026-12-23T00:00:00.000Z");
    const [a, b] = [await pgIds(db, 1000), await pgIds(db, 1000)];
    const got = [a, b].flatMap((ids) =>
      Array.from({ length: 5000 }, () => ids()));
    expect(new Set(got).size).toBe(10_000);
    expect(got.every((x) => UUID.test(x))).toBe(true);
    await new Promise((r) => setTimeout(r, 50));
    const later = Array.from({ length: 10 }, () => a());
    expect(later.at(-1)).toMatch(/^00000000-0000-4000-8000-/);
    expect(got).not.toContain(later[0]);
  });
});
