// Sign-up fails with a plain start-up message, never a bare 500: the
// unbundled loader missing (no --import tsx) names what to set.
import { describe, expect, it, vi } from "vitest";

vi.mock("../src/server/load", () => ({
  loadServer: async () => {
    throw Object.assign(new Error("Cannot find module"),
      { code: "ERR_MODULE_NOT_FOUND" });
  } }));
vi.mock("../src/server/host", () => ({
  ConfigError: class ConfigError extends Error {},
  kit: async () => ({}) }));

describe("the sign-up world at start-up", () => {
  it("says to start with NODE_OPTIONS=--import=tsx", async () => {
    const { signupWorld } = await import("../src/server/signup");
    const { ConfigError } = await import("../src/server/host");
    const e = await signupWorld().catch((x: unknown) => x);
    expect(e).toBeInstanceOf(ConfigError);
    expect((e as Error).message).toMatch(/NODE_OPTIONS=--import=tsx/);
  });
});
