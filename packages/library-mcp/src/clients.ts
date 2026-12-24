// Setup guides for the eight agent clients that can use the server:
// where the setting lives, the exact text to put there, and the steps.
// Local clients start the server themselves (stdio) or call the HTTP
// address; browser chat apps need an https address that is reachable.
export const MARKETING_CLIENTS = ["chatgpt", "claude", "claude-code",
  "codex", "cursor", "gemini-cli", "vs-code", "windsurf"] as const;
export type MarketingClient = (typeof MARKETING_CLIENTS)[number];

export type MarketingSetupOptions = {
  /** Address of the HTTP endpoint, ending in /mcp. */
  url?: string | undefined;
  /** True when the HTTP endpoint asks for a bearer token. */
  token?: boolean | undefined;
  /** Start the server from a checkout instead of calling the address. */
  stdio?: boolean | undefined;
};

export type MarketingSetup = {
  client: MarketingClient;
  title: string;
  transport: "http" | "stdio";
  /** Where the setting lives, in the client's own words. */
  where: string;
  snippet: { language: "json" | "toml" | "shell" | "text"; text: string };
  steps: string[];
  /** The same entry with a bearer token, for a machine with no
   * browser; absent for stdio, which needs none. */
  withToken?: { language: "json" | "toml" | "shell" | "text";
    text: string };
  /** Plain-words requests that make the server's tools do work. */
  examples: string[];
  /** What the agent can do once connected, one line each. */
  canDo: string[];
  /** How to see that the client loaded the server and its tools. */
  verify: string;
  /** Where a bearer token comes from and how to hand it over. */
  tokenHelp: string;
  /** What to try when it does not work. */
  troubleshooting: string[];
};

export const MARKETING_SERVER_NAME = "marketing-library";
export const MARKETING_LOCAL_URL = "http://127.0.0.1:3917/mcp";
const RUN = ["pnpm", "--filter", "@payroll/marketing-library-mcp", "serve"];
const BEARER = "Authorization: Bearer <your token>";

const pretty = (o: unknown) => JSON.stringify(o, null, 2);
const N = MARKETING_SERVER_NAME;

type Shape = { key: string; field: string; kind?: string;
  env: string };
const JSON_CLIENTS: Partial<Record<MarketingClient, Shape>> = {
  cursor: { key: "mcpServers", field: "url", env: "${env:TOKEN}" },
  "vs-code": { key: "servers", field: "url", kind: "http",
    env: "${env:TOKEN}" },
  windsurf: { key: "mcpServers", field: "serverUrl",
    env: "${env:TOKEN}" },
  "gemini-cli": { key: "mcpServers", field: "httpUrl", env: "$TOKEN" } };
const TOKEN_VAR = "MARKETING_MCP_TOKEN";

function jsonHttp(s: Shape, url: string, token: boolean): string {
  const entry: Record<string, unknown> = { ...(s.kind ? { type: s.kind }
    : {}), [s.field]: url, ...(token ? { headers: {
    Authorization: `Bearer ${s.env.replace("TOKEN", TOKEN_VAR)}` } }
    : {}) };
  return pretty({ [s.key]: { [N]: entry } });
}

function jsonStdio(s: Shape): string {
  return pretty({ [s.key]: { [N]: { ...(s.kind ? { type: "stdio" } : {}),
    command: RUN[0], args: RUN.slice(1) } } });
}

const WHERE: Record<MarketingClient, string> = {
  chatgpt: "Settings, Connectors, developer mode, add a custom server",
  claude: "Settings, Connectors, add a custom connector",
  "claude-code": "the claude mcp command (project or user scope)",
  codex: "~/.codex/config.toml",
  cursor: "~/.cursor/mcp.json, or .cursor/mcp.json in a project",
  "gemini-cli": "~/.gemini/settings.json",
  "vs-code": ".vscode/mcp.json in the project",
  windsurf: "~/.codeium/windsurf/mcp_config.json" };

const TITLE: Record<MarketingClient, string> = { chatgpt: "ChatGPT",
  claude: "Claude (chat apps)", "claude-code": "Claude Code",
  codex: "Codex", cursor: "Cursor", "gemini-cli": "Gemini CLI",
  "vs-code": "VS Code and Copilot", windsurf: "Windsurf" };

/** Chat apps reach a server from outside: they need an https address. */
const BROWSER: MarketingClient[] = ["chatgpt", "claude"];

type Chosen = { url: string; token: boolean; stdio: boolean };

function snippetFor(c: MarketingClient, url: string, o: Chosen):
  MarketingSetup["snippet"] {
  const shape = JSON_CLIENTS[c];
  if (shape) return { language: "json", text: o.stdio ? jsonStdio(shape)
    : jsonHttp(shape, url, o.token) };
  if (c === "claude-code") return { language: "shell", text: o.stdio
    ? `claude mcp add ${N} -- ${RUN.join(" ")}`
    : `claude mcp add --transport http ${N} ${url}`
      + (o.token ? ` --header "${BEARER}"` : "") };
  if (c === "codex") return { language: "toml", text: o.stdio
    ? `[mcp_servers.${N}]\ncommand = "${RUN[0]}"\nargs = ${pretty(
      RUN.slice(1)).replace(/\s+/g, " ")}\n`
    : `[mcp_servers.${N}]\nurl = "${url}"\n` + (o.token
      ? 'bearer_token_env_var = "MARKETING_MCP_TOKEN"\n' : "") };
  const what = c === "chatgpt" ? "custom MCP server" : "custom connector";
  return { language: "text", text: `${TITLE[c]} ${what}\nName: ${N}\n`
    + `Server URL: ${url}\n`
    + (o.token ? "Authentication: bearer token (paste your token)\n"
      : "Authentication: none\n") };
}

