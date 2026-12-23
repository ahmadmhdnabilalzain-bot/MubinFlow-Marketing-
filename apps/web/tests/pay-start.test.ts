// Production with payments on never runs on the stand-in payment
// provider: the start is refused, and so is the sign-up world.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { payStartRefusal } from "../src/server/pay-start";

const h = vi.hoisted(() => ({ provider: "scripted" }));
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  world: async () => ({ provider: h.provider }) }) }));
vi.mock("../src/server/host", () => ({
  ConfigError: class ConfigError extends Error {},
  kit: async () => ({}) }));
afterEach(() => { vi.unstubAllEnvs(); });

const bad = { NODE_ENV: "production", MARKETING_PAYMENTS: "1",
  MARKETING_SIGNUP: "scripted" };
const keys = { MARKETING_STRIPE_KEY_REF: "a",
  MARKETING_STRIPE_WEBHOOK_REF: "b" };
const file = (stripe: boolean) => {
  const f = join(mkdtempSync(join(tmpdir(), "cfg-")), "host.json");
  writeFileSync(f, JSON.stringify({ vendors: { stripe: { on: stripe } } }));
  return { MARKETING_HOST: "prod", MARKETING_HOST_CONFIG: f };
};

describe("starting with payments on", () => {
  it("is refused without payment keys", () => {
    expect(payStartRefusal(bad)).toMatch(/payment keys/);
    expect(payStartRefusal({ ...bad, ...file(false) }))
      .toMatch(/payment keys/);
  });
  it("goes ahead with keys, payments off, or outside production", () => {
    for (const env of [{ ...bad, ...keys }, { ...bad, ...file(true) },
      { ...bad, MARKETING_PAYMENTS: "0" },
      { ...bad, NODE_ENV: "development" }]) {
      expect(payStartRefusal(env)).toBeNull();
    }
  });
  it("stops the server as it starts", async () => {
    for (const [k, v] of Object.entries(bad)) vi.stubEnv(k, v);
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    const exit = vi.spyOn(process, "exit").mockImplementation((c) => {
      throw new Error(`exit ${c}`); });
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const { register } = await import("../src/instrumentation");
    await expect(register()).rejects.toThrow("exit 1");
    expect(said).toHaveBeenCalledWith(expect.stringMatching(/payment keys/));
    exit.mockRestore();
    said.mockRestore();
  });
  it("opens no sign-up world on the stand-in provider", async () => {
    for (const [k, v] of Object.entries(bad)) vi.stubEnv(k, v);
    const { signupWorld } = await import("../src/server/signup");
    for (const other of ["scripted", "none"]) {
      h.provider = other;
      await expect(signupWorld()).rejects.toThrow(/payment keys/);
    }
    h.provider = "stripe";
    await expect(signupWorld()).resolves.toBeTruthy();
  });
});
