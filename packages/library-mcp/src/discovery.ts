// The files an outside agent reads to find and use the server: the
// manifest, the API catalogue, the sign-in description, robots and
// sitemap, and the three llms files. All are written from the live
// tool table, the catalogue and the client guides, never by hand.
import type { MarketingCatalogue } from "./catalogue";
import { MARKETING_CLIENTS, marketingClientSetup, MARKETING_SERVER_NAME,
  type MarketingSetup } from "./clients";
import { marketingRegistryName } from "./registry";
import { MARKETING_TOOL_DOCS } from "./tool-docs";

export type MarketingSite = { baseUrl: string; auth: "none" | "bearer" };
const NAME = MARKETING_SERVER_NAME;
const ABOUT = "Search, inspect and export live WebGL effects, web "
  + "technique notes, sound notes and DESIGN.md from a brand identity. "
  + "Free, read-only, no paid model call.";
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
      "@payroll/marketing-library-mcp", "serve"] },
    authentication: s.auth === "bearer" ? { type: "bearer",
      header: "Authorization", scheme: "Bearer", description: "A token "
      + "the owner of the server hands out; no sign-in page." }
      : { type: "none" },
    tools: MARKETING_TOOL_DOCS,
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

/** How to sign in. The server is not an OAuth server: a bearer token. */
export const marketingAuthMetadata = (s: MarketingSite) => ({
  resource: at(s, "/mcp"), resource_name: "Marketing library",
  bearer_methods_supported: s.auth === "bearer" ? ["header"] : [],
  authorization_servers: [],
  note: s.auth === "bearer"
    ? "Send Authorization: Bearer <token>; there is no browser sign-in."
    : "No sign-in: the endpoint is open." });

const AGENT_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-Web", "PerplexityBot", "Google-Extended"];

/** Open to everyone; the AI crawlers are named so the choice is clear.
 * The MCP endpoint is for tools, not crawlers, and stays out. */
export const marketingRobots = (s: MarketingSite) =>
  `User-agent: *\nAllow: /\nDisallow: /mcp$\n\n# AI answer engines and `
  + `agents: allowed to read and cite.\n${AGENT_BOTS.map(
    (b) => `User-agent: ${b}`).join("\n")}\nAllow: /\n`
  + `Disallow: /mcp$\n\nSitemap: ${at(s, "/sitemap.xml")}\n`;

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
  return [marketingLlmsTxt(s), "## Tool inputs", ...MARKETING_TOOL_DOCS
    .map((t) => `- ${t.name}(${t.inputs.join(", ")})`), "",
  "## Setup by client", ...setups.map(setupBlock), "## Catalogue",
  ...c.items.map((i) => `- ${i.id}: ${i.title}. ${i.summary}`), ""]
    .join("\n");
}
