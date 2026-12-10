// The schema, system instruction and answer reading, with stand-ins.
import { describe, expect, it } from "vitest";
import {
  askBody, check, depth, parseAnswer, readAs, responseFormat,
  type Schema,
} from "../src";

const S: Schema = { type: "object", required: ["verdict", "score"],
  additionalProperties: false, properties: {
    verdict: { type: "string", enum: ["pass", "fail"] },
    score: { type: "number", minimum: 0, maximum: 1 },
    notes: { type: "array", maxItems: 2, items: { type: "string" } },
    at: { type: ["string", "null"], maxLength: 5 } } };

describe("the request body", () => {
  const o = { model: "m", parts: [{ type: "video", uri: "u" }],
    prompt: "p", schema: S, system: "be strict", thinking: "low",
    maxOut: 100 };
  it("sends response_format, system_instruction and the limits", () => {
    const b = JSON.parse(askBody(o));
    expect(b.response_format).toEqual(responseFormat(S));
    expect(b.response_format.mime_type).toBe("application/json");
    expect(b.system_instruction).toBe("be strict");
    expect(b.input).toEqual([{ type: "video", uri: "u" },
      { type: "text", text: "p" }]);
    expect(b.generation_config).toEqual({ thinking_level: "low",
      max_output_tokens: 100 });
    expect(b.store).toBe(false);
  });
  it("leaves out what was not asked for", () => {
    const { schema: _s, system: _y, ...bare } = o;
    const b = JSON.parse(askBody({ ...bare, noStore: false }));
    expect(b).not.toHaveProperty("response_format");
    expect(b).not.toHaveProperty("system_instruction");
    expect(b).not.toHaveProperty("store");
  });
  it("measures how deep a schema nests", () => {
    expect(depth({ type: "string" })).toBe(1);
    expect(depth(S)).toBe(3);
  });
});

describe("reading an answer as data", () => {
  it("takes plain JSON and a fenced block", () => {
    const j = '{"verdict":"pass","score":0.5}';
    expect(readAs(j, S)).toEqual({ ok: true,
      value: { verdict: "pass", score: 0.5 } });
    expect(readAs("```json\n" + j + "\n```", S).ok).toBe(true);
  });
  it("says when it is not JSON", () => {
    expect(parseAnswer("Looks fine to me")).toEqual({ ok: false,
      why: "the answer is not JSON" });
  });
  it("names each way an answer differs from the schema", () => {
    const bad = { verdict: "maybe", score: 2, extra: 1,
      notes: ["a", "b", "c"], at: "toolong" };
    const why = check(bad, S).join("|");
    expect(why).toContain("$.verdict is not one of");
    expect(why).toContain("$.score is high");
    expect(why).toContain("$.extra is not allowed");
    expect(why).toContain("$.notes has too many items");
    expect(why).toContain("$.at is too long");
    expect(check({ verdict: "pass" }, S)).toEqual(["$.score is missing"]);
    expect(check({ verdict: "pass", score: "1" }, S))
      .toEqual(["$.score is string, not number"]);
    expect(check({ verdict: "pass", score: 1, at: null }, S)).toEqual([]);
  });
  it("counts an integer as a number but not the reverse", () => {
    expect(check(3, { type: "number" })).toEqual([]);
    expect(check(3.5, { type: "integer" })).toHaveLength(1);
  });
});
