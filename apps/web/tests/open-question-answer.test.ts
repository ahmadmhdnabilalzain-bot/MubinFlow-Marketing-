import { describe, expect, it, vi } from "vitest";

// Owner rule 4za: a client's words are never cut in silence. An answer
// longer than a profile line holds is filed shortened, and says so.
const h = vi.hoisted(() => ({ said: [] as string[] }));
vi.mock("../src/server/data/common", () => ({
  seatFor: async () => ({ ok: true }) }));
vi.mock("../src/server/logo-view", () => ({ logoDo: vi.fn(),
  orderAskingFact: async () => null }));
vi.mock("../src/server/data/mine-questions", () => ({
  questionsOf: async () => ({ ok: true, value: { groups: [{ questions: [
    { field: "f1", ask: "What do you sell?", answer: "" }] }] } }) }));
vi.mock("../src/server/data/mine-answers", () => ({
  saveAnswersOf: async () => ({ ok: true }) }));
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
  expect(await answerQuestion({ client: "c1" } as never, "c1", "f1", text))
    .toBe("ok");
  return h.said[0]!;
};

describe("an answer filed in the client's profile", () => {
  it("keeps a short answer whole", async () => {
    expect(await answer("Bread and cakes"))
      .toBe("What do you sell?: Bread and cakes");
  });
  it("says where a long answer was shortened", async () => {
    const said = await answer("bread ".repeat(900));
    expect(said).toHaveLength(4000);
    expect(said.endsWith(" [cut]")).toBe(true);
  });
});
