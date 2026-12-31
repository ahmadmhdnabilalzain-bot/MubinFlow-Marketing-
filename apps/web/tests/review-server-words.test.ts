// Review finding: past the one high guard the person is told and
// nothing is recorded, on the server too and not only in the browser.
import { describe, expect, it, vi } from "vitest";

const got: unknown[] = [];
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { throw new Error(`redirect ${to}`); } }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c1" }) }));
vi.mock("../src/server/profile-view", () => ({
  changeProfileFor: async (_s: unknown, _c: string, act: unknown) => {
    got.push(act);
  } }));
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  recordOf: async () => ({ direction: {} }),
  fileAct: async (_c: string, _o: string, act: unknown) => {
    got.push(act);
  } }) }));
vi.mock("../src/server/data/common", async (orig) => ({
  ...(await orig<object>()), seatFor: async () => ({ ok: true,
    value: { ports: { store: {} } } }) }));
vi.mock("../src/server/talk-shut", () => ({
  jobTalkShut: async () => false, orderWaits: async () => false }));
vi.mock("../src/server/heard", () => ({
  heard: async (_c: string, _w: string, words: string) => {
    got.push(words);
  } }));

const { chooseDirection } = await import("../src/server/social-view");
const { addLine, changeLine } = await import(
  "../src/app/client/profile/actions");
const over = "a".repeat(100_001);
const form = (v: Record<string, string>) => {
  const f = new FormData();
  for (const [k, x] of Object.entries(v)) f.set(k, x);
  return f;
};
const told = "redirect /client/profile?e=too-long";

describe("words past the guard", () => {
  it("profile change: told, nothing recorded", async () => {
    await expect(changeLine(form({ id: "f1", say: over })))
      .rejects.toThrow(told);
    expect(got).toEqual([]);
  });
  it("profile add: told, nothing recorded", async () => {
    await expect(addLine(form({ area: "business", say: over })))
      .rejects.toThrow(told);
    expect(got).toEqual([]);
  });
  it("own campaign idea: refused, nothing recorded", async () => {
    const r = await chooseDirection({} as never, "c1", "o1", over);
    expect(r).toMatchObject({ ok: false, code: "too-long" });
    expect(got).toEqual([]);
  });
});
