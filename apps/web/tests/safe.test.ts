import { describe, expect, it } from "vitest";
import { safePath } from "../src/lib/safe-path";
import { policy, stagingHosts } from "../src/proxy";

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
    expect(p).toContain("frame-src 'none'");
    expect(policy("n", false, false, ["a.example.ae"]))
      .toContain("frame-src 'none'");
    const h = ["preview.example.ae", "*.stage.example.ae"];
    expect(policy("n", false, true, h)).toContain(
      "frame-src https://preview.example.ae https://*.stage.example.ae;");
    expect(policy("n", false, true, h)).not.toContain("http://");
    expect(policy("n", false, true, h)).toContain(
      "frame-ancestors 'none'");
  });
  it("frames no host that is not named, once live", () => {
    expect(policy("n", false, true)).toContain("frame-src 'none'");
    expect(policy("n", false, true)).not.toMatch(/frame-src[^;]*https:;/);
    expect(policy("n", true, true)).toContain("frame-src https:");
  });
  it("reads the staging hosts, and drops what is not a host", () => {
    expect(stagingHosts({ MARKETING_STAGING_HOSTS:
      "A.example.ae, *.b.example.ae,https://x,;evil,*" }))
      .toEqual(["a.example.ae", "*.b.example.ae"]);
    expect(stagingHosts({})).toEqual([]);
  });
  it("allows eval only in development", () => {
    expect(policy("n", true)).toContain("'unsafe-eval'");
    expect(p).not.toContain("unsafe-eval");
  });
});
