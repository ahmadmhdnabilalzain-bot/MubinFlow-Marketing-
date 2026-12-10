// The thinking level, the output ceiling and the reported usage.
import { describe, expect, it } from "vitest";
import { gemini, usageOf } from "../src/gemini";
import { raw, scripted } from "./kit";

const FILM = { kind: "youtube" as const, url: "https://youtu.be/x" };
const noSleep = async () => undefined;
const answer = (usage?: object) => raw(200, JSON.stringify({
  steps: [{ content: [{ text: "ok" }] }], ...(usage ? { usage } : {}) }));

describe("what the viewer asks the provider", () => {
  it("sends a thinking level and an output ceiling", async () => {
    const s = scripted(answer());
    const g = gemini(s, async () => "k", noSleep);
    await g.say(FILM, "m", "p");
    const b = JSON.parse(s.seen[0]!.body as string);
    expect(b.generation_config).toEqual({ thinking_level: "medium",
      max_output_tokens: 8192 });
  });
  it("takes the host's own level and ceiling", async () => {
    const s = scripted(answer());
    const g = gemini(s, async () => "k", noSleep);
    await g.say(FILM, "m", "p", undefined,
      { thinking: "low", maxOut: 4000 });
    const b = JSON.parse(s.seen[0]!.body as string);
    expect(b.generation_config).toEqual({ thinking_level: "low",
      max_output_tokens: 4000 });
  });
  it("reads usage, thinking tokens counted as output", async () => {
    const u = { total_input_tokens: 1000, total_output_tokens: 200,
      total_thought_tokens: 300 };
    expect(usageOf({ usage: u })).toEqual({ inTok: 1000, outTok: 500 });
    expect(usageOf({})).toBeNull();
    const s = scripted(answer(u));
    const g = gemini(s, async () => "k", noSleep);
    expect(await g.say(FILM, "m", "p")).toEqual({ ok: true, text: "ok",
      usage: { inTok: 1000, outTok: 500 } });
  });
});
