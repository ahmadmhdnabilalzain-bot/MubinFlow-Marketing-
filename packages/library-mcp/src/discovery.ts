// The files an outside agent reads to find and use the server: the
// manifest, the API catalogue, the sign-in description, robots and
// sitemap, and the three llms files. All are written from the live
// tool table, the catalogue and the client guides, never by hand.
import type { MarketingCatalogue } from "./catalogue";
import { MARKETING_CLIENTS, marketingClientSetup, MARKETING_SERVER_NAME,
  type MarketingSetup } from "./clients";
import { marketingRegistryName } from "./registry";
import { MARKETING_TOOL_DOCS, marketingToolInputs,
  marketingToolSignature } from "./tool-docs";

export type MarketingSite = { baseUrl: string; auth: "none" | "bearer" };
const NAME = MARKETING_SERVER_NAME;
const ABOUT = "Search, inspect and export live WebGL effects, web "
  + "technique notes, sound notes and DESIGN.md from a brand identity. "
  + "Free, read-only, no paid model call.";
const RESULTS = "Every tool returns one JSON text: {ok: true, ...} or, "
  + "as an error result, {ok: false, error: {code, message, hint?}}. "
  + "Lists take offset and limit and say the total.";
const at = (s: MarketingSite, p: string) =>
  `${s.baseUrl.replace(/\/$/, "")}${p}`;

export const MARKETING_PAGES = ["/", "/open-source", "/llms.txt",
  "/llms-full.txt", "/llms-catalog.txt", "/.well-known/mcp.json",
  "/.well-known/api-catalog", "/.well-known/oauth-protected-resource",
  "/r/registry.json", "/robots.txt", "/sitemap.xml", "/mcp",
  ...MARKETING_CLIENTS.map((c) => `/mcp/${c}`)];

export function marketingMcpManifest(s: MarketingSite) {
  return { name: NAME, title: "Marketing library", description: ABOUT,
    version: "0.2.0",
    transport: { type: "streamable-http", url: at(s, "/mcp") },
    stdio: { command: "pnpm", args: ["--filter",
      "@payroll/marketing-library-mcp", "serve"],
    note: "Run from a checkout of the repository after pnpm install." },
    authentication: s.auth === "bearer" ? { type: "bearer",
      header: "Authorization", scheme: "Bearer", description: "A token "
      + "the owner of the server hands out; no sign-in page." }
      : { type: "none" },
    capabilities: { tools: true, resources: false, prompts: false },
    results: RESULTS,
    tools: MARKETING_TOOL_DOCS.map((t) => ({ name: t.name,
      description: t.description, inputs: marketingToolInputs(t) })),
    setup: Object.fromEntries(MARKETING_CLIENTS.map(
      (c) => [c, at(s, `/mcp/${c}`)])),
    registry: at(s, "/r/registry.json"), llms: at(s, "/llms.txt") };
}

export const marketingApiCatalog = (s: MarketingSite) => ({ linkset: [{
  anchor: at(s, "/.well-known/api-catalog"), item: [
    { href: at(s, "/mcp"), title: "Marketing library MCP server",
      type: "application/json" },
    { href: at(s, "/r/registry.json"), type: "application/json",
      title: "Marketing library component registry" }],
  "service-desc": [{ href: at(s, "/.well-known/mcp.json"),
    type: "application/json" }],
  "service-doc": [{ href: at(s, "/llms.txt"), type: "text/plain" }],
  related: [
    { href: at(s, "/llms.txt"), type: "text/plain",
      title: "Index for AI agents" },
    { href: at(s, "/llms-full.txt"), type: "text/plain",
      title: "Structured overview with every tool input" },
    { href: at(s, "/llms-catalog.txt"), type: "text/plain",
      title: "Every catalogue item, one line each" },
    { href: at(s, "/open-source"), type: "text/markdown",
      title: "What is free to install, read or fork" },
    { href: at(s, "/sitemap.xml"), type: "application/xml",
      title: "Sitemap" }] }] });

