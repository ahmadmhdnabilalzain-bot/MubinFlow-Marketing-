// A client with no e-mail, phone or address gets the whole set without
// them (LEDGER 5dq): nothing is printed in their place.
import { describe, expect, it } from "vitest";
import { buildBusinessKit } from "../src/index";
import { readZip, textOf } from "../src/zip";
import { identity, rawSheet } from "./fixtures";

describe("a set without a fact the client has none of", () => {
  it("is made whole, passes its checks and names nothing absent",
    async () => {
      const { email: _e, address: _a, ...rest } = rawSheet;
      const kit = await buildBusinessKit({ identity,
        sheet: { ...rest, phones: [], whatsapp: undefined, people:
          rawSheet.people.map(({ phone: _p, email: _m, ...p }) => p) } });
      expect(kit.checks.filter((c) => !c.ok)).toEqual([]);
      const texts = kit.files.flatMap((f) => /\.(html|svg|json)$/
        .test(f.path) ? [Buffer.from(f.bytes).toString("utf8")]
        : /\.(docx|pptx)$/.test(f.path)
          ? [textOf(readZip(Buffer.from(f.bytes)))] : []);
      expect(texts.join("\n")).not.toMatch(
        /undefined|mailto:"|tel:"|>none</i);
    }, 90000);
});
