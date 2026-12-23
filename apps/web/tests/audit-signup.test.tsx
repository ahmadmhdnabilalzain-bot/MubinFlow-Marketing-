// The sign-up pages: what was typed stays after a refusal, and a fault
// is told in plain words.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Went, form, html, went } from "./audit-kit";

const h = vi.hoisted(() => ({ jar: new Map<string, string>(),
  refuse: true, down: false }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Went(to); } }));
vi.mock("next/headers", () => ({
  headers: async () => ({ get: () => null }),
  cookies: async () => ({
    get: (k: string) => h.jar.has(k) ? { value: h.jar.get(k) } : undefined,
    set: (k: string, v: string) => { h.jar.set(k, v); },
    delete: (k: string) => { h.jar.delete(k); } }) }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async (ns: string) => Object.assign(
    (k: string) => `${ns}.${k}`, { has: () => true }) }));
vi.mock("../src/server/spam-guard", () => ({
  guardForm: async () => ({ ok: true }) }));
vi.mock("../src/server/host", () => ({
  ConfigError: class ConfigError extends Error {},
  kit: async () => ({}) }));
vi.mock("../src/server/signup", () => ({ signupWorld: async () => {
  if (h.down) throw new Error("secret-path /var/keys/pay");
  return { texts: { terms: { id: "t", version: "1", title: "T", body: "b" },
    privacy: { id: "p", version: "1", title: "P", body: "b" } },
  proof: { sent: [] },
  flow: { complete: async () => ({ ok: false, code: "bad-mobile" }) } };
} }));
vi.mock("../src/components/signup/honeypot", () => ({
  Honeypot: () => null }));

beforeEach(() => { h.jar.clear(); h.down = false; });
const page = async (q: Record<string, string>) => {
  const { default: SignUp } = await import("../src/app/sign-up/page");
  return html(await SignUp({ searchParams: Promise.resolve(q) }));
};

describe("the business step", () => {
  it("keeps the business and mobile after a refusal", async () => {
    const { finish } = await import("../src/app/sign-up/actions");
    const to = await went(finish(form({ email: "a@b.ae", proof: "p",
      business: "Kestrel Bakery", mobile: "050 12", accept: "on",
      terms: "1", privacy: "1" })));
    expect(to).toContain("error=bad-mobile");
    expect(to).not.toContain("050");
    const q = Object.fromEntries(new URL(to!, "http://x").searchParams);
    const out = await page(q);
    expect(out).toContain('value="Kestrel Bakery"');
    expect(out).toContain('value="050 12"');
  });
});

describe("a start-up fault", () => {
  it("shows a plain line, not the inside of the fault", async () => {
    h.down = true;
    const out = await page({});
    expect(out).not.toContain("secret-path");
    expect(out).toContain("signup.error.other");
  });
});
