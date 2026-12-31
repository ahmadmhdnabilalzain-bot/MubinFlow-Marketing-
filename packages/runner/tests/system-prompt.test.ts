// The system prompt is the agent's own file and nothing else; a file
// made before the protocol was part of it is refused.
import { describe, expect, it } from "vitest";
import { readAgentFile } from "../src/definition";
import { buildSystemPrompt } from "../src/prompt";
import { ROOT } from "./kit";

describe("the system prompt", () => {
  const a = readAgentFile(ROOT, "copywriter");
  it("is the agent's file: role, protocol, rules and bans", () => {
    const s = buildSystemPrompt(a);
    for (const h of ["## Your role", "## Core protocol",
      "### Never, for your role"]) expect(s).toContain(h);
    expect(s).toBe(`${a.body.trimEnd()}\n`);
  });
  it("refuses an agent file made before the protocol was in it", () => {
    expect(() => buildSystemPrompt({ ...a, body: "## Your role\n- x" }))
      .toThrow(/run npm run gen/);
  });
});
