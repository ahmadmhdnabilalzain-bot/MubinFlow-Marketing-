import { describe, expect, it } from "vitest";
import { safePath } from "../src/lib/safe-path";
import { policy } from "../src/proxy";

describe("where the language switch returns to", () => {
  it("keeps a path inside the application", () => {
    expect(safePath("/operator")).toBe("/operator");
    expect(safePath("/operator/x?a=1")).toBe("/operator/x?a=1");
  });
  it("refuses anything that could leave it", () => {
    for (const bad of ["//evil.example", "///x", "/\\evil.example",
      "https://evil.example", "evil", "", null, undefined, "/a\nb"]) {
      expect(safePath(bad as never)).toBe("/");
    }
  });
});

describe("the content security policy", () => {
  const p = policy("abc", false);
  it("allows scripts only with the nonce, and no framing", () => {
    expect(p).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(p).not.toMatch(/script-src[^;]*unsafe/);
    expect(p).toContain("frame-ancestors 'none'");
    expect(p).toContain("object-src 'none'");
  });
  it("frames a private link only where the job page asks", () => {
    expect(p).not.toContain("frame-src");
    expect(policy("n", false, true)).toContain("frame-src https:;");
    expect(policy("n", false, true)).not.toContain("http://");
    expect(policy("n", false, true)).toContain("frame-ancestors 'none'");
  });
  it("allows eval only in development", () => {
    expect(policy("n", true)).toContain("'unsafe-eval'");
    expect(p).not.toContain("unsafe-eval");
  });
});
