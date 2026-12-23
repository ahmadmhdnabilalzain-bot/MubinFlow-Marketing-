// The web application's own sign-up world: in production no test
// provider takes a payment, whatever keys failed to open.
import { afterEach, describe, expect, it, vi } from "vitest";
import { prodKit } from "./prod-kit";

const h = vi.hoisted(() => ({ name: "scripted" }));
vi.mock("@payroll/marketing-pay-stripe", async (real) => ({
  ...await real<object>(),
  choosePay: async (_: unknown, port: object) => ({ name: h.name, port }) }));
// the world is kept for the life of the process: each case opens its own
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules();
  delete (globalThis as { __signup?: unknown }).__signup; });

const open = async (env: string) => {
  vi.stubEnv("NODE_ENV", env);
  const { world } = await import("../src/server/signup-world");
  return world((await prodKit()).kit as never);
};

describe("who takes the money", () => {
  it("is nobody in production without Stripe", async () => {
    expect((await open("production")).provider).toBe("none");
  });
  it("is the stand-in only outside production", async () => {
    expect((await open("test")).provider).toBe("scripted");
  });
});
