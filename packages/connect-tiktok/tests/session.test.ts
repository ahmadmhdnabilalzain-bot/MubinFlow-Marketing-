// Scopes in both forms: the content API's comma string and the API
// for Business's list of numeric ids.
import { describe, expect, it } from "vitest";
import { missingOf, scopesOf, type Session } from "../src/session";

describe("scopesOf", () => {
  it("reads the comma string of the content API", () => {
    expect(scopesOf("user.info.basic, video.list,"))
      .toEqual(["user.info.basic", "video.list"]);
  });
  it("reads the numeric ids of the API for Business", () => {
    expect(scopesOf([4, 44])).toEqual(["4", "44"]);
  });
  it("reads a list of strings, and drops other values", () => {
    expect(scopesOf(["4", " 44 ", null, {}, Number.NaN]))
      .toEqual(["4", "44"]);
  });
  it("names none when the answer has none", () => {
    expect(scopesOf(undefined)).toBeUndefined();
    expect(scopesOf(4)).toBeUndefined();
    expect(scopesOf([])).toEqual([]);
  });
});

describe("missingOf", () => {
  const base: Session = { v: 1, access: "act-12345678",
    openId: "open-1" };
  it("names nothing for a bare token", () => {
    expect(missingOf(base)).toEqual([]);
  });
  it("counts numeric ids as held scopes, not as content scopes", () => {
    expect(missingOf({ ...base, scopes: scopesOf([4])! }).length)
      .toBeGreaterThan(0);
  });
});
