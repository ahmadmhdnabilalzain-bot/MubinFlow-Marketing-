import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingCanonicalJson,
  marketingPayloadHash,
  marketingSha256,
} from "../src/marketing-product-hash";
import { MarketingHash } from "../src/marketing-product-ids";

const node = (s: string) => createHash("sha256").update(s).digest("hex");

describe("sha-256", () => {
  it.each([
    ["", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"],
    ["abc",
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
    ["abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq",
      "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1"],
  ])("gives the known value for %j", (s, want) => {
    expect(marketingSha256(s)).toBe(want);
  });
  it.each(["a", "x".repeat(55), "x".repeat(56), "x".repeat(63),
    "x".repeat(64), "x".repeat(119), "x".repeat(1000), "مرحبا", "😀 emoji",
    "naïve café", "line\nbreak"])("agrees with the platform on %#", (s) => {
    expect(marketingSha256(s)).toBe(node(s));
  });
});

describe("canonical JSON", () => {
  it("sorts keys at every level and has no spaces", () => {
    expect(marketingCanonicalJson({ b: 1, a: { d: [3, { z: 1, y: 2 }],
      c: null } })).toBe('{"a":{"c":null,"d":[3,{"y":2,"z":1}]},"b":1}');
  });
  it("leaves undefined properties out", () => {
    expect(marketingCanonicalJson({ a: 1, b: undefined })).toBe('{"a":1}');
  });
  it("keeps array order", () => {
    expect(marketingCanonicalJson([2, 1])).toBe("[2,1]");
  });
  it.each([NaN, Infinity, -Infinity])("refuses %s", (n) => {
    expect(() => marketingCanonicalJson({ n })).toThrow();
  });
  it.each([() => 1, Symbol("s"), 10n])("refuses a value JSON lacks", (v) => {
    expect(() => marketingCanonicalJson({ v })).toThrow();
  });
});

describe("payload hash", () => {
  const body = { post: "p1", words: "مرحبا", n: 2, nested: { b: 1, a: 2 } };
  it("is 64 lower-case hex digits", () => {
    expect(MarketingHash.safeParse(marketingPayloadHash("x", body)).success)
      .toBe(true);
  });
  it("has fixed test vectors", () => {
    expect(marketingPayloadHash("remove-post", { post: "p1" })).toBe(
      node('{"body":{"post":"p1"},"type":"remove-post"}'));
    expect(marketingPayloadHash("remove-post", { post: "p1" })).toBe(
      "8df858bb108085fab5f2bc969a5814c517882b0f28c7097dc96ede208e767df8");
  });
  it("has a second fixed test vector", () => {
    expect(marketingPayloadHash("t", { a: 1, b: [1, 2] })).toBe(
      "f6adae361724d76dfbdba331a5e691b1673be23f3de5c99fafed67ccc8ba24d7");
  });
  it("does not depend on the order of keys", () => {
    const flipped = { nested: { a: 2, b: 1 }, n: 2, words: "مرحبا",
      post: "p1" };
    expect(marketingPayloadHash("t", flipped))
      .toBe(marketingPayloadHash("t", body));
  });
  it.each([
    ["a changed word", { ...body, words: "مرحبا!" }, "t"],
    ["a changed number", { ...body, n: 3 }, "t"],
    ["a changed nested value", { ...body, nested: { b: 1, a: 3 } }, "t"],
    ["a changed type", body, "u"],
    ["an added key", { ...body, extra: 1 }, "t"],
  ])("changes with %s", (_n, b, t) => {
    expect(marketingPayloadHash(t, b))
      .not.toBe(marketingPayloadHash("t", body));
  });
});
