import { describe, expect, it } from "vitest";
import {
  MarketingDisclosureRecord,
} from "../src/marketing-art-disclosure-record";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("disclosure-record");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingDisclosureRecord, withPath(good, p, v));

describe("disclosure-record", () => {
  it("accepts the fixture", () => {
    const r = MarketingDisclosureRecord.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });

  it.each([
    ["a verdict outside the list", "body.verdict", "maybe"],
    ["a kind outside the list", "body.piece.kind", "gif"],
    ["a chain hop known by guess", "body.chain.hops.0.howKnown", "guessed"],
    ["fewer than five stop cases", "body.stopCases.cases",
      [{ case: "minor", answer: "no", record: "cast list" }]],
    ["a platform row read on words",
      "body.platformRows.rows.0.readOn", "10 December"],
    ["a sureness above one", "body.tests.reEncode.sureness", 1.5],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value).startsWith(p)).toBe(true);
  });
});
