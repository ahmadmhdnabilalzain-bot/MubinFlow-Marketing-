// Who may answer an ads preview (LEDGER 4un): the account's owner only.
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ role: "client-owner", acts: [] as unknown[],
  heard: [] as unknown[] }));
// words are also read for a refusal of a picture, which needs a host
vi.mock("../src/server/heard", () => ({ heard: async (...a: unknown[]) => {
  h.heard.push(a); } }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Error(to); } }));
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "c1", signer: { name: "N", role: h.role } }) }));
vi.mock("../src/app/ads-preview/[order]/[plan]/door", () => ({
  adsDoor: async () => ({ act: async (...a: unknown[]) => {
    h.acts.push(a); return { ok: true }; },
  cause: async (...a: unknown[]) => {
    h.acts.push(a); return { ok: true }; } }) }));

const tap = async (name: "approveAd" | "changeAd" | "approveBudget") => {
  const acts = await import("../src/app/ads-preview/[order]/[plan]/actions");
  const f = new FormData();
  for (const [k, v] of [["order", "o1"], ["plan", "p1"], ["creative", "c"],
    ["note", "warmer"], ["total", "900"]]) f.set(k!, v!);
  return acts[name](f).then(() => "", (e: Error) => e.message);
};
const ALL = ["approveAd", "changeAd", "approveBudget"] as const;

beforeEach(() => { h.acts.length = 0; h.heard.length = 0; });
describe("an ads preview answer", () => {
  it("is refused to a member, and nothing is written", async () => {
    h.role = "client-member";
    for (const n of ALL) expect(await tap(n), n).toContain("?e=role");
    expect(h.acts).toEqual([]);
  });
  it("is written for the owner", async () => {
    h.role = "client-owner";
    for (const n of ALL) expect(await tap(n), n).toContain("?r=");
    expect(h.acts).toHaveLength(3);
    expect(h.heard).toEqual([["c1", "ad-change", "warmer"]]);
  });
});

describe("the client's own words about a cause", () => {
  const cause = async (words: string) => {
    const { tellCause } = await import(
      "../src/app/ads-preview/[order]/[plan]/actions");
    const f = new FormData();
    for (const [k, v] of [["order", "o1"], ["plan", "p1"],
      ["about", "all"], ["words", words]]) f.set(k!, v!);
    return tellCause(f).then(() => "", (e: Error) => e.message);
  };
  it("are filed, and never with a card number in them", async () => {
    h.role = "client-owner";
    expect(await cause("a rumour about our bread")).toContain("?r=cause");
    expect(h.acts).toHaveLength(1);
    expect(h.heard).toEqual([["c1", "ad-cause",
      "a rumour about our bread"]]);
    expect(await cause("my card is 4242 4242 4242 4242"))
      .toContain("?e=card");
    expect(h.acts).toHaveLength(1);
  });
});
