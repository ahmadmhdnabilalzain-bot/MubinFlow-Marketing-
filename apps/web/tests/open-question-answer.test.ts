import { describe, expect, it, vi } from "vitest";

// Owner rule 4za: a client's words are never cut. An answer longer
// than a profile line holds is refused, and nothing of it is kept.
const h = vi.hoisted(() => ({ said: [] as string[], saved: 0 }));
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
