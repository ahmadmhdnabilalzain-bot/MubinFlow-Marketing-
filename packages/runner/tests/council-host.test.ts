import { describe, expect, it } from "vitest";
import path from "node:path";
import { host, lastMessage, pages, split } from "../src/council-member";
import { toolNamesFor } from "../src/subsets";

const root = path.resolve(__dirname, "../../..");

describe("the packet a council member reads", () => {
  it("is cut in pages no longer than a tool answer can carry", () => {
    const p = pages("x".repeat(45_000));
    expect(p.map((x) => x.length)).toEqual([20_000, 20_000, 5_000]);
    expect(pages("")).toEqual([""]);
  });
  it("gives one page a call, by cursor, and says which is last", async () => {
    const h = host("a".repeat(25_000));
    const first = await h.call("artifact_read", {});
    const second = await h.call("artifact_read", { cursor: 1 });
    const out = (r: unknown) => (r as { output: Record<string, unknown> })
      .output;
    expect(out(first)["cursor"]).toBe(1);
    expect(String(out(first)["next"])).toMatch(/cursor 1/);
    expect(out(second)["cursor"]).toBeUndefined();
    expect(out(second)["next"]).toBe("that was the last page");
  });
  it("refuses any page that is not there and any other tool", async () => {
    const h = host("short");
    expect((await h.call("artifact_read", { cursor: 5 })).ok).toBe(false);
    expect((await h.call("media_make", {})).ok).toBe(false);
    expect((await h.call("task_update", {})).ok).toBe(true);
  });
});

describe("the tools a council member is shown", () => {
  it("are what it really calls: the packet and the start and end", () => {
    const t = { step: "loop-council", artifact: "consult" as never };
    expect(toolNamesFor(root, "creative-director", t).sort())
      .toEqual(["artifact_read", "task_update"]);
  });
});

describe("the answer of a council member", () => {
  const say = (text: string) => ({ kind: "message" as const, at: "t",
    role: "assistant" as const, text });
  it("is the last message that holds the JSON object", () => {
    const events = [say("start"), say('{"backs":["D1"],"comment":"x"}'),
      say("Files opened: none.")];
    expect(lastMessage(events)).toBe('{"backs":["D1"],"comment":"x"}');
  });
  it("is the last message when none holds an object", () => {
    expect(lastMessage([say("a"), say("b")])).toBe("b");
    expect(lastMessage([])).toBe("");
  });
});

describe("the council's question is split from its packet", () => {
  it.each(["Round 2. Draft exactly 2", "Refill round. Draft exactly 1",
    "Refill review. These drafts", "Round 3, cross-review."])(
    "at %s", (q) => {
      const got = split(`[DATA x]\ny\n[END DATA]\n\n${q} then more`);
      expect(got.todo.startsWith(q)).toBe(true);
      expect(got.data).toContain("[END DATA]");
    });
  it("leaves a prompt with no question whole, as the task", () => {
    expect(split("[DATA five]")).toEqual({ data: "", todo: "[DATA five]" });
  });
});
