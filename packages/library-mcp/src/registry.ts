// A shadcn-compatible registry of the library: every item installs
// into a project with `npx shadcn@latest add <base>/r/<name>.json`.
// An effect lands as an html file and, when the shader package offers
// it, a react component; a text entry lands as a markdown note.
import type { MarketingCatalogue } from "./catalogue";
import { marketingExportAs, marketingOfferedFormats } from "./export";
import { marketingReadEntry } from "./handlers";
import type { MarketingItem } from "./types";
import type { PresetName } from "@payroll/marketing-site-shaders";

export const MARKETING_REGISTRY_NAME = "marketing-library";
export const MARKETING_REGISTRY_COLOURS = ["#101820", "#2d6bff",
  "#ffee2d"];
const SCHEMA = "https://ui.shadcn.com/schema";
/** Where an installed card effect looks for the site's pictures. */
const ATLAS = "/marketing/atlas.jpg";

export type MarketingRegistryFile = { path: string; type: string;
  target?: string; content?: string };
export type MarketingRegistryItem = { $schema: string; name: string;
  type: string; title: string; description: string;
  categories: string[]; dependencies: string[]; docs: string;
  meta: { kind: string; weight: string; needsPictures: boolean };
  files: MarketingRegistryFile[] };

const USAGE: Record<string, string> = {
  effect: "Put the html where the effect should fill: it takes the "
    + "size of its parent, so give the parent a width and a height. "
    + "Colours are baked in; export again from marketing_export_effect "
    + "to change them. It draws nothing heavy when motion is reduced.",
  note: "A markdown note to keep beside the code and give to an "
    + "agent as context. It is text only." };

/** The registry name of an item: its id with the slash made a dash. */
export const marketingRegistryName = (id: string) => id.replace(/\//g, "-");

function effectFiles(it: MarketingItem, colours: readonly string[],
  content: boolean): MarketingRegistryFile[] {
  const n = it.id.slice("effect/".length) as PresetName;
  const o = it.needsPictures ? { atlas: ATLAS } : {};
  const out: MarketingRegistryFile[] = [{ path: `effects/${n}.html`,
    type: "registry:file", target: `public/marketing/${n}.html`,
    ...(content ? { content: marketingExportAs("html", n, colours, o)! }
      : {}) }];
  if (marketingOfferedFormats().includes("react")) out.push({
    path: `effects/${n}.tsx`, type: "registry:component",
    target: `components/marketing/${n}.tsx`,
    ...(content ? { content: marketingExportAs("react", n, colours, o)! }
      : {}) });
  return out;
}

function noteFile(c: MarketingCatalogue, it: MarketingItem,
  content: boolean): MarketingRegistryFile[] {
  const r = marketingReadEntry(c, it.id);
  return [{ path: `notes/${marketingRegistryName(it.id)}.md`,
    type: "registry:file",
    target: `docs/marketing/${marketingRegistryName(it.id)}.md`,
    ...(content && r.ok ? { content: r.text } : {}) }];
}

/** One installable item; content is filled for the per-item file. */
export function marketingRegistryItem(c: MarketingCatalogue, it:
  MarketingItem, content = true, colours: readonly string[] =
  MARKETING_REGISTRY_COLOURS): MarketingRegistryItem {
  return { $schema: `${SCHEMA}/registry-item.json`,
    name: marketingRegistryName(it.id),
    type: it.kind === "effect" ? "registry:component" : "registry:file",
    title: it.title, description: it.summary,
    categories: [it.kind, ...it.tags], dependencies: [],
    docs: USAGE[it.kind === "effect" ? "effect" : "note"]!
      + (it.needsPictures ? ` It shows pictures: put their picture atlas `
        + `at public${ATLAS}; until then the cards are flat colour.` : ""),
    meta: { kind: it.kind, weight: it.weight,
      needsPictures: it.needsPictures ?? false },
    files: it.kind === "effect" ? effectFiles(it, colours, content)
      : noteFile(c, it, content) };
}

/** registry.json: every item, without file contents. */
export function marketingRegistryIndex(c: MarketingCatalogue,
  homepage: string) {
  return { $schema: `${SCHEMA}/registry.json`,
    name: MARKETING_REGISTRY_NAME, homepage,
    items: c.items.map((it) => marketingRegistryItem(c, it, false)) };
}

/** The per-item file for /r/<name>.json, or null when none matches. */
export function marketingRegistryFind(c: MarketingCatalogue,
  name: string): MarketingRegistryItem | null {
  const it = c.items.find((x) => marketingRegistryName(x.id) === name);
  return it ? marketingRegistryItem(c, it) : null;
}

const cmd = (base: string, it: MarketingItem) => `npx shadcn@latest add ${
  base}/r/${marketingRegistryName(it.id)}.json`;

/** The registry page (for /r): what it is, and every item's command. */
export function marketingRegistryPage(c: MarketingCatalogue,
  base: string): string {
  const fx = c.items.filter((i) => i.kind === "effect");
  const notes = c.items.length - fx.length;
  return ["# Component registry", "", `${fx.length} live effects and `
    + `${notes} text notes, served as a shadcn-compatible registry. `
    + `Index: ${base}/r/registry.json. No account, no key.`, "",
  "## Install", "```", cmd(base, fx[0]!), "```", "An effect installs as "
    + "an html file in public/marketing and, when the shader package "
    + "offers it, a react component in components/marketing. A note "
    + "installs as markdown in docs/marketing. Items have no "
    + "dependencies.", "", "## Effects", "",
  ...fx.map((i) => `### ${i.title}\n${i.summary} Weight: ${i.weight}.`
    + `\n\`\`\`\n${cmd(base, i)}\n\`\`\``),
  "", "## Notes", `${notes} notes: see ${base}/llms-catalog.txt for `
    + "the list; each installs with the same command and its own name.",
  ""].join("\n");
}
