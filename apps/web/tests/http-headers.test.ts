// What every response carries. The first test is the cache rule: the
// hashed files are public and immutable, everything else stays out of
// shared caches. A later rule wins, so the order is part of the test.
import { describe, expect, it } from "vitest";
import config from "../next.config";
import { IMMUTABLE, NO_STORE } from "../src/lib/http-headers";

type Rule = { source: string; headers: { key: string; value: string }[] };
const rules = async () => (await config.headers!()) as Rule[];
const value = (r: Rule, k: string) =>
  r.headers.find((h) => h.key === k)?.value;

describe("the headers the app sends", () => {
  it("caches the hashed static files for a year, last in order",
    async () => {
      const all = await rules();
      const i = all.findIndex((r) => r.source === "/_next/static/:path*");
      const j = all.findIndex((r) => r.source === "/:path*");
      expect(i).toBeGreaterThan(j);
      expect(value(all[i]!, "Cache-Control")).toBe(IMMUTABLE);
      expect(IMMUTABLE).toMatch(/public.*max-age=31536000.*immutable/);
    });
  it("keeps every other address out of caches", async () => {
    const all = await rules();
    const base = all.find((r) => r.source === "/:path*")!;
    expect(value(base, "Cache-Control")).toBe(NO_STORE);
    expect(NO_STORE).toContain("no-store");
  });
  it("names no feature a browser rejects", async () => {
    const base = (await rules()).find((r) => r.source === "/:path*")!;
    expect(value(base, "Permissions-Policy"))
      .not.toContain("interest-cohort");
  });
  it("sends the security set on every address", async () => {
    const base = (await rules()).find((r) => r.source === "/:path*")!;
    expect(value(base, "Strict-Transport-Security"))
      .toMatch(/max-age=\d{8,}/);
    expect(value(base, "X-Content-Type-Options")).toBe("nosniff");
    expect(value(base, "X-Frame-Options")).toBe("DENY");
    expect(value(base, "Referrer-Policy")).toBeTruthy();
    const perms = value(base, "Permissions-Policy")!;
    for (const f of ["camera=()", "microphone=()", "geolocation=()",
      "usb=()"]) expect(perms).toContain(f);
    expect(value(base, "Cross-Origin-Opener-Policy")).toBe("same-origin");
  });
});
