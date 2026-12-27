import { describe, expect, it, vi } from "vitest";

// Owner rule 4za: a client's words are never cut. An answer longer
// than a profile line holds is refused, and nothing of it is kept.
const h = vi.hoisted(() => ({ said: [] as string[], saved: 0,
  asks: [] as { id: string; words: string; to: string;
    say?: { en: string; ar: string; at: string } }[],
  given: [] as string[] }));
vi.mock("@payroll/marketing/marketing", async (real) => ({
  ...await real<object>(), marketingAsks: async () => h.asks,
  marketingAskAnswer: async (_s: unknown, _c: string, id: string,
    text: string) => { h.given.push(`${id}: ${text}`); return true; } }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: { store: {} } }) }));
vi.mock("../src/server/data/common", () => ({
  seatFor: async () => ({ ok: true }) }));
vi.mock("../src/server/logo-view", () => ({ logoDo: vi.fn(),
  orderAskingFact: async () => null,
  orderAwaitingBrief: async () => null }));
vi.mock("../src/server/data/mine-questions", () => ({
  questionsOf: async () => ({ ok: true, value: { groups: [{ questions: [
    { field: "f1", ask: "What do you sell?", answer: "" }] }] } }) }));
vi.mock("../src/server/data/mine-answers", () => ({
  saveAnswersOf: async () => { h.saved += 1; return { ok: true }; } }));
vi.mock("../src/server/profile-view", () => ({
  profileStoreForSeat: async () => ({}) }));
vi.mock("../../../tools/lib/client-dossier.mjs", () => ({
  remember: async (_s: unknown, _c: string, facts: { say: string }[]) => {
    h.said.push(...facts.map((f) => f.say));
    return [];
  } }));

const answer = async (text: string) => {
  const { answerQuestion } = await import("../src/server/open-question");
  h.said.length = 0;
  h.saved = 0;
  const code = await answerQuestion({ client: "c1" } as never, "c1", "f1",
    text);
  return { code, saved: h.saved, filed: h.said[0] };
};

describe("an answer filed in the client's profile", () => {
  const LINE = "What do you sell?: ";
  it("keeps an answer whole, up to the line's ceiling", async () => {
    const text = "b".repeat(4000 - LINE.length);
    expect(await answer(text))
      .toEqual({ code: "ok", saved: 1, filed: LINE + text });
  });
  it("refuses a longer answer and keeps nothing of it", async () => {
    expect(await answer("b".repeat(4001 - LINE.length)))
      .toEqual({ code: "too-long", saved: 0, filed: undefined });
  });
});

describe("a request on the thread", () => {
  it("for a thing we do not make gets the plain sentence", async () => {
    expect(await answer("a flyer please"))
      .toEqual({ code: "not-offered", saved: 0, filed: undefined });
  });
  it("for more of our work is a new order", async () => {
    expect(await answer("a letterhead please"))
      .toEqual({ code: "new-order", saved: 0, filed: undefined });
  });
});

describe("a question our work has for the client", () => {
  const ask = async (text: string) => {
    const { answerQuestion, openQuestionFor } =
      await import("../src/server/open-question");
    h.asks = [{ id: "t1", words: "Gate failed.", to: "client" },
      { id: "a1", words: "Gate failed: art-director, cap $0.40.",
        to: "client", say: { en: "Which logo?", ar: "أي شعار؟",
          at: "2026-12-05T09:00:00Z" } }];
    h.given.length = 0;
    h.saved = 0;
    const q = await openQuestionFor({ client: "c1" } as never, "c1");
    const code = await answerQuestion({ client: "c1" } as never, "c1",
      "a1", text);
    h.asks = [];
    return { q, code, given: h.given.slice(), saved: h.saved };
  };
  it("shows the account manager's words and keeps the answer", async () => {
    expect(await ask("The blue one.")).toEqual({
      q: { job: "a1", ask: "Which logo?", askAr: "أي شعار؟",
        asked: true }, code: "ok",
      given: ["a1: The blue one."], saved: 0 });
  });
  it("keeps no card number and no cut answer", async () => {
    expect((await ask("4111 1111 1111 1111")).code).toBe("card");
    const long = await ask("b".repeat(1201));
    expect(long).toMatchObject({ code: "too-long", given: [] });
  });
});
