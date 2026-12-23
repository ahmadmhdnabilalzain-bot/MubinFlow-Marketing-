// The client's study page (LEDGER 4um, 4uo, 4ro): the turning words
// while the step runs, the report when it is done, the reason when it
// failed; in English and Arabic; no price, no reply and no ad.
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ lang: { value: "en" as "en" | "ar" },
  study: { value: undefined as unknown }, asked: [] as string[] }));
vi.mock("next-intl/server", () => ({
  getLocale: async () => hoisted.lang.value }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Error(`redirect ${to}`); },
  useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c" }) }));
vi.mock("../src/server/data/social-form-write", () => ({
  ordersOf: async () => ["o1"],
  studyOf: async (_s: unknown, order: string) => {
    hoisted.asked.push(order);
    return { ok: true, value: hoisted.study.value }; } }));

import Page from "../src/app/client/study/page";

const html = async (q: Record<string, string> = {}) => {
  const el = await Page({ searchParams: Promise.resolve(q) });
  const { prelude } = await prerender(el as never);
  return new Response(prelude as never).text();
};
const plain = (h: string) => h.replace(/<!--.*?-->/g, "")
  .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const report = { made: { handle: "demo.bakery", total: 12, perWeek: 3.5 },
  opened: [{ handle: "demo.bakery", role: "client", posts: 9, reels: 3 }],
  bars: [{ metric: "perWeek", words: "posts a week", client: 3.5,
    rivalBest: null, bar: 4.2 }],
  unreadable: [{ handle: "rival.one", role: "rival",
    reason: "walled" }], limits: ["Only the newest posts are read."] };
beforeEach(() => { hoisted.lang.value = "en"; });

describe("the study page", () => {
  it("turns words while no study is kept", async () => {
    hoisted.study.value = undefined;
    const h = await html({ order: "o1" });
    expect(h).toContain('data-testid="study-wait"');
    expect(plain(h)).toContain("Studying your page");
  });
  it("shows the report when it is done, with no price", async () => {
    hoisted.study.value = { state: "done", handles: ["demo.bakery"],
      report, at: "t" };
    const h = await html({ order: "o1" });
    expect(plain(h)).toContain("@demo.bakery: 12 pieces read, 3.5 posts a "
      + "week");
    expect(plain(h)).toContain("posts a week: 3.5 → 4.2");
    expect(plain(h)).toContain("@rival.one: Could not be read");
    expect(plain(h)).not.toMatch(/aed|dirham|price|fils|د\.إ/i);
  });
  it("says why a study failed, and speaks Arabic", async () => {
    hoisted.lang.value = "ar";
    hoisted.study.value = { state: "failed", code: "no-handle",
      message: "the form names no Instagram page", at: "t" };
    const h = await html();
    expect(h).toContain('data-testid="study-failed"');
    expect(h).toMatch(/[\u0600-\u06FF]/);
  });
  it("does not show another client's order", async () => {
    hoisted.study.value = undefined;
    hoisted.asked.length = 0;
    await html({ order: "someone-elses" });
    expect(hoisted.asked).toEqual(["o1"]);
  });
});
