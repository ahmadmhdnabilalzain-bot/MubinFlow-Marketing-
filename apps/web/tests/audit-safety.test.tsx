// Where a form sends the client, what a fault shows, and what is left
// behind on the server's disk.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { Went, form, html, went } from "./audit-kit";

const h = vi.hoisted(() => ({ files: [] as string[], out: false }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Went(to); } }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async (ns: string) => Object.assign(
    (k: string) => `${ns}.${k}`, { has: () => true }) }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c1", session: "s",
    signer: { userId: "u" } }),
  currentSeat: async () => h.out ? null
    : { reader: "client", client: "c1" } }));
// the release door is hand-out.test's subject, not this file's
vi.mock("../src/server/release-ref", () => ({
  handOut: async () => "clean" }));
vi.mock("../src/server/services", () => ({ services: async () => ({}) }));
vi.mock("../src/server/data/help", () => ({
  helpRaise: async () => ({ ok: false }) }));
vi.mock("../src/server/host", () => ({
  ConfigError: class ConfigError extends Error {},
  config: () => { throw new Error("secret-path /var/keys"); },
  kit: async () => ({ ports: { store: {}, files: {
    read: async () => ({ ok: true, bytes: new Uint8Array([1]) }) } } }) }));
vi.mock("@payroll/marketing-finish-editor", () => ({
  FINISH_CONTROLS: [], finishValues: () => ({}),
  finishAdjust: (s: unknown) => s,
  ownPictures: async () => ({ ok: true, pictures: [] }),
  pictureOf: async () => ({ ok: true, pictures: [{ ref: "a.png" }] }),
  readPicture: async (f: string) => { h.files.push(f); return {}; },
  finishExport: async (o: { out: string }) => {
    const file = path.join(o.out, "x.jpg");
    fs.writeFileSync(file, "x"); h.files.push(file);
    return { files: [{ file, width: 1, height: 1 }] };
  } }));
vi.mock("@payroll/marketing-image-effects", () => ({
  marketingExportAt: () => ({ width: 1, height: 1 }),
  marketingJpeg: () => new Uint8Array([1]) }));

// inside: a path the browser resolves on the application's own host
const local = (to: string) => to.startsWith("/")
  && new URL(to, "http://app.test").host === "app.test";

describe("where a form sends the client", () => {
  it("stays inside the application", async () => {
    const a = await import("../src/app/client/actions");
    for (const to of ["/..//other.example", "http://x//other.example",
      "https://other.example/a", "//other.example", "/\\other.example"]) {
      expect(local((await went(a.sayNo(form({ to }))))!)).toBe(true);
    }
    expect(local((await went(a.sendHelp(form({
      page: "/client/..//other.example" }))))!)).toBe(true);
  });
});

describe("a fault on the sign-in page", () => {
  it("is told plainly", async () => {
    h.out = true;
    const { default: SignIn } = await import("../src/app/sign-in/page");
    const out = await html(await SignIn({
      searchParams: Promise.resolve({}) }));
    expect(out).not.toContain("secret-path");
    expect(out).toContain("signIn.error.refused");
    h.out = false;
  });
});

describe("a model upload with a badly encoded name", () => {
  it("is refused, not failed", async () => {
    process.env.MARKETING_MODEL_FOLDER = "/tmp/audit-models";
    const { POST } = await import("../src/app/client/model/[job]/route");
    const req = new Request("http://x/client/model/JOB-1", {
      method: "POST", body: "x", headers: { "x-file-name": "%E0%A4%A" } });
    const r = await POST(req as never,
      { params: Promise.resolve({ job: "JOB-2026-0001" }) });
    expect(r.status).toBe(400);
  });
});

describe("the finishing page", () => {
  it("leaves no working copies on the server", async () => {
    const { default: Finish } = await import(
      "../src/app/client/finish/[job]/page");
    await Finish({ params: Promise.resolve({ job: "J1" }),
      searchParams: Promise.resolve({ ref: "a.png", export: "1" }) });
    expect(h.files.length).toBe(2);
    for (const f of h.files) expect(fs.existsSync(f)).toBe(false);
  });
});

describe("the scripted payment secret", () => {
  it("is made at random in production", async () => {
    const { paySecret } = await import("../src/server/pay-secret");
    const a = paySecret({ NODE_ENV: "production" });
    expect(a).not.toBe("scripted-secret");
    expect(a.length).toBeGreaterThanOrEqual(32);
    expect(paySecret({ NODE_ENV: "production",
      MARKETING_PAY_SECRET: "set" })).toBe("set");
    expect(paySecret({ NODE_ENV: "test" })).toBe("scripted-secret");
  });
});