/** How to sign in (RFC 9728 resource metadata). The server is not an
 * OAuth server: sign-in is a bearer token the owner hands out, or none. */
export const marketingAuthMetadata = (s: MarketingSite) => ({
  resource: at(s, "/mcp"), resource_name: "Marketing library",
  resource_documentation: at(s, "/mcp"),
  authentication: s.auth === "bearer" ? { type: "bearer",
    header: "Authorization", scheme: "Bearer",
    obtain: "The owner of the server hands out the token; there is no "
      + "sign-up page. Set it as MARKETING_MCP_TOKEN in the client." }
    : { type: "none", requests: "Send no Authorization header." },
  bearer_methods_supported: s.auth === "bearer" ? ["header"] : [],
  authorization_servers: [], scopes_supported: [],
  oauth: "not offered: /.well-known/oauth-authorization-server answers "
    + "404 on purpose", clients: MARKETING_CLIENTS.map(
    (c) => at(s, `/mcp/${c}`)),
  note: s.auth === "bearer"
    ? "Send Authorization: Bearer <token>; there is no browser sign-in."
    : "No sign-in: the endpoint is open." });

const AGENT_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-Web", "PerplexityBot", "Google-Extended"];

/** Open to everyone, the AI crawlers named so the choice is clear. */
export const marketingRobots = (s: MarketingSite) => [
  "# Everything public here may be read, indexed and cited: there is",
  "# no sign-in, checkout or admin area to keep out. A GET of /mcp",
  "# shows the setup page; the tool endpoint itself is a POST.",
  "User-agent: *", "Allow: /", "",
  "# AI answer engines and agents: allowed to read and cite.",
  ...AGENT_BOTS.map((b) => `User-agent: ${b}`), "Allow: /", "",
  "# One sitemap: every guide, discovery file and registry item.",
  `Sitemap: ${at(s, "/sitemap.xml")}`, ""].join("\n");

export function marketingSitemap(s: MarketingSite, c: MarketingCatalogue) {
  const urls = [...MARKETING_PAGES.filter((p) => p !== "/mcp"
    && p !== "/sitemap.xml"), ...c.items.map(
    (i) => `/r/${marketingRegistryName(i.id)}.json`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http:`
    + `//www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((p) =>
      `  <url><loc>${at(s, p)}</loc></url>`).join("\n")}\n</urlset>\n`;
}

const line = (t: { name: string; description: string }) =>
  `- ${t.name}: ${t.description}`;

export function marketingLlmsTxt(s: MarketingSite): string {
  return [`# ${NAME}`, "", `> ${ABOUT}`, "", "## Connect",
    `- [MCP endpoint](${at(s, "/mcp")}): streamable HTTP`
    + (s.auth === "bearer" ? ", bearer token" : ", no sign-in"),
    `- [Manifest](${at(s, "/.well-known/mcp.json")})`,
    ...MARKETING_CLIENTS.map((c) => `- [${marketingClientSetup(c).title}`
      + `](${at(s, `/mcp/${c}`)})`), "", "## Tools",
    ...MARKETING_TOOL_DOCS.map(line), "", "## Install",
    `- [Registry](${at(s, "/r/registry.json")}): npx shadcn@latest add `
    + `${at(s, "/r/<name>.json")}`, "## Catalogue",
    `- [Every item](${at(s, "/llms-catalog.txt")})`,
    `- [Everything in one file](${at(s, "/llms-full.txt")})`, ""]
    .join("\n");
}

export function marketingLlmsCatalog(s: MarketingSite,
  c: MarketingCatalogue): string {
  return [`# ${NAME} catalogue`, "", ...c.items.map((i) =>
    `- ${i.id} (${i.kind}, ${i.weight}): ${i.title}. ${i.summary} `
    + `Install: ${at(s, `/r/${marketingRegistryName(i.id)}.json`)}`), ""]
    .join("\n");
}

const fenced = (x: { language: string; text: string }) =>
  ["```" + x.language, x.text.trimEnd(), "```"];

