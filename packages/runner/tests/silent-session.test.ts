// A document session whose seat says nothing keeps the mark of silence; a
// crash is a failure and carries none.
import { describe, expect, it, vi } from "vitest";
import { sdkSession } from "../src/sdk-session";

let says: () => AsyncGenerator<unknown>;
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
  query: () => says(), tool: () => ({}), createSdkMcpServer: () => ({}),
}));

const run = () => sdkSession().run({ system: "s", first: "f",
  model: "claude-sonnet-5-6", tools: [], native: [],
  limits: { maxTurns: 1, maxSeconds: 5 },
  signal: new AbortController().signal, emit: () => undefined,
  dispatch: async () => ({ text: "", images: [] }) } as never);

describe("a document session", () => {
  it("marks a session that ends with nothing said", async () => {
    says = async function* () { /* nothing */ };
    expect(await run()).toMatchObject({ reason: "error", silent: true });
  });
  it("leaves a refusal unmarked", async () => {
    says = async function* () {
      yield { type: "assistant", message: { content: [
        { type: "text", text: "half" }] } };
      throw new Error("the answer was refused");
    };
    const end = await run();
    expect(end.reason).toBe("error");
    expect(end.silent).toBeUndefined();
  });
});
