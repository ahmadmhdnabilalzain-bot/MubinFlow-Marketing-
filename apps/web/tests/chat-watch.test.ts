// 5ca: the web app's interview runs the watch the practice harness
// runs; without it no interview starts.
import { describe, expect, it } from "vitest";
import { runnerChatPeople } from "../src/server/chat-people";
import { runChat, setChatPeople } from "../src/server/chat";

const agent = async () => ({ say: "Tell me about your business." });
const reviewer = async () => ({ enough: true, gaps: [] });

describe("the app's interview and the watch", () => {
  it("does not start without the watch", async () => {
    setChatPeople({ agent, reviewer });
    await expect(runChat({ kind: "start", client: "c-1", order: "o-1" }))
      .rejects.toThrow(/no watch/);
  });
  it("is given the watch by the runner's people", () => {
    expect(typeof runnerChatPeople("claude-sonnet-5-6").watch.read)
      .toBe("function");
  });
});
