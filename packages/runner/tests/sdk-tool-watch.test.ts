// The SDK session tells the model when a tool of our own says nothing: the
// tool server it hands the model answers, and the session goes on.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from
  "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QUIET_SECONDS } from "../src/quiet";
import { sdkSession } from "../src/sdk-session";

type Server = { connect(t: unknown): Promise<void> };
let play: (server: Server) => AsyncGenerator<unknown>;
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
  query: (a: { options: { mcpServers: { agent: { instance: Server } } } }) =>
    play(a.options.mcpServers.agent.instance),
  tool: () => ({}), createSdkMcpServer: () => ({}),
}));

afterEach(() => vi.useRealTimers());

describe("a tool of our own behind the SDK session", () => {
  it("is told to the model and called once", async () => {
    let ran = 0, told = "";
    let asked!: () => void;
    const calling = new Promise<void>((ok) => { asked = ok; });
    play = async function* (server) {
      const [near, far] = InMemoryTransport.createLinkedPair();
      const client = new Client({ name: "t", version: "1" });
      await server.connect(far);
      await client.connect(near);
      const reply = await client.callTool({ name: "render", arguments: {} },
        undefined, { timeout: 2 * QUIET_SECONDS * 1000 });
      told = JSON.stringify(reply.content);
      yield { type: "assistant", message: { content: [
        { type: "text", text: "done" }] } };
    };
    vi.useFakeTimers();
    const going = sdkSession().run({ system: "s", first: "f",
      model: "claude-sonnet-5-6", native: [],
      tools: [{ name: "render", description: "d", inputSchema: {} }],
      limits: { maxTurns: 1, maxSeconds: 5 },
      signal: new AbortController().signal, emit: () => undefined,
      dispatch: () => { ran += 1; asked(); return new Promise(() => {}); },
    } as never);
    await calling;
    await vi.advanceTimersByTimeAsync(QUIET_SECONDS * 1000);
    await going;
    expect(told).toContain("no sign of life");
    expect(ran).toBe(1);
  });
});
