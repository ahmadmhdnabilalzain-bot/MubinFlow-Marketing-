// The finishing page is titled and labelled in both languages, and
// names no picture by where it is stored.
import { describe, expect, it, vi } from "vitest";
import { html } from "./audit-kit";

const h = vi.hoisted(() => ({ lang: "en" }));
vi.mock("next-intl/server", () => ({ getLocale: async () => h.lang }));
vi.mock("next/link", () => ({ default: (p: { href: string;
  children: unknown }) => <a href={p.href}>{p.children as never}</a> }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c1" }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ ports: {
  store: { get: async () => ({ ok: true }), list: async () => ({ ok: true,
    records: [{ record: { id: "p1", builtFrom: [], state: "public",
      media: ["c1/media/abc123.png"] } }] }) } } }) }));

const page = async (lang: string) => {
  h.lang = lang;
  const m = await import("../src/app/client/finish/[job]/page");
  const args = { params: Promise.resolve({ job: "J1" }),
    searchParams: Promise.resolve({}) };
  return { meta: await m.generateMetadata(),
    out: await html(await m.default(args)) };
};

describe("the finishing page", () => {
  it("has its title in both languages", async () => {
    expect((await page("en")).meta.title).toBe("Finish your pictures");
    expect((await page("ar")).meta.title).toMatch(/[\u0600-\u06ff]/);
  });
  it("numbers the pictures instead of showing their place", async () => {
    const { out } = await page("en");
    expect(out.replace(/href="[^"]*"/g, "")).not.toContain("abc123");
    expect(out).toMatch(/>1<\/a>/);
  });
});
