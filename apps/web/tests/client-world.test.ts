// A signed-in client's pages need the store, not the sign-up door: in
// production with no e-mail provider they open, sign-up still refuses,
// and no scripted code is ever sent.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { prodKit } from "./prod-kit";

vi.mock("../src/server/host", async (real) => ({ ...await real<object>(),
  kit: async () => (await prodKit()).kit }));
vi.mock("../src/server/load", () => ({
  loadServer: (file: string) => (file === "signup-world.ts"
    ? import("../src/server/signup-world")
    : import(/* @vite-ignore */ path.resolve(__dirname, "../src/server",
      file))) }));
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules();
  delete (globalThis as { __signup?: unknown }).__signup; });

const door = async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("MARKETING_SIGNUP", "");
  vi.stubEnv("MARKETING_PAYMENTS", "1");
  return import("../src/server/signup");
};

const SRC = path.resolve(__dirname, "../src");
const files = (dir: string): string[] => readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));

describe("production with no e-mail provider", () => {
  it("reads a signed-in client's orders", async () => {
    const w = await (await door()).clientWorld();
    expect(await w.book.orders("demo-bakery")).toEqual([]);
  });

  it("keeps sign-up refusing", async () => {
    await expect((await door()).signupWorld()).rejects.toThrow(/e-mail/);
  });

  it("sends no scripted code", async () => {
    const w = await (await door()).clientWorld();
    await expect(w.proof.port.start("a@example.ae")).rejects.toThrow();
  });

  it("opens the sign-up world from sign-up alone", () => {
    const users = files(SRC).filter((f) => /\bsignupWorld\(\)/
      .test(readFileSync(f, "utf8")))
      .map((f) => path.relative(SRC, f)).sort();
    expect(users).toEqual(["app/sign-up/actions.ts",
      "app/sign-up/page.tsx", "server/signup.ts"]);
  });
});
