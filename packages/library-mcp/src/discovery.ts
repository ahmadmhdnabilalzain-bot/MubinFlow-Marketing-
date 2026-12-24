// The files an outside agent reads to find and use the server: the
// manifest, the API catalogue, the sign-in description, robots and
// sitemap, and the three llms files. All are written from the live
// tool table, the catalogue and the client guides, never by hand.
import { marketingCounts, type MarketingCatalogue } from "./catalogue";
import { marketingOfferedFormats } from "./export";
import { MARKETING_CLIENTS, marketingClientSetup, MARKETING_SERVER_NAME,
  type MarketingSetup } from "./clients";
import { marketingExport, marketingSearch } from "./handlers";
import { marketingCopyPrompt } from "./prompt";
import { marketingRegistryName } from "./registry";
import { MARKETING_KINDS, type MarketingKind } from "./types";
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

export const MARKETING_PAGES = ["/", "/open-source", "/r", "/llms.txt",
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

const KIND_NOTE: Record<MarketingKind, string> = {
  effect: "live WebGL effects that export as a snippet in brand colours",
  library: "web technique notes: how a thing is built, with its stack",
  sound: "sound and audio notes: levels, formats, mixing",
  design: "design guides and the DESIGN.md writer" };
const TIERS = "Weight tells what an item costs the page: light is a "
  + "still or a few lines of CSS, standard is a small live scene, rich "
  + "is a full WebGL scene or a video.";

export function marketingLlmsTxt(s: MarketingSite,
  c: MarketingCatalogue): string {
  const n = marketingCounts(c);
  const eg = (k: MarketingKind) => c.items.filter((i) => i.kind === k)
    .slice(0, 2).map((i) => i.id).join(", ");
  return [`# ${NAME}`, "", `> ${ABOUT}`, "", "## What it holds",
    ...MARKETING_KINDS.map((k) => `- ${n[k]} ${k} items: ${KIND_NOTE[k]
    }. Examples: ${eg(k)}.`), `- Export formats offered now: ${
      marketingOfferedFormats().join(", ")}. ${TIERS}`, "- Quota: none; "
    + "every tool is free and read-only, no model is called.", "",
  "## Connect", `- [MCP endpoint](${at(s, "/mcp")}): streamable HTTP`
    + (s.auth === "bearer" ? ", bearer token" : ", no sign-in"),
  `- [Manifest](${at(s, "/.well-known/mcp.json")}): tools, inputs and `
    + "ranges, sign-in, clients",
  ...MARKETING_CLIENTS.map((k) => `- [${marketingClientSetup(k).title}`
    + `](${at(s, `/mcp/${k}`)}): exact text and how to check it`), "",
  "## Tools (inputs are in the manifest and llms-full)",
  ...MARKETING_TOOL_DOCS.map(line), "", "## Install into a project",
  `- [Registry](${at(s, "/r/registry.json")}): \`npx shadcn@latest add `
    + `${at(s, "/r/effect-beams.json")}\` (any name from the catalogue)`,
  `- [Registry page](${at(s, "/r")}): every effect and its command`,
  `- [Open source](${at(s, "/open-source")}): the registry, the plugin `
    + "and a twelve-point checklist for briefing an agent", "",
  "## Catalogue", `- [Every item, by kind](${at(s, "/llms-catalog.txt")})`,
  `- [Everything in one file](${at(s, "/llms-full.txt")})`, ""]
    .join("\n");
}

export function marketingLlmsCatalog(s: MarketingSite,
  c: MarketingCatalogue): string {
  return [`# ${NAME} catalogue`, "", "One line per item: id (kind, "
    + "weight): title. Summary. Install: the shadcn command, or fetch "
    + "the URL. Ids are <kind>/<name>.", TIERS, "",
  ...MARKETING_KINDS.flatMap((k) => [`## ${k}: ${KIND_NOTE[k]}`,
    ...c.items.filter((i) => i.kind === k).map((i) => `- ${i.id} (${
      i.kind}, ${i.weight}): ${i.title}. ${i.summary} Install: npx `
      + `shadcn@latest add ${at(s, `/r/${marketingRegistryName(i.id)}`
      + ".json")}`), ""])].join("\n");
}

const fenced = (x: { language: string; text: string }) =>
  ["```" + x.language, x.text.trimEnd(), "```"];
const list = (xs: string[]) => xs.map((x) => `- ${x}`);

function setupBlock(g: MarketingSetup): string {
  return [`### ${g.title}`, `Where: ${g.where}`, ...fenced(g.snippet),
    ...g.steps.map((x, i) => `${i + 1}. ${x}`), "", `Check it works: ${
      g.verify}`, ...(g.withToken ? ["", "With a bearer token, for a "
      + "machine with no browser:", ...fenced(g.withToken), g.tokenHelp]
      : []), "", "What your agent can do:", ...list(g.canDo), "",
  "Try asking:", ...list(g.examples), "", "If something fails:",
  ...list(g.troubleshooting), ""].join("\n");
}

/** The guide for one client as markdown, for /mcp/<client>. */
export const marketingSetupMarkdown = (g: MarketingSetup) =>
  `# Connect ${g.title}\n\n${setupBlock(g).split("\n").slice(1)
    .join("\n")}`;

export function marketingLlmsFull(s: MarketingSite,
  c: MarketingCatalogue): string {
  const setups = MARKETING_CLIENTS.map((k) => marketingClientSetup(k,
    { url: at(s, "/mcp"), token: s.auth === "bearer" }));
  return [marketingLlmsTxt(s, c), "## Tool inputs", RESULTS, "",
    ...MARKETING_TOOL_DOCS.flatMap((t) => [`### ${marketingToolSignature(
      t)}`, ...marketingToolInputs(t).map((i) => `- ${i.name} (${i.type}`
      + `${i.required ? ", required" : ""}): ${i.detail}`)]), "",
  "## Setup by client", ...setups.map(setupBlock), "## Catalogue",
  ...c.items.map((i) => `- ${i.id}: ${i.title}. ${i.summary}`), ""]
    .join("\n");
}

const BRAND = ["#101820", "#2d6bff", "#ffee2d"];

/** Worked requests, each with the result the real tools give today. */
function walkthroughs(c: MarketingCatalogue): string[][] {
  const calm = marketingSearch(c, { mood: ["calm"], kinds: ["effect"],
    limit: 3 });
  const dark = marketingSearch(c, { mood: ["dark"], kinds: ["effect"],
    limit: 3 });
  const top = calm.hits[0]!;
  const ex = marketingExport(c, { id: top.id, colours: BRAND });
  const pr = marketingCopyPrompt(c, { id: top.id, colours: BRAND });
  const names = (h: typeof calm.hits) => h.map(
    (x) => `${x.id} (${x.score})`).join(", ");
  return [
    ["Add an effect to a page", "Find a calm hero background and add "
      + "it in our brand colours.", `marketing_search { mood: ["calm"], `
      + `kinds: ["effect"] }; marketing_inspect { id: "${top.id}" }; `
      + `marketing_export_effect { id: "${top.id}", colours: ${
        JSON.stringify(BRAND)} }`, `${calm.total} matches, best ${names(
        calm.hits.slice(0, 1))}; an html snippet of ${ex.ok ? ex.bytes
        : 0} bytes with the colours baked in.`],
    ["Compare before you choose", "Show me three dark hero effects "
      + "before you pick one.", `marketing_search { mood: ["dark"], `
      + `kinds: ["effect"], limit: 3 }`, names(dark.hits)],
    ["Hand the setup to another tool", "Write that setup as a prompt "
      + "I can paste into ChatGPT.", `marketing_copy_prompt { id: "${
        top.id}", colours: ${JSON.stringify(BRAND)} }`, `a prompt of ${
        pr.ok ? pr.bytes : 0} bytes: what it is, the colours, the code.`],
    ["Write a brand file", "Write a DESIGN.md for this identity.",
      "marketing_design_md { identity }", "the DESIGN.md text; a "
      + "refusal names every field of the identity that is wrong."]];
}

/** The page for /mcp: connect in steps, every tool, worked requests. */
export function marketingHubMarkdown(s: MarketingSite,
  c: MarketingCatalogue): string {
  const all = MARKETING_CLIENTS.map((k) => marketingClientSetup(k,
    { url: at(s, "/mcp"), token: s.auth === "bearer" }));
  return ["# Marketing library MCP", "", "## Connect in under a minute",
    "", "1. Pick your AI tool. Each guide has the exact text, how to "
    + "check it works, and what to do if it fails: " + all.map((g) =>
      `[${g.title}](${at(s, `/mcp/${g.client}`)})`).join(", ") + ".",
    "2. Add the server. The text for every client:", "",
    ...all.flatMap((g) => [`**${g.title}** (${g.where})`,
      ...fenced(g.snippet), ""]),
    "3. " + (s.auth === "bearer" ? "Send the bearer token; there is no "
      + "browser sign-in. " : "Nothing to sign in to; the endpoint is "
      + "open. ") + all[0]!.tokenHelp,
    "4. Ask in your own words: say what it should do and where it goes.",
    "", "## Everything your agent can do", "",
    `${MARKETING_TOOL_DOCS.length} tools. All are read-only and free; `
    + "none counts against a limit. Inputs, types and ranges are in "
    + `[the manifest](${at(s, "/.well-known/mcp.json")}) and [llms-full]`
    + `(${at(s, "/llms-full.txt")}).`, "", "| Tool | What it does | Inputs "
    + "|", "| --- | --- | --- |", ...MARKETING_TOOL_DOCS.map((t) =>
      `| \`${t.name}\` | ${t.description} | ${marketingToolInputs(t)
        .map((i) => i.name + (i.required ? "" : "?")).join(", ")
        || "none"} |`), "", "## See it in action", "",
    ...walkthroughs(c).flatMap(([h, ask, calls, result], i) => [
      `${i + 1}. ### ${h}`, `   You ask: ${ask}`,
      `   Your agent calls: ${calls}`, `   Result: ${result}`, ""]),
    "## If something fails", ...list(all[0]!.troubleshooting), ""]
    .join("\n");
}
