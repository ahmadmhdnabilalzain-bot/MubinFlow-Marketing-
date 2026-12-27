// The app's door for a document's fact sheet names each call as what it
// is: work by its work, a question by its channel.
import { describe, expect, it, vi } from "vitest";

const sent: Record<string, unknown>[] = [];
vi.mock("../../../tools/lib/claude-ask.mjs", () => ({
  claudeAsk: async (a: Record<string, unknown>) => {
    sent.push(a);
    return { text: "ok" };
  } }));
const { runnerSheetAsk } = await import("../src/server/chat-people");

const q = { role: "account-manager", system: "s", task: "t" };

describe("the sheet door", () => {
  it("sends a question on its channel and no work", async () => {
    sent.length = 0;
    await runnerSheetAsk(q);
    expect(sent[0]).toMatchObject({ channel: "document-sheet" });
    expect(sent[0]).not.toHaveProperty("work");
  });
  it("sends the writer's call as its work and no channel", async () => {
    sent.length = 0;
    await runnerSheetAsk({ ...q, work: "client-brief" });
    expect(sent[0]).toMatchObject({ work: "client-brief" });
    expect(sent[0]).not.toHaveProperty("channel");
  });
});
