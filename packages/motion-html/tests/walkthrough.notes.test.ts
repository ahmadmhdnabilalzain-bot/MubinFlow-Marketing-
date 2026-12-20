import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  marketingWalkthrough, marketingWalkthroughText, type MarketingNoteCheck,
} from "../src";
import { brand } from "./fixtures";
import { makeScreens, validSpec } from "./walk-fixtures";

const dir = mkdtempSync(join(tmpdir(), "walk-notes-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const files = makeScreens(dir);

// A reference film's note: a timeline sentence the maker must not copy.
const COPIED = "the camera dollies slowly towards the glowing product "
  + "while a soft gold light sweeps across the brushed metal surface";
const note = { sha256: "a".repeat(64), measured: {}, sections: {},
  timeline: [{ at: 0, what: COPIED, direction: "", speed: "",
    easing: "" }] } as unknown as MarketingNoteCheck["notes"][number];
const check = (own: string[] = []): MarketingNoteCheck => ({
  notes: [note], sections: [], own });

describe("a spec that copies a reference note is refused (4pk)", () => {
  const spec = () => JSON.parse(JSON.stringify(validSpec("en", files)));

  it("accepts a spec written in its own words", () => {
    expect(() => marketingWalkthrough(brand, spec(), undefined, check()))
      .not.toThrow();
  });

  it("refuses a choreography brief that copies a note", () => {
    const s = spec();
    s.anchors.opening = `Open: ${COPIED}`;
    expect(() => marketingWalkthrough(brand, s, undefined, check()))
      .toThrow(/refused \(LEDGER 4pk\)/);
  });

  it("refuses copied art direction", () => {
    const s = spec();
    s.art.lighting = COPIED;
    expect(() => marketingWalkthrough(brand, s, undefined, check()))
      .toThrow(/copies a reference note/);
  });

  it("lets a client's own film's note through", () => {
    const s = spec();
    s.anchors.opening = COPIED;
    expect(() => marketingWalkthrough(brand, s, undefined,
      check(["a".repeat(64)]))).not.toThrow();
  });

  it("reads every word of the spec", () => {
    const text = marketingWalkthroughText(spec());
    expect(text).toContain("Instant quotes");
    expect(text).toContain("Book in minutes");
    expect(text).toContain("brushed aluminium");
  });

  it("4pk: a spec with no note check supplied is refused", () => {
    const skip = marketingWalkthrough as unknown as
      (...a: unknown[]) => unknown;
    expect(() => skip(brand, spec(), undefined, undefined))
      .toThrow(/no reference-note check/);
  });
});
