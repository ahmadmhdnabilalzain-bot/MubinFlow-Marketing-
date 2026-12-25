// Live run: starts the real stdio server as a child process and drives
// every tool with the MCP SDK client. Output is the transcript.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport }
  from "@modelcontextprotocol/sdk/client/stdio.js";
import { sidra } from "../../brand-kit/tests/brands";
import { marketingConnect, marketingListen } from "../src";

const t = new StdioClientTransport({ command: "pnpm",
  args: ["--filter", "@payroll/marketing-library-mcp", "serve"],
  cwd: process.cwd() });
const c = new Client({ name: "lab-driver", version: "0" });
await c.connect(t);

type R = { content: { text: string }[]; isError?: boolean };
async function call(name: string, args: Record<string, unknown>,
  trim = 1200): Promise<void> {
  const r = await c.callTool({ name, arguments: args }) as R;
  const text = r.content[0]!.text;
  console.log(`\n### ${name} ${JSON.stringify(args).slice(0, 300)}`);
  console.log(`isError: ${r.isError ?? false}  (${text.length} chars)`);
  console.log(text.length > trim ? text.slice(0, trim) + "\n…[cut]"
    : text);
}

const tools = (await c.listTools()).tools.map((x) => x.name);
console.log("tools:", tools.join(", "));
await call("marketing_library_status", {});
await call("marketing_browse", {});
await call("marketing_browse", { kind: "effect", limit: 4 });
await call("marketing_search", { brand: "Dubai dental clinic",
  mood: ["calm", "clean"], stack: ["html"], quality: "light",
  limit: 4 });
await call("marketing_search", { mood: ["dark", "bold"],
  quality: "rich", kinds: ["effect"], limit: 4 });
await call("marketing_search", { text: "dialogue loudness",
  kinds: ["sound"], limit: 3 });
await call("marketing_inspect", { id: "effect/beams" });
await call("marketing_export_effect", { id: "effect/beams",
  colours: ["#101820", "#2d6bff", "#ffee2d"], elementId: "hero-fx" },
600);
await call("marketing_export_effect", { id: "effect/mesh", format:
  "svelte", colours: ["#1F4D3A", "#B07A1E"] });
await call("marketing_read_entry", { id: "design/design-md-guide" }, 500);
await call("marketing_design_md", { identity: sidra }, 900);
await call("marketing_copy_prompt", { id: "effect/beams", colours:
  ["#101820", "#2d6bff", "#ffee2d"], elementId: "hero-fx" }, 700);
await call("marketing_setup_guide", { client: "claude-code",
  url: "https://agents.example.test/mcp", token: true }, 900);
await call("marketing_inspect", { id: "effect/beamz" });
await call("marketing_read_entry", { id: "effect/beams" });
await call("marketing_export_effect", { id: "effect/beams",
  colours: ["red", "#000000"] });
await c.close();

// The same server over HTTP, with and without a bearer token.
const base = "http://127.0.0.1:3917";
const open = await marketingListen({ baseUrl: base }, 3917);
const tok = "live-run-token-0123456789";
const locked = await marketingListen({ baseUrl: "http://127.0.0.1:3918",
  token: tok }, 3918);
console.log("\n## HTTP, open, " + base);
for (const p of ["/.well-known/mcp.json", "/.well-known/api-catalog",
  "/.well-known/oauth-protected-resource",
  "/.well-known/oauth-authorization-server", "/llms.txt", "/robots.txt",
  "/sitemap.xml", "/r/registry.json", "/r/effect-beams.json",
  "/open-source", "/mcp", "/mcp/cursor", "/nothing"]) {
  const r = await fetch(base + p);
  const t = await r.text();
  console.log(`\n### GET ${p} -> ${r.status} ${r.headers.get(
    "content-type")} (${t.length} chars)\n${t.slice(0, 500)}`
    + (t.length > 500 ? "\n…[cut]" : ""));
}
const h = await marketingConnect(`${base}/mcp`);
console.log("\n### MCP over HTTP: tools",
  (await h.listTools()).tools.map((x) => x.name).join(", "));
await h.close();
console.log("\n## HTTP, bearer token");
const no = await fetch("http://127.0.0.1:3918/mcp", { method: "POST",
  body: "{}", headers: { "content-type": "application/json",
    accept: "application/json, text/event-stream" } });
console.log(`POST /mcp without token -> ${no.status} `
  + no.headers.get("www-authenticate"));
const yes = await marketingConnect("http://127.0.0.1:3918/mcp", tok);
console.log("with token -> tools:",
  (await yes.listTools()).tools.length);
await yes.close();
open.close(); locked.close();