function setupBlock(g: MarketingSetup): string {
  return [`### ${g.title}`, `Where: ${g.where}`, ...fenced(g.snippet),
    ...g.steps.map((x, i) => `${i + 1}. ${x}`), ...(g.withToken
      ? ["", "With a bearer token, for a machine with no browser:",
        ...fenced(g.withToken)] : []), "", "Try asking:",
    ...g.examples.map((x) => `- ${x}`), ""].join("\n");
}

/** The guide for one client as markdown, for /mcp/<client>. */
export const marketingSetupMarkdown = (g: MarketingSetup) =>
  `# Connect ${g.title}\n\n${setupBlock(g).split("\n").slice(1)
    .join("\n")}`;

export function marketingLlmsFull(s: MarketingSite,
  c: MarketingCatalogue): string {
  const setups = MARKETING_CLIENTS.map((k) => marketingClientSetup(k,
    { url: at(s, "/mcp"), token: s.auth === "bearer" }));
  return [marketingLlmsTxt(s), "## Tool inputs", RESULTS, "",
    ...MARKETING_TOOL_DOCS.flatMap((t) => [`### ${marketingToolSignature(
      t)}`, ...marketingToolInputs(t).map((i) => `- ${i.name} (${i.type}`
      + `${i.required ? ", required" : ""}): ${i.detail}`)]), "",
  "## Setup by client", ...setups.map(setupBlock), "## Catalogue",
  ...c.items.map((i) => `- ${i.id}: ${i.title}. ${i.summary}`), ""]
    .join("\n");
}

const WALKTHROUGHS = [
  ["Add an effect to a page", "Find a calm hero background and add it "
    + "in our brand colours.", ["marketing_search { mood: [\"calm\"], "
    + "kinds: [\"effect\"] }", "marketing_inspect { id }",
  "marketing_export_effect { id, colours, format }"]],
  ["Compare before you choose", "Show me three dark hero effects before "
    + "you pick one.", ["marketing_search { mood: [\"dark\"], limit: "
    + "3 }", "marketing_inspect on each, if asked"]],
  ["Hand the setup to another tool", "Write that orb setup as a prompt "
    + "I can paste into ChatGPT.", ["marketing_copy_prompt { id, "
    + "colours }"]],
  ["Write a brand file", "Write a DESIGN.md for this identity.",
    ["marketing_design_md { identity }"]]] as const;

/** The page for /mcp: connect in steps, every tool, worked requests. */
export function marketingHubMarkdown(s: MarketingSite): string {
  const cc = marketingClientSetup("claude-code", { url: at(s, "/mcp"),
    token: s.auth === "bearer" });
  return ["# Marketing library MCP", "", "## Connect in under a minute",
    "", "1. Pick your AI tool: " + MARKETING_CLIENTS.map((c) =>
      `[${marketingClientSetup(c).title}](${at(s, `/mcp/${c}`)})`)
      .join(", ") + ".", "2. Add the server. In Claude Code:", "",
    ...fenced(cc.snippet), "", "3. " + (s.auth === "bearer"
      ? "Send the bearer token; there is no browser sign-in."
      : "Nothing to sign in to; the endpoint is open."),
    "4. Ask in your own words: say what it should do and where it goes.",
    "", "## Everything your agent can do", "",
    `${MARKETING_TOOL_DOCS.length} tools. All are read-only and free; `
    + "none counts against a limit.", "",
    "| Tool | What it does | Inputs |", "| --- | --- | --- |",
    ...MARKETING_TOOL_DOCS.map((t) => `| \`${t.name}\` | ${
      t.description} | ${marketingToolInputs(t).map((i) => i.name)
      .join(", ") || "none"} |`), "",
    "## See it in action", "", ...WALKTHROUGHS.flatMap(([h, ask, calls],
      i) => [`${i + 1}. ### ${h}`, `   You ask: ${ask}`,
      `   Your agent calls: ${calls.join("; ")}`, ""])].join("\n");
}
