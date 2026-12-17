import { describe, expect, it } from "vitest";
import { fold, parseVcard, telUri, vcard } from "../src/vcard";
import { viewOf } from "../src/gate";
import { KitRefused } from "../src/types";
import { sheet } from "./fixtures";

const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");

describe("vcard 4.0", () => {
  const text = vcard(en, ar, 0);
  const props = parseVcard(text);
  const get = (n: string) => props.filter((p) => p.name === n);
  it("has the framing and the version", () => {
    expect(props[0]!.name).toBe("BEGIN");
    expect(props[1]).toMatchObject({ name: "VERSION", value: "4.0" });
    expect(props.at(-1)!.name).toBe("END");
    expect(text.endsWith("\r\n")).toBe(true);
  });
  it("carries both names under one ALTID", () => {
    const fn = get("FN");
    expect(fn.map((p) => p.params.LANGUAGE)).toEqual(["en", "ar"]);
    expect(fn[1]!.value).toBe("مريم الحوسني");
    expect(fn[0]!.params.ALTID).toBe(fn[1]!.params.ALTID);
    expect(get("NICKNAME")[0]!.value).toBe("مريم الحوسني");
  });
  it("writes phones as tel URIs with no spaces", () => {
    expect(get("TEL")[0]!.value).toBe("tel:+971501111111");
    expect(telUri("+971 4 000 0000")).toBe("tel:+97140000000");
  });
  it("refuses a local number and a missing person", () => {
    expect(() => telUri("04 000 0000")).toThrow(KitRefused);
    expect(() => vcard(en, ar, 5)).toThrow(KitRefused);
  });
  it("folds at 75 octets and never splits a character", () => {
    const long = "BEGIN:" + "سارة".repeat(60);
    for (const part of fold(long).split("\r\n")) {
      expect(Buffer.byteLength(part)).toBeLessThanOrEqual(75);
      expect(part.includes("\uFFFD")).toBe(false);
    }
    expect(parseVcard(vcard(en, ar, 0)).length).toBe(props.length);
  });
  it("works with an English-only card", () => {
    expect(get("FN").length).toBe(2);
    const only = parseVcard(vcard(en, undefined, 0));
    expect(only.filter((p) => p.name === "FN")).toHaveLength(1);
  });
});