function stepsFor(c: MarketingClient, o: Chosen): string[] {
  const check = `Ask the agent to call marketing_library_status; it `
    + "returns the counts and the export formats offered now.";
  if (BROWSER.includes(c)) return [
    `The server must be reachable from the internet at an https address; ${
      o.url} is the local one and is not.`,
    `Open ${WHERE[c]}.`, `Give it the name ${N} and the server URL.`,
    o.token ? "Choose bearer token and paste the token."
      : "Choose no authentication.", check];
  if (o.stdio) return ["Check out the repository and run pnpm install "
    + "once.", `Add the entry to ${WHERE[c]}; the client starts the `
    + "server itself.", check];
  return [`Start the server: pnpm --filter @payroll/marketing-library-mcp `
    + "serve:http" + (o.token ? " with MARKETING_MCP_TOKEN set" : ""),
  `Add the entry to ${WHERE[c]}.`, "Restart the client so it re-reads "
    + "the setting.", check];
}

const VERIFY: Record<MarketingClient, string> = {
  chatgpt: "The connector shows its tools after saving; ask for "
    + "marketing_library_status and read the counts.",
  claude: "The connector lists nine tools after saving; ask for "
    + "marketing_library_status and read the counts.",
  "claude-code": "Run claude mcp list: marketing-library shows as "
    + "connected. Inside Claude Code, /mcp lists its nine tools.",
  codex: "Run codex mcp list: marketing-library is in the list. In "
    + "the session, ask for marketing_library_status.",
  cursor: "Open Settings, then MCP: marketing-library shows a green "
    + "dot and nine tools.",
  "gemini-cli": "Inside Gemini CLI, /mcp lists marketing-library and "
    + "its nine tools.",
  "vs-code": "Run MCP: List Servers from the Command Palette: "
    + "marketing-library is running; the chat tools menu lists nine.",
  windsurf: "Open the MCP panel in Cascade: marketing-library is on "
    + "and lists nine tools." };

const CAN_DO = ["Find a live effect by mood, stack and weight "
  + "(marketing_search, marketing_browse).", "Read an effect's "
  + "controls with their ranges (marketing_inspect).", "Export it in "
  + "brand colours as html, plus react or svelte when offered "
  + "(marketing_export_effect).", "Read web technique notes, sound "
  + "notes and design guides (marketing_read_entry).", "Write a "
  + "DESIGN.md from a signed brand identity (marketing_design_md).",
"Hand a setup to another AI tool as a ready prompt "
  + "(marketing_copy_prompt)."];

const TOKEN_HELP = `The owner of the server sets ${TOKEN_VAR} (16 or `
  + "more characters) when starting it and gives the same value to "
  + `each person; there is no sign-up page. Set ${TOKEN_VAR} in the `
  + "shell that starts the client. An open server needs none.";

const trouble = (o: Chosen): string[] => [
  ...(o.stdio ? ["The client could not start the server: run pnpm "
    + "install in the checkout, then start the client from any folder."]
    : ["Connection refused: the server is not running, or listens on "
      + "another port (MARKETING_MCP_PORT, 3917 by default). Open "
      + "/.well-known/mcp.json in a browser to prove it is up.",
    "401, or \"a bearer token is needed\": the server is locked; use "
      + "the bearer form above. If the client does not expand "
      + "environment variables in headers, paste the token in place."]),
  "Tools do not appear: restart the client so it re-reads the "
    + "setting, then check the name marketing-library is spelt once.",
  "format_unavailable on export: react or svelte is not offered yet; "
    + "marketing_library_status lists exportFormats."];

const EXAMPLES = ["What calm hero backgrounds does the library have? "
  + "Show me three before you pick one.", "Export the beams effect as "
  + "React in our brand colours #101820, #2d6bff and #ffee2d.",
"Write a DESIGN.md for our brand identity and keep it in the repo."];

/** The guide for one client; http by default, stdio when asked. */
export function marketingClientSetup(c: MarketingClient,
  opts: MarketingSetupOptions = {}): MarketingSetup {
  const o = { url: opts.url ?? MARKETING_LOCAL_URL,
    token: opts.token ?? false, stdio: opts.stdio ?? false };
  if (o.stdio && BROWSER.includes(c)) throw new Error(
    `${c} cannot start a local program: use the http address`);
  return { client: c, title: TITLE[c], where: WHERE[c],
    transport: o.stdio ? "stdio" : "http",
    snippet: snippetFor(c, o.url, o), steps: stepsFor(c, o),
    ...(o.stdio ? {} : { withToken: snippetFor(c, o.url,
      { ...o, token: true }) }),
    examples: EXAMPLES.map((x) => `Try this in ${TITLE[c]}: ${x}`),
    canDo: CAN_DO, verify: VERIFY[c], tokenHelp: TOKEN_HELP,
    troubleshooting: trouble(o) };
}

/** The guide for every client, in a fixed order. */
export const marketingAllSetups = (opts: MarketingSetupOptions = {}):
  MarketingSetup[] => MARKETING_CLIENTS.map(
  (c) => marketingClientSetup(c, opts.stdio && BROWSER.includes(c)
    ? { ...opts, stdio: false } : opts));
