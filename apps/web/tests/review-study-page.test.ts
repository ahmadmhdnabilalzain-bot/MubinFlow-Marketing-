// W-REVIEW social-host: the study page in Arabic says why a study
// failed in Arabic, not in the host's English words.
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ lang: { value: "ar" },
  study: { value: undefined as unknown } }));
vi.mock("next-intl/server", () => ({
  getLocale: async () => hoisted.lang.value }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Error(`redirect ${to}`); } }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c" }) }));
vi.mock("../src/server/data/social-form-write", () => ({
  ordersOf: async () => ["o1"],
  studyOf: async () => ({ ok: true, value: hoisted.study.value }) }));

import Page from "../src/app/client/study/page";

const plain = (h: string) => h.replace(/<!--.*?-->/g, "")
  .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const html = async () => {
  const el = await Page({ searchParams: Promise.resolve({ order: "o1" }) });
  const { prelude } = await prerender(el as never);
  return new Response(prelude as never).text();
};

const done = (bars: unknown[]) => ({ state: "done", handles: ["a.b"],
  at: "t", report: { made: { handle: "a.b", total: 9, perWeek: 3 },
    opened: [], unreadable: [], bars,
    limits: ["Only the newest posts of a page are read.",
      "No reach and no comment text are read.",
      "Sound is as heard by the reading model and is unverified."] } });
const share = { metric: "reelShare", words: "share of reels",
  client: 0.25, rivalBest: 0.5, bar: 0.6 };
const rate = { metric: "perWeek", words: "posts a week", client: 3,
  rivalBest: 5, bar: 6 };

describe("the report's figures and words", () => {
  it("shows a share as a percentage, not a raw fraction", async () => {
    hoisted.lang.value = "en";
    hoisted.study.value = done([share, rate]);
    const t = plain(await html());
    expect(t).toContain("share of reels: 25% → 60%");
    expect(t).toContain("posts a week: 3 → 6");
  });
  it("speaks Arabic in the bars and the limits", async () => {
    hoisted.lang.value = "ar";
    hoisted.study.value = done([share, rate]);
    const t = plain(await html());
    for (const english of ["share of reels", "posts a week",
      "Only the newest posts", "No reach and no comment",
      "Sound is as heard"]) {
      expect(t).not.toContain(english);
    }
    expect(t).toMatch(/٪|%/);
  });
});

describe("a failed study, in Arabic", () => {
  beforeEach(() => { hoisted.lang.value = "ar"; });
  for (const [code, message] of [["no-handle",
    "the form names no Instagram page"],
  ["no-handle", "the form's Instagram handle is not a handle"],
  ["no-form", "the order has no form record yet"]] as const) {
    it(`does not show the English reason (${message})`, async () => {
      hoisted.study.value = { state: "failed", code, message, at: "t" };
      const h = await html();
      expect(h).toContain('data-testid="study-failed"');
      expect(h).not.toContain(message);
      expect(h).toMatch(/[\u0600-\u06FF]/);
    });
  }
});
