// Live run: starts the real stdio server as a child process and drives
// every tool with the MCP SDK client. Output is the transcript.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport }
  from "@modelcontextprotocol/sdk/client/stdio.js";
import { sidra } from "../../brand-kit/tests/brands";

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
await call("marketing_inspect", { id: "effect/orb" });
await call("marketing_export_effect", { id: "effect/beams",
  colours: ["#101820", "#2d6bff", "#ffee2d"], elementId: "hero-fx" },
600);
await call("marketing_export_effect", { id: "effect/mesh", format:
  "svelte", colours: ["#1F4D3A", "#B07A1E"] });
await call("marketing_read_entry", { id: "design/design-md-guide" }, 500);
await call("marketing_design_md", { identity: sidra }, 900);
await call("marketing_inspect", { id: "effect/orbb" });
await call("marketing_read_entry", { id: "effect/orb" });
await call("marketing_export_effect", { id: "effect/orb",
  colours: ["red", "#000000"] });
await c.close();
