// The maintenance switch: 503 with Retry-After on every address but
// /health, and nothing changes while it is off.
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "../src/proxy";
import { maintenanceReply, retryAfter } from "../src/lib/maintenance";
import { GET as health } from "../src/app/health/route";

const get = (p: string, h: Record<string, string> = {}) =>
  proxy(new NextRequest(`http://localhost${p}`, { headers: h }));
afterEach(() => vi.unstubAllEnvs());

describe("maintenance switch", () => {
  const paths = ["/", "/sign-in", "/sign-up", "/client", "/client/job/j1",
    "/join/creator", "/owner", "/api/v1/orders", "/ar/", "/robots.txt",
    "/healthz", "/health/x"];
  it("answers 503 with Retry-After on every address but /health", () => {
    vi.stubEnv("MARKETING_MAINTENANCE", "1");
    for (const p of paths) {
      const r = get(p);
      expect(r.status, p).toBe(503);
      expect(r.headers.get("Retry-After"), p).toBe("300");
      expect(r.headers.get("Cache-Control")).toContain("no-store");
      expect(r.headers.get("Content-Security-Policy"))
        .toContain("frame-ancestors 'none'");
    }
  });
  it("keeps /health up and says so", async () => {
    vi.stubEnv("MARKETING_MAINTENANCE", "1");
    expect(get("/health").status).toBe(200);
    expect(await (await health()).json())
      .toEqual({ ok: true, maintenance: true });
  });
  it("gives the API JSON and a page everything else", async () => {
    vi.stubEnv("MARKETING_MAINTENANCE", "1");
    expect((await get("/api/v1/x").json()).error).toBe("maintenance");
    const page = await get("/client").text();
    expect(page).toContain("We are making an update");
    expect(page).not.toMatch(/stack|Error:|at \w+ \(/);
  });
  it("takes the wait from the setting, within bounds", () => {
    expect(retryAfter({ MARKETING_MAINTENANCE_RETRY_SECONDS: "90" }))
      .toBe(90);
    for (const bad of ["0", "x", "-5", "1e9", "1.5", ""]) {
      expect(retryAfter({ MARKETING_MAINTENANCE_RETRY_SECONDS: bad }))
        .toBe(300);
    }
  });
  it("is off unless it is exactly 1", () => {
    for (const v of [undefined, "0", "true", "on", ""]) {
      expect(maintenanceReply("/", { MARKETING_MAINTENANCE: v })).toBeNull();
    }
    vi.stubEnv("MARKETING_MAINTENANCE", "0");
    expect(get("/sign-in").status).toBe(200);
  });
  it("carries a correlation id, taking a plain one from the caller", () => {
    expect(get("/", { "x-request-id": "req-12345678" })
      .headers.get("x-request-id")).toBe("req-12345678");
    expect(get("/", { "x-request-id": "bad id\n" })
      .headers.get("x-request-id")).toMatch(/^[a-f0-9]{16}$/);
    vi.stubEnv("MARKETING_MAINTENANCE", "1");
    expect(get("/").headers.get("x-request-id")).toMatch(/^[a-f0-9]{16}$/);
  });
});
