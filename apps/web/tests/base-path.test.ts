import { describe, expect, it } from "vitest";
import {
  cookiePath, normaliseBase, withBase, withoutBase,
} from "../src/lib/base-path";

describe("base path", () => {
  it("defaults to /marketing and accepts loose spellings", () => {
    expect(normaliseBase(undefined)).toBe("/marketing");
    expect(normaliseBase("marketing/")).toBe("/marketing");
    expect(normaliseBase("/a/b/")).toBe("/a/b");
  });
  it("serves at the root when the value is empty", () => {
    expect(normaliseBase("")).toBe("");
    expect(withBase("/x", "")).toBe("/x");
    expect(cookiePath("/", "")).toBe("/");
    expect(cookiePath("/auth", "")).toBe("/auth");
  });
  it("puts the base path on links and cookie paths", () => {
    expect(withBase("/api/file/a", "/marketing"))
      .toBe("/marketing/api/file/a");
    expect(cookiePath("/", "/marketing")).toBe("/marketing");
    expect(cookiePath("/auth", "/marketing")).toBe("/marketing/auth");
  });
  it("takes the base path off a path read back", () => {
    expect(withoutBase("/marketing/client?a=1", "/marketing"))
      .toBe("/client?a=1");
    expect(withoutBase("/marketing", "/marketing")).toBe("/");
    expect(withoutBase("/marketingx", "/marketing")).toBe("/marketingx");
    expect(withoutBase("/client", "")).toBe("/client");
  });
});
