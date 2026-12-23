// What a client sees after acting, and while waiting.
import { describe, expect, it, vi } from "vitest";
import { html } from "./audit-kit";

const study = vi.hoisted(() => ({ value: undefined as unknown }));
vi.mock("next-intl/server", () => ({
  getLocale: async () => "en",
  getTranslations: async (ns: string) => {
    const t = (k: string) => `${ns}.${k}`;
    return Object.assign(t, { has: () => true, raw: () => ({}) });
  } }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c1", session: "s",
    signer: { userId: "u", name: "N", role: "client-owner" } }) }));
vi.mock("../src/server/social-view", () => ({
  monthOf: async () => ({ ok: true, value: { pieces: [{ id: "p1",
    platform: "instagram", kind: "post", day: "2026-12-28",
    time: "12:00", shownAt: "x", status: "waiting", files: ["a.png"],
    caption: { en: "Bread" } }] } }) }));
vi.mock("../src/app/client/month/[order]/actions", () => ({
  approveMonthPiece: async () => {}, approveScript: async () => {},
  commentMonthPiece: async () => {}, editScript: async () => {},
  pickDirection: async () => {} }));
vi.mock("../src/server/data/social-form-write", () => ({
  ordersOf: async () => ["o1"],
  studyOf: async () => ({ ok: true, value: study.value }) }));
vi.mock("../src/components/client/auto-refresh", () => ({
  AutoRefresh: () => <i data-testid="auto-refresh" /> }));
vi.mock("next/navigation", () => ({ redirect: () => { throw 1; } }));

import Month from "../src/app/client/month/[order]/page";
import Study from "../src/app/client/study/page";

const month = async (q: Record<string, string>) => html(await Month({
  params: Promise.resolve({ order: "o1" }),
  searchParams: Promise.resolve(q) }));

describe("the month page tells the client what came of an act", () => {
  it("says a refusal inside the post it was about", async () => {
    const h = await month({ e: "too-long", piece: "p1" });
    const post = h.slice(h.indexOf('id="piece-p1"'));
    expect(post).toContain("refusal.too-long");
  });
  it("says an approval was kept", async () => {
    expect(await month({ r: "ok", piece: "p1" })).toContain("me.kept");
  });
  it("says a refusal about no post at the top", async () => {
    expect(await month({ e: "not-waiting" }))
      .toContain("refusal.not-waiting");
  });
  it("says nothing when nothing was done", async () => {
    const h = await month({});
    expect(h).not.toContain("me.kept");
    expect(h).not.toContain('role="alert"');
  });
});

describe("the page study", () => {
  const page = async () => html(await Study({
    searchParams: Promise.resolve({}) }));
  it("reads itself again while the report is being written", async () => {
    study.value = undefined;
    expect(await page()).toContain('data-testid="auto-refresh"');
  });
  it("stops once it is done", async () => {
    study.value = { state: "failed", code: "no-form", message: "m" };
    expect(await page()).not.toContain('data-testid="auto-refresh"');
  });
});
