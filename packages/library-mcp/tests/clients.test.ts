import { describe, expect, it } from "vitest";
import { MARKETING_CLIENTS, marketingAllSetups, marketingClientSetup }
  from "../src";

const URL_ = "https://agents.example.test/mcp";

describe("client setup guides", () => {
  it("covers the eight clients, each with its own text", () => {
    expect(MARKETING_CLIENTS).toHaveLength(8);
    const all = marketingAllSetups({ url: URL_ });
    expect(new Set(all.map((g) => g.snippet.text)).size).toBe(8);
    for (const g of all) {
      expect(g.snippet.text).toContain(URL_);
      expect(g.steps.length).toBeGreaterThanOrEqual(3);
      expect(g.examples).toHaveLength(3);
    }
  });
  it("writes the setting each client really reads", () => {
    const at = (c: Parameters<typeof marketingClientSetup>[0]) =>
      marketingClientSetup(c, { url: URL_ }).snippet.text;
    expect(at("claude-code")).toBe(
      `claude mcp add --transport http marketing-library ${URL_}`);
    expect(JSON.parse(at("cursor")).mcpServers["marketing-library"].url)
      .toBe(URL_);
    expect(JSON.parse(at("vs-code")).servers["marketing-library"])
      .toEqual({ type: "http", url: URL_ });
    expect(JSON.parse(at("windsurf")).mcpServers["marketing-library"]
      .serverUrl).toBe(URL_);
    expect(JSON.parse(at("gemini-cli")).mcpServers["marketing-library"]
      .httpUrl).toBe(URL_);
    expect(at("codex")).toContain('[mcp_servers.marketing-library]');
  });
  it("adds the bearer token form for a machine with no browser", () => {
    const g = marketingClientSetup("claude-code", { url: URL_,
      token: true });
    expect(g.snippet.text).toContain("--header");
    expect(g.withToken?.text).toContain("Authorization: Bearer");
    expect(marketingClientSetup("cursor", { url: URL_, token: true })
      .snippet.text).toContain("MARKETING_MCP_TOKEN");
  });
  it("offers stdio for local clients and refuses it for chat apps", () => {
    const g = marketingClientSetup("cursor", { stdio: true });
    expect(g.transport).toBe("stdio");
    expect(JSON.parse(g.snippet.text).mcpServers["marketing-library"]
      .command).toBe("pnpm");
    expect(g.withToken).toBeUndefined();
    expect(() => marketingClientSetup("chatgpt", { stdio: true }))
      .toThrow(/cannot start a local program/);
    expect(marketingAllSetups({ stdio: true })).toHaveLength(8);
  });
  it("says how to check, what can be done and what to do on failure",
    () => {
      for (const g of marketingAllSetups({ url: URL_ })) {
        expect(g.verify.length, g.client).toBeGreaterThan(30);
        expect(g.canDo.join()).toContain("marketing_export_effect");
        expect(g.troubleshooting.join()).toContain("restart the client");
        expect(g.tokenHelp).toContain("MARKETING_MCP_TOKEN");
      }
      const stdio = marketingClientSetup("codex", { stdio: true });
      expect(stdio.troubleshooting.join()).toContain("pnpm install");
    });
  it("hands the token over as each client expects", () => {
    const at = (c: Parameters<typeof marketingClientSetup>[0]) =>
      marketingClientSetup(c, { url: URL_, token: true }).snippet.text;
    expect(at("cursor")).toContain("Bearer ${env:MARKETING_MCP_TOKEN}");
    expect(at("gemini-cli")).toContain("Bearer $MARKETING_MCP_TOKEN");
    expect(at("codex")).toContain("bearer_token_env_var");
  });
  it("tells chat apps the address must be reachable", () => {
    const g = marketingClientSetup("claude");
    expect(g.steps[0]).toMatch(/internet at an https address/);
  });
});
