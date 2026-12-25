import { describe, expect, it } from "vitest";
import { Follow, keyOf } from "../src/sdk-session";
import type { SessionEvent, SessionRequest } from "../src/types";

function rig() {
  const events: SessionEvent[] = [];
  const seen: string[] = [];
  const req = { emit: (e: SessionEvent) => events.push(e) } as
    unknown as SessionRequest;
  return { events, seen, f: new Follow(req, seen) };
}
const use = (id: string, name: string, input: unknown) => ({ type:
  "assistant", message: { content: [{ type: "tool_use", id, name,
    input }] } });
const result = (id: string, content = "x") => ({ type: "user",
  message: { content: [{ type: "tool_result", tool_use_id: id,
    content }] } });

describe("following the client's messages", () => {
  it("matches calls whatever the key order", () => {
    expect(keyOf("a", { x: 1, y: { b: 1, a: 2 } }))
      .toBe(keyOf("a", { y: { a: 2, b: 1 }, x: 1 }));
  });
  it("is silent for a call that reached the server", () => {
    const { f, seen, events } = rig();
    f.assistant(use("1", "mcp__agent__read", { path: "a/b" }));
    seen.push(keyOf("read", { path: "a/b" }));
    f.user(result("1"));
    expect(events.filter((e) => e.kind === "unreached")).toEqual([]);
  });
  it("reports a call the client refused before the server", () => {
    const { f, events } = rig();
    f.assistant(use("1", "mcp__agent__task_update", { status: 3 }));
    f.user(result("1", "bad input"));
    expect(events.find((e) => e.kind === "unreached")).toMatchObject({
      name: "task_update", input: { status: 3 } });
  });
  it("reports a web tool's answer and the model's words", () => {
    const { f, events } = rig();
    f.assistant({ type: "assistant", message: { content: [
      { type: "text", text: "looking" },
      { type: "tool_use", id: "9", name: "WebSearch",
        input: { query: "q" } }] } });
    f.user(result("9", "found"));
    expect(events.map((e) => e.kind)).toEqual(["message", "turn",
      "native"]);
  });
  it("keeps the cache reads and writes of the result", () => {
    const { f } = rig();
    f.result({ subtype: "success", num_turns: 3, total_cost_usd: 0.1,
      usage: { input_tokens: 4, output_tokens: 9,
        cache_read_input_tokens: 700, cache_creation_input_tokens: 300 } });
    expect(f.end.usage.cachedTokens).toBe(700);
    expect(f.end.cacheWriteTokens).toBe(300);
  });
  it("maps the result to a reason", () => {
    const { f } = rig();
    f.result({ subtype: "error_during_execution", num_turns: 5,
      total_cost_usd: 0.5, usage: { input_tokens: 1 } });
    expect(f.end).toMatchObject({ reason: "error", turns: 5,
      costMicros: 500_000 });
  });
});
