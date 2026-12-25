// The thread's open question has no talking agent: the judge (a
// scripted one here) reads the answer before anything keeps it.
import { afterAll, describe, expect, it, vi } from "vitest";
import { setScopeJudge } from "../src/server/scope-guard";

const h = vi.hoisted(() => ({ kept: [] as string[] }));
vi.mock("../src/server/data/common", () => ({
  seatFor: async () => ({ ok: true }) }));
vi.mock("../src/server/logo-view", () => ({
  orderAwaitingBrief: async () => null,
  orderAskingFact: async () => "order-1",
  logoDo: async (_s: unknown, _c: string, _j: string,
    a: { text: string }) => { h.kept.push(a.text); return "ok"; } }));
vi.mock("../src/server/profile-view", () => ({
  profileStoreForSeat: async () => ({}) }));
vi.mock("../../../tools/lib/client-dossier.mjs", () => ({
  remember: async (_s: unknown, _c: string, lines: { say: string }[]) => {
    h.kept.push(...lines.map((l) => l.say));
  } }));

const FACT = "We open at nine";
const PHOTO = "Can you send a photographer?";
setScopeJudge(async ({ words }) => words === PHOTO
  ? { outside: true, rest: "" } : words === `${FACT}. ${PHOTO}`
    ? { outside: true, rest: FACT } : { outside: false, rest: words });
afterAll(() => setScopeJudge(null));

const say = async (text: string) =>
  (await import("../src/server/open-question"))
    .answerQuestion({} as never, "c1", "order-1", text);

describe("an open question answered with something we do not do", () => {
  it("says so and keeps nothing", async () => {
    expect(await say(PHOTO)).toBe("not-offered");
    expect(h.kept).toEqual([]);
  });
  it("keeps the real answer and still says so", async () => {
    expect(await say(`${FACT}. ${PHOTO}`)).toBe("not-offered");
    expect(h.kept.join(" ")).toContain(FACT);
    expect(h.kept.join(" ")).not.toContain("photographer");
  });
});
